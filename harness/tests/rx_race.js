// file: rx_race.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-04
// last_updated: 2026-12-04
// description: v1.16 rallycross races: full races on Rallycross and RX Crossover per physics model, with the
//   autopilot as you; per CPU joker count, joker lap, shortcut uses, respawns, cuts, worst landing, finish.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.RRARGS = { maps: ['rx', 'rxc'], models: [...], opp: 7, laps: 5, diff: 'med', tmax: 900 }
const A = Object.assign({ maps: ['rx', 'rxc'], models: ['momentum', 'hybrid', 'tire', 'rally'], opp: 7, laps: 5, diff: 'med', tmax: 900, start: 'standing' }, window.RRARGS || {});
const out = [];
for (const mp of A.maps) for (const m of A.models) {
  paused = true;
  if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
  Object.assign(store.race, { qual: false, opp: A.opp, diff: A.diff, laps: A.laps, line: 'auto', you: 'off', start: A.start });
  leaveRun(); const t0 = performance.now(); beginRaceSession(); paused = true;
  const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  const use = new Map(); for (const c of cpus) use.set(c, { joker: 0, short: 0, jLap: null, was: null });
  let t = 0;
  while (t < A.tmax && cpus.some(c => c.fin == null)) {
    const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order.length ? RACE.order : [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    if (finished) { car.fin = car.fin || RACE.t; }
    for (const c of cpus) {
      const u = use.get(c), k = c.onAlt ? c.onAlt.A.kind : null;
      if (k && k !== u.was) { u[k]++; if (k === 'joker') u.jLap = c.rt.lap; }
      u.was = k;
    }
  }
  const rows = cpus.map(c => { const u = use.get(c), lm = c.landMis || []; return { pers: c.pers, jk: c.jokers, jkLap: c.jkLap, jkAt: u.jLap, sc: u.short, resp: c.respawns || 0, cuts: c.cutStats.cuts, pen: c.rt.pen || 0, land: lm.length ? Math.round(Math.max(...lm) * 57.3) : 0, lands: lm.length, fin: c.fin == null ? null : +c.fin.toFixed(1) }; });
  const bad = rows.filter(r => r.jk !== 1).length, resp = rows.reduce((a, r) => a + r.resp, 0), cuts = rows.reduce((a, r) => a + r.cuts, 0);
  const worst = Math.max(...rows.map(r => r.land)), unfin = rows.filter(r => r.fin == null).length;
  out.push(mp + ' ' + m + ': ' + ((performance.now() - t0) / 1000).toFixed(0) + 's wall, t ' + t.toFixed(0) + ' | joker != 1: ' + bad + ' | respawns ' + resp + ' | cuts ' + cuts + ' | worst landing ' + worst + ' deg | unfinished ' + unfin + ' | shortcut uses ' + rows.reduce((a, r) => a + r.sc, 0));
  if (A.detail) out.push(JSON.stringify(rows));
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-04): Initial release (v1.16 rallycross races).
