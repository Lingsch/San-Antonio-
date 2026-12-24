# Chat 4: Last Flight Out

Owns: `combat/ lastflight/`

## How it is built

- `combat/` is shared by both games and imports nothing from `lastflight/`. Everything it needs from outside comes in through `Crowd.use({...})` and `Combat.use({...})`, so it runs on the flat test field, on stand-ins and in the city.
- One body system for everybody a crowd holds: the dead, shoppers, soldiers, named people. `rig.js` holds the 15 bones of Wayfarer (same names, same order) and every motion as code. `body.js` makes the stand-in bodies. `view.js` draws hundreds of them in a few calls: every motion is baked into one texture, and people who need a pose of their own (you, a friend with a rifle) get a live row in that texture.
- `field.js` is the ground the crowd thinks on: a grid of half meters around the player with walls, doors, windows, low walls and water, and distance fields to run along.
- `crowd.js` steps them 30 times a second. `combat.js` is weapons, wounds, limbs, grabs. `weapons.js` is only numbers.
- `lastflight/js/story/` is the writing, as data. `lastflight/js/story.js` plays it. A script never touches the engine: it says who, where and what, the player module does it.

## Done

- 18:38 Fighting: 29 weapons for the hand, 13 guns, 7 to throw; wounds by body part, limbs that come off, shoves, grabs, quiet kills, aim help; seven kinds of dead that hear, see, follow, pile up, break doors, climb through windows; crowds of the living that shop, panic and run (`combat/test.html`).
- 19:05 Scripts for all fourteen jobs and the weekend (`story/`), about 24 thousand words, 36 to 42 turns in each run.
- 20:15 `lastflight/index.html`: title, fourteen jobs, face and name, home, rules with sliders, save slots, pause, pack. The cashier's day from register three to the front door.
- 21:00 The weekend: home, the boards, Mr. Dávila, the first raid, the store run, the blackout, the parade, the Dome or the house, the church, Sunday, the pad, the helicopter with too few seats, every ending.
- 21:05 Food, water, sleep, spirits, wounds by body part, infection, all with sliders. Fort: 14 pieces to build with, night raids, a turret.
- 21:40 The people who live with you: roles, jobs in the house, hunger, moods, fears, friendships and quarrels, twelve kinds of household events, orders, weapons, a chest.
- 21:55 The days after the weekend: streets and houses full of the dead, people calling from windows, a radio with calls and news, traders, looters, herds that cross the city, seven things to bring back (garden, water, power, clinic, school, radio, river crossing), a helicopter every four weeks, going on as somebody you saved when you go down, your old self with your things.
- 22:00 The days of the professor, the banker, the doctor, the ride operator and the shoe store cashier.
- 22:10 Fiesta medals: the 101 of the old game and 29 new ones. They hang on small stands at their places, or are earned.
- 22:15 Upper floors (`combat/floors.js`): the dead come up the stairs after you, friends follow, windows upstairs can be shot out of.
- 22:25 Somebody can come over from Two-One-Oh (`across.js`): same face, house and trade; friends from there turn up later as people to save.

- 23:20 The eight new days, each at a place you can walk through: the barge on the River Walk (`river.js`), the Alamo and the river (`places2.js`), the zoo with its animals and the little train (`zoo.js`), a patrol downtown (`police.js`).
- 24 Dec 00:10 The firefighter lives at the station on the West Side: ambulance, stretcher, a kitchen fire with a hose, the hospital, a balcony with a real ladder, a bay door that rolls down (`fire.js`). The town's own people (Chat 5) run home when the first dead walk (`town.js`).
- 00:25 The bus driver drives a bus you can walk through: seats, straps, doors, forty people, the yard on Myrtle Street (`bus.js`). Whoever follows you gets into any car with you (`riders.js`).
- 00:35 The airman's gate, invented from the ground up, with cars that drive up to the booth (`base.js`). The airport ramp: a concourse, jet bridges, airliners that follow your hands, a tug with carts, airstairs, a slide (`airport.js`).

