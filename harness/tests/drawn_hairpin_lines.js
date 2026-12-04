setMap('roval');
const line = (a, b, st = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st), o = []; for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); return o; };
const arc = (cx, cy, r, d0, d1, st = 3) => { const o = []; const n = Math.ceil(Math.abs(d1 - d0) / st); for (let k = 0; k <= n; k++) { const d = (d0 + (d1 - d0) * k / n) * Math.PI / 180; o.push([cx + r * Math.cos(d), cy + r * Math.sin(d)]); } return o; };
const LAYS = { fwd: [].concat(line([90, 160], [350, 30]), line([350, 30], [90, 30]), arc(90, 95, 65, 270, 90)), rev: [].concat(line([90, 30], [350, 30]), line([350, 30], [90, 160]), arc(90, 95, 65, 90, 270)) };
const ALL = {};
for (const [ln, LW] of Object.entries(LAYS)) {
const W = LW.map(p => routePt(p));
edOpen(null); edPointer(W[0][0], W[0][1], 'down'); for (let q = 1; q < W.length; q++) edPointer(W[q][0], W[q][1], 'move'); edPointer(W[0][0], W[0][1], 'up');
const key = edSave('HP' + ln); edExit();
const out = ALL[ln] = {};
for (const m of (window.HM || ['hybrid', 'momentum'])) {
  H_setup(key, m, 'time', 'back');
  const R = RACE.R, N = R.N;
  // apex: the sharpest turn on the route
  const cs = []; for (let i = 0; i < N; i++) { const a = R.idx(i - 10), b = R.idx(i + 10); cs.push(R.TX[a] * R.TX[b] + R.TY[a] * R.TY[b]); }
  const aps = []; for (let i = 0; i < N; i++) if (cs[i] < -0.3 && cs[i] <= Math.min(...[-30, -15, 15, 30].map(q => cs[R.idx(i + q)]))) if (!aps.some(a => Math.abs(a - i) < 100)) aps.push(i);
  const res = { aps: aps.length };
  for (const ap of aps) { const worst = cs[ap];
  const P = i => [R.X[R.idx(i)], R.Y[R.idx(i)]], tin = [R.TX[R.idx(ap - 30)], R.TY[R.idx(ap - 30)]], A = P(ap);
  const bis = [(R.X[R.idx(ap - 20)] + R.X[R.idx(ap + 20)]) / 2 - A[0], (R.Y[R.idx(ap - 20)] + R.Y[R.idx(ap + 20)]) / 2 - A[1]], bl = Math.hypot(...bis) || 1, inw = [bis[0] / bl, bis[1] / bl];
  const paths = {
    centre: null,
    tight: [[A[0] + inw[0] * 4, A[1] + inw[1] * 4]],
    apex8: [[A[0] + inw[0] * 8, A[1] + inw[1] * 8]],
    early: [[P(ap - 12)[0] + inw[0] * 10, P(ap - 12)[1] + inw[1] * 10]],
    wide: [[A[0] - inw[0] * 9, A[1] - inw[1] * 9]],
    overshoot: [[A[0] + tin[0] * 20 - inw[0] * 3, A[1] + tin[1] * 20 - inw[1] * 3]]
  };
  const rr = res['hp' + ap] = { turnDeg: Math.round(Math.acos(worst) * 180 / Math.PI) };
  paths.over40 = [[A[0] + tin[0] * 40 - inw[0] * 3, A[1] + tin[1] * 40 - inw[1] * 3]];
  for (const [nm, wp] of Object.entries(paths)) {
    const pth = wp ? H_pathRoute(H_cutPath(ap - 25, ap + 25, wp)) : null;
    const r = H_compare(pth || H_pathRoute(H_cutPath(ap - 25, ap + 25, [A])), ap - 150, ap + 150, 300);
    rr[nm] = (r.cut == null ? 'DNF' : r.cut) + (r.cuts ? ' CUT +' + r.pen.toFixed(1) : '');
  } }
  out[m] = res;
}
}
return ALL;
