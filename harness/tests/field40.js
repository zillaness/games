// 40-car regression: 39 CPUs, Medium, 2 laps, every layout and model. You drive as a ghost alone at pace 0.97.
const out = [];
const LAYS = [['roval', 'roval'], ['roval', 'oval'], ['roval', 'fig8'], ['roval', 'short'], ['roval', 'infield'], ['track', 'full']];
for (const [mp, lay] of LAYS) for (const m of ['momentum', 'hybrid', 'tire', 'rally']) {
  paused = true;
  if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
  Object.assign(store.race, { layout: lay, qual: false, opp: 39, diff: 'med', laps: 2, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
  const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  let t = 0, steps = 0; const t0 = performance.now();
  while (t < 400 && !(car.fin != null && cpus.every(c => c.fin != null))) {
    const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; steps++; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
  }
  const ms = (performance.now() - t0) / steps * 4;
  const fin = cpus.filter(c => c.fin != null).length, resp = cpus.reduce((a, c) => a + (c.respawns || 0), 0);
  out.push([lay, m, 'rolling', RACE.rolling, 'finished', fin + '/39', 'respawns', resp, 'maxResp', Math.max(...cpus.map(c => c.respawns || 0)), 'ms/frame', ms.toFixed(2), 'race s', t.toFixed(0)].join(' '));
}
return out.join('\n');
