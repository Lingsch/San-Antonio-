// Keeps the games on the device. Every file is kept under its own version (files.json, written by tools/publish.sh): a start fetches only what has changed, nothing is ever
// mixed from two versions, and what you have played before also opens without a connection. The games do not need it. ?nosw in the address switches it off.
const ROOT = new URL('./', self.location).pathname, FILES = 'sa-files-1', META = 'sa-meta-1'; let L = null, tidied = 0;
const saved = async () => { if (L) return L; const r = await (await caches.open(META)).match('list'); return L = r ? await r.json() : null; };
async function fresh() {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 5000); try { const r = await fetch(ROOT + 'files.json?' + Date.now(), { cache: 'no-store', signal: ac.signal }); if (!r.ok) throw Error(r.status); let j; try { j = await r.json(); } catch (e) { j = null; } if (!j || !j.f) { L = { f: {} }; return L; } L = j; await (await caches.open(META)).put('list', new Response(JSON.stringify(j))); } catch (e) { await saved(); } finally { clearTimeout(t); } return L;
}
// versions nobody asks for any more
async function tidy() { if (!L || Date.now() - tidied < 6e4) return; tidied = Date.now(); const c = await caches.open(FILES); for (const k of await c.keys()) { const u = new URL(k.url), p = decodeURIComponent(u.pathname.slice(ROOT.length)); if (L.f[p] !== u.searchParams.get('v')) await c.delete(k); } }
async function answer(e, q, p) {
  try {
    const l = q.mode === 'navigate' ? await fresh() : await saved(), id = l && l.f[p]; if (!id) return fetch(q); const key = ROOT + encodeURI(p) + '?v=' + id, c = await caches.open(FILES), had = await c.match(key); if (had) return had;
    const r = await fetch(key); if (r.status !== 200) return fetch(q); const b = await r.blob(), h = { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': String(b.size) }, o = new Response(b, { headers: h }), copy = o.clone(); e.waitUntil(c.put(key, copy).catch(() => {})); return o;
  } catch (err) { return fetch(q); }
}
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => { if (e.data === 'tidy') e.waitUntil(tidy()); });
addEventListener('fetch', e => { const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url); if (u.origin !== self.location.origin || !u.pathname.startsWith(ROOT) || q.headers.has('range') || u.searchParams.has('nosw')) return; let p = decodeURIComponent(u.pathname.slice(ROOT.length)); if (p === 'files.json' || p === 'sw.js' || p.startsWith('reference/')) return; if (p === '' || p.endsWith('/')) p += 'index.html'; e.respondWith(answer(e, q, p)); });
