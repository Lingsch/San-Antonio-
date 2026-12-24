// art/cars.js (Chat 2): what every vehicle weighs and does, for whoever drives it. Sizes, axles, seats' places come from manifest.json (made with the models).
//   const S = specs(manifest)  ->  { sedan: { n, m, p, g, top, seats, tank, eco, L, W, H, wb, r, sit, dz }, ... }   the same fields as SPEC in engine/cars.js
//   m kg, p horsepower, g grip, top m/s, tank liters, eco km per liter; wb half the wheelbase; dz: how far the middle between the axles lies ahead of the model's middle
//   pick(MIX.street, u) and so on: which model drives by, u from 0 to 1
const T = `sedan Sedan 1480 175 1 56 5 55 12
sedan2 Old sedan 1420 130 .94 48 5 60 10
hatch Hatchback 1180 130 1.02 51 5 42 15
coupe Sports coupe 1420 300 1.14 69 2 55 10
muscle Muscle car 1690 450 1.08 72 4 61 7
ev Electric sedan 1850 340 1.08 62 5 75 24
suv SUV 1820 230 .97 53 5 65 10
suvbig Large SUV 2550 350 .92 52 8 98 7
offroad Four-wheel drive 2050 270 .95 46 4 72 8
minivan Minivan 2050 280 .95 52 7 72 9
taxi Taxi 1500 175 1 55 5 55 12
police Police car 1980 370 1.08 66 5 70 8
lowrider Lowrider 1750 250 .9 48 5 76 6
pickup Pickup 2350 330 .93 52 5 98 8
pickup2 Old pickup 1850 165 .88 43 3 76 7
van Passenger van 2500 260 .9 46 12 94 7
cargo Cargo van 2350 260 .9 46 2 94 7
truck Moving truck 5600 250 .84 34 3 150 4
stepvan Delivery truck 5200 200 .82 31 2 150 4
tacotruck Taco truck 5600 200 .8 30 2 150 4
ambulance Ambulance 4600 325 .88 43 4 150 5
firetruck Fire engine 17500 450 .84 34 6 190 2.5
towtruck Tow truck 5400 330 .88 40 3 150 5
bus City bus 12400 330 .82 30 38 300 2.5
schoolbus School bus 9800 240 .82 30 48 230 3
semi Semi 14500 480 .8 34 2 750 2.4
rv Motorhome 6400 320 .82 36 6 208 4
humvee Humvee 2900 190 .96 33 4 95 4
motorcycle Motorcycle 320 85 1 54 2 19 20
sportbike Sport motorcycle 205 170 1.12 80 2 17 17
scooter Scooter 118 12 .92 25 2 6 38
bike Bicycle 14 .4 .9 9 1 0 0
wagon Station wagon 1620 180 .98 54 5 60 11
convertible Convertible 1380 240 1.08 66 2 50 11
sheriff Sheriff car 2000 370 1.06 64 5 70 8
limo Stretch limousine 4100 350 .8 40 12 98 5
hearse Hearse 2700 280 .86 44 2 80 7
tractor Tractor 4800 110 .92 11 1 190 3
backhoe Backhoe 7600 95 .88 11 1 160 3
excavator Excavator 21000 160 .9 1.6 1 340 1
dozer Bulldozer 17500 180 .95 3 1 340 1
forklift Forklift 4300 60 .9 6 1 45 5
crane Mobile crane 38000 420 .8 22 3 400 1.6
dumptruck Dump truck 12500 400 .82 31 2 300 2.6
mixer Concrete mixer 15500 400 .78 28 2 300 2.4
garbage Garbage truck 14800 340 .82 27 3 280 2
sweeper Street sweeper 9800 230 .84 22 2 190 3
golfcart Golf cart 480 14 .85 7 2 20 25
mower Riding mower 240 18 .82 3 1 10 12
atv Four-wheeler 330 45 .94 27 1 18 12
dirtbike Dirt bike 112 45 .96 36 1 9 22
escooter Electric scooter 18 1.2 .9 8 1 1 40
armytruck Army truck 9400 300 .88 25 2 220 3
mrap Armored army truck 13500 370 .88 28 8 260 2.4
armored Armored truck 7800 300 .84 32 4 190 3
newsvan News van 3100 260 .88 42 3 94 6
icecream Ice cream truck 5300 200 .8 26 2 150 4
trolley Downtown trolley 9400 260 .82 24 28 230 3
copbike Police motorcycle 380 95 1.02 56 1 22 18
tug Baggage tug 2400 60 .9 7 2 40 6
stairs Airstairs 4600 150 .82 12 2 90 5
loader Belt loader 3200 60 .86 7 1 50 5`;
export const CARS = {}; for (const l of T.split('\n')) { const w = l.split(' '), q = w.slice(-7).map(Number); CARS[w[0]] = { n: w.slice(1, -7).join(' '), m: q[0], p: q[1], g: q[2], top: q[3], seats: q[4], tank: q[5], eco: q[6] }; }
// how many of each hundred, by where they are
export const MIX = { street: { sedan: 17, sedan2: 6, hatch: 7, coupe: 2, muscle: 2.4, ev: 5, suv: 15, suvbig: 6, offroad: 3, minivan: 5, pickup: 20, pickup2: 3.4, van: 1.6, cargo: 2.6, stepvan: 1.1, truck: .8, taxi: .6, lowrider: .3, wagon: 1.6, convertible: .8, armored: .2, newsvan: .12, icecream: .12, copbike: .1, sheriff: .25, garbage: .25, dumptruck: .3, motorcycle: 1, police: .7 }, highway: { sedan: 16, sedan2: 4, hatch: 5, coupe: 2, muscle: 2.4, ev: 5, suv: 15, suvbig: 7, offroad: 3, minivan: 5, pickup: 21, pickup2: 2, van: 1.6, cargo: 3, semi: 6, truck: 1.6, rv: .5, wagon: 1.6, convertible: .6, dumptruck: 1, mixer: .4, sheriff: .4, motorcycle: .9, police: .6 }, westside: { sedan: 16, sedan2: 12, hatch: 6, muscle: 2, suv: 12, suvbig: 4, minivan: 7, pickup: 19, pickup2: 8, van: 2, cargo: 3, lowrider: 2, stepvan: 1, tacotruck: .3, wagon: 2, icecream: .4, dumptruck: .3, garbage: .3, motorcycle: .8, police: .7 }, northside: { sedan: 16, sedan2: 2, hatch: 6, coupe: 4, muscle: 2, ev: 11, suv: 20, suvbig: 12, offroad: 4, minivan: 5, pickup: 15, cargo: 2, convertible: 1.4, wagon: 2, motorcycle: .7, police: .5 }, country: { sedan: 12, sedan2: 7, suv: 12, suvbig: 7, offroad: 5, minivan: 3, pickup: 34, pickup2: 12, cargo: 2, truck: 1.4, tractor: .5, sheriff: .8, dumptruck: .6, motorcycle: 1.2 } };
export function pick(mix, u) { let s = 0; for (const k in mix) s += mix[k]; u *= s; for (const k in mix) if ((u -= mix[k]) <= 0) return k; return 'sedan'; }
// what color they come in, where it is not just any color. paints: 0 to 1, the way the engine wants them
const YEL = 'e0a020 e08a20 e8b41e', LIVERY = { ambulance: 'f0eee8', armored: '5a646c 3f4a52 8a8f94 2c3a4a', armytruck: '5a5f42 8a7c58', atv: 'c83a20 1f55a8 2f8a3a 22252a', backhoe: YEL, excavator: YEL, dozer: YEL, loader: YEL, crane: YEL, tug: YEL, forklift: 'd8641e e0a020 2f6f8f', bus: 'eceae4', carriage: 'f4efe2 e8d8e0 2a2c34', copbike: '16181d', police: '16181d', sheriff: 'e9e6da', dirtbike: '2f8a3a c83a20 e0a020 1f55a8', dumptruck: '9a2a22 e8e6de 2f6f8f e0a020', escooter: '2a9a6a e0702a 22252a', firetruck: 'b4201c', garbage: '2f6b3a e8e6de 2f5a8a', golfcart: 'f0ede2 2f6b3a 8c2f2a 24508c', hearse: '141518 141518 1e222c e4e2da', humvee: 'b8a57c 5a5f42', mrap: 'b8a57c 5a5f42', icecream: 'f6f1e4 f4dfe8 dcefe6', limo: 'f0efe9 141518', mixer: 'e8e6de c8322a e0a020', mower: 'b8302a 2f6b34 e08a20', newsvan: 'f0efe9', schoolbus: 'e8a417', stepvan: '7a5230 e8e6de 3a4a5a', stairs: 'f0efe9', sweeper: 'eceae2 e08a2a', tacotruck: 'e8e2d2 e0a83a c8502f 3f8f86 d87a9a', taxi: 'e0b020', towtruck: '24508c e8e6de b4201c e0a020', tractor: '2f6b34 b4201c 2a5a9a', trolley: '9a2a22 2f5a3a', rv: 'f0ece0 e4dcc8', van: 'e6e4dc e6e4dc 7a8794 24508c 2a2c30 b4201c', truck: 'e8e6de e8e6de e0a020 2f6f8f 8c2f2a', baggage: '5a646c 24508c' };
const hexes = t => t.split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)), TWOS = /^(bike|motorcycle|sportbike|scooter|escooter|dirtbike|copbike)$/;
export function specs(M) { const o = {}; for (const k in CARS) { const e = M['veh_' + k]; if (!e || !e.axles) continue; const [f, r] = [Math.max(...e.axles), Math.min(...e.axles)], tr = e.track || .5; o[k] = { ...CARS[k], L: Math.round((e.box[1][2] - e.box[0][2]) * 100) / 100, W: tr > .3 ? Math.round((tr + .1) * 200) / 100 : .8, H: Math.min(e.size[1], e.box[1][1]), wb: Math.round((f - r) * 500) / 1000, r: e.wr, dz: Math.round((f + r) * 500) / 1000, sit: e.sit, fits: e.size }; } for (const k of ['police', 'humvee', 'lowrider']) if (o[k]) o[k].H = { police: 1.86, humvee: 1.86, lowrider: 1.36 }[k]; for (const k in o) { if (LIVERY[k]) o[k].paints = hexes(LIVERY[k]); if (TWOS.test(k)) o[k].two = 1; } return o; }
