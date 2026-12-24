# Looking at models without a browser

- `python3 quick.py bld_arena front air near --land arena` paints a raw model (from `m_*.py`) in one to three seconds, with sun, shadow, surfaces, leaves and the props that belong to it. Views: `front back left right air top near` or `ex,ey,ez,ax,ay,az,fov` in the model's own meters. `--night`, `--lite` (the version for far away), `--noprops`, `--size W H`, `--cols N`, `--out FILE`.
- `node land.mjs arena [R] [step]` writes the ground round a landmark for it: height, streets, water and the neighbors as plain blocks, all as the city maker makes them after the landmark has taken its place.
- `node plan.mjs name x z R` and `python3 draw.py name`: a plan of any place in the city, north up. `node h.mjs x0 x1 dx z0 z1 dz`: heights. `node spot.mjs x z`: what stands there. `node find.mjs "words"`: where something is.

The last look belongs to the real thing: `/art/look/` and the game.
