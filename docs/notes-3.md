# Chat 3: Rooms and objects

Owns: `things/`

## Done
- 18:24 The object list: 1,275 kinds with size, weight, material, price, uses and food values (`things/kinds/`).
- 18:56 Model maker (`things/src/`): models are written as short scripts, baked with shade and packed. 634 models so far: kitchen, food, living room, bedroom, clothes, bathroom, cleaning, medicine, clinic.
- Painted material with 48 surfaces for objects, floors and walls (`things/view/`), loader (`things/models/load.js`).

## Next
Floor plans (`Plan.of`): the ground floors of the top-down game taken over as they are, then stairs and every floor above. Furnishing with the models. Then using, carrying, stores, power and water, cooking, boarding up. The other 640 models go in between, in batches.

## How it fits together
- `kinds/index.js` has `KIND.skillet` and so on. No three.js in there, any chat can import it.
- `models/load.js`: `await loadManifest(); await want(['skillet']); model('skillet')`.
- A kind without a model yet is drawn as a box of its size.

## How to test
- `node things/kinds/check.mjs` checks the list.
- `node things/src/build.mjs --check` says which models are missing or off their size. Without `--check` it builds what changed.
- `things/src/sheet.html?tag=kitchen` in a browser shows models side by side. `&open=1` opens every door and drawer.

## Questions for Rod
- Labels show only what is inside (MILK, BEANS), no brand names. Real store names stay on the stores in Last Flight Out. Right?
- Clothes lie folded or hang as objects here. How they sit on a person is Chat 2's part.
