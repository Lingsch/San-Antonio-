// Run from a checkout with Playwright and Chromium installed.
const fs = require('fs'),
  path = require('path'),
  assert = require('assert'),
  { chromium } = require('playwright'),
  http = require('http');
const base = path.resolve(__dirname, '..'),
  srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://localhost'),
      f = path.join(base, u.pathname) + (u.pathname.endsWith('/') ? 'index.html' : '');
    if (!f.startsWith(base + '/') || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
      r.writeHead(404);
      return r.end();
    }
    r.writeHead(200, {
      'Content-Type':
        {
          '.js': 'text/javascript',
          '.html': 'text/html',
          '.css': 'text/css',
          '.json': 'application/json',
          '.webmanifest': 'application/manifest+json',
          '.png': 'image/png',
          '.webp': 'image/webp',
          '.svg': 'image/svg+xml',
        }[path.extname(f)] || 'application/octet-stream',
    });
    fs.createReadStream(f).pipe(r);
  });
// Use only a throwaway browser profile. No game save or report is uploaded.
const folder = (process.env.LIFE_TEST_OUT || fs.mkdtempSync(path.join(require('os').tmpdir(), 'sa-life-'))) + '/';
fs.mkdirSync(folder, { recursive: true });
(async () => {
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const url = 'http://127.0.0.1:' + srv.address().port + '/lifetimes/',
    errors = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 1360, height: 850 },
      hasTouch: true,
      acceptDownloads: true,
      reducedMotion: 'reduce',
    });
    const p = await context.newPage();
    p.on('pageerror', (e) => {
      errors.push(e);
      console.error('error', e.stack.slice(0, 560));
    });
    p.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
        console.log('console', msg.text().slice(0, 300));
      }
    });
    p.setDefaultTimeout(90000);
    const snap = async (f) => {
      await p.waitForTimeout(130);
      await p.screenshot({ path: folder + f + '.png' });
      await width(f);
    };
    const click = async (t) =>
      p
        .getByRole('button', { name: t, exact: typeof t === 'string' })
        .first()
        .click();
    const width = async (f) => {
      const w = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (w > 1) throw Error(f + ' overflow ' + w);
    };
    const touch = async (w, h) => {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => window.scrollTo(0, 0));
    };
    const choose = async () => p.locator('.answer:enabled').first().click();
    const clear = async () => {
      let i = 0;
      while ((await p.locator('.answer:enabled').count()) && i++ < 5) await choose();
    };
    const state = async () =>
      p.evaluate(
        () =>
          Object.keys(localStorage)
            .filter((k) => k.startsWith('two-one-oh.lifetimes.'))
            .map((k) => JSON.parse(localStorage[k]))
            .sort((a, b) => b.time - a.time)[0].game,
      );
    await p.addInitScript(() => {
      if (!sessionStorage.getItem('initialized')) {
        crypto.getRandomValues = (x) => {
          x[0] = 83927;
          return x;
        };
        sessionStorage.setItem('initialized', 'yes');
      }
    });
    await p.goto(new URL('../', url).href);
    await snap('three');
    await touch(390, 844);
    await snap('threePhone');
    await touch(1360, 850);
    await p.locator('[href="lifetimes/"]').click();
    await p.waitForSelector('.start');
    await snap('cover');
    await touch(844, 390);
    await snap('sidecover');
    await touch(390, 844);
    await snap('phone');
    await click('Life challenges');
    await p.locator('summary').first().click();
    await snap('challenge');
    await click('Back');
    await click(/Start a life/);
    await snap('new');
    await p.fill('#first', 'Casey');
    await p.fill('#last', 'Mercado');
    await click('Begin my life');
    await p.waitForSelector('#viewNote[hidden]', { state: 'attached' });
    await click('Pause');
    await snap('first');
    await touch(1366, 875);
    await snap('large');
    await touch(390, 844);
    await choose();
    await snap('after');
    await click('People');
    await snap('people');
    await p.locator('.contact').first().click();
    await snap('relative');
    await p.locator('.choice:enabled').first().click();
    await click('School');
    await click(/School and training/);
    await p.locator('.choice:enabled').first().click();
    await click('Activities');
    await p.locator('.choice:enabled').first().click();
    await snap('spent');
    assert.equal((await state()).actions, 3);
    await click('Activities');
    await p.locator('.choice:enabled').first().click();
    assert.equal((await state()).actions, 4);
    await click(/Age up/);
    await snap('second');
    await clear();
    assert.equal((await state()).age, 1);
    await click('Play ahead');
    await click(/Next stage/);
    await p.locator('dialog button[value=yes]').click();
    assert.equal((await state()).age, 3);
    await click('Undo last move');
    assert.equal((await state()).age, 1);
    await click('Play ahead');
    await click(/Through old age/);
    await p.locator('dialog button[value=yes]').click();
    await snap('final');
    assert((await state()).ended);
    const report = p.waitForEvent('download');
    await click('Save report');
    const doc = await report;
    await doc.saveAs(folder + 'report.html');
    assert(fs.readFileSync(folder + 'report.html', 'utf8').includes('Casey Mercado'));
    await click(/Continue family|Start another life/);
    await snap('legacy');
    if (await p.locator('#continue .contact').count()) {
      await p.locator('#continue .contact').first().click();
      await p.locator('dialog button[value=yes]').click();
      assert.equal((await state()).generation, 2);
      await snap('carried');
      await clear();
    }
    await click('Menu and saves');
    await snap('menu');
    await click(/Extra choice hints/);
    await click(/New life/);
    await p.selectOption('#bg', 'pilot');
    await p.locator('#past summary').click();
    await p.selectOption('#q0', { index: 1 });
    await click('Begin my life');
    await click('Pause');
    await snap('pilot');
    await clear();
    await click('Work');
    await snap('work');
    await click(/Career paths/);
    await p.fill('#filter', 'Medicine');
    await p.locator('.job').first().click();
    await click(/Track this career/);
    await snap('plan');
    await click('People');
    await click(/Family album/);
    await snap('family');
    await click('Activities');
    await click(/Family kitchen/);
    await snap('kitchen');
    await p.locator('.sheet > .row').first().click();
    await snap('recipe');
    await click(/Try the recipe/);
    await click('Activities');
    await click(/Around San Antonio/);
    await p.locator('summary').first().click();
    await snap('festival');
    await p.locator('.choice:enabled').first().click();
    await click('Money');
    await click(/My will/);
    await snap('will');
    await click(/Leave a letter/);
    await p.fill('#reply', 'Keep the recipe safe.');
    await p.locator('dialog button[value=yes]').click();
    await click(/Leave a scholarship/);
    assert.equal((await state()).letter, 'Keep the recipe safe.');
    await click(/Age up/);
    await clear();
    await click('Journal');
    await click(/Year by year/);
    await click(/Earlier/);
    await snap('years');
    await click('Work');
    await click(/Career paths/);
    await snap('jobs');
    await p.fill('#filter', 'doctor');
    await p.fill('#filter', '');
    await p.locator('#only').check();
    await p.locator('.job').first().click();
    await snap('ladder');
    await p.locator('.choice:enabled').first().click();
    await p.locator('dialog button[value=yes]').click();
    await click('Activities');
    await click(/Pets/);
    await click(/Adopt a dog/);
    await p.fill('#reply', 'Luna');
    await p.locator('dialog button[value=yes]').click();
    assert.equal((await state()).pets[0].name, 'Luna');
    await click('Money');
    await snap('money');
    await click(/Move or buy/);
    await p.selectOption('#district', 'Southtown');
    await snap('move');
    await click('Journal');
    await click(/Add note/);
    await p.fill('#reply', 'I <love> this place.');
    await p.locator('dialog button[value=yes]').click();
    await snap('note');
    await click('Menu and saves');
    await click(/Saved lives/);
    await snap('shelf');
    await click(/Completed lives/);
    await snap('collection');
    await click('Back');
    const file = p.waitForEvent('download');
    await click('Export');
    const down = await file;
    await down.saveAs(folder + 'save.json');
    await p.locator('#import').setInputFiles(folder + 'save.json');
    await p.waitForSelector('#screen');
    const offline = await p.evaluate(async () => [
      await caches.keys(),
      navigator.serviceWorker.controller?.scriptURL,
    ]);
    console.log('offline', offline);
    await context.setOffline(true);
    await p.reload({ waitUntil: 'domcontentloaded', timeout: 8000 });
    await p.waitForSelector('.start');
    await click(/Continue/);
    assert.equal((await state()).pets[0].name, 'Luna');
    await p.waitForSelector('#viewNote[hidden]', { state: 'attached' });
    await touch(320, 650);
    for (const t of ['Work', 'People', 'Activities', 'Money', 'Journal', 'Life']) {
      await click(t);
      await width(t);
    }
    await touch(844, 390);
    await snap('land');
    await touch(320, 650);
    await snap('small');
    await context.setOffline(false);
    await click('Menu and saves');
    await click(/Life challenges/);
    await p.locator('summary').last().click();
    await click('Start at age 0');
    await clear();
    assert.equal((await state()).target, 'doctor');
    await snap('challenge-start');
    // New mobile controls and a read-only, synthetic free-roam slot.
    await click('Menu and saves');
    await click(/Title screen/);
    await p.evaluate(async () => {
      const { lookOf, outfitOf } = await import('../people/look.js');
      const person = {
        id: 'you',
        sex: 'm',
        name: 'Remy Alvarez',
        first: 'Remy',
        last: 'Alvarez',
        age: 32,
        b: 'hispanic',
      };
      person.look = lookOf(13, person);
      person.wear = outfitOf(13, person);
      const data = JSON.stringify({
        clock: 435,
        players: [{ id: 'you', person }],
        two: {
          p: {
            you: {
              bg: 'doctor',
              bank: { bal: 2400 },
              cash: 620,
              jobs: [{ job: 'doctor', rank: 1, week: 40, perf: 73 }],
            },
          },
        },
      });
      await new Promise((resolve, reject) => {
        const req = indexedDB.open('san-antonio-3d', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('saves', { keyPath: 'id' });
        req.onerror = reject;
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('saves', 'readwrite');
          tx.objectStore('saves').put({
            game: 'twooneoh',
            id: 'twooneoh/test',
            name: 'Remy test',
            note: 'A local copy',
            t: Date.now(),
            data,
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      });
    });
    await click('Saved lives');
    await click(/Copy from Two-One-Oh/);
    await click(/Remy test/);
    await click('Pause');
    assert.equal((await state()).name, 'Remy Alvarez');
    assert.equal((await state()).career.job, 'doctor');
    await p.waitForSelector('#viewNote[hidden]', { state: 'attached' });
    await snap('copy');
    await click('Add action');
    await click('Queue Cook a meal');
    await click('Queue Go to bed');
    await click('Done');
    assert.equal((await state()).day.queue.length, 2);
    await click('Move up · Go to bed');
    assert.equal((await state()).day.queue[0].id, 'sleep');
    await click('Remove · Go to bed');
    await click('Finish now');
    assert.equal((await state()).day.current.id, 'cook');
    await click(/Daily routine/);
    await p.selectOption('#repeatwhat', 'music');
    await p.selectOption('#repeatdays', 'weekend');
    await click('Add to routine');
    await click(/Drop-in invitations/);
    const rule = (await state()).day.repeat[0];
    assert.equal(rule.id, 'music');
    assert.equal(rule.days, 'weekend');
    await snap('repeats');
    await click('Done');
    await click('Large view');
    await click('Exit large view');
    await click('Speed 24×');
    await p.waitForFunction(
      () =>
        Object.keys(localStorage)
          .filter((k) => k.startsWith('two-one-oh.lifetimes.'))
          .map((k) => JSON.parse(localStorage[k]).game)
          .some((g) => g.name === 'Remy Alvarez' && g.day.actions >= 4),
      null,
      { timeout: 75000 },
    );
    await click('Pause');
    await snap('auto');
    assert(await p.locator('#viewNote').isHidden());
    console.log(
      'PASS copy, queued actions, reordering, routines, automatic playback, speed, camera and paid shift controls',
    );

    console.log(
      'PASS mobile and desktop, snapshots, job changes, annual actions, aging, undo, family, report and file, pet, journal, saves, export, import, offline. Errors',
      errors.length,
    );
    assert(!errors.length);
  } catch (error) {
    console.error(error.message.slice(0, 640), error.stack.split('\n').at(-1));
    process.exitCode = 1;
    const p = browser.contexts()[0]?.pages()[0];
    if (p) await p.screenshot({ path: folder + 'failure.png' });
  } finally {
    await browser.close();
    srv.close();
  }
})();
