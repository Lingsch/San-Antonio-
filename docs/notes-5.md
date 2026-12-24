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
- **Twelve storylines in four acts**, 353 steps (`acts1..11.js` are data, `story.js` plays them). The next act starts four to eight days after the last one ends; a step may carry `first: fx`, which happens when it opens. What crosses: the shed by the tracks (the Yard has the base's pumps, the hospital's boxes and the pistol) and the orange map (Voss Land).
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
- **Games on the real fields** (`fields.js`, `people/data/fields.js`): 455 soccer fields, 469 softball diamonds, 1,182 tennis courts and 73 sand volleyball courts of the map; after work and on weekends some of them are played on (a hash of field, day and three-hour block; not in the rain), one at a time, the one closest to you. The ball is a ball (`fly`), people run after it (`run`: they are moved here, not by `street.js`). Walk onto the soccer field and your feet play along; "Shoot" when the ball is close. At a diamond they're one short: six slow pitches, one swing each (`Soft.swing`; how far off the right moment you are decides how well and which way). `X.fields.begin(field)` starts one anywhere, `X.fields.state()` shows it.
- **More evenings and days of the year you can walk into**: the January march down Martin Luther King Drive with people of every age and signs they painted (`PARADE.march`, `UNIT.walkers` in `parade.js`), the stock show on Gembler Road with cattle, horses and hens in pens behind the stalls (`FAIRS.stockshow`, `pens()` in `fair.js`), Las Posadas (`posadas.js`, `people/data/posadas.js`: a procession with candles along the river that sings at three doors; take a candle and walk along), Halloween (`halloween.js`, `people/data/halloween.js`: carved pumpkins with a light in them in front of the houses for a week, most of them in King William; children in eight kinds of costumes who go from door to door, and ring at yours). `X.posadasNow = 1`, `X.spooky = 1`, `X.paradeNow = 'march'`, `X.fairNow = 'stockshow'` start them on any day.
- **Letting the days go by** (`awhile.js`): by your own bed, or under "The calendar" on the phone: until tomorrow, three days, a week, the next holidays, the first day of the next season. Shifts are really worked and paid (`work.js` without its screens), food costs money, bills come, people write; it stops for anything under "Coming up", when you lose the job, run out of money or touch the screen, and ends at home with a page of what it was made of. `X.awhile('you', clock)`.
- **Waking up** (`openview.js`): the camera goes to the side of the room with the most air, away from walls, sofas and heads.
- **A weekday in a neighborhood** (`people/happenings3.js`, on top of the other two): a yard crew that mows in lanes (and takes you on for the day), the mail from door to door, trash day, a package on a step (hand it over, or take it: that is theft), somebody painting a house, neighbors in lawn chairs, the ice cream truck with its music box, the school bus, a sprinkler, a running group, and downtown a tour behind an umbrella. `stroll()` moves somebody who has both hands full; `thing()` is a thing that goes along with him; `motor()` and `bell()` are the sounds. `sa.Happen.start('mow')` starts one.
- **Parades on the river** (`riverparade.js`, `AFLOAT` and `BANK` in `people/data/parade.js`): Fiesta (spring 10), the green river (winter 28, `color()` paints the water) and the night the lights go on (fall 23). Eight floats go round the bend, the first one comes when you reach the river; bulbs on every edge and once more in the water (`paints()` and `Lot` from `yule.js`), people on both banks. `X.riverNow = 'lights'` starts one on any day.
- **Crowds** (`people/throng.js`): hundreds of figures from the crowd maker, drawn one shape at a time, behind the real people at parades, on both banks of the river, at fairs, at the fireworks and around the tree; in the January march they walk (`UNIT.sea`). `new Throng({ id, kids, cold })`, `want(key, () => place)`, `keep(set)`, `drop()`. Slider "Crowds at parades, fairs and fireworks", half of it on a phone.
- **Which store you are in** (`storefronts.js`): a strip of stores is cut into rooms by the city maker, and each room gets the business that suits it (a bakery sells bread); what you came for decides where two would do. `here()` of `shop.js`, the people in the room (`X.firmIn`) and the arrows (`X.storeDoor(bld, firm)`) all ask it.
- **Places that are always full** (`bustle.js`, `people/data/bustle.js`): Alamo Plaza, the market, the Pearl, Hemisfair, campuses, the zoo's gate and both banks of the River Walk, by the hour and the day of the week, with the same crowd figures: they walk from one place to another and back, stop, and stand around in twos and threes.
- **The farmers market** (`FAIRS.market`, in `people/data/fair.js`): every Saturday and Sunday morning on Grayson Street by the Pearl; `days` makes a fair weekly, `give` in `STALLS` is something to carry home.
- **Every week**: the farmers market (Saturday and Sunday mornings), Friday and Saturday nights on Produce Row, the first Friday of a season in Southtown (paintings, clay, records), all three street fairs like the others (`days`, `first` in `FAIRS`), and a show at the river theater from Thursday to Saturday between spring and fall (`arneson.js`, `people/data/arneson.js`: dancers and mariachis on the stage, two hundred people on the grass steps across the water; `X.nocheNow = 1`), and music at the bandstand on Alamo Plaza on Sunday afternoons (`bandstand.js`; `X.gigNow = 1`).
- **Read aloud** (`voices.js`): the browser's own voices say what people say; off until you turn it on in How life goes, "Read aloud what people say" (whoever you talk to, or everybody close by). Nothing is downloaded.
- **The first day**: the last page of a new life lets you begin in spring, summer, fall or winter (`WHEN` in `start.js`), always on a Monday.
- **Instruments in hands** (`people/instruments.js`): whoever plays a trumpet, guitar, guitarrón, violin or accordion holds one, in every scene.
- **Dark rooms** (`holdup.js`): a store that's closed is dark, from the street too, but for the drinks and the sign over the door; so is a house that you have no business in at night. `lamps.on` of `things/view/rooms.js` is asked first. In there you see by the light on your phone.
- **While a stage is up** (`sets.js`, `alone`), nothing else is drawn: trials, halls and films run four times as fast.
- **The first minutes**: the question pages of a new life lie side by side on a low screen (`.qa` in `shell.js`), every list fades out at its lower edge while more lies below (`ui.js`, class `more`), the lamp of your room is on (`X.lampsOn` in `real.js`), an outlet offers nothing while the power is on (`hush`), and tips lie under the task line on a phone (`#tip` in `firstdays.js`).
- **Paying**: whatever way goods come into the basket (the window, off the shelf by hand, a cart), one button at the register takes the money for all of it (`payHere`, `payLabel` in `real.js`; they put themselves back every step, because `things/use/shop.js` is loaded later and brings its own). Whoever stands at a register and looks at something else gets the same button from `shop.js`.

