# What the folders offer each other

Written by `node tools/hooks.mjs` from the code, 374 hooks on `X` and 247 messages on `Bus`. `X` comes from `engine/core.js`; ask with `X.name?.(...)`, because a page can leave a folder out. How the big parts fit together stands in `engine/README.md` and in each folder's own README.

## engine

| Hook | Where | What it does |
| --- | --- | --- |
| `X.again()` | boot.js:63 | the running city once more from S (after a save is loaded) |
| `X.ambient` | craft.js:72 | life overhead and on the river: airliners at the airport, barges on the River Walk |
| `X.autoTick(dt)` | presets.js:24 |  |
| `X.barges` | craft.js:76 |  |
| `X.canLeave(c)` | craft.js:58 (also lastflight/js/bus.js) |  |
| `X.carNear()` | cars.js:118 |  |
| `X.charMat(o = {})` | mats.js:8 |  |
| `X.cityLights` | citylights.js:6 |  |
| `X.craftButtons(c)` | craft.js:55 |  |
| `X.craftLine(c)` | craft.js:54 |  |
| `X.current` | weather.js:34 |  |
| `X.deckAt(x, z, top = 1e9)` | stream.js:51 (also lastflight/js/decks.js) |  |
| `X.depth(x, z)` | city.js:17 (also lastflight/js/decks.js) | how deep the water is where you stand (0 on land) |
| `X.drawNow()` | boot.js:64 |  |
| `X.farCars` | faraway.js:41 |  |
| `X.flood(x, z)` | weather.js:34 |  |
| `X.floorIn(x, z)` | stream.js:50 | the level of the house you are in, or null; the bridge under your feet (not higher than top), or -1e9 |
| `X.hgt(x, z)` | city.js:15 (also things/view/built.js, things/view/pool.js) |  |
| `X.hill(x, z)` | city.js:14 | how high the ground is |
| `X.K` | city.js:12 |  |
| `X.knock(c, vx, vz, car)` | cars.js:133 (also things/view/street.js) | weak things: what a car runs over falls over. The copy leaves its square and lies about for a while |
| `X.lightAt` | traffic.js:18 |  |
| `X.map` | map.js:55 |  |
| `X.mapActions` | map.js:46 | markers and the way |
| `X.moreButtons()` | thumbs.js:2 (also lastflight/js/thumbs.js, twooneoh/js/main.js) | The buttons for thumbs. Few of them, and only while they are of use: what you do with your hands sits low on the right, what opens a window in a row at the top. |
| `X.moved()` | boot.js:65 |  |
| `X.myCar()` | cars.js:73 (also art/index.js) |  |
| `X.newCraft(m, x, z, yaw, o)` | craft.js:38 |  |
| `X.offerDoor()` | doors.js:28 | what the use button offers when nothing better is about |
| `X.offers` | doors.js:28 | what the use button offers when nothing better is about |
| `X.oneMat(c)` | cars.js:134 |  |
| `X.outBus` | noise.js:53 |  |
| `X.plainMat(color, o = {})` | mats.js:7 | a plain color, or vertex colors when color is left out. Shared: don't change one after getting it, ask for your own with { own: true } |
| `X.prepare` | faraway.js:27 (also engine/sky.js, engine/weather.js, art/live.js) |  |
| `X.presetNow()` | presets.js:14 |  |
| `X.prompts` | doors.js:28 (also people/index.js) | what the use button offers when nothing better is about |
| `X.pushOut(e, r = .3)` | walk.js:14 |  |
| `X.resize` | boot.js:46 |  |
| `X.richAt` | city.js:19 | buildings |
| `X.rideKind(m)` | cars.js:22 |  |
| `X.rideNear()` | thumbs.js:16 |  |
| `X.roofAt(x, z)` | craft.js:21 |  |
| `X.roofTop(x, z)` | stream.js:65 |  |
| `X.runOver(e, c, v)` | cars.js:136 (also combat/index.js) |  |
| `X.sameHouse(x, z)` | map.js:66 (also lastflight/js/halls.js) |  |
| `X.saves(o)` | save.js:69 |  |
| `X.sayName` | city.js:12 |  |
| `X.settings(on)` | ui.js:31 |  |
| `X.settingsButtons` | speed.js:18 |  |
| `X.settingsNotes` | home.js:7 |  |
| `X.slim(t)` | core.js:39 | a picture that never changes again: its copy in the page's memory goes once the graphics card has it |
| `X.Snd` | noise.js:9 |  |
| `X.speed` | speed.js:19 |  |
| `X.stick(s)` | ui.js:32 |  |
| `X.takeTraffic(t, o = {})` | traffic.js:134 | a car that is hit, taken or stopped stands on its own wheels from then on |
| `X.tell(t)` | ui.js:31 (also twooneoh/js/real.js) |  |
| `X.touchButtons` | thumbs.js:34 (also engine/ui.js) |  |
| `X.traffic` | traffic.js:14 | mode: 'calm' everyday / 'panic' nobody obeys anything / 'none' empty streets |
| `X.trafficCars()` | cars.js:90 (also engine/traffic.js, art/fleet.js) |  |
| `X.trafficHere()` | traffic.js:75 |  |
| `X.trail` | trail.js:11 |  |
| `X.twoWheels(m)` | cars.js:22 |  |
| `X.usePreset` | presets.js:13 |  |
| `X.warm` | warm.js:2 | Every shader is built before the curtain goes up, so that the first rain, car or living room does not stop the picture for a tenth of a second or more. |
| `X.warmUp` | warm.js:22 |  |
| `X.waterAt` | craft.js:23 |  |
| `X.waterLevel(x, z)` | under.js:11 (also things/view/pool.js) | floods may lift the water above the map's level (engine/weather.js fills in X.flood) |
| `X.weather` | weather.js:12 |  |
| `X.wheelButtons` | ui.js:33 |  |

## art

