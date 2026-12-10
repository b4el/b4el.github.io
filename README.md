# b4el.github.io

Personal portfolio of **Gabriel Leandro da Rosa** (`b4el`): Full Stack Developer · Applied AI.
8-bit / RPG look, modern usability: static HTML first, keyboard-friendly, WCAG AA in both themes.

**Live:** https://b4el.github.io (Portuguese) · https://b4el.github.io/en/ (English)

## Stack

- [Astro](https://astro.build) — static output, zero JS for content
- React 19 islands — only for the interactive bits (theme, sound, mobile menu, secret achievement: Konami code or 5 taps on the character)
- TypeScript (strict) · Tailwind CSS v4
- Self-hosted fonts: Pixelify Sans (headings, labels, buttons) + Inter (body text)
- Pixel-art icons rendered to SVG at build time: item icons and the avatar are character grids (`src/icons/sprites.ts`),
  interface icons come from pixelarticons (`src/icons/pixelarticons.ts`); every size is an integer multiple of the grid
- Playwright + axe-core for tests, Lighthouse for audits
- GitHub Actions → GitHub Pages

## Editing content

All text lives in **`src/data/pt.ts`** (Portuguese, served at `/`) and **`src/data/en.ts`** (English, served at `/en/`),
both typed by the same `Conteudo` interface in `src/data/tipos.ts`, so the build fails if a text is missing in either
language. Components never hard-code visible or accessible text; they read the current page's language with
`conteudoPara(Astro.currentLocale)`. Section ids (`#missoes`, `#ficha`…) are the same in both languages, so the
PT | EN switcher keeps you on the same section.

Items still missing are listed in the data file (`todos`). They show up as visible `TODO:` markers **only in
`npm run dev`**; the production build hides the whole pending block, and a test fails if `TODO` ever reaches `dist/`.

To swap the placeholder avatar, edit the `avatar` grid in `src/icons/sprites.ts` (or replace the
`<Sprite nome="avatar">` usages with an image), then run `npm run og` to regenerate the OG image and favicons.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:4321` |
| `npm run build` | Type check (`astro check`) + static build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | All Playwright tests (needs a build first) |
| `npm run test:prints` | Full-page screenshots at 1440 / 960 / 390 px, dark and light, into `prints/` |
| `npm run contrast` | WCAG contrast check of every color pair in both themes |
| `npm run lighthouse` | Lighthouse (mobile + desktop) on `/` and `/en/` of the local build; reports in `lighthouse/` |
| `npm run og` | Regenerate `public/og-image.png`, `public/og-image-en.png` and favicons from the sprites |
| `node scripts/mapa.mjs <tilesheet>` | Rebuild the background map behind the hero and Quests sections (`public/mapa-hero.png` + `public/mapa-missoes.png`) from the Kenney 1-Bit Pack tilesheet (`colored-transparent_packed.png`, downloaded separately) |

First time: `npm ci && npx playwright install chromium`.

## Tests

Layout, keyboard, a11y, typography and SEO tests run on both `/` and `/en/`.

- **secret** — 5 taps on the character unlock the same achievement as the Konami code (4 taps or a slow 5th tap don't); the footer tip matches the primary input (touch vs keyboard) already in the HTML; achievement sound only plays with site sound on, otherwise a keyboard-accessible "play sound" button appears; axe with the dialog open
- **sound** — Playwright can't play real audio, so the Web Audio APIs are instrumented: the context is created and resumed synchronously inside the `click`/`keydown` (even before the islands hydrate), resumed before every sound when `suspended`/`interrupted`, falls back to `webkitAudioContext` (old Safari), disables the sound toggle with a short notice when there is no Web Audio, asks for `navigator.audioSession.type = 'playback'` (iOS silent switch) only after the visitor turns sound on or presses "play sound", and never listens to `pointerdown`/`touchstart`
- **i18n** — `lang`, canonical and hreflang per page; PT | EN switcher marks the current language with `aria-current` (not color only), works by keyboard, on mobile (inside the menu) and without JS, and keeps the section anchor; no untranslated text left on `/en/`
- **layout** — no clipped text and no horizontal scroll at 1440 / 960 / 390 px in both themes (plus a control test proving the detector catches a clipped element)
- **keyboard** — skip link, full Tab order with visible focus, mobile menu (Enter / Esc returns focus), theme and sound toggles, Konami dialog
- **a11y** — axe-core (WCAG 2.x A/AA + best practices) in both themes
- **production** — no `TODO` in the built HTML/JS/CSS
- **seo** — meta / Open Graph tags, assets, content visible with JavaScript disabled, both published résumés (PT and EN) have no phone number and keep "C++", "C-pack" and the portfolio link in their copyable text; each language links to its own résumé

### Sound diagnostics on a real device

Open any page with `?debug-som=1` (e.g. `https://b4el.github.io/?debug-som=1`): a small panel in the corner shows the audio context state, which API was used, `navigator.audioSession`, the last unlocking event, creation/`resume()` errors and the user agent, plus a "Play test" button. Without the parameter the panel's code isn't even downloaded.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: contrast check, build, tests, then deploy to GitHub Pages.
In the repository settings, **Pages → Source** must be set to **GitHub Actions**.

Other project sites under the same domain (e.g. `https://b4el.github.io/ray-tracer/`) keep working: this repo
must never contain a top-level `ray-tracer/` folder.

## Credits

- Interface icons: [pixelarticons](https://github.com/halfmage/pixelarticons) by Gerrit Halfmann, MIT License
  (full text in `public/licencas/pixelarticons.txt`).
- Section icons for Quests, Character Sheet and Journey (recolored) and the hero map tiles:
  [1-Bit Pack](https://kenney.nl/assets/1-bit-pack) by Kenney, CC0.
- The avatar and the other icons are original to this project. GitHub and LinkedIn are trademarks of their owners.

No characters, sprites, logos, fonts or music from existing games are used. The same credits appear on the site, in the
footer ("Icon credits").
