# Chat 5: Two-One-Oh

Owns: `people/ twooneoh/`

## Done

**People (both games)**
- **Lists as data** (`people/data/`): 121 skills with two perks at 25, 50, 75 and 100; 24 kinds of task; 28 papers and licenses; 84 jobs with ranks, pay, tasks, hours and papers; 28 factions; 35 crimes; prices from the end of 2026; 13 backgrounds; 40 recipes; 4 radio stations; the year's calendar; what people like, say and know.
- **People maker** (`people/maker.js`): 2.4 million people behind 1,049,000 doors, 1.1 million jobs in 77,000 businesses, all from the seed. 158 people are written by hand (`data/written.js`). People age with the year, move (`People.change(id, { home })`), marry and die; children grow.
- **Daily hours** (`hours.js`), **talk** (`talk.js` without a page, `talkview.js` the window), **the street** (`street.js`: one body at a time gets a face, figures further off, by place and hour).
- **City events** (`events.js`): about 125 a day over the whole city, forty kinds, the same for everybody with the same seed, whether you are there or not. They change people, and neighbors talk about them. `running()`, `lately(days)`, `news(e)`, `addEvent(o)`.
- **Street scenes** (`happenings.js` on top of `stage.js`, `stageprops.js` and `driver.js`): when you come close to an event it is played out; a director adds more around you (sliders "People on foot" and "Things going on in the city"). Wrecks, road rage, thieves you can trip, fights, fires, high water, a fallen wall, somebody on the ground, police stops, crime scenes, street music, carts, garage sales, races, marches. Children are never in a bad one. `Happen.start(kind)` puts one near you; `sees(x, y, z, tx, ty, tz)` in `stage.js` says if a camera can stand there.
- **Animals** (`beasts.js`, bodies in `beastart.js` and `art/beasts/`, from Wayfarer): dogs on leashes and in yards, cats, hens on the West Side, grackles on parking lots at dusk, deer in the far north, cattle and horses outside of 1604. Slider "Animals".
- **Invented names for signs** (`firms.js`): `useCity(K)`, `signName(rec, name)`.