## How it fits together

- `people/host.js` is the only file under `people/` that knows the engine; `people/index.js` plugs the real parts in.
- Building ids are the ones of `City.building`: `2e8 + cell * 32 + place` and `3e8 + number` for downtown outlines. A person's id is `building.household.member`, `w:name` for the written ones, `x:seed` for one made on the spot, `you` for the player.
- Saved: `S.people` (only what changed) and `S.two.p[who]` (your life). `S.clock` is minutes since day 1; a new life starts on day 29, Spring 1. A season has 28 days; one season is about one year of a life.
- `main.js` loads the parts in `PARTS`; each may export `begin(fresh)` and `step(dt)`.
- `due[kind] = (who, plan) => ...` answers a plan when its time comes; `plan(who, { k, t, ... })` makes one. `.id` of a plan is its own; the person is `.pal`.
- `X.talkOffers.push((who, id, bld, o) => [{ label, icon, act(tv) }])` adds a button to the talk window; `X.prompts.set(name, [{ label, icon, act, top }])` one to the use button.
- Windows: `choose(title, html, opts, { icon, must })`, `win({...})`, `pass(min, label, d => skip(who, d, {...}))` in `ui.js`; somebody across from you: `across({ a, title, sub })` in `face.js`, `atDoor(id)` puts you at a real door.
- A step of a storyline is described at the top of `acts1.js`; mark a scene `outside: 1` for an outdoor meeting. Older scenes are in `OUT` in `story.js`.
- Rows on the phone's bank page and on "Me": `X.ownRows`, `X.pressRows`, `X.mateRows`, `X.petRows`, `X.politicsRows`, `X.crewRows`, `X.planRows`, `X.willRows`.

## First week and places around town, December 24

