import {clean,forms,sculpt,bindFace} from './creation.js';
// Wayfarer: the art chat's people models on the people of the world (Build 16.2). Rod (13 December): "can you start on
// that? if we need new art make it in the style of the new models". The new models share the game's fifteen body
// joints and limb lengths, so a model becomes the body of an ordinary person: its painted pieces are bound to the game's
// own bones, which the game already poses (walking, fighting, sitting, working), so nothing about movement changes.
// Joints the game does not have (tails, ears, veils, scarves, eyes) ride along on small bones of their own, and are
// given a little motion here. Skin and clothes are recoloured from each person's look, so the same model is not the
// same person twice. Varr, Grael and Sallow first; people with no model yet keep the drawn figures.
import * as THREE from './three.js';
import { GLTFLoader } from './gltf/GLTFLoader.js';
import { MeshoptDecoder } from './gltf/meshopt_decoder.module.js';
import { G, S, X } from './core.js';
import { QUAY } from './quay.js';
import { CHARS } from './charlist.js';

const BASE = new URL('../art/chars/', import.meta.url).href;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
export const BODY = ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PARENT = { pelvis: null, spine: 'pelvis', head: 'spine', armL: 'spine', foreL: 'armL', handL: 'foreL', armR: 'spine', foreR: 'armR', handR: 'foreR', legL: 'pelvis', shinL: 'legL', footL: 'shinL', legR: 'pelvis', shinR: 'legR', footR: 'shinR' };
// which peoples use the new models (the human set is still to come: the art chat made one human, the Courier)
export const NEWFOR = { varr: 1, grael: 1, sallow: 1, human: 1 };
const TPL = {}; let pending = 0;
export const on = () => S.opts?.newPeople !== false;
const useLite = () => !!G.touch || (G.quality ?? 1) < 1;
const lin2s = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const hexRGB = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
const hsv = c => { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn; let h = 0; if (d) h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h *= 60; if (h < 0) h += 360; return [h, mx ? d / mx : 0, mx]; };
const hsl = c => { const mx = Math.max(...c), mn = Math.min(...c), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; return [h * 60 < 0 ? h * 60 + 360 : h * 60, s, l]; };

// ---------- choosing a model for a person ----------
const PEOPLE = Object.fromEntries(CHARS.filter(c => c.inGame).map(c => [c.inGame, c]));
export function modelFor(L) { const P = PEOPLE[L.people]; if (!P) return null; let list = P.models;
  if (L.people === 'varr') { const h = list.filter(m => m.n.toLowerCase().endsWith(' ' + (L.horns || 'stag'))); if (h.length) list = h; }
  const sd = L.sd ?? Math.round((L.skin || 0) % 9973 + (L.top || 0) % 7919); return list[Math.abs(sd) % list.length]; }
// a ready template for this look, or null (and start loading it)
const portraitCache=new Map()
export function portraitFor(L,gear={}){
  const o=clean(L.creation)
  if(!o||L.kind||L.quayCourier||!on())return null
  const f=forms.find(form=>form.k===o.form)
  if(f.inGame==='human'){
    const covered=gear.covered||gear.helm?.type||gear.head?.type||L.hat
    if(covered)o.cut=0
    const kit=humanFor({...L,beard:o.whiskers?0:L.beard,people:'human',creation:o},gear)
    return kit?bindFace(sculpt(kit,o,useLite(),L.skin,L.hair,gear.head?.type==='crown'?gear.head:null,G.creator?null:gear.chest)):null
  }
  if(gear.covered || gear.head && !['crown','scarf'].includes(gear.head.type))o.cut=0
  const m=f.models.find(v=>v.f===o.variant)
  const path=useLite()&&m.lite?m.lite:m.f
  const found=portraitCache.get(path)
  if(found?.ready)return bindFace(sculpt(found,o,useLite(),undefined,undefined,gear.head,G.creator?null:gear.chest))
  if(!found){
    portraitCache.set(path,{pending:true})
    loader.load(BASE+path,g=>{
      try{
        const tpl=finish([raw(g)],'portrait')
        tpl.file=path
        portraitCache.set(path,tpl)
        for(const [k,v] of portraitCache)if(portraitCache.size>5&&!v.pending&&k!==path)portraitCache.delete(k)
        X.portraitReady?.(o.variant)
        if(S.look?.creation?.variant===o.variant)X.regear?.()
      }catch(e){failed(e)}
    },undefined,failed)
    function failed(e){
      portraitCache.set(path,{failed:true})
      ;(window.wfArtErrors||=[]).push(path+' '+String(e))
      if(S.look?.creation?.variant===o.variant)X.toast?.('Model unavailable. Showing the original character.')
    }
  }
  return null
}
export function templateFor(L, gear = {}) {
  const made=portraitFor(L,gear)
  if(made)return made
 if (!on() || !NEWFOR[L.people] || L.kind) return null; if (L.people === 'human') {
    if (L.quayCourier) {
      if (!TPL[QUAY.f]) load(QUAY.f);
      if (TPL[QUAY.f].ready) return TPL[QUAY.f];
    }
    return humanFor(L, gear);
  }
  const M = modelFor(L); if (!M) return null; const f = useLite() && M.lite ? M.lite : M.f, t = TPL[f];
  if (t?.ready) return t; if (!t) load(f); return null; }
