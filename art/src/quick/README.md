# Looking at models without a browser

- `python3 quick.py bld_arena front air near --land arena` paints a raw model (from `m_*.py`) in one to three seconds, with sun, shadow, surfaces, leaves and the props that belong to it. Views: `front back left right air top near` or `ex,ey,ez,ax,ay,az,fov` in the model's own meters. `--night`, `--lite` (the version for far away), `--noprops`, `--size W H`, `--cols N`, `--out FILE`.
- `node land.mjs arena [R] [step]` writes the ground round a landmark for it: height, streets, water and the neighbors as plain blocks, all as the city maker makes them after the landmark has taken its place.
- `node plan.mjs name x z R` and `python3 draw.py name`: a plan of any place in the city, north up. `node h.mjs x0 x1 dx z0 z1 dz`: heights. `node spot.mjs x z`: what stands there. `node find.mjs "words"`: where something is.

- `node lot.mjs x z [R]`: every real building near a point with its size, floor height, doors and signs in its own meters. `python3 outline.py PLAN STREET n ...`: the same for the outlines downtown (after `plan.mjs` and `street.mjs`). For skins and jackets.
- `python3 shader.py` compiles the city's materials in every form in ten seconds and prints what is wrong with them. Run it before you publish whenever shader code was touched (`art/age.js`, `art/gloss.js`, `art/glass.js`, `engine/citymat.js`).
- `node river.mjs x0 z0 x1 z1`: the River Walk step by step, with the exact ground beside it, for `m_river.py`. After a change of the ground: run it again, then `python3 m_river.py`, `node pack.mjs bld bld_river_0 ...` and `node landdata.mjs`.
- `python3 passage.py STREET`: is there a way through along both sides of the River Walk, and if not, what stands in it (the top of the file says how to lay out the street). Six places stay closed because a house stands on the water there: near (-436, 83), (-276, 50), (-304, 71), (-278, 63), (-202, 202) and (-322, 358).
- `python3 climb.py [PLACES.json]`: can one get up and down every flight of stairs of the River Walk and over every footbridge (29 ways, reads the raw models after `m_river.py`; `python3 m_river.py --places FILE` writes the list of places). It gives the ways themselves in `/tmp/climb_ways.json`.
- `python3 doors.py`: does anything of a dressed house downtown stand in its own front door.

The last look belongs to the real thing: `/art/look/` and the game.

**Streets.** The worker that builds the city runs in Node, so any piece of it can be painted with all my models in it:

- `node street.mjs NAME x z R [x z R ...]` collects every 48 m square within R of a point (ground, streets, houses with my outsides, plants, street furniture, parked cars, landmarks): about 60 ms a square. Then `python3 street.py NAME ex,h,ez,ax,ah,az,fov ...` paints views from it (h and ah: meters above the ground at the eye), 1 to 2 s each. `--night`, `--mark` (faces seen from behind in pink), `--size W H`, `--cols N`, `--out F`.
- `sh review.sh OUT KINDS N [seed] [cols]` looks at N random buildings of the kinds given, each from its front: twenty houses in half a minute. `node pick.mjs KINDS N seed` gives only the viewpoints.
- `sh spots.sh OUT x z R N [seed] [cols] [--night]` does the same for N random sidewalks round a point (`SZ="480 320"` sets the size of each picture).

**People.** `node motions.mjs OUT.bin walk sit@.1,.5 ...` dresses somebody with `people.js` and poses him with `motion.js`, `python3 msheet.py OUT.bin F.jpg COLS [W H]` paints the sheet (`VIEW="(ex,ey,ez,ax,ay,az,fov)"`). `node heads.mjs OUT.bin "crop bun ..." [top]` shows haircuts. `shim.mjs` is just enough of a browser for all of these. In the same way: `tops.mjs OUT` (every top from behind), `outfits.mjs OUT` (every outfit from three sides), `bodies.mjs OUT "everyday cold"` (thin, wide, small, old), `zeds.mjs OUT` (the dead), `hands.mjs OUT` (what a hand holds).