- The calendar charges for each date crossed. The final morning no longer counts as an extra day of food. A shift that would run past the chosen stop leaves time to get ready. Advancing overnight triggers the wake event, including a phone charge and a rotating save when enabled.
- Concurrent trips wait for the previous arrival to finish. A slow trip logs outstanding, requested and ready squares after eight seconds. Inspect `sa.Stream.pending()` if it happens again.
- The shop worker and indoor rooms share `people/storefronts.js`. The signs use the business assigned to the door, including written names and player renames.
- The player's room supplies the lamp color to people in it at night. River Walk pedestrians stay on their bank when pushed aside. Two nearby people who choose the same words share one line and one voice.
- The Tickets app and the box office share a home schedule. A pair bought by phone admits the player to the middle section. A new pin marks the plaza by the arena. During a fourth-quarter timeout, the ticket determines the view of the huddles and the stands. The rest of the game uses the existing simulation.
- Spectators also fill available pews on Sunday mornings and the courtroom benches in the judge's view. The existing crowd setting controls the extra people.

## How to test

- No browser: `node people/test/run.mjs quick` (28 s), `node twooneoh/test/run.mjs` (5 s; `names.mjs` checks that every imported name exists, `e_words.mjs` that every skill, group, pictograph, person, place, motion and sound in the texts exists, `f_stories.mjs` plays every storyline in both acts a few hundred times, `g_politics.mjs` looks at what is voted on). `node tools/check.mjs people twooneoh` for the syntax. An ESLint run with only `no-undef`, `no-dupe-keys` and `no-unreachable` over both folders has found real mistakes; it is worth doing after every new script.
- In the browser: `node tools/shot.mjs "twooneoh/index.html?test" 1280x720 /tmp/x steps.mjs`; helpers for the steps are in `twooneoh/test/page.js`: `await life('new')`, `await job('grocery')`, `await at(building, true)`, `frames(30)`. `?test` stops the clock: only `sa.sim(seconds)` and `sa.frame()` move anything. `?nosync&still` is the real game without the cloud, for a run like a player's. One browser at a time: a second one runs this machine out of memory. Copy the folder before a long run, or saving a file meanwhile breaks it.

Additional checks from the repository root

```sh
node people/test/street.mjs
TOUCH=1 UA=iPhone node tools/shot.mjs "twooneoh/index.html?nosync&nosw&still&tex=128" 844x390 /tmp/life tools/first-week.mjs
node tools/shot.mjs "twooneoh/index.html?test&tex=128" 960x540 /tmp/trip tools/check-trips.mjs
```

## Two-One-Oh decisions, December 24, 2026

These are working design choices for this game. They leave the other game's campaign alone.

| Topic | Direction |
| --- | --- |
| Business names | Use invented businesses, consistent names across branches and real public geography. Last Flight Out keeps the map names already in use there. A shared storefront displays the usual tenant. |
| Work | Keep Ask each time in San Antonio. A new job is a reason to try the task by hand. Repeating a shift is a reason to have Quick. Easygoing and Hard Living still default to Quick and By hand respectively. |
| Serious street incidents | Arrive afterward. Let police tape, witnesses and neighbors tell the story. Keep victims out of view. |
| Time in custody | Keep the short sentence and playable choices in the cell, yard, kitchen and visiting room. No mandatory walking between scenes. |
| Strangers | Keep the present mix. When adding a written role, favor someone the player has a reason to meet twice, such as a landlord or a coworker. |
| Terms of office | Keep 112 days. A player should see the costs of a decision, one full cycle of holidays and the next election. Retain the current local filing window and fall election calendar. |
| Parties | Keep the Compact and the Alliance. Each should have supporters who can explain a local benefit and a cost. |
| Prices | Keep the $6,000 funeral, $9,500 large wedding, $1,100 press, $9,000 starting barber shop and $70,000 starting dance hall. Balance later changes against take-home pay after rent, with separate checks for new and established players. |
| Pets | Pets stay safe and do not die of age. Keep the neighbor who takes over care after prolonged neglect. |
| Wildlife | Reuse the existing animals for this build. Give the armadillo priority for a future local model, then a longhorn and a javelina. |
| Marriage | Any two consenting adults may marry. Keep romance optional and fade to black. |
| Hunting | Keep the licensed seasonal outing with the guide, camera and binoculars. Protect does with fawns and keep any death off screen. |
| Cover | Keep the nighttime river parade. It gives the game a recognizable setting before a player chooses where to live. |
| Calendar | Keep optional time advancement and interruption for commitments. Work, earnings, bills, meals and messages must agree with the elapsed dates. |
| January march and Las Posadas | Keep the original signs and intergenerational march. Keep the candlelight procession, doors and food. Leave the service private. No real participants. |
| Selma Downs | Keep the existing odds and free viewing. State on the race card that the track keeps a cut before the player stakes money. |