function load(f) { TPL[f] = { ready: false }; pending++;
  loader.load(BASE + f, g => { try { TPL[f] = prep(g, f.includes('07-varr') ? 'varr' : f.includes('04-grael') ? 'grael' : f.includes('08-sallow') ? 'sallow' : 'human'); TPL[f].file = f; } catch (e) { TPL[f] = { ready: false, err: String(e) }; (window.wfArtErrors = window.wfArtErrors || []).push(f + ': ' + e); }
    if (--pending === 0) X.newPeopleLoaded?.(); }, undefined, e => { TPL[f] = { ready: false, err: String(e?.message || e) }; (window.wfArtErrors = window.wfArtErrors || []).push(f + ': ' + TPL[f].err); if (--pending === 0) X.newPeopleLoaded?.(); }); }
// load every model for the peoples in use, so they are ready by the time people are met
export function preload() { if (!on()) return; loadKit(); for (const k in NEWFOR) if (k !== 'human') for (const M of PEOPLE[k]?.models || []) { const f = useLite() && M.lite ? M.lite : M.f; if (!TPL[f]) load(f); } }

// ---------- the human kit (Build 16.3): a body, and hair, a beard, a hat and a skirt chosen from the look ----------
const KIT = 'kit/Wayfarer-Art-Human-', KF = n => '01-courier/' + KIT + n + '-01.glb';
const KITS = ['Body', 'Hair-Curls', 'Hair-Crop', 'Hair-Long', 'Hair-Tied', 'Hair-Thin', 'Beard-Full', 'Beard-Moustache', 'Hat-Cap', 'Hat-Hood', 'Hat-Straw', 'Hat-Helm', 'Skirt-Dress', 'Skirt-Robe', 'Apron'];
const RAW = {}, COMBO = {}; let kitAsked = false;
function loadKit() { if (kitAsked) return; kitAsked = true; for (const n of KITS) { pending++; const f = KF(n); loader.load(BASE + f, g => { try { RAW[n] = raw(g); } catch (e) { RAW[n] = null; (window.wfArtErrors = window.wfArtErrors || []).push(f + ': ' + e); } if (--pending === 0) X.newPeopleLoaded?.(); },
  undefined, e => { RAW[n] = null; (window.wfArtErrors = window.wfArtErrors || []).push(f + ': ' + (e?.message || e)); if (--pending === 0) X.newPeopleLoaded?.(); }); } }
const kitReady = () => KITS.every(n => RAW[n] !== undefined) && RAW.Body;
// the drawn figures' hair styles, beards, hats and outfits, in kit pieces
const HAIRK = { 0: 'Thin', 1: 'Crop', 2: 'Crop', 3: 'Long', 4: 'Long', 5: 'Long', 6: 'Tied', 7: 'Curls', 8: 'Thin', 9: 'Curls', 10: 'Tied' };
export function kitOf(L, gear = {}) { const helm = gear.helm?.type || gear.head?.type, hat = helm || L.hat; const k = ['Body'];
  const hs = L.old && !L.female && L.hairStyle === 8 ? 'Thin' : HAIRK[L.hairStyle] || (L.female ? 'Long' : 'Crop');
  const hatK = hat === 'helm' || hat === 'kettle' ? 'Helm' : hat === 'hood' || hat === 'scarf' ? 'Hood' : hat === 'straw' ? 'Straw' : hat === 'cap' || hat === 'wizard' ? 'Cap' : null;
  if(hatK||!L.creation?.cut)k.push('Hair-' + (hatK === 'Helm' || hatK === 'Hood' || hatK === 'Cap' ? (hs === 'Thin' ? 'Thin' : 'Crop') : hs));
  if (!L.female && L.beard) k.push(L.beard === 2 || L.beard === 3 ? 'Beard-Full' : 'Beard-Moustache');
  if (hatK) k.push('Hat-' + hatK);
  const ch = gear.chest, outfit = ch?.cls === 'robe' ? 'robe' : L.outfit; if (outfit === 'dress') k.push('Skirt-Dress'); else if (outfit === 'robe') k.push('Skirt-Robe'); if (L.apron) k.push('Apron');
  return k; }
