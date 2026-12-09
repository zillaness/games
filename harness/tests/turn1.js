// Turn 1: you start last (standing, 7 CPUs, Medium, no best lap), autopilot at pace 0.97.
// Counts starts where a CPU hits you (closing speed > 1.2 m/s) in the first 15 s of the race, and CPU-CPU hits.
const A3 = window.T3ARGS || { models: ['momentum', 'hybrid', 'tire', 'rally'], n: 20, lay: 'roval' };
const MK = A3.map || 'roval', LY = MK === 'roval' ? A3.lay : MK;     // v1.20: any race map (trucks: stadium, shore)
if (A3.car) { setCar(A3.car); store.airCtl = 'easy'; }
const orig = carContact; let LOG = null;
carContact = function (a, b, o) { const v = orig(a, b, o); if (LOG && v > 1.2 && RACE.phase === 'race' && RACE.t < 15) { if (a === car || b === car) LOG.me++; else LOG.cc++; } return v; };
const out = [];
for (const m of A3.models) {
  let hitStarts = 0, me = 0, cc = 0, spins = 0;
  for (let k = 0; k < A3.n; k++) {
    paused = true;
    if (MAP !== MK) setMap(MK); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
    Object.assign(store.race, { layout: LY, qual: false, opp: 7, diff: 'med', laps: 3, line: 'auto', you: 'off', start: 'standing' });
    if (store.rb) for (const k of Object.keys(store.rb)) if (k.startsWith(MK + '.') || k.startsWith(MK + '~')) delete store.rb[k];
    leaveRun(); beginRaceSession(); paused = true;
    const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
    LOG = { me: 0, cc: 0 };
    let t = 0;
    while (t < 20 && !(RACE.phase === 'race' && RACE.t > 15)) {
      const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order.length ? RACE.order : [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
      simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    }
    if (LOG.me) hitStarts++; me += LOG.me; cc += LOG.cc; spins += cpus.reduce((a, c) => a + (c.respawns || 0), 0);
    LOG = null;
  }
  out.push(m + ' starts with a CPU hit on you: ' + hitStarts + '/' + A3.n + ', hits on you ' + me + ', CPU-CPU hits ' + cc + ', CPU respawns ' + spins);
}
return out.join('\n');
