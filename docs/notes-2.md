# Chat 2: Art

Owns: `art/`. Everything is made here with Blender scripts (`art/src`) and code. No packs, no downloads.

## Done (times are 23 December)
| What | Where |
| --- | --- |
| Building kit (87 pieces) and an outside for every building, from its record or its outline, at three distances. Buildings nobody can enter (kind `closed`) get a real outside too: offices, schools, warehouses, flats, by size and area, some for lease | `art/kit/`, `art/shell.js` |
| 37 surfaces, 18 grounds, glass with rooms behind it, nine letterings with Spanish accents | `art/surf/`, `ground/`, `tex.js`, `glass.js`, `letters.js` |
| 200 things that stand outdoors: signals, signs, lamps, benches, billboards, camps and checkpoints, building sites, yards, carts, Fiesta, Christmas, graves, and the 14 pieces of a fort (`fort_wall` ...) | `art/street/`, made by `m_street.py` and `m_yard.py`, put into the city by `props.js` |
| Plants: 76 with the vines, with their colors in four seasons. The city follows the game's calendar: lawns turn tan in winter, bluebonnets bloom in spring only, pecans and elms stand bare, corn dries and is cut (`seasons.js`); crowns are cards of painted leaves, 200 to 3,400 triangles near, 400 to 1,100 in the city | `art/tree/`, `Art.season(id, 'fall')` |
| 91 vehicles with doors, wheels, lamps and a steering wheel that turn: cars, work trucks, machines, the army, the airport, boats, planes, three Fiesta floats, a freight train | `art/veh/`, on the road through `cars.js` and `fleet.js` |
| 152 pieces of clothing, hats, bags, wounds and bandages; 56 outfits, 14 of them the story jobs | `art/wear/`, `outfits.js`, `people.js`, `folk.js` |
| The dead, close by and by the hundred, with limbs that come off | `dead.js`, `crowd.js`, `art/crowd/` |
| 77 weapons, tools and carried things, in every hand | `art/wpn/`, `arms.js` |
| 202 motions | `motion.js` |
| The River Walk in twelve pieces (`m_river.py`): walls with vines, beds, stairs, railings, lanterns, strings of bulbs, ten footbridges, on the wide level walk of `engine/land.js`. After any change of the ground there: `node quick/river.mjs -520 -160 120 720`, `python3 m_river.py`, pack, `node landdata.mjs` | `river_0` to `river_j` in `landdata.mjs` |
| 261 ordinary houses downtown, dressed by style from their real outlines (`m_block.py`, `outlines.json`, `quick/outlines.mjs`): blocks with shops, warehouses, stone of the twenties, hotels with balconies, glass, concrete. What they are comes from height and size (`by_itself`), many by hand (`HAND` and the list above it). From afar they are two meshes together (`land.js`, `Block`) | `bld_dt281` stands on the outline 281 of the map |
| Two squares that were bare pavement (`m_land9.py`): Alamo Plaza with a bandstand, a column, a fountain and beds with live oaks; Main Plaza before the cathedral with water that jumps out of the ground, trees, two kiosks with tables, two lawns | `bandstand`, `plazacolumn`, `mainplaza` |
| 110 landmarks, true to size, on the map's own outlines, by day and by night: the missions, the Alamo and the tower beside it, the market hall (walk in), the river theater, the arena, the airport, the Quadrangle, the tea garden, the flour mill, a park with a coaster that runs, the tall hotels and towers of the skyline, City Hall, the Tobin Center, the Alameda, the Aztec and the Majestic with their signs lit at night, the museum in the old brewery, the convention center, Saint Joseph's, the old fronts and the big store round Alamo Plaza, and the smaller sights people take a visitor to (Hays Street Bridge, which one can walk over, Kiddie Park with a carousel that turns, Confluence Park, the pavilion from Gwangju, the Blue Hole, the bandstand at San Pedro Springs, Comanche Lookout, Alamo Stadium, the McNay, the Witte with a tyrannosaur on its lawn, the Governor's Palace, the Guadalupe theater, Blue Star, the stockyards, the aqueduct, the land bridge over the parkway, the tower in Eisenhower Park, three trailheads, Morgan's Wonderland, the truck plant and the power station whose stacks one sees from far), and nine churches that `m_land6.py` builds from their outlines. Eleven are jackets: the hospital in Stone Oak, the Medical Center, the insurance bank, Mountain Laurel Hall, the mall, the big store, Trinity, UTSA, the ballpark, Stinson Field and the gate of the zoo keep the city's own building with its rooms inside and get their true size round it | `art/bld/`, `landmarks.js` (plain data), `land.js` |
| 886 pictographs, no two alike | `art/icons/` (its page shows and searches them), `icons.js` |
| Fire, smoke, embers, blasts, fireworks | `fire.js` |
| Falling rain near and far, hail, snow, leaves, dust, cedar pollen, fireflies, fog | `weather.js`, started by `live.js` |
| 32 clusters of leaves, grass and flowers, painted leaf by leaf, for my plants and for the city's own near and far | `art/leaf/`, `leaf.js`, painted by `src/leaves.py` |
| A page that shows every model, person, motion and effect by itself, for a phone too | `art/look/` |