- 01:35 The city runs down (`ruin.js`, `scenes.js`, `burnt.js`, `wild.js`): grass to the knee in the second month and to the hip in the fifth, weeds in the cracks, paper and trash, burning blocks with smoke on the horizon, black houses, vines, dog packs you can scare off or feed (and one that stays), deer and hogs, birds. Every few blocks a place where somebody tried something: checkpoint, barricade, evacuation bus, pile-up, overturned truck, camp, field clinic, graves, a drop, words on the road. The same place always has the same thing.
- 01:35 Cars (`garage.js`): look one over, siphon, fix, load the back, bolt on ram, plates, mesh, spikes, hatch, rack; make a van, bus or RV a home with bed, stove and water.
- 01:35 A radio with a calendar, taps that run until the third week, people of the story look the same when they live with you.
- 02:10 Other people (`others.js`, words in `story/others.js`): San Fernando from day 5, the Quadrangle at Fort Sam from day 7, Market Square from day 10, the Pearl from day 24, each with somebody who runs it, guards, goods that change by the day, four jobs, news that marks places on your map, a bed for the night, and help when your street gets loud. The Tow Yard charges for the roads and visits those who say no. The Vigil walks to the river with candles. People on the road, some of whom stay a night.
- 02:10 Storms (`storm.js`): every week or two from the third week, with roofs torn open, limbs across the street to chop up, and sometimes a hole over your own back room (four boards, ten nails). Wasps over front doors from the fourth month (`wild.js`). Stores run bare after two weeks, kitchens after months.
- 02:10 One bag (`bag.js`): what you take off a real shelf or out of a real trunk (things/, Chat 3) lands in the pack of this game as what it is good for, trunks hold what this game wants in there, and the builder of things/ costs boards, nails and hours.
- 02:10 146 medals. All fourteen days played from beginning to end by the helper; a man in the river, an Alamo courtyard that never got quiet, and attackers stuck behind walls are mended.
- 03:15 A car radio (`carradio.js`, music in `band.js`, words in `story/radio.js`): four stations that fall silent one after the other, key J, and the dead hear it. People in wheelchairs keep them everywhere (`wheels.js`). The airman can leave in an army truck, the police officer in the patrol car. No more red corners on hips. Cars get dusty, then rusty, with flat tires after a year; pile-ups have burnt-out cars; ivy with real leaves on the walls (`town.js` turns the dials of `art/age.js` and the seasons).
- 03:15 Nobody runs against a wall for minutes: people in a panic without a way out go down on their knees and try again, somebody sent somewhere who is stuck arrives when nobody looks, people with a name who wait behind a door are left alone (`crowd.js`, `stage.js`: `veil`).

- 05:15 Fort pieces for the days after (`yard.js`): rain barrel, hand pump, solar panel, chicken coop, smoker, cans on a line, radio mast, a car pushed across the street. 151 medals.
- 05:15 Halls (`halls.js`, one painted material, arrows on the floor inside): the Alamodome (`dome.js`: field, stands, 912 cots, a ward, a food line; before, during and after), San Fernando (`church.js`: colored windows, pews, organ, doors that open and shut). Their insides are mine; the solid blocks of Chat 2's shells are taken away while they stand.
- 05:15 The last pad (`pad.js`): an H on the runway of either base, sandbags in a ring with four ways through, lamps, a canvas hangar with the fuel, chairs, what people had to leave behind. The helicopter lands before anybody is counted, whoever goes sits in it, and the camera goes along (`V.landed`, `V.board_`, `V.fly` in `weekendstage.js`; seats in `heli_`, `effects.js`).
- 05:15 A save remembers who stood around you (`around()` in `game.js`): after a fall or a load the Dome is full again.
- 05:20 Phone: bubbles look for a free place, cards stand beside the small map, tasks with several places lead to the nearest (`HUD.auto`), pieces can be taken down by thumb.
- 24 Dec 07:20 From looking at every day with the eyes: the camera on the barge ducks under bridges (`river.js`, order 30.6), a burning house on the way home is a real house of the street (`housefire_` in `effects.js`), wrecks and roadblocks never stand on people, cars that a scene needs push the parked ones aside (`makeRoom` in `sites.js`), hospitals and airports have their own carts (`carts.js`), lamps at the airman's gate until sunrise (`base.js`), no rain inside the big halls (`halls.js`).
- 07:20 Points of return (`check()` in the script) before the four long ways of the weekend: home from the store, to the Dome, to the cathedral, to the pad. The city's own projects ("Clear it out") begin only after the story (`after.js`). A tip card goes away when what it says is over (`HUD.uncard`).
- 07:20 Lines after the workday are spoken only by somebody who is with you (`kin` in `run.js`; `doorx` in a job file is the version without them). "Get to your car" is done with any car (`go` in `stage.js`). Whoever has no seat stands by the H and waves (`V.board_`).
- 07:20 Phone held upright: one order down the screen (last block of `style.css`): small map and round buttons, task, turn and "Skip the trip", cards, weapon, finds, radio.

