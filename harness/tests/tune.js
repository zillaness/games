// v1.21 Tune (standalone): per physics model and tune level, a CPU race on the Roval (Alien off: Medium has no best lap, so
// the absolute table is used) with the scripted player as a ghost: finishers, respawns, the best lap, the record key, and
// that the model key and name are unchanged.
const out = [];
for (const m of ['hybrid', 'momentum', 'tire', 'rally', 'truck']) { const row = [m];
  for (const tn of ['stock', 'street', 'race']) {
    paused = true; if (MAP !== 'roval') setMap('roval'); if (MODE !== 'race') setMode('race'); setCar(m === 'rally' ? 'rsedan' : m === 'truck' ? 'truck' : 'fd'); setModel(m); setTune(tn); store.airCtl = 'easy';
    Object.assign(store.race, { layout: 'roval', dir: 'fwd', format: 'sprint', damage: false, qual: false, opp: 5, diff: 'alien', laps: 2, line: 'auto', you: 'off', start: 'standing' });
    leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
    const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog; let t = 0;
    while (t < 400 && !(car.fin != null && cpus.every(c => c.fin != null))) { const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP); input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false; simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP); }
    row.push(tn + ': fin ' + cpus.filter(c => c.fin != null).length + '/5 resp ' + cpus.reduce((a, c) => a + (c.respawns || 0), 0) + ' best ' + Math.min(...cpus.map(c => c.best || 999)).toFixed(2) + ' you ' + (car.best || 0).toFixed(2) + ' key ' + mapKey() + '.' + P.key + ' (' + P.name + (P.tune ? ' ' + P.tune : '') + ')');
  }
  out.push(row.join(' | ')); }
setTune('stock'); setCar('fd'); setModel('momentum'); leaveRun();
return out.join('\n');
