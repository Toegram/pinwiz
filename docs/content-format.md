# PinWiz content format

All app content lives in `content/` as JSON. The app reads these files; adding a game or a tip means adding data, not code.

```
content/
  glossary.json                     general terms (any machine)
  tips/<category>/<tip-id>.json     General Tips: one file per technique
  games/<game-id>/
    game.json                       name, variants, code version, sources
    shots.json                      shot map: positions, flippers, return paths
    glossary.json                   game-only terms (Paddock, CHAOS, ...)
    rules/<section>.json            rules, one file per section
    strategy.json                   coaching: beginner → advanced
```

## Rules every entry follows

| Field | Meaning |
|---|---|
| `id` | kebab-case, unique within its file. Other files link to it. |
| `source` | Where the fact came from: `manual`, `rulesheet`, `video1`, `video2`, `machine` (checked on the real game). |
| `codeVersion` | Game code it was checked against (`1.16.0`). Only for rules. |
| `verified` | Date someone checked it on a real machine, or `null`. |
| `confidence` | `high` / `medium` / `low`. Anything below `high` gets a small "unconfirmed" badge in the app. |

Text is written in our own words: friendly coach, technical terms used and explained. A term that has a glossary entry is wrapped as `[[term-id]]`, and the app turns it into a tap-to-explain link.

## Game variants (Pro, Premium, LE)

One base description covers every variant. Differences are noted on the entry, never by copying a whole file.

```json
"variants": {
  "pro":     "The left inlane post holds the ball.",
  "premium": "The T-Rex grabs the ball in its mouth.",
  "le":      "same as premium"
}
"only": ["premium", "le"]      // entry doesn't exist on the Pro at all
```

The app shows the base text, plus the line for the variant the user picked. A "Differences from Pro" view is built by collecting every `variants` and `only` field.

## Tips (General Tips)

See `content/tips/flipper-control/post-pass.json` for a worked example. Key fields:

- `category`: `flipper-control`, `nudging`, `anatomy`, `rules-concepts` or `strategy`
- `level`: `beginner`, `intermediate` or `advanced`
- `steps`: what to do, in order. Each step can name a keyframe in the animation.
- `mistakes`: common errors and how to fix them
- `animation`: which rig plays it (`flipper-rig`) and the script id
- `video`: optional slow-mo clip of a real machine

## Rules

See `content/games/jurassic-park/rules/skill-shots.json` for a worked example. Each rule names the `shots` it uses (ids from `shots.json`), so the app can light them up on the shot map.

## Shots

`content/games/jurassic-park/shots.json` is the live example: manual switch and light numbers, `pos` on the manual diagram, `photoPos` on the playfield photo, `shotFrom` flippers, `feedsTo`, and `variantNotes`.
