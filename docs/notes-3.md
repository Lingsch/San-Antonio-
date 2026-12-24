# Chat 3: Rooms and objects

Owns: `things/`. Last written: Thu 24 Dec, 08:12.

## Done
- **The object list**: 1,430 kinds with size, weight, material, price, uses and food values (`things/kinds/`). Work list 1.
- **Models**: every kind has one (1,430 of 1,430), made by short scripts in `things/src/m_*.mjs`, baked with shade, 11.7 MB in 12 packs. Work list 2.
- **Plans**: every ground floor of the city maker, homes with stairs and upper floors, and every floor of apartments, offices, hotels, hospitals and towers with corridors, stairwells and elevators that run. Buildings downtown keep to their real outline (`plans/outline.js`). Rooms that would be too big are divided (`share` in `plans/house.js`) and every room has a door (`reachable`). Every tall house has a lobby behind its front door, wherever that is; big hotels a breakfast room and a hall for a hundred beside it; doors in crooked outlines get a passage of their own. Work list 3.
- **Furnishing** by room, neighborhood, wealth and who lives there. The ways between the doors of a room stay free (`plans/ways.js`): what stands in one moves along its wall, turns to another one, or goes; a sofa steps aside. Every drawer, cabinet, refrigerator and shelf holds something. Work list 4.
- **Using and carrying**: about 100 verbs, tapped or held to do it by hand. Lifting, footprints, stacking, throwing, breaking, pushing, storing in anything that holds things. Work list 5 and 6. 
- **Stores**: single goods on every shelf in four levels of detail, carts, registers, self-checkout, machines, the warehouse store, shoplifting as an event. Work list 7.
- **Power and water** by neighborhood, building and room: breakers, outlets, cords, generators, batteries, water heaters as a last tank, brown water. Work list 8.
- **Cooking** in three settings: pans on burners, food with two sides, ovens, microwaves, toasters, coffee, grease fires, food that goes bad. Work list 9.
- **Boarding up and breaking**: planks with nails on doors and windows from both sides, bars, furniture that holds a door, glass that breaks and can be replaced, climbing through, locks to pick, force, change and mend, doors to hang; furniture chopped into boards and scrap, appliances that stop running and are repaired; ladders lead to the roof. Work list 10.
- **Building mode** (key K, or the hammer on a phone): inside walls, doors, windows, rooms, floors, paint, furniture from a catalog of every kind, outside walls and rooms added to the house with a roof of their own. In Two-One-Oh it costs money, in Last Flight Out boards, nails and hours. Undo for everything.
- **Garages**: beside two-story homes, and in front of ranch homes (one home in three), with a door that lifts, a workbench, tools, room for a car, and a door into the house. Behind the ones in front lie one or two more rooms. Only narrow two-story homes (three in a hundred) still have a drawn door that doesn't open.
- **Cars part by part**: open the hood of any parked car, take out, swap, fill up and mend 14 parts, change wheels with a jack, tires, spare wheels in the trunk; trunks hold real things.
- **Gardens**: dig a patch with a shovel, 17 crops that sprout, grow, dry out, get ripe and are picked; pots and raised beds; rain waters them.
- **Pools**: the painted pools of the city are real now, about one home in ten has one behind it. So are the 1,220 pools the map knows, with their own outlines: at hotels, apartment houses, clubs, parks, up to the wave pool of the water park (111 m), with ladders, lounge chairs and umbrellas; on a slope their stone follows the ground. Jump in, swim, climb out, turn on the lamp, skim leaves, clear green water; hot tubs that bubble; round pools above the ground; dig your own in building mode; hydrants that can be opened with a wrench.
- **Churches**: eleven downtown have a nave with a high ceiling, pews, an altar, candles and stained light instead of offices (`makeNave` in `plans/tower.js`, `nave` in `plans/culture.js`), by the word church in their name.
- **Street objects**: benches, bins, dumpsters, swings, mailboxes, carts, barrels, barriers, planters of the city maker are things as soon as you touch them or a car hits them.
- **Cinemas, theaters, museums**: halls with a program (eight invented films, painted live on the screen), tickets from a machine, dark while the film runs, "Watch it to the end"; stages with curtains that close, scenery, lights and a play, a band or a recital set up; museums cut into galleries by subject, 16 painted pictures, labels and panels to read, a bell to ring, a wall of gears. Televisions show programs by the hour, six channels. Arcade machines have screens with games on them.
- **Hanging things up**: a picture, clock, mirror or shelf in the hands goes on the wall one looks at ("Hang it up"), when no window, door or other picture is in the way (`wallSpot` in `use/place.js`).
- **Small things that make rooms feel right**: drawn curtains and blinds keep the daylight out; swings, rocking chairs and porch swings move with whoever sits in them (`use/sway.js`).

## Next
Check everything with fresh eyes, both games, phone and PC; from 07:00 on only repairs.

