// Pools one swims in, the tub with hot water, and what floats in them.
//   basin   the water: w along, d across, a deep at one end and b at the other (sunk: the floor lies under the ground; r instead of w and d: round)
//           up: how high the water stands over the ground when it isn't sunk, wall: how high the side is, rim: how wide the stone round it
import { K, family } from './core.js';
family('prop');
const RED = [0xb23f3a, 0xe8b02c, 0x3f7f9a, 0x4a8a50, 0xe8702c], Y = (id, n, s, kg, mat, p, uses, more) => K(id, n, s, kg, mat, p, uses, 'yard pool', more);
Y('pool_big', 'Swimming pool', [8.9, .09, 4.9], 9000, 'stone', 38500, 'swim switch', { fix: 'earth', long: 1, basin: { w: 8, d: 4, a: 1.05, b: 2.25, rim: .42, sunk: 1 } });
Y('pool_small', 'Small pool', [5.7, .09, 3], 5200, 'stone', 16800, 'swim switch', { fix: 'earth', basin: { w: 5, d: 2.3, a: 1, b: 1.65, rim: .32, sunk: 1 } });
Y('pool_round', 'Above-ground pool', [4.3, 1.5, 4.8], 96, 'steel', 890, 'swim', { basin: { r: 1.9, a: 1.05, b: 1.05, up: 1.07, wall: 1.22 }, tints: [0x3f7f9a, 0xb9a98a, 0x5f7f68] });
Y('hot_tub', 'Hot tub', [2.1, .92, 2.1], 340, 'plastic', 5400, 'sit switch', { seat: [[0, .46, -.58, 0], [.58, .46, 0, -1.5708], [0, .46, .58, 3.1416], [-.58, .46, 0, 1.5708]], pow: 1500, basin: { w: 1.72, d: 1.72, a: .7, b: .7, up: .8, wall: .92, hot: 1 }, tints: [0x7a5236, 0x4a4a4c, 0x8a8378], lamp: [.6, 3, 0x7fd8f0, .7] });
Y('pool_float', 'Pool float', [.92, .3, 1.8], 1.3, 'plastic', 19, 'lie', { bed: [[0, .2, 0, 0]], floats: 1, tints: [0xe8b02c, 0x3fa0c0, 0xe9a3b4, 0x4a8a50] });
Y('lounger', 'Lounge chair', [.66, .5, 1.92], 11, 'plastic', 119, 'lie sit', { bed: [[0, .35, .04, 0]], seat: [[0, .34, .42, 0]], wheels: 1, tints: [0xe8e2d2, 0x3f7f9a, 0x4f8a86, 0xd9c08a] });
Y('swim_ring', 'Swim ring', [.86, .24, .86], .4, 'plastic', 9, 'throw', { floats: 1, tints: [0xe8702c, 0x3fa0c0, 0xe9a3b4, 0xe8b02c] });
Y('pool_noodle', 'Pool noodle', [.07, .07, 1.5], .1, 'foam', 4, 'swing', { floats: 1, lean: 1, tints: [0x4a8a50, 0xe8702c, 0x3fa0c0, 0xe9a3b4] });
Y('pool_net', 'Pool skimmer', [.44, .06, 2.4], 1.1, 'steel', 24, 'skim swing', { lean: 1 });
Y('beach_ball', 'Beach ball', [.36, .36, .36], .12, 'plastic', 7, 'throw play', { ball: 1, floats: 1 });
Y('chlorine', 'Bucket of chlorine', [.26, .3, .26], 5, 'plastic', 49, 'intopool', { cleans: 'pool', tints: [0xe8ecee, 0x3f7f9a] });
