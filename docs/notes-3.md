# Chat 3: Rooms and objects

Owns: `things/`

## Done
- The object list: 1,291 kinds with size, weight, material, price, uses and food values (`things/kinds/`).
- Model maker (`things/src/`): models are short scripts, baked with shade and packed. 1,069 of 1,291 models so far. 222 left (list: `node things/src/build.mjs --check`).
- Painted material with 48 surfaces, room light by windows and lamps (`things/view/`).
- Floor plans: every ground floor of the city maker taken over, houses with stairs and upper floors (`things/plans/`). Upper floors of apartments, offices, hotels, hospitals, schools, towers: not yet.
- Furnishing by room, neighborhood and who lives there. Every drawer, cabinet, refrigerator, shelf holds something.
- Using: about 90 verbs (open, sit, lie, switch, wash, read, write, eat, drink, wear, play, pray ...), tapped quickly or held to do it by hand. Lifting, setting down with a footprint where it will stand, stacking, throwing, breaking, pushing heavy furniture, putting into anything that holds things.
- Stores: single goods on every shelf in four levels of detail, ceiling lamps, aisle signs, carts and baskets that fill up, prices, paying at any register, machines you put money in, shoplifting as an event.

## Next
1. Upper floors everywhere (corridor, stairs, elevator, rooms on both sides). 2. Power and water. 3. Cooking in three ways. 4. Boarding up and breaking. 5. The last 222 models in between. 6. Building mode, garages and engines part by part, pools and gardens, museums and theaters.

## How it fits together
- `kinds/index.js`: `KIND.skillet` and so on. No three.js in there, any chat can import it. Extras are explained at the top of `kinds/core.js`.
- `models/load.js`: `await loadManifest(); await want(['kit_skillet'])` or `want('all')`; `model('kit_skillet')`. A kind without a model yet is drawn as a box of its size.
- `plans/`: `floorsOf(building record)` gives the floors (walls, rooms, stairs, things). `house.js` lays out homes, `ground.js` takes over the city maker's shops, `furnish.js` puts furniture in, `fill.js` says what is in every drawer and on every shelf, `shopfit.js` hangs lamps and signs, `skin.js` picks floors and wall colors. Everything comes out of the seed: the same building is always the same.
- `view/`: `rooms.js` builds what is near (one mesh a room), `walls.js` floors, walls, trim and stairs, `glow.js` the light in a room, `goods.js` store shelves, `mat.js` the material.
- `use/`: `state.js` what has changed (`S.things`), `aim.js` what you point at, `hands.js` arms, `verbs.js` every use, `live.js` things that move, `fall.js`, `place.js`, `act.js` keys, buttons and touch, `panel.js` lists, `shop.js` stores, `keys.js` key presses.
- For other chats (contract `Things` and `Plan`, all real), and more: `Things.spot(id, 'seat', n)` where to sit, `Things.held(who)`, `Things.count(who, kind)`, `Things.draw(who, kind)`, `Things.turn(id, kind)`, `Things.bill(who, building)`, `Things.pay(who, building)`, `Things.price(kind)`.
- Hooks a game may fill in (`X.` name): `gain(who, needs)`, `powered(thing)`, `water(thing)`, `sleep`, `wallet = { can(who, sum), pay(who, sum, what, building) }`, `priceOf(kind, building)`, `lawless()` nobody pays any more, `bank`, `phone`, `computer`, `dress`, `carryMore(who)`, `struck`, `placed`, `weaponId(kind)`, `moreUses(thing)`, `folkOf(building)`, `leftOver`.
- Bus: `take put use switch locked slept` as in the contracts, and `paid { who, to, sum, for }`, `crime { who, what: 'shoplifting', sum, to, x, z }`, `gonething`.

## Keys
E use, hold E to lift or do it by hand, T take, R everything else it is good for, G put down, left click throw, Q use what you hold. On a phone: tap, hold, drag, flick.

## How to test
- `node things/kinds/check.mjs` checks the list. `node things/src/build.mjs` builds what changed, `--check` only looks.
- `things/src/sheet.html?tag=kitchen` shows models side by side, `&open=1` opens every door and drawer, `&ids=a,b,c` picks some.
- `things/try.html` puts you into the city with rooms on. `?x=2600&z=1500` says where.

## Questions for Rod
- Labels show only what is inside (MILK, BEANS), no brand names. Real store names stay on the stores in Last Flight Out. Right?
- Clothes lie folded or hang as objects here. How they sit on a person is Chat 2's part.
- Shoplifting: walking out without paying is an event that people and the police answer. In Two-One-Oh the price is on every thing, food without tax, the rest with 8.25%. Right?
- Schools and churches: I gave them rooms, chairs and books like every other place. They stay out of bounds for crime and weapons.
