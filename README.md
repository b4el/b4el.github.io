# b4el.github.io

Personal portfolio of **Gabriel Leandro da Rosa** (`b4el`): Full Stack Developer · Applied AI.
8-bit / RPG look, modern usability: static HTML first, keyboard-friendly, WCAG AA in both themes.

**Live:** https://b4el.github.io

## Stack

- [Astro](https://astro.build) — static output, zero JS for content
- React 19 islands — only for the interactive bits (theme, sound, mobile menu, Konami easter egg)
- TypeScript (strict) · Tailwind CSS v4
- Self-hosted fonts: Pixelify Sans (headings, labels, buttons) + Inter (body text)
- Original pixel-art icons drawn as character grids (`src/icons/sprites.ts`) and rendered to SVG at build time
- Playwright + axe-core for tests, Lighthouse for audits
- GitHub Actions → GitHub Pages

## Editing content

All text lives in **`src/data/pt.ts`** (typed by `src/data/tipos.ts`). Components only read from it.
An English version can be added later as `src/data/en.ts` with the same shape.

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
| `npm run lighthouse` | Lighthouse (mobile + desktop) against the local build; reports in `lighthouse/` |
| `npm run og` | Regenerate `public/og-image.png` and favicons from the sprites |

First time: `npm ci && npx playwright install chromium`.

## Tests

- **layout** — no clipped text and no horizontal scroll at 1440 / 960 / 390 px in both themes (plus a control test proving the detector catches a clipped element)
- **keyboard** — skip link, full Tab order with visible focus, mobile menu (Enter / Esc returns focus), theme and sound toggles, Konami dialog
- **a11y** — axe-core (WCAG 2.x A/AA + best practices) in both themes
- **production** — no `TODO` in the built HTML/JS/CSS
- **seo** — meta / Open Graph tags, assets, content visible with JavaScript disabled, published résumé has no phone number

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: contrast check, build, tests, then deploy to GitHub Pages.
In the repository settings, **Pages → Source** must be set to **GitHub Actions**.

Other project sites under the same domain (e.g. `https://b4el.github.io/ray-tracer/`) keep working: this repo
must never contain a top-level `ray-tracer/` folder.

## Credits

All pixel art, icons and the avatar are original to this project. No characters, sprites, logos, fonts or music
from existing games are used.
