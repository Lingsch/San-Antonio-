# Chat 4: Last Flight Out

Owns: `combat/ lastflight/`

## How it is built

- `combat/` is shared by both games and imports nothing from `lastflight/`. Everything it needs from outside comes in through `Crowd.use({...})` and `Combat.use({...})`, so it runs on the flat test field, on stand-ins and in the city.
- One body system for everybody a crowd holds: the dead, shoppers, soldiers, named people. `rig.js` holds the 15 bones of Wayfarer (same names, same order) and every motion as code. `body.js` makes the stand-in bodies. `view.js` draws hundreds of them in a few calls: every motion is baked into one texture, and people who need a pose of their own (you, a friend with a rifle) get a live row in that texture.
- `field.js` is the ground the crowd thinks on: a grid of half meters around the player with walls, doors, windows, low walls and water, and distance fields to run along.
- `crowd.js` steps them 30 times a second. `combat.js` is weapons, wounds, limbs, grabs. `weapons.js` is only numbers.
- `lastflight/js/story/` is the writing, as data. `lastflight/js/story.js` plays it. A script never touches the engine: it says who, where and what, the player module does it.

## Done

## Next

## How to test

- `python3 -m http.server 8123` in the repository, then http://127.0.0.1:8123/combat/test.html

## Questions for Rod

