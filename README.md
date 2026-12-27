# Jagan Thozhuthumparambil Jiju — Personal Portfolio

Modern, responsive, dark-mode-first personal portfolio website built with semantic HTML5, modern CSS (`light-dark()`, glassmorphism, scroll-driven animations), and zero-dependency vanilla JavaScript.

## Structure

- `index.html` — Complete portfolio markup (Hero, About & Education, Skills, Experience/Events Timeline, Filterable Projects Grid, Certifications, Activities & Community, Contact Form, and Resume Preview Modal)
- `styles.css` — Dark-mode-first theme with `<meta name="color-scheme">` light/dark toggle support, Space Grotesk + Inter + JetBrains Mono typography, glassmorphism, and print styles
- `app.js` — Theme toggle, scroll progress & reveal fallbacks, mobile drawer & resume preview `<dialog>` handlers, project filter, accessible copy-email button, and `:user-invalid` ↔ `aria-invalid` contact form handling
- `resume.html` — Source HTML template for the ATS-friendly single-page resume
- `resume.pdf` — Pre-generated downloadable PDF resume linked from the Hero CTA and navigation/drawer

## Local Preview

Open `index.html` in any modern browser, or serve the folder locally:

```powershell
npx.cmd serve .
```

## Regenerating `resume.pdf`

If you edit `resume.html`, regenerate `resume.pdf` via Microsoft Edge:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD\resume.pdf" "file:///$PWD/resume.html"
```

© 2026 Jagan Thozhuthumparambil Jiju
