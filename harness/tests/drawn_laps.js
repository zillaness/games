setMap('roval');
const out = {};
const mk = (k) => { const R0 = routeFor(RACE_LAYOUTS.roval.find(l => l.key === k)).R; edOpen(null); edPointer(R0.X[0], R0.Y[0], 'down'); for (let i = 3; i < R0.N + 40 && !ED.closed; i += 3) edPointer(R0.X[i % R0.N], R0.Y[i % R0.N], 'move'); edPointer(0,0,'up'); const key = edSave('D' + k); edExit(); return key; };
for (const m of ['momentum', 'hybrid']) for (const k0 of ['roval', 'infield']) {
  const kd = mk(k0);
  for (const k of [k0, kd]) {
    H_setup(k, m); const N = RACE.R.N; H_place(N - 150, RACE.plan[RACE.R.idx(-150)]);
    const T = []; let last = null;
    H_drive(null, t => T.length >= 3, 200, t => { const lap = Math.floor(car.rt.prog / N); if (last != null && lap > last) T.push(t); last = lap; });
    out[m + '.' + k0 + (k === k0 ? '' : '.drawn')] = [T[1] - T[0], T[2] - T[1]].map(v => +v.toFixed(2));
  }
}
return out;