| Hook | Where | What it does |
| --- | --- | --- |
| `X.air` | live.js:12 |  |
| `X.artMats` | index.js:25 | land: the walls of a landmark never open or thin out near the lens |
| `X.artSeason` | seasons.js:3 (also lastflight/js/town.js) | X.season() -> 'winter' / 'spring' / 'summer' / 'fall' Bus 'season' with 0 winter, 1 spring, 2 summer, 3 fall when it changes |
| `X.carAge` | age.js:2 (also art/look/look.js, lastflight/js/town.js) | art/age.js (Chat 2): cars nobody washes, and cars that burned. |
| `X.carGeo(name)` | fleet.js:23 | tracks, not wheels; or two wheels where the engine would draw four |
| `X.doorLeaf(d)` | index.js:50 | the leaf for one of a shell's doors (s.doors): it turns about its hinge at x = 0, already as wide and high as the opening, in its colours |
| `X.dressProps` | index.js:47 |  |
| `X.fire` | live.js:12 |  |
| `X.fists` | index.js:62 | close somebody's hands round something: X.fists(m, right, left), m: Folk.make(...).m |
| `X.fleet` | fleet.js:43 |  |
| `X.hurry` | land.js:73 (also things/index.js) | whoever arrives waits for the houses he will stand before (six seconds at most): without their models only the lids of their rooms hang in the air |
| `X.land` | land.js:78 |  |
| `X.motionIn` | index.js:54 | crowds and hordes made of the same people (crowd.js), whenever Chat 4's view is loaded. Awaited, so that it is there before the first crowd is |
| `X.noCrowdArt` | crowd.js:3 | (baked by src/crowdbake.py), which are the same people as close by: Wayfarer's proportions and faces, our clothes, torn and bloody for the dead. 4,200, 900 and 200 triangles. |
| `X.noLand` | land.js:4 | X.ridesOff = 1 stops the rides of the park |
| `X.noWear` | folk.js:4 | const f = Folk.make(id, { folk: a face from people/look.js, height }, { top, legs, shoes }); f.wear = an outfit by slots (people/look.js, art/outfits.js), at any time |
| `X.pictographs` | index.js:35 | 816 pictographs (icons.js): once they are here, icon('taco') of engine/icons.js knows them too |
| `X.repainted` | index.js:37 | the city's own walls, roofs and streets, painted: one layer a frame, once you are standing in it |
| `X.ridesOff` | land.js:3 (also lastflight/js/town.js) | leveled, and the landmark itself is put there: the fine model near by, the light one from far, its solids, lamps, trees and benches. The data is in landmarks.js. |
| `X.season()` | seasons.js:8 |  |
| `X.seatAt` | fleet.js:37 | where you sit and where your eyes are, from the model's own seats (seat 0 drives, 1 beside, 2 3 4 behind) |
| `X.turnSeason(s)` | seasons.js:22 | by hand: await X.turnSeason('winter'), and X.turnSeason(null) goes back to the calendar |

## things

| Hook | Where | What it does |
| --- | --- | --- |
| `X.addTo` | use/cook.js:155 |  |
| `X.askName(title, text, f)` | use/panel.js:50 |  |
| `X.before()` | view/dollhouse.js:11 |  |
| `X.burst(o)` | use/swim.js:45 (also twooneoh/js/bursts.js) |  |
| `X.busy` | use/panel.js:24 |  |
| `X.buyFrom(who, t)` | use/shop.js:38 (also twooneoh/js/real.js) | machines you put money in |
| `X.carParts(c)` | use/carwork.js:92 |  |
| `X.carrier` | use/shop.js:23 |  |
| `X.closeBuilding` | use/builder.js:116 |  |
| `X.closeHood` | use/carwork.js:92 |  |
| `X.cooking` | use/cookbook.js:51 |  |
| `X.cookPot` | use/cook.js:155 |  |
| `X.cutOutside` | view/built.js:60 |  |
| `X.dimLamp(h, q, t)` | view/screens.js:28 | a hall is dark while the film runs: asked by use/power.js |
| `X.dragged(who)` | use/act.js:40 |  |
| `X.dugAt(who)` | use/garden.js:58 |  |
| `X.engineOf(c)` | use/carwork.js:92 |  |
| `X.garageAt(x, z, r = 40)` | view/garage.js:50 | at the door, and from the car |
| `X.hasPowerAt(p)` | use/swim.js:28 | the lamp in the wall at the deep end: it hangs on the wires of the house |
| `X.hotPan` | use/cook.js:155 |  |
| `X.inPool(who)` | use/swim.js:21 |  |
| `X.insideOf(x, z, y)` | view/rooms.js:103 (also lastflight/js/halls.js) |  |
| `X.keysKnown()` | use/openings.js:94 | a lock that was changed: only its own keys turn it. The keys are things, st.lock says which one |
| `X.lift(bld, i = 0)` | use/lift.js:37 |  |
| `X.lookAt(t)` | use/panel.js:50 |  |
| `X.lookIn` | use/panel.js:38 (also twooneoh/js/real.js) |  |
| `X.menuKey()` | use/builder.js:117 (also things/use/carwork.js, things/use/panel.js, people/screen.js) |  |
| `X.menuOf` | use/panel.js:46 |  |
| `X.moreUses` | use/breaking.js:31 (also things/use/openings.js) | both stand in the list behind "More", for everything they fit |
| `X.onStreet(x, z)` | use/garden.js:55 | streets and sidewalks, parking lots, driveways, the paved strip in front of a shop: nobody digs there |
| `X.openBuilding` | use/builder.js:116 |  |
| `X.openHood(c)` | use/carwork.js:92 |  |
| `X.openingMenu` | use/openings.js:124 | R without a thing in front of you: the door's or the window's own list. With one, its rows come below that thing's |
| `X.openTrunks(x, z, r)` | view/carbody.js:57 |  |
| `X.paneAt(x, y, z, push, by)` | use/openings.js:85 | something flies against a wall: through the window if there is one, and then it is slower. push: how hard it comes. Gives what is left of its speed, or 0 |
| `X.payHere(who, t)` | use/shop.js:31 (also twooneoh/js/real.js) |  |
| `X.payLabel(t, who = 'you')` | use/shop.js:32 |  |
| `X.pickFrom(title, L)` | use/panel.js:45 | a short list to choose from: [{ label, icon, go }] |
| `X.plantIn(who, t, id, n = 6)` | use/garden.js:37 |  |
| `X.plantWord(p)` | use/garden.js:52 | how a plant is doing, in words |
| `X.poolBy(x, z, e)` | view/pool.js:38 |  |
| `X.poolEdge(p, x, z)` | view/pool.js:41 |  |
| `X.poolNear(t, x, z)` | view/pool.js:41 |  |
| `X.potRedraw` | use/cook.js:155 |  |
| `X.potRoom(box, t)` | use/cook.js:154 |  |
| `X.pressE()` | use/act.js:45 |  |
| `X.readIt(t)` | use/panel.js:50 |  |
| `X.setOn` | use/verbs.js:52 |  |
| `X.shove(who, t)` | use/act.js:84 |  |
| `X.showSheet(o)` | use/panel.js:41 |  |
| `X.splash(x, y, z, size = 1, o = {})` | view/pool.js:78 |  |
| `X.tag` | use/shop.js:36 |  |
| `X.titleOf(i)` | view/screens.js:50 |  |
| `X.trunkAt(t)` | view/carbody.js:56 | for pointing at what lies in it (use/aim.js asks) |
| `X.trunkOf(c)` | use/trunk.js:32 |  |
| `X.unload(t)` | use/trunk.js:38 |  |
| `X.usesFirst(t, who)` | use/cook.js:153 | the order in which they are offered |
| `X.watered(t)` | use/garden.js:34 |  |
| `X.writeOn(t)` | use/panel.js:50 |  |

