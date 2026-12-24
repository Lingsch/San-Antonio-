import { poseGiltGuard } from './gilt-guard.js';
import { gearMesh, gearGeometry } from './gearart.js';
import { hasSuit, suitOn, wearSuits } from './armorart.js'; import { townwear } from './townwear.js';
import {posture} from './trades.js';
import {express} from './creation.js';
// Wayfarer: people. Big heads, big painted eyes, simple tapered limbs, mitten hands: every person is built from a
// "look" (people, build, face, hair, outfit, gear) so no two need be alike. One merged mesh per bone, posed in code.
import * as THREE from './three.js';
import { GB, shade, mix } from './geo.js';
import { charMat, faceMat } from './toon.js';
import { faceTex, FACE_FRAME } from './atlas.js';
import { mulberry32, strSeed, clamp, TAU, damp } from './core.js';
import { templateFor, bodyFrom, moveExtra } from './charmodels.js';
import { folkBody, folkFace, folkTick, folkHands, folkReady, paintOf } from './folk.js'; import { folkFor } from './folkwho.js';
import { HEAVY_CLIPS } from './heavy-clips.js';
import { REACT_CLIPS } from './react-clips.js';
import { STAFF_CLIPS } from './staff-clips.js';
import { BONES, CLIPS } from './clips.js';
import { foeFor, foeBody, foePose, foeTick, moreHeads } from './foeart.js';
import { swingPose, unswing, bulk } from './swing.js';

export const SKIN = { human: [0xf4c8a0, 0xe9b388, 0xd89c70, 0xbd7d52, 0x93603e, 0xf8d9bc], varr: [0x9d7652, 0x7f5c3e, 0xb48f66, 0x62492f, 0xc6a880, 0x8a8078, 0xe8e0d0, 0x2e2622, 0xa8552e, 0x5a5e66],
  grael: [0x958f84, 0x7c7870, 0xa8a090, 0x6f7480, 0x34323a, 0xc9a877, 0xe4dfd4, 0x6f8a62, 0x9a4f38, 0x4a6a8a], sallow: [0xbfd0d2, 0xaebecb, 0xcad6cc, 0x8f9aa8, 0xd8d4c4, 0x9fb09a, 0xb4a4c4, 0x6f7f86] };
export const HORNS = ['stag', 'ram', 'goat', 'bull', 'crown', 'broken'], EMBER = [0xffa030, 0xff5030, 0xffe060, 0x60e0ff, 0x7affc8, 0xc080ff, 0xff70c0, 0xf0f0ff];
export const HAIR = [0x3b2a1d, 0x5d3b21, 0x8c5b2b, 0xcb8c3b, 0xecc86c, 0xbb4a2b, 0x2b2b32, 0x70452a];
const TOPS = [0x3f9a4a, 0x2f7fc0, 0xc84a3a, 0xd9a441, 0x7a4fa0, 0xe07a30, 0x3a9a9a, 0xb4486e, 0x8a9a3a, 0xe8e0c8, 0x4a5a8a];
const LEGC = [0xe8dcc0, 0x6a5a48, 0x4a4a5a, 0x8a6a48, 0x3a4a3a, 0xc8b89a];
const IRIS = ['#3d7a3a', '#2f6fb0', '#6a4a2a', '#3f8f8f', '#7a5a9a', '#2e2a28', '#5a7a2a'];

// a full look from a seed, with any field overridden
export function makeLook(seed, o = {}) {
  const r = mulberry32(strSeed(String(seed))), pk = a => a[(r() * a.length) | 0], people = o.people || 'human';
  const female = o.female ?? r() < .5, old = o.old ?? r() < .16;
  const L = { people, female, old, h: (people === 'grael' ? 1.12 : people === 'varr' ? 1.05 : 1) * (.93 + r() * .14) * (female ? .96 : 1), girth: (people === 'grael' ? 1.18 : 1) * (.86 + r() * .36),
    head: 1.2 + r() * .12, skin: pk(SKIN[people]), hair: old ? pk([0x9c9c9c, 0xdcd8d0, 0xbfb9af]) : pk(HAIR), hairStyle: people === 'grael' ? 0 : female ? pk([3, 4, 5, 6, 3, 9, 1]) : pk([1, 2, 1, 7, 8, 2, 10, 0]),
    beard: female || people !== 'human' ? 0 : (r() < .42 ? 1 + ((r() * 5) | 0) : 0), iris: people === 'varr' ? pk(['#d9a020', '#c87818', '#9ab020']) : people === 'sallow' ? pk(['#b8c8d8', '#c8c0e0']) : pk(IRIS),
    eye: .92 + r() * .22, lid: r() < .28 ? .3 + r() * .35 : 0, brow: (r() - .5) * .5, browW: 4.5 + r() * 3, mouth: r() * .9 - .15, blush: people === 'human' && r() < .35, freckles: r() < .14, lash: female,
    nose: .7 + r() * .9, jaw: (people === 'sallow' ? .38 : .2) + r() * .24, cheek: r() * .12, ears: .9 + r() * .4, horns: pk(['stag', 'ram', 'goat', 'goat']),
    outfit: female ? pk(['dress', 'tunic', 'dress']) : pk(['tunic', 'tunic', 'shirt']), top: pk(TOPS), legs: pk(LEGC), boots: pk([0x5c3b23, 0x3b2a1d, 0x6c4b2b]), belt: 0x4b301b, trim: pk([0xf2e6c4, 0xd9a441, 0xe8e0c8]),
    hat: null, cloak: null, apron: null, kind: null, stubble: !female && r() < .2 };
  if (old) { L.old = true; if (!female && r() < .5 && people === 'human') L.hairStyle = 8; }
  L.sd = strSeed(String(seed)); Object.assign(L, o); L.trimC = L.trim; L.own = o; return L;      // own: what was settled for this person, and not left to chance
}
const browOf = L => shade(L.hair, .72);
const cs = h => '#' + h.toString(16).padStart(6, '0');
function faceSpec(L) {
  const k = L.kind === 'skeleton' ? 'skull' : L.kind === 'risen' ? 'risen' : L.kind === 'sack' ? 'sack' : L.kind === 'wraith' ? 'wraith' : L.people;
  return { kind: k, skin: cs(L.kind === 'wraith' ? 0x0c0e14 : L.skin), skinDark: cs(shade(L.skin, .82)), iris: L.iris, eye: L.eye, lid: L.lid, brow: L.brow, browW: L.browW, browCol: cs(browOf(L)), mouth: L.mouth, blush: L.blush, freckles: L.freckles,
    old: L.old, lash: L.lash, scar: L.scar, stubble: L.stubble, gap: L.gap };
}
function headShape(L) {
  const hs = L.head, rx = .2 * hs, ry = .215 * hs, rz = .195 * hs, jaw = L.jaw, ck = L.cheek;
  return v => { const y = v.y, t = y < 0 ? Math.pow(-y, 1.5) : 0, k = (1 - jaw * t) * (1 + ck * Math.exp(-(((y + .3) / .3) ** 2)));
    v.x *= rx * k; v.z *= rz * (1 - jaw * .45 * t) * (v.z > 0 ? .97 : 1); v.y = y * ry + ry * .93; };
}

// ---------- weapons and shields (grip at the origin, business end up +y) ----------
// The HD model in the item's colours (look.art names a one-off); the simple shapes below stand in until the art has loaded.
const GEARED = new Set(['sword', 'dagger', 'axe', 'mace', 'hammer', 'spear', 'staff', 'bow', 'pick', 'shovel', 'hoe', 'broom', 'torch', 'lantern', 'rod']);
export function weaponMesh(w, mat) {
  if (!GEARED.has(w.type)) return plainWeapon(w, mat);
  const t = [w.col ?? 0xcfd8e0, w.col2 ?? 0x6c4b2b, w.trim ?? 0xd9a441, w.orb ?? 0x7fe0ff];
  return gearMesh(w.art || w.type, t, mat, () => { const g = w.art && gearGeometry(w.type, t); return g ? new THREE.Mesh(g, mat) : plainWeapon(w, mat); });      // while a design of its own is on the way, the ordinary one does
}
function plainWeapon(w, mat) {
  const gb = new GB(), mc = w.col ?? 0xcfd8e0, gc = w.col2 ?? 0x6c4b2b, gold = w.trim ?? 0xd9a441;
  const grip = (len = .14) => { gb.cyl(.019, .019, len, 6, { p: [0, .01, 0], col: gc }); };
  function blade(base,shoulder,tip,width,ridge){
    const left=[-width,shoulder,0],right=[width,shoulder,0],point=[0,tip,0];
    for(const side of [-1,1]){
      const keel=[0,shoulder,ridge*side],heel=[0,base,ridge*side*.65];
      const face=(points,col)=>gb.poly(side===1?points:points.reverse(),{col});
      face([[-width*.65,base,0],heel,keel,left],shade(mc,.76));
      face([heel,[width*.65,base,0],right,keel],mc);
      face([left,keel,point],shade(mc,.76));face([keel,right,point],mc);
    }
  }
  switch (w.type) {
    case 'sword': case 'dagger': { const L = w.len ?? (w.type === 'dagger' ? .3 : .78), bw = w.type === 'dagger' ? .04 : .055;
      blade(.10,.10+L*.68,.18+L,bw*.53,.011);
      for(let i=-2;i<=2;i++)gb.cyl(.021,.021,.009,10,{p:[0,i*.025,0],col:shade(gc,.72)});
      gb.box(w.type === 'dagger' ? .12 : .22, .032, .045, { p: [0, .09, 0], col: gold }); grip(); gb.sph(.03, 6, 5, { p: [0, -.075, 0], col: gold }); break; }
    case 'axe': { gb.cyl(.02, .024, .7, 6, { p: [0, .26, 0], col: gc }); gb.poly([[.02, .62, 0], [.2, .7, 0], [.24, .52, 0], [.2, .36, 0], [.02, .44, 0]], { col: mc, ds: 1 }); gb.box(.05, .2, .05, { p: [0, .53, 0], col: shade(mc, .7) }); break; }
    case 'mace': { gb.cyl(.02, .024, .55, 6, { p: [0, .2, 0], col: gc }); gb.ico(.085, 0, { p: [0, .52, 0], col: mc, flat: 1 }); for (let i = 0; i < 6; i++) gb.cone(.025, .07, 4, { p: [Math.cos(i * TAU / 6) * .09, .52, Math.sin(i * TAU / 6) * .09], r: [0, -i * TAU / 6, -Math.PI / 2], col: shade(mc, .85) }); gb.sph(.03, 6, 5, { p: [0, -.09, 0], col: gold }); break; }
    case 'hammer': { gb.cyl(.022, .026, .95, 6, { p: [0, .36, 0], col: gc }); gb.box(.3, .15, .15, { p: [0, .84, 0], col: [shade(mc, .75), mc] }); gb.box(.34, .05, .17, { p: [0, .84, 0], col: gold }); break; }
    case 'spear': {
      gb.cyl(.016,.018,1.75,10,{p:[0,.35,0],col:gc});
      blade(1.20,1.285,1.48,.047,.011);
      gb.cyl(.022,.028,.09,10,{p:[0,1.20,0],col:shade(mc,.72)});
      gb.cyl(.018,.015,.065,10,{p:[0,-.51,0],col:mc});
      for(let i=-3;i<=3;i++)gb.cyl(.020,.020,.016,10,{p:[0,i*.031,0],col:shade(gc,.64)});
      gb.cyl(.028,.028,.014,10,{p:[0,1.17,0],col:gold});break;
    }
    case 'staff': { gb.cyl(.02, .026, 1.6, 6, { p: [0, .4, 0], col: gc }); gb.torus(.07, .018, 5, 10, { p: [0, 1.25, 0], col: shade(gc, 1.2) }); gb.ico(.05, 1, { p: [0, 1.25, 0], col: w.orb ?? 0x7fe0ff }); break; }
    case 'bow': { const R = .62, n = 8, pt = i => { const b = (i / n - .5) * 1.5; return [R - Math.cos(b) * R, Math.sin(b) * R]; };   // limbs along z, belly toward -y (see the hand mount)
      for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), dy = b[0] - a[0], dz = b[1] - a[1]; gb.cyl(.017, .017, Math.hypot(dy, dz) * 1.08, 5, { p: [0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r: [Math.atan2(dz, dy), 0, 0], col: i === 3 || i === 4 ? gold : gc }); }
      gb.box(.005, .005, pt(n)[1] * 2, { p: [0, pt(n)[0], 0], col: 0xf2efe6 }); break; }
    case 'pick': { gb.cyl(.02, .022, .7, 6, { p: [0, .25, 0], col: gc }); gb.add(new THREE.TorusGeometry(.3, .022, 4, 8, Math.PI * .5), { p: [0, .3, 0], r: [0, 0, Math.PI * .25], col: mc }); break; }
    case 'shovel': {
      gb.cyl(.018,.019,1,10,{p:[0,.30,0],col:gc});
      gb.cyl(.025,.021,.11,10,{p:[0,.79,0],col:shade(mc,.72)});
      gb.poly([[-.08,.82,0],[.08,.82,0],[.075,.94,.014],[0,1.04,.034],[-.075,.94,.014]],{col:mc,ds:true});
      gb.poly([[0,.80,.012],[.014,.89,.025],[0,.985,.03],[-.014,.89,.025]],{col:shade(mc,1.12),ds:true});break;
    }
    case 'hoe': case 'broom': { gb.cyl(.018, .018, 1.2, 6, { p: [0, .35, 0], col: gc }); if (w.type === 'hoe') gb.box(.16, .04, .1, { p: [0, .95, .05], col: mc }); else gb.cone(.11, .3, 7, { p: [0, 1.05, 0], r: [Math.PI, 0, 0], col: 0xd9b45a }); break; }
    case 'torch': { gb.cyl(.022, .016, .5, 6, { p: [0, .15, 0], col: gc }); gb.cyl(.04, .03, .1, 6, { p: [0, .43, 0], col: 0x3a2a20 }); gb.ico(.06, 0, { p: [0, .52, 0], col: 0xffc040 }); break; }
    case 'lantern': { gb.cyl(.008, .008, .16, 4, { p: [0, -.08, 0], col: 0x3a3a40 }); gb.box(.11, .15, .11, { p: [0, -.24, 0], col: 0xffe08a }); gb.cone(.1, .06, 4, { p: [0, -.13, 0], r: [0, Math.PI / 4, 0], col: 0x3a3a40 }); gb.box(.13, .02, .13, { p: [0, -.32, 0], col: 0x3a3a40 }); break; }
    case 'rod': { gb.cyl(.008, .016, 1.8, 5, { p: [0, .7, 0], col: gc }); break; }
    default: gb.cyl(.02, .02, .6, 6, { p: [0, .2, 0], col: gc });
  }
  return gb.mesh(mat, true);
}
const bigHead = m => m.big ?? (m.big = /grael|troll|treant|mushroom|deepforge/.test((m.L?.creation?.form || '') + (m.L?.people || '')));
export function shieldMesh(s, mat) {
  const base = s.type === 'kite' ? 'sh_kite' : 'sh_round', t = [s.col ?? 0x8a5a2a, s.rim ?? 0xb9c2ca];
  return gearMesh(s.art || base, t, mat, () => { const g = s.art && gearGeometry(base, t); return g ? new THREE.Mesh(g, mat) : plainShield(s, mat); });
}
function plainShield(s, mat) {
  const gb = new GB(), c = s.col ?? 0x8a5a2a, rim = s.rim ?? 0xb9c2ca;
  if (s.type === 'kite') { gb.poly([[-.22, .28, 0], [.22, .28, 0], [.24, 0, 0], [0, -.42, 0], [-.24, 0, 0]], { col: [shade(c, .8), c], ds: 1 }); gb.box(.05, .6, .03, { p: [0, -.02, .012], col: rim }); gb.box(.4, .05, .03, { p: [0, .12, .012], col: rim }); }
  else { gb.cyl(.3, .3, .035, 12, { r: [Math.PI / 2, 0, 0], col: c }); gb.torus(.3, .022, 5, 14, { col: rim }); gb.sph(.07, 8, 6, { p: [0, 0, .03], s: [1, 1, .6], col: rim }); gb.box(.56, .04, .01, { p: [0, 0, .022], col: shade(c, .7) }); }
  return gb.mesh(mat, true);
}

