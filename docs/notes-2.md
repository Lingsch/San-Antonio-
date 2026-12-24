# Chat 2: Art

Owns: `art/`. Everything is made here with Blender scripts (`art/src`) and code. No packs, no downloads.

## Done (times are 23 December)
| What | Where |
| --- | --- |
| Building kit (87 pieces) and an outside for every building, from its record or its outline, at three distances | `art/kit/`, `art/shell.js` |
| 37 surfaces, 18 grounds, glass with rooms behind it, nine letterings with Spanish accents | `art/surf/`, `ground/`, `tex.js`, `glass.js`, `letters.js` |
| Street kit: 110 signals, signs, lamps, poles, benches, stops, billboards | `art/street/`, put into the city by `props.js` |
| Plants: 69, with their colors in four seasons | `art/tree/`, `Art.season(id, 'fall')` |
| 45 vehicles with doors, wheels, lamps and a steering wheel that turn | `art/veh/`, on the road through `cars.js` and `fleet.js` |
| 152 pieces of clothing, hats, bags, wounds and bandages; 56 outfits, 14 of them the story jobs | `art/wear/`, `outfits.js`, `people.js`, `folk.js` |
| The dead, close by and by the hundred, with limbs that come off | `dead.js`, `crowd.js`, `art/crowd/` |
| 77 weapons, tools and carried things, in every hand | `art/wpn/`, `arms.js` |
| 199 motions | `motion.js` |

## How it hangs together
- `art/index.js` is what a page imports. It fills in the Art contract and takes over from the stand-ins of the other chats **while the game runs**, without touching their files: `folk.js` (clothes and motions on `Folk.make`), `crowd.js` (shapes in `CrowdView`), `arms.js` (models in `combat/arms.js`), `fleet.js` (cars), `props.js` (street things and trees).
- Switches to leave something out, before `start()`: `X.noWear X.noCrowdArt X.noArms X.noMotion X.noFleet X.noDress X.noRepaint = 1`.
- Models: `Art.get(id)`. Parts that move by themselves are in `userData.parts`. `manifest.json`: `paint` (places that take a color), `hold` (how a hand holds it: `at`, `lie` 1 flat with the edge aside, 2 flat with the face up; `tip`, `g2` second hand, `mz` muzzle, `top`, `rail`), `sit` (hips of the driver), `also` (other names).
- People: `Folk.make(...)` as before. `f.wear = outfit`, `f.play('cook.stir')`, `f.stop()`, `X.fists(f.m, right, left)`.
- Motions: `MOTION` in `motion.js`. A motion says where feet and hands have to be, the rest is solved. New one: `M('name', seconds, loop, u => sheet)`. `Art.clip(name)` gives one to anybody.

## Next
Landmarks by hand (Chat 1's list first: Alamo, Tower of the Americas, Alamodome, Majestic, San Fernando, Pearl, Frost Tower, then the missions), 500 pictographs, weather and fire, more vehicles (tractor, backhoe, forklift, crane, garbage truck, golf cart, floats, pontoon).

Known and open: a thin line may show where a shirt meets the trousers on some bodies; moustaches turn into scribbles on the lightest crowd shapes; `prop_signal` shows no lit lamp in the viewer; rocks show concrete lines close up.

## How to test
- `python3 -m http.server` in the repository, then `/art/style/`.
- Build again (in `art/src`, needs `pip install bpy numpy` and gltf-transform, meshoptimizer in `art/src/node_modules`):
  - `python3 m_kit.py && node pack.mjs kit --one`, `python3 m_street.py [names] && node pack.mjs street`, `m_tree.py` → `tree`, `m_veh.py`, `m_rig.py`, `m_ride.py` → `veh`, `m_wpn.py` → `wpn`
  - `python3 m_wear.py [names]` (clothes, straight into `art/wear/`), then `python3 crowdbake.py` (the crowd's shapes)
- Far versions are made by `pack.mjs`. It keeps the outline of every model, and thins out loose leaves.

## Questions for Rod
- Houses on piers have their floors 0.3 to 0.6 m above the ground in life. The city's rooms start at ground level for now, so `raise` is off unless asked for. Right to leave it off until steps are everywhere?
- **A find for Wayfarer:** in `wayfarer/js/folk.js` the weights of the hands are the wrong way round (`SW[w + 2] = hw[i]` should be `255 - hw[i]`), so the fingers hang on the forearm, and the open hand and the fist are both drawn all the time. Here it is put right in `art/people.js` (`righten`). I left Wayfarer alone.
