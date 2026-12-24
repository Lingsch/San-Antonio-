// node landdata.mjs: where each landmark stands and what comes with it -> art/landmarks.js (plain data, no three.js, a worker may read it)
import fs from 'fs'; import path from 'path';
const ART = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), D = JSON.parse(fs.readFileSync(ART + '/bld/data.json', 'utf8')), M = JSON.parse(fs.readFileSync(ART + '/manifest.json', 'utf8')), rad = d => d * Math.PI / 180;
// name, place, which way its front faces (0 south, 90 east), what is cleared for it (oblongs in its own meters), old: the maker's small one it replaces, skin: 1 only new walls on a real building
// on: it stands on a building of the map, which keeps its walls, doors and rooms below (nothing is cleared)
const AT = {
  alamo: { name: 'The Alamo', x: 1.55, z: 5.76, yaw: -103.6, clear: [[-48.5, -27, 26, 27]], more: [[-14, 47, 1, 55]] },
  tower_americas: { name: 'Tower of the Americas', x: 250.3, z: 768.3, yaw: 0, clear: [[-24, -24, 24, 24], [-20, -32, 6, -20]] },
  alamodome: { name: 'Alamodome', x: 730.6, z: 1001, yaw: 0, clear: [[-95, -116, 95, 116]] },
  frost: { name: 'Frost Tower', x: -850.8, z: -104.3, yaw: 11.3, clear: [[-25, -25, 25, 25]], old: [[-927.6, -214, 11]] },
  majestic: { name: 'Majestic Theatre', x: -442.5, z: -20.9, yaw: 180.35, clear: [[-30.7, -24.8, 30.7, 25]], old: [[-333.4, 3.7, 6]] },
  sanfernando: { name: 'San Fernando Cathedral', x: -789.4, z: 160, yaw: 90, clear: [[-13.5, -30, 13.5, 30]], old: [[-782.1, 174.1, 13]] },
  towerlife: { name: 'Tower Life Building', x: -511.4, z: 336.6, yaw: 0, skin: 1, bid: 3e8 + 323, old: [[-481.3, 340.3, 9]] },
  courthouse: { name: 'Bexar County Courthouse', x: -725.6, z: 303.7, yaw: 172.6, skin: 1, bid: 3e8 + 308 },
  cityhall: { name: 'San Antonio City Hall', x: -871.9, z: 152.05, yaw: -.6, skin: 1, bid: 3e8 + 277 },
  tobin: { name: 'Tobin Center for the Performing Arts', x: -254.75, z: -481, yaw: 0, skin: 1, bid: 3e8 + 137 },
  alameda: { name: 'Alameda Theatre', x: -1016.4, z: -6.78, yaw: 178.56, skin: 1, bid: 3e8 + 222 },
  artmuseum: { name: 'San Antonio Museum of Art', x: 381.6, z: -1250.95, yaw: -42.285, skin: 1, bid: 3e8 + 31 },
  weston: { name: 'Weston Centre', x: -602, z: -268, yaw: 0, skin: 1, bid: 3e8 + 174 },
  stjoseph: { name: 'Saint Joseph Catholic Church', x: -30, z: 267.9, yaw: -10, skin: 1, bid: 3e8 + 295 },
  drury: { name: 'Drury Plaza Hotel', x: -557.58, z: 182.15, yaw: -15.2, skin: 1, bid: 3e8 + 279 },
  aztec: { name: 'Aztec Theatre', x: -478, z: 141, yaw: 177.53, skin: 1, bid: 3e8 + 271, old: [[-475.8, 116.6, 1.5]] },
  convention: { name: 'Convention Center', x: 217.1, z: 443.45, yaw: 164.78, clear: [[-73, -81, 4, .5], [4, -47, 73, .5], [-7.5, -86.5, 4.4, -80]], old: [[188.2, 517.7, 34]] },
  plazawest: { name: 'The old row on Alamo Plaza', x: -87.1, z: 1.6, yaw: 83.15, skin: 1, bid: 3e8 + 234 },
  waxworks: { name: 'The old opera house', x: -96.8, z: 69.25, yaw: 83.55, skin: 1, bid: 3e8 + 264 },
  oddities: { name: 'House of Oddities', x: -94.95, z: 54.95, yaw: 81.1, skin: 1, bid: 3e8 + 265 },
  menger: { name: 'The grand old hotel', x: -35.35, z: 133.85, yaw: -107.66, skin: 1, bid: 3e8 + 283 },
  // a basilica, a synagogue, temples, a planetarium, a picture house; ruins, a playground, a deck by the lake (m_land8.py)
  littleflower: { name: 'The basilica of the Little Flower', x: -3815.15, z: -2227.2, yaw: 82.97, skin: 1, bid: 223060480 },
  bethel: { name: 'Temple Beth-El', x: -1143.53, z: -2513.13, yaw: 270, skin: 1, bid: 222822656 },
  stsophia: { name: 'Saint Sophia', x: -121.98, z: -2611.76, yaw: 277.03, skin: 1, bid: 222743456 },
  buddhist: { name: 'The Buddhist temple', x: -11918.31, z: -12738.64, yaw: 182.81, skin: 1, bid: 214309090 },
  hindutemple: { name: 'The Hindu temple', x: -22807.15, z: -21249.13, yaw: 206.72, skin: 1, bid: 207233152 },
  planetarium: { name: 'The planetarium at the college', x: -1113.98, z: -2141.18, yaw: 351.56, skin: 1, bid: 223142147 },
  josephine: { name: 'The small picture house on Saint Mary’s Street', x: 18.64, z: -2376.09, yaw: 246.09, skin: 1, bid: 222943232 },
  hotwells: { name: 'The bathhouse ruins at the Hot Wells', x: 1432, z: 6492, yaw: 180, clear: [[-27, -17, 27, 17]], bare: [[-30, -22, 30, 23]] },
  pearsall: { name: 'The playground at Pearsall Park', x: -10180, z: 8130, yaw: 0, clear: [[-27, -22, 27, 22]], bare: [[-30, -24, 30, 24]] },
  mitchell: { name: 'The birdwatchers’ deck at Mitchell Lake', x: -738, z: 13503, yaw: -70, y: -40.0, bare: [[-6.5, -31, 6.5, 6]] },
  // hotels, theaters and halls downtown (m_land7.py)
  gunter: { name: 'The Gunter Hotel', x: -473.75, z: -67.05, yaw: -0.12, skin: 1, bid: 300000203 },
  stanthony: { name: 'The Saint Anthony Hotel', x: -291.05, z: -121.3, yaw: -0.23, skin: 1, bid: 300000206 },
  crockett: { name: 'The Crockett Hotel', x: 120.3, z: 98.45, yaw: 82.79, skin: 1, bid: 300000266 },
  contessa: { name: 'The hotel at the bend of the river', x: -339.35, z: 297.9, yaw: 164.16, skin: 1, bid: 300000311 },
  lamansion: { name: 'La Mansión del Río', x: -382.45, z: 85.45, yaw: 3.71, skin: 1, bid: 300000262, walk: 1 },
  briscoe: { name: 'The museum of the West', x: -311.3, z: 327.45, yaw: -103.81, skin: 1, bid: 300000312 },
  empire: { name: 'The Empire Theatre', x: -495.65, z: -21.25, yaw: -90.35, skin: 1, bid: 300000227 },
  buckhorn: { name: 'The saloon with the horns', x: -274.3, z: -46.95, yaw: -178.82, skin: 1, bid: 300000230 },
  fairmount: { name: 'The hotel that moved', x: -210.35, z: 598.5, yaw: 77.17, skin: 1, bid: 300000356 },
  villitahall: { name: 'The round hall at La Villita', x: -328.9, z: 410.45, yaw: -90.87, skin: 1, bid: 300000329 },
  // the banks of the river downtown (m_river.py): place and bare ground come from the model
  river_0: { name: 'The River Walk', yaw: 0, y: 0 },
  river_1: { name: 'The River Walk', yaw: 0, y: 0 },
  river_a: { name: 'The River Walk', yaw: 0, y: 0 },
  river_b: { name: 'The River Walk', yaw: 0, y: 0 },
  river_c: { name: 'The River Walk', yaw: 0, y: 0 },
  river_d: { name: 'The River Walk', yaw: 0, y: 0 },
  river_e: { name: 'The River Walk', yaw: 0, y: 0 },
  river_f: { name: 'The River Walk', yaw: 0, y: 0 },
  river_g: { name: 'The River Walk', yaw: 0, y: 0 },
  river_h: { name: 'The River Walk', yaw: 0, y: 0 },
  river_i: { name: 'The River Walk', yaw: 0, y: 0 },
  river_j: { name: 'The River Walk', yaw: 0, y: 0 },
  // the smaller sights (m_land5.py)
  lookout: { name: 'Comanche Lookout', x: 11506.07, z: -17653.27, yaw: 219.37, skin: 1, bid: 210251232 },
  confluence: { name: 'Confluence Park', x: -1080.47, z: 3710.12, yaw: 209.53, clear: [[-19, -13, 19, 13]] },
  denman: { name: 'The pavilion at Denman Estate Park', x: -7110, z: -9280, yaw: -50, clear: [[-10, -7, 10, 8]] },
  bluehole: { name: 'The Blue Hole', x: 1817, z: -4752, yaw: 60, clear: [[-7, -7, 7, 7]] },
  bandstand: { name: 'San Pedro Springs', x: -1487, z: -2284, yaw: 250, clear: [[-6, -6, 6, 8]] },
  kiddie: { name: 'Kiddie Park', x: 1277, z: -3996, yaw: 200, clear: [[-14, -10, 14, 12]] },
  bandstand: { name: 'The bandstand on Alamo Plaza', x: -66.2, z: 119, yaw: -12.8, clear: [[-9.4, -9.4, 9.4, 9.4]], bare: [[-9.6, -18.6, 9.6, 21]] },
  plazacolumn: { name: 'The column on Alamo Plaza', x: -59, z: 41, yaw: -4.8, clear: [[-8.8, -8.8, 8.8, 8.8]], bare: [[-8.4, -37, 7.2, 9], [-12, 9, 12, 30]] },
  mainplaza: { name: 'Main Plaza', x: -722, z: 152, yaw: 0, clear: [[-34, -25, 28, 25.5]] },
  haysbridge: { name: 'Hays Street Bridge', x: 865, z: -480, yaw: 0, y: 6.6, bare: [[-64, -4.6, 89, 4.6]] },
  palace: { name: 'Spanish Governor’s Palace', x: -938.35, z: 126.68, yaw: 90, skin: 1, bid: 225019264 },
  villa: { name: 'A mansion in King William', x: -791.72, z: 1332.71, yaw: 142.03, skin: 1, bid: 226017760 },
  mcnay: { name: 'McNay Art Museum', x: 2892.99, z: -6635.11, yaw: 182.81, skin: 1, bid: 219390848 },
  witte: { name: 'Witte Museum', x: 1885.55, z: -4056.66, yaw: 64.69, skin: 1, bid: 221546720 },
  guadalupe: { name: 'The theater on Guadalupe Street', x: -2811.29, z: 800.56, yaw: 355.78, skin: 1, bid: 225577120 },
  bluestar: { name: 'Blue Star Arts Complex', x: -886.78, z: 1931.48, yaw: 108.28, skin: 1, bid: 226536864 },
  rockpile: { name: 'Alamo Stadium', x: 692, z: -4086, yaw: 0, clear: [[-62, -103, 62, 85], [-62, 85, 20, 108], [20, 85, 36, 100]] },
  eisentower: { name: 'The tower in Eisenhower Park', x: -9349, z: -21827, yaw: 40, clear: [[-6, -5, 7, 6]] },
  friedrich: { model: 'trailhead', name: 'Friedrich Wilderness Park', x: -14758, z: -23226, yaw: 120, clear: [[-10, -5, 10, 6]] },
  medina: { model: 'trailhead', name: 'Medina River Natural Area', x: -7849, z: 18744, yaw: 200, clear: [[-10, -5, 10, 6]] },
  schnabel: { model: 'trailhead', name: 'O.P. Schnabel Park', x: -14640, z: -12201, yaw: 60, clear: [[-10, -5, 10, 6]] },
  stockyards: { name: 'Union Stockyards', x: -2641, z: 2108, yaw: 0, clear: [[-20, -2, 20, 28]] },
  aqueduct: { name: 'The aqueduct at Espada', x: 1990, z: 8862, yaw: 25, clear: [[-13.5, -11.5, 13.5, 11.5]] },
  landbridge: { name: 'The land bridge at Hardberger Park', x: -3748.4, z: -14720.1, yaw: -15.1, y: 60.0, bare: [[-19.5, -64, 19.5, 64]] },
  powerplant: { name: 'The power station at Calaveras Lake', x: 16162, z: 12936, yaw: 0, clear: [[-56, -92, 56, 92], [-94, 58, -56, 98]] },
  truckplant: { name: 'The truck plant', x: -5517, z: 17845, yaw: 261, clear: [[-118, -232, 118, -30], [-64, 30, 64, 96]] },
  morgan: { name: 'Morgan’s Wonderland', x: 9143, z: -12611, yaw: 250, clear: [[-17, -13, 17, 14]] },
  // churches (m_land6.py)
  stmarks: { name: 'Saint Mark’s Episcopal Church', x: -316.85, z: -344.05, yaw: -90.25, skin: 1, bid: 3e8 + 164 },
  firstpres: { name: 'First Presbyterian Church', x: 173.55, z: -308.85, yaw: 45.38, skin: 1, bid: 3e8 + 158 },
  stmary: { name: 'Saint Mary’s Catholic Church', x: -496.75, z: 36.5, yaw: -90.54, skin: 1, bid: 3e8 + 243 },
  gracelutheran: { name: 'Grace Lutheran Church', x: 309.95, z: -334.8, yaw: -44.73, skin: 1, bid: 3e8 + 167 },
  stjohns: { name: 'Saint John’s Lutheran Church', x: -316.5, z: 606.7, yaw: 81.76, skin: 1, bid: 3e8 + 355 },
  sanfrancesco: { name: 'San Francesco di Paola', x: -1253.35, z: -561.5, yaw: -95.71, skin: 1, bid: 3e8 + 126 },
  redeemer: { name: 'Redeemer Presbyterian Church', x: -275.8, z: -771.05, yaw: 123.81, skin: 1, bid: 3e8 + 101 },
  centralchristian: { name: 'Central Christian Church', x: -759.4, z: -898.5, yaw: -89.02, skin: 1, bid: 3e8 + 77 },
  ollu_main: { model: 'ollu', name: 'Our Lady of the Lake University', x: -5568.94, z: -42.73, yaw: 82.97, skin: 1, bid: 224896356 },
  library: { name: 'Central Library', x: -650, z: -716, yaw: 270, skin: 1, bid: 3e8 + 110, old: [[-592.1, -768.3, 16]] },
  pearl: { name: 'The Pearl', x: 460.2, z: -1858.8, yaw: 351.6, clear: [[-20.6, -25, 20.6, 25]], old: [[595.8, -1832.5, 17]] },
  concepcion: { key: 'mission_concepcion', name: 'Mission Concepción', x: -487, z: 3873, yaw: 270, clear: [[-19, -20, 32, 24]], old: [[-549.2, 3910, 22]] },
  sanjose: { key: 'mission_sanjose', name: 'Mission San José', x: 611.7, z: 7052.6, yaw: 243.3, clear: [[-12, -19, 14, 20]], more: [[-26, -37, 1, -24]], bare: [[-32, 62, 165, 84], [151, -84, 166, 84], [-32, -20, -13, 84], [20, -82, 165, -62], [-60, -64, -28, -38]], old: [[692.8, 7125, 29]] },
  sanjuan: { key: 'mission_sanjuan', name: 'Mission San Juan', x: 2989.6, z: 10304.2, yaw: 81.6, clear: [[-14, -8, 14, 9]], old: [[2992.4, 10362.1, 21], [2977.3, 10303.8, 6]] },
  espada: { key: 'mission_espada', name: 'Mission Espada', x: 3526.1, z: 12013.9, yaw: 90, clear: [[-15, -15, 15, 15]] },
  lighthouse: { name: 'Woodlawn Lake Lighthouse', x: -4682, z: -3182.8, yaw: 263.7, clear: [[-6, -6, 6, 6]] },
  taj: { name: 'The Taj Mahal', x: 19665.2, z: -12403.2, yaw: 209.5, clear: [[-23, -23, 23, 23]] },
  arena: { name: 'The Arena', x: 4719.5, z: -114.2, yaw: 0, clear: [[-84, -62, 84, 70]] },
  arneson: { name: 'Arneson River Theater', x: -221, z: 408, yaw: 0, clear: [[-13, -21.4, 13, -12.6], [-12.8, 14.4, 12.8, 31.5]], old: [[-214.6, 402.3, 3], [-251.9, 426.2, 3]] },
  marketsquare: { name: 'Market Square', x: -1290.5, z: 63.6, yaw: -6.15, clear: [[-54.5, -16.5, 54.5, 16.6], [-52.5, 32.5, -6.5, 83.5]] },
  terminal: { name: 'Airport Terminal A', x: 1305, z: -10969, yaw: 229.2, clear: [[-136, -134, 72, 43.5], [72, -134, 136, 21], [138, -34, 162, -10]] },
  medarts: { name: 'Medical Arts Tower', x: 33.9, z: -65.05, yaw: 45, clear: [[-21, -17, 18.4, 14.6]], bare: [[-14, -22, 6, -17]] },
  quadrangle: { name: 'The Quadrangle, Fort Sam Houston', x: 1925, z: -2010, yaw: 0, clear: [[-84, -80, 84, 82]], old: [[1930, -2551, 34]] },
  teagarden: { name: 'Japanese Tea Garden', x: 887.7, z: -3890.6, yaw: 0, clear: [[-10.4, -10.4, 10.4, 10.4]], bare: [[8, 8, 26, 21]], old: [[935, -4016, 28]] },
  mill: { name: 'Flour Mill', x: -1052, z: 1597, yaw: 73.9, clear: [[-28, -16, 34, 17]] },
  sacredheart: { name: 'Sacred Heart Chapel', x: -5599, z: 37, yaw: 83, clear: [[-16, -23, 16, 23]] },
  fiesta: { name: 'Fiesta Park', x: -11800, z: -19290, yaw: 0, clear: [[-44, 60, 16, 84], [-127, 41, -106, 60], [-108, 1, -94, 15]], bare: [[-92, -92, 80, 84], [-128, -14, -80, 84]] },
  botanical: { name: 'Botanical Garden', x: 2817.8, z: -3650.6, yaw: 78.2, clear: [[-25, -20, 25, 21]] },
  rivercenter: { name: 'Rivercenter Tower', x: 211, z: 381, yaw: -14.35, on: 3e8 + 331 },
  rivertower: { name: 'Riverwalk Tower', x: 156, z: 366, yaw: -14.35, on: 3e8 + 325 },
  palacio: { name: 'Palacio Tower', x: -157, z: 389, yaw: 68.5, on: 3e8 + 330 },
  hemisfair: { name: 'Hemisfair Tower', x: 160, z: 604, yaw: -14.35, clear: [[-49, -30, 49, 31]] },
  // jackets (m_land4.py): the city's own building stays inside, rooms and doors and all; y is the height of its floor
  stoneoak: { name: 'Hospital in Stone Oak', x: 891.9, z: -21055, yaw: 59.47, jacket: 1, y: 98.77 },
  medcenter: { name: 'Medical Center', x: -8622, z: -9094, yaw: 101.3, jacket: 1, y: 108.74 },
  usaa: { name: 'The insurance bank', x: -8469.6, z: -11944.1, yaw: 279.6, jacket: 1, y: 112.08 },
  nvc: { name: 'Mountain Laurel Hall', x: -21411.4, z: -5025.9, yaw: 344, jacket: 1, y: 81.94 },
  trinity: { name: 'Trinity University', x: 256, z: -4016, yaw: 253.19, jacket: 1, y: 36.4 },
  utsa: { name: 'UTSA', x: -12891, z: -17408, yaw: 7.9, jacket: 1, y: 102.17 },
  wolff: { name: 'Wolff Stadium', x: -11135, z: 1866.9, yaw: 89.9, jacket: 1, y: 12.17 },
  stinson: { name: 'Stinson Field', x: 1225.8, z: 9524.2, yaw: 314.73, jacket: 1, y: -27.33 },
  zoogate: { name: 'San Antonio Zoo', x: 1372.7, z: -4050, yaw: 344.3, jacket: 1, y: 3.32 },
  bigstore: { name: 'The big store on Alamo Plaza', x: -73, z: 211.4, yaw: 257.316, jacket: 1, y: -2.39 },
  rolling: { name: 'The mall on the northeast side', x: 13138.2, z: -18964.7, yaw: 304.8, jacket: 1, y: 60.58 }
};
{ const OL = JSON.parse(fs.readFileSync(ART + '/src/outlines.json', 'utf8')); for (const id in OL) if (M['bld_dt' + id]) AT['dt' + id] = { name: 'Downtown, house ' + id, x: OL[id].x, z: OL[id].z, yaw: OL[id].yaw, skin: 1, bid: 3e8 + +id }; }      // the ordinary houses downtown (m_block.py)
const out = {}, jack = {}; for (const k in AT) { const q = AT[k], id = 'bld_' + (q.model || k), m = M[id]; if (!m) continue; const d = D[id] || {}, B = m.box; if (d.at) { q.x = d.at[0]; q.z = d.at[1]; } if (d.bare) q.bare = [...(q.bare || []), ...d.bare]; const a = rad(q.yaw), r = Math.max(...[B[0][0], B[1][0]].flatMap(x => [B[0][2], B[1][2]].map(z => Math.hypot(x, z))), ...(q.bare || []).flatMap(b => [Math.hypot(b[0], b[1]), Math.hypot(b[2], b[3]), Math.hypot(b[0], b[3]), Math.hypot(b[2], b[1])])); for (const p of d.props || []) if (!M[p[0]]) console.log('landdata:', k, 'asks for', p[0], 'which does not exist'); if (d.props) d.props = d.props.filter(p => M[p[0]]); const { key, more, clear, old, skin, bare, model, walk, ...o } = q, far = d.cols ? [...d.cols] : []; for (const p of d.props || []) { const e = D[p[0]]; if (!e?.cols) continue; const c = Math.cos(p[4]), n = Math.sin(p[4]); for (const [u, v, w, dd, t, y0, y1, kind] of e.cols) far.push([+(p[1] + u * c + v * n).toFixed(2), +(p[3] - u * n + v * c).toFixed(2), w, dd, +(t + p[4]).toFixed(4), y0 - 3, y1, kind]); } (q.jacket ? jack : out)[key || k] = { id, ...o, yaw: +a.toFixed(5), r: Math.ceil(r), top: Math.ceil(B[1][1]), box: [B[0][0], B[0][2], B[1][0], B[1][2]].map(v => +v.toFixed(1)), clear: [...(clear || []), ...(more || []), ...(bare || [])], flat: skin ? [] : [...(clear || []), ...(more || [])], ...(old ? { old } : {}), ...(skin ? { skin } : {}), cols: skin ? walk ? (d.cols || []) : [] : far, doors: d.doors || [], lamps: d.lamps || [], props: d.props || [], ...(d.ride ? { ride: d.ride } : {}) }; }
fs.writeFileSync(ART + '/landmarks.js', `// art/landmarks.js (Chat 2, made by src/landdata.mjs): the landmarks of San Antonio, true to size. Plain data: no three.js, no page.
// LM[key] = { id, name, x, z, yaw, r (how far it reaches), top, box [x0, z0, x1, z1], clear and flat [[x0, z0, x1, z1], ...]: what has to be empty and level (in its own meters, like everything below),
//   old [[x, z, r], ...]: a small one elsewhere that goes (world), skin 1: only the walls are new and the real building with its rooms and doors stays,
//   cols [[x, z, w, d, turn, y0, y1, kind], ...]: what stands in the way (kind 'floor' and 'step': walk on it; 'hang': its lower edge is meant, one can pass under it; all others that begin below 0.6 m reach down into the ground), doors [[x, z, y, w, h, yaw, kind], ...], lamps [[x, y, z, color, r, strength], ...], props [[id, x, y, z, yaw, scale], ...] }
export const LM = {\n${Object.keys(out).map(k => JSON.stringify(k) + ': ' + JSON.stringify(out[k])).join(',\n')}\n};
// jackets: the city's own building stays where it is, with its rooms and doors, and gets its true size round and above it. Nothing is cleared for them, so only land.js needs to know (y: the height of the floor)
export const JACKETS = {\n${Object.keys(jack).map(k => JSON.stringify(k) + ': ' + JSON.stringify(jack[k])).join(',\n')}\n};
// from the world into a landmark's own meters, and back
export const into = (L, x, z) => { const c = Math.cos(L.yaw), s = Math.sin(L.yaw), dx = x - L.x, dz = z - L.z; return [dx * c - dz * s, dx * s + dz * c]; };
export const outof = (L, u, v) => { const c = Math.cos(L.yaw), s = Math.sin(L.yaw); return [L.x + u * c + v * s, L.z - u * s + v * c]; };
const inR = (l, u, v, m) => { for (const r of l) if (u > r[0] - m && u < r[2] + m && v > r[1] - m && v < r[3] + m) return true; return false; };
// is this point on ground that a landmark takes up (m meters round it)? -> its key, or null
export const taken = (x, z, m = 0) => { for (const k in LM) { const L = LM[k]; if (Math.abs(x - L.x) > L.r + m || Math.abs(z - L.z) > L.r + m) { if (L.old) for (const o of L.old) if (Math.hypot(x - o[0], z - o[1]) < o[2]) return k; continue; } const [u, v] = into(L, x, z); if (inR(L.clear, u, v, m)) return k; if (L.old) for (const o of L.old) if (Math.hypot(x - o[0], z - o[1]) < o[2]) return k; } return null; };
// how far a point is outside the level ground of a landmark (0 inside)
export const levelOut = (L, x, z) => { const [u, v] = into(L, x, z); let b = 1e9; for (const r of L.flat) b = Math.min(b, Math.hypot(Math.max(r[0] - u, 0, u - r[2]), Math.max(r[1] - v, 0, v - r[3]))); return b; };\n`);
console.log('landmarks.js', Object.keys(out).join(' '), '| jackets', Object.keys(jack).join(' '), (fs.statSync(ART + '/landmarks.js').size / 1024).toFixed(0) + ' KB');
