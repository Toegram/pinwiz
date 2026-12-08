# PinWiz

Your pinball coach: tips, techniques and game rules for real machines. Personal-use web app (PWA), installable on iPhone and desktop.

## Run it

```bash
npm install
npm run dev          # http://localhost:5178 (also on your Wi-Fi network)
npm run build        # static site in dist/
npm run preview      # serve the built site
```

## Where things are

- `content/` — all text: tips, glossary, games. Format: `docs/content-format.md`.
- `src/rig/` — the animated flipper diagram. `scripts.ts` holds one animation per tip.
- `src/pages/` — Home, Tips, Glossary, Games.
- `reference/` — Stern manual, playfield photo, rulesheet (source material, not shipped).
- `design/canvas/` — the style guide and wireframes.
- `scripts/make-icons.mjs` — regenerates app icons and the web copy of the playfield photo.
