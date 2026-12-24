// Walk both sides of every handoff, including timeout branches, with saved
// flags re-loaded at each choice. Exhaustion catches paths a random walk misses.
export default async ({ ok, I }) => {
  const { ACT3A } = await I('twooneoh/js/acts9.js'), { ACT3B } = await I('twooneoh/js/acts10.js');
  const { ACT4, YARD } = await I('twooneoh/js/acts11.js');
  const { ROUTES } = await I('twooneoh/js/yardroutes.js');
  const val = (v, f) => typeof v === 'function' ? v(f) : v;
  const failures = new Set(), meetings = new Set(), setups = new Set(), checks = new Set();
  let calls = 0, endings = 0, offered = 0;
  function expect(test, label) { if (!test) failures.add(label); }
  for (const [id, old] of Object.entries({ ...ACT3A, ...ACT3B })) {
    const D = ACT4[id], last = old.steps.at(-1), r = ROUTES[id];
    const choices = val(last.opts, {}).map(q => q.fx).concat(last.miss);
    for (const c of choices) {
      const act3 = c.f.act3, m = D.steps[0].scene({ act3 });
      expect(r.back[act3] && m[0][1] === r.back[act3] && m[0][0] === r.who, id + ' misplaced callback ' + act3);
      calls++;
    }
    const dock = D.steps.find(s => s.id === 'd_dock'), match = D.steps.find(s => s.paper);
    expect(dock.at === YARD && match.at === YARD, 'Different rail yards');
    meetings.add(r.who);
    const truck = match.paper.hint.match(/Truck (\d+)/)[1];
    const answers = match.paper.rows.map((row, j) => {
      const correct = row[2] === 'Truck ' + truck && parseInt(row[3]) === 5 && parseInt(row[3].split(':')[1]) > 10;
      expect(match.opts[j].t.includes('slip ' + row[0]) && (match.opts[j].v === 'match') === correct, id + ' misleading receipt');
      return correct;
    });
    expect(answers.filter(Boolean).length === 1, id + ' ambiguous match');
    setups.add(answers.indexOf(true));
    const outcomes = new Set();
    function walk(i, f) {
      const s = D.steps[i];
      if (!s) { failures.add(id + ' ran out of scenes'); return; }
      if (s.if && !s.if(f)) return walk(i + 1, f);
      const opts = val(s.opts, f).filter(o => o.if === undefined || o.if);
      if (s.id === 'd_sale') {
        offered++;
        const has = k => opts.some(o => o.v === k);
        const extra = ['crew', 'book'].includes(f.dProof);
        expect(has('pay') === (extra || f.dSlip === 'match'), 'Pay without proof or no remedy');
        expect(has('press') === (f.dProof === 'book' && !!f.dPrint), 'Publication without permission');
        expect(has('co_op') === (extra && f.dLend === 'yes'), 'Lease without neighbors or witness');
        expect(has('office') && has('hand'), 'Missing fallback at sale');
        if (f.dSlip !== 'match' && has('pay')) checks.add(f.dProof);
      }
      if (s.days) opts.push({ v: 'missed', fx: s.miss });
      for (const o of opts) {
        const flags = { ...f, ...o.fx?.f }, fx = { ...o.fx, ...val(s.then, flags) };
        if (!fx.end) { walk(i + 1, JSON.parse(JSON.stringify(flags))); continue; }
        expect(fx.f.act4 === fx.yard && !!fx.yard, 'Ending does not match yard');
        expect(fx.yard === 'office' ? fx.money === 240 : !fx.money, 'Incorrect signing pay');
        if (o.v === 'missed') expect(fx.yard === 'gone', 'Free job after deadline');
        outcomes.add(fx.yard); endings++;
      }
    }
    walk(0, {});
    expect([...outcomes].sort().join() === 'co_op,gone,office,pay,press', id + ' missing a resolution');
  }
  ok('All 48 final decisions and 12 missed meetings carry through the right contact', calls === 60 && meetings.size === 12 && !failures.size, [...failures]);
  ok('Receipts have one correct answer, rotate positions, and can be rescued by either source', setups.size === 3 && checks.size === 2 && !failures.size, [...failures]);
  ok('Yard access, consent, missed deadlines and pay agree on every path', endings > 1000 && offered > 200 && !failures.size, { endings, offered, failures: [...failures] });
};
