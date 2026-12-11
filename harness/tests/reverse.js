// v1.20.1 Direction Reverse (prepend lib.js; window.RVARGS models/opp/laps): each Roval layout and the Drift Track, Normal and
// Reverse: the grid faces the route, the reversed route runs opposite the normal one, every car finishes, respawns, your cuts
// and wrong-way time (the scripted player drives as a ghost at pace 0.97).
const A = window.RVARGS || { models: ['hybrid', 'momentum'], opp: 7, laps: 2 };
const out = [];
const LAYS = [['roval', 'roval'], ['roval', 'oval'], ['roval', 'fig8'], ['roval', 'short'], ['roval', 'infield'], ['track', 'full']];
for (const [mp, lay] of LAYS) for (const m of A.models) for (const dir of ['fwd', 'rev']) {
  paused = true;
  if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
  Object.assign(store.race, { layout: lay, dir, qual: false, opp: A.opp, diff: 'med', laps: A.laps, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
  const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  const i0 = car.rt.i, face = Math.cos(car.th) * R.TX[i0] + Math.sin(car.th) * R.TY[i0];
  // against the normal route: nearest normal sample to our start, tangent dot
  store.race.dir = 'fwd'; const Rn = routeFor(raceLayout()).R; store.race.dir = dir;
  let bi = 0, bd = 1e18; for (let i = 0; i < Rn.N; i++) { const d = (Rn.X[i] - R.X[i0]) ** 2 + (Rn.Y[i] - R.Y[i0]) ** 2; if (d < bd) { bd = d; bi = i; } }
  const dot = R.TX[i0] * Rn.TX[bi] + R.TY[i0] * Rn.TY[bi];
  let t = 0, wrong = 0; const pen0 = penalties;
  while (t < 500 && !(car.fin != null && cpus.every(c => c.fin != null))) {
    const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    if (RACE.wrongT > 0) wrong += STEP;
  }
  const fin = cpus.filter(c => c.fin != null).length, resp = cpus.reduce((a, c) => a + (c.respawns || 0), 0);
  out.push([RACE.L.key, m, 'len', Math.round(R.len || R.N), 'face', face.toFixed(2), 'vsNormal', dot.toFixed(2), 'fin', fin + '/' + A.opp, 'you', car.fin != null ? 'fin' : 'DNF', 'resp', resp, 'pen', (RACE.pen || 0), 'wrong s', wrong.toFixed(1), 'cones', cones.length, 'race s', t.toFixed(0)].join(' '));
}
store.race.dir = 'fwd';
return out.join('\n');
