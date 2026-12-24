'use strict';
// ---------- what the maker needs around it. It runs in a worker (building the city) and on the page (answering questions about the map) ----------
let boundTex = null; const texMark = n => ({ tex: n }), nop = () => {};
// drawing calls for sign lettering end up in env.onTex(name, x, y, canvas) instead of on a graphics card
const gl = new Proxy({}, { get(_, k) {
  if (k === 'bindTexture') return (t, x) => { boundTex = x; };
  if (k === 'texSubImage2D') return (...a) => { const s = a[a.length - 1]; if (boundTex && boundTex.tex && s && s.getContext && env.onTex) env.onTex(boundTex.tex, a[2], a[3], s); };
  if (typeof k === 'string' && k === k.toUpperCase()) return 0; return nop;
} });
const Tex = { make: (t, w, h) => texMark(h > w * 1.5 ? 'sign' : 'name'), hdr: () => texMark('?'), bind: nop }, program = nop, fsq = nop, fbo = nop, FSQ_VS = '';
const document = { createElement: () => env.canvas ? env.canvas() : { width: 0, height: 0, getContext: () => null }, head: { append: nop } };
const Game = { story: false, hour: 12, map: null }, P = { x: 0, z: 0 }, UI = { el: {}, say: nop }, Story = { S: { over: 1, l: { x: 0, z: 0 } } }, Saga = { on: false }, Pick = {}, Snd = { ui: nop, play: nop }, Route = { D: null, F: null }, BigMap = { bg: null, on: false }, In = {};
const MAPS = {}, MAP_B64 = '', $ = () => null, esc = s => String(s), ico = () => '', mi = d => d / 1609.34;
const areaName = (x, z) => (Map_.areaAt && Map_.areaAt(x, z)) || 'San Antonio';