## Next

0. The doctor's hospital: `storey()` in `game.js` tells the maker in the page which floor it is (`X.K.World.floor`), pushes the old floor out of its memory and drops the rooms that stand; patients lie in their beds and step down when they get up (`toBed`, `outOfBed` in `stage.js`). Left: whoever stays upstairs in bed is not taken away when you go down (`V.level`), and lies on the ground floor in the same place. Cleaner than `storey()` would be to keep squares by floor in `cell()` of `things/plans/ground.js`.
0. `Save.store` and `Save.load` called by themselves double what is in the bag (wood, nails; found by Chat 3); the game's own `Game.load` doesn't. Look at `link()` in `bag.js`. Rain streaks show inside the Alamo (the curtain of `art/weather.js` in a hall longer than 20 m); `halls.js` hides them only in the Dome and in San Fernando.
1. The days after the weekend (weeks two to twenty) picture by picture, as it was done for the fourteen workdays and the weekend (`Bot.on(1)`, one picture every twenty seconds). The insides of the Dome and San Fernando on a real phone.
2. Seen from the air the runway of both bases has dark tears where the near squares end (Chat 1, `docs/requests.md` 05:30), and coming to the pad gives one "far worker" error from `mall()` in `engine/maker.js`, without harm.
3. What you hold is still drawn while you are hidden for a scene (`P.unseen`; found by Chat 2): in `combat/index.js`, `drawMore`, after `fv.draw(...)`: `fv.grp.visible = !fv.hidden`, and the same for `fv.fig`'s arm. Left alone because it was found after the last push of the night.
4. Radio calls that want to trade, letters between the places.
5. The dead who are left when a scene asks you to clear a room take up to a minute to come (the stock room of the shoe store): a mark on the last two would help.

## Where things are in `lastflight/js/`

- `game.js` a run from beginning to end, `menu.js` pages, `hud.js` everything on the glass, `state.js` the flags (`L.F`) and small helpers, `save.js` slots.
- `stage.js` `works.js` `works2.js` `weekendstage.js` act the scripts out (one method for each word of the script), `sites.js` `places.js` say where everything is, `crowds.js` fills places, `effects.js` `effects2.js` smoke, helicopters, wrecks, `kit.js` small models from code, `dress.js` clothes.
- `sets.js` pieces a story needs and the city doesn't have (gates that shut, fences, asphalt, animals, tents, flags) and what clears a place for them (`clearLot`, `clearGreen`), `decks.js` floors that travel (boat, bus) or climb (airstairs), `riders.js` people in cars.
- `roomlight.js` people in lit rooms at night, `town.js` the city's own people leave, cars age, seasons. `ruin.js` what the ground is made of (`surfaceAt`), grass, weeds, litter; `scenes.js` places with a story (add one to `KIND`); `burnt.js` fires, soot, vines; `wild.js` animals; `garage.js` cars; `storm.js` weather damage; `others.js` other people; `bag.js` the bag and the trunk; `quiet.js` buttons of the city that stay away here. `parts.js` imports them all.
- `needs.js` `items.js` `loot.js` `pack.js` body and belongings, `fort.js` building and raids, `crew.js` `people.js` those who live with you, `after.js` the days after, `later.js` going on as somebody else, `medals.js` `medals-data.js` medals, `across.js` from the other game.

