// What a thumb needs in Last Flight Out: striking, aiming, shoving, the bag, your people, building. Where the buttons lie: engine/thumbs.js
import { G, X, onFrame } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { addIcons } from '../../engine/icons.js';
import { Combat, W as ARMS } from '../../combat/index.js';
import { ITEM, count } from './items.js';
import { HUD } from './hud.js';
import { Fort } from './fort.js';
import { L } from './state.js';
addIcons({ aimring: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 2.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2zM11 .5h2V7h-2zM11 17h2v6.5h-2zM.5 11H7v2H.5zM17 11h6.5v2H17zM12 10.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z', shovehand: 'M3 8.5h7V5l6.500 7-6.500 7v-3.500H3zM18 4h2.600v16H18z' });
X.moreButtons = () => {
  if (!L.on || P.car || P.hp <= 0) return []; const l = [], h = P.hand && P.hand.id !== 'fists' ? P.hand : null, w = Combat.weapon(P.hand), gun = w.c === 'gun', thr = w.c === 'throw', calm = L.world?.past === 1 && !L.hot, held = Combat.fight(P).hold.length > 0, open = L.world?.past !== 1 && !L.hot;
  if ((!calm || h) && !Fort.on) {
    l.push({ k: 'tFire', ic: held ? 'fist' : h ? ITEM[h.id]?.ic || 'fist' : 'fist', r: 20, b: 22, s: 78, label: held ? 'Break free' : gun ? 'Shoot' : thr ? 'Throw' : 'Strike' }, { k: 'tShove', ic: 'shovehand', r: 32, b: 112, s: 52, label: 'Shove' });
    if (gun || thr) l.push({ k: 'tAim', ic: 'aimring', r: 108, b: 80, s: 56, tog: 1, label: 'Aim' }); if (gun && (h.mag ?? 0) < (ARMS[h.id]?.mag || 0) && count(P, ARMS[h.id].am) > 0) l.push({ k: 'tReload', ic: 'reload', r: 98, b: 146, s: 46, label: 'Reload' }); if ((P.arms || []).length) l.push({ k: 'tSwap', ic: 'swap', r: gun || thr ? 230 : 114, b: gun || thr ? 14 : 82, s: 46, label: 'Next weapon' });
  }
  l.push({ k: 'tPack', ic: 'pack', top: 1, label: 'What you carry' }); if (open) l.push({ k: 'tFolk', ic: 'people', top: 1, label: 'Your people' }, { k: 'tBuild', ic: 'hammer', top: 1, label: 'Build' }); return l; };
// what is said stands between the thumbs; only answers need their room
X.muteThumbs = () => !!HUD.asking || Fort.on || P.hp <= 0 || !!L.game?.falling; void G;
// where the shot goes: a dot with a ring while you aim, through your own eyes and for a moment after every shot. The ring closes as you aim
let dot = null, was = '', lt = 0; onFrame(dt => { if ((lt -= dt) < 0 && HUD.line) { lt = .2; HUD.lift(); } }, 61.1);      // the offers stay above what is said, however long it gets
 document.head.append(Object.assign(document.createElement('style'), { textContent: '#hDot::after{content:"";position:absolute;left:50%;top:50%;width:var(--r,30px);height:var(--r,30px);transform:translate(-50%,-50%);border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0008,inset 0 0 0 1px #0008;opacity:.75;transition:width .18s,height .18s}' }));
onFrame(() => { dot ||= document.getElementById('hDot'); if (!dot) return; const w = L.on && P.hp > 0 && !P.car && !G.menu && !cam.scene && !Fort.on ? Combat.weapon(P.hand) : null, own = cam.first || cam.tight, on = !!w && (w.c === 'gun' || w.c === 'throw') && (P.aiming || own || P.ready > 1.6), k = on + (P.aiming ? 'a' : ''); if (k === was) return; was = k; dot.classList.toggle('on', on); dot.style.setProperty('--r', P.aiming ? '18px' : '32px'); }, 61);
