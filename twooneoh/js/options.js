// How life goes: every rule has a slider, and three presets set them all. Easygoing, San Antonio, Hard Living.
import { Slider } from '../../engine/contracts.js';
import { S, esc } from '../../engine/core.js';
import { win, $ } from './ui.js';
import { NEED } from './needs.js';
const HOW = ['Quick', 'Timed', 'By hand'], AMT = v => v === 0 ? 'Off' : v + '%';
//  id, group, name, min, max, step, [easy, city, hard], words
export const LIST = [
  ['cooking', 'Realism', 'Cooking', 0, 2, 1, [0, 1, 2], HOW], ['workhow', 'Realism', 'Work', 0, 2, 1, [0, 1, 2], ['Quick', 'Ask each time', 'By hand']], ['repairs', 'Realism', 'Repairs', 0, 2, 1, [0, 1, 2], HOW], ['driving', 'Realism', 'Driving', 0, 2, 1, [0, 1, 2], ['Easy', 'Normal', 'Every law']], ['building', 'Realism', 'Building', 0, 2, 1, [0, 1, 2], HOW], ['bills', 'Realism', 'Bills', 0, 200, 10, [50, 100, 130], AMT], ['pay', 'Realism', 'Pay', 40, 250, 10, [160, 100, 85], AMT], ['health', 'Realism', 'Injuries and sickness', 0, 200, 10, [40, 100, 150], AMT], ['deadly', 'Realism', 'Hunger and thirst can kill', 0, 1, 1, [0, 0, 1], ['No', 'Yes']],
  ...Object.keys(NEED).map(k => ['need_' + k, 'Needs', NEED[k].n, 0, 200, 10, [50, 100, 140], AMT]),
  ['learn', 'Time', 'Learning speed', 25, 400, 25, [200, 100, 60], AMT], ['aging', 'Time', 'Years of age for each season', 0, 4, .5, [1, 1, 1], v => String(v)],
  ['street', 'City', 'People on foot', 0, 300, 10, [100, 100, 100], AMT], ['events', 'City', 'Things going on in the city', 0, 300, 10, [70, 100, 150], AMT], ['crimenear', 'City', 'Crime around you', 0, 300, 10, [30, 100, 200], AMT], ['police', 'City', 'How hard police look', 0, 200, 10, [60, 100, 140], AMT], ['prices', 'City', 'Prices', 50, 200, 5, [90, 100, 115], AMT], ['luck', 'City', 'Luck', 0, 200, 10, [130, 100, 70], AMT],
  ['comesup', 'Life', 'Things that come up', 0, 200, 10, [80, 100, 120], AMT], ['calls', 'Life', 'How often people call you', 0, 200, 10, [70, 100, 100], AMT], ['romance', 'Life', 'Romance', 0, 1, 1, [1, 1, 1], ['Off', 'On']], ['gossip', 'Life', 'How fast word gets around', 0, 200, 10, [70, 100, 140], AMT],
];
export const PRESET = { easy: 'Easygoing', city: 'San Antonio', hard: 'Hard Living' }, LINE = { easy: 'Needs go slowly, money comes easier, and most work can be done with a hold of a key.', city: 'The way it is here. Rent, traffic, heat, and you do your own cooking.', hard: 'Everything by hand, thin pay, long memories, and the heat can kill you.' };
export function addOptions() { for (const [id, group, name, min, max, step, v, w] of LIST) Slider.add({ id, group, name, min, max, step, value: v[1], words: w }); }
export function usePreset(k) { const i = ['easy', 'city', 'hard'].indexOf(k); for (const o of LIST) Slider.set(o[0], o[6][i]); (S.opts ||= {}).how = k; }
export const word = (o, v) => Array.isArray(o[7]) ? o[7][v] : o[7](v);
export function sliders(into, groups) { let g = ''; for (const o of LIST) { const [id, group, name, min, max, step] = o; if (groups && !groups.includes(group)) continue; if (group !== g) { $(`<h3>${group}</h3>`, into); g = group; } const v = Slider.get(id), r = $(`<label class="rowl"><div><b>${esc(name)}</b></div><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" style="width:44%;accent-color:var(--acc2);height:32px"><span class="n" style="width:96px;text-align:right">${esc(word(o, v))}</span></label>`, into); r.children[1].oninput = e => { Slider.set(id, +e.target.value); r.children[2].textContent = word(o, +e.target.value); (S.opts ||= {}).how = 'own'; }; } }
export function optionsWindow() { const w = win({ title: 'How life goes', icon: 'gear', cls: 'wide' }); const draw = () => { w.body.innerHTML = ''; const t = $('<div style="display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px"></div>', w.body); for (const k in PRESET) { const b = $(`<button class="pbtn ${S.opts?.how === k ? 'pri' : ''}">${PRESET[k]}</button>`, t); b.onclick = () => { usePreset(k); draw(); }; } sliders(w.body); }; draw(); return w; }
