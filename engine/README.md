# The engine (Chat 1)

Try it: `engine/` in the site. Walk with WASD, look with the mouse, Shift runs, Space jumps and climbs, C ducks, V changes to first person, Escape opens settings.
Add `?x=2600&z=1500&yaw=.9&h=16` to start somewhere else at another hour, `&stat` for numbers.

## Start a game page

```html
<canvas id="c" tabindex="0"></canvas>
<script type="module">
import { start } from '../engine/boot.js';
import '../people/index.js';            // whatever your game needs; every folder has an index.js that fills in its contract
import { begin } from './js/main.js';
await start({ at: { x: -34, z: 40, yaw: 2.4 }, clock: 9 * 60, past: 1 });
begin();
</script>
```

`start()` takes `at`, `clock` (game minutes), `past: 1` for the normal city or `past: 0, stage: 0..4` for a fallen one, `look` and `wear` for the player's body, `seed`.

## What to import

| From | What |
| --- | --- |
| `engine/contracts.js` | every contract (`City, Bus, Act, Body, Cam, Input, Cars, Slider, Save, Art, Plan, Things, Combat, Crowd, People, Talk, Phone, Ents, Player`), each with a stand-in that works |
| `engine/core.js` | `G` (running), `S` (saved), `X` (hooks), `rng, hashOf, onStep, onFrame, clamp, lerp, damp, turnTo, wrapA, cellOf, clockText, WEEK` |
| `engine/three.js` | three.js 0.160 as `THREE` |
| `engine/solid.js` | `Solid.add / remove / ray / push / top / sees`: walls and furniture you can't walk through |
| `engine/walk.js` | `P` (the player's body in the world), `teleport(x, z, yaw)`, `floorAt(x, z, y)` |
| `engine/folk.js` | `Folk.make(seed, look, wear)`: Wayfarer's people, `{ root, tick(dt, { speed, ... }) }` |
| `engine/light.js` | `Lights.add(x, z, radius, [r, g, b], height, strength)`, call it every frame for a lamp, a fire, a beam |
| `engine/sky.js` | `Sky.set({ rain, cloud })`, `Sky.start`, `G.env` (`night`, `day`, `rain`, `hour`) |
| `engine/ui.js` | `UI.tell(text)`, `UI.offer([{ label, icon, key, act }])` (the prompt), `UI.settings()` |
| `engine/icons.js` | `icon('run')`, `addIcons({ name: 'svg path' })` |

Fill in your own contract with `own(Things, { near, use, ... }, 'things')`. Whatever you leave out keeps its stand-in.

## What came later

Every hook and message with the line it stands in: `docs/hooks.md` (written by `node tools/hooks.mjs`). The ones a game page needs most:

| Call | What it does |
| --- | --- |
| `arrive(x, z, yaw, on, { quick, going })` (`engine/boot.js`) | goes anywhere and waits until the streets stand; `X.prepare`, `X.hurry` do it ahead of time |
| `start({ keep: true })`, then `UI.loaded()` | keeps the loading screen while a game loads more; Bus `fetched` says the models are there. The picture behind it: `--cover` in the page |
| `City.door(id)` | the door people use, `yaw` pointing away from the house |
| `X.map.mark / unmark / follow / show` | pins (`{ x, z }` or `{ bld }`), the way there with turns, the large map |
| `X.trail.to({ x, z, y })` | blue arrows on the floor for the last 58 m, inside a large store up to 180 m; `X.trail.to(null)` |
| `X.moreButtons = () => [{ k, ic, r, b, s, top, tog, label }]` | thumb buttons (`engine/thumbs.js`); `X.muteThumbs` hides them, `X.rideKind(model)` says `pedal`, `two` or `car` |
| `UI.offer([...])` | what you can do here; one line per button, between the thumbs on a phone |
| `X.peace(who, meters, seconds, health)` | nobody dead near by and nothing hurts for a moment (points of return) |
| `cam.first`, `cam.tight` | through your own eyes, chosen or because the room is too small; ask for both |
| `Lights.add` (the nearest 320 count), `Glow.add`, `X.cityLights` | lamps, halos, the lights of the city far off |
| `Sky.set({ rain, cloud, wind, storm, hot })` | the weather |
| `Slider.add({ id, group, name, min, max, step, value })` | a setting; what costs speed belongs into `engine/presets.js` too, which turns itself down on slow devices and up again |
| `X.speed.report()` | pictures per second and what costs them |
| `Save.*`, `sw.js` | saves on the device and over the player's own GitHub key; every file is kept on the device by its version (`?nosw` switches that off) |

## Rules that keep it running

- `onStep(fn, order)` runs 30 times a second and moves things. `onFrame(fn, order)` runs every picture and only draws.
- Put moving things in with `Ents.add({ kind, x, z, yaw, r, h, hp, obj })` and change `x, y, z, yaw` in a step. The engine smooths them between steps, casts their shadow and removes them with `Ents.remove(id)`.
- Hang objects in `G.moving` (moves), `G.still` (stands still, throws a shadow) or `G.fx` (effects) **at their true map coordinates**. Never put them in the scene directly.
- Materials: `X.plainMat(color)` gives Wayfarer's painted shading for plain colored meshes. For models with vertex colors use `X.charMat()`. Don't use three's own lit materials: there are no three.js lights.
- `City.hgt(x, z)` is the ground. Never assume it is 0: the land has hills.

## Test

```
node tools/check.mjs                       syntax and imports
node tools/shot.mjs "engine/?test" 1280x720 /tmp/out steps.mjs
```

In a test page nothing moves by itself. `sa.go(x, z, yaw, { hour })` goes somewhere, `sa.frame(1/30)` runs one picture. `sa` holds `G, S, X, City, P, cam, Ents, Input` and more.

Phones: a page of 844 x 390 with an iPhone's user agent gets the phone's settings (`G.low`). Safari's engine: `node tools/webkit.mjs` (what a uniform is in the vertex part it has to be in the fragment part, precision included). Putting it live: only `sh tools/publish.sh`.

## The city maker

`engine/maker/*.js` is the top-down game's city code, with real floor heights. After a change there run `node tools/pack-maker.mjs`, which writes `engine/maker.js`. A worker runs it and sends 48 m squares to `stream.js`.
