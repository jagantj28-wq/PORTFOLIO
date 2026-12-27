/* ==========================================================================
   Jagan Thozhuthumparambil Jiju — Portfolio Interactions
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Dark / Light Theme Toggle (two-state override synced with <meta>)
     ------------------------------------------------------------------------ */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById('themeToggle');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function getRenderedScheme() {
    if (metaScheme.content === 'dark' || metaScheme.content === 'light') {
      return metaScheme.content;
    }
    return systemDark.matches ? 'dark' : 'light';
  }

  function applyStoredScheme(value) {
    if (value === 'dark' || value === 'light') {
      metaScheme.content = value;
    } else {
      metaScheme.content = 'light dark';
    }
  }

  themeToggle?.addEventListener('click', () => {
    const current = getRenderedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const sys = systemDark.matches ? 'dark' : 'light';

    try {
      if (target === sys) {
        localStorage.removeItem('color-scheme');
        applyStoredScheme(null);
      } else {
        localStorage.setItem('color-scheme', target);
        applyStoredScheme(target);
      }
    } catch {
      applyStoredScheme(target);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyStoredScheme(event.newValue);
    }
  });

  /* ------------------------------------------------------------------------
     2. Scroll Progress Fallback (only when animation-timeline unsupported)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scrollProgressBar');
  if (progressBar && !CSS.supports('animation-timeline: scroll()')) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Fallback (only when view() / entry unsupported)
     ------------------------------------------------------------------------ */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('io-visible');
            entry.target.classList.remove('io-pending');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => {
      el.classList.add('io-pending');
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Navigation Link Highlighting (Scroll Spy)
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionIds = navLinks.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('#'));
  const sections = sectionIds.map((id) => document.querySelector(id)).filter(Boolean);

  if (sections.length > 0) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ------------------------------------------------------------------------
     5. Light-Dismiss Fallback for <dialog closedby="any">
     ------------------------------------------------------------------------ */
  function attachLightDismissFallback(dialog) {
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  /* Mobile Navigation Drawer */
  const mobileDialog = document.getElementById('mobileNavDialog');
  const openMobileBtn = document.getElementById('mobileMenuBtn');
  const closeMobileBtn = document.getElementById('closeMobileMenuBtn');

  openMobileBtn?.addEventListener('click', () => mobileDialog?.showModal());
  closeMobileBtn?.addEventListener('click', () => mobileDialog?.close());
  mobileDialog?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => mobileDialog.close());
  });
  attachLightDismissFallback(mobileDialog);

  /* Fallback Resume Preview & Print-to-PDF Modal */
  const resumeDialog = document.getElementById('resumeDialog');
  const closeResumeBtn = document.getElementById('closeResumeBtn');
  const printResumeBtn = document.getElementById('printResumeBtn');

  ['openResumeNav', 'openResumeHero'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => resumeDialog?.showModal());
  });
  closeResumeBtn?.addEventListener('click', () => resumeDialog?.close());
  printResumeBtn?.addEventListener('click', () => window.print());
  attachLightDismissFallback(resumeDialog);

  /* ------------------------------------------------------------------------
     6. Project Filter Grid (All / Web / AI / Systems)
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const filterStatus = document.getElementById('filterStatus');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const cats = (card.dataset.categories || '').split(/\s+/);
        const show = filter === 'all' || cats.includes(filter);
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'} for ${filter}.`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Accessible Copy Email Button (Invoker Commands + Click Fallback)
     ------------------------------------------------------------------------ */
  const copyTimers = new WeakMap();
  let lastCopyAnnouncement = '';

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastCopyAnnouncement) message += '\u00A0';
    lastCopyAnnouncement = message;

    if (tip) tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      if (tip) tip.textContent = message;
    });

    copyTimers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (tip) tip.textContent = '';
      }, 2200)
    );
  }

  async function runCopy(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('Clipboard unavailable');
      }
      reportCopy(button, true);
    } catch {
      if (legacyCopy(text)) {
        reportCopy(button, true);
      } else {
        reportCopy(button, false);
      }
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') runCopy(event.source, event.target);
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) runCopy(button, target);
    });
  }

  /* ------------------------------------------------------------------------
     8. Accessible Contact Form Validation (:user-invalid ↔ aria-invalid)
        + mailto composer sending to jagantj28@gmail.com
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) =>
        n.replaceWith(`${n.getAttribute('aria-label')}: `)
      );
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 450);
    };

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const isFieldInvalid = (el) => {
      if (supportsUserInvalid) return el.matches(':user-invalid');
      const state = dirtyState.get(el);
      return Boolean(state && state.hasBlurred && !el.validity.valid);
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, textarea')) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el);
        const showFallback = Boolean(state && state.hasBlurred);
        el.classList.toggle('user-invalid-fallback', showFallback && !el.validity.valid);
        el.classList.toggle('user-valid-fallback', showFallback && el.validity.valid);
      }

      const invalid = isFieldInvalid(el);
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    contactForm.querySelectorAll('input, textarea').forEach((el) => syncAria(el));

    contactForm.addEventListener(
      'blur',
      (e) => {
        if (!supportsUserInvalid && e.target.matches?.('input, textarea')) {
          const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
          st.hasBlurred = true;
          dirtyState.set(e.target, st);
        }
        syncAria(e.target, true);
      },
      true
    );

    contactForm.addEventListener('input', (e) => {
      if (!supportsUserInvalid && e.target.matches?.('input, textarea')) {
        const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(e.target, st);
      }
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });

    contactForm.addEventListener(
      'invalid',
      (e) => {
        if (!supportsUserInvalid) {
          dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(e.target);
        syncAria(e.target);
      },
      true
    );

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.checkValidity()) {
        const firstInvalid = contactForm.querySelector(':invalid');
        firstInvalid?.focus();
        return;
      }

      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const message = document.getElementById('senderMessage').value.trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Hi Jagan,\n\n${message}\n\nBest regards,\n${name}\n(${email})`
      );
      const mailtoUrl = `mailto:jagantj28@gmail.com?subject=${subject}&body=${body}`;

      if (formFeedback) {
        formFeedback.hidden = false;
        formFeedback.textContent = `Draft ready for ${name}. Opening your email client to send to jagantj28@gmail.com — if it doesn't open automatically, you can copy the address above.`;
      }

      window.location.href = mailtoUrl;
      contactForm.reset();
      setTimeout(() => {
        contactForm.querySelectorAll('input, textarea').forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    });
  }
})();
