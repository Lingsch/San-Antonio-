# Chat 5: Two-One-Oh

Owns: `people/ twooneoh/`

## Done

- **Lists as data** (`people/data/`): 121 skills with two perks at 25, 50, 75 and 100; 24 kinds of task; 28 papers and licenses; 84 jobs with ranks, pay, tasks, hours and papers; 28 factions with friends, rivals, ranks and favors; 34 crimes; prices from the end of 2026; 13 backgrounds with three story sections each; 40 recipes that use the object names of `things/kinds`; 4 radio stations; 33 hobbies with gifts.
- **People maker** (`people/maker.js`): anyone in the city from the seed: 2.4 million people behind 1,049,000 doors, 1.1 million jobs in 77,000 businesses. Who works where is found both ways without a list (`match.js`). 71 people are written by hand (`data/written.js`).
- **Daily hours** (`people/hours.js`): where anybody is at any minute of any day.

## How it fits together

- `people/host.js` is the only file that knows the engine. Plug the real parts in with `host.attach({ Bus, S, City, Act, Things, Cars, Save, Slider, Art })`.
- `await People.load('../city/buildings.bin.gz')`, then `People.of(bld)`, `People.get(id)`, `People.at(id, clock)`, `People.make(seed, hints)`.
- Building ids are the ones of `City.building`: `200000100 + cell * 32 + place in the cell`, and `26000 + number` for the downtown blocks with outlines.
- A person's id is `building.household.member`, `w:name` for the written ones, `x:seed` for one made on the spot.
- Saved in `S.people`: only what changed about somebody (`chg`), what they think of you (`mind`), and where the written people live (`placed`).

## Next

Talk, then the phone, then the game shell of Two-One-Oh.

## How to test

`node people/test/run.mjs` (or `quick`). Needs no browser.

## Questions for Rod

- In Two-One-Oh every store and company gets an invented name, and all branches of a chain get the same one. In Last Flight Out they keep the name on the map. Streets, parks and neighborhoods are real in both.
