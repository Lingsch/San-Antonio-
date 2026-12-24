# Rooms and objects (Chat 3)

| Folder | What is in it |
| --- | --- |
| `kinds/` | Every kind of object as data. `import { KIND, KINDS, tagged, is, hands, blow, toughness } from './kinds/index.js'`. How one is written down is at the top of `kinds/core.js`. Check: `node things/kinds/check.mjs` |
| `src/` | The scripts that make the models. `node things/src/build.mjs` writes `models/` |
| `models/` | One GLB per model, the same models again in packs, and `manifest.json` |
| `plans/` | `Plan.of(bld, floor)`: walls, doors, windows, rooms, stairs, elevators, furniture |
| `view/` | Draws rooms, walls, light in rooms, store shelves, boards, pools, films and pictures; makes room for all of it in the outside of a building and in the ground |
| `use/` | What can be done with things: `Things.near / use / put / give / inside`, stores, power, water, cooking, doors and windows, breaking and mending, building mode, cars part by part, gardens, swimming, shows |

What a kind holds: `n` name, `size` [width, height, depth] in meters, `kg`, `mat`, `price` in dollars, `uses` (the first one is what a quick tap does), `tags` (where it belongs), `pcs` (how many are in the box), and what it needs or does: `in` (holds things), `top` (things stand on it), `seat`, `bed`, `pow` and `plug`, `pipe`, `gas`, `lamp`, `heat`, `food`, `med`, `book`, `tool`, `worn`.

`docs/notes-3.md` explains how it all fits together, the keys, the hooks for games and how to test.
