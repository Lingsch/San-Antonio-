'use strict';
World.stage = 0; World.ruin = () => [0, .2, .5, .8, 1][World.stage];
async function openMap(streets, buildings) { bigMap(streets); if (buildings) cityMap(buildings); const Q = SIZES.real; Object.assign(Map_, { size: 'real', spd: Q.spd, hwy: Q.hwy, gas: Q.gas, day: Q.day, k: Q.k, mph: Q.mph }); return Map_; }
return { buildInterior, farTile, horizonTile, BT, TK, Map_, City, World, Lots, Stores, Find, Models, G_, MATS, ML, VF, CARS, LANDMARK, BNAME, CH, Z, openMap, buildChunk, uploadGeo, edgeGeo, lanesOf, Sig, initSigns, initNames, SIGN: () => SIGN, NTEX: () => NTEX, paintLeaves, LEAF, areaName, rng32, hash2, segDist, inPoly, Geo };