## Known and open
- In four of 362 houses downtown a wall stands less than a meter behind one leaf of a double door (300000021, 300000127, 300000137, 300000208).
- In 698 homes checked, 24 of 6,730 rooms on the ground floors can't be walked into past the furniture (small bedrooms with a big bed, a powder room with the toilet behind the door); five of them are rooms whose only door goes to the garage. One front door (214348897) is blocked. In small baths the tub begins half a meter behind the door.
- Narrow two-story homes (three in a hundred) keep a garage door that is only drawn.
- An elevator's panel has no numbers on it, the floors are chosen from a list. The original windows of a house cannot be walled up by hand, only boarded up.
- After the build for eight two repairs went in, tested by me alone: nothing is put down through a wall any more (`spotFor` in `use/place.js`: a ray from the chest at two heights, then other sides of the body), and holding E lifts a thing even when somebody else's button has the E (`UI.offer` in `use/act.js`: a tap is theirs). Both were in every version before.
- Five main doors downtown lie in a wall between two houses, so one leaves one house into the lobby of the next (300000086 and 087, 173 into 172, 211 into 204, 349 into 348; found by Chat 2, `st` in `art/src/outlines.json` tells which edges look at a street). In 300000142 a few rooms reach across the gap between two wings.
- Where a passage meets a crooked front, a corner of its floor lies up to 40 cm out on the pavement, flat.
- 73 mapped pools lie inside buildings and are left out, about twenty lie on ground too steep for one and stay painted.
- Engines of trucks and minivans look small under their hoods.

