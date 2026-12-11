// v1.20.1 your drivers on the rally maps (standalone; window.RYARGS maps/models/laps). Race 1: a scripted player (pace 0.96,
// jokers mid-race) with You off, which leaves a last-lap and a last-race recording. Race 2: Your drivers Both. Reports the
// recordings, then for race 2: your drivers on the grid, each one's finish, jokers (must be exactly 1), respawns and best lap
// against the recorded lap.
const A = Object.assign({ maps: ['rx', 'rxc', 'rxf8'], models: ['rally'], laps: 4 }, window.RYARGS || {});
const out = [];
function race(you) {
  Object.assign(store.race, { qual: false, opp: 3, diff: 'med', laps: A.laps, line: 'auto', you, start: 'standing', pen: 'time', forgive: 'back' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
  const R = RACE.R, ai = newAI(0.96, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  let t = 0;
  while (t < 600 && !(car.fin != null && cpus.every(c => c.fin != null))) {
    if (RACE.alts && RACE.phase === 'race' && car.fin == null) { car.ai = ai; car.pers = 'steady'; car.jkLap = Math.ceil(RACE.laps / 2); car.jokers = trk.jokers; altDecide(car); }
    let inp;
    if (car.fin != null) inp = { steer: 0, throttle: 0, brake: 0.5 };
    else if (car.alt) { const Q = car.alt.A, v = car.alt.rt, srt = ai.rt; ai.rt = { i: v.i, prog: srt.prog, d: v.d, lost: false }; inp = cpuInput(car, ai, Q.V, Q.line, Q.plan, [car], RACE.T, TRK.half, STEP); ai.rt = srt; }
    else inp = cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    if (car.alt) { routeTrack(car.alt.A.V, car.alt.rt, car.x, car.y, TRK.half, car.speed * STEP); if (car.alt.rt.lost) car.alt = null; }
  }
  return t;
}
for (const mp of A.maps) for (const m of A.models) {
  paused = true; if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); setCar('rsedan'); if (P.key !== m) setModel(m);
  const k = recKey(raceLayout(), P.key); delete recs().lap[k]; delete recs().race[k];
  const t1 = race('off');
  const r = recs(), lap = r.lap[k], rc = r.race[k];
  const t2 = race('both');
  const ys = cpus.filter(c => c.replay);
  out.push(JSON.stringify({ map: mp, model: m, yourJokers: trk.jokers, rec: { lap: lap ? lap.t : null, raceLaps: rc ? rc.laps.length : 0 }, race1: Math.round(t1), race2: Math.round(t2),
    yours: ys.map(c => ({ kind: c.replay, fin: c.fin != null, jokers: c.jokers || 0, resp: c.respawns || 0, best: c.best != null ? +c.best.toFixed(2) : null })),
    cpus: cpus.filter(c => !c.replay).map(c => ({ fin: c.fin != null, jokers: c.jokers || 0, best: c.best != null ? +c.best.toFixed(2) : null })) }));
}
return out.join('\n');
