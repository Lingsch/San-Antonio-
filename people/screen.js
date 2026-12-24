// Panels that lie over the game (talk, phone, a job, a form): one on top of the other, Escape closes the top one, and you stand still while one is open.
import { G, S, X, esc, onStep } from '../engine/core.js';
import { UI } from '../engine/ui.js';
import { In } from '../engine/input.js';
import { P } from '../engine/walk.js';
const stack = []; let host0 = null;
export const $ = (h, p) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const e = t.content.firstChild; p?.append(e); return e; };
export const css = t => $('<style>' + t + '</style>', document.head);
export const root = () => host0 ||= document.getElementById('ui') || $('<div id="ui"></div>', document.body);
export const Screen = {
  // o: { el, close(), free (you can go on walking), keys(e) -> true if used }
  open(o) { stack.push(o); if (!o.free) { P.frozen = 1; In.freeMouse = true; document.exitPointerLock?.(); } document.body.classList.add('panel'); return o; },
  shut(o = stack[stack.length - 1]) { const i = stack.indexOf(o); if (i < 0) return; stack.splice(i, 1); o.el?.remove(); if (!stack.some(q => !q.free)) { P.frozen = 0; In.freeMouse = false; } if (!stack.length) document.body.classList.remove('panel'); },
  get top() { return stack[stack.length - 1] || null; }, get on() { return stack.length > 0; }, list: stack,
  menu: null      // what Escape opens when nothing is open: the game's own menu
};
onStep(() => { if (stack.some(q => !q.free)) P.frozen = 1; }, 1);
const key = X.menuKey2 = () => { const t = Screen.top; if (t) { t.close ? t.close() : Screen.shut(t); return; } if (Screen.menu) Screen.menu(); else UI.settings(); }; X.menuKey ||= key;      // things/use/panel.js closes its own boxes first and then asks this one
addEventListener('keydown', e => { const t = Screen.top; if (!t?.keys || G.menu || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return; if (t.keys(e)) { e.preventDefault(); e.stopPropagation(); } }, true);
css(`.pbtn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:9px 14px;border-radius:11px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--ink);font:700 16px/1.2 var(--font);text-align:left;cursor:pointer}.pbtn:active{transform:translateY(1px)}.pbtn.pri{background:var(--acc);border-color:transparent;color:#fff}.pbtn.amb{background:var(--acc2);border-color:transparent;color:#221703}.pbtn[disabled]{opacity:.42}.pbtn kbd{font:800 11px var(--font);background:rgba(255,255,255,.18);border-radius:4px;padding:1px 6px;margin-left:2px}.touch .pbtn kbd{display:none}
body.panel #uprompt,body.panel #utouch{visibility:hidden}.scrl{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}`);
export { esc, UI };
