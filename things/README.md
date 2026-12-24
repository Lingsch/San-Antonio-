# Rooms and objects (Chat 3)

| Folder | What is in it |
| --- | --- |
| `kinds/` | Every kind of object as data. `import { KIND, KINDS, tagged, is, hands, blow, toughness } from './kinds/index.js'`. How one is written down is at the top of `kinds/core.js`. Check: `node things/kinds/check.mjs` |
| `src/` | The scripts that make the models. `node things/src/build.mjs` writes `models/` |
| `models/` | One GLB per model, the same models again in packs, and `manifest.json` |
| `plans/` | `Plan.of(bld, floor)`: walls, doors, windows, rooms, stairs, elevators, furniture |
| `use/` | What can be done with things: `Things.near / use / put / give / inside` |

What a kind holds: `n` name, `size` [width, height, depth] in metres, `kg`, `mat`, `price` in dollars, `uses` (the first one is what a quick tap does), `tags` (where it belongs), and what it needs or does: `in` (holds things), `top` (things stand on it), `seat`, `bed`, `pow` and `plug`, `pipe`, `gas`, `lamp`, `heat`, `food`, `med`, `book`, `tool`, `worn`.