## How it fits together
- `kinds/index.js`: `KIND.skillet` and so on. No three.js in there, any chat can import it. Extras are explained at the top of `kinds/core.js`. `n` is the name, `pcs` how many are in a box.
- `models/load.js`: `await loadManifest(); await want(['kit_skillet'])` or `want('all')`; `model('kit_skillet')`.
- `plans/`: `floorsOf(building record)` gives the floors (walls, rooms, stairs, things). `house.js` homes, `ground.js` the maker's shops, `tower.js` upper floors, lobbies (`T.lob`) and passages, `outline.js` real outlines, `furnish.js` and `homes.js` furniture, `ways.js` free ways between the doors, `fill.js` what is in every drawer, `shopfit.js` lamps and signs, `skin.js` floors and wall colors. All of it comes out of the seed. `floorsOf.steps` does the same in bites.
- `view/`: `rooms.js` builds what is near in bites of a few milliseconds (`plan`, `build`; a house outlives its square, `relink`), `walls.js`, `glow.js` light in a room, `goods.js` store shelves, `mat.js` the material, `boards.js` planks and shards, `outside.js` what the city maker's outside must give up so that my rooms fit (ceilings, slabs, eaves, panes).
- `use/`: `state.js` what has changed (`S.things`), `aim.js` what you point at, `hands.js` arms and motions, `verbs.js` the uses, `live.js` things that move, `fall.js`, `place.js`, `act.js` keys, buttons and touch, `panel.js` lists, `shop.js` stores, `grid.js` power and water, `power.js` lamps, `cook.js` and `cookbook.js`, `lift.js` elevators, `openings.js` doors and windows, `breaking.js` breaking, mending, ladders, `builder.js` + `building.js` building mode (`plans/edit.js` puts the changes into a plan, `view/built.js` and `view/outside.js` draw the outside), `trunk.js`, `carwork.js` (`view/carbody.js` cuts hoods and lids out of the city's cars), `garden.js`, `swim.js`, `shows.js` films, tickets, curtains, bells.
- `plans/garage.js` garages (`garageBox` beside, `frontOf` and `addFront` in front: the house is laid out in what is left beside it), `plans/culture.js` cinemas, theaters, museums. `view/pool.js` water, `view/freepool.js` pools of any outline (inside, nearest edge, hole in the ground, basin), `view/street.js` turns the city's street props into things (`CITY` says which is what), `view/screens.js` everything with a picture on it, `view/film.js` the films and programs, `view/art.js` paintings and scenery, `use/exhibits.js` what is written in museums.
- **Things** (contract, all real): `near use put give inside get kind`, and more: `spot(id, 'seat', n)`, `taken`, `held(who)`, `count(who, kind)`, `draw(who, kind)`, `turn(id, kind)`, `mark(id, state)`, `label(id)`, `bill pay price tab`, `grid.power(area, on)`, `grid.water(area, on)`, `grid.why(id)`, `spent(id)` (above 1 it is spoiled), `judge(id)`, `hit(id, damage, who)`, `broken(id)`.
- **Doors and windows** (`use/openings.js`), also as `Act.do(who, verb, { key })` or without a key for the nearest: `board unboard smash glaze through newlock picklock ram mend hangdoor unhinge bar`. `openingsOf(house, floor)`, `stateOf(o)`, `holds(o)`, `hurt(o, damage, who)`, `shines(bld)` how much light shows outside (0 to 1).
- **Hooks a game may fill in** (`X.` name): `gain(who, needs)`, `skillOf(who, name)` (0 to 100: `woodwork`, `lockpicking`, `cooking`), `cookSkill(who)`, `powered(thing)`, `water(thing)`, `sleep`, `wallet`, `priceOf(kind, building)`, `lawless()`, `hasKey(door, who)`, `bank`, `phone`, `computer`, `dress`, `carryMore(who)`, `struck`, `placed`, `weaponId(kind)`, `moreUses` (list), `folkOf(building)`, `leftOver`, `gridPlan`, `kitchen`, `mayBuild(who, building, order)`, `buildPrice`, `buildTime(who, minutes)`, `tvShow(thing, channel)` (a name out of `SHOWS` in `view/film.js`: `alert`, `static`, `news` …), `dimLamp`.
- **Offered to others**: `X.inPool(x, z, y)`, `X.splash(x, y, z, size)`, `X.burst(hydrant)`, `Pools`, `showing(building, hall)` and `later()` in `view/screens.js`, `X.knock` also throws street things.
- **Bus**: `take put use switch locked slept power water breaker built broke fire refuel elevator ride thing gonething`, `paid { who, to, sum, for }`, `crime { who, what: 'shoplifting' | 'breakin', to, x, y, z }`, `carfix`, `grown`, `knocked`, `building`, `film { bld, hall, film, left }`. Whoever sits gets `use` with verb `sit` and the `spot`.
- **Settings**: `loose` (how many loose objects are drawn), `cooking` (0 press once, 1 a few steps, 2 by hand), `screens` (pictures a second on screens, 0 stands still).

## Keys
E use, hold E to lift or do it by hand, T take, R everything else it is good for (at a door or window: boards, bar, lock, glass), G put down, left click throw, Q use what you hold. A second button for something else in reach is Z, a third U. K building mode. On a phone: tap, hold, drag, flick.

## How to test
- `node things/kinds/check.mjs` checks the list. `node things/src/build.mjs` builds what changed, `--check` only looks.
- `things/src/sheet.html?tag=kitchen` shows models side by side, `&open=1` opens every door and drawer, `&ids=a,b,c` picks some.
- `things/try.html?test&x=2600&z=1500` puts you into the city with rooms on.
- In the page: `(await import('/things/index.js')).stats`, `.Houses`, and `bites` in `view/rooms.js` (longest piece of work per kind, in ms).
- What I ran last: 2,385 buildings planned (583,943 things, 0 bad), 1,980 homes (0 rooms without a door), 698 homes walked through on a grid with the true width of the body (24 of 6,730 rooms out of reach, before 89), 352 ranch homes with garages, 362 buildings downtown with all 718 doors, 30 landmark buildings, 1,293 mapped pools; in the browser every use of every kind (1,838, 0 errors), stores, cooking, power, elevators, boards and locks, breaking and ladders, garages with cars, cinemas, museums, pools, saving and loading (in the running city, too, and with something in the hands).

## Questions for Rod
- Labels show only what is inside (MILK, BEANS), no brand names. Real store names stay on the stores in Last Flight Out. Right?
- Clothes lie folded or hang as objects here. How they sit on a person is Chat 2's part.
- Shoplifting: walking out without paying is an event that people and the police answer. In Two-One-Oh the price is on every thing, food without tax, the rest with 8.25%. Right?
- Schools and churches have rooms, chairs and books like every other place. They stay out of bounds for crime and weapons.
- Lock picks are a thing in the game: a bar that fills, better with skill, loud when they break. Nothing of it explains how a real lock is opened. Keep it?
- One dead needs a few minutes for a boarded front door, ten need under a minute. More, or less?
- A broken window can be glazed with a pane from the hardware store ($24). Should landlords or insurance pay for that in Two-One-Oh?
- Vegetables are ripe after 6 to 12 days of the game (a day is 48 minutes). Slower?
- Garages belong to two-story homes that stand far enough from the next one, and one in five is unlocked. Right?
- Churches have no real pictures or statues inside, only pews, an altar, a plain cross, candles and colored light. Is that right for you, and should mosques, temples and synagogues get halls of their own?
- Hotel pools can be used by anybody. Should a hotel mind?
- Only what stands in sales rooms, food in restaurants and what lies in a museum's racks carries a price. The rest of a store belongs to it as well, but nobody sells it. Right?
- Street things belong to the building they stand next to: taking a bench from a front yard is theft, a barrier from the road is not.
- The eight films, their titles and posters are invented (`FILMS` in `view/film.js`), so are the paintings. Do you want other titles? You may simply write them into that list.
- Museums keep the real names of the city, but what hangs in them is invented. Real pieces of a real museum would need their permission.
