setMap('roval');
const line = (a, b, st = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st), o = []; for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); return o; };
const arc = (cx, cy, r, d0, d1, st = 3) => { const o = []; const n = Math.ceil(Math.abs(d1 - d0) / st); for (let k = 0; k <= n; k++) { const d = (d0 + (d1 - d0) * k / n) * Math.PI / 180; o.push([cx + r * Math.cos(d), cy + r * Math.sin(d)]); } return o; };
const LAYS = { sam: [].concat(line([90, 30], [350, 30]), line([350, 30], [90, 160]), arc(90, 95, 65, 90, 270)),
  fwd: [].concat(line([90, 160], [350, 30]), line([350, 30], [90, 30]), arc(90, 95, 65, 270, 90)) };
const out = {};
for (const [ln, LW] of Object.entries(LAYS)) {
  const W = LW.map(p => routePt(p)); edOpen(null); edPointer(W[0][0], W[0][1], 'down'); for (let q = 1; q < W.length; q++) edPointer(W[q][0], W[q][1], 'move'); edPointer(W[0][0], W[0][1], 'up');
  const drawnLen = Math.round(ED.len), key = edSave(ln); edExit();
  const o = out[ln] = { drawnLen };
  H_setup(key, 'hybrid', 'time', 'back');
  const R = RACE.R, N = R.N, ro = R.runoff || [];
  o.routeN = N; o.runoffPts = ro.length;
  o.conesNearRunoff = cones.filter(c => ro.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 12)).length;
  // seam: sharpest turn on the race route now
  let ap = 0, worst = 1; for (let i = 0; i < N; i++) { const a = R.idx(i - 10), b = R.idx(i + 10), c = R.TX[a] * R.TX[b] + R.TY[a] * R.TY[b]; if (c < worst) { worst = c; ap = i; } }
  o.seamTurn = Math.round(Math.acos(worst) * 180 / Math.PI);
  const tip = ro.length ? ro.reduce((b, q) => Math.hypot(q[0] - R.X[ap], q[1] - R.Y[ap]) > Math.hypot(b[0] - R.X[ap], b[1] - R.Y[ap]) ? q : b, ro[0]) : null;
  const clean = H_compare(H_pathRoute(H_cutPath(ap - 30, ap + 30, [[R.X[ap], R.Y[ap]]])), ap - 150, ap + 150, 300);
  o.seamLine = { t: clean.cut, cuts: clean.cuts, pen: clean.pen };
  { // Sam's line: leave leg 1 about 65 m before the drawn tip, straight across to leg 2
    let ti = 0, bd = 1e18; for (let i = 0; i < N; i++) { const d = (R.X[i] - tip[0]) ** 2 + (R.Y[i] - tip[1]) ** 2; if (d < bd) { bd = d; ti = i; } }
  }
  if (tip) { const r = H_compare(H_pathRoute(H_cutPath(ap - 30, ap + 30, [tip])), ap - 150, ap + 150, 300); o.toTip = { t: r.cut, cuts: r.cuts, pen: r.pen }; }
  for (const m of ['hybrid', 'momentum']) {
    H_setup(key, m, 'time', 'back', 7); car.ghost = 1e9; car.x = car.y = -3000; paused = false; started = true;
    let t = 0; const p0 = cpus.map(c => c.rt.prog); while (t < 90) { simStep(STEP); t += STEP; car.x = car.y = -3000; car.vx = car.vy = 0; }
    o[m] = { minMetres: Math.round(Math.min(...cpus.map((c, j) => c.rt.prog - p0[j]))), resp: cpus.reduce((a, c) => a + (c.respawns || 0), 0), cuts: cpus.reduce((a, c) => a + c.cutStats.cuts, 0) };
  }
}
return out;