## How it hangs together
- `art/index.js` is what a page imports. It fills in the Art contract and takes over from the stand-ins of the other chats **while the game runs**, without touching their files: `folk.js` (clothes and motions on `Folk.make`), `crowd.js` (shapes in `CrowdView`), `arms.js` (models in `combat/arms.js`), `fleet.js` (cars), `props.js` (street things and trees), `land.js` (landmarks), `live.js` (fire, weather, and `FX.flame`, `FX.boom`, `FX.smoke` of the fight).
- Switches to leave something out, before `start()`: `X.noWear X.noCrowdArt X.noArms X.noMotion X.noFleet X.noDress X.noRepaint X.noLand X.noPictographs X.noEffects = 1`, while it runs `X.noFire X.noWeather`. In the address: `?off=landmarks` or `?off=effects`.
- Models: `Art.get(id)`. Parts that move by themselves are in `userData.parts`. `manifest.json`: `paint` (places that take a color), `hold` (how a hand holds it: `at`, `lie` 1 flat with the edge aside, 2 flat with the face up; `tip`, `g2` second hand, `mz` muzzle, `top`, `rail`), `sit` (hips of the driver), `lamp` (where a lamp shines), `also` (other names).
- People: `Folk.make(...)` as before. `f.wear = outfit`, `f.play('cook.stir')`, `f.stop()`, `X.fists(f.m, right, left)`.
- Motions: `MOTION` in `motion.js`. A motion says where feet and hands have to be, the rest is solved. New one: `M('name', seconds, loop, u => sheet)`. `Art.clip(name)` gives one to anybody.
- Landmarks: `src/m_land.py` and `src/m_land2.py` model them, `src/landdata.mjs` says where they stand and what is cleared for them. The engine keeps their ground free and level (`engine/maker/23-own.js` reads `LM`); `land.js` puts the models there and does all of it alone if `X.K.Own` is missing. The courthouse, Tower Life and the library are skins: the real building with its rooms and doors stays. `on: bid` puts one on top of a building of the map (the tall hotels). `m.ins = 1` while modeling: from here on it is indoors, under electric light. `ride` in the data: a train on a track, a wheel, a drop tower (`X.ridesOff = 1` stops them).
- A model can be looked at in two seconds without a browser, on the real ground with its neighbors: `src/quick/README.md`.
- `python3 src/quick/holes.py bld_ veh_ prop_` finds faces that look the wrong way (they are not drawn in the game): run it after modeling. In `lathe` without caps the order of the list decides: from below upward it faces out.
- Windows of landmarks: glass with `room=(kind, floor)` shows a painted room behind it, and lights up room by room at night. Seen from inside it is a clean pane, and a house whose walls are mine and whose rooms are the city's own (a skin) is not drawn at all while the camera is in one of its rooms, only its shadow (`behind()` in `land.js`).
- Fire: `X.fire.at(id, { kind, x, y, z, w, d, h, power })` and `X.fire.out(id)`. Everything moves on the graphics card; three draws for all fires together. Weather: `X.air.set({ fog: .8 })`, `X.air.let('fog')`. One slider for both: `fx`.
- Leaves: a corner with surface number 99 shows a cluster of the leaf sheet; its uv runs from 0 to 1 over the colored half and from 1 to 2 over the gray one. `leafy(material)` teaches a painted material to show them. In `m_tree.py`: `t.clump(...)` as often as you like, then `t.cards((cell, ...), cover, size)`.
- People further off: `level(m, 0..3)` in `people.js`. The lists of fewer triangles are worked out once for every piece in a worker (`lib/fewer.js`) and only put together for each person. Dressing goes through `engine/work.js`, one piece of clothing at a time.
- Vehicles: `SPEC[model].paints` (colors it may have), `two` (two wheels). `livery` in `fleet.js` puts it right until the engine asks for it.
- Houses: `facade(b).garage` says where the garage beside a two-story house stands.