## people

| Hook | Where | What it does |
| --- | --- | --- |
| `X.actors` | index.js:32 | walking up to somebody |
| `X.Beasts` | beasts.js:78 |  |
| `X.beastTick()` | beastart.js:152 |  |
| `X.bodyTest` | beastart.js:172 |  |
| `X.faceY` | index.js:32 | walking up to somebody |
| `X.floor(x, z, y)` | index.js:21 |  |
| `X.folkOf(id, unit = 0)` | index.js:30 | who lives there, for whoever furnishes the rooms (things/plans/homes.js) |
| `X.menuKey2()` | screen.js:18 (also lastflight/js/main.js) | things/use/panel.js closes its own boxes first and then asks this one |
| `X.squares` | index.js:21 |  |
| `X.townOff()` | street.js:135 (also lastflight/js/town.js) | a shot, a blow, a scream: grown-ups run or freeze, children are always walked off out of reach by whoever is nearest, and are never part of it |
| `X.walkOff(id)` | index.js:34 |  |

## combat

| Hook | Where | What it does |
| --- | --- | --- |
| `X.peace(who, m = 14, sec = 3, hp = 70)` | index.js:111 | a moment of peace, for points of return: nobody dead within so many meters, health back to at least this much, and nothing hurts for some seconds |
| `X.struck(f, sp, who)` | index.js:114 | something thrown by hand flies past: does it hit anybody? |

## lastflight

| Hook | Where | What it does |
| --- | --- | --- |
| `X.buildTime(who, min)` | js/bag.js:24 | a wall takes an hour or two, and you feel it |
| `X.burntAt(x, z)` | js/burnt.js:21 |  |
| `X.cartTurn` | js/carts.js:18 |  |
| `X.fiesta()` | js/ruin.js:91 (also twooneoh/js/main.js) | the flags of Fiesta hang for three weeks more, and nobody takes them down. In April somebody hangs new ones |
| `X.fireNear(x, z)` | js/fort.js:68 (also lastflight/js/garage.js) |  |
| `X.fortHas` | js/yard.js:100 |  |
| `X.gain(who, o)` | js/needs.js:52 (also twooneoh/js/real.js) | what Chat 3's objects give when you eat, drink, sit or wash |
| `X.gridPlan(area, what)` | js/after.js:112 |  |
| `X.lawless()` | js/bag.js:22 | nobody sells anything any more, and nobody asks whose wall that is |
| `X.leftOver(b, kind, t)` | js/loot.js:33 | and one sees it: on the shelves of stores and in kitchens stands only what is left (things/plans/fill.js) |
| `X.lootSpots` | js/scenes.js:49 |  |
| `X.moreEvents` | js/storm.js:77 (also lastflight/js/yard.js) | what the people in the house say about it |
| `X.muteThumbs()` | js/thumbs.js:20 | what is said stands between the thumbs; only answers need their room |
| `X.nearFort(k)` | js/fort.js:68 (also lastflight/js/garage.js) |  |
| `X.noBarges` | js/river.js:37 (also twooneoh/js/riverparade.js) |  |
| `X.placeReady(id)` | js/church.js:85 (also lastflight/js/dome.js, lastflight/js/pad.js) |  |
| `X.sceneOf(key)` | js/scenes.js:89 | which kind of place a thing you searched belongs to |
| `X.surfaceAt` | js/ruin.js:89 |  |
| `X.tapOn()` | js/after.js:111 | does water still come out of the wall at your place |
| `X.warByGame` | js/main.js:29 |  |

## twooneoh

