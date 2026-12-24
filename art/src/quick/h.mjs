import { K } from './open.mjs';
const a = process.argv.slice(2).map(Number); // x0 x1 dx z0 z1 dz
console.log('      ' + Array.from({ length: Math.floor((a[1] - a[0]) / a[2]) + 1 }, (_, i) => String(Math.round(a[0] + i * a[2])).padStart(6)).join('')); for (let z = a[3]; z <= a[4]; z += a[5]) { let s = String(Math.round(z)).padStart(6); for (let x = a[0]; x <= a[1]; x += a[2]) s += K.Land.y(x, z).toFixed(1).padStart(6); console.log(s); }
process.exit(0);
