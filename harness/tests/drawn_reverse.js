setMap('roval');
const out = [];
for (const key of ['roval', 'oval', 'fig8', 'short', 'infield']) {
  const L = RACE_LAYOUTS.roval.find(l => l.key === key), R = routeFor(L).R;
  edOpen(null, key, true);
  const o = { key, closed: ED.closed, len: Math.round(ED.len), err: ED.err.filter(x => x !== 'open'), warn: ED.warn.length };
  const k = edSave(key + ' rev'); edExit();
  const RD = routeFor(RACE_LAYOUTS.roval.find(l => l.key === k)).R;
  // direction check: drawn tangent vs built tangent at matching points should be opposite
  let dots = 0, n = 0; for (let i = 0; i < RD.N; i += 25) { const b = nearestOnRoad(R, RD.X[i], RD.Y[i]); dots += RD.TX[i] * R.TX[b] + RD.TY[i] * R.TY[b]; n++; }
  o.meanDot = +(dots / n).toFixed(2); o.N = RD.N; o.builtN = R.N;
  // race it: 5 CPUs, Hybrid, 60 s
  H_setup(k, 'hybrid', 'time', 'back', 5); car.ghost = 1e9; car.x = car.y = -3000; paused = false; started = true;
  let t = 0; const p0 = cpus.map(c => c.rt.prog); while (t < 60) { simStep(STEP); t += STEP; car.x = car.y = -3000; car.vx = car.vy = 0; }
  o.cpuMetres = Math.round(Math.min(...cpus.map((c, j) => c.rt.prog - p0[j]))); o.resp = cpus.reduce((a, c) => a + (c.respawns || 0), 0);
  out.push(o);
}
return out;
