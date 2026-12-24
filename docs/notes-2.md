# Chat 2: Art

Owns: `art/`. Everything is made here with Blender scripts (`art/src`) and code. No packs, no downloads.

## Done (times are 23 December)
| What | Where |
| --- | --- |
| Building kit (87 pieces) and an outside for every building, from its record or its outline, at three distances | `art/kit/`, `art/shell.js` |
| 37 surfaces, 18 grounds, glass with rooms behind it, nine letterings with Spanish accents | `art/surf/`, `ground/`, `tex.js`, `glass.js`, `letters.js` |
| 200 things that stand outdoors: signals, signs, lamps, benches, billboards; since 22:50 also camps and checkpoints, building sites, yards, carts, Fiesta, Christmas, graves, and the 14 pieces of a fort (`fort_wall` ...) | `art/street/`, made by `m_street.py` and `m_yard.py`, put into the city by `props.js` |
| Plants: 69, with their colors in four seasons | `art/tree/`, `Art.season(id, 'fall')` |
| 91 vehicles with doors, wheels, lamps and a steering wheel that turn: cars, work trucks, machines, the army, the airport, boats, planes, three Fiesta floats, a freight train | `art/veh/`, on the road through `cars.js` and `fleet.js` |
| 152 pieces of clothing, hats, bags, wounds and bandages; 56 outfits, 14 of them the story jobs | `art/wear/`, `outfits.js`, `people.js`, `folk.js` |
| The dead, close by and by the hundred, with limbs that come off | `dead.js`, `crowd.js`, `art/crowd/` |
| 77 weapons, tools and carried things, in every hand | `art/wpn/`, `arms.js` |
| 199 motions | `motion.js` |
| 16 landmarks, true to size, on the map's own outlines, by day and by night | `art/bld/`, `landmarks.js` (plain data), `land.js` |
| 886 pictographs, no two alike | `art/icons/` (its page shows and searches them), `icons.js` |
| Fire, smoke, embers, blasts, fireworks | `fire.js` |
| Falling rain near and far, hail, snow, leaves, dust, cedar pollen, fireflies, fog | `weather.js`, started by `live.js` |

## How it hangs together
- `art/index.js` is what a page imports. It fills in the Art contract and takes over from the stand-ins of the other chats **while the game runs**, without touching their files: `folk.js` (clothes and motions on `Folk.make`), `crowd.js` (shapes in `CrowdView`), `arms.js` (models in `combat/arms.js`), `fleet.js` (cars), `props.js` (street things and trees), `land.js` (landmarks), `live.js` (fire, weather, and `FX.flame`, `FX.boom`, `FX.smoke` of the fight).
- Switches to leave something out, before `start()`: `X.noWear X.noCrowdArt X.noArms X.noMotion X.noFleet X.noDress X.noRepaint X.noLand X.noPictographs X.noEffects = 1`, while it runs `X.noFire X.noWeather`. In the address: `?off=landmarks` or `?off=effects`.
- Models: `Art.get(id)`. Parts that move by themselves are in `userData.parts`. `manifest.json`: `paint` (places that take a color), `hold` (how a hand holds it: `at`, `lie` 1 flat with the edge aside, 2 flat with the face up; `tip`, `g2` second hand, `mz` muzzle, `top`, `rail`), `sit` (hips of the driver), `lamp` (where a lamp shines), `also` (other names).
- People: `Folk.make(...)` as before. `f.wear = outfit`, `f.play('cook.stir')`, `f.stop()`, `X.fists(f.m, right, left)`.
- Motions: `MOTION` in `motion.js`. A motion says where feet and hands have to be, the rest is solved. New one: `M('name', seconds, loop, u => sheet)`. `Art.clip(name)` gives one to anybody.
- Landmarks: `src/m_land.py` models them, `src/landdata.mjs` says where they stand and what is cleared for them. `land.js` empties and levels their ground in every square and far tile that arrives. The courthouse, Tower Life and the library are skins: the real building with its rooms and doors stays.
- Windows of landmarks: glass with `room=(kind, floor)` shows a painted room behind it, and lights up room by room at night.
- Fire: `X.fire.at(id, { kind, x, y, z, w, d, h, power })` and `X.fire.out(id)`. Everything moves on the graphics card; three draws for all fires together. Weather: `X.air.set({ fog: .8 })`, `X.air.let('fog')`. One slider for both: `fx`.
- Houses: `facade(b).garage` says where the garage beside a two-story house stands.

## Next
More landmarks (the arena, Market Square, the Quadrangle, the tea garden), sheets of everything on the style page, whatever the test run and the other chats find.

Known and open: a thin line may show where a shirt meets the trousers on some bodies; moustaches turn into scribbles on the lightest crowd shapes; `prop_signal` shows no lit lamp in the viewer; rocks show concrete lines close up.

## How to test
- `python3 -m http.server` in the repository, then `/art/style/`, `/art/look/` (every model, person, motion and effect by itself) and `/art/icons/`.
- Build again (in `art/src`, needs `pip install bpy numpy shapely` and gltf-transform, meshoptimizer in `art/src/node_modules`):
  - `python3 m_kit.py && node pack.mjs kit --one`, `python3 m_street.py [names]`, `python3 m_yard.py [names] && node pack.mjs street [prop_name ...]`, `m_tree.py` to `tree`, `m_veh.py`, `m_rig.py`, `m_ride.py`, `m_work.py` to `veh`, `m_wpn.py` to `wpn`
  - `python3 m_land.py [names] && node pack.mjs bld [bld_name ...] && node landdata.mjs`
  - `python3 icons.py` (`--quick` without the ones traced from models)
  - `python3 m_wear.py [names]` (clothes, straight into `art/wear/`), then `python3 crowdbake.py` (the crowd's shapes)
- Far versions are made by `pack.mjs`. It keeps the outline of every model, and thins out loose leaves.
- A thin sheet that is seen from both sides: `both(m, rings)` in `m_yard.py` and `m_work.py`. `m.mesh` without `uv` turns all faces outward by itself.

## Questions for Rod
- Houses on piers have their floors 0.3 to 0.6 m above the ground in life. The city's rooms start at ground level for now, so `raise` is off unless asked for. Right to leave it off until steps are everywhere?
- **A find for Wayfarer:** in `wayfarer/js/folk.js` the weights of the hands are the wrong way round (`SW[w + 2] = hw[i]` should be `255 - hw[i]`), so the fingers hang on the forearm, and the open hand and the fist are both drawn all the time. Here it is put right in `art/people.js` (`righten`). I left Wayfarer alone.