// ---------- the builder ----------
// gear: { weapon:{type,col..}, shield:{type,col}, head:{type:'helm'|'cap'|'hood'|'coif', col}, chest:{cls:'heavy'|'light'|'robe'|'cloth', col}, legs:{col}, feet:{col}, hands:{col} }
export function buildHuman(Lk0, gearIn = {}) { const gear0 = townwear(Lk0, gearIn);      // everybody is dressed (townwear.js)
  // Pieces with a model of their own (armorart.js) are fitted over the body at the end; the body is built without them.
  let Lk = Lk0, gear = gear0; { const art = ['chest', 'head', 'legs', 'feet', 'hands', 'back'].filter(k => hasSuit(gear0[k]?.art) && suitOn()); if (art.length) { gear = { ...gear0 }; for (const k of art) delete gear[k]; if (art.includes('head')) { Lk = { ...Lk0, hat: null }; if (!/circlet|crown|kerchief|bandana|bonnet|straw|_hat_|cap_town/.test(gear0.head.art)) gear.covered = 1; } if (art.includes('chest')) { Lk = { ...Lk, workwear: null, apron: null, outfit: 'shirt' }; if (Lk.creation) Lk.creation = { ...Lk.creation, coat: 0, mantle: 0, belt: 0, badge: 0 }; } if (art.includes('back')) Lk = { ...Lk, cloak: null }; } }
  // Apply proportion changes at build time, leaving saved looks and character height alone.
  const ordinary=!Lk.kind && ['human','varr','grael','sallow'].includes(Lk.people);
  const style=ordinary && !gear.chest && Lk.outfit!=='rags';
  const L = ordinary ? {...Lk, head:Lk.head*(Lk.people==='grael'?.98:.93),
    jaw:Lk.people==='grael'?.075:Lk.people==='human'?Lk.jaw*.77:Lk.jaw,
    eye:Lk.eye*.88, lid:Math.max(Lk.lid||0,Lk.people==='sallow'?.44:.29), cheek:Lk.cheek*.48} : Lk.kind === 'ghost' ? { ...Lk, skin: 0xdce8f0 } : Lk, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const k = L.kind, ghost = k === 'ghost', mo = ghost ? { transparent: true, alpha: .62, tint: 0xa8dcff, lit: .7, rim: 1 } : k === 'wraith' ? { lit: .25, rim: 1.2 } : {};
  const FK = (ordinary && !k || ghost) && folkReady() ? folkFor(ghost ? { ...Lk0, kind: null, people: ['varr', 'grael', 'sallow'].includes(Lk0.people) ? Lk0.people : 'human', skin: 0xdce8f0, own: { ...Lk0.own, skin: 1 } } : Lk0, gear0) : null; if (FK && ghost) FK.draw = { ...FK.draw, glow: .7 };      // Build 16.48: a grown person with a face of their own (folk.js)
  const mat = charMat(FK ? { ...mo, paint: paintOf(FK), band: .10, soft: .03, rim: ghost ? 1 : 0 } : mo), bones = k === 'skeleton', FB = foeFor(Lk);      // Build 16.37: skeletons, the risen, wraiths and machines have bodies of their own (foeart.js)
  const g = FB ? FB.girth : L.girth, hs = L.head, fem = L.female, B = {};
  const bone = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };
  B.pelvis = bone(body, 0, .64, 0); B.spine = bone(B.pelvis, 0, .1, 0); B.head = bone(B.spine, 0, .44, 0);
  const shx = (fem ? .185 : .2) * g + .025, hx = .09 * g;
  B.armL = bone(B.spine, shx, .36, 0); B.foreL = bone(B.armL, 0, -.25, 0); B.handL = bone(B.foreL, 0, -.23, 0);
  B.armR = bone(B.spine, -shx, .36, 0); B.foreR = bone(B.armR, 0, -.25, 0); B.handR = bone(B.foreR, 0, -.23, 0);
  B.legL = bone(B.pelvis, hx, 0, 0); B.shinL = bone(B.legL, 0, -.3, 0); B.footL = bone(B.shinL, 0, -.27, 0);
  B.legR = bone(B.pelvis, -hx, 0, 0); B.shinR = bone(B.legR, 0, -.3, 0); B.footR = bone(B.shinR, 0, -.27, 0);
  const NT = FK ? null : ordinary && !k ? templateFor(Lk, gear) : ghost ? templateFor({ ...Lk, kind: null }, gear) : null;      // Build 16.2: the art chat's model for this people, once loaded (charmodels.js)
  const parts = [], put = (b, gb, cw) => { if (gb.count) parts.push([b, gb, cw]); };      // gathered, and made into one skinned mesh at the end
  const ch = gear.chest, heavy = ch?.cls === 'heavy', light = ch?.cls === 'light';
  let outfit = L.outfit; if (ch?.cls === 'robe') outfit = 'robe'; if (heavy || light) outfit = outfit === 'robe' || outfit === 'dress' ? 'tunic' : outfit;
  const skin = L.skin, top = ch && !light ? ch.col : L.top, topD = shade(top, .78), legC = gear.legs?.col ?? L.legs, bootC = gear.feet?.col ?? L.boots, metal = heavy ? ch.col : 0xb9c2ca;
  const limbR = bones ? .42 : (L.people === 'grael' ? 1.25 : L.kind === 'wraith' ? .7 : 1) * (.9 + g * .12);

  // pelvis, skirt, belt
  { const gb = new GB();
    if (bones) { gb.sph(.1, 8, 6, { p: [0, .03, 0], s: [1.3, .6, .8], col: 0xe9e2cc }); }
    else { gb.sph(.165 * g, 10, 7, { p: [0, .04, 0], s: [fem ? 1.1 : 1.02, .72, .82], col: outfit === 'shirt' || heavy ? legC : topD });
      if (outfit === 'tunic') gb.cyl(.165 * g, .25 * g, .24, 10, { p: [0, -.04, 0], s: [1.08, 1, .86], col: [topD, top], open: true });
      if (outfit === 'robe' || outfit === 'dress') gb.cyl(.16 * g, (outfit === 'dress' ? .34 : .29) * g, .66, 12, { p: [0, -.25, 0], s: [1.06, 1, .9], col: [shade(top, .7), top], open: true });
      if (heavy) { gb.cyl(.17 * g, .24 * g, .2, 8, { p: [0, -.03, 0], s: [1.1, 1, .88], col: [shade(metal, .7), metal], open: true }); }
      if (L.apron) gb.box(.24 * g, .34, .02, { p: [0, -.06, .15 * g], col: [shade(L.apron, .85), L.apron] });
      gb.cyl(.172 * g, .172 * g, .055, 10, { p: [0, .09, 0], s: [1.09, 1, .86], col: L.belt }); gb.box(.05, .05, .02, { p: [0, .09, .15 * g], col: 0xd9a441 }); }
    put(B.pelvis, gb, bones ? null : (x, y, z) => y < -.03 ? Math.min(1, (-y - .03) / .45) : 0); }      // a skirt, a tunic's hem, an apron: looser the lower it hangs
  // torso
  { const gb = new GB(), cw = fem ? .94 : 1;
    if (bones) { gb.cyl(.02, .02, .42, 5, { p: [0, .2, -.02], col: 0xe9e2cc }); for (let i = 0; i < 3; i++) gb.torus(.11 - i * .012, .016, 4, 10, { p: [0, .32 - i * .09, 0], r: [Math.PI / 2, 0, 0], s: [1.15, .8, 1], col: 0xe9e2cc }); gb.box(.34, .04, .05, { p: [0, .38, 0], col: 0xe9e2cc }); }
    else { gb.lathe([[0, -.03], [.15 * g, 0], [.165 * g, .1], [.19 * g * cw, .25], [.175 * g * cw, .35], [.075, .42], [0, .44]], 12, { s: [1.13, 1, .8], col: heavy ? [shade(metal, .72), metal] : [topD, top] });
      gb.cyl(.052, .058, .07, 8, { p: [0, .44, 0], col: shade(skin, .9) });
      if (!heavy && outfit !== 'rags') gb.torus(.075, .02, 5, 10, { p: [0, .415, .005], r: [Math.PI / 2, 0, 0], s: [1.15, 1, 1], col: L.trimC });
      if (light) { gb.lathe([[.155 * g, .0], [.175 * g, .1], [.2 * g, .25], [.18 * g, .36]], 10, { s: [1.14, 1, .82], col: [shade(ch.col, .7), ch.col] }); gb.box(.05, .34, .02, { p: [0, .18, .15 * g], col: shade(ch.col, .6) }); }
      if (heavy) { for (const s of [-1, 1]) gb.sph(.1, 8, 6, { p: [s * shx, .37, 0], s: [1.05, .75, 1], col: [shade(metal, .8), metal] }); gb.box(.09, .2, .03, { p: [0, .22, .155 * g], col: shade(metal, 1.12) }); }
      if (L.cloak) gb.add(new THREE.CylinderGeometry(.16, .3, .85, 8, 1, true, Math.PI * .5, Math.PI), { p: [0, -.02, -.03], s: [1.2, 1, .8], col: [shade(L.cloak, .7), L.cloak] });
      if(style) tailoring(gb,L,g,top,shx);
      if (L.people === 'grael') gb.ico(.05 + (L.ember ? .012 : 0), 0, { p: [0, .26, (style?.205:.15) * g], s: [1, 1.3, .5], col: L.ember || 0xffa030, glow: 1 });
      if (k === 'sack') for (let i = 0; i < 6; i++) gb.cone(.02, .14, 4, { p: [Math.cos(i * 1.05) * .09, .46, Math.sin(i * 1.05) * .07], r: [(i % 2 - .5) * .9, 0, (i % 3 - 1) * .8], col: 0xe0c060 }); }
    put(B.spine, gb, L.cloak ? (x, y, z) => z < -.07 && y < .32 ? Math.min(1, (.36 - y) / .7) : 0 : null); }
  // arms
  for (const s of [1, -1]) { const sd = s > 0 ? 'L' : 'R', sleeve = heavy ? metal : top, bare = outfit === 'rags' || L.sleeveless;
    { const gb = new GB(); if (!bones) gb.sph(.062 * limbR, 7, 5, { col: sleeve }); gb.cyl(.056 * limbR, .047 * limbR, .25, 7, { p: [0, -.125, 0], col: bones ? 0xe9e2cc : bare ? skin : [shade(sleeve, .85), sleeve] }); put(B['arm' + sd], gb); }
    { const gb = new GB(); const fc = bones ? 0xe9e2cc : gear.hands ? gear.hands.col : heavy ? shade(metal, .9) : light ? shade(ch.col, .8) : L.longSleeve || outfit === 'robe' ? sleeve : skin;
      gb.sph(.048 * limbR, 7, 5, { col: fc }); gb.cyl(.047 * limbR, outfit === 'robe' && !bones ? .065 : .04 * limbR, .23, 7, { p: [0, -.115, 0], col: fc }); if(style&&!gear.hands){
        const stone=L.people==='grael', rad=stone?.086:L.people==='sallow'?.072:.058;
        gb.cyl(rad*.92,rad,.112,stone?6:8,{p:[0,-.164,0],col:stone?[shade(skin,.5),skin]:[shade(top,.52),top]});
        gb.cyl(rad*1.04,rad*1.04,.024,stone?6:8,{p:[0,-.197,0],col:stone?(L.ember||0xffa030):L.trimC});
      }
      put(B['fore' + sd], gb); }
    { const gb = new GB(); gb.sph(.056, 7, 6, { p: [0, -.03, 0], s: [.9, 1.15, .8], col: bones ? 0xe9e2cc : gear.hands ? shade(gear.hands.col, .8) : k === 'wraith' ? 0x1a2028 : skin });
      if (k === 'sack') for (let i = 0; i < 4; i++) gb.cone(.015, .12, 4, { p: [(i - 1.5) * .025, -.1, 0], r: [Math.PI + (i - 1.5) * .2, 0, 0], col: 0xe0c060 }); put(B['hand' + sd], gb); }
  }
  // legs
  const hideLegs = k === 'wraith';
  if (!hideLegs) for (const s of [1, -1]) { const sd = s > 0 ? 'L' : 'R', lc = bones ? 0xe9e2cc : heavy ? shade(metal, .85) : legC;
    { const gb = new GB(); gb.cyl(.078 * limbR, .062 * limbR, .3, 7, { p: [0, -.15, 0], col: lc }); put(B['leg' + sd], gb); }
    { const gb = new GB(); gb.sph(.062 * limbR, 7, 5, { col: lc }); gb.cyl(.06 * limbR, .05 * limbR, .27, 7, { p: [0, -.135, 0], col: bones ? lc : outfit === 'dress' || outfit === 'robe' ? skin : [bootC, lc] }); if(ordinary&&!gear.feet&&outfit!=='robe'&&outfit!=='dress'){
        gb.cyl(.073*limbR,.061*limbR,.176,8,{p:[0,-.181,0],col:[shade(bootC,.67),bootC]});
        gb.cyl(.078*limbR,.081*limbR,.038,8,{p:[0,-.108,0],col:shade(bootC,1.46)});
      }
      put(B['shin' + sd], gb); }
    { const gb = new GB(); if (bones) gb.box(.06, .03, .16, { p: [0, -.05, .04], col: lc }); else if (L.people === 'varr') { gb.sph(.06, 7, 5, { p: [0, -.035, .03], s: [1, .75, 1.5], col: 0x2a2018 }); }
      else { gb.sph(.062, 8, 6, { p: [0, -.03, .045], s: [1.12, .78, 1.91], col: [shade(bootC, .75), bootC] }); gb.cyl(.058, .054, .07, 7, { p: [0, .01, 0], col: bootC }); } put(B['foot' + sd], gb); }
  }
  // head
  const hd = headShape(L), ry = .215 * hs, rx = .2 * hs, rz = .195 * hs, cy = ry * .93, helm = gear.head, hat = helm ? null : L.hat;
  { const gb = new GB(), sc = k === 'wraith' ? 0x0c0e14 : bones ? 0xefe8d4 : k === 'sack' ? 0xc9b27a : skin;
    if (L.people === 'grael') gb.add(new THREE.IcosahedronGeometry(1, 1), { def: hd, flat: 1, col: [shade(sc, .8), sc] }); else gb.add(new THREE.SphereGeometry(1, 16, 12), { def: hd, col: sc });
    if (!bones && k !== 'wraith' && k !== 'sack') {
      if (L.people === 'varr') { gb.sph(.085 * hs, 8, 6, { p: [0, cy - .075 * hs, rz * .86], s: [1, .8, 1.25], col: mix(sc, 0xfff0d8, .35) }); gb.sph(.03 * hs, 6, 5, { p: [0, cy - .055 * hs, rz * .86 + .1 * hs], s: [1.2, .8, .8], col: 0x2a1c14 });
        for (const s of [-1, 1]) { gb.cone(.05 * hs, .15 * hs, 5, { p: [s * rx * .88, cy + ry * .5, -.01], r: [0, 0, -s * 1.0], s: [1, 1, .5], col: sc });
          if (L.horns === 'stag') {
            gb.cyl(.009,.023,.185,5,{p:[s*rx*1.025,cy+ry*1.62,-.022],r:[0,0,-s*.92],col:[0xb49b71,0xffecd0]});
            gb.cyl(.017, .03, .29, 5, { p: [s * rx * .5, cy + ry * 1.25, -.02], r: [0, 0, -s * .35], col: 0xe8dcc0 }); gb.cyl(.008, .014, .13, 4, { p: [s * rx * .86, cy + ry * 1.5, -.02], r: [0, 0, -s * 1.1], col: 0xe8dcc0 }); gb.cyl(.008, .014, .1, 4, { p: [s * rx * .5, cy + ry * 1.75, .01], r: [.5, 0, s * .3], col: 0xe8dcc0 }); }
          else if (L.horns === 'ram') gb.add(new THREE.TorusGeometry(.102 * hs, .039, 5, 9, Math.PI * 1.25), { p: [s * rx * .95, cy + ry * .28, -.03], r: [0, s * Math.PI / 2, 0], col: [0xb8a888, 0xe8dcc0] });
          else if (L.horns === 'bull') { gb.cyl(.03, .04, .2 * hs, 6, { p: [s * rx * 1.15, cy + ry * .72, -.02], r: [0, 0, -s * 1.35], col: [0x8a7a60, 0xd8ccb0] }); gb.cone(.03, .2 * hs, 6, { p: [s * rx * 1.62, cy + ry * 1.18, -.02], r: [0, 0, -s * .25], col: [0xd8ccb0, 0xf4ecd8] }); }
          else if (L.horns === 'crown') for (let i = 0; i < 3; i++) gb.cone(.022, (.12 + i * .05) * hs, 5, { p: [s * rx * (.25 + i * .28), cy + ry * (1.12 - i * .12), -.03 - i * .02], r: [-.35, 0, -s * (.1 + i * .3)], col: [0xb8a888, 0xe8dcc0] });
          else if (L.horns === 'broken') { if (s < 0) gb.cone(.03, .2 * hs, 5, { p: [s * rx * .5, cy + ry * 1.15, -.04], r: [-.5, 0, -s * .3], col: [0xb8a888, 0xe8dcc0] }); else gb.cyl(.028, .032, .07 * hs, 5, { p: [s * rx * .5, cy + ry * 1.02, -.03], r: [-.5, 0, -s * .3], col: [0xb8a888, 0x6a5a40] }); }
          else gb.cone(.03, .2 * hs, 5, { p: [s * rx * .5, cy + ry * 1.15, -.04], r: [-.5, 0, -s * .3], col: [0xb8a888, 0xe8dcc0] }); } }
      else { if (L.people !== 'grael') { gb.sph(.03 * L.nose * hs, 7, 5, { p: [0, cy - .045 * hs, rz * .95], s: [.85, .9, 1.2 + L.nose * .25], col: shade(sc, .93) });
          for (const s of [-1, 1]) gb.sph(.045 * L.ears * hs, 7, 5, { p: [s * rx * .97, cy - .02, -.005], s: [.38, 1, .75], col: shade(sc, .92) }); }
        else { const cc = L.ember || shade(sc, .75), gl = L.ember ? 1 : 0, sh = (x, y, z, sx, sy, sz, rr) => gb.ico(.06, 0, { p: [x, y, z], s: [sx, sy, sz], r: rr || [0, 0, 0], col: cc, flat: 1, glow: gl }), cr = L.crest || 0;
          if (cr === 1) for (let i = 0; i < 5; i++) sh(0, cy + ry * (1.0 - Math.abs(i - 1.5) * .12), rz * (.55 - i * .32), .5, 2.1 - Math.abs(i - 1.5) * .5, .7, [-.2 - i * .22, 0, 0]);
          else if (cr === 2) for (const s of [-1, 1]) { sh(s * rx * .9, cy + ry * .75, -.02, .8, 2.4, .8, [0, 0, -s * .7]); sh(s * rx * .55, cy + ry * 1.0, -.02, .6, 1.3, .6, [0, 0, -s * .3]); }
          else if (cr === 3) { gb.box(rx * 1.7, .07 * hs, rz * 1.7, { p: [0, cy + ry * .98, -.01], col: [shade(sc, .6), shade(sc, .85)] }); gb.box(rx * 1.5, .035 * hs, .05, { p: [0, cy + ry * .34, rz * .96], col: cc, glow: gl }); }
          else if (cr === 4) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sh(Math.sin(a) * rx * .8, cy + ry * .86, Math.cos(a) * rz * .8 - .01, .5, 1.5 + (i % 2) * .7, .5, [Math.cos(a) * .35, 0, -Math.sin(a) * .35]); }
          else if (cr === 5) for (let i = 0; i < 4; i++) sh((i - 1.5) * .075, cy + ry * (.75 - Math.abs(i - 1.5) * .1), -rz * .85, .9, 2.6 - Math.abs(i - 1.5) * .6, .5, [-.75, 0, (i - 1.5) * -.22]);
          else for (let i = 0; i < 3; i++) sh((i - 1) * .07, cy + ry * .95, -.02, .7, 1.4 - Math.abs(i - 1) * .4, .7); }
        if (L.people === 'sallow' && L.marks) { const mc = L.marks === 2 ? 0x7affc8 : 0x4a4038;
          if (L.marks === 1) for (let i = 0; i < 4; i++) gb.box(.05 * hs, .012, .012, { p: [rx * (.38 + i * .13), cy - ry * (.05 + i * .13), rz * (.93 - i * .09)], r: [0, .5, .3], col: mc });
          else if (L.marks === 2) { gb.ico(.03 * hs, 0, { p: [0, cy + ry * .52, rz * .93], s: [1, 1.5, .4], col: mc, glow: 1 }); for (const s of [-1, 1]) gb.ico(.014 * hs, 0, { p: [s * .05 * hs, cy + ry * .42, rz * .95], s: [1, 1, .4], col: mc, glow: 1 }); }
          else if (L.marks === 3) gb.torus(rx * .78, .028, 5, 12, { p: [0, cy - ry * .98, 0], r: [Math.PI / 2, 0, 0], col: [0x3a3a40, 0x6a6a72] }); } }
      // hair
      const hc = L.hair, hD = shade(hc, .72), st = helm ? 0 : L.hairStyle, cap = (tilt = -.42, sx = 1.08, cut = .56) => gb.add(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI * cut), { p: [0, cy + .004, -.012], r: [tilt, 0, 0], s: [rx * sx, ry * 1.07, rz * 1.1], col: [hD, hc] });
      if (st && L.people !== 'grael') {
        if (st === 8) { gb.add(new THREE.TorusGeometry(1, .22, 5, 12, Math.PI * 1.3), { p: [0, cy - .01, -.01], r: [Math.PI / 2 - .25, 0, Math.PI * .85], s: [rx * .96, rz * .98, ry * 1.6], col: hc }); }
        else { cap(st === 3 || st === 6 ? -.5 : -.42, st === 9 ? 1.2 : 1.08, st === 2 ? .6 : .56);
          if (!hat && (st === 1 || st === 2 || st === 7 || st === 10)) for (let i = 0; i < (st === 7 ? 7 : 4); i++) { const a = (i - (st === 7 ? 3 : 1.5)) * (st === 7 ? .42 : .42); gb.cone(.05 * hs, (st === 7 ? .2 : .13) * hs, 4, { p: [Math.sin(a) * rx * .82, cy + ry * (st === 7 ? .86 : .5), Math.cos(a) * rz * (st === 7 ? .5 : .86)], r: st === 7 ? [.5 - Math.abs(a) * .2, 0, -a * .8] : [Math.PI - .5, 0, a * .5], s: [1.2, 1, .7], col: hc }); }
          if (st === 3 || st === 6) gb.add(new THREE.CylinderGeometry(rx * 1.04, rx * 1.16, .3 * hs, 10, 1, true, Math.PI * .5, Math.PI), { p: [0, cy - .12 * hs, -.01], s: [1, 1, .95], col: [hD, hc] });
          if (st === 4) { gb.sph(.05 * hs, 6, 5, { p: [0, cy + ry * .35, -rz * 1.05], col: hD }); gb.cone(.055 * hs, .32 * hs, 6, { p: [0, cy + ry * .1, -rz * 1.2], r: [Math.PI - .35, 0, 0], col: [hD, hc] }); }
          if (!hat && (st === 5 || st === 10)) gb.sph(.085 * hs, 8, 6, { p: [0, cy + ry * (st === 10 ? 1.08 : .8), -rz * (st === 10 ? .1 : .75)], col: hc });
          if (st === 6) for (const s of [-1, 1]) gb.cyl(.035, .022, .34 * hs, 6, { p: [s * rx * .95, cy - .22 * hs, .04], col: [hD, hc] });
          if (st === 9 && !hat) for (let i = 0; i < 7; i++) gb.sph(.075 * hs, 6, 5, { p: [Math.cos(i * .9) * rx * .9, cy + ry * (.35 + (i % 3) * .22), Math.sin(i * .9) * rz * .9 - .02], col: i % 2 ? hc : hD }); }
      }
      if (ordinary && !helm && !hat && st && st!==8 && st!==9 && L.people!=='grael'){
        const long=st===3||st===4||st===5||st===6;
        for(const side of [-1,1]){
          gb.ico(.071*hs,0,{p:[side*rx*.86,cy+ry*.19,.092*hs],s:[.61,long?2.1:1.41,.73],r:[.08,0,side*.18],col:[hD,hc]});
        }
        for(let j=0;j<3;j++){
          const a=j*.078-.078;
          gb.ico(.083*hs,0,{p:[a*hs,cy+ry*(.64-.09*j),rz*(.56+.06*j)],s:[1.22,.61,.68],r:[.08,0,.48],col:[hD,hc]});
        }
      }
      const bd = helm?.type === 'helm' ? 0 : L.beard;
      if (bd === 1 || bd === 3) for (const s of [-1, 1]) gb.sph(.03 * hs, 6, 4, { p: [s * .03 * hs, cy - .095 * hs, rz * .93], s: [1.7, .6, .8], r: [0, 0, s * .3], col: hc });
      if (bd === 2 || bd === 3) {
        // A fitted jawline leaves the animated mouth clear.
        for(const sign of [-1,1]){
          gb.ico(.081*hs,0,{p:[sign*.129*hs,cy-.101*hs,.094*hs],s:[.59,1.4,.87],r:[-.46,0,-sign*.4],col:[hD,hc]});
          gb.ico(.085*hs,1,{p:[sign*.078*hs,cy-.165*hs,.104*hs],s:[.87,.81,.79],r:[0,0,sign*.46],col:[hD,hc]});
        }
        gb.ico(.087*hs,1,{p:[0,cy-.188*hs,.111*hs],s:[1.06,bd===3?.97:.62,.79],col:[hD,hc]});
      }
      if (bd === 4) gb.cone(.04 * hs, .1 * hs, 5, { p: [0, cy - ry * 1.0, rz * .55], r: [Math.PI, 0, 0], col: hc });
      if (bd === 5) for (const s of [-1, 1]) gb.sph(.05 * hs, 6, 5, { p: [s * rx * .86, cy - ry * .45, rz * .3], s: [.5, 1.2, 1], col: hc });
    }
    // hats and helms
    const hcol = helm?.col ?? L.hatCol ?? 0x7a5a36, ht = helm ? helm.type : hat;
    if (ht === 'helm') { gb.add(new THREE.SphereGeometry(1, 12, 7, 0, TAU, 0, Math.PI * .56), { p: [0, cy + .01, 0], s: [rx * 1.1, ry * 1.12, rz * 1.12], col: [shade(hcol, .75), hcol] }); gb.box(.035, .16 * hs, .03, { p: [0, cy - .02, rz * 1.08], col: shade(hcol, 1.1) }); gb.torus(1, .07, 4, 12, { p: [0, cy - ry * .12, 0], r: [Math.PI / 2, 0, 0], s: [rx * 1.1, rz * 1.12, .3], col: shade(hcol, .8) }); }
    else if (ht === 'kettle' || ht === 'cap') { gb.add(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI * .46), { p: [0, cy + .02, 0], s: [rx * 1.08, ry * 1.08, rz * 1.1], col: [shade(hcol, .78), hcol] }); if (ht === 'kettle') gb.cyl(rx * 1.5, rx * 1.6, .025, 12, { p: [0, cy + ry * .22, 0], col: shade(hcol, .85) }); else gb.box(rx * 1.3, .02, .1, { p: [0, cy + ry * .22, rz * 1.05], col: shade(hcol, .8) }); }
    else if (ht === 'hood') { gb.add(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI * .78), { p: [0, cy + .01, -.025], r: [-.5, 0, 0], s: [rx * 1.16, ry * 1.16, rz * 1.2], col: [shade(hcol, .7), hcol] }); gb.cone(.08 * hs, .16 * hs, 6, { p: [0, cy + ry * .75, -rz * 1.15], r: [-1.9, 0, 0], col: hcol }); }
    else if (ht === 'straw') { gb.cyl(rx * 1.9, rx * 2.0, .02, 14, { p: [0, cy + ry * .5, 0], r: [-.08, 0, 0], col: 0xe4c56a }); gb.cyl(rx * .8, rx * 1.0, .13 * hs, 10, { p: [0, cy + ry * .78, 0], col: [0xd0ae52, 0xe4c56a] }); gb.cyl(rx * 1.01, rx * 1.01, .03, 10, { p: [0, cy + ry * .58, 0], col: hcol }); }
    else if (ht === 'wizard') { gb.cyl(rx * 1.7, rx * 1.8, .02, 12, { p: [0, cy + ry * .5, 0], col: shade(hcol, .8) }); gb.cone(rx * 1.02, .46 * hs, 10, { p: [0, cy + ry * .5 + .23 * hs, -.02], r: [-.18, 0, 0], col: [shade(hcol, .75), hcol] }); gb.torus(rx * 1.0, .02, 4, 12, { p: [0, cy + ry * .56, 0], r: [Math.PI / 2, 0, 0], col: 0xd9a441 }); }
    else if (ht === 'scarf') { gb.add(new THREE.SphereGeometry(1, 12, 7, 0, TAU, 0, Math.PI * .6), { p: [0, cy + .008, -.014], r: [-.46, 0, 0], s: [rx * 1.1, ry * 1.09, rz * 1.13], col: [shade(hcol, .8), hcol] }); gb.cone(.05, .14, 5, { p: [0, cy - ry * .2, -rz * 1.12], r: [Math.PI - .3, 0, 0], col: hcol }); }
    else if (ht === 'crown') gb.cyl(rx * .85, rx * .8, .07, 10, { p: [0, cy + ry * .78, 0], col: 0xe8b830, open: true });
    if(ordinary&&!helm)for(const sign of [-1,1]){
      if(L.people==='varr'){
        gb.ico(.078,0,{p:[sign*rx*.83,cy-.057,.065],s:[.79,1.37,.72],r:[-.22,0,sign*.53],col:[shade(sc,.68),mix(sc,0xffdda6,.48)]});
      }else if(L.people==='grael'){
        gb.ico(.09,0,{p:[sign*rx*.86,cy-.04,.034],s:[.82,1.37,1.13],r:[.31,0,-sign*.24],flat:1,col:[shade(sc,.5),sc]});
      }
    }
    put(B.head, gb, bones || k === 'sack' ? null : (x, y, z) => { const r = Math.hypot(x / rx, (y - cy) / ry, z / rz); if (r < 1.02 || y > cy - .03) return 0; if (z > rz * .5) return y < cy - ry * .65 ? Math.min(.45, (cy - ry * .65 - y) / .25) : 0; return Math.min(1, (cy - .03 - y) / .32); }); }      // hair that hangs, a hood's tail, a long beard
  // the face: a patch on the front of the head with the painted expressions
  let face = null;
  if (L.people !== 'faceless' && !NT && !FB && !FK) { const fg = new THREE.BufferGeometry(), nx = 10, nyy = 8, pos = [], uv = [], idx = [], v = new THREE.Vector3();
    for (let j = 0; j <= nyy; j++) for (let i = 0; i <= nx; i++) { const yaw = -1.0 + 2.0 * i / nx, pit = -.95 + 1.55 * j / nyy; v.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); hd(v); v.y -= cy; v.multiplyScalar(1.014); v.y += cy; pos.push(v.x, v.y, v.z + .001); uv.push(i / nx, j / nyy); }
    for (let j = 0; j < nyy; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
    fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
    const fm = faceMat(faceTex(faceSpec(L)), mo); fm.uniforms.uUvT.value.set(0, .5, .25, .5); face = new THREE.Mesh(fg, fm); B.head.add(face); }
  let NB = null; if (NT) { parts.length = 0; NB = bodyFrom(NT, L, B, { skin: L.skin, top: ch && !light ? ch.col : heavy ? metal : L.top, legs: legC, armour: ch ? ch.col : null, hair: L.hair, hat: gear.helm?.col ?? gear.head?.col ?? L.hatCol ?? null }); }
  if (FK) { parts.length = 0; NB = folkBody(FK, B); }
  if (FB) { parts.length = 0; NB = foeBody(FB, B); } if (L.heads > 1 && NB) { body.updateWorldMatrix(true, true); moreHeads(NB, B, L.heads); }
  if(L.workwear && !ch){
    const coat=new GB(), clerk=L.workwear==='clerk';
    const width=Math.abs(B.armL.position.x), height=B.armL.position.y;
    coat.push(0,0,0,0,[width,height,width]);
    coat.lathe([[.97,-.08],[1.015,-.04],[.90,.34],[.99,.86],[.69,.98]],20,
      {s:[1,1,.81],col:[topD,top]});
    coat.cyl(.91,.93,.09,20,{p:[0,.27,0],s:[1,1,.84],col:L.belt});
    if(clerk){
      for(const side of [-1,1])for(let i=0;i<3;i++)
        coat.sph(.042,8,5,{p:[side*.27,.44+.17*i,.75],col:L.trim});
      coat.box(.39,.28,.11,{p:[-.48,.25,.72],r:[0,-.25,0],col:0x69452d});
      coat.box(.32,.045,.11,{p:[-.48,.40,.72],r:[0,-.25,0],col:0xead4a5});
    }else{
      coat.box(1.16,.74,.075,{p:[0,.42,.78],col:[0x796447,0xb49b71]});
      coat.box(.55,.20,.07,{p:[.13,.35,.85],col:0x756042});
      for(const side of [-1,1])coat.box(.11,.32,.06,{p:[side*.42,.87,.68],r:[0,0,-side*.13],col:0x9b835e});
    }
    coat.pop(); B.spine.add(coat.mesh(mat));
  }
  // gear in the hands
  const mounts = {};
  B.wR = bone(B.handR, 0, -.035, .01); B.wR.rotation.x = Math.PI * .46; B.wL = bone(B.handL, 0, -.035, .01); B.wL.rotation.x = Math.PI * .46; B.sh = bone(B.foreL, .065, -.12, 0); B.sh.rotation.y = Math.PI / 2;
  if (gear.weapon) { const bow = gear.weapon.type === 'bow'; mounts.weapon = weaponMesh(gear.weapon, mat); if (!bow) bulk(mounts.weapon, gear.weapon.type, gear.weapon.twoH); (bow ? B.wL : B.wR).add(mounts.weapon); if (bow) mounts.weapon.rotation.x = -Math.PI * .46; }
  if (gear.shield) { mounts.shield = shieldMesh(gear.shield, mat); B.sh.add(mounts.shield); }
  if (gear.offhand) { mounts.off = weaponMesh(gear.offhand, mat); bulk(mounts.off, gear.offhand.type, gear.offhand.twoH); B.wL.add(mounts.off); if (gear.offhand.type === 'lantern' || gear.offhand.type === 'torch') mounts.off.rotation.x = -Math.PI * .46; }
  if (NB) { root.updateMatrixWorld(true); const objs = NB.names.map(n => NB.bOf(n)), nv = NB.P.length / 3, sg = new THREE.BufferGeometry(), SIa = NB.SI || new Uint16Array(nv * 4), SW = NB.SW || new Float32Array(nv * 4);
    if (NB.SI) { sg.setAttribute('aPt', new THREE.BufferAttribute(NB.UV, 2)); } else for (let i = 0; i < nv; i++) { SIa[i * 4] = NB.bones[i]; SW[i * 4] = 1; SW[i * 4 + 1] = NB.CW?.[i] || 0; }
    const thin = NB.N instanceof Int8Array; sg.setAttribute('position', new THREE.BufferAttribute(NB.P, 3)); sg.setAttribute('normal', new THREE.BufferAttribute(NB.N, 3, thin)); sg.setAttribute('color', new THREE.BufferAttribute(NB.C, 3, thin)); sg.setAttribute('skinIndex', new THREE.BufferAttribute(SIa, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, SW instanceof Uint8Array)); if (NB.index) sg.setIndex(new THREE.BufferAttribute(NB.index, 1));
    const sk = new THREE.SkinnedMesh(sg, mat); root.add(sk); sk.bind(new THREE.Skeleton(objs), new THREE.Matrix4()); sk.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 2.6); sk.boundingBox = new THREE.Box3(new THREE.Vector3(-2, -1, -2), new THREE.Vector3(2, 2.8, 2)); root.userData.skin = sk; }
  else { root.updateMatrixWorld(true); const order = [...new Set(parts.map(q => q[0]))], P = [], N = [], C = [], SI = [], CW = [], v = new THREE.Vector3();      // one mesh for the whole body: a draw call, not fifteen
    for (const [b, gb, cw] of parts) { const mw = b.matrixWorld, bi = order.indexOf(b), n = gb.P.length / 3; for (let i = 0; i < n; i++) { CW.push(cw ? cw(gb.P[i * 3], gb.P[i * 3 + 1], gb.P[i * 3 + 2]) : 0); v.set(gb.P[i * 3], gb.P[i * 3 + 1], gb.P[i * 3 + 2]).applyMatrix4(mw); P.push(v.x, v.y, v.z); v.set(gb.N[i * 3], gb.N[i * 3 + 1], gb.N[i * 3 + 2]).transformDirection(mw); N.push(v.x, v.y, v.z); C.push(gb.C[i * 3], gb.C[i * 3 + 1], gb.C[i * 3 + 2]); SI.push(bi, 0, 0, 0); } }
    if (P.length) { const sg = new THREE.BufferGeometry(), nv = P.length / 3, SW = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) { SW[i * 4] = 1; SW[i * 4 + 1] = CW[i]; }
      sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); sg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); sg.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
      const sk = new THREE.SkinnedMesh(sg, mat); root.add(sk); sk.bind(new THREE.Skeleton(order), new THREE.Matrix4()); sk.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 2.6); sk.boundingBox = new THREE.Box3(new THREE.Vector3(-2, -1, -2), new THREE.Vector3(2, 2.8, 2)); root.userData.skin = sk; } }
  let suit = null; if (gear !== gear0 || NB?.fk) { const at = {}, wp = new THREE.Vector3(); for (const n of ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR']) at[n] = B[n].getWorldPosition(wp).toArray();
    const sk = root.userData.skin, ga = sk?.geometry.attributes; if (sk) { const J = NB ? NB.bones : Uint8Array.from({ length: ga.position.count }, (_, i) => ga.skinIndex.array[i * 4]), names = NB ? NB.fit || NB.names : sk.skeleton.bones.map(b => Object.keys(B).find(k => B[k] === b) || 'x'); suit = wearSuits(root, B, mat, sk, gear0, { key: ga.position.array, P: ga.position.array, J, names, C: ga.color.array, at, thin: bones, ix: NB?.index, folk: NB?.fk ? NB : null }); } }
  root.scale.setScalar(FK ? FK.scale : NT?.creation?.scale ?? L.h);
  const rest = {}; for (const kx in B) rest[kx] = B[kx].rotation.clone();
  const made = { kind: 'human', creation:NT?.creation, folk: NB?.folk || null, root, body, B, mat, face, L, gear: gear0, suit, rest, height: 1.72 * (FK ? FK.scale : L.h), pose: { cyc: Math.random() * 6, t: Math.random() * 10, blink: 1 + Math.random() * 3, frame: 'open', talkT: 0 }, cur: {}, mounts,
    bow: gear.weapon?.type === 'bow', robed: !NB && (outfit === 'robe' || outfit === 'dress'), floaty: k === 'wraith', nm: NT?.file || (FB ? 'foe:' + FB.set : null), foe: NB?.foe || null, Lk: Lk0, extra: NB?.extra || null, eyes: NB?.extra?.eyes || null };
  if (made.folk) { const w = gear0.weapon?.type; made.folk.grip = [!!w && w !== 'bow', !!(w === 'bow' || gear0.shield || gear0.offhand || TWOH[w] || gear0.weapon?.twoH)]; folkHands(made, ...made.folk.grip); folkTick(made, 1); }
  return made;
}
export let CANT = .62; export const setCant = v => { CANT = v; };
export function setFace(m, name) { if (m.folk) return folkFace(m, name); if(m.creation)return express(m,name); if (!m.face) { if (m.eyes && m.pose.frame !== name) { m.pose.frame = name; m.eyes.scale.y = name === 'shut' || name === 'sleep' ? .12 : name === 'happy' ? .55 : 1; } return; } if (m.pose.frame === name) return; m.pose.frame = name; const i = FACE_FRAME[name] ?? 0; m.face.material.uniforms.uUvT.value.set((i % 4) * .25, i < 4 ? .5 : 0, .25, .5); }
export function disposeModel(m) { m.root.userData.gone = true; if (m.foe && m.full && m.full !== m.root.userData.skin?.geometry) m.full.dispose(); m.root.userData.dress?.body?.dispose(); m.root.userData.dress?.bodyFar?.dispose(); m.root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); } }); m.mat.dispose(); if (m.face) m.face.material.dispose(); }

