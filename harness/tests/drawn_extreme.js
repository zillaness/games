setMap('roval');
const base = (pts) => pts.map(p => routePt(p));
const line = (a, b, st = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st), o = []; for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); return o; };
const arc = (cx, cy, r, d0, d1, st = 3) => { const o = []; const n = Math.ceil(Math.abs(d1 - d0) / st); for (let k = 0; k <= n; k++) { const d = (d0 + (d1 - d0) * k / n) * Math.PI / 180; o.push([cx + r * Math.cos(d), cy + r * Math.sin(d)]); } return o; };
const CASES = {
  hairpin: [].concat(line([300, 160], [90, 160]), line([90, 160], [350, 30]), arc(350, 95, 65, -90, 90), line([350, 160], [300, 160])),
  smallLoop: [].concat(line([330, 160], [190, 160]), arc(190, 141.6, 18.4, 90, 270), line([190, 123.2], [250, 123.2]), arc(250, 141.6, 18.4, -90, 90), line([250, 160], [90, 160]), arc(90, 95, 65, 90, 270), line([90, 30], [350, 30]), arc(350, 95, 65, -90, 90), line([350, 160], [330, 160]))
};
const out = {};
for (const [name, bp] of Object.entries(CASES)) {
  const W = base(bp); edOpen(null); edPointer(W[0][0], W[0][1], 'down');
  for (let q = 1; q < W.length; q++) edPointer(W[q][0], W[q][1], 'move');
  edPointer(W[0][0], W[0][1], 'up');
  const o = { closed: ED.closed, len: Math.round(ED.len || 0), err: ED.err, warn: ED.warn, pieces: edPieces(ED.path).map(p => p[0] + (p[1] > 0 ? '+' : '-') + p[2].n) };
  if (ED.closed && !ED.err.length) {
    const k = edSave(name); edExit();
    for (const m of ['hybrid', 'momentum']) {
      H_setup(k, m, 'time', 'back', 7); car.ghost = 1e9; car.x = -3000; car.y = -3000;
      paused = false; started = true; let t = 0; const lap0 = Math.min(...cpus.map(c => c.rt.lap));
      while (t < 120) { simStep(STEP); t += STEP; car.x = -3000; car.y = -3000; car.vx = car.vy = 0; }
      o[m] = { cpuLaps: cpus.map(c => c.rt.lap - lap0), respawns: cpus.reduce((a, c) => a + (c.respawns || 0), 0), cuts: cpus.reduce((a, c) => a + (c.cutStats ? c.cutStats.cuts : 0), 0) };
    }
  } else edExit();
  out[name] = o;
}
return out;
