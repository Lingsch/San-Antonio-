# Art (Chat 2)

Look at it: `art/style/` in the site (the style sheet: a street, a person, a car, a room, colors, materials, proportions).

## Use it

```js
import '../art/index.js';      // fills in the Art contract and lays the painted surfaces over the city's own
```

| Call | What |
| --- | --- |
| `Art.get(id, { paint: [colors], tint, lod, then })` | an Object3D at once: a box of the right size, then the model. `userData.parts` holds what moves (wheels, doors, a trigger) |
| `Art.geo(id, lod)` | one geometry for many copies (InstancedMesh); it fills itself when the file is here. Material: `Art.mats.world` |
| `Art.has(id)`, `Art.size(id)`, `Art.info(id)` | is the model here; its box in meters; its line in `manifest.json` |
| `Art.icon(id)` | address of the pictograph, or the engine's stand-in |
| `Art.clip(name)` | a motion |

## Buildings: `art/shell.js` (runs in a worker, no three.js)

```js
import { loadKit, shell, facade } from '../art/shell.js';
await loadKit(new URL('../art/', import.meta.url).href);     // once: 87 modelled pieces, 551 KB
const f = facade(b);                  // { style, main, raise, h: [floor heights], walls: [[wall, ...] per floor] }: the outside walls with their doors and windows, as the contract has them
const s = shell(b, { lod: 2 });       // 2 near (3,000-9,000 triangles), 1 further off (300-1,000), 0 far (40-250)
```

`b` is the building record of the contract: `{ id, kind, x, z, w, d, floors, area, rich, name }`. The same record always gives the same building. Everything is in the building's own meters: middle of the footprint, front to +z.
`s.solid` and `s.glass` are attributes for the painted shader: `P` position, `N` normal, `C` color, `U` uv, `F` aFx, `I` index. Also `s.doors` (where each leaf hangs, its size, its piece and tint: leave the leaves out with `{ leaf: false }` and hang your own), `s.lights`, `s.signs`, `s.top`.
Hand in your own floor plan's outside walls with `{ walls: [[...] per floor] }` and the shell takes its openings from them.

- Glass: `glassMat({ THREE, U, SKY })` where the rooms are really there, `glassMat({ ..., rooms: true })` where they aren't: it paints a room behind every pane, right from every angle, lit at night by its own hour.
- Lettering: `art/letters.js`. Our own alphabet in nine faces, drawn as shapes. No fonts, no pictures.
- Ground: `art/ground.js` and `art/surf.js`, eighteen kinds, any two fitted into each other by height.

## Make more

`src/` holds the Blender scripts. `src/lib/kit.py` is the bench: shapes, tint zones, baked shade. `python3 src/m_kit.py` then `node src/pack.mjs kit --one`. Surfaces: `src/tiles/`.
