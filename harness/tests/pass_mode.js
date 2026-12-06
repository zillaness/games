// file: pass_mode.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-05
// last_updated: 2026-12-05
// description: v1.17 Passing mode: a scripted driver (the autopilot at window.PMARGS.pp of the CPU pace) runs a
//   Passing session; reports score, passes, re-passes, voids, hits, traffic respawns, sim cost, and checks the score
//   equals the sum of its events.
// ai_update: Update last_updated and version. Append changelog at bottom.
const A = Object.assign({ runs: [{ map: 'roval', model: 'hybrid' }], pp: 1, opts: {}, tmax: 400 }, window.PMARGS || {});
const out = [];
for (const r of A.runs) {
  paused = true; if (MAP !== r.map) setMap(r.map); if (MODE !== 'pass') setMode('pass'); if (P.key !== r.model) setModel(r.model);
  if (r.layout) store.race.layout = r.layout;
  Object.assign(store.pass, { limit: 'time', time: 180, laps: 5, n: 79, pace: 'mixed', fixed: 'med', def: 'some', contact: 'hits', drift: false, joker: false }, A.opts, r.opts || {});
  const pb0 = JSON.stringify(store.pb);
  leaveRun(); const tb = performance.now(); startGame(); paused = true; const setup = performance.now() - tb;
  const R = RACE.R, ai = newAI(A.pp, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  const evs = []; const pe = passEv; passEv = function (t, c) { evs.push(t); return pe(t, c); };
  let t = 0, steps = 0; const t0 = performance.now();
  while (t < A.tmax && RACE.phase === 'race') {
    const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, car.nb || [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; steps++; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
  }
  const ms = (performance.now() - t0) / (steps / 4);
  passEv = pe;
  const sum = evs.reduce((a, e) => a + (/^\+1 /.test(e) ? 1 : /^\+2 /.test(e) ? 2 : /^-1 /.test(e) ? -1 : /^-2 /.test(e) ? -2 : 0), 0) + (RACE.ps.joker || 0);
  const p = RACE.ps;
  out.push(r.map + '/' + (RACE.L.key) + ' ' + r.model + ' ' + JSON.stringify(r.opts || {}) + ': ' + cpus.length + ' cars, score ' + RACE.score + ' (events sum ' + sum + (sum === RACE.score ? ' ok' : ' MISMATCH') + ') passes ' + p.passes + ' re ' + p.re + ' voids ' + p.voids + ' hits ' + p.hits + ' drift ' + p.drift + ' | phase ' + RACE.phase + ' t ' + t.toFixed(0) + ' | traffic respawns ' + cpus.reduce((a, c) => a + (c.respawns || 0), 0) + ' | sim ' + ms.toFixed(2) + ' ms/frame, setup ' + (setup / 1000).toFixed(1) + ' s | your lap ' + (car.rt.lap));
  store.pb = JSON.parse(pb0);
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-05): Initial release (v1.17).
