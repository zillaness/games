// Alien check (standalone; window.AAARGS runs [[map, layout, model, car]] / opp / laps / diff): a CPU race at the level with the
// scripted player as a ghost. Finishers, respawns, off-road seconds per car, the best and the slowest car's best lap, and
// what the level says (pace, power, edge).
const A = Object.assign({ runs: [['roval', 'roval', 'hybrid', 'fd'], ['roval', 'oval', 'hybrid', 'fd'], ['roval', 'infield', 'hybrid', 'fd'], ['roval', 'fig8', 'tire', 'fd'], ['roval', 'roval', 'tire', 'fd'], ['roval', 'roval', 'momentum', 'fd'], ['track', 'full', 'hybrid', 'fd'], ['track', 'full', 'momentum', 'fd'], ['rx', 'rx', 'rally', 'rsedan'], ['rxc', 'rxc', 'rally', 'rsedan'], ['stadium', 'stadium', 'truck', 'truck'], ['shore', 'shore', 'truck', 'truck']], opp: 7, laps: 3, diff: 'alien' }, window.AAARGS || {});
const out = [];
for (const [mp, lay, m, cr] of A.runs) {
  paused = true; if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); setCar(cr); if (P.key !== m) setModel(m); store.airCtl = 'easy';
  Object.assign(store.race, { layout: lay, qual: false, opp: A.opp, diff: A.diff, laps: A.laps, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
  const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  let t = 0, off = 0, hits = 0; const cc0 = carContact; carContact = function (a, b, o) { const v = cc0(a, b, o); if (v > 1.2) hits++; return v; };
  while (t < 600 && !(car.fin != null && cpus.every(c => c.fin != null))) {
    const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    for (const c of cpus) if (c.offTrack && c.fin == null) off += STEP;
  }
  carContact = cc0;
  const bests = cpus.map(c => c.best || 999).sort((a, b) => a - b), d = RACE.diff;
  out.push([mp, lay, m, 'fin', cpus.filter(c => c.fin != null).length + '/' + A.opp, 'resp', cpus.reduce((a, c) => a + (c.respawns || 0), 0), 'off/car', (off / A.opp).toFixed(1), 'hits', hits, 'best', bests[0].toFixed(2), 'slowest', bests[bests.length - 1].toFixed(2), 'stock alien', d.alien != null ? d.alien.toFixed(2) : '-', 'level lap', d.lap != null ? d.lap.toFixed(2) : '-', 'pace', d.pace.toFixed(3), 'edge', d.edge || '-'].join(' '));
}
return out.join('\n');
