setMap('roval');
const R0 = routeFor(RACE_LAYOUTS.roval.find(l => l.key === 'roval')).R;
edOpen(null); edPointer(R0.X[0], R0.Y[0], 'down'); for (let i = 3; i < R0.N + 40 && !ED.closed; i += 3) edPointer(R0.X[i % R0.N], R0.Y[i % R0.N], 'move'); edPointer(0,0,'up');
const key = edSave('DR'); edExit();
const out = {};
for (const k of ['roval', key]) {
  H_setup(k, 'momentum', 'time', 'back');
  const R = RACE.R, N = R.N; let best = null;
  for (let a = 0; a < N; a += 10) for (let d = 300; d < 700; d += 10) { const b = (a + d) % N, ch = Math.hypot(R.X[a] - R.X[b], R.Y[a] - R.Y[b]); if (ch < 135 && (!best || d - ch > best.g)) best = { a, b: a + d, g: Math.round(d - ch), ch: Math.round(ch) }; }
  // same physical place on both routes: map the built-in cut to this route by position
  if (k !== 'roval') { const A = out.roval.at, ia = nearestOnRoad(R, A[0], A[1]), ib = nearestOnRoad(R, A[2], A[3]); best = { a: ia, b: ib < ia ? ib + N : ib, g: best.g, ch: best.ch }; }
  const r = H_compare(H_pathRoute(H_cutPath(best.a, best.b)), best.a - 60, best.b + 120, 300);
  out[k === 'roval' ? 'roval' : 'drawn'] = Object.assign(r, { at: [R.X[R.idx(best.a)], R.Y[R.idx(best.a)], R.X[R.idx(best.b)], R.Y[R.idx(best.b)]].map(Math.round), skip: best.b - best.a, ch: best.ch });
}
return out;
