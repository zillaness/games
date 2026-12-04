setMap('roval');
const out = [];
for (const key of ['roval', 'oval', 'fig8', 'short', 'infield']) {
  const L = RACE_LAYOUTS.roval.find(l => l.key === key), R = routeFor(L).R;
  edOpen(null);
  edPointer(R.X[0], R.Y[0], 'down');
  for (let i = 3; i < R.N + 40 && !ED.closed; i += 3) { const j = i % R.N; edPointer(R.X[j], R.Y[j], 'move'); }
  edPointer(R.X[0], R.Y[0], 'up');
  if (!ED.closed) edCloseLoop();
  const o = { key, builtN: R.N, closed: ED.closed, len: Math.round(ED.len), err: ED.err, warn: ED.warn, pieces: edPieces(ED.path).length };
  if (ED.closed && !ED.err.length) {
    const k = edSave('Drawn ' + key); const D = RACE_LAYOUTS.roval.find(l => l.key === k), RD = routeFor(D).R;
    o.drawnN = RD.N; o.startDist = Math.round(Math.hypot(RD.X[0] - D.startW[0], RD.Y[0] - D.startW[1]));
    // max distance of drawn route from built route
    let mx = 0; for (let i = 0; i < RD.N; i += 5) { const b = nearestOnRoad(R, RD.X[i], RD.Y[i]); mx = Math.max(mx, Math.hypot(R.X[b] - RD.X[i], R.Y[b] - RD.Y[i])); }
    o.maxDev = +mx.toFixed(2);
  }
  edExit();
  out.push(o);
}
return out;
