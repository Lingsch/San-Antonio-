// An iframe owns the full map so its engine state, shaders and workers are
// isolated from the fast indoor renderer. Never detach it during a UI update.
import { scene } from './director.js';
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-label', 'Live 3D view. Drag to look around. Double tap to zoom.');
let studio,
  first,
  version = 0,
  gone = false,
  frame = null,
  map,
  buffer = 0,
  active = false,
  drawing = false,
  available = false;
let invited,
  lastJob,
  lastLife,
  streetTitle = '',
  liveData = null,
  trip = 0,
  slot,
  essential = false,
  arrival,
  timer;
let refresh = true;
for (const name of ['pointermove', 'dblclick', 'pointerdown'])
  canvas.addEventListener(name, () => {
    refresh = true;
  });
const pick = (q) => document.getElementById(q);
function size() {
  if (!slot || !frame) return;
  const { left, top, width, height } = slot.getBoundingClientRect();
  Object.assign(frame.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
}
const observer = new ResizeObserver(() => {
  refresh = true;
  size();
});
window.addEventListener('resize', size);
function ready() {
  if (pick('streetName'))
    pick('streetName').textContent = active ? (trip ? 'On the way · ' : '') + (streetTitle || liveData.area) : '';
  if (pick('tourLabel'))
    pick('tourLabel').textContent = map
      ? active
        ? 'Close view'
        : 'City walk'
      : frame
        ? 'City ' + buffer + '%'
        : 'City walk';
  const note = pick('viewNote');
  if (note) {
    note.hidden = active || (!gone && available);
    note.textContent = gone
      ? '3D unavailable. Enable WebGL or reconnect and reload. The daily controls still work.'
      : 'Getting ready…';
  }
}
export function hide() {
  slot = null;
  observer.disconnect();
  if (frame) frame.style.visibility = 'hidden';
  map?.hold(true);
}
export function release() {
  hide();
  clearTimeout(timer);
  frame?.remove();
  frame = map = lastJob = lastLife = arrival = null;
  active = false;
  buffer = 0;
}
function outside(on) {
  if (!map) return;
  if (frame) frame.style.visibility = on && slot ? 'visible' : 'hidden';
  if (on) size();
  active = !!on;
  map.hold(!on || !slot);
  ready();
}
function failCity(f) {
  if (f !== frame) return;
  clearTimeout(timer);
  f.remove();
  map = frame = arrival = null;
  active = false;
  buffer = 0;
  ready();
  window.dispatchEvent(new Event('map-failed'));
}
export function cityWalk(callback) {
  if (map) {
    if (active) {
      outside(false);
      essential = false;
      return;
    }
    callback();
    return;
  }
  if (callback) arrival = callback;
  if (frame) return;
  if (!navigator.onLine) {
    arrival = null;
    window.dispatchEvent(new Event('map-failed'));
    return;
  }
  const f = (frame = document.createElement('iframe'));
  f.tabIndex = -1;
  f.className = 'cityframe';
  f.title = 'Two-One-Oh · San Antonio';
  f.dataset.lifetimes = 'director';
  f.life = liveData;
  f.progress = (line, step) => {
    const n = Math.floor(step * 100);
    if (n !== buffer) {
      buffer = n;
      ready();
    }
  };
  f.address = (name) => {
    streetTitle = name;
    ready();
  };
  f.ready = (api) => {
    if (f !== frame) return;
    clearTimeout(timer);
    map = api;
    ready();
    const run = arrival;
    arrival = null;
    if (run && slot) run();
    else if (slot && essential) startStreet(version);
  };
  f.onerror = () => failCity(f);
  f.failed = () => failCity(f);
  f.src = '../twooneoh/?lifetimes=1';
  timer = setTimeout(() => failCity(f), 180000);
  document.body.append(f);
  size();
  ready();
}
async function startStreet(n) {
  if (!map || !slot) return;
  const f = frame;
  try {
    await map.set(liveData);
    if (n === version && slot && essential && f === frame) outside(true);
  } catch (err) {
    console.warn('Map unavailable', err);
    failCity(f);
  }
}
function loseView(err) {
  console.warn('Could not draw scene', err);
  gone = true;
  drawing = false;
  ready();
}
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  loseView('WebGL context lost');
});
canvas.addEventListener('webglcontextrestored', () => {
  gone = false;
  lastLife = null;
  if (slot) window.dispatchEvent(new Event('restore-view'));
});
export function show(g) {
  refresh = true;
  observer.disconnect();
  slot = pick('screen');
  slot.prepend(canvas);
  observer.observe(slot);
  if (invited === g.day.invitation && lastLife === g && lastJob === g.day.current && liveData?.lead.age === g.age) {
    if (active) outside(true);
    ready();
    return;
  }
  invited = g.day.invitation;
  lastLife = g;
  lastJob = g.day.current;
  const n = ++version;
  outside(false);
  liveData = scene(g);
  // Finishing an action while paused should land on the next action's
  // setup. A saved mid-action should also resume beyond its arrival.
  liveData.skipEntry = g.day.paused || g.day.progress > 0.18;
  const kind = liveData.job.kind;
  trip = !liveData.skipEntry && liveData.job.travel && g.day.speed <= 3 ? 0.19 : 0;
  essential = liveData.job.place === 'street' && ['walk', 'drive', 'cycle', 'jog'].includes(kind);
  if (map && (essential || trip)) {
    essential = true;
    startStreet(n);
  } else if (
    !frame &&
    !gone &&
    !g.day.paused &&
    navigator.onLine &&
    ((essential && !liveData.job.external) || new URLSearchParams(location.search).has('city'))
  ) {
    cityWalk(null);
  }
  if (gone) {
    ready();
    return;
  }
  drawing = true;
  first ??= import('./stage.js').then((m) => (studio = m.studio(canvas)));
  first
    .then((s) => n === version && s.set(liveData))
    .then(() => {
      if (n !== version) return;
      available = true;
      drawing = false;
      ready();
    })
    .catch(loseView);
  ready();
}
export function draw(dt, time, g, frozen) {
  if (!slot) return false;
  if (trip && (g.day.progress > trip || g.day.speed > 3)) {
    trip = 0;
    essential = false;
    outside(false);
  }
  if (active) {
    map.clock((time.number - 1) * 1440 + time.minute);
    map.hold(frozen);
    return true;
  }
  if (drawing) return false;
  if (frozen && !refresh) return true;
  refresh = false;
  if (!gone && studio) {
    try {
      studio.draw(frozen ? 0 : dt, time.minute);
    } catch (err) {
      loseView(err);
    }
  }
  return true;
}
