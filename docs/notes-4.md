# Chat 4: Last Flight Out

Owns: `combat/ lastflight/`

## How it is built

- `combat/` is shared by both games and imports nothing from `lastflight/`. Everything it needs from outside comes in through `Crowd.use({...})` and `Combat.use({...})`, so it runs on the flat test field, on stand-ins and in the city.
- One body system for everybody a crowd holds: the dead, shoppers, soldiers, named people. `rig.js` holds the 15 bones of Wayfarer (same names, same order) and every motion as code. `body.js` makes the stand-in bodies. `view.js` draws hundreds of them in a few calls: every motion is baked into one texture, and people who need a pose of their own (you, a friend with a rifle) get a live row in that texture.
- `field.js` is the ground the crowd thinks on: a grid of half meters around the player with walls, doors, windows, low walls and water, and distance fields to run along.
- `crowd.js` steps them 30 times a second. `combat.js` is weapons, wounds, limbs, grabs. `weapons.js` is only numbers.
- `lastflight/js/story/` is the writing, as data. `lastflight/js/story.js` plays it. A script never touches the engine: it says who, where and what, the player module does it.

## Done

- Wed 18:38: weapons (29 for the hand, 13 guns, 7 to throw), wounds by body part, limbs that come off, shoves, grabs, quiet kills, aim help; seven kinds of dead that hear, see, follow, pile up, break doors and climb through windows; crowds of the living that shop, panic and run; all on a flat field (`combat/test.html`).
- Wed 19:05: scripts for all fourteen jobs and the weekend as data (`lastflight/js/story/`), about 24 thousand words, 36 to 42 turns in each whole run. `check.mjs` reads them all and plays each a few hundred times with dice.
- The numbers: one walker needs 3 minutes for a door with two boards, ten need 18 seconds. A bat kills a walker in about 3 swings, a machete in about 2, an axe in 1. 800 dead cost 1.6 ms a step on this slow machine.

## Next

1. `lastflight/index.html`: title, job, face and name, home, sliders, save slots.
2. The stage (`stage.js`): acts the scripts out in the city. Cashier first, start to front door.
3. The weekend, needs and wounds, fort and raids, survivors, the other jobs.

## How the scripts work

- `dsl.js` has the words (`say, ask, go, use, work, opt, either, when, wave, beat ...`), `run.js` tells a story and keeps the flags, `stage.js` acts it out, `jobs/*.js` and `weekend.js` are the writing.
- A place is a name (`'reg'`, `'stock'`), never a coordinate. A person is a short id. A flag set on Thursday is asked for on Sunday.
- `back` in a job file is what comes back over the weekend. `meet` is where the others find this one when somebody else is the hero.

## How to test

- `python3 -m http.server 8123` in the repository, then http://127.0.0.1:8123/combat/test.html (fighting) and `combat/look.html` (bodies, motions; in the console `heroes()`, `bodies()`, `strip(['walk','run'])`).
- `node lastflight/js/story/check.mjs 300` must end with "all scripts are sound".

## Questions for Rod

- The names of the eight new heroes are mine: Tito/Vero Casillas (barge), Isaac/Ivonne Quintero (airport), Ruben/Lety Arredondo (police), Joaquín/Marta Zamora (fire), Caleb/Nadia Brooks (airman), Walter/Yolanda Mendiola (bus), Emmett/Noor Salas (zoo), Eugene/Frances Pawelek (Alamo). Any you want changed?
- Mr. Dávila can now be let in, let in behind a locked door, helped on the porch, or turned away. If you help him he walks the dead down the street, away from your house. Keep it?
- If you never go to the pad the story ends with "You never went to the pad" and the game goes on without an end. Good?
