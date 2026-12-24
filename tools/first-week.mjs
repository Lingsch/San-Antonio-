// TOUCH=1 UA=iPhone node tools/shot.mjs "twooneoh/?nosync&nosw&still&tex=128" 844x390 /tmp/life tools/first-week.mjs
// Isolated browser. All choices and saves go through touch events. With &still,
// advance the renderer between taps without burning real time through each day.
import assert from 'node:assert/strict';
export default [{ name: 'week', async interact(page) {
  const tap = text => page.getByText(text, { exact: true }).last().tap({ timeout: 15000 });
  const frame = (n = 1) => page.evaluate(n => { while (n--) sa.frame(1 / 30); }, n);
  const thumb = async label => {
    await page.locator('[aria-label="' + label + '"]').tap({ timeout: 15000 });
    await frame();
  };
  const read = () => page.evaluate(() => {
    const m = two.mine('you');
    return [Math.floor(sa.S.clock / 1440) + 1, m.cash, m.bank.bal, m.home, m.bg, m.stats.spent];
  });
  await tap('A new life');
  await tap('Just out of the Air Force');
  for (const answer of ['I kept aircraft running.', 'My time was up.', 'I owe him.']) {
    await tap('Next');
    await tap(answer);
  }
  for (let i = 0; i < 3; i++) await tap('Next');
  await tap('Begin');
  await page.waitForTimeout(2100);
  for (let i = 0; i < 30 && !await page.evaluate(() => sa.X.live); i++) {
    await frame();
    await page.waitForTimeout(220);
  }
  await frame(3);
  await tap('Get up');
  await page.waitForTimeout(650);
  const viz = await page.evaluate(() => { sa.sim(2); return sa.G.low && navigator.maxTouchPoints > 0; });
  assert.ok(viz, 'Use TOUCH=1 UA=iPhone');
  await frame(3);
  const first = await read();
  assert.equal(first[0], 29);
  for (let n = 1; n <= 7; n++) {
    await thumb('Phone');
    await tap('Lists');
    await tap('Let the days go by');
    await tap('Until tomorrow morning');
    try { await page.getByText('1 day later', { exact: true }).waitFor({ timeout: 20000 }); }
    catch (e) {
      console.error('Day', n, await read(), await page.locator('body').innerText());
      throw e;
    }
    const day = await read();
    console.log('Morning', n, day[0], day[1]);
    assert.equal(day[0], first[0] + n);
    assert.equal(day[1], first[1] - 10 * n);
    await tap('Go on');
    await page.waitForTimeout(250);
    await frame();
  }
  const end = await read();
  await page.waitForFunction(async () => (await sa.Save.list()).some(s => s.auto && Math.floor(s.clock / 1440) === 35));
  await thumb('Menu');
  await tap('Saves');
  await tap('Save now');
  await page.waitForFunction(async () => (await sa.Save.list()).some(s => !s.auto));
  const load = async (index, day) => {
    await page.locator('#usav .s .r button.pri').nth(index).tap();
    await page.waitForFunction(d => Math.floor(sa.S.clock / 1440) + 1 === d && !sa.G.menu, day);
    await page.waitForTimeout(1800);
    await frame(3);
  };
  await load(-1, 34);
  assert.equal((await read())[1], first[1] - 50);
  await page.evaluate(() => sa.sim(2));
  await frame(2);
  await thumb('Menu');
  await tap('Saves');
  await load(0, 36);
  assert.deepEqual(await read(), end);
  assert.equal(await page.evaluate(() => sa.G.errors || 0), 0);
  return { days: end[0] - first[0], meals: first[1] - end[1], cash: end[1], bank: end[2], reloaded: true };
} }];
