# Matías Ortubia — Portfolio

My personal portfolio. It is designed to look and feel like a terminal / TUI app: monospace type, panels with borders, keyboard-first navigation and a command palette.

**Live site:** https://matias-ortubia.vercel.app

<!-- Add a screenshot or GIF here:
![Portfolio screenshot](./docs/screenshot.png)
-->

## Features

- **Terminal look** built with CSS Modules and a [Catppuccin](https://catppuccin.com) palette (Mocha for dark, Latte for light).
- **Three languages:** Spanish (default), English and Japanese, routed as `/es`, `/en` and `/ja`.
- **Command palette** (`:` or `Ctrl/Cmd + K`), vim-like:
  - `:colorscheme <name>` switches the color scheme, with a live preview while you browse. Available: catppuccin, monokai, gruvbox, github, everforest, solarized, nord, dracula and tokyonight. Schemes without a light variant disable the light/dark toggle.
  - `:project <name>` opens a project's detail dialog.
  - `:goto <section>` jumps to a section.
  - `↑` with an empty input recalls the last 20 commands (kept in `localStorage`).
- **Keyboard shortcuts** (press `?` for the full list): `1`–`6` for sections, `j` / `k` for the next / previous section or item (inside Experience and Projects they move one item at a time), `t` for theme, `l` for language and `c` to copy the email.
- **Project gallery** with detail dialogs (native `<dialog>`), share button and copy-email button.
- **SEO:** per-locale metadata, canonical and `hreflang` links, Open Graph image, `sitemap.xml`, `robots.txt`, JSON-LD structured data (`Person` and `WebSite`) and Google Search Console verification.
- **Custom 404 page** that keeps working navigation.
- **No flash of wrong theme:** an inline script applies the stored scheme and theme before first paint.
- **Accessibility and performance:** semantic landmarks, ARIA combobox/listbox in the palette, visible focus, WCAG AA contrast checks on every scheme, and Lighthouse audits.

### Easter egg: command line
There is a hidden vim-style command line (`help` lists the commands).
- Desktop: press `:` or `Ctrl+K`.
- Mobile: tap the `matias@portfolio:~$` prompt at the bottom of the page.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) 16 (App Router, static generation) |
| UI | React 19, TypeScript, CSS Modules |
| i18n | [next-intl](https://next-intl.dev) 4 (`localePrefix: "always"`) |
| Fonts | JetBrains Mono, M PLUS 1 Code (via Fontsource, self-hosted) |
| Analytics | Vercel Web Analytics |
| Unit tests | Vitest, jsdom, Testing Library |
| E2E tests | Playwright (desktop and mobile projects) |
| CI | GitHub Actions |
| Hosting | Vercel |

## Getting started

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <your-repo>
npm install
npm run dev
```

Open http://localhost:3000 (it redirects to `/es`).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright) |
| `npm run check` | Lint, typecheck and unit tests together |

For the e2e tests, install the browsers once with `npx playwright install` (add `--with-deps` on Linux). Playwright builds nothing by itself: run `npm run build` first, because it serves the app with `next start`.

### Environment variables

All of them are optional.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL used for canonical links, sitemap and Open Graph. Set it if you use a custom domain. |
| `GOOGLE_SITE_VERIFICATION` | Verification code (only the code, not the whole tag) for Google Search Console. |

## Project structure

```
src/
├── app/
│   ├── [locale]/          # Layout, home page, 404 and catch-all route
│   ├── colorschemes.css   # Color scheme definitions (light and dark)
│   └── globals.css        # Design tokens and global styles
├── components/
│   ├── commandPalette/    # Palette UI, command parsing and history
│   ├── controls/          # Theme, language, shortcuts and palette trigger
│   ├── nav/               # Sidebar, mobile bars and scroll-spy provider
│   ├── sections/          # Home, About, Skills, Experience, Projects, Contact
│   ├── seo/               # JSON-LD
│   └── ...                # panel, shell, motion, text, notFound
├── data/                  # Site info, projects, experience, skills, color schemes
├── i18n/                  # next-intl routing and navigation helpers
├── lib/                   # Theme logic, stepping between sections, helpers
├── messages/              # Translations: es.json, en.json, ja.json
└── proxy.ts               # Locale negotiation (next-intl middleware)
tests/                     # Unit tests
e2e/                       # Playwright specs
.github/workflows/ci.yml   # CI pipeline
```

## Design decisions

- **Static first.** Every locale and page is pre-rendered (`dynamicParams = false`), so the site is fast and works on any static-friendly host.
- **CSS Modules instead of a UI library.** The terminal look needs very specific styling and no runtime cost.
- **Themes through data attributes.** `<html data-scheme data-theme>` drives CSS variables. What the user chose lives in `localStorage` (`scheme`, `theme`), separately from what is shown, because dark-only schemes always render dark. There is an in-memory fallback when storage is blocked.
- **Native elements where possible.** `<dialog>` for modals and the palette, real links for navigation, so focus handling and Escape work without extra code.
- **Content as data.** Projects, experience and skills live in `src/data` and translations in `src/messages`, so adding content does not touch components.

## Adding content

- **A project:** add an entry to `src/data/projects.ts` and its texts under `projects` in each file of `src/messages`. If it has a detail dialog, it shows up automatically in `:project`.
- **A color scheme:** add it to `src/data/colorschemes.ts` and define its variables in `src/app/colorschemes.css`, using the existing schemes as a template. Check text contrast (4.5:1).
- **A language:** add the locale to `src/i18n/routing.ts` and create its messages file.

## Testing and CI

```bash
npm run check   # lint + typecheck + unit tests
npm run build && npm run e2e
```

GitHub Actions (`.github/workflows/ci.yml`) runs two jobs on every push and pull request: one for lint, typecheck and unit tests, and one that builds the site and runs the Playwright suite, uploading the report as an artifact.

## Deployment

The site is deployed on [Vercel](https://vercel.com). Connect the repository, set the environment variables above if needed, and every push to the main branch deploys automatically.

## License

All rights reserved for the content (texts, images, CV). Add a license for the code here if you want others to reuse it.