### Shared choices for this game

- Keep the current adjustable camera. Keep the invented plaza details. Wait for accessible steps before raising homes, and for reliable doors and elevators before adding more playable floors to match the facades.
- Keep generic goods labels, untaxed food and the current 8.25% game rate on other goods. A priced item is for sale. Fixtures still belong to the store. Keep the current distinction between private yard items and public road barriers.
- Keep the abstract lock action, the existing garage access mix and the protections at schools and places of worship. Keep the current 6 to 12 day growing schedule, general hotel pool access, invented films, posters and artwork, and plain interiors for worship. Give additional faith communities their own researched spaces in a later art pass.
- Keep the $24 replacement pane. For future repair billing, the landlord should cover ordinary wear in rentals and the player should cover damage they cause. This build has no new insurance or landlord reimbursement system.

## What to verify next

1. Play a normal week on a physical phone. Use continuous movement, buy groceries, do a shift by hand, visit a friend and reopen the save. Record cold start time, frame rate, thermal behavior and automatic quality reductions. Repeat on a PC with a dedicated GPU. A simulated touch run using the calendar covers different risks.
2. Test cloud saves across devices through the game's own setup dialog. Keep credentials out of the repository, tests, logs and conversation.
3. Check the seats and signage at different times of day. Test a new character and an older save, particularly a player-owned store and a playoff ticket.
4. Follow the rail yard from a completed third act through a weekly visit. Test a second player on a separate branch when the single-player week is stable.

## December 24 · The last load

The twelve backgrounds meet at the freight shed in Denver Heights. The first message depends on the choice saved in `story.f.act3`. The similarly named `story.act3` holds the date the previous act ended. An older save that finished Act Three gets one invitation four to eight game days after loading. The custom background stays open-ended.

- Open **Phone → Lists** for the current chapter. The story card can answer even an archived message. It shows meeting times, decisions, directions, and the next act. Putting a story on hold freezes its open deadlines.
- Match truck, door and time on the receipts. The night crew or the gate book can back up a claim after a mistake. A neighborhood lease needs both cooperation and a witness. Publication needs the player to agree to go on record.
- At the sale, keep the crew unloading, help open a tool exchange, write for Nell, take an inventory job or leave. **Lists** and **Planner** show when a visit is possible. Approach on foot outside the shed from 7 am to 8 pm. A visit advances game time and opens again seven days later for that player. The exchange and newspaper each rotate through six encounters. The Work filter in Journal shows the chosen answers.
- `acts11.js` and `yardroutes.js` hold the story. `yardwork.js` runs repeat visits. `chapters.js` connects the story to Lists. The exhaustive `t_lastload` checks run alongside randomized walks in `f_stories`.
- **Planner** looks two weeks ahead. It carries overdue bills forward, accounts for overnight shifts, shows the last visit before a deadline and handles single, daily and weekly reminders. A long skip produces one alert per series.
- **People** searches saved numbers, including accents and job titles. Stars persist per player. Family, friends, coworkers and plans can overlap. A map link points to an agreed public meeting place.
- **Journal** records milestones and up to 64 editable notes. The family book survives an heir taking over. Each local player keeps a separate book. Older saves contribute only events supported by their records.

### Player feedback behind the phone changes

These examples helped choose the work. They are individual player discussions. [Stardew Valley players](https://www.reddit.com/r/StardewValley/comments/1bzumtx/) described repeating chores and checklists. [BitLife players](https://www.reddit.com/r/BitLifeApp/comments/1k1wiqh/) asked for groups in long relationship lists. [Sims players](https://www.reddit.com/r/Sims4/comments/1jivbxm/) described tracking generations in journals. The phone uses this game's own shifts, contacts, meetings and family events.
