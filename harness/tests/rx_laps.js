// file: rx_laps.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-04
// last_updated: 2026-12-04
// description: v1.16 solo CPU laps on the rally maps per physics model (main route, and each alt's variant):
//   lap times, respawns, off-track metres by route section, worst landing. Used to tune kDirt / kDirtB.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.RLARGS = { maps, models, laps: 3, pace: 1, T: { kDirt, kDirtB } (overrides) }
const A = Object.assign({ maps: ['rx', 'rxc'], models: ['momentum', 'hybrid', 'tire', 'rally'], laps: 3, pace: 1, T: null, variants: true }, window.RLARGS || {});
const out = [];
for (const mp of A.maps) for (const m of A.models) {
  paused = true;
  if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
  Object.assign(store.race, { qual: false, opp: 3, diff: 'med', laps: 5, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true;
  const To = A.T && (A.T[m] || A.T);
  const T = Object.assign({}, RACE.T, To || {});
  const ways = [{ name: 'main', R: RACE.R, line: RACE.line, A: null }].concat(A.variants && RACE.alts ? RACE.alts.map(x => ({ name: x.kind, R: x.V, line: x.line, A: x })) : []);
  for (const w of ways) {
    const plan = speedPlan(w.line, T), sR = RACE.R, sL = RACE.line, sPh = RACE.phase;
    let res;
    try {
      RACE.R = w.R; RACE.line = w.line; RACE.phase = 'sim'; RACE.alts = null;
      const c = makeCar(0, 0, 0), R = w.R, i0 = R.idx(R.N - 150);
      c.def = CAR; c.P = Object.assign({}, RACE.phys); c.ghost = 0; c.sim = true; c.line = w.line; c.plan = plan; c.T = T;
      placeOnRoute(c, i0, w.line.O[i0]); const v0 = Math.min(25, plan[i0]); c.vx = Math.cos(c.th) * v0; c.vy = Math.sin(c.th) * v0;
      c.rt = makeRouteState(i0, 0); c.ai = newAI(A.pace, c.rt); c.landMis = [];
      let t = 0, t0 = null; const laps = [], off = new Map();
      while (t < 200 * A.laps && laps.length < A.laps) {
        cpuStep(c, STEP, [c]); t += STEP;
        if (c.offTrack && !c.air) { const b = Math.floor(c.rt.i / 50) * 50; off.set(b, (off.get(b) || 0) + c.speed * STEP); }
        if (c.lastCross === 1) { if (t0 != null) laps.push(+(t - t0).toFixed(2)); t0 = t; }
      }
      const offs = [...off.entries()].filter(e => e[1] > 3).map(e => e[0] + ':' + Math.round(e[1])).join(' ');
      res = w.name + ' laps ' + laps.join(' ') + ' | resp ' + (c.respawns || 0) + ' | worst landing ' + Math.round(Math.max(0, ...c.landMis) * 57.3) + ' | off ' + offs;
    } finally { RACE.R = sR; RACE.line = sL; RACE.phase = sPh; RACE.alts = routeFor(RACE.L).alts || null; }
    out.push(mp + ' ' + m + ' ' + res);
  }
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-04): Initial release (v1.16 rally map tuning).
