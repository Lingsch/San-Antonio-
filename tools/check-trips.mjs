// node tools/shot.mjs "twooneoh/?test&tex=128" 844x390 /tmp/trips tools/check-trips.mjs
// Both arrivals used to unload the other one's squares until the minute timeout.
export default [{ name: 'overlap', noshot: true, run: async () => {
  const a = [-190, 250], b = [2400, 1200];
  const t = performance.now(), progress = [], finish = [];
  const trip = (p, i) => sa.arrive(...p, 0, () => {
    if (progress.at(-1) !== i) progress.push(i);
  }, { quick: true }).then(() => finish.push(i));
  await Promise.all([trip(a, 1), trip(b, 2)]);
  const ms = Math.round(performance.now() - t), pending = sa.Stream.pending();
  if (progress.join() !== '1,2' || finish.join() !== '1,2' || ms >= 60000 ||
      Object.values(pending).some(q => q.length) || !sa.Squares.size ||
      Math.hypot(sa.P.x - b[0], sa.P.z - b[1]) > 1) throw Error(JSON.stringify({ progress, finish, ms, pending }));
  // A throwing progress callback must release the queue for the next caller.
  const error = new Error('bad progress');
  const broken = sa.arrive(...b, 0, () => { throw error; }).catch(e => e);
  const next = sa.arrive(...b, 0, null, { quick: true });
  if (await broken !== error) throw Error('Did not report the failed arrival');
  await next;
  return { ms, finish, pending, squares: sa.Squares.size };
} }];
