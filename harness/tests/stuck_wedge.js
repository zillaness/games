// file: stuck_wedge.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-08
// last_updated: 2026-12-08
// description: v1.20 stuck CPUs (standalone): a Stadium truck placed half on and half off the end of each ramp face (216 placements), run 15 s on its own; every case must drive out (30 m of progress) or be respawned.
// ai_update: Update last_updated and version. Append changelog at bottom.
setMap('stadium'); setMode('race'); setModel('truck');
Object.assign(store.race, { qual: false, opp: 1, diff: 'med', laps: 9, line: 'auto', you: 'off', start: 'standing' });
leaveRun(); beginRaceSession(); paused = true;
const R = RACE.R, out = [], c = cpus[0];
const near = (x, y) => { let b = 1e18, k = 0; for (let i = 0; i < R.N; i++) { const d = (R.X[i] - x) ** 2 + (R.Y[i] - y) ** 2; if (d < b) { b = d; k = i; } } return k; };
for (const f of TRK.faces) for (const end of [0, 1]) for (const off of [-1.5, 0, 1.5]) for (const back of [1.5, 3]) for (const turn of [-0.6, 0, 0.6]) {
  RACE.phase = 'race'; started = true; RACE.t = 0;
  const ex = end ? f.x2 : f.x1, ey = end ? f.y2 : f.y1, ux = (f.x2 - f.x1), uy = (f.y2 - f.y1), ul = Math.hypot(ux, uy);
  const x = ex + ux / ul * off * (end ? 1 : -1) - f.tx * back, y = ey + uy / ul * off * (end ? 1 : -1) - f.ty * back, th = Math.atan2(f.ty, f.tx) + turn;
  const i = near(x, y);
  car.x = -5000; car.y = -5000; car.vx = 0; car.vy = 0;
  c.x = x; c.y = y; c.th = th; c.vx = Math.cos(th) * 3; c.vy = Math.sin(th) * 3; c.w = 0; c.air = false; c.z = 0; c.onDeck = false; c.drop = 0; c.ghost = 0;
  c.rt = makeRouteState(i, 1); c.rt.prog = R.N + i; c.ai = newAI(0.95, c.rt); c.respawns = 0; c.noProg = 0; c.fin = null; c.alt = null; c.onAlt = null;
  let maxProg = 0, t = 0, jit = 0;
  for (; t < 15; t += STEP) { cpuStep(c, STEP, [c]); maxProg = Math.max(maxProg, c.rt.prog - (R.N + i)); if (c.respawns) break; }
  out.push({ f: f.kind + f.xk, end, off, back, turn, prog: maxProg, resp: c.respawns, noProg: c.noProg || 0, t: +t.toFixed(1) });
}
const bad = out.filter(o => !o.resp && o.prog < 30);
return { cases: out.length, respawned: out.filter(o => o.resp).length, byNoProg: out.filter(o => o.noProg).length, gotOut: out.filter(o => !o.resp && o.prog >= 30).length, bad: bad.slice(0, 10), badN: bad.length };
// CHANGELOG
// v1.0 (2026-12-08): Initial release (Sam's Stadium report).
