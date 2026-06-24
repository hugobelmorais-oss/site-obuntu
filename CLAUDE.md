# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static institutional website for **OBUNTU** — Observatório Interdisciplinar e Assessoria em Conflitos Territoriais, a research and extension project at DCJ/UFPB (Universidade Federal da Paraíba). All content is in Brazilian Portuguese.

## Stack

No build step, no package manager, no framework. The site is three files:

- `index.html` — Single-page application with 5 anchor sections
- `styles.css` — All styling via custom CSS properties; no utility framework
- `script.js` — Vanilla JS (scroll effects, mobile menu, Drive integration, IntersectionObserver reveals)
- `assets/images/` — SVG logo + Canva PNG exports

## Running / Previewing

Open `index.html` directly in a browser, or serve it with any static file server:

```bash
python3 -m http.server 8080
# or
npx serve .
```

There is no build, lint, or test command.

## Deployment

GitHub Pages from the `main` branch root. Push to `main` → site updates automatically at `https://hugobelmorais-oss.github.io/site-obuntu/`.

## Architecture

### Single-page layout

`index.html` is one file with five `<section id="...">` blocks:
- `#quem-somos` — team, methodology cards, institutional partners
- `#extensao` — three territorial axes (Porto do Capim, Canaã, CPT), methodology bar, event highlight
- `#pesquisa` — research group, thematic axes, active projects
- `#producoes` — Google Drive file gallery (dynamic) + static academic publications list
- `#pos-graduacao` — PPGDH connection, research lines, PROEXT-PG

The fixed navbar uses scroll-spy in `script.js` to toggle `.active` on `.nav-link` elements as the user scrolls.

### Design system (CSS custom properties)

All colors are defined as CSS variables in `:root` in `styles.css`. The palette is a deep navy blue scale:

```
--blue-900 → --blue-50   (primary brand colors)
--gray-800 → --gray-50   (text and backgrounds)
```

Typography: **Playfair Display** (headings `h1–h3`) + **Inter** (body, `h4`) loaded from Google Fonts.

Section backgrounds alternate via `.section-light`, `.section-dark`, `.section-blue`, `.section-cta` utility classes.

### Google Drive integration

`script.js` fetches a JSON feed from a Google Apps Script web app to populate the Produções section dynamically:

```js
const DRIVE_API_URL = 'https://script.google.com/macros/s/.../exec';
```

If `DRIVE_API_URL` is empty, the section shows a "not configured" message with a link to `DRIVE_SETUP.md`. The Apps Script code and setup steps are documented in `DRIVE_SETUP.md`.

The fetched file list is rendered as `.drive-card` elements; filter buttons (Todos / PDF / Documentos / …) show/hide cards by `data-filetype` attribute without re-fetching.

### Scroll animations

`script.js` uses a single `IntersectionObserver` to reveal cards and list items via inline `opacity`/`transform` transitions. Elements are hidden on page load (`opacity: 0; transform: translateY(20px)`) and revealed when they enter the viewport at ≥ 8% threshold.
