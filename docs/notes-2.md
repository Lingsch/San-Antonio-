# Chat 2: Art

Owns: `art/`

## Done
- 18:50 Building kit: 87 modelled pieces (windows, doors, porches, trims, air units, fences, carports, docks), `art/kit/kit.glb`.
- `art/shell.js`: an outside for every kind of building in the city, from its record, at three distances. Eleven house styles (bungalow, cottage, shotgun, Victorian, Tudor, ranch, two-story brick, Stone Oak, Spanish, farmhouse, mobile home), apartments, shops, strip malls, big stores, motels, hospitals, offices, towers, old downtown, churches, schools, warehouses, garages, sheds, parking decks. Which style depends on the part of town.
- 37 painted surfaces for walls, roofs and floors, and the first of 18 grounds, baked in Blender. `art/tex.js` lays them into the city's own texture arrays when a page imports `art/index.js`.
- `art/glass.js`: window glass, and rooms painted behind panes.
- `art/letters.js`: our own lettering in nine faces, with Spanish accents.
- `art/index.js`: the Art contract.

## Next
Style sheet page, street kit, plants, vehicles, people and clothes, the dead, weapons and tools, motion. Then landmarks, pictographs, weather and fire.

## How to test
- `python3 -m http.server` in the repository, then `/art/style/`.
- Models: `python3 art/src/m_kit.py && node art/src/pack.mjs kit --one` (needs `pip install bpy numpy` and gltf-transform in `art/src/node_modules`).

## Questions for Rod
- Houses on piers have their floors 0.3 to 0.6 m above the ground in life. The city's rooms start at ground level for now, so `raise` is off unless asked for. Right to leave it off until steps are everywhere?