| Hook | Where | What it does |
| --- | --- | --- |
| `X.across` | js/across.js:16 |  |
| `X.adopt` | js/pets.js:27 |  |
| `X.afterHours(b)` | js/holdup.js:48 | nobody is there: a store after hours |
| `X.ask(title, text2, opts, o)` | js/ties.js:29 | the joints |
| `X.askFavor(who, id)` | js/ties.js:46 | a favor |
| `X.atLot` | js/tricks.js:78 |  |
| `X.atScreen` | js/tricks.js:78 |  |
| `X.away` | js/awhile.js:31 |  |
| `X.awhile` | js/awhile.js:42 |  |
| `X.backseat` | js/noroof.js:38 |  |
| `X.ballot` | js/ballot.js:27 |  |
| `X.bank()` | js/real.js:49 |  |
| `X.bankWindow(who, H)` | js/links.js:31 |  |
| `X.bikeRow(b, { row, head, go, farWords })` | js/bikes.js:26 | on the phone, under Cars |
| `X.boatAsk(c)` | js/onwater.js:30 |  |
| `X.boatLabel(n)` | js/onwater.js:29 |  |
| `X.bustle` | js/bustle.js:30 |  |
| `X.camp` | js/camping.js:48 |  |
| `X.campMenu()` | js/camping.js:48 |  |
| `X.campState()` | js/camping.js:48 |  |
| `X.carService(who, H, v)` | js/cars.js:53 | the garage and the body shop |
| `X.cartHere(who, bld)` | js/real.js:46 | what lies in a cart beside you is paid with the rest, and then all of it is yours, for the shelves' own list as well |
| `X.changeHome()` | js/build.js:33 | "Change it" on the page of your home, for fingers that have no K |
| `X.charter` | js/flight.js:62 |  |
| `X.city(k)` | js/council.js:71 | what the city is like now, from -3 to 3 |
| `X.closeShop()` | js/shop.js:33 |  |
| `X.company(who)` | js/ties.js:64 | whoever is with you walks along, sits where you sit, and waits outside your shop windows |
| `X.confetti` | js/fair.js:58 |  |
| `X.cookout` | js/cookout.js:79 |  |
| `X.copWear()` | js/police.js:28 |  |
| `X.cot` | js/noroof.js:38 |  |
| `X.crackNow` | js/tricks.js:38 |  |
| `X.crewRows()` | js/crews.js:84 |  |
| `X.crime(type, o = {})` | js/crime.js:39 |  |
| `X.dance` | js/dancefloor.js:61 |  |
| `X.dayCorner` | js/noroof.js:38 |  |
| `X.dayCrowd(x, z, clock)` | js/calendar.js:17 (also twooneoh/js/team.js) | more people around it, while it is on: street.js asks this |
| `X.did(k)` | js/list.js:22 |  |
| `X.downs` | js/downs.js:43 |  |
| `X.downsRace(d = today(), n = 0, k = 0)` | js/downs.js:43 |  |
| `X.earn(who, n, from, to)` | js/ties.js:29 | the joints |
| `X.eat(who, o)` | js/ties.js:29 | the joints |
| `X.errand(o)` | js/ties.js:37 | an errand to somebody: go there, talk to them, it's done |
| `X.exactAt(x, z)` | js/daysout.js:15 |  |
| `X.fair` | js/fair.js:99 |  |
| `X.fields` | js/fields.js:107 |  |
| `X.fightButtons()` | js/fight.js:43 |  |
| `X.fightState` | js/fight.js:89 |  |
| `X.fileFor(k)` | js/council.js:37 |  |
| `X.film(id)` | js/films.js:69 |  |
| `X.fineFor(n, sum)` | js/doorstep.js:27 |  |
| `X.fireworks` | js/fireworks.js:41 |  |
| `X.firmIn(bld)` | js/storefronts.js:27 |  |
| `X.fishing` | js/fishing.js:59 |  |
| `X.fishingLicense` | js/fishing.js:59 |  |
| `X.fistsUp` | js/fight.js:89 |  |
| `X.float` | js/onwater.js:59 |  |
| `X.floatState()` | js/onwater.js:59 |  |
| `X.foe` | js/fight.js:89 |  |
| `X.freshCar(m)` | js/cars.js:55 | favors: an engine at midnight, a plate that was always yours |
| `X.fridge` | js/cook.js:78 |  |
| `X.furnish(who, h, k)` | js/decor.js:33 |  |
| `X.gameNight()` | js/team.js:40 |  |
| `X.giftable(who)` | js/ties.js:43 | gifts |
| `X.gig` | js/bandstand.js:29 |  |
| `X.give(who, k, n = 1)` | js/ties.js:29 | the joints |
| `X.giveAway(who, id, t)` | js/ties.js:44 |  |
| `X.giveBike` | js/bikes.js:27 |  |
| `X.giveSeat(w, d)` | js/council.js:68 | a chair won in a story and not in a campaign |
| `X.goodDeed(who, n = 1)` | js/ties.js:35 |  |
| `X.goToDay(q)` | js/calendar.js:23 |  |
| `X.goToGame(g)` | js/team.js:41 |  |
| `X.grab(p)` | js/hunt.js:44 (also twooneoh/js/park.js, twooneoh/js/phone.js) |  |
| `X.greet` | js/greetings.js:40 |  |
| `X.halloween` | js/halloween.js:51 |  |
| `X.hasKey(d, who)` | js/real.js:25 | who has a key: you, for your own homes, for a place that is yours or that you help to run, for your partner's door, and for one that somebody lent you |
| `X.hasThing(k)` | js/ties.js:35 |  |
| `X.heist()` | js/heist.js:39 |  |
| `X.hens(w, sum)` | js/pets.js:29 | the shelter's list: other ones every week |
| `X.homeBld()` | js/ties.js:29 | the joints |
| `X.homePage` | js/links.js:45 |  |
| `X.hunt` | js/hunt.js:52 |  |
| `X.huntState()` | js/hunt.js:52 |  |
| `X.huntUnder()` | js/hunt.js:52 |  |
| `X.hurt(who, dmg, n)` | js/ties.js:31 | something that hurts: what it is, how much, and how long it slows you |
| `X.hushVoice` | js/voices.js:14 |  |
| `X.insideScene` | js/prison.js:26 |  |
| `X.invent` | js/invent.js:17 |  |
| `X.invite` | js/crime.js:64 | in somebody else's house |
| `X.judgeWear()` | js/police.js:28 |  |
| `X.jumped` | js/fight.js:89 |  |
| `X.juryDay` | js/trial.js:58 | where it starts |
| `X.karaoke` | js/dancefloor.js:61 |  |
| `X.keepCar(who, c)` | js/cars.js:55 | favors: an engine at midnight, a plate that was always yours |
| `X.kitchen` | js/cook.js:78 |  |
| `X.lampsOn(bld, id, who = 'you')` | js/real.js:65 | the first morning before sunrise: the lamp of the room you wake up in is on, so that nobody starts in the dark |
| `X.letDays` | js/awhile.js:42 |  |
| `X.list210` | js/list.js:48 |  |
| `X.live` | js/main.js:46 | put you where you are and let the days run |
| `X.loadRows()` | js/tricks.js:78 |  |
| `X.loadSeen(a)` | js/tricks.js:72 | a trunk that an officer has looked into. gives true when it is over for you |
| `X.loteria` | js/loteria.js:28 |  |
| `X.makePlan(who, id, kind)` | js/ties.js:53 |  |
| `X.mapMarks()` | js/bikes.js:24 (also twooneoh/js/cars.js) |  |
| `X.market` | js/ventures.js:32 |  |
| `X.mateRows()` | js/mates.js:30 |  |
| `X.mayBuild(w, bld, o)` | js/build.js:20 |  |
| `X.menuBase` | js/main.js:40 |  |
| `X.money` | js/main.js:30 |  |
| `X.moreHome()` | js/decor.js:35 | from where you stand at home |
| `X.moreShelves(who, H)` | js/links.js:27 | the stores |
| `X.movie` | js/films.js:69 |  |
| `X.mud` | js/mudpit.js:40 |  |
| `X.myBed` | js/main.js:49 | beside your own bed, or at your own door |
| `X.myCarNear(r = 60)` | js/ties.js:35 |  |
| `X.nearTrade` | js/daysout.js:14 |  |
| `X.need(who, k, n)` | js/ties.js:29 | the joints |
| `X.ninety()` | js/cards.js:33 | upstairs, over the tire shop: more money, and one night in six somebody deals from the bottom |
| `X.noche` | js/arneson.js:30 |  |
| `X.noTrail` | js/bench.js:39 |  |
| `X.offerUp(who, j, u)` | js/jobs.js:52 |  |
| `X.openBag` | js/bag.js:22 |  |
| `X.openBusiness(who, kind)` | js/business.js:24 |  |
| `X.ourPage` | js/ours.js:71 | where you meet it |
| `X.ourRows()` | js/ours.js:71 | where you meet it |
| `X.ownDishes` | js/invent.js:17 |  |
| `X.ownRows()` | js/ventures.js:84 | where you find it |
| `X.parade` | js/parade.js:107 |  |
| `X.partyOf()` | js/capitol.js:58 |  |
| `X.pay` | js/main.js:30 |  |
| `X.petHome(bld)` | js/pets.js:45 |  |
| `X.petNear()` | js/pets.js:45 |  |
| `X.petRows()` | js/pets.js:58 |  |
| `X.phone(a, b)` | js/phone.js:95 |  |
| `X.phoneGo` | js/phone.js:95 |  |
| `X.phoneShut()` | js/phone.js:95 |  |
| `X.phoneUse(n)` | js/ties.js:29 | the joints |
| `X.pinned` | js/phone.js:47 |  |
| `X.planRows()` | js/heist.js:68 |  |
| `X.play(tk, job, bld, o = {})` | js/jobs.js:29 |  |
| `X.play210` | js/films.js:72 |  |
| `X.playGame` | js/games.js:40 |  |
| `X.policeSee(a, c)` | js/police.js:43 | a police officer who is standing there anyway (a wreck, a stop, a festival) sees you do it |
| `X.politicsRows()` | js/council.js:81 | where you find it |
| `X.posadas` | js/posadas.js:40 |  |
| `X.posadasNow` | js/posadas.js:38 |  |
| `X.powered(t)` | js/real.js:32 |  |
| `X.pressRows()` | js/press.js:37 |  |
| `X.priceOf(k, bld)` | js/real.js:44 |  |
| `X.prowling()` | js/crime.js:72 |  |
| `X.raceNow` | js/race.js:45 | somebody tells you about it, once |
| `X.raceSpot` | js/race.js:45 | somebody tells you about it, once |
| `X.ride` | js/park.js:42 |  |
| `X.rideGone()` | js/along.js:21 |  |
| `X.ringUp` | js/phone.js:95 |  |
| `X.river` | js/riverparade.js:55 |  |
| `X.sale(s, a, L)` | js/ties.js:41 | what somebody has out on a table in the yard |
| `X.scrap(c)` | js/cars.js:55 (also twooneoh/js/links.js) | favors: an engine at midnight, a plate that was always yours |
| `X.settled(who, bld)` | js/real.js:47 |  |
| `X.sfx` | js/sfx.js:18 |  |
| `X.sharesBed(id)` | js/family.js:35 | half of the bills, when the two of you live together and the other one works |
| `X.shelter` | js/pets.js:29 | the shelter's list: other ones every week |
| `X.shiftStart(j)` | js/jobs.js:28 |  |
| `X.sitIn` | js/along.js:21 |  |
| `X.sitting()` | js/along.js:16 | by the window: where your head is in a bus, and on the back seat of a car |
| `X.skillOf(who, k)` | js/real.js:30 | what the objects ask about your hands, and what they tell you that you've learned |
| `X.sleep(who, hours, t)` | js/real.js:31 |  |
| `X.soonDays` | js/calendar.js:23 |  |
| `X.speak` | js/voices.js:14 |  |
| `X.speeding` | js/police.js:97 | on the road: a patrol car that notices how you drive |
| `X.spyAsk(a, b)` | js/spy.js:28 |  |
| `X.standing(who, f, n)` | js/ties.js:34 | a standing in one of the city's groups, up or down; friends and rivals of theirs hear about it |
| `X.storeDoor(bld, firm)` | js/storefronts.js:20 | the door of one business: on the side of the strip where people go in |
| `X.takeThing(k, n = 1)` | js/ties.js:35 |  |
| `X.talkOffers` | js/crews.js:37 (also twooneoh/js/family.js, twooneoh/js/holdup.js, twooneoh/js/jobs.js) |  |
| `X.tamales` | js/tamales.js:57 |  |
| `X.teamLine()` | js/team.js:39 | for the paper: how they stand, and when they play next |
| `X.tellStory` | js/tricks.js:78 |  |
| `X.term` | js/prison.js:26 |  |
| `X.text` | js/phone.js:95 |  |
| `X.trafficBlocks` | js/fair.js:56 (also twooneoh/js/parade.js) | no cars in there |
| `X.trails` | js/trails.js:27 |  |
| `X.travel` | js/phone.js:83 |  |
| `X.voices()` | js/voices.js:14 |  |
| `X.volunteer(what, by)` | js/ties.js:38 |  |
| `X.wakeHome()` | js/main.js:47 |  |
| `X.wallet` | js/build.js:21 (also twooneoh/js/real.js) |  |
| `X.water(t)` | js/real.js:32 |  |
| `X.waypoint` | js/crews.js:68 (also twooneoh/js/flight.js, twooneoh/js/phone.js, twooneoh/js/race.js) | three miles, at night, with money on it |
| `X.willRows(who)` | js/heirs.js:40 |  |
| `X.yule` | js/yule.js:98 |  |

