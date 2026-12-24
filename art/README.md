# Art (Chat 2)

Look at it: `art/style/` in the site (the style sheet: a street, a person, a car, a room, colors, materials, proportions), `art/look/` (every model, person, motion, fire and weather, one at a time, to be turned; `art/look/#veh_tractor` opens one), `art/icons/` (pictographs).

## Use it

```js
import '../art/index.js';      // fills in the Art contract and lays the painted surfaces over the city's own
```

| Call | What |
| --- | --- |
| `Art.get(id, { paint: [colors], tint, lod, then })` | an Object3D at once: a box of the right size, then the model. `userData.parts` holds what moves (wheels, doors, a trigger) |
| `Art.geo(id, lod)` | one geometry for many copies (InstancedMesh); it fills itself when the file is here. Material: `Art.mats.world` |
| `Art.has(id)`, `Art.size(id)`, `Art.info(id)` | is the model here; its box in meters; its line in `manifest.json` |
| `Art.icon(id, color)` | address of a pictograph (`food_taco`, `veh_bus`, `taco`), or the engine's stand-in. `icon('taco')` of `engine/icons.js` knows them all too. See `art/icons/` |
| `Art.clip(name)` | a motion |
| `Folk.make(...)` then `f.wear = outfit`, `f.play('cook.stir', { speed, fade, done })`, `f.stop()`, `X.fists(f.m, right, left)` | a person in clothes of today, 202 motions, hands that close |
| `X.land.at('alamo')`, `X.land.near(x, z)` | the landmarks: `{ x, y, z, yaw, L }`, in `L`: `doors`, `lamps`, `top`, `r`. Plain data for a worker: `art/landmarks.js` (`LM`, `taken(x, z, m)`, `levelOut(L, x, z)`) |
| `JACKETS` in `art/landmarks.js` | landmarks that go round a building of the city and leave it as it is (rooms, doors, spots of the story): only `land.js` reads them, nothing is cleared. New ones: `art/src/m_land4.py`; `node art/src/quick/lot.mjs x z` measures any real building (doors, height, signs) |
| `bld_dt<number>` in `landdata.mjs` | an ordinary house downtown in its real place: new walls on outline `<number>` of the map, made by `art/src/m_block.py` from `art/src/outlines.json`. Their light versions are a file of their own (`art/bld/far_dt.glb`), fetched within 2.6 km of downtown and drawn as two meshes; pack them in a run of their own: `node pack.mjs bld bld_dt281 ...` |
| `f.close = 1`, `X.folkFar`, `THIN.low` in `people.js` | keep somebody at full detail at any distance (for a scene or a portrait); how far people keep their detail (1); fewer triangles at every step on phones |
| `X.fire.at(id, { kind, x, y, z, w, d, h, power })`, `X.fire.out(id)` | something burns until you put it out. Kinds: `candle torch stove camp barrel pool grass car house block smoke steam` |
| `X.fire.boom(x, y, z, r)`, `.sparks(...)`, `.puff(...)`, `.work(x, y, z, 'ball', color)`, `.rocket(x, y, z)` | a blast, sparks, a cloud, fireworks |
| `X.air.set({ fog, hail, snow, leaves, dust, pollen, fireflies })`, `X.air.let('fog')`, `X.air.temp()` | what hangs and flies in the air, 0 to 1; without it the calendar decides. Degrees Fahrenheit |
| `X.season()`, `await X.turnSeason('winter')`, `X.turnSeason(null)`, `Bus.on('season')` | which season it is; show another one; back to the calendar. `Art.get(id, { season: 'fall' })` gives a plant its colors or stands it bare |
| `X.doorLeaf(d)` | the leaf for one of a shell's doors |

Equal models share their geometry: clone it before you cut or bend one. In the manifest: `paint` names the places that take a color, `also` other names, `hold` how a hand holds it, `sit` the hips of the driver, `lamp` where a lamp shines. `SPEC[model].paints` and `.two` in `cars.js`: colors a vehicle may have, and whether it runs on two wheels.

## Buildings: `art/shell.js` (runs in a worker, no three.js)

```js
import { loadKit, shell, facade } from '../art/shell.js';
await loadKit(new URL('../art/', import.meta.url).href);     // once: 87 modelled pieces, 551 KB
const f = facade(b);                  // { style, main, garage, raise, h: [floor heights], walls: [[wall, ...] per floor] }: the outside walls with their doors and windows, as the contract has them
const s = shell(b, { lod: 2 });       // 2 near (3,000-9,000 triangles), 1 further off (300-1,000), 0 far (40-250)
```

`b` is the building record of the contract: `{ id, kind, x, z, w, d, floors, area, rich, name }`. The same record always gives the same building. Everything is in the building's own meters: middle of the footprint, front to +z.
`s.solid` and `s.glass` are attributes for the painted shader: `P` position, `N` normal, `C` color, `U` uv, `F` aFx, `I` index. Also `s.doors` (where each leaf hangs, its size, its piece and tint: leave the leaves out with `{ leaf: false }` and hang your own), `s.lights`, `s.signs`, `s.top`.
Hand in your own floor plan's outside walls with `{ walls: [[...] per floor] }` and the shell takes its openings from them.

- Glass: `glassMat({ THREE, U, SKY })` where the rooms are really there, `glassMat({ ..., rooms: true })` where they aren't: it paints a room behind every pane, right from every angle, lit at night by its own hour.
- Lettering: `art/letters.js`. Our own alphabet in nine faces, drawn as shapes. No fonts, no pictures.
- Leaves: `art/leaf.js`. A corner with surface 99 shows one of 32 painted clusters; `leafy(material)` teaches a painted material to show them, `intoCity` gives the city's own grass and trees the same leaves, and the season with them (`art/seasons.js`).
- Ground: `art/ground.js` and `art/surf.js`, eighteen kinds, any two fitted into each other by height.

## Make more

`src/` holds the Blender scripts. `src/lib/kit.py` is the bench: shapes, tint zones, baked shade. `python3 src/m_kit.py` then `node src/pack.mjs kit --one`. Surfaces: `src/tiles/`. `src/quick/` paints models, whole streets and people in seconds, without a browser: look there first.
