# Chat 5: Two-One-Oh

Owns: `people/ twooneoh/`

## Done

**People (both games)**
- **Lists as data** (`people/data/`): 121 skills with two perks at 25, 50, 75 and 100; 24 kinds of task; 28 papers and licenses; 84 jobs with ranks, pay, tasks, hours and papers; 28 factions; 34 crimes; prices from the end of 2026; 13 backgrounds; 40 recipes; 4 radio stations; what people like, say and know.
- **People maker** (`people/maker.js`): 2.4 million people behind 1,049,000 doors, 1.1 million jobs in 77,000 businesses, all from the seed. 71 people are written by hand (`data/written.js`).
- **Daily hours** (`hours.js`), **talk** (`talk.js` without a page, `talkview.js` the window), **the street** (`street.js`: bodies near you, figures further off, by place and hour).
- **City events** (`events.js`): about 125 a day over the whole city, forty kinds, the same for everybody with the same seed, whether you are there or not. They change people, and neighbors talk about them. `running()`, `lately(days)`, `news(e)`, `addEvent(o)`.
- **Street scenes** (`happenings.js` on top of `stage.js` and `driver.js`): when you come close to an event it is played out; a director adds more around you (slider "People on foot" and "Things going on in the city"). Wrecks, road rage, thieves you can trip, fights, fires, somebody on the ground, police stops, crime scenes, street music, carts, garage sales, races, marches. Children are never in a bad one.
- **Invented names for signs** (`firms.js`): `useCity(K)`, `signName(rec, name)`.

**Two-One-Oh** (`twooneoh/js/`)
- Shell: title, 13 backgrounds, face, family, home, how life goes (`shell.js`, `start.js`, `options.js`).
- State without a page: `state.js`, `time.js`, `needs.js`, `skills.js`, `money.js`, `homes.js`, `work.js`, `law.js`. Everything takes `who`, so a second player fits in.
- Work by hand: 24 tasks (`bench.js`, `tasks1..3.js`, `face.js`, `workdata.js`), shifts, ranks, bosses, interviews (`jobs.js`), days that go wrong (`shiftdays.js`).
- Shops, restaurants, services (`goods.js`, `shop.js`, `places.js`), cooking three ways with 40 recipes (`cook.js`), the furnished rooms joined to needs and money (`real.js`, `spots.js`).
- Phone (`phone.js`, `citymap.js`): map, messages, people, bank, jobs, homes, cars, news, lists, camera, weather, rides.
- Homes to see, rent, buy (`homeview.js`), clothes and closets (`clothes.js`), cars to buy, fix and sell (`cars.js`), plans, dates, gifts, favors, friends who come along (`ties.js`).
- Crime (`crime.js`): witnesses who can be talked out of it, stores, houses, cars, stolen goods. Police (`police.js`): search by description, questions, chase, jail desk, a hearing you play, time inside, traffic stops.

## How it fits together

- `people/host.js` is the only file under `people/` that knows the engine; `people/index.js` plugs the real parts in.
- Building ids are the ones of `City.building`: `2e8 + cell * 32 + place` and `3e8 + number` for downtown outlines. A person's id is `building.household.member`, `w:name` for the written ones, `x:seed` for one made on the spot, `you` for the player.
- Saved: `S.people` (only what changed) and `S.two.p[who]` (your life). `S.clock` is minutes since day 1; a new life starts on day 29, Spring 1.
- `main.js` loads the parts in `PARTS`; each may export `begin(fresh)` and `step(dt)`.
- `due[kind] = (who, plan) => …` answers a plan when its time comes; `plan(who, { k, t, … })` makes one. `.id` of a plan is its own; the person is `.pal`.
- `X.talkOffers.push((who, id, bld, o) => [{ label, icon, act(tv) }])` adds a button to the talk window; `X.prompts.set(name, [{ label, icon, act, top }])` one to the use button.

## Next

Three first acts plus Write your own; a taco truck; volunteering and neighborhood president; factions in play; the gates of the bases; furniture and paint; the way across to Last Flight Out; the radio in the car; a pass over every text.

## How to test

`node people/test/run.mjs quick` (28 s) and `node twooneoh/test/run.mjs` (3 s) need no browser. In the browser: `node tools/shot.mjs "twooneoh/index.html?test" 1280x720 /tmp/x steps.mjs`; helpers for the steps are in `twooneoh/test/page.js`: `await life('new')`, `await job('grocery')`, `await at(building, true)`, `frames(30)`. One browser at a time: a second one runs this machine out of memory.

## Questions for Rod

- In Two-One-Oh every store and company gets an invented name, and all branches of a chain get the same one. In Last Flight Out they keep the name on the map. Streets, parks and neighborhoods are real in both. All right?
- "How work goes" starts at *Ask me each time*: by hand, or quickly. Do you want by hand as the rule?
- The strongest things that can happen near you (a killing, a shooting) are only seen afterward: tape, police, neighbors, no victim. More, or is that right?
- A night in jail and the days of a sentence go by in a few seconds, with one choice of how you spend them. Do you want to walk around inside?
- About four people in ten on a downtown sidewalk are strangers without a written story; everybody still has a home, a job and a family. Enough, or more written people?
