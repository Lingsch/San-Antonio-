# Chat 3: Rooms and objects

Owns: `things/`. Last written: Wed 23 Dec, 23:50.

## Done
- **The object list**: 1,319 kinds with size, weight, material, price, uses and food values (`things/kinds/`). Work list 1.
- **Models**: every kind has one (1,319 of 1,319), made by short scripts in `things/src/m_*.mjs`, baked with shade, 9.7 MB in 12 packs. Work list 2.
- **Plans**: every ground floor of the city maker, homes with stairs and upper floors, and every floor of apartments, offices, hotels, hospitals and towers with corridors, stairwells and elevators that run. Buildings downtown keep to their real outline (`plans/outline.js`). Rooms that would be too big are divided (`share` in `plans/house.js`) and every room has a door (`reachable`). Work list 3.
- **Furnishing** by room, neighborhood, wealth and who lives there. Every drawer, cabinet, refrigerator and shelf holds something. Work list 4.
- **Using and carrying**: about 100 verbs, tapped or held to do it by hand. Lifting, footprints, stacking, throwing, breaking, pushing, storing in anything that holds things. Work list 5 and 6. Open: the trunks of cars.
- **Stores**: single goods on every shelf in four levels of detail, carts, registers, self-checkout, machines, the warehouse store, shoplifting as an event. Work list 7.
- **Power and water** by neighborhood, building and room: breakers, outlets, cords, generators, batteries, water heaters as a last tank, brown water. Work list 8.
- **Cooking** in three settings: pans on burners, food with two sides, ovens, microwaves, toasters, coffee, grease fires, food that goes bad. Work list 9.
- **Boarding up and breaking**: planks with nails on doors and windows from both sides, bars, furniture that holds a door, glass that breaks and can be replaced, climbing through, locks to pick, force, change and mend, doors to hang; furniture chopped into boards and scrap, appliances that stop running and are repaired; ladders lead to the roof. Work list 10.

## Next
1. Building mode: walls, doors, windows, rooms, floors, paint, furniture to buy and place. 2. Garages beside two-story homes, engines part by part, trunks. 3. Pools and gardens. 4. Museums and theaters. 5. From 07:05 on only fixes.

## How it fits together
- `kinds/index.js`: `KIND.skillet` and so on. No three.js in there, any chat can import it. Extras are explained at the top of `kinds/core.js`. `n` is the name, `pcs` how many are in a box.
- `models/load.js`: `await loadManifest(); await want(['kit_skillet'])` or `want('all')`; `model('kit_skillet')`.
- `plans/`: `floorsOf(building record)` gives the floors (walls, rooms, stairs, things). `house.js` homes, `ground.js` the maker's shops, `tower.js` upper floors, `outline.js` real outlines, `furnish.js` and `homes.js` furniture, `fill.js` what is in every drawer, `shopfit.js` lamps and signs, `skin.js` floors and wall colors. All of it comes out of the seed. `floorsOf.steps` does the same in bites.
- `view/`: `rooms.js` builds what is near in bites of a few milliseconds (`plan`, `build`; a house outlives its square, `relink`), `walls.js`, `glow.js` light in a room, `goods.js` store shelves, `mat.js` the material, `boards.js` planks and shards, `outside.js` what the city maker's outside must give up so that my rooms fit (ceilings, slabs, eaves, panes).
- `use/`: `state.js` what has changed (`S.things`), `aim.js` what you point at, `hands.js` arms and motions, `verbs.js` the uses, `live.js` things that move, `fall.js`, `place.js`, `act.js` keys, buttons and touch, `panel.js` lists, `shop.js` stores, `grid.js` power and water, `power.js` lamps, `cook.js` and `cookbook.js`, `lift.js` elevators, `openings.js` doors and windows, `breaking.js` breaking, mending, ladders.
- **Things** (contract, all real): `near use put give inside get kind`, and more: `spot(id, 'seat', n)`, `taken`, `held(who)`, `count(who, kind)`, `draw(who, kind)`, `turn(id, kind)`, `mark(id, state)`, `label(id)`, `bill pay price tab`, `grid.power(area, on)`, `grid.water(area, on)`, `grid.why(id)`, `spent(id)` (above 1 it is spoiled), `judge(id)`, `hit(id, damage, who)`, `broken(id)`.
- **Doors and windows** (`use/openings.js`), also as `Act.do(who, verb, { key })` or without a key for the nearest: `board unboard smash glaze through newlock picklock ram mend hangdoor unhinge bar`. `openingsOf(house, floor)`, `stateOf(o)`, `holds(o)`, `hurt(o, damage, who)`, `shines(bld)` how much light shows outside (0 to 1).
- **Hooks a game may fill in** (`X.` name): `gain(who, needs)`, `skillOf(who, name)` (0 to 100: `woodwork`, `lockpicking`, `cooking`), `cookSkill(who)`, `powered(thing)`, `water(thing)`, `sleep`, `wallet`, `priceOf(kind, building)`, `lawless()`, `hasKey(door, who)`, `bank`, `phone`, `computer`, `dress`, `carryMore(who)`, `struck`, `placed`, `weaponId(kind)`, `moreUses` (list), `folkOf(building)`, `leftOver`, `gridPlan`, `kitchen`.
- **Bus**: `take put use switch locked slept power water breaker built broke fire refuel elevator ride thing gonething`, `paid { who, to, sum, for }`, `crime { who, what: 'shoplifting' | 'breakin', to, x, y, z }`.
- **Settings**: `loose` (how many loose objects are drawn), `cooking` (0 press once, 1 a few steps, 2 by hand).

## Keys
E use, hold E to lift or do it by hand, T take, R everything else it is good for (at a door or window: boards, bar, lock, glass), G put down, left click throw, Q use what you hold. A second button for something else in reach is Z, a third U. On a phone: tap, hold, drag, flick.

## How to test
- `node things/kinds/check.mjs` checks the list. `node things/src/build.mjs` builds what changed, `--check` only looks.
- `things/src/sheet.html?tag=kitchen` shows models side by side, `&open=1` opens every door and drawer, `&ids=a,b,c` picks some.
- `things/try.html?test&x=2600&z=1500` puts you into the city with rooms on.
- In the page: `(await import('/things/index.js')).stats`, `.Houses`, and `bites` in `view/rooms.js` (longest piece of work per kind, in ms).
- What I ran last: 2,385 buildings planned (583,943 things, 0 bad), 1,980 homes (0 rooms without a door), browser runs for stores, cooking, power, elevators, boards and locks, breaking and ladders, saving and loading.

## Questions for Rod
- Labels show only what is inside (MILK, BEANS), no brand names. Real store names stay on the stores in Last Flight Out. Right?
- Clothes lie folded or hang as objects here. How they sit on a person is Chat 2's part.
- Shoplifting: walking out without paying is an event that people and the police answer. In Two-One-Oh the price is on every thing, food without tax, the rest with 8.25%. Right?
- Schools and churches have rooms, chairs and books like every other place. They stay out of bounds for crime and weapons.
- Lock picks are a thing in the game: a bar that fills, better with skill, loud when they break. Nothing of it explains how a real lock is opened. Keep it?
- One dead needs a few minutes for a boarded front door, ten need under a minute. More, or less?
- A broken window can be glazed with a pane from the hardware store ($24). Should landlords or insurance pay for that in Two-One-Oh?