**Two-One-Oh** (`twooneoh/js/`)
- Shell: title, 13 backgrounds, face, family, home, how life goes (`shell.js`, `start.js`, `options.js`), the first days with a short list and the few keys (`firstdays.js`).
- State without a page: `state.js`, `time.js`, `needs.js`, `skills.js`, `money.js`, `homes.js`, `work.js`, `law.js`. Everything takes `who`, so a second player fits in.
- **Work by hand**: 24 tasks (`bench.js`, `surface.js`, `sfx.js`, `tasks1..3.js`, `face.js`, `workdata.js`), shifts, ranks, bosses, interviews (`jobs.js`, `jobtalk.js`), days that go wrong (`shiftdays.js`).
- Shops, restaurants, services (`goods.js`, `shop.js`, `places.js`), cooking three ways with 40 recipes (`cook.js`), the furnished rooms joined to needs and money (`real.js`, `spots.js`).
- Phone (`phone.js`, `citymap.js`): map, messages, people, bank, jobs, homes, cars, news, lists, camera, weather, rides.
- Homes to see, rent, buy (`homeview.js`), paint and furniture (`decor.js`), clothes and closets (`clothes.js`), cars to buy, fix and sell (`cars.js`), radio in the car (`radio.js`), what comes to your door (`doorstep.js`).
- **Ties**: plans, dates, gifts, favors, friends who come along (`ties.js`), love, moving in, a wedding, children, divorce (`family.js`), weddings and funerals as scenes (`moments.js`), a will, retiring, going on as somebody else (`heirs.js`), roommates (`mates.js`), pets (`pets.js`).
- **Twelve storylines in three acts**, 257 steps (`acts1..10.js` are data, `story.js` plays them). The next act starts four to eight days after the last one ends; a step may carry `first: fx`, which happens when it opens. What crosses: the shed by the tracks (the Yard has the base's pumps, the hospital's boxes and the pistol) and the orange map (Voss Land).
- **Politics**: volunteer and neighborhood president (`politics.js`), council and mayor (`council.js`), the state house and Congress with two invented parties (`capitol.js`). What is voted on changes `S.two.city` (patrols, streets, rents, water, parks, buses, tax), and that changes police, prices, events and buses.
- **Factions**: standing with all 28, three favors each (`favors.js`).
- **Crime and law**: `crime.js`, `police.js`, `law.js`, `nerve.js`; six crews with work, ranks, running one, testifying (`crews.js`); planned jobs (`heist.js`); cards (`cards.js`).
- **Trials** (`trial.js` the room, `jury.js` the reasoning, `people/data/cases.js` eight cases and sixteen small matters): you can be one of twelve (jury duty, or "They're one short" at the courthouse), argue a case as a lawyer from the third rank on, or sit as the judge at the sixth. What really happened comes out days later.
- **The home team** (`people/data/team.js`, `team.js`): the Drovers, a season from the first of fall to the end of winter, the same scores for everybody with the same seed. On television at home, in bars, at the arena, on the radio of the street, and with money on it at Mr. Gaspar's.
- **Fights** (`fight.js`): G puts your fists up, the left button strikes, the right one guards, R changes what is in your hand (bats, tools, knives, a pistol from the counter at a range, with a permit). People fight back, run, or hold up their hands; they remember, their families too. Robbed in the street at night (slider "Being robbed in the street"). Never near a child, in a school, a church, a hospital or into a crowd: the hands come down by themselves. The numbers of the weapons are Chat 4's (`combat/weapons.js`); its crowds and dead are not used here.
- **Stories, screens and trunks** (`tricks.js`, `people/data/tricks.js`): cons by what somebody hopes for, a password puzzle on your computer at home, goods without stamps from the lot behind the flea market (Friday to Sunday, after ten), people who need insulin.
- **Time inside** (`prison.js`, `people/data/inside.js`): a cell, a yard, a kitchen and a visiting room, twelve scenes, five people who write to you later.
- **Own places**: the taco truck and the taqueria (`business.js`), twelve kinds of businesses, houses to let, bids (`ventures.js`), a small press (`press.js`).
- **Rooms of their own** (`sets.js`): a courtroom from the front and from below, a docket, a jury room, a hall with folding chairs, a cell, a yard, a kitchen, a visiting room. `const set = await openSet('court'); set.put('front', person); await set.here(); … set.end()`; the words lie over it with `across({ nobody: 1, title, sub })`. Used by trials, your own day in court, prison and your group's meetings.
- **More on the phone** (`apps.js`, `people/data/feed.js`): The Block (what neighbors write about the same events that happen in the streets, answers, posts of your own), Hello Again (dates, adults only), Eats (dinner at your door), Tickets (home games).
- **A group of your own** (`ours.js`, `people/data/ours.js`): seven kinds, from a lamp on every porch to a crew. Two friends, a name, a night, a room; 24 matters that come up, 12 things to take on (lamps make a street quieter, `S.two.calm`), growth by the week (`grow`), the other groups answer. Me, Standing, first button.
- **More to read and cook**: 158 people written by hand (`written.js`, `written2.js`: the Arredondos, the Whitlows, the Ngos, the Boehms and one or more in every part of town), 204 small stories that belong to everybody else (`moments.js`, `moments2.js`), 137 recipes (`recipes.js`, `recipes2.js`).
- **Your bag** (`bag.js`): Tab, I or a button on the phone's screen; eat, drink, take something in your hand. A tap on hunger or thirst opens it at the food.
- **Changing your place** (`build.js` on top of Chat 3's building mode, K, or "Change it" on the page of your home): whose walls they are, doing the work yourself, permits, a landlord who misses a wall, what it adds to the price.
- **Bases**: gates and passes (`gates.js`), a hole in the fence and a patrol (`fence.js`), flying lessons, a license, charters, stolen aircraft and what answers them (`flight.js`).
- "Fiesta week" copies the life for Last Flight Out (`across.js`).

- **Films** (`people/data/films.js`, `twooneoh/js/films.js`): nine short films on small stages with the city's own people, each with looks (black and white, night, dusk, cold), music made here, close-ups and end cards. In the cinema and on the television. `X.film(id)` shows one, `X.filmHold` stops it at a shot (tests).
- **Games by hand** (`games.js`, `poolhall.js`, `lanes.js`, `loteria.js`; rules and physics without a picture in `gamemath.js`): pool, bowling, darts, dominoes, ship-captain-crew, lotería on Sundays in the church hall. For nothing or for money, against somebody who is there, alone too. Bars and the bowling alley offer them, and so do a pool table, dartboard, dominoes, dice or lotería of your own. `X.playGame(kind, { foe, bet })`, `X.gameAuto` plays by itself (tests).
- **Money that works** (`people/data/market.js`, `twooneoh/js/invest.js`): fourteen invented shares and a savings account in the phone's Market app, prices worked out from the city's seed and the day, headlines that move them, what they pay out, tips from people; gas, beef, limes and other goods cost more or less by the week; taxes once a year (do them, have them done, leave something out, an audit).
- **Races** (`race.js`): Friday and Saturday nights after ten, on a straight road by the ice house, for money or for the car; by day for Redline.
- **Being driven** (`along.js`, `people/data/overheard.js`): the bus and the car that picks you up are really on the street, you look out of the window and hear what people say, and you can close your eyes and be there (setting "On the bus, or in a car that picks you up").
- **Chess** (`chess.js`; `chessmath.js` knows every rule and plays as well as whoever sits across): the table in the library, on Saturdays with the boy who's ten; any chess set of your own.
- **Registers and stores after hours** (`holdup.js`): what it does to the one behind the counter stays done; alarms, drawers, safes, and how it's found in the morning. Windows and locks worked by hand (Bus `crime`, `breakin`) are heard and seen. Never with a child in the room, never at a school, a church, a hospital or a bank.
- **The amusement park** (`park.js`): a wristband, lines with people in them, and you really sit in the wooden coaster, the wheel and the tower of Chat 2's landmark.
- **Fishing** (`fishing.js`, `people/data/fish.js`): ten kinds of fish by water, hour, weather and bait, from the bank or out of a boat; cast, wait, pull, reel; a license and a man in a green shirt.
- **Basketball** (`hoops.js`, the shot itself in `gamemath.js`): around the world, on the court behind any gym, against somebody or alone.
- **A night out** (`dancefloor.js`, `people/data/karaoke.js`): dancing with somebody in the clubs from Thursday to Saturday (left, right and a turn, on the beat of the radio's own band; two motions of my own next to Chat 2's two-step, so that a pair really holds each other), karaoke in bars on Tuesday, Wednesday and Sunday with five songs written here (you follow the tune with the mouse, a finger or the arrows, and you hear yourself).
- **Days out** (`daysout.js`, `people/data/daysout.js`): a page on the phone with everything there is to do on a day off, whether it's on, and what it costs.
- **Without a home** (`noroof.js`): a cot and supper at San Judas, a friend's couch, the back seat of your own car, day work off a corner at six in the morning, and after a week a room.
- **Cooking without a recipe** (`invent.js`; the taste itself in `taste.js`, no page): up to six things you have, a way to cook them, a name of your own; it stays on your list.
- **More in the streets** (`people/happenings2.js`): seventeen more scenes on top of the twenty-seven: a loose dog, a couch in the road, a proposal, a quinceañera picture, a mariachi, dancers, a chess board, a picket line, new neighbors, cattle, a broken main, a grass fire, lowriders on Sundays.
- **The trails** (`trails.js`): all 218 named paths of the map; walk most of one and it counts, with something to see on the way now and then. The phone knows them all.
- **The real courts** (`games.js`): 548 basketball courts on the map, each with somebody who's short one.
- **Selma Downs** (`downs.js`; card, odds and the race itself in `horsemath.js`, no page): a horse track by the end of Retama Parkway, six races on Friday and Saturday nights, twenty-two invented horses, silks, odds a crowd makes; you can look at the horses first. Betting blind loses slowly.
- **On the water** (`onwater.js`, `people/data/onwater.js`): kayaks, boats and jet skis are rented at the ramps where Chat 1's craft lie; and **the float**, an inner tube down the Mission Reach with six other people, from the middle of spring to the start of fall. The motions `tube`, `tube_can`, `tube_nap` are made here.
- **Camping** (`camping.js`, `people/data/campfire.js`): Government Canyon and McAllister Park; a tent, a fire that wants wood, stories, the sky, whoever came with you, and the morning after.
- **A deer blind** (`hunt.js`, `people/data/hunt.js`): Chema Obregón's hill past Helotes, fall and early winter; rifle, camera or binoculars. A doe with a fawn is never shot at, and nothing dies on the screen. Somebody with a felony gets the binoculars.
- **The scales** (`crews.js`, `scales`): a weigh station on the highway in the smuggling runs.
- **Two houses that don't like each other** (`spy.js`, `people/data/whispers.js`): once you're liked in one group, its rival asks what it's up to; tell them, lie, say no, or go and ask what you should say.
- **Somebody is always behind the counter** (`people/maker.js`, `cover`; `people/hours.js`, `inside`): small stores have two or three people on the payroll and their shifts leave holes; whoever fills in is worked out from the building (`x:cover.<building>.<firm>.<half of the day>`).
- **A bicycle** (`bikes.js`): every life without a car starts with one by the front door; it stays where you leave it, shows on the map, and can go missing when it's left out for days. Another costs $85 (Cars page on the phone).
- **Eating at home** (`cook.js`, `fridge`, `stowAll`): "What there is to eat" at the refrigerator lists what really stands in the kitchen, with Eat and Take; "Put the groceries away" always works (what doesn't fit goes on top of the refrigerator, that is, into the home's own list `h.fridge`).
- **Eats** brings the food to wherever you stand; in a car or in the middle of something they try again, and then it's on your step.
- **Parades** (`parade.js`, `people/data/parade.js`): the parade of flowers on Broadway, the night parade and Veterans Day on Houston Street, and floats on the boats of the River Walk. Units move along the real street, looping, and exist only near you: police car, banner, a school band that marches and plays, riders, floats made of paper flowers with giant things on them, dancers, lowriders that hop, a fire truck, and a man with a broom. The curb is full of people; traffic stays out. `X.parade` for tests (`state().run` moves it).
- **Street fairs** (`fair.js`, `people/data/fair.js`): six nights of Fiesta and Día de los Muertos on Villita Street, Cinco de Mayo and Diez y Seis on Produce Row, Juneteenth on Iowa Street. The street is closed with sawhorses, cars parked there are gone, two rows of stalls with real things on the counters, cut paper and bulbs overhead, a stage with a band that plays, couples in front of it. Things to eat, ring toss, lotería, flower crowns and sombreros you wear, twenty-four different medals to collect and trade, and cascarones: buy a dozen and break them over somebody's head (grown people only; the small ones do it to you). `X.fairNow = 'fiesta'` turns one on for a test.
- **Fireworks** (`fireworks.js`, `bursts.js`, `people/data/fireworks.js`): over Woodlawn Lake on the Fourth, downtown after the night parade and at New Year's, and out of driveways all over town on both nights. The big bursts are made in `bursts.js` (stars with tails, all on the graphics card), the small ones over the houses are Chat 2's (`X.fire.rocket`); the thunder comes as late as the distance says. You can sit down on the grass among the others.
- **Carne asada** (`cookout.js`, `people/data/cookout.js`): a text on a Thursday or Friday from somebody in the life you chose, later from whoever likes you; Saturday from four in the nearest flat park (`ground()`): a grill to turn, plates, a piñata, an aunt who dances, old people with stories. `X.cookout.invite()` forces one.
- **The lights at the end of the year** (`yule.js`, `people/data/yule.js`): from fall 23 at seven to winter 7: strands in the trees over the river and across it with their reflections, paper bags with candles on both banks, one house in three with a string under the roof, a tall tree by Travis Street with a choir. Points on the graphics card, one lot for each square; `X.yuleNow = 1` lights them at any time.
- **The night of the tamales** (`tamales.js`, `people/data/tamales.js`): the two evenings before Christmas at the kitchen table of whoever likes you: rub the masa onto the husk (a coarse grid knows how thick it is), tap what goes in, fold with three strokes. `X.tamales.tamales({ n: 3 })` is the table alone.
- **The days when people write** (`greetings.js`, `people/data/greetings.js`): Christmas, midnight on New Year's, Thanksgiving, Mother's Day, Valentine's Day, your own birthday (`X.greet.birthday()`); answers matter a little, and there may be a box by your door.
- **Dinner at a friend's place** is a plan like any other (`theirs` in `ties.js`).
- **Nobody blinks out** (`people/street.js`, `flesh`, `dressed`): the plain figure stands in for a person until the body near you is dressed.
- **210** (`list.js`, `people/data/list210.js`): an app on the phone with two hundred and ten things to do in the 210 (sixty places, thirty-two things to eat, the year, people, work, getting around, your story). Nothing has to be done and nothing counts down. A part of the game reports with `X.did('word')`; the rest is read from the life every two seconds (`F` in `list.js`). A check keeps the number at 210 and makes sure that every entry can really be noticed.
- **Voting** (`ballot.js`, `people/data/ballot.js`): election day (fall 16), seven to seven, at any library or city hall; three offices, two propositions with both sides, your own name if you're running; the paper has the results the morning after. `X.voteNow = 1` opens the polls.
- **Read aloud** (`voices.js`): the browser's own voices say what people say; off until you turn it on in How life goes, "Read aloud what people say" (whoever you talk to, or everybody close by). Nothing is downloaded.
- **The first day**: the last page of a new life lets you begin in spring, summer, fall or winter (`WHEN` in `start.js`), always on a Monday.
- **Instruments in hands** (`people/instruments.js`): whoever plays a trumpet, guitar, guitarrón, violin or accordion holds one, in every scene.
- **Dark rooms** (`holdup.js`): a store that's closed is dark, from the street too, but for the drinks and the sign over the door; so is a house that you have no business in at night. `lamps.on` of `things/view/rooms.js` is asked first. In there you see by the light on your phone.
- **While a stage is up** (`sets.js`, `alone`), nothing else is drawn: trials, halls and films run four times as fast.

## How it fits together

- `people/host.js` is the only file under `people/` that knows the engine; `people/index.js` plugs the real parts in.
- Building ids are the ones of `City.building`: `2e8 + cell * 32 + place` and `3e8 + number` for downtown outlines. A person's id is `building.household.member`, `w:name` for the written ones, `x:seed` for one made on the spot, `you` for the player.
- Saved: `S.people` (only what changed) and `S.two.p[who]` (your life). `S.clock` is minutes since day 1; a new life starts on day 29, Spring 1. A season has 28 days; one season is about one year of a life.
- `main.js` loads the parts in `PARTS`; each may export `begin(fresh)` and `step(dt)`.
- `due[kind] = (who, plan) => ...` answers a plan when its time comes; `plan(who, { k, t, ... })` makes one. `.id` of a plan is its own; the person is `.pal`.
- `X.talkOffers.push((who, id, bld, o) => [{ label, icon, act(tv) }])` adds a button to the talk window; `X.prompts.set(name, [{ label, icon, act, top }])` one to the use button.
- Windows: `choose(title, html, opts, { icon, must })`, `win({...})`, `pass(min, label, d => skip(who, d, {...}))` in `ui.js`; somebody across from you: `across({ a, title, sub })` in `face.js`, `atDoor(id)` puts you at a real door.
- A step of a storyline is described at the top of `acts1.js`; which scenes stay outdoors is the list `OUT` in `story.js`.
- Rows on the phone's bank page and on "Me": `X.ownRows`, `X.pressRows`, `X.mateRows`, `X.petRows`, `X.politicsRows`, `X.crewRows`, `X.planRows`, `X.willRows`.

## Next

The first hour on a phone, after what Chat 1's tester found (`docs/requests.md`, 24 Dec 02:45, 1 → 5): a way to get around on day one, eating, buttons big enough for a thumb. Then a long play like a player's, on a computer and on a phone, and whatever it shows.

## How to test

- No browser: `node people/test/run.mjs quick` (28 s), `node twooneoh/test/run.mjs` (5 s; `names.mjs` checks that every imported name exists, `e_words.mjs` that every skill, group, pictograph, person, place, motion and sound in the texts exists, `f_stories.mjs` plays every storyline in both acts a few hundred times, `g_politics.mjs` looks at what is voted on). `node tools/check.mjs people twooneoh` for the syntax. An ESLint run with only `no-undef`, `no-dupe-keys` and `no-unreachable` over both folders has found real mistakes; it is worth doing after every new script.
- In the browser: `node tools/shot.mjs "twooneoh/index.html?test" 1280x720 /tmp/x steps.mjs`; helpers for the steps are in `twooneoh/test/page.js`: `await life('new')`, `await job('grocery')`, `await at(building, true)`, `frames(30)`. `?test` stops the clock: only `sa.sim(seconds)` and `sa.frame()` move anything. `?nosync&still` is the real game without the cloud, for a run like a player's. One browser at a time: a second one runs this machine out of memory. Copy the folder before a long run, or saving a file meanwhile breaks it.

## Questions for Rod

- In Two-One-Oh every store and company gets an invented name, and all branches of a chain get the same one. In Last Flight Out they keep the name on the map. Streets, parks and neighborhoods are real in both. All right?
- "How work goes" starts at *Ask me each time*: by hand, or quickly. Do you want by hand as the rule?
- The strongest things that can happen near you (a killing, a shooting) are only seen afterward: tape, police, neighbors, no victim. More, or is that right?
- A night in jail and the days of a sentence go by in a few seconds, with one choice of how you spend them. Do you want to walk around inside?
- About four people in ten on a downtown sidewalk are strangers without a written story; everybody still has a home, a job and a family. Enough, or more written people?
- The council, the mayor, the state house and Congress: a term lasts one game year (112 days). City elections come about four weeks after you file; the state house and Congress are always decided on the Tuesday in the fall. Too quick?
- The two parties are called the Compact and the Alliance, and each wants about as much as the other. Do the names suit you?
- A funeral costs $6,000, a big wedding $9,500, a small press $1,100, a barber shop from $9,000, a dance hall from $70,000. Say which of these feel wrong.
- Pets can't be hurt and don't die of age. If nobody feeds one for days, a neighbor keeps it. All right?
- The animals are Wayfarer's own models. I took them over as they are. Do you want new ones for San Antonio (a longhorn, a javelina, an armadillo)?
- Marriage works for any two adults who want it.
- Hunting is in (your list has it): fall and early winter, a license, an old man who knows the hill, and nothing dies on the screen. Is that how you want it, or should it go?
- Betting on horses works like the card rooms: it loses slowly, and nobody in the game says so. Fine?
