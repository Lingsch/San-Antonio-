# The top-down game (read only)

`lastflight2d/` is Last Flight Out as it stood on 23 December 2026. Open `reference/lastflight2d/index.html` through a local server to play it. Classic scripts that share one global scope, loaded in the order of index.html.

| File | What it holds |
| --- | --- |
| `01-data.js` `19-bigmap.js` | Map loading, streets, lots, zones, water, neighborhoods |
| `19b-city.js` | The real city: 840,117 buildings with kind, size, turn, floors and name; parking lots, lanes, trails, courts, ponds |
| `32b-find.js` `19e-spots.js` | Search, home picker, parks and campuses |
| `04-geom.js` `05-models.js` | Mesh builder and all furniture and street models |
| `06-buildings.js` `08f-town.js` `08g-kinds.js` | Building kinds (`BT`, `TOWN`), rooms (`ROOMS`), furniture (`FURN`), floors (`FLOOR`) |
| `08i-plans.js` `08j-stores.js` | 21 real H-E-B floor plans and the warehouse store |
| `07-landmarks.js` `08b-sites.js` `08c-local.js` `08d-places.js` `08e-venues.js` | Landmarks, story places, Fiesta things, venues |
| `19d-pumps.js` | Pump roofs for 1,074 gas stations |
| `08-world.js` | What stands in each 48 m square, ground layers, collisions, doors |
| `20-items.js` | Food, weapons, loot, recipes, fort pieces, names, roles |
| `21-nav.js` `24-actors.js` `25-cars.js` `26-people.js` | Paths, the dead, cars, companions |
| `27-fort.js` `28-director.js` | Fort, raids, loot, weather, events |
| `35-story.js` `36-jobs.js` `36b-panic.js` `36c-storeday.js` | Story player, the six workdays, crowds and stampedes, the packed store |
| `38-life.js` `39-saga.js` | The city falling in stages, the weekend from Thursday to Sunday |
| `37-local.js` `37b-medals.js` | Radio, hens, trains, bells, 101 Fiesta medals |
| `38c-lights.js` | The Lights Alive show on the lanes of the shooting complex |

`streets.bin.gz` and `buildings.bin.gz` in `city/` are the same data as `map_real.js` and `map_city.js` here.