- Seasons: `X.season()` gives `winter`, `spring`, `summer` or `fall`, `Bus` says `season` (0 winter to 3 fall) when it changes. A season is 28 days of the game's clock, Last Flight Out starts in the third week of spring. `await X.turnSeason('winter')` shows another one, `X.turnSeason(null)` goes back to the calendar.
- Equal models share their geometry (`pieces()` in `art.js`): never change a geometry from `Art.get` in place, clone it first. Unused ones are let go after half a minute, landmarks after three (on a phone after 15 seconds).
- Sitting in a skirt, a robe or a long coat: `lap(m)` in `people.js` lays the cloth over the legs as soon as both thighs are up. Short hair fades into the neck, put-up hair has its hairline (`hairline`).
- Glass of a landmark can be a hall that is lit all evening: `room=(HALL, floor)` in `arch.py`.
- Cars: `X.carAge = 0..1` (dust, then rust; `age.js` puts it into the city's material by the flag `CAR` and into `Mats.car`), `Art.get(id, { burnt: 1 })`. In the viewer: "Condition" on every vehicle.
- Vines: `tree_ivy1` to `tree_ivy4`, flat against a wall at z = 0.
- Memory, measured 24 December at 07:43 with the phone's preset, a new life in Two-One-Oh standing on the River Walk: 176 MB of textures (108 of them the surfaces of the whole city), 62 MB of buffers, 303 MB of heap.
- A test in Safari's engine: `apt-get install webkit2gtk-driver xvfb`, then drive `/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser --automation` through `WebKitWebDriver`. The style page runs there without a warning.

## Next
In this order, if somebody goes on from here:
1. Rear doors on hatchbacks and vans that open (the front doors do).
2. The heavy ones on a diet: 22 models have more than 30,000 triangles close by (the budget). In thousands: `marketsquare` 49, `artmuseum` 48, `fiesta` 45, `cityhall` 41, house 338 40, `contessa`, `quadrangle` and `truckplant` 39, house 248 and `stanthony` 38, house 201 37, house 310 and `gunter` 36, house 123, `pearl`, `lamansion` and `menger` 35, house 280 33, house 156 32, `alamo` 31, house 53 and `medarts` 30. Only their near versions; from 150 m on all are light.
3. Whatever Rod says about the questions below.

Known and open:
- Six places along the River Walk where a house of the map stands on the water and nobody gets past on that side: (-436, 83), (-276, 50), (-304, 71), (-278, 63), (-202, 202), (-322, 358). `quick/passage.py` finds them. Three restaurants stand partly on the walk (224979745, 224979776, 225099619): five meters back would open it.
- Small wedges of bare ground beside a bed near (-243, 62) and at the foot of a house near (-199, 205).
- Five main doors downtown lie in the wall between two houses (86 and 87, 173, 211, 349 of `outlines.json`): the city's door data, see `docs/requests.md` of 07:26. Thirteen of the 261 houses are parking garages in the city's records (`SHUT` in `m_block.py`); they look like offices with shut doors, open decks would be truer.
- A thin line may show where a shirt meets the trousers on some bodies; moustaches turn into scribbles on the lightest crowd shapes; `prop_signal` shows no lit lamp in the viewer; rocks show concrete lines close up.

## How to test
- `python3 -m http.server` in the repository, then `/art/style/`, `/art/look/` (every model, person, motion and effect by itself) and `/art/icons/`.
- Build again (in `art/src`, needs `pip install bpy numpy shapely` and gltf-transform, meshoptimizer in `art/src/node_modules`):
  - `python3 m_kit.py && node pack.mjs kit --one`, `python3 m_street.py [names]`, `python3 m_yard.py [names] && node pack.mjs street [prop_name ...]`, `m_tree.py` to `tree`, `m_veh.py`, `m_rig.py`, `m_ride.py`, `m_work.py` to `veh`, `m_wpn.py` to `wpn`
  - `python3 m_land.py [names] && node pack.mjs bld [bld_name ...] && node landdata.mjs`
  - `python3 icons.py` (`--quick` without the ones traced from models)
  - `python3 m_wear.py [names]` (clothes, straight into `art/wear/`), then `python3 crowdbake.py` (the crowd's shapes)
- Can one walk through? `python3 quick/passage.py rva` (in `art/src`) goes along both sides of the River Walk with a body of 0.6 m and prints every place that is closed, without a browser. `python3 quick/climb.py` climbs all its stairs and footbridges in both directions. `python3 quick/doors.py` looks whether anything of mine stands in a door downtown. What is solid on a landmark is in `cols` (`sol(...)` while modeling): after changing a wall or a railing, run the first two. A solid that hangs (the parapet of a bridge one walks under) needs the kind `'hang'`, or it reaches down to the ground.
- Far versions are made by `pack.mjs`. It keeps the outline of every model, and thins out loose leaves.
- A thin sheet that is seen from both sides: `both(m, rings)` in `m_yard.py` and `m_work.py`. `m.mesh` without `uv` turns all faces outward by itself.

## Questions for Rod
- Houses on piers have their floors 0.3 to 0.6 m above the ground in life. The city's rooms start at ground level for now, so `raise` is off unless asked for. Right to leave it off until steps are everywhere?
- **A find for Wayfarer:** in `wayfarer/js/folk.js` the weights of the hands are the wrong way round (`SW[w + 2] = hw[i]` should be `255 - hw[i]`), so the fingers hang on the forearm, and the open hand and the fist are both drawn all the time. Here it is put right in `art/people.js` (`righten`). I left Wayfarer alone.
- Downtown, the map says four or five floors for nearly every building. The new faces are as tall as the houses are in life, so some have more rows of windows than floors one can walk. Leave it, or should the rooms get more floors?
- The bandstand, the column and the fountain on Alamo Plaza and the water, kiosks and lawns on Main Plaza are invented: in life these squares are laid out differently, and were bare stone in the city's data. Keep them?