function humanFor(L, gear) { if (!kitReady()) { loadKit(); return null; } const k = kitOf(L, gear).filter(n => RAW[n]), key = k.join('+');
  return COMBO[key] || (COMBO[key] = Object.assign(finish(k.map(n => RAW[n]), 'human'), { file: 'kit:' + key })); }

// ---------- turning a model into a template ----------
// which peoples are recoloured from the look; the Varr keep the art chat's twelve coats as painted (their fur and
// clothes share colours too closely to tell apart by machine), and only take on the colour of armour worn
const RECOL = { grael: 1, sallow: 1, human: 1 };
// where each people's skin (or fur, or stone) shows most: the Varr wear their fur on the head, the rest on the hands
const SKINJ = { varr: ['head'], grael: ['handL', 'handR'], sallow: ['handL', 'handR'], human: ['handL', 'handR', 'head'] };
function prep(g, people) { return finish([raw(g)], people); }
function raw(g) { const sc = g.scene; sc.updateMatrixWorld(true);
  const jw = {}, jpar = {}, v = new THREE.Vector3(); sc.traverse(o => { if (o.isBone) { jw[o.name] = o.getWorldPosition(new THREE.Vector3()); jpar[o.name] = o.parent?.isBone ? o.parent.name : null; } });
  // the art's left and right can be the mirror of the game's; the game's armL sits at +x
  const swap = jw.armL && jw.armL.x < 0; const gname = n => swap ? n.replace(/L$/, '§').replace(/R$/, 'L').replace(/§$/, 'R') : n;
  const P = [], N = [], C = [], J = []; const jn = []; const jix = n => { let i = jn.indexOf(n); if (i < 0) { i = jn.length; jn.push(n); } return i; };
  const m3 = new THREE.Matrix3(), bm = new THREE.Matrix4(), n3 = new THREE.Vector3();
  sc.traverse(o => { if (!o.isSkinnedMesh) return; const gm = o.geometry, pos = gm.attributes.position, nor = gm.attributes.normal, col = gm.attributes.color, si = gm.attributes.skinIndex, sw = gm.attributes.skinWeight, idx = gm.index;
    const mc = o.material?.color ? [o.material.color.r, o.material.color.g, o.material.color.b] : [1, 1, 1]; o.skeleton.update();
    const order = idx ? Array.from(idx.array) : [...Array(pos.count).keys()];
    for (const i of order) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld);
      let b = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, b)) b = k; const bone = o.skeleton.bones[si.getComponent(i, b)];
      bm.multiplyMatrices(bone.matrixWorld, o.skeleton.boneInverses[si.getComponent(i, b)]); m3.getNormalMatrix(bm); n3.fromBufferAttribute(nor, i).applyMatrix3(m3).normalize();
      P.push(v.x, v.y, v.z); N.push(n3.x, n3.y, n3.z);
      const c = col ? [col.getX(i), col.getY(i), col.getZ(i)] : [1, 1, 1]; C.push(lin2s(c[0] * mc[0]), lin2s(c[1] * mc[1]), lin2s(c[2] * mc[2])); J.push(jix(gname(bone.name))); } });
  // joints in the game's naming, with where they sit at rest
  const joints = {}; for (const n in jw) { const gn = gname(n), p = jpar[n] ? gname(jpar[n]) : null; joints[gn] = { w: jw[n].clone(), parent: p }; }
  return { swap, P, N, C, J, jn, joints }; }
