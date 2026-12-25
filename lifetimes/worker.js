// Scope and storage are independent of the main games' service worker.
// All entries, even shared modules outside lifetimes/, are private copies.
const game = new URL(self.registration.scope);
const root = new URL('../', game);
const storage = 'lifetimes-1:' + game.href;
const indexKey = new URL('.offline-index', game).href;
const versionKey = (path, id) => new URL(path + '?v=' + encodeURIComponent(id), root).href;
const initial = ['index.html', 'app.js', 'offline.js', 'life.css', 'river.webp', 'life.webmanifest', 'sun.svg', 'icon.png'];
let update, current;

function readIndex() {
  return current ||= caches.open(storage).then(async cache => {
    const saved = await cache.match(indexKey);
    return saved ? saved.json() : { files: {} };
  }).catch(() => ({ files: {} }));
}

async function download(url) {
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 10000);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: abort.signal });
    if (response.status !== 200 || response.redirected) throw Error('Incomplete offline package');
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

// Follow module imports, re-exports, literal import(), page links and
// style resources without downloading the other games' media libraries.
function discover(path, text, required) {
  const links = path.endsWith('.html') ? /\b(?:src|href)\s*=\s*['"]([^'"]+)['"]/gi :
    path.endsWith('.css') ? /(?:\burl\(\s*['"]?|@import\s+['"])([^'")\s]+)/gi :
    /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"](\.[^'"]+?\.m?js(?:\?[^'"]*)?)['"]/g;
  for (const [, specifier] of text.matchAll(links)) {
    if (/^(?:#|data:|blob:)/i.test(specifier)) continue;
    const url = new URL(specifier, new URL(path, root));
    if (url.origin === root.origin && url.pathname.startsWith(root.pathname)) {
      required.add(url.pathname.slice(root.pathname.length));
    }
  }
}

async function prepare() {
  const cache = await caches.open(storage);
  const before = await readIndex();
  const keys = new Set((await cache.keys()).map(r => r.url));
  const old = Object.entries(before.files);
  const playable = old.length > 0 && old.every(([p, id]) => keys.has(versionKey(p, id)));
  try {
    const manifest = await download(new URL('files.json?t=' + Date.now(), root));
    const versions = (await manifest.json()).f;
    if (!versions) throw Error('Missing file list');
    const required = new Set(initial.map(name => 'lifetimes/' + name));
    // Clothing and hair are selected at runtime, outside the JS module graph.
    for (const path of Object.keys(versions)) {
      if (path.startsWith('art/wear/') && path.endsWith('.bin')) required.add(path);
    }
    for (const file of ['hair.bin','hairlite.bin','folk.bin','folk-paint.webp']) {
      required.add('engine/wf/art/people/' + file);
    }
    if (playable && [...required].every(path => before.files[path]) && old.every(([p, id]) => id === versions[p])) return true;

    // A checkout can run before the first published file list exists.
    const draft = !versions['lifetimes/index.html'] && (!old.length || before.files['lifetimes/index.html']?.startsWith('draft-'));
    const local = 'draft-' + Date.now();
    const files = {};
    // New paths discovered in a round are visited in the following rounds.
    for (;;) {
      const batch = [...required].filter(path => !files[path]).slice(0, 8);
      if (!batch.length) break;
      await Promise.all(batch.map(async path => {
        const version = versions[path] || (draft && local);
        if (!version) throw Error('Unpublished dependency');
        const key = versionKey(path, version);
        const saved = keys.has(key) ? await cache.match(key) : null;
        const response = saved || await download(key);
        if (!path.endsWith('.html') && response.headers.get('content-type')?.includes('text/html')) throw Error('Missing resource');
        if (/\.(?:m?js|html|css)$/.test(path)) discover(path, await response.clone().text(), required);
        if (!saved) await cache.put(key, response);
        files[path] = version;
      }));
    }
    // One pointer, written last. Never replace a complete copy with a
    // partial download. Keep the prior generation during the transition.
    const snapshot = { files };
    await cache.put(indexKey, new Response(JSON.stringify(snapshot)));
    current = Promise.resolve(snapshot);
    const keep = new Set([indexKey, ...old.concat(Object.entries(files)).map(([p, id]) => versionKey(p, id))]);
    await Promise.all([...keys].filter(key => !keep.has(key)).map(key => cache.delete(key))).catch(() => {});
    return true;
  } catch {
    return playable;
  }
}

self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data !== 'prepare-lifetimes' || !e.ports[0]) return;
  update ||= prepare().catch(() => false).finally(() => { update = null; });
  e.waitUntil(update.then(ready => e.ports[0].postMessage(ready)));
});
self.addEventListener('fetch', e => {
  const request = e.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== root.origin || !url.pathname.startsWith(root.pathname) ||
      url.searchParams.has('nosw') || request.headers.has('range')) return;
  if (url.pathname === game.pathname || url.pathname === game.pathname.slice(0, -1)) url.pathname = game.pathname + 'index.html';
  const path = url.pathname.slice(root.pathname.length);
  e.respondWith((async () => {
    try {
      const version = (await readIndex()).files[path];
      if (version) {
        const hit = await (await caches.open(storage)).match(versionKey(path, version));
        if (hit) return hit;
      }
    } catch { /* Storage may have been cleared since the previous visit. */ }
    return fetch(request);
  })());
});
