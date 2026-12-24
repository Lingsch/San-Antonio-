// The words a script is written in. Every one of them gives back plain data: { do: 'say', w: 'zep', t: '...' }. The player (story.js) acts it out,
// the checker (check.mjs) walks every branch of it. A script never says how: it names people, places and deeds.
//
// Conditions are short strings: 'saved', '!saved', 'way=front', 'calls>2', 'a & !b', 'a | b'.
// In a line: {m} mijo or mija, {P} primo or prima, {you} your first name, {last} your last name, {S} your wife or husband, {K} who you go home to, {B} the base.
const L = x => x === undefined || x === '' ? [] : Array.isArray(x) ? x : [x];
export const say = (w, t, o) => ({ do: 'say', w, t, ...o }), me = (t, o) => ({ do: 'say', w: 'you', t, ...o }), bub = (w, t, sec = 3) => ({ do: 'bub', w, t, sec });
// a voice with no face here: pa radio tv phone chart note dispatch intercom text
export const box = (kind, name, t, o) => ({ do: 'box', kind, name, t, ...o }), radio = (t, o) => box('radio', 'Radio Bexar 98.6', t, o), tv = (t, o) => box('tv', 'The television', t, o), phone = (name, t, o) => box('phone', name, t, o);
// a turn of the story by word of mouth. options: o('label', value, steps)
export const o = (t, v, s) => ({ t, v, s: L(s) }), ask = (id, w, t, opts, x) => ({ do: 'ask', id, w, t, opts, ...x });
export const go = (t, at, x) => ({ do: 'go', t, at, r: 1.8, ...x }), use = (t, label, at, x) => ({ do: 'use', t, label, at, ...x }), task = t => ({ do: 'task', t }), work = (kind, x) => ({ do: 'work', kind, ...x });
// something you can do or leave. id becomes a flag. late: seconds until it is too late, then the other steps
export const opt = (id, x, s, late) => ({ do: 'opt', id, ...x, s: L(s), else: L(late) }), close = id => ({ do: 'close', id });
// a turn made with your feet: [[value, place, hint], ...]
export const either = (id, t, ways, x) => ({ do: 'either', id, t, ways, ...x });
export const when = (c, s, e) => ({ do: 'when', c, s: L(s), else: L(e) }), set = f => ({ do: 'set', f }), scene = id => ({ do: 'scene', id }), end = id => ({ do: 'end', id });
export const cast = (id, x) => ({ do: 'cast', id, ...x }), folks = (n, at, x) => ({ do: 'folks', n, at, ...x }), send = (w, at, x) => ({ do: 'send', w, at, ...x }), act = (w, clip, x) => ({ do: 'act', w, clip, ...x }), face = (w, at) => ({ do: 'face', w, at }), follow = (...w) => ({ do: 'follow', w }), stay = (...w) => ({ do: 'stay', w }), gone = (...w) => ({ do: 'gone', w }), flee = (...w) => ({ do: 'flee', w });
export const drop = (w, rise) => ({ do: 'drop', w, rise }), turn = (w, kind = 'walk') => ({ do: 'turn', w, kind }), bite = (w, by) => ({ do: 'bite', w, by }), wave = (n, at, x) => ({ do: 'wave', n, at, ...x }), beat = (t, x) => ({ do: 'beat', t, ...x }), hold = (t, label, at, sec = 6, x) => ({ do: 'hold', t, label, at, sec, ...x }), panic = x => ({ do: 'panic', ...x }), calm = () => ({ do: 'calm' });
export const shut = (...at) => ({ do: 'shut', at }), open = (...at) => ({ do: 'open', at }), look = (at, k = 1, sec) => ({ do: 'look', at, k, sec }), cut = () => ({ do: 'cut' }), fx = (n, at, x) => ({ do: 'fx', n, at, ...x }), snd = (n, at, v = .7) => ({ do: 'snd', n, at, v }), lights = m => ({ do: 'lights', m }), amb = x => ({ do: 'amb', ...x });
export const hour = h => ({ do: 'hour', h }), stage = n => ({ do: 'stage', n }), title = (a, b, x) => ({ do: 'title', a, b, ...x }), banner = (a, b) => ({ do: 'banner', a, b }), card = (t, b, ic) => ({ do: 'card', t, b, ic }), check = () => ({ do: 'check' }), wait = n => ({ do: 'wait', n }), give = (id, n = 1) => ({ do: 'give', id, n }), take = (id, n = 1) => ({ do: 'take', id, n }), arm = id => ({ do: 'arm', id }), mate = (...id) => ({ do: 'mate', id }), medal = id => ({ do: 'medal', id }), bg = (...s) => ({ do: 'bg', s: s.flat() });
// lines one after the other: [['zep', '...'], ['you', '...']]. whoever is not there does not speak
export const lines = (q, x) => ({ do: 'lines', q, ...x });

// ---------- conditions ----------
export function test(c, F) { if (c === undefined || c === '') return true; if (typeof c === 'function') return !!c(F); return c.split('|').some(q => q.split('&').every(t => { t = t.trim(); const m = /^(!?)([\w.]+)\s*(=|!=|>|<)?\s*([\w.-]+)?$/.exec(t); if (!m) throw new Error('bad condition: ' + c); let v = F[m[2]]; if (m[3]) { const r = m[4]; const n = Number(r); const k = m[3] === '=' ? String(v) === r : m[3] === '!=' ? String(v) !== r : m[3] === '>' ? Number(v || 0) > n : Number(v || 0) < n; return m[1] ? !k : k; } return m[1] ? !v : !!v; })); }
export const flagsIn = c => typeof c === 'string' ? [...c.matchAll(/!?([A-Za-z_][\w.]*)\s*(?:(?:=|!=|>|<)\s*[\w.-]+)?/g)].map(m => m[1]) : [];
export const place_ = id => ({ do: 'place', id }), fly = () => ({ do: 'fly' });