// several raw parts (a body, its hair, a hat) into one template, with its palette and colour roles
function finish(parts, people) { const P = [], N = [], C = [], J = [], jn = [], joints = {}; const jix = n => { let i = jn.indexOf(n); if (i < 0) { i = jn.length; jn.push(n); } return i; };
  for (const r of parts) { for (const n in r.joints) if (!joints[n]) joints[n] = r.joints[n]; for (let i = 0; i < r.J.length; i++) { P.push(r.P[i * 3], r.P[i * 3 + 1], r.P[i * 3 + 2]); N.push(r.N[i * 3], r.N[i * 3 + 1], r.N[i * 3 + 2]); C.push(r.C[i * 3], r.C[i * 3 + 1], r.C[i * 3 + 2]); J.push(jix(r.jn[r.J[i]])); } }
  const swap = parts[0].swap;
  // the palette, and which colours are the skin and the main clothes
  const nv = P.length / 3, pal = [], pid = new Uint16Array(nv), key = c => c.map(x => Math.round(x * 255)).join(',');
  const pk = {}; for (let i = 0; i < nv; i++) { const c = [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]], k = key(c); if (pk[k] == null) { pk[k] = pal.length; pal.push({ c, n: 0, j: {} }); } const e = pal[pid[i] = pk[k]]; e.n++; const j = jn[J[i]]; e.j[j] = (e.j[j] || 0) + 1; }
  const count = (e, js) => js.reduce((a, j) => a + (e.j[j] || 0), 0), best = (js, not = []) => { let bi = -1, bv = 0; pal.forEach((e, i) => { if (not.includes(i) || hsl(e.c)[2] < .08 || hsl(e.c)[2] > .94) return; const n = count(e, js); if (n > bv) { bv = n; bi = i; } }); return bi; };
  // the kit's own colours are known: the tunic's teal and the trousers' navy (the gold trims are not the tunic)
  const near = h => { const w = hexRGB(h); let bi = -1, bd = 1e9; pal.forEach((e, i) => { const d = (e.c[0] - w[0]) ** 2 + (e.c[1] - w[1]) ** 2 + (e.c[2] - w[2]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bd < .01 ? bi : -1; };
  let skin = best(SKINJ[people] || SKINJ.human), top = best(['spine'], [skin]), legs = best(['legL', 'legR'], [skin, top]);
  if (people === 'human') { const t = near(0x137787), l = near(0x1f2c54); if (t >= 0) top = t; if (l >= 0) legs = l; }
  // a colour belongs to a role if it is that colour or a shade of it
  const fam = r => { if (r < 0) return []; const h0 = hsv(pal[r].c); return pal.map((e, i) => { const h = hsv(e.c), dh = Math.min(Math.abs(h[0] - h0[0]), 360 - Math.abs(h[0] - h0[0])); return i === r || (h0[1] > .15 && dh < 12 && Math.abs(h[1] - h0[1]) < .18 && Math.abs(h[2] - h0[2]) < .35) ? i : -1; }).filter(i => i >= 0); };
  const role = new Int8Array(pal.length).fill(-1); for (const [ri, r] of [[0, skin], [1, top], [2, legs]]) for (const i of fam(r)) if (role[i] < 0) role[i] = ri;
  // hair, brows and beards follow the person's hair; a hat its own colour (by joint, so a hat's teal is not the tunic's)
  const hairJ = new Set(['hair', 'brows', 'beard']), vrole = new Int8Array(nv).fill(-1); let hairC = null, hatC = null; const hc = {}, tc = {};
  for (let i = 0; i < nv; i++) { const j = jn[J[i]]; if (hairJ.has(j)) { vrole[i] = 3; hc[pid[i]] = (hc[pid[i]] || 0) + 1; } else if (j === 'hat') { vrole[i] = 4; tc[pid[i]] = (tc[pid[i]] || 0) + 1; } }
  const top1 = o => { let b = null, bv = 0; for (const k in o) if (o[k] > bv) { bv = o[k]; b = +k; } return b; }; if (Object.keys(hc).length) hairC = pal[top1(hc)].c; if (Object.keys(tc).length) hatC = pal[top1(tc)].c;
  // cloth: a skirt, a robe, an apron swing more the lower they hang
  const cw = new Float32Array(nv); for (let i = 0; i < nv; i++) if (jn[J[i]] === 'skirt') cw[i] = Math.max(0, Math.min(1, (.62 - P[i * 3 + 1]) / .42));
  // the head: eyes only on the eyes joint, so the game can blink them
  return { ready: true, people, swap, vrole, hairC, hatC, cw, P: new Float32Array(P), N: new Float32Array(N), C: new Float32Array(C), J: new Uint8Array(J), jn, joints, pal, pid, role, roleC: [skin, top, legs].map(i => i >= 0 ? pal[i].c : null) }; }

// ---------- making a body from a template, on the game's bones ----------
// B: the game's bones (already made). Moves them to the model's joint positions, adds bones for the extra joints,
// and returns the arrays for one skinned mesh: positions, normals, colours, and which bone each vertex follows.
export function bodyFrom(T, L, B, cols) { const bone = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };
  for (const n of BODY) { const j = T.joints[n]; if (!j || !B[n]) continue; const pw = PARENT[n] ? T.joints[PARENT[n]]?.w : null; const p = pw ? j.w.clone().sub(pw) : j.w.clone(); B[n].position.copy(p); }
  const extra = {}; const bOf = n => B[n] && BODY.includes(n) ? B[n] : extra[n] || mk(n);
  function mk(n) { const j = T.joints[n]; if (!j) return B.spine; const par = j.parent ? bOf(j.parent) : B.pelvis, pw = j.parent ? T.joints[j.parent]?.w : new THREE.Vector3(); const p = j.w.clone().sub(pw || new THREE.Vector3()); return extra[n] = bone(par, p.x, p.y, p.z); }
  for (const n of T.jn) bOf(n);
  // The Courier has an authored palette. Keep the skin, brass, feather, irises
  // and coat together, leaving the saved human appearance and gear untouched.
  if (T.file === QUAY.f) return { P:T.P, N:T.N, C:T.C, CW:T.cw, bones:T.J, names:T.jn, bOf, extra };
  // recolour: skin from the look; the main clothes from the look (or the armour worn); the rest as painted
  const want = (RECOL[T.people] ? [cols.skin, cols.top, cols.legs] : [null, cols.armour, null]).map(h => h == null ? null : hexRGB(h)); const n = T.J.length, C = new Float32Array(n * 3);
  const pc = T.pal.map((e, i) => { const r = T.role[i], w = r >= 0 ? want[r] : null, rc = r >= 0 ? T.roleC[r] : null; if (!w || !rc) return e.c; const k = (lum(e.c) + .02) / (lum(rc) + .02); return w.map(x => Math.min(1, x * k)); });
  const shadeTo = (c, rc, w) => { const k = (lum(c) + .02) / (lum(rc) + .02); return w.map(x => Math.min(1, x * k)); };
  const hairW = T.creation?.hair!=null?hexRGB(T.creation.hair):cols.hair != null ? hexRGB(cols.hair) : null, hatW = cols.hat != null ? hexRGB(cols.hat) : null;
  for (let i = 0; i < n; i++) { let c = pc[T.pid[i]]; const vr = T.vrole?.[i];
    if (vr === 3 && hairW && T.hairC) c = shadeTo(T.pal[T.pid[i]].c, T.hairC, hairW); else if (vr === 4 && hatW && T.hatC) c = shadeTo(T.pal[T.pid[i]].c, T.hatC, hatW);
    C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; }
  if(T.creation){
    const start=T.people==='portrait'?0:T.creation.ornament*3
    C.set(T.C.subarray(start),start)
    if(T.creation.ruin&&start)for(let i=0;i<start;i++)C[i]=.36*C[i]+.64*T.C[i]
  }
  return { P: T.P, N: T.N, C, CW: T.cw, bones: T.J, names: T.jn, bOf, extra }; }

// the extra joints given a little life: tails sway, veils and scarves trail, ears flick, eyes blink
const SWAY = { tail: [.35, 1.7, 'y'], tip: [.5, 1.7, 'y', .4], veil: [.12, 1.1, 'x'], veilMid: [.16, 1.1, 'x', .3], veilEnd: [.2, 1.1, 'x', .6], scarf: [.1, 1.3, 'z'], mantle: [.04, .9, 'x'], hair: [.03, 1.2, 'z'], earL: [.06, .7, 'z'], earR: [.06, .7, 'z', 2] };
export function moveExtra(m, dt, sp = 0) { const E = m.extra; if (!E) return; const t = m.pose.t; for (const k in E) { const s = SWAY[k]; if (!s) continue; const a = s[0] * (1 + Math.min(1.5, sp / 3)), ph = s[3] || 0; E[k].rotation[s[2]] = Math.sin(t * s[1] * (1 + sp * .25) - ph) * a; } }
X.newPeopleTest = { TPL, modelFor, templateFor, preload, NEWFOR, PEOPLE, RAW, COMBO, kitOf, kitReady };
