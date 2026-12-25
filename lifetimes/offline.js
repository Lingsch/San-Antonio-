// Only register inside this game's directory. A wider worker may already
// control the tab, so navigator.serviceWorker.ready alone is insufficient.
export async function prepareOffline() {
  try {
    if (!globalThis.isSecureContext || !navigator.serviceWorker || new URL(location.href).searchParams.has('nosw')) return false;
    const scope = new URL('./', import.meta.url);
    const reg = await navigator.serviceWorker.register(new URL('worker.js', scope), {
      scope: scope.href, updateViaCache: 'none',
    });
    const worker = reg.installing || reg.waiting || reg.active;
    if (!worker) return false;
    return await new Promise(resolve => {
      const channel = new MessageChannel();
      const timeout = setTimeout(() => done(false), 45000);
      function done(ready) {
        clearTimeout(timeout);
        worker.removeEventListener('statechange', check);
        channel.port1.close();
        resolve(ready);
      }
      function check() {
        if (worker.state === 'redundant') return done(false);
        if (worker.state !== 'activated') return;
        worker.removeEventListener('statechange', check);
        channel.port1.onmessage = e => done(e.data === true);
        try { worker.postMessage('prepare-lifetimes', [channel.port2]); }
        catch { done(false); }
      }
      worker.addEventListener('statechange', check);
      check();
    });
  } catch {
    // Play online even when service workers or storage are disabled.
    return false;
  }
}