// ---------- animation ----------
const key = (u, ks) => { if (u <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (u <= ks[i][0]) { const a = ks[i - 1], b = ks[i], t = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t)); } return ks[ks.length - 1][1]; };
// each attack: bone → [ [rx keys], [ry keys], [rz keys] ] over u = 0..1
const TWOH = { spear: 1, hammer: 1, staff: 1, shovel: 1, hoe: 1, broom: 1, pick: 1 };
export const ATTACKS = {
  // wR is the wrist: how the weapon sits in the hand. At rest it stands across the fist (.46 of a half turn); a thrust
  // turns it to point along the arm, so a spear or a blade stabs instead of being waved upright; a chop tips the head down.
  slash1: { spine: [[[0, 0], [.3, -.1], [.55, .2], [1, 0]], [[0, 0], [.3, -.7], [.55, .75], [1, 0]], null], armR: [[[0, -.3], [.3, .2], [.55, -1.5], [1, -.3]], null, [[0, 0], [.3, -1.35], [.55, .5], [1, 0]]], foreR: [[[0, -.3], [.3, -1.2], [.55, -.1], [1, -.3]], null, null] },
  slash2: { spine: [[[0, 0], [.55, .15], [1, 0]], [[0, 0], [.3, .7], [.55, -.7], [1, 0]], null], armR: [[[0, -.3], [.3, -1.3], [.55, -1.35], [1, -.3]], null, [[0, 0], [.3, .75], [.55, -1.3], [1, 0]]], foreR: [[[0, -.3], [.3, -1.1], [.55, -.1], [1, -.3]], null, null] },
  chop: { spine: [[[0, 0], [.35, -.28], [.6, .42], [1, 0]], null, null], armR: [[[0, -.3], [.35, -2.95], [.6, -.75], [1, -.3]], null, [[0, 0], [.35, -.2], [1, 0]]], foreR: [[[0, -.3], [.35, -.7], [.6, -.05], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.35, Math.PI * .38], [.6, Math.PI * .66], [1, Math.PI * .46]], null, null] },
  thrust: { spine: [[[0, 0], [.35, -.1], [.6, .3], [1, 0]], [[0, 0], [.35, -.5], [.6, .35], [1, 0]], null], armR: [[[0, -.3], [.35, .45], [.6, -1.55], [1, -.3]], null, [[0, 0], [.35, -.3], [.6, .1], [1, 0]]], foreR: [[[0, -.3], [.35, -1.7], [.6, -.02], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.3, Math.PI * .7], [.55, Math.PI * .98], [.8, Math.PI * .98], [1, Math.PI * .46]], null, null] },
  punchL: { spine: [null, [[0, 0], [.35, .4], [.6, -.45], [1, 0]], null], armL: [[[0, -.3], [.35, .3], [.6, -1.55], [1, -.3]], null, null], foreL: [[[0, -.9], [.35, -1.8], [.6, -.05], [1, -.9]], null, null] },
  cast: { spine: [null, [[0, 0], [.4, .35], [.65, -.3], [1, 0]], null], armL: [[[0, -.3], [.4, .2], [.65, -1.6], [1, -.3]], null, [[0, 0], [.4, .5], [.65, 0], [1, 0]]], foreL: [[[0, -.3], [.4, -1.6], [.65, -.05], [1, -.3]], null, null] },
  castSelf: { spine: [[[0, 0], [.5, -.2], [1, 0]], null, null], armL: [[[0, -.3], [.5, -2.6], [1, -.3]], null, [[0, 0], [.5, .5], [1, 0]]], armR: [[[0, -.3], [.5, -2.6], [1, -.3]], null, [[0, 0], [.5, -.5], [1, 0]]] },
  // the release: the bow arm stays up and on the mark while the string hand comes off the cheek, then both come down
  loose: { spine: [null, [[0, -.7], [.6, -.7], [1, 0]], null], head: [null, [[0, .6], [.6, .6], [1, 0]], null], armL: [[[0, -1.57], [.6, -1.57], [1, -.3]], null, [[0, .7], [.6, .7], [1, 0]]], foreL: [[[0, -.05], [1, -.05]], null, null],
    armR: [[[0, -1.45], [.6, -1.35], [1, -.4]], null, [[0, .5], [.25, -.25], [.6, -.25], [1, 0]]], foreR: [[[0, -2.1], [.25, -1.1], [.6, -1.0], [1, -.4]], null, null] },
  // a foe's whole shot: the stance comes from the aim, this is the string hand drawing back and letting go at .6
  shoot: { armR: [[[0, -1.45], [1, -1.45]], null, [[0, .5], [.6, .5], [.7, -.25], [1, -.25]]], foreR: [[[0, -.6], [.5, -2.1], [.6, -2.1], [.7, -1.1], [1, -1.0]], null, null] },
  pickup: { spine: [[[0, 0], [.5, .9], [1, 0]], null, null], armR: [[[0, -.3], [.5, -1.3], [1, -.3]], null, null] },
  upper: { spine: [[[0, 0], [.3, .35], [.6, -.35], [1, 0]], [[0, 0], [.3, -.4], [.6, .3], [1, 0]], null], armR: [[[0, -.3], [.3, .6], [.6, -2.8], [1, -.3]], null, [[0, 0], [.3, -.3], [.6, .1], [1, 0]]], foreR: [[[0, -.3], [.3, -.4], [.6, -.9], [1, -.3]], null, null] },
  sweep: { spine: [[[0, 0], [.3, .35], [.6, .4], [1, 0]], [[0, 0], [.3, -1.05], [.62, 1.05], [1, 0]], null], armR: [[[0, -.3], [.3, -.7], [.62, -.95], [1, -.3]], null, [[0, 0], [.3, -1.5], [.62, .9], [1, 0]]], foreR: [[[0, -.3], [.3, -.5], [.62, -.05], [1, -.3]], null, null] },
  slam: { spine: [[[0, 0], [.4, -.45], [.62, .75], [1, 0]], null, null], armR: [[[0, -.3], [.4, -3.05], [.62, -.55], [1, -.3]], null, [[0, 0], [.4, -.25], [1, 0]]], foreR: [[[0, -.3], [.4, -.5], [.62, -.05], [1, -.3]], null, null], armL: [[[0, -.3], [.4, -3.0], [.62, -.6], [1, -.3]], null, [[0, 0], [.4, .3], [1, 0]]], foreL: [[[0, -.3], [.4, -.5], [.62, -.05], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.4, Math.PI * .38], [.62, Math.PI * .7], [1, Math.PI * .46]], null, null] },
  roll: {},
};
// Build 16.3: a baked clip (clips.js) played on the game's clock. The art's accent frames land where the game hits:
// u 0 is the clip's first moving frame, each accent is put at its u in hk (the game's hit moments), u 1 is where it settles.
function clipPose(T, C, u, hk, wrist, upper) {
  const a = C.a[0] === 0 ? [] : C.a, h = hk && hk.length === a.length ? hk : a.map((v, i) => (i + 1) / (a.length + 1)), last = C.n - 1;
  let f = last * u; for (let i = 0, u0 = 0, f0 = 0; i <= a.length; i++) { const u1 = i < a.length ? h[i] : 1, f1 = i < a.length ? a[i] : last; if (u <= u1 || i === a.length) { f = f0 + (f1 - f0) * clamp((u - u0) / Math.max(1e-4, u1 - u0), 0, 1); break; } u0 = u1; f0 = f1; }
  const i0 = Math.min(last, Math.floor(f)), i1 = Math.min(last, i0 + 1), k = f - i0, st = BONES.length * 3 + 1 + (C.w ? 3 : 0), F = C.f, o0 = i0 * st, o1 = i1 * st, g = j => (F[o0 + j] + (F[o1 + j] - F[o0 + j]) * k) / 100;
  // two frames may write one turn of a joint in two different ways; between those, take the nearer frame whole
  const bone = j => { let far = 0; for (let q = 0; q < 3; q++) far = Math.max(far, Math.abs(F[o1 + j + q] - F[o0 + j + q])); if (far < 150) return [g(j), g(j + 1), g(j + 2)]; const o = k < .5 ? o0 : o1; return [F[o + j] / 100, F[o + j + 1] / 100, F[o + j + 2] / 100]; };
  for (let b = upper ? 1 : 0, n = upper ? 9 : BONES.length; b < n; b++) T[BONES[b]] = bone(b * 3);      // upper: the legs go on walking
  if (C.w && wrist) T.wR = bone(BONES.length * 3 + 1);
  return upper ? 0 : g(BONES.length * 3);
}
// Work in the left shoulder parent's coordinates. Reuse these vectors for crowds.
const spearFit=Array.from({length:7},()=>new THREE.Vector3());
const spearTurns=Array.from({length:4},()=>new THREE.Quaternion());
function fitSpearGrip(B){
  const shoulder=B.armL, fore=B.foreL, hand=B.handL, wrist=B.wR;
  const upper=fore.position.length(), lower=hand.position.length(), reach=upper+lower-.001;
  const [grip,axis,toward,target,direction,pole,elbow]=spearFit;
  const [turn,delta,parent,local]=spearTurns;
  wrist.updateWorldMatrix(true,false);
  shoulder.parent.worldToLocal(grip.setFromMatrixPosition(wrist.matrixWorld)).sub(shoulder.position);
  shoulder.parent.worldToLocal(axis.set(0,1,0).applyMatrix4(wrist.matrixWorld)).sub(shoulder.position).sub(grip).normalize();
  const distance=grip.length();toward.copy(grip).negate().normalize();
  const dot=axis.dot(toward),nearest=dot*distance;
  const half=Math.sqrt(Math.max(0,reach*reach-distance*distance+nearest*nearest));
  let bestTurn=Infinity,spacing=0,angle=0;
  // Try the forward grip first, then the butt when the forward grip is out of reach.
  for(let sign=1;sign>=-1;sign-=2){
    const lo=sign>0?.07:-.46,hi=sign>0?.95:-.07;
    const nearestOnGrip=clamp(nearest,lo,hi);
    const canReach=target.copy(grip).addScaledVector(axis,nearestOnGrip).length()<=reach;
    const step=canReach?clamp(clamp(sign*.60*reach,nearest-half,nearest+half),lo,hi):
      clamp(sign*Math.sqrt(Math.max(0,distance*distance-reach*reach)),lo,hi);
    const a=Math.acos(clamp(sign*dot,-1,1));
    const allowed=Math.acos(clamp((distance*distance+step*step-reach*reach)/(2*Math.max(.00001,distance*Math.abs(step))),-1,1));
    const amount=canReach?0:Math.max(0,a-allowed);
    if(amount+.00001<bestTurn){spacing=step;bestTurn=amount;angle=a}
  }
  if(bestTurn>.00001){
    turn.setFromUnitVectors(axis,toward.multiplyScalar(Math.sign(spacing)));
    delta.identity().slerp(turn,bestTurn/angle);
    wrist.parent.getWorldQuaternion(parent).invert().multiply(shoulder.parent.getWorldQuaternion(local));
    wrist.quaternion.premultiply(local.copy(parent).multiply(delta).multiply(parent.invert()));
    axis.applyQuaternion(delta);
  }
  target.copy(grip).addScaledVector(axis,spacing);direction.copy(target).normalize();
  const dist=clamp(target.length(),Math.abs(upper-lower)+.001,reach);
  const along=(upper*upper+dist*dist-lower*lower)/(2*dist);
  pole.set(1,-.45,-.35);pole.addScaledVector(direction,-pole.dot(direction)).normalize();
  elbow.copy(direction).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
  shoulder.quaternion.setFromUnitVectors(toward.copy(fore.position).normalize(),target.copy(elbow).normalize());
  const lowerDir=direction.multiplyScalar(dist).sub(elbow).applyQuaternion(local.copy(shoulder.quaternion).invert()).normalize();
  fore.quaternion.setFromUnitVectors(toward.copy(hand.position).normalize(),lowerDir);
}
const CQ = new THREE.Quaternion(), CE = new THREE.Euler();
const Z3 = [0, 0, 0], IKV1 = new THREE.Vector3(), IKV2 = new THREE.Vector3();
// st: { speed, sneak, block, air, swim, dead, sit, sleep, talk, work, act:{name,u}, hurt (0..1), aim (bow drawn 0..1), float }
// the fiddle and bow, made the first time someone plays and kept on the model. The fiddle sits on the chest with its
// neck in the left hand; the bow is held in the right and laid across the strings by the bridge. Both are placed from
// the arm angles below, so a different build of person still has the neck in the hand.
const FID = { armL: [-1.25, 0, .4], foreL: [-1.2, 0, 0], armR: [-1.1, 0, -.5], foreR: [-1.5, 0, 0] }, _fe = new THREE.Euler();
function handAt(B, s, arm, fore) {
  const sh = B['arm' + s].position, fo = B['fore' + s].position, ha = B['hand' + s].position;
  const qa = new THREE.Quaternion().setFromEuler(_fe.set(arm[0], arm[1], arm[2])), qf = new THREE.Quaternion().setFromEuler(_fe.set(fore[0], fore[1], fore[2]));
  const q = qa.clone().multiply(qf), e = fo.clone().applyQuaternion(qa).add(sh); return { h: ha.clone().applyQuaternion(q).add(e), q };
}
function fiddleKit(m) {
  const B = m.B, hd = B.head.position, H = handAt(B, 'L', FID.armL, FID.foreL).h, P0 = new THREE.Vector3(hd.x + .06, hd.y - .04, .05), d = H.clone().sub(P0).normalize();
  const up = new THREE.Vector3(-.35, 1, 0), y = up.clone().sub(d.clone().multiplyScalar(up.dot(d))).normalize(), x = new THREE.Vector3().crossVectors(y, d);
  const g = new GB(), VARN = 0x9c4a1e, DK = 0x22160f;
  g.sph(.1, 10, 6, { p: [0, 0, .09], s: [1, .32, 1.05], col: VARN }); g.sph(.08, 10, 6, { p: [0, 0, .21], s: [1, .32, 1], col: VARN });      // the two bouts
  g.box(.05, .03, .05, { p: [0, .025, 0], col: DK }); g.box(.032, .03, .15, { p: [0, 0, .33], col: VARN }); g.box(.036, .016, .25, { p: [0, .03, .31], col: DK });      // chin-rest, neck, fingerboard
  g.box(.026, .04, .06, { p: [0, .005, .44], col: VARN }); g.sph(.02, 6, 4, { p: [0, .02, .48], col: VARN });      // pegbox and scroll
  g.box(.05, .03, .006, { p: [0, .045, .14], col: 0xd8b080 }); g.box(.022, .004, .36, { p: [0, .05, .27], col: 0xeee2c4 });      // bridge and strings
  const f = g.mesh(m.mat); f.scale.setScalar(1.15); f.position.copy(P0); f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, d)); B.spine.add(f);
  const R = handAt(B, 'R', FID.armR, FID.foreR), b = P0.clone().addScaledVector(d, .14).addScaledVector(y, .05).sub(R.h).normalize();
  const gb = new GB(); gb.box(.54, .012, .012, { p: [.27, 0, 0], col: 0x3a2416 }); gb.box(.49, .004, .018, { p: [.28, -.022, 0], col: 0xf0ead8 }); gb.box(.05, .03, .022, { p: [.03, -.012, 0], col: 0x1a1a1a });
  const bw = gb.mesh(m.mat); bw.quaternion.copy(R.q.clone().invert().multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), b))); bw.position.set(0, -.05, 0); B.handR.add(bw);
  return { f, b: bw, v: true, on(v) { if (this.v === v) return; this.v = v; f.visible = bw.visible = v; for (const k of ['weapon', 'off', 'shield']) if (m.mounts?.[k]) m.mounts[k].visible = !v; } };
}
// A lantern hangs from the hand and a torch stands up in it, however the arm is bent.
const LQ = new THREE.Quaternion(), LR = new THREE.Quaternion(), LE = new THREE.Euler();
function holdLight(m, st) {
  const kind = m.gear.offhand?.type, o = m.mounts.off; if ((kind !== 'lantern' && kind !== 'torch') || st.dead || st.sleep || st.swim) return;
  o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(LQ).invert(); m.root.getWorldQuaternion(LR);
  const t = m.phase?.t ?? performance.now() / 1000, sway = Math.min(1, (st.speed || 0) / 4) * .16 * Math.sin(t * 7);
  o.quaternion.copy(LQ).multiply(LR).multiply(LR.setFromEuler(LE.set(kind === 'torch' ? .22 : sway, 0, kind === 'torch' ? -.06 : sway * .4)));
}
export function animate(m, dt, st) { unswing(m);
  const B = m.B, p = m.pose, T = {}; p.t += dt;
  const sp = st.speed || 0, run = clamp(sp / 5.2, 0, 1.25), A = sp > .15 ? .32 + run * .62 : 0, robe = m.robed ? .6 : 1;
  p.cyc += dt * (sp > .15 ? 4.4 + sp * 1.35 : 0); const c = p.cyc, s = Math.sin(c), co = Math.cos(c);
  let by = 0, bz = 0, brx = 0, brz = 0; const br = Math.sin(p.t * 1.7); if (m.body.rotation.x > Math.PI) m.body.rotation.x -= TAU;
  T.spine = [br * .015 + run * .13, s * A * .12, 0]; T.head = [-br * .01 - run * .04, -s * A * .08, 0];
  T.legL = [-s * A * .82 * robe, 0, 0]; T.legR = [s * A * .82 * robe, 0, 0]; T.shinL = [Math.max(0, co) * A * 1.25 * robe, 0, 0]; T.shinR = [Math.max(0, -co) * A * 1.25 * robe, 0, 0];
  T.footL = [0, 0, 0]; T.footR = [0, 0, 0]; T.pelvis = Z3;
  T.armL = [s * A * .7, 0, .09 + br * .01]; T.armR = [-s * A * .7, 0, -.09 - br * .01]; T.foreL = [-.14 - A * .55 - Math.max(0, -s) * A * .35, 0, 0]; T.foreR = [-.14 - A * .55 - Math.max(0, s) * A * .35, 0, 0]; T.handL = Z3; T.handR = Z3;
  T.footL = [(Math.max(0, -s) * .45 - Math.max(0, s) * .3) * A, 0, 0]; T.footR = [(Math.max(0, s) * .45 - Math.max(0, -s) * .3) * A, 0, 0];      // heel down in front, toe down behind
  posture(m,T,st,c,sp)
  by = Math.abs(s) * A * .05; brz = s * A * .03;      // the hips roll a little
  { const ry = m.root.rotation.y; let dy = ry - (p.ly ?? ry); p.ly = ry; dy -= Math.round(dy / TAU) * TAU; p.yr = (p.yr || 0) + (clamp(dy / Math.max(dt, .001), -5, 5) - (p.yr || 0)) * Math.min(1, dt * 7); brz -= p.yr * .035 * Math.min(1, sp / 4); }      // lean into a turn
  if (!A && !st.sit) { const w = Math.sin(p.t * .55 + (p.w0 ?? (p.w0 = Math.random() * 6))); brz += w * .02; T.spine[2] = -w * .028; T.head[2] = w * .018; T.spine[0] += br * .014; T.armL[0] += w * .03; T.armR[0] -= w * .03; }      // weight from foot to foot at rest
  { const still = !A && !st.sit && !st.work && !st.talk && !st.act && !st.sneak && !st.air && !st.swim && !st.ride && !st.glide && !st.block && !st.dead && !st.sleep && !st.aim, free = !m.gear.weapon && !m.gear.shield && !m.gear.offhand;      // something to do with the hands
    if (!still) { p.idP = 0; p.idT = 2 + Math.random() * 4; } else if ((p.idT = (p.idT ?? 3 + Math.random() * 6) - dt) < 0) { const r = Math.random(); p.idP = p.idP ? 0 : r < .3 ? 1 : r < .55 ? 2 : r < .8 ? 3 : 4; if (!free && p.idP !== 4) p.idP = 0; if (m.gear.weapon && p.idP === 4) p.idP = 0; p.idT = p.idP === 4 ? 1.6 : p.idP ? 5 + Math.random() * 7 : 3 + Math.random() * 7; }
    if (still && p.idP === 1) { T.armL = [.3, 0, .62]; T.foreL = [-1.25, 0, -1.0]; T.armR = [.3, 0, -.62]; T.foreR = [-1.25, 0, 1.0]; }      // hands on hips
    else if (still && p.idP === 2) { T.armL = [-.5, 0, -.18]; T.foreL = [-1.5, 0, -1.05]; T.armR = [-.42, 0, .18]; T.foreR = [-1.5, 0, 1.05]; T.spine[0] -= .04; }      // arms folded
    else if (still && p.idP === 3) { T.armL = [.5, 0, -.12]; T.foreL = [-.2, 0, -.65]; T.armR = [.5, 0, .12]; T.foreR = [-.2, 0, .65]; T.spine[0] -= .05; }      // hands behind the back
    else if (still && p.idP === 4) { T.armR = [-2.5, 0, -.35]; T.foreR = [-2.0 + Math.sin(p.t * 16) * .12, 0, 0]; T.head[0] += .12; T.head[2] -= .1; } }      // a scratch of the head
  if (st.air) p.airT = (p.airT || 0) + dt; else { if (p.airT > .18) p.land = Math.min(1, p.airT * 1.6); p.airT = 0; } p.land = Math.max(0, (p.land || 0) - dt * 4.5);
  if (m.gear.weapon && !m.bow) { T.armR[0] -= .18; T.foreR[0] -= .35; }
  if (m.gear.shield) { T.armL[0] -= .2; T.foreL[0] -= .75; T.armL[2] += .12; }
  if (m.gear.offhand) { T.armL[0] = -.55; T.foreL[0] = -.75; }
  if (st.sneak) { by -= m.folk ? .22 : .16; T.spine[0] += .48; T.head[0] -= .4; for (const k of ['legL', 'legR']) T[k][0] -= .5; for (const k of ['shinL', 'shinR']) T[k][0] += .95; T.armL[0] -= .3; T.armR[0] -= .3; T.footL[0] = T.footR[0] = -.4; }
  if (st.air) { T.legL = [-.7, 0, 0]; T.legR = [-.25, 0, 0]; T.shinL = [1.1, 0, 0]; T.shinR = [.6, 0, 0]; T.armL = [-.5, 0, .9]; T.armR = [-.5, 0, -.9]; }
  if (st.swim) { brx = 1.25; by = -.95; const k = Math.sin(p.t * 4.5), k2 = Math.cos(p.t * 4.5); T.armL = [-2.6 + k * .7, 0, .5 + k2 * .5]; T.armR = [-2.6 - k * .7, 0, -.5 - k2 * .5]; T.foreL = [-.2, 0, 0]; T.foreR = [-.2, 0, 0];
    T.legL = [k * .45, 0, 0]; T.legR = [-k * .45, 0, 0]; T.shinL = [.3 + k * .2, 0, 0]; T.shinR = [.3 - k * .2, 0, 0]; T.head = [-.9, 0, 0]; T.spine = [0, 0, 0]; }
  if (st.ride) { const g = Math.min(1, sp / 6); by = (m.folk ? (st.mountSurface ?? st.ride + .52) / m.root.scale.y - m.folk.seat : m.creation && st.mountSurface != null ? st.mountSurface / m.creation.scale - m.creation.seatBase : st.ride) + Math.abs(Math.sin(p.t * (5 + sp))) * .04 * g; T.spine = [.05 + g * .16, 0, 0]; T.head = [-g * .1, 0, 0]; T.legL = [-.95, 0, .5]; T.legR = [-.95, 0, -.5]; T.shinL = [1.25, 0, 0]; T.shinR = [1.25, 0, 0]; T.footL = [0, 0, 0]; T.footR = [0, 0, 0]; T.armL = [-.8, 0, .14]; T.armR = [-.8, 0, -.14]; T.foreL = [-.5, 0, 0]; T.foreR = [-.5, 0, 0]; }
  if (st.glide) { by = 0; T.armL = [-2.9, 0, .85]; T.armR = [-2.9, 0, -.85]; T.foreL = [-.15, 0, 0]; T.foreR = [-.15, 0, 0]; T.legL = [.25, 0, .05]; T.legR = [.45, 0, -.05]; T.shinL = [.35, 0, 0]; T.shinR = [.55, 0, 0]; T.spine = [-.08, 0, 0]; T.head = [-.15, 0, 0]; }      // hanging under Hobb's glider
  if (st.sit) { by = m.folk ? (st.seatSurface ?? .47) / m.root.scale.y - m.folk.seat : m.creation ? (st.seatSurface ?? .49) / m.creation.scale - m.creation.seatBase : by - .3; T.legL = [-1.5, 0, .08]; T.legR = [-1.5, 0, -.08]; T.shinL = [1.5, 0, 0]; T.shinR = [1.5, 0, 0]; T.armL = [-.5, 0, .1]; T.armR = [-.5, 0, -.1]; T.foreL = [-.7, 0, 0]; T.foreR = [-.7, 0, 0]; }
  if (st.work === 'hammer') { const k = Math.sin(p.t * 6); T.armR = [-1.3 + k * .7, 0, -.1]; T.foreR = [-.9 + k * .4, 0, 0]; T.spine[0] = .12 - k * .06; }
  else if (st.work === 'dig') { const k = Math.sin(p.t * 3.2); T.spine[0] = .5 + k * .25; T.armR = [-1.0 - k * .5, 0, .25]; T.armL = [-1.2 - k * .5, 0, -.25]; T.foreR = [-.5, 0, 0]; T.foreL = [-.4, 0, 0]; T.head[0] = -.2; }
  else if (st.work === 'sweep' || st.work === 'hoe') { const k = Math.sin(p.t * 3); T.spine = [.25, k * .25, 0]; T.armR = [-.9, 0, .3 + k * .2]; T.armL = [-.7, 0, -.2 + k * .2]; T.foreR = [-.6, 0, 0]; T.foreL = [-.9, 0, 0]; }
  else if (st.work === 'sing') { T.head[0] = -.35 + Math.sin(p.t * 2) * .08; T.armL = [-.4, 0, .5]; T.armR = [-.4, 0, -.5]; T.foreL = [-1.2, 0, 0]; T.foreR = [-1.2, 0, 0]; }
  else if (st.work === 'fiddle') { const k = Math.sin(p.t * 8.8); T.armL = FID.armL.slice(); T.foreL = FID.foreL.slice(); T.armR = [FID.armR[0], 0, FID.armR[2] + k * .2]; T.foreR = [FID.foreR[0] - k * .22, 0, 0]; T.head = [.15, .2, -.25]; T.spine[1] += Math.sin(p.t * 2.2) * .05; }
  else if (st.work === 'wave') { const k = Math.sin(p.t * 9); T.armR = [-2.75, 0, -.25 + k * .3]; T.foreR = [-.35, 0, 0]; T.head[2] = -.08; }
  else if (st.work === 'bow') { T.spine[0] = .8; T.head[0] = .35; T.armL = [-.15, 0, .05]; T.armR = [-.6, 0, -.1]; T.foreR = [-1.4, 0, 0]; }
  else if (st.work === 'point') { T.armR = [-1.5, .1, -.12]; T.foreR = [-.05, 0, 0]; T.spine[1] -= .15; T.head[1] = .1; }
  else if (st.work === 'shrug') { const k = Math.min(1, Math.sin(Math.min(1, p.t % 1.5 / .5) * Math.PI / 2)); T.armL = [-.15, 0, .55 * k]; T.foreL = [-1.6 * k, 0, 0]; T.armR = [-.15, 0, -.55 * k]; T.foreR = [-1.6 * k, 0, 0]; T.head[2] = .18 * k; by += .03 * k; }
  else if (st.work === 'cheer') { const k = Math.abs(Math.sin(p.t * 7)); T.armL = [-2.85, 0, .45]; T.armR = [-2.85, 0, -.45]; T.foreL = [-.2, 0, 0]; T.foreR = [-.2, 0, 0]; by += k * .1; T.head[0] = -.2; }
  else if (st.work === 'lean') { T.spine[0] = -.12; brz += .05; T.armL = [-.5, 0, -.18]; T.foreL = [-1.5, 0, -1.05]; T.armR = [-.42, 0, .18]; T.foreR = [-1.5, 0, 1.05]; T.legL = [0, 0, .06]; T.legR = [.22, 0, -.14]; T.shinR = [.2, 0, 0]; T.head[2] = .07; }
  else if (st.work === 'ground') { by -= m.folk ? m.folk.seat - .02 : .62; T.legL = [-1.45, 0, .18]; T.legR = [-1.3, 0, -.12]; T.shinL = [.25, 0, 0]; T.shinR = [.6, 0, 0]; T.armL = [.55, 0, .25]; T.armR = [.55, 0, -.25]; T.foreL = [-.15, 0, 0]; T.foreR = [-.15, 0, 0]; T.spine[0] = -.12; }
  else if (st.work === 'kneel') { const k = Math.sin(p.t * 1.6); by -= m.folk ? m.folk.seat * .54 : .34; T.legL = [-.10, 0, .09]; T.legR = [-.10, 0, -.09]; T.shinL = [1.62, 0, 0]; T.shinR = [1.62, 0, 0]; T.spine[0] = .52 + k * .05; T.head[0] = .30; T.armL = [-1.02, 0, .10]; T.foreL = [-.42, 0, 0]; T.armR = [-1.06 - k * .20, 0, -.10 + k * .12]; T.foreR = [-.36 - k * .16, 0, 0]; }      // on the knees, setting something down in front of them, again and again
  else if (st.work === 'pray') { T.spine[0] = .3; T.head[0] = .3; T.armL = [-.9, 0, -.35]; T.armR = [-.9, 0, .35]; T.foreL = [-1.5, 0, 0]; T.foreR = [-1.5, 0, 0]; }
  else if (st.work === 'carry') { T.armL = [-1.02, 0, .10]; T.armR = [-1.02, 0, -.10]; T.foreL = [-.62, 0, -.34]; T.foreR = [-.62, 0, .34]; T.spine[0] = -.07; }
  else if (st.work === 'stir' || st.work === 'write') { const k = p.t * 4; T.armR = [-1.1 + Math.sin(k) * .12, 0, -.1 + Math.cos(k) * .12]; T.foreR = [-.8, 0, 0]; T.spine[0] = .12; T.head[0] = .25; }
  if (st.work === 'fiddle') (m.fid || (m.fid = fiddleKit(m))).on(true); else if (m.fid) m.fid.on(false);
  if (st.talk) { const k = Math.sin(p.t * 2.6); T.armR = [-.45 + k * .15, 0, -.25]; T.foreR = [-1.25 + Math.sin(p.t * 3.7) * .25, 0, 0]; T.head[0] += Math.sin(p.t * 3.1) * .04; T.head[2] = Math.sin(p.t * 1.3) * .05; }
  if (st.block && (m.gear.shield || !st.hold)) { if (m.gear.shield) { T.armL = [-1.2, 0, -.25]; T.foreL = [-1.05, 0, 0]; } else { T.armR = [-1.25, 0, .55]; T.foreR = [-1.2, 0, 0]; T.armL = [-1.0, 0, -.3]; T.foreL = [-1.3, 0, 0]; } T.spine[0] += .1; by -= .04; }
  if (st.push) { T.spine = [.42, 0, 0]; T.head = [-.3, 0, 0]; T.armR = [-1.5, 0, -.18]; T.foreR = [-.35, 0, 0]; T.armL = [-1.5, 0, .18]; T.foreL = [-.35, 0, 0]; by -= .06; }      // both hands on the stone, leaning in
  // an archer stands side on: left shoulder to the mark, bow arm straight out along the line, string hand drawn back to the chin
  // Build 12.3: the bow arm is carried a little wide of the line and the bow canted, top away from the face, so the
  // over-the-shoulder camera sees the bow beside the head, not hidden behind it
  if (st.aim > 0 && m.bow) { T.spine[1] = -.7; T.head[1] = .6; T.armL = [-1.57, 0, 1.05]; T.foreL = [-.05, 0, 0]; T.armR = [-1.45, 0, .5]; T.foreR = [-.5 - st.aim * 1.6, 0, 0]; }
  { const w = m.bow && m.mounts?.weapon; if (w && w.parent === B.wL) { const k = st.aim > 0 ? Math.min(1, st.aim * 3) : 0; w.rotation.y = CANT * k; } }
  let rate = 13; if (B.wR) T.wR = [Math.PI * .46, 0, 0];
  const CL = st.act?.c && (CLIPS[st.act.c] || HEAVY_CLIPS[st.act.c] || STAFF_CLIPS[st.act.c] || REACT_CLIPS[st.act.c]);
  if (st.fight) rate = 16;      // Build 16.46: a blow is drawn by swing.js, over whatever the legs are doing
  else if (CL) { rate = 30; by += clipPose(T, CL, st.act.u, st.act.hk, B.wR && !m.bow, st.act.upper); }      // Build 16.3: the art chat's animation, on the game's timing
  else if (st.act && ATTACKS[st.act.name]) { const a = ATTACKS[st.act.name], u = st.act.u; rate = 30;
    for (const b in a) { const ks = a[b], cur = T[b] ? T[b].slice() : [0, 0, 0]; for (let i = 0; i < 3; i++) if (ks[i]) cur[i] = key(u, ks[i]); T[b] = cur; }
    if (st.act.name === 'roll' && (st.act.dir === 'left' || st.act.dir === 'right')) { const k = Math.sin(u * Math.PI), sg = st.act.dir === 'left' ? 1 : -1; by = .45 * k; brz = sg * .55 * k; for (const q of ['legL', 'legR']) T[q] = [-.9 * k, 0, 0]; for (const q of ['shinL', 'shinR']) T[q] = [1.3 * k, 0, 0]; T.armL = [0, 0, 1.1 * k]; T.armR = [0, 0, -1.1 * k]; }
    else if (st.act.name === 'roll') { const th = (st.act.dir === 'back' ? -1 : 1) * u * TAU; brx = th; by = .6 * (1 - Math.cos(th)) - .3 * Math.sin(u * Math.PI); bz = -.6 * Math.sin(th); for (const k of ['legL', 'legR']) T[k] = [-1.6, 0, 0]; for (const k of ['shinL', 'shinR']) T[k] = [1.9, 0, 0]; T.spine = [.9, 0, 0]; T.head = [.5, 0, 0]; }
  }
  if (st.giltGuard) poseGiltGuard(T, st.act);
  if (p.land > 0 && !st.swim && !st.ride && !st.glide) { const l = p.land * p.land; by -= l * .2; T.legL = [T.legL[0] - l * .55, 0, 0]; T.legR = [T.legR[0] - l * .55, 0, 0]; T.shinL = [T.shinL[0] + l * 1.1, 0, 0]; T.shinR = [T.shinR[0] + l * 1.1, 0, 0]; T.spine = [T.spine[0] + l * .3, T.spine[1], T.spine[2]]; }      // knees take a landing
  if (st.hurt > 0) { const a = st.hurtA || 0, c = Math.cos(a), s = Math.sin(a), h = st.hurt * (st.act?.name === 'react' ? .35 : 1); T.spine = [T.spine[0] - h * .45 * c, T.spine[1] + h * .22 * s, T.spine[2] + h * .34 * s]; T.head = [T.head[0] - h * .3 * c, T.head[1], T.head[2] + h * .22 * s]; }      // thrown the way the blow was going
  if (st.dead) { const d = clamp(st.dead, 0, 1), e = d * d * (3 - 2 * d); brx = -e * (Math.PI / 2); by = e * .12; bz = e * .5; T.armL = [-.2, 0, 1.3 * e]; T.armR = [-.2, 0, -1.3 * e]; T.legL = [-.15, 0, .2 * e]; T.legR = [.1, 0, -.2 * e]; T.shinL = [.2, 0, 0]; T.shinR = [.4 * e, 0, 0]; T.head = [0, .4 * e, 0]; T.spine = [0, 0, 0]; rate = 20; }
  if (st.sleep) { brx = -Math.PI / 2; by = (st.bedY || .45) + .1; bz = .8; T.armL = [0, 0, .25]; T.armR = [0, 0, -.25]; T.legL = [0, 0, .06]; T.legR = [0, 0, -.06]; T.shinL = Z3; T.shinR = Z3; T.spine = Z3; T.head = [0, .3, 0]; }
  if (st.look && !st.dead && !st.sleep && !st.act) { const a = clamp(st.look, -1.2, 1.2); T.head = (T.head || Z3).slice(); T.head[1] += a * .68; T.spine = (T.spine || Z3).slice(); T.spine[1] += a * .16; }      // glance at whatever has their attention
  if (m.floaty) by += .25 + Math.sin(p.t * 2) * .08;
  // a long-hafted weapon takes both hands: the left arm follows the right onto the shaft (not while it is sheathed, or a bow)
  const twoH = !st.fight && !st.hold && m.mounts?.weapon && m.mounts.weapon.parent === B.wR && TWOH[m.gear?.weapon?.type] && !(m.gear.weapon.type==='spear' && (m.gear.shield||m.gear.offhand)) && !st.swim && !st.ride && !st.sleep && !st.sit && !st.dead && !st.work && !st.push && st.act?.name !== 'roll' && st.act?.name !== 'cast' && st.act?.name !== 'castSelf' && st.act?.name !== 'pickup';
  if (twoH && !st.act) { const a = T.armR || [-.3, 0, 0], f = T.foreR || [-.3, 0, 0]; T.armR = [Math.min(a[0], -.5), a[1], .22]; T.foreR = [Math.min(f[0], -1.05), f[1], f[2]]; T.wR = bigHead(m) ? [Math.PI * .47, 0, -.78] : [Math.PI * .34, 0, -.62]; }      // broad heads: the haft leans out past the ear, not through it
  if (twoH && st.block) { T.armR = [-1.1, 0, .1]; T.foreR = [-1.0, 0, 0]; T.wR = [Math.PI * .2, 0, -1.3]; }      // the shaft held level across the chest
  // Lead with opposite edges on the cut and return cut. Keep thrusts point first.
  if(B.wR && st.act && T.wR && !st.block && !st.fight){
    const phase=Math.sin(Math.PI*clamp(st.act.u,0,1))**2;
    const type=m.gear.weapon?.type;
    if(type==='sword' && ['slash1','slash2'].includes(st.act.name))
      T.wR[1]+=(st.act.name==='slash1'?.20:-.20)*phase;
    if(type==='spear' && st.act.name==='thrust' && !st.act.c)
      T.wR[0]+=(Math.PI-T.wR[0])*phase;
  }
  if (m.foe) foePose(m, T, st, sp);
  // ease every bone toward its target
  const k = 1 - Math.exp(-rate * dt);
  // while a clip plays, and until its last pose has faded, whole turns are blended and not their three parts, so a joint always goes the short way
  p.qT = CL && !st.fight ? .45 : Math.max(0, (p.qT || 0) - dt);
  for (const b in T) { const o = B[b]; if (!o) continue; const t = T[b], r = o.rotation; if (p.qT > 0) o.quaternion.slerp(CQ.setFromEuler(CE.set(t[0], t[1], t[2])), k); else { r.x += (t[0] - r.x) * k; r.y += (t[1] - r.y) * k; r.z += (t[2] - r.z) * k; } }
  // a long-hafted weapon takes both hands. The left hand is put on the shaft a forearm's length above the right, wherever
  // the right hand has taken it: the elbow bend comes from how far away that point is, the shoulder turns to reach it.
  if(twoH && m.gear.weapon.type==='spear'){
    fitSpearGrip(B);
  }else if (twoH) { const P = B.armL.parent; B.wR.updateWorldMatrix(true, false); const t = IKV1.set(0, .34, 0).applyMatrix4(B.wR.matrixWorld); P.worldToLocal(t).sub(B.armL.position);
    const L1 = m.folk ? -B.foreL.position.y : .25, L2 = m.folk ? .035 - B.handL.position.y : .265, D = clamp(t.length(), .14, L1 + L2 - .004), el = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    B.foreL.rotation.set(-el, 0, 0); B.armL.quaternion.setFromUnitVectors(IKV2.set(0, -L1 - L2 * Math.cos(el), L2 * Math.sin(el)).normalize(), t.normalize()); }
  const bd = m.body, kb = st.act?.name === 'roll' ? 1 : 1 - Math.exp(-12 * dt);
  bd.position.y += (by - bd.position.y) * kb; bd.rotation.x += (brx - bd.rotation.x) * kb; bd.rotation.z += (brz - bd.rotation.z) * kb;
  bd.position.z += (bz - bd.position.z) * kb;
  { const sy = st.dead || st.sleep || st.act?.name === 'roll' ? 1 : 1 - (p.land || 0) * .1 + (st.air ? .045 : 0), ks = 1 - Math.exp(-18 * dt); bd.scale.y += (sy - bd.scale.y) * ks; const sx = 1 / Math.sqrt(bd.scale.y); bd.scale.x = bd.scale.z = sx; }      // a squash on landing, a stretch in the air
  swingPose(m, dt, st);
  { const uc = m.mat.uniforms.uCloth, rp = m.root.position; if (uc) { const C0 = p.cl || (p.cl = { x: rp.x, y: rp.y, z: rp.z, vx: 0, vy: 0, vz: 0 }), id = 1 / Math.max(dt, .001), kc = Math.min(1, dt * 6);      // cloth and hair lag behind the body
      let vx = (rp.x - C0.x) * id, vy = (rp.y - C0.y) * id, vz = (rp.z - C0.z) * id; C0.x = rp.x; C0.y = rp.y; C0.z = rp.z; if (Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 40) vx = vy = vz = 0; C0.vx += (vx - C0.vx) * kc; C0.vy += (vy - C0.vy) * kc; C0.vz += (vz - C0.vz) * kc;
      const sx = clamp(C0.vx * .022, -.13, .13), sy = clamp(C0.vy * .03, -.12, .08), sz = clamp(C0.vz * .022, -.13, .13); uc.value.set(sx, st.dead || st.sleep ? 0 : sy, sz, st.dead || st.sleep ? 0 : .007 + Math.min(.028, sp * .005)); } }
  // the face
  let f = 'open'; p.blink -= dt; if (p.blink < 0) { if (p.blink < -.11) p.blink = Math.random() < .2 ? .16 : 1.5 + Math.random() * 3.5; f = 'shut'; }
  { const ue = m.face?.material.uniforms.uEye; if (ue) { const E = p.eye || (p.eye = { x: 0, y: 0, tx: 0, ty: 0, t: 1, go: m.face.material.uniforms.uMap.value.eyes?.go ?? .03 }); E.t -= dt;      // the eyes go first; the head follows
      if (st.look && !st.act) { E.tx = clamp(st.look * 1.4, -1, 1) * E.go; E.ty = 0; } else if (st.talk || st.act || st.sneak) { E.tx = E.ty = 0; } else if (E.t < 0) { E.t = .7 + Math.random() * 2.8; const r = Math.random() < .5; E.tx = r ? 0 : (Math.random() - .5) * 1.7 * E.go; E.ty = r ? 0 : (Math.random() - .5) * .5 * E.go; }
      const ke = 1 - Math.exp(-24 * dt); E.x += (E.tx - E.x) * ke; E.y += (E.ty - E.y) * ke; ue.value.set(E.x, E.y); } }
  if (st.talk) { p.talkT += dt; f = ['talk1', 'open', 'talk2', 'talk1'][Math.floor(p.talkT * 7) % 4]; }
  if (st.work === 'sing') f = Math.floor(p.t * 2.5) % 2 ? 'talk2' : 'talk1';
  if (st.act && st.act.name !== 'pickup' && st.act.name !== 'roll') f = 'angry'; if (st.mood) f = st.mood; if (st.act?.name === 'react') f = 'hurt'; if (st.hurt > .15) f = 'hurt'; if (st.dead || st.sleep) f = 'sleep';
  setFace(m, f); if (m.folk) folkTick(m, dt, st); else if (m.extra) moveExtra(m, dt, sp); if (m.foe) foeTick(m, dt, st);
  if (m.mounts?.off) holdLight(m, st);
}
export function flash(m, v) { m.mat.uniforms.uFlash.value = v; if (m.face) m.face.material.uniforms.uFlash.value = v; }
export function fade(m, a) { for (const mt of [m.mat, m.face?.material]) if (mt) { mt.transparent = a < 1 || mt.transparent; mt.uniforms.uAlpha.value = a; } }
// Each silhouette uses the shared rig. Equipped armor and special creature bodies take precedence.
function tailoring(gb,L,g,top,shx) {
  const trim=L.trimC ?? 0xe7bf6e, edge=shade(top,.48), leather=L.belt ?? 0x53392b;
  const band=(y,rt,rb,h,col,z=0)=>gb.cyl(rt*g,rb*g,h,10,{p:[0,y,z],s:[1.12,1,.84],col});
  const tab=(x,y,z,w,h,d,roll,col)=>gb.box(w,h,d,{p:[x,y,z],r:[0,0,roll],col});
  switch(L.people){
    case 'human':
      // Double collar, diagonal baldric and the clasp at the high end
      band(.393,.113,.193,.105,[edge,top]);
      band(.354,.188,.193,.027,trim);
      if(!L.apron){
        tab(0,.191,.157*g,.063,.456,.028,-.78,leather);
        tab(.109,.296,.18*g,.075,.075,.027,.785,trim);
        tab(.109,.296,.197*g,.037,.037,.016,.785,edge);
      }
      break;
    case 'varr':
      // A ruff of large tapered locks and two cheek tufts
      for(let i=0;i<10;i++){
        const a=i*TAU/10;
        gb.ico(.1,0,{p:[Math.sin(a)*.183*g,.359+.024*Math.cos(2*a),Math.cos(a)*.133*g],s:[1.04,1.35,.88],r:[.4*Math.cos(a),a,.54*Math.sin(a)],col:[shade(L.skin,.65),mix(L.skin,0xffdda6,.51)],flat:1});
      }
      tab(0,.26,.19*g,.087,.087,.034,.785,trim);
      break;
    case 'grael':
      for(const s of [-1,1]){
        gb.ico(.143,0,{p:[s*shx,.366,0],s:[1.1,.89,1.07],r:[.3,0,-s*.26],flat:1,col:[shade(L.skin,.45),L.skin]});
        tab(s*.104*g,.256,.164*g,.056,.238,.059,-s*.39,shade(L.skin,.6));
        tab(s*.105*g,.264,.198*g,.021,.136,.014,-s*.39,L.ember||0xffa030);
      }
      tab(0,.257,.172*g,.124,.124,.034,.785,shade(L.skin,.36));
      break;
    case 'sallow':
      // High swept collar and crossed stole
      gb.add(new THREE.CylinderGeometry(.257*g,.142*g,.23,10,1,true,1.11,TAU-2.22),{p:[0,.46,-.026],s:[1,1,.78],col:[edge,top],ds:1});
      for(const s of [-1,1]){
        tab(s*.076*g,.259,.146*g,.075,.29,.035,-s*.56,edge);
        tab(s*.069*g,.264,.167*g,.018,.29,.016,-s*.56,trim);
      }
      gb.ico(.038,0,{p:[0,.163,.17*g],s:[.82,1.54,.63],col:0x8ee0cd,glow:1});
      break;
  }
}