## Messages on Bus

| Message | Carries | Sent from |
| --- | --- | --- |
| `accident` | `{ who }` | twooneoh/js/needs.js |
| `act` | `{ who, verb, args }` | engine/contracts.js, twooneoh/js/story.js |
| `act2` | `{ who, story: st.id, act: n }` | twooneoh/js/story.js |
| `again` |  | engine/boot.js |
| `answered` | `{ id: c.id }` | lastflight/js/after.js |
| `armored` | `{ k, n: Object.keys(c.armor).length }` | lastflight/js/garage.js |
| `arrested` | `{ who, cs, bail }` | twooneoh/js/law.js |
| `arrive` | `{ id: t.id, x: t.x, z: t.z }` | engine/map.js |
| `ate` | `{ who, ...f }` | twooneoh/js/needs.js |
| `ateKind` | `{ who, k }` | twooneoh/js/shop.js |
| `ateout` | `{ who, bld: H.bld, trade: H.trade, min }` | twooneoh/js/shop.js |
| `begin` | `{ fresh }` | twooneoh/js/main.js |
| `billcut` | `{ who, b }` | twooneoh/js/money.js |
| `billlate` | `{ who, b, late }` | twooneoh/js/money.js |
| `billpaid` | `{ who, b }` | twooneoh/js/money.js |
| `billscome` | `{ who }` | twooneoh/js/money.js |
| `blip` | `{ who }` | lastflight/js/hud.js |
| `block` | `{ c }` | lastflight/js/after.js |
| `bluffed` | `{}` | lastflight/js/after.js |
| `born` | `{ who, id: c.id }` | twooneoh/js/family.js |
| `bought` | `{ who, bld: H.bld, firm: H.firm, name: H.name, sum: on.price }` | twooneoh/js/clothes.js, twooneoh/js/decor.js, twooneoh/js/homes.js, twooneoh/js/shop.js |
| `breaker` | `{ building: b, circuit: key, on: 0, by }` | things/use/grid.js |
| `broke` | `{ who: by, door: d }` | engine/doors.js, things/use/breaking.js, things/use/fall.js, things/use/openings.js and 1 more |
| `building` | `{ on: true, building: id }` | things/use/builder.js |
| `built` | `{ who, what: 'mend', thing: t }` | things/use/breaking.js, things/use/building.js, things/use/cookbook.js, things/use/openings.js and 1 more |
| `built_` | `{ id: p.id }` | lastflight/js/after.js |
| `business` | `{ who, biz: m.biz }` | twooneoh/js/business.js, twooneoh/js/ventures.js |
| `callpolice` | `{ by: v.id, who: v.who, type: 'threat' }` | people/talkview.js |
| `camera` |  | engine/cam.js |
| `carfix` | `{ car: c }` | things/use/carwork.js |
| `carriedOn` | `{ r }` | lastflight/js/later.js |
| `catstays` | `{ who }` | twooneoh/js/doorstep.js |
| `changed` | `{ who, id }` | twooneoh/js/clothes.js |
| `chapter` | `{ id }` | lastflight/js/stage.js |
| `chase` | `{ who: 'you', on: 1 }` | twooneoh/js/police.js |
| `chest` | `{ o }` | lastflight/js/fort.js |
| `chose` | `{ id: s.id, v: o.v }` | lastflight/js/stage.js |
| `city` |  | engine/city.js |
| `class` | `{ who, k: q.k, bld: H.bld }` | twooneoh/js/practice.js |
| `clearedroad` | `{}` | lastflight/js/storm.js |
| `climbed` | `{ who: 'you', up: q.up }` | engine/walk.js |
| `clockin` | `{ who, job: j, late }` | twooneoh/js/work.js |
| `clockout` | `{ who, ...out }` | twooneoh/js/work.js |
| `collapsed` | `{ who, why: n.water <= 0 ? 'thirst' : 'hunger' }` | twooneoh/js/needs.js |
| `combat` | `{ n, ...d }` | combat/index.js, lastflight/js/after.js |
| `comes` | `{ who: who1, id: e.id, v }` | twooneoh/js/doorstep.js |
| `cooked` | `{ id: d[0] }` | lastflight/js/pack.js, twooneoh/js/cook.js |
| `couple` | `{ who, id }` | twooneoh/js/family.js |
| `courtdone` | `{ who, R }` | twooneoh/js/police.js |
| `crash` | `{ car: this, x, z, speed: v, with: by // null, driver: this.driver }` | engine/cars.js, engine/craft.js |
| `crime` | `{ who, what: 'breakin', how, to: o.bld, x, y, z }` | things/use/openings.js, things/use/shop.js, things/view/garage.js, people/talk.js and 1 more |
| `day` |  | engine/boot.js |
| `debtfree` | `{ who, d }` | twooneoh/js/money.js |
| `did` | `{ who, to: id, verb, grade: g, min, ...out }` | people/talk.js |
| `died` | `{ to: o.to, by: o.by }` | engine/contracts.js, combat/index.js |
| `doctor` | `{ who, L }` | twooneoh/js/places.js |
| `dog` | `{}` | lastflight/js/wild.js |
| `drop` | `{}` | lastflight/js/after.js |
| `drowned` | `{ car: this }` | engine/cars.js |
| `dry` | `{ car: this.id }` | engine/cars.js |
| `effects` | `{ Fire, Weather }` | art/live.js |
| `eggs` | `{ n: o.eggs }` | lastflight/js/yard.js |
| `elected` | `{ who: w, k: 'council' }` | twooneoh/js/council.js, twooneoh/js/politics.js |
| `elevator` | `{ who: you ? 'you' : null, building: this.h.id, floor: this.f }` | things/use/lift.js, things/use/verbs.js |
| `ending` | `{ id: e }` | lastflight/js/game.js |
| `enter` | `{ who: 'you', building: now.id, floor: now.floor // 0 }` | engine/doors.js |
| `evicted` | `{ who, home: h }` | twooneoh/js/homes.js |
| `eviction` | `{ who, b, day: today() + 4 }` | twooneoh/js/money.js |
| `far` |  | engine/presets.js |
| `favor` | `{ id: D.id, j: j.id }` | lastflight/js/others.js, twooneoh/js/favors.js |
| `fed` | `{}` | lastflight/js/after.js, twooneoh/js/cook.js |
| `feddogs` | `{ n }` | lastflight/js/wild.js |
| `fell` | `{ who: 'you', height: fell }` | engine/walk.js |
| `fence` | `{ who, b, in: 1 }` | twooneoh/js/fence.js |
| `fetched` |  | engine/boot.js |
| `fight` | `{ id: v.id, who: v.who }` | people/talkview.js |
| `film` | `{ bld: at.id, hall: q.hall, film: w.f.id, left: w.left }` | things/use/shows.js, twooneoh/js/films.js |
| `fire` | `{ x: w.x, y: w.y, z: w.z, thing: pot, on: 1 }` | things/use/cook.js |
| `fixedcar` | `{}` | lastflight/js/garage.js |
| `fleet` | `{ models: Object.keys(S) }` | art/fleet.js |
| `flood` | `{ on: 1 }` | engine/weather.js |
| `flown` | `{ n: with_.length }` | lastflight/js/later.js |
| `follow` |  | engine/map.js |
| `foot` | `{ x: P.x, z: P.z, run: P.running, duck: P.duck > .5, on: underfoot() }` | engine/walk.js |
| `fresh` |  | engine/boot.js |
| `gave` | `{ id: want }` | lastflight/js/after.js, twooneoh/js/ties.js |
| `gone` |  | engine/stream.js |
| `gonething` | `{ thing: t, how }` | things/use/state.js |
| `gotcar` | `{ who, m }` | twooneoh/js/cars.js |
| `grown` | `{ who, bed: t, crop: id, n: k, what: 'plant' }` | things/use/garden.js, twooneoh/js/family.js |
| `hailed` | `{ who, id: o.id }` | twooneoh/js/noroof.js |
| `happening` | `{ id, s, e: o.e }` | people/happenings.js |
| `heir` | `{ who, from: old.name, id }` | twooneoh/js/heirs.js |
| `helpcame` | `{ id: D.id }` | lastflight/js/others.js |
| `herd` | `{ id: h.id }` | lastflight/js/after.js |
| `hide` | `{ who, bld: H.bld, firm: H.firm, k, p }` | twooneoh/js/shop.js |
| `hired` | `{ who, job: j }` | twooneoh/js/work.js |
| `hit` | `{ to: e.id, by: c.driver, type: 'car', speed: v }` | engine/cars.js, combat/index.js |
| `honk` | `{ car: c, who: 'you' }` | engine/cars.js, engine/craft.js, engine/traffic.js, twooneoh/js/crime.js and 1 more |
| `hospital` | `{ who }` | twooneoh/js/ties.js |
| `hour` |  | engine/boot.js |
| `house` | `{ id: ev.id, got: L.F[ev.id] }` | lastflight/js/people.js |
| `housesold` | `{ who, net }` | twooneoh/js/links.js |
| `hurt` | `{ to: o.to, by: o.by, damage: o.dmg, part: o.part }` | engine/contracts.js, things/use/openings.js, combat/index.js |
| `icons` |  | art/index.js |
| `indoors` | `{ bld: bid, people: indoors.ids }` | people/street.js |
| `inpaper` | `{ who: 'you' }` | people/events.js |
| `jack` | `{ who, from: c.driver, car: c }` | engine/cars.js, twooneoh/js/crime.js |
| `jilted` | `{ who, id }` | twooneoh/js/family.js |
| `joined` | `{ r, how }` | lastflight/js/crew.js, twooneoh/js/crews.js |
| `jolt` | `{ who: 'you', hurt: (v - 7) * 2.6 }` | engine/cars.js, engine/craft.js |
| `kept` | `{ ok }` | twooneoh/js/save.js |
| `kitchenfire` | `{ who, v }` | twooneoh/js/cook.js |
| `knocked` | `{ x: c.x, z: c.z, by: car?.driver }` | engine/cars.js, things/view/street.js |
| `land` | `{ who: 'you', height: fell }` | engine/walk.js |
| `laundry` | `{ who: e.who }` | twooneoh/js/links.js |
| `lead` | `{ who: c.who, bld, firm, job: s.job, rank: s.rank, by: c.id }` | people/talk.js |
| `leased` | `{ who, home: h }` | twooneoh/js/homes.js |
| `leave` | `{ who: 'you', building: was.id, floor: was.floor // 0 }` | engine/doors.js |
| `leftUs` | `{ r }` | lastflight/js/crew.js |
| `lfhour` | `{ h }` | lastflight/js/after.js |
| `licensed` | `{ who, k: 'pilot' }` | twooneoh/js/flight.js |
| `lightning` | `{ d, a, x, z }` | engine/weather.js |
| `line` | `{ id: a.id, text: t, ms: ms // 2600 }` | people/stage.js, people/talk.js |
| `list` | `{ who }` | twooneoh/js/cook.js |
| `listing` | `{ who: c.who, id: c.v, by: c.id }` | people/talk.js |
| `loaded` |  | engine/boot.js, engine/save.js |
| `lock` | `{ door: d, on, who }` | engine/doors.js |
| `locked` | `{ door: d, who: by }` | engine/doors.js, things/use/openings.js, things/use/verbs.js |
| `looted` | `{ key, got: [], model: c.model }` | lastflight/js/bag.js, lastflight/js/loot.js |
| `lostOne` | `{ r }` | lastflight/js/crew.js |
| `lowered` | `{ id: k }` | engine/presets.js |
| `made` | `{ id: r.id }` | lastflight/js/pack.js |
| `married` | `{ who, id }` | twooneoh/js/family.js |
| `mast` | `{ p }` | lastflight/js/yard.js |
| `medal` | `{ id: s.id }` | lastflight/js/stage.js |
| `met` | `{ who, id }` | people/talk.js |
| `metothers` | `{ id: D.id, n: Object.keys(o.met).length }` | lastflight/js/others.js |
| `moved_in` | `{ who, home: o }` | twooneoh/js/homes.js, twooneoh/js/links.js |
| `movedintogether` | `{ who, id }` | twooneoh/js/family.js |
| `movedout` | `{ who, home: h }` | twooneoh/js/links.js |
| `need` | `{ who, id, v, why }` | twooneoh/js/needs.js |
| `newlife` | `{ who, bg: bg.id, home: h }` | twooneoh/js/start.js |
| `noise` | `{ x, z, radius: 12 + v * 5, by: this.driver, type: 'crash' }` | engine/cars.js, engine/contracts.js, engine/craft.js, engine/doors.js and 33 more |
| `noshow` | `{ who, job: j }` | twooneoh/js/work.js |
| `number` | `{ who, id }` | people/talk.js |
| `offer` | `{ who, L }` | twooneoh/js/homeview.js |
| `oldself` | `{}` | lastflight/js/later.js |
| `oldthings` | `{}` | lastflight/js/loot.js |
| `origin` |  | engine/boot.js |
| `ours` | `{ who, what: 'start' }` | twooneoh/js/ours.js |
| `outing` | `{ who, k: 'day.' + q.id, min: d.min, with: X.company?.(who) // [] }` | twooneoh/js/calendar.js, twooneoh/js/camping.js, twooneoh/js/dancefloor.js, twooneoh/js/downs.js and 8 more |
| `ownday` | `{ day: T.day(last) }` | twooneoh/js/time.js |
| `ownhour` | `{ clock: last }` | twooneoh/js/time.js |
| `paid` | `{ who, to: bld, sum: b.total, for: b.list }` | things/use/shop.js, twooneoh/js/money.js |
| `painted` |  | art/index.js |
| `parted` | `{ who, id, byYou }` | twooneoh/js/family.js |
| `payday` | `{ who, sum: any }` | twooneoh/js/money.js |
| `peopleready` |  | people/index.js |
| `perk` | `{ who, skill: id, lv }` | twooneoh/js/skills.js |
| `perked` | `{ who, id }` | twooneoh/js/skills.js |
| `pet` | `{ who, pet: p }` | twooneoh/js/pets.js |
| `petition` | `{ who, s }` | twooneoh/js/ties.js |
| `photo` | `{ who: 'you', p: L[0] }` | twooneoh/js/phone.js |
| `promoted` | `{ who, job: j }` | twooneoh/js/work.js |
| `put` | `{ thing: t }` | engine/contracts.js, things/use/act.js, things/use/fall.js, things/use/trunk.js |
| `race` | `{ who, area }` | twooneoh/js/politics.js |
| `raced` | `{ who, win, stake, id: q.id }` | twooneoh/js/race.js |
| `raid` | `{ over: 1 }` | lastflight/js/fort.js |
| `ran` | `{ car: this, by: this.driver, to: e.id, speed: sp }` | engine/cars.js |
| `ready` |  | engine/boot.js |
| `refuel` | `{ who, car: g.car, liters: used }` | things/use/water.js |
| `released` | `{ who: 'you', how: out0 }` | twooneoh/js/police.js |
| `repute` | `{ id, n, all: o.rep[id] }` | lastflight/js/others.js |
| `retired` | `{ who }` | twooneoh/js/heirs.js |
| `ride` | `{ who, car: c, seat }` | engine/cars.js, things/use/lift.js, things/use/verbs.js |
| `roof` | `{}` | lastflight/js/storm.js |
| `roommate` | `{ who, id }` | twooneoh/js/mates.js |
| `running` | `{ who, k, d }` | twooneoh/js/council.js |
| `rvhome` | `{}` | lastflight/js/garage.js |
| `said` | `{ who: id, to: 'you', topic: text }` | engine/contracts.js, people/talk.js |
| `saidno` | `{}` | lastflight/js/others.js |
| `sat` | `{ who, s }` | twooneoh/js/life.js |
| `saved` | `{ slot, size: data.length, auto }` | engine/save.js |
| `saving` |  | engine/save.js |
| `scared` | `{ id: a.id, by: n.by, type: n.type }` | people/street.js |
| `scene` | `{ id, part }` | lastflight/js/stage.js |
| `scenedone` |  | people/stage.js |
| `season` |  | art/seasons.js |
| `served` | `{ who, days }` | twooneoh/js/law.js |
| `shiftdone` | `{ who, job: j, q: r.q ?? 50 }` | twooneoh/js/awhile.js, twooneoh/js/jobs.js |
| `siphon` | `{ n }` | lastflight/js/garage.js |
| `skill` | `{ who, skill: id, v: b }` | twooneoh/js/skills.js |
| `skipped` | `{ who, min: gone }` | twooneoh/js/time.js |
| `sleep` | `{ who, min }` | twooneoh/js/life.js |
| `slept` | `{ who, hours }` | things/use/verbs.js |
| `slider` | `{ id, value: o.value }` | engine/contracts.js |
| `smoked` | `{ n: o.load }` | lastflight/js/yard.js |
| `sold` | `{ who, biz: b, ...R }` | twooneoh/js/business.js, twooneoh/js/crime.js |
| `spill` | `{ car: c, who, speed: v }` | engine/cars.js |
| `square` |  | engine/stream.js |
| `standing` | `{ who, f, n, now: r[f] }` | twooneoh/js/ties.js |
| `stoodby` | `{ id: 'knewthem' }` | lastflight/js/scenes.js, lastflight/js/wild.js |
| `storm` | `{ n: w.storms }` | lastflight/js/storm.js |
| `story` | `{ who, step: s.id, open: 1 }` | twooneoh/js/story.js |
| `strike` | `{}` | lastflight/js/stage.js |
| `sunpower` | `{ b }` | lastflight/js/yard.js |
| `switch` | `{ thing: s, on: !!v, who }` | things/use/cook.js, things/use/verbs.js |
| `take` | `{ who, thing: ` | engine/cars.js, engine/contracts.js, things/use/act.js, things/use/verbs.js |
| `talk` | `{ who, id }` | people/talk.js, people/talkview.js |
| `talked` | `{ who: v.who, id: v.id }` | people/talkview.js |
| `tasks` | `{ who }` | twooneoh/js/state.js |
| `testified` | `{ who, f }` | twooneoh/js/crews.js |
| `text` | `{ to, text }` | engine/contracts.js |
| `texted` | `{ who, from, m }` | twooneoh/js/phone.js |
| `there` | `{ car: c, goal: g }` | engine/craft.js |
| `thing` | `{ thing: t, changed: Object.keys(o) }` | things/use/state.js |
| `thrown` | `{ who: q.from, x: p[0], z: p[2], y: c.y, yaw: c.yaw, car: c }` | engine/traffic.js |
| `tins` | `{ x: o.x, z: o.z, id: o.id }` | lastflight/js/yard.js |
| `tire` | `{ car: this, i }` | engine/cars.js |
| `together` | `{ who, id, k: v }` | twooneoh/js/family.js |
| `toilet` | `{ who }` | twooneoh/js/life.js, twooneoh/js/real.js |
| `tookhome` | `{ who, bld: owner, k: thing.k, p: KIND[thing.k].price // 0 }` | twooneoh/js/real.js |
| `tookwork` | `{ who, bld: owner, k: thing.k, p: KIND[thing.k].price // 0 }` | twooneoh/js/real.js |
| `traded` | `{ id }` | lastflight/js/after.js, twooneoh/js/invest.js |
| `trail` | `{ who, n, k }` | twooneoh/js/trails.js |
| `traveled` | `{ who: 'you', how, min }` | twooneoh/js/phone.js |
| `trialdone` | `{ who, C, side, won }` | twooneoh/js/trial.js |
| `ui` |  | lastflight/js/hud.js |
| `unwanted` | `{ who }` | twooneoh/js/law.js |
| `use` | `{ who, thing: t, verb }` | engine/contracts.js, things/use/act.js, things/use/breaking.js, things/use/carwork.js and 5 more |
| `verdict` | `{ who, guilty: 0 }` | twooneoh/js/law.js |
| `vigil` | `{}` | lastflight/js/others.js |
| `voicebox` | `{ kind: s.kind }` | lastflight/js/stage.js |
| `wake` | `{ who, min: got }` | twooneoh/js/life.js |
| `walkedout` | `{ who: e.who, bld: e.to, firm: 0, trade: People.firms(e.to)[0]?.trade, name: People.placeName(e.to, 0), open: e.sum, hid:` | twooneoh/js/real.js, twooneoh/js/shop.js |
| `wanted` | `{ who, c, heat: w.heat }` | twooneoh/js/law.js |
| `warrant` | `{ who }` | twooneoh/js/law.js |
| `wash` | `{ car: this, x: this.x, z: this.z, y: wl, v: this.speed }` | engine/cars.js |
| `washed` | `{ who }` | twooneoh/js/life.js, twooneoh/js/real.js |
| `watched` | `{ who, min: v, s }` | twooneoh/js/life.js |
| `weather` | `{ ...Sky.want }` | engine/sky.js |
| `wentout` | `{ who, id: q.pal, date: q.date, good }` | twooneoh/js/ties.js |
| `withchild` | `{ who, id }` | twooneoh/js/family.js |
| `workday` | `{ who, job: j, id: e.id, ok, choice: n }` | twooneoh/js/work.js |
| `worked` | `{ who, job: j, task: t, q, min }` | twooneoh/js/work.js |
| `year` | `{ years: S.two.years }` | twooneoh/js/family.js |
