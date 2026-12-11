// v1.21 weather (standalone; window.WXARGS runs [[map, model, car]] / opp / laps). Per run, Clear then Rain: a CPU race with
// the scripted player as a ghost at pace 0.97. Finishers, respawns, the winner's best lap, your surface grip on the road,
// and the record key (rain keeps its own).
const A = Object.assign({ runs: [['roval', 'hybrid', 'fd'], ['roval', 'momentum', 'fd'], ['roval', 'tire', 'fd'], ['track', 'hybrid', 'fd'], ['rx', 'rally', 'rsedan'], ['stadium', 'truck', 'truck']], opp: 7, laps: 2 }, window.WXARGS || {});
const out = [];
for (const [mp, m, cr] of A.runs) { const row = { map: mp, model: m };
  for (const wx of ['clear', 'rain']) {
    paused = true; if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); setCar(cr); if (P.key !== m) setModel(m); store.airCtl = 'easy';
    setWeather(wx);
    Object.assign(store.race, { layout: 'roval', dir: 'fwd', qual: false, opp: A.opp, diff: 'alien', laps: A.laps, line: 'auto', you: 'off', start: 'standing' });
    leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
    const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
    let t = 0, surf = 0, ns = 0, off = 0;
    while (t < 500 && !(car.fin != null && cpus.every(c => c.fin != null))) {
      const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
      simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
      if (!car.offTrack && !car.onDirt && !car.air) { surf += car.surf; ns++; }
      for (const c of cpus) if (c.offTrack) off += STEP;
    }
    row[wx] = { fin: cpus.filter(c => c.fin != null).length + '/' + A.opp, you: car.fin != null, resp: cpus.reduce((a, c) => a + (c.respawns || 0), 0), best: +Math.min(...cpus.map(c => c.best || 999)).toFixed(2), surf: +(surf / Math.max(1, ns)).toFixed(2), offS: +off.toFixed(1), key: mapKey() };
  }
  row.slower = +((row.rain.best / row.clear.best - 1) * 100).toFixed(1) + '%'; out.push(JSON.stringify(row));
}
setWeather('clear');
return out.join('\n');
