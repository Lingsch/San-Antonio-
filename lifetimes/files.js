import { encounter, report } from './life.js';
import { esc } from '../engine/core.js';

const key = 'two-one-oh.lifetimes.v1.',
  mem = new Map();
let current = '',
  clock = 0;
export let warning = '';
export const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e8).toString(36);
export function saves() {
  let list = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(key) && !mem.has(k.slice(key.length))) {
        try {
          const data = JSON.parse(localStorage.getItem(k));
          if (data?.game?.version === 1) mem.set(k.slice(key.length), data);
        } catch {}
      }
    }
  } catch {}
  for (const [id, { game, time }] of mem) list.push({ id, game, time });
  return list.sort((a, b) => b.time - a.time);
}
export function store(id, g) {
  const obj = { time: Math.max(Date.now(), clock + 1), game: g };
  clock = obj.time;
  try {
    if (id === current && mem.has(id)) {
      const other = JSON.parse(localStorage.getItem(key + id));
      if (other && other.time > mem.get(id).time) {
        mem.set(id, other);
        id = uid();
        warning = 'Another tab advanced this life. This version has its own save.';
      }
    }
    localStorage.setItem(key + id, JSON.stringify(obj));
    if (warning.startsWith('Storage')) warning = '';
  } catch {
    warning = 'Storage unavailable or full. Export your save before closing this page.';
  }
  mem.set(id, obj);
  current = id;
  return id;
}
export function remove(id) {
  try {
    localStorage.removeItem(key + id);
  } catch {}
  mem.delete(id);
  if (current === id) current = '';
}
export function download(name, content, type = 'application/json') {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export const safe = (g) => g.name.replace(/[^a-z0-9]+/gi, '-').slice(0, 48) + '-' + g.year;
function validPlayback(g) {
  const d = g.day;
  if (d === undefined) return true; // the annual edition used the same slot format
  if (
    !d ||
    !Number.isInteger(d.number) ||
    d.number < 1 ||
    d.number > 113 ||
    !Number.isFinite(d.minute) ||
    d.minute < 0 ||
    d.minute >= 1440 ||
    !Array.isArray(d.recent)
  )
    return false;
  if (
    d.queue &&
    (!Array.isArray(d.queue) || !d.queue.every((j) => typeof j?.id === 'string' && typeof j.label === 'string'))
  )
    return false;
  if (
    d.repeat &&
    (!Array.isArray(d.repeat) ||
      !d.repeat.every(
        (s) =>
          typeof s?.id === 'string' && Number.isInteger(s.hour) && ['every', 'weekday', 'weekend'].includes(s.days),
      ))
  )
    return false;
  const j = d.current;
  if (d.invitation && !j?.incoming) return false;
  if (
    j &&
    (!Number.isFinite(j.minutes) ||
      j.minutes <= 0 ||
      typeof j.label !== 'string' ||
      typeof j.id !== 'string' ||
      typeof j.kind !== 'string' ||
      typeof j.place !== 'string' ||
      (j.external && !j.before))
  )
    return false;
  if (
    g.originalLook?.wear &&
    Object.values(g.originalLook.wear).some((piece) => !/^wear_[a-z0-9_]{1,40}$/i.test(piece?.k))
  )
    return false;
  return true;
}
export function restore(text) {
  if (text.length > 3500000) throw Error('Too large');
  const g = JSON.parse(text, (k, v) => {
    if (['__proto__', 'constructor', 'prototype'].includes(k)) throw Error('Invalid field');
    return v;
  });
  if (
    g.version !== 1 ||
    !Number.isInteger(g.startAge) ||
    g.startAge < 0 ||
    g.startAge > g.age ||
    !Array.isArray(g.yearbook) ||
    !g.cityBook ||
    !g.awards ||
    !g.pins ||
    !g.positions ||
    !Array.isArray(g.log) ||
    !Array.isArray(g.queue) ||
    g.queue.length > 3 ||
    !g.setup ||
    !g.people ||
    !g.career ||
    !g.tales ||
    typeof g.name !== 'string' ||
    !Array.isArray(g.ledger) ||
    !['age', 'year', 'cash', 'debt', 'joy', 'health', 'smarts', 'charm', 'actions', 'seed'].every((k) =>
      Number.isFinite(g[k]),
    ) ||
    g.age < 0 ||
    g.age > 106 ||
    !validPlayback(g) ||
    g.actions < 0 ||
    g.log.length > 9000
  )
    throw Error('Invalid save');
  for (const q of g.queue) {
    if (!['story', 'career', 'people'].includes(q.source) || !encounter({ ...g, queue: [q] })?.choices.length)
      throw Error('Invalid event');
  }
  report(g);
  return g;
}
export function downloadReport(g, body) {
  const css =
    'body{color:#173934;background:#fffdf6;max-width:720px;margin:0 auto;padding:4vw;font:17px/1.46 Georgia,serif}h1,h2{margin-bottom:.25em;line-height:1.1}h1{font-size:38px}h2{color:#974a2e}p{margin:.3em 0 1em}.over,small{color:#496760;font:600 14px system-ui}.statsrow,.fact{display:flex;gap:1em;flex-wrap:wrap;padding:.5em 0}.recap{border-bottom:1px solid #eee3ce;padding-bottom:.75em;margin-bottom:1em}.recap p{margin:.3em 0}.figure{display:grid}.figure b{font-size:1.2em}.timeline p{margin:.2em 0 1em}.face{width:88px;float:right;border-radius:50%}svg{max-width:100%}.portraits{display:flex;gap:2%;margin:1em 0}.portraits div{display:grid;text-align:center}.portraits .face{width:60px;max-width:100%;float:none}.ico,button{display:none}h2,h3{break-after:avoid}p,.fact{break-inside:avoid}';
  download(
    'Lifetimes-' + safe(g) + '.html',
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' +
      esc(g.name) +
      ' | Lifetimes</title><style>' +
      css +
      '</style><body><small>TWO-ONE-OH / LIFETIMES &nbsp; · &nbsp; SAN ANTONIO, TX</small>' +
      body +
      '<h2>Complete journal</h2>' +
      g.log
        .map((x) => '<p><small>' + esc(x.year) + ' · Age ' + esc(x.age) + '</small><br>' + esc(x.text) + '</p>')
        .join('') +
      '</body></html>',
    'text/html;charset=utf-8',
  );
}
