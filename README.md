# Axiom Studio — Free Creative Agency Website Template

A premium, multipage **digital agency website template** built with plain **HTML, CSS and vanilla JavaScript** — no React, no build step, no dependencies. Download it, make it yours, or hire the developer for a fully custom build.

**Live demo:** https://jawadiftikhar-dev.github.io/axiom-digital-agency/

![Axiom Studio template preview](assets/images/brand/og-image.png)

## Why you'll like it

- **16 handcrafted pages** covering a complete agency site: home, about, services, work, case studies, team, journal, articles, pricing, careers, contact, legal and 404.
- **One design system** driven by CSS custom properties (colour, type scale, spacing, radius, motion) across every page.
- **Fully responsive** from 320px to 1920px+, with container queries and tested breakpoints.
- **SEO-ready**: unique titles and descriptions, canonicals, Open Graph and Twitter cards, JSON-LD structured data, `sitemap.xml`, `robots.txt` and an RSS feed.
- **Accessible by default**: skip links, semantic landmarks, visible focus states, keyboard-friendly menus, ARIA-correct accordions and sliders, reduced-motion support and 44px touch targets.
- **Performance-minded**: deferred non-critical CSS, self-hosted variable fonts, AVIF/WebP imagery, `content-visibility`, passive listeners and idle-aware animations.
- **Free and open source** under the MIT license.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| About | `about.html` |
| Services | `services.html` |
| Work | `work.html` |
| Case studies | `case-studies.html` |
| Team | `team.html` |
| Journal | `journal.html` |
| Article: invisible discipline | `journal-invisible-discipline.html` |
| Article: design systems | `journal-design-systems-that-scale.html` |
| Article: motion with meaning | `journal-motion-with-meaning.html` |
| Pricing | `pricing.html` |
| Careers | `careers.html` |
| Contact | `contact.html` |
| Privacy | `privacy.html` |
| Terms | `terms.html` |
| 404 | `404.html` |

## Tech stack

- HTML5 (semantic, accessible markup)
- Modern CSS: cascade layers, custom properties, container queries, `clamp()` fluid type
- Vanilla JavaScript (ES6+, no frameworks)
- Self-hosted open-source fonts: **Inter**, **Playfair Display** and **Space Mono** (SIL Open Font License)

## Quick start

```bash
# 1. Clone the repo
git clone https://github.com/jawadiftikhar-dev/axiom-digital-agency.git

# 2. Open it
cd axiom-digital-agency
```

Then either open `index.html` directly in your browser, or serve it locally:

```bash
python -m http.server 8000
# visit http://localhost:8000
```

No installation, no `npm install`, no build step.

## Project structure

```
axiom-digital-agency/
├── index.html                     # Home
├── about.html                     # + 15 more pages
├── assets/
│   ├── ASSET-LICENSES.md           # Images, icons and font licensing
│   ├── fonts/                     # Self-hosted WOFF2 + OFL licenses
│   └── images/
│       ├── brand/                 # Favicon, app icon, OG image
│       ├── projects/              # Project imagery
│       ├── team/                  # Team portraits
│       ├── studio/                # Studio and spotlight imagery
│       └── case-studies/          # Extra case-study imagery
├── scripts/
│   ├── core.js                    # Preloader, cursor, nav, reveals, counters
│   ├── portfolio.js               # Portfolio scroll, case slider, testimonials
│   ├── interactions.js            # FAQ, form, manifesto, magnetic effects
│   ├── footer.js                  # Clocks, particles, back-to-top
│   └── work.js                    # Work index filtering
├── styles/
│   ├── base.css                   # Tokens, reset, typography, nav, hero
│   ├── components.css             # Buttons, cards, menus, modal
│   ├── sections.css               # Section-level design
│   ├── pages.css                  # Inner-page patterns
│   ├── interaction.css            # Reveals and keyframes
│   ├── helpers.css                # Layout primitives and utilities
│   └── responsive.css             # Breakpoints, reduced motion, forced colours
├── feed.xml                       # RSS feed
├── sitemap.xml
├── robots.txt
├── LICENSE                        # MIT
└── README.md
```

## Customize

1. **Brand tokens** live at the top of `styles/base.css` (`--accent-primary`, type scale, spacing, radii, shadows).
2. **Content** is plain HTML in each page; search for the section comments (`<!-- ===== SECTION ... ===== -->`).
3. **Images** are in `assets/` in AVIF, WebP and JPEG. Keep the `<picture>` pattern when swapping them.
4. **Fonts** are in `assets/fonts/`; the `@font-face` rules are at the top of `styles/base.css`.
5. **Deployment URLs** appear in canonical tags, Open Graph tags, JSON-LD, `sitemap.xml` and `feed.xml` — search for `jawadiftikhar-dev.github.io` and replace with your own domain.

## Deploy on GitHub Pages

1. Push the repo to GitHub (public).
2. Go to **Settings → Pages**.
3. Set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`.
4. Save. Your site is live at `https://<username>.github.io/<repo>/`.

## Hire me for a custom website

This template is free to use. If you want something **fully custom** — any kind of website, premium design, full integrations, CMS, e-commerce, dashboards or a complete brand system — I'm available for hire.

- **Website & contact:** [jawadiftikhar.com](https://www.jawadiftikhar.com#contact)
- **Email:** [hello@jawadiftikhar.com](mailto:hello@jawadiftikhar.com)
- **WhatsApp:** [+92 307 6987496](https://wa.me/923076987496)
- **Based in:** Islamabad, Pakistan
- **All my projects:** [jawadiftikhar.com/projects](https://www.jawadiftikhar.com/projects)

Let's build something that actually fits your business.

## License

- **Code:** MIT (see `LICENSE`) — free for personal and commercial use.
- **Fonts:** SIL Open Font License 1.1 (see `assets/fonts/OFL-*.txt`).
- **Content & imagery:** © 2026 Jawad Iftikhar, not covered by the MIT license (see `assets/ASSET-LICENSES.md`). Replace with your own brand copy and imagery before launching.

---

Made with care by [Jawad Iftikhar](https://www.jawadiftikhar.com).
