# Magikstudio

English-language website for Magikstudio, an independent casual game studio.
Built with static HTML, local fonts, CSS animations, and lightweight JavaScript.

## Development

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Preview: http://localhost:4321. Use `PORT=5173 npm run dev` for port 5173.
After editing, run `npm run build` and reload the browser.

## Checks

```sh
npm run check
```

Builds the site and checks page structure, links, assets, metadata, accessibility
attributes, legal draft status, and App Store links, then runs motion-preference
and page-visibility behavior tests.

## Project structure

- `src/magikstudio/config.mjs`: studio details and game information.
- `src/magikstudio/site.mjs`: page templates and shared components.
- `src/magikstudio/styles.css`: shared layouts.
- `src/magikstudio/casual.css`: casual theme and playful animations.
- `src/magikstudio/studio.css`: layered studio scenes, responsive art direction and motion.
- `src/magikstudio/games.css`: game cards, shelves and game page artwork.
- `src/magikstudio/app.js`: navigation, motion controls, stars, and email copying.
- `src/magikstudio/legal.mjs`: privacy policy, terms, and legal notice.
- `public/assets/`: local fonts and studio illustrations.
- `scripts/build-magikstudio.mjs`: generates `dist/`.
- `scripts/verify-magikstudio.mjs`: validates the generated site.
- `docs/design/`: visual explorations, prompts, and previews.

## Games and legal information

Every game lives in `games` in `src/magikstudio/config.mjs`; the home page splits
them into "Out now" and "Coming soon" and each one gets `/games/<slug>/`.
A released game (`released: true`) must carry its verified HTTPS `apps.apple.com`
URL; an upcoming one must have `appStoreUrl: null` (the build fails otherwise).
To launch a game, set `released: true`, add its URL and its `releaseDate`.
Icons are 320 px WebP files in `public/assets/magikstudio/games/`. Each game's
`accent` color becomes an `.accent-<slug>` class at build time (the CSP forbids
inline styles). The old `/games/prochain-jeu/` route redirects to Sand Mandala.

Privacy, terms, and legal notice remain working drafts marked `noindex`.
Complete the legal entity, address, jurisdiction, hosting, retention periods,
and contact details before production publication.

## GitHub and Cloudflare

Repository: https://github.com/mourad-yamani-me/magikstudio

GitHub Actions runs `npm ci` and `npm run check` on pushes and pull requests.
Cloudflare deployment is a separate manual action named **Deploy Magikstudio**.
It requires GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
The Worker configuration targets `magikstudio.me` and `www.magikstudio.me` and
serves `dist/`. Run the deployment workflow only when ready to publish.
Do not enable a second deployment pipeline in Cloudflare.

## Credits

Fonts: Bricolage Grotesque and Plus Jakarta Sans, served locally.
Studio concept illustrations were created with an image-generation tool;
see `docs/design/IMAGE-PROMPT.md` for earlier assets and
`docs/design/layer-manifest.json` for the new imagegen prompts and file mapping.
Transparent originals live in `docs/design/layer-masters/`; optimized WebP
layers live in `public/assets/magikstudio/layers/`. Scenes use CSS for simple
shapes, backgrounds and shadows; all text and controls remain HTML.