## How the scripts work

- `dsl.js` has the words (`say, ask, go, use, work, opt, either, when, wave, beat ...`), `run.js` tells a story and keeps the flags, `stage.js` acts it out, `jobs/*.js` and `weekend.js` are the writing.
- A place is a name (`'reg'`, `'stock'`), never a coordinate. A person is a short id. A flag set on Thursday is asked for on Sunday.
- `back` in a job file is what comes back over the weekend. `meet` is where the others find this one when somebody else is the hero.

## How to test

- `python3 -m http.server 8123` in the repository, then http://127.0.0.1:8123/combat/test.html (fighting) and `combat/look.html` (bodies, motions; in the console `heroes()`, `bodies()`, `strip(['walk','run'])`).
- `node lastflight/js/story/check.mjs 300` must end with "all scripts are sound".
- `lastflight/index.html?job=store` goes straight to work. Jobs: store prof bank doc ride mall, and barge ramp police fire airman bus zoo alamo.
- `?job=store&at=raid` starts at a scene of the weekend: leave home davila raid friday line store blackout parade saturday hold dome dark sunday pad.
- `?job=bus&scene=traffic&f=dre:1,genefriend:1` starts a workday at one of its scenes with flags set. `Bot.on(1)` in the console plays by itself, `Bot.log` tells what it did.
- `?test` stops the clock for pictures: in the console `run(30)` goes on by a second, `await play(5)` plays five seconds, `L.teller.off = 1` holds the story still, `await Later.endless('stayed')` goes to the days after.

## Questions for Rod

- The names of the eight new heroes are mine: Tito/Vero Casillas (barge), Isaac/Ivonne Quintero (airport), Ruben/Lety Arredondo (police), Joaquín/Marta Zamora (fire), Caleb/Nadia Brooks (airman), Walter/Yolanda Mendiola (bus), Emmett/Noor Salas (zoo), Eugene/Frances Pawelek (Alamo). Any you want changed?
- Mr. Dávila can now be let in, let in behind a locked door, helped on the porch, or turned away. If you help him he walks the dead down the street, away from your house. Keep it?
- If you never go to the pad the story ends with "You never went to the pad" and the game goes on without an end. Good?
- Medals: every medal lets you carry one more pound, 151 make 68 kilos more. Too much?
- Going on as somebody else: your old self walks the city as one of the dead, with everything you carried. Your people talk about you for a few days. Keep it that way?
- The transit yard, the fire station and the gate at Lackland: the yard and the station stand where the map has them, the gate is invented and lies on open ground by the runway. Good?
- The fire station is the firefighter's home for the whole weekend, with the captain as the one who waits there. Keep it?
- The airline is called Lone Star Air, so no real airline has a plane full of the dead.
- In the days after there is no end. A helicopter comes every four weeks and one person can leave. Should there be one that ends the game for good?
- The four places where people live again have invented leaders (Sister Pilar Duarte at San Fernando, First Sergeant Lorraine Pickett at the Quadrangle, Amparo Quiroga at Market Square, Ellis Moreau, a cook, at the Pearl). The Tow Yard are the bad neighbors: they take a toll, they don't kill for fun. Is that the tone you want?
- The Vigil are people who walk to the river at dusk with candles. They don't harm anybody and nobody harms them. Keep them?
- Fires, storms, dogs, wildlife, bare shelves, other people: each has a slider under "The city". Too many?
- When you come over from Two-One-Oh, the one you go home to is your wife or husband from there only for the four jobs whose story has one. For the others it stays the one the story needs (Pops, Abuela Nena, Rafa ...). Good?
- The insides of the Alamodome and of San Fernando are made up (no pictures of the real ones were used): thirty rows of stands, a gold altar, an organ over the door. Is that all right, or should San Fernando stay closer to how you know it?
- The last flight: when everybody has a seat the story ends in the air, with your people in the open door. Do you want a word from the pilot there, or is quiet better?
