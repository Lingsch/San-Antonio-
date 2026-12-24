# Chat 1: city and engine

## Done
- 18:40 Starter kit: `engine/contracts.js` with working stand-ins, flags, Wayfarer's light and people, the city in 3D from the top-down game's maker in a worker (5 ms a square), streaming, sun shadows, street lamps, lit windows, sky by date and hour, walking, running, jumping, climbing, first person, settings with four presets, test tools.
- By hour 3: hills, creeks, bridges and overpasses from the real elevation; driving with weight; traffic with lights and lanes; far view and skyline; map and search; saves, and sync over GitHub (the key is pasted by the player in the game's own dialog, never in a chat).
- By hour 6: rooms on every floor, doors, elevators, planes, helicopters and boats, weather, lamps by the thousand, landmarks laid into the ground, both games on phones (`sw.js` keeps them on the device), settings that turn themselves down.
- By hour 10: thumb buttons (`engine/thumbs.js`), blue arrows to every goal (`engine/trail.js`), parks and lots downtown (`engine/maker/19f-plots.js`), billboards that face the traffic, a third to a half less to draw on phones, cars back from saves.
- After hour 10: the River Walk is level by the water (4.4 m of flagstone, a planted bank or Chat 2's limestone walls behind it), the start page has pictures, both games show theirs while they load (`art/cover/`).

- On the last morning: in the house you are in, the city's shell steps aside for the rooms' own walls and ceilings (`engine/inner.js`); two can hold you at most, softer hits by thumb (`combat/`); streets without a name go by the one they leave from (`engine/maker/19-bigmap.js`); bridges over the River Walk are thin enough for boats with people standing in them; on an upright phone the offers stand above the thumb buttons (`--thumbs`); Last Flight Out syncs its saves under `lastflight3d`, never in the drawer of the 2D game.

## How the downtown parks were found
Open Street Map has no outline for some of them, only their paths. `areasOf(ci)` looks at every block between streets: outlines from the map come first; a block with a net of footpaths (more than 45 m of path in it, buildings on less than a third) becomes a park with these paths; what is left between buildings is a lot with cars, a lawn or a small square, by size and by a seed. Nothing of this is random between two visits.

## How to test
`engine/README.md`. Pictures: `tools/shot.mjs`; Safari's engine: `tools/webkit.mjs`; all files: `tools/check.mjs`; put it live: `tools/publish.sh` (nothing else). What the phone does: a page of 844 x 390 with an iPhone's user agent, real touches through the browser's own touch events.

## Not proven
- No real iPhone, no real graphics card and no controller was at hand. The settings lower themselves by the pictures per second they measure, with made-up speeds it works.
- Sync with a real key: only with a pretend GitHub.
- The doctor's shift is written for the seventh floor of Methodist Stone Oak. The hospital is seven floors high from outside, but its record says one floor (`LANDMARK.stoneoak` in `engine/maker/08b-sites.js`), so the shift plays on the ground floor. With `fl: 7` on the record, `things/plans/tower.js` would plan the floors; the story's places (`lastflight/js/sites.js`) would have to go up with it.
- Signs of strip malls show the kind of store, not the name the room inside has (`match()` in `twooneoh/js/storefronts.js` knows it).
- Co-op: every action says who does it and everything is kept per player, but nobody has tried two.

## Questions for Rod
None that hold anything up. Three to look at when you play:
1. Speed on your iPhone: Settings shows pictures per second and what was turned down. If it says 30 at most, turn off Low Power Mode.
2. The first start fetches the map once; how long does it take on your connection?
3. Is the view over the shoulder close enough, or should it stand further back? (Settings, camera distance.)
