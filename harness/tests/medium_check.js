// Set window.T2ARGS (ghost: no contact, alone: you ignore traffic) before this script; prepend lib.js.
// Success check: a scripted player at a fixed pace vs a 5-CPU field, 5 laps on the Roval.
const ARGS = window.T2ARGS || { models: ['momentum', 'hybrid', 'tire', 'rally'], pps: [0.95, 0.98], diffs: ['med'], seeds: 3, starts: ['back', 'pole'], lay: 'roval', opp: 5, laps: 5 };
function prep(model, lay) {
  paused = true;
  if (MAP !== 'roval') setMap('roval'); if (MODE !== 'race') setMode('race'); if (P.key !== model) setModel(model);
  Object.assign(store.race, { layout: lay, qual: false, opp: 0, line: 'auto', you: 'off', start: 'standing', pen: 'time', forgive: 'back' });
}
function drivePlayer(ai, stop, maxT) {
  const R = RACE.R; let t = 0;
  while (t < maxT) {
    const field = ARGS.alone ? [car] : RACE.order && RACE.order.length ? RACE.order : [car];
    const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, field, RACE.T, TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP;
    routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    if (stop(t)) break;
  }
  input.steer = 0; input.throttle = 0; input.brake = 0;
  return t;
}
// player's flying lap at pace pp, alone
function soloLap(model, lay, pp) {
  prep(model, lay); store.race.opp = 3; leaveRun(); beginRaceSession(); paused = true;
  RACE.phase = 'race'; started = true; cpus.length = 0; RACE.order = [car]; RACE.t = 0;
  const R = RACE.R, i0 = R.idx(R.N - 150);
  placeOnRoute(car, i0, RACE.line.O[i0]); car.vx = Math.cos(car.th) * 25; car.vy = Math.sin(car.th) * 25;
  car.rt = makeRouteState(i0, 0); car.maxLap = 0; car.fin = null; car.laps = []; car.lapT0 = 0;
  const ai = newAI(pp, makeRouteState(i0, 0));
  let t0 = null, lap = null, k = 0;
  drivePlayer(ai, t => { if (car.rt.lap !== k) { k = car.rt.lap; if (k === 1) t0 = t; else if (k === 2) lap = t - t0; } return lap != null; }, 200);
  RACE.laps = 99;
  return lap;
}
function race(model, lay, pp, diff, best, start) {
  prep(model, lay); Object.assign(store.race, { diff, opp: ARGS.opp, laps: ARGS.laps });
  store.rb[bestKey(raceLayout(), model)] = best;
  leaveRun(); beginRaceSession(); paused = true;
  if (start === 'pole') { const g = RACE.grid, pl = g.find(x => x.player); RACE.grid = [pl].concat(g.filter(x => !x.player)); startRace(); paused = true; }
  if (ARGS.ghost) car.ghost = 1e9;
  const R = RACE.R, ai = newAI(pp, makeRouteState(car.rt.i, 0));
  ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  drivePlayer(ai, () => car.fin != null && cpus.every(c => c.fin != null), ARGS.laps * 140);
  const cf = cpus.filter(c => c.fin != null).map(c => c.fin + (c.rt.pen || 0)).sort((a, b) => a - b);
  const pf = car.fin != null ? car.fin + (car.rt.pen || 0) : null;
  const pos = 1 + cf.filter(t => pf == null || t < pf).length;
  return { pf, gap: pf != null && cf.length ? +(cf[0] - pf).toFixed(2) : null, pos, cpuBestLap: Math.min(...cpus.map(c => c.best || 1e9)).toFixed(2), s: RACE.diff.pace.toFixed(4), tgt: RACE.diff.lap && RACE.diff.lap.toFixed(2), resp: cpus.reduce((a, c) => a + (c.respawns || 0), 0) };
}
const out = [];
for (const m of ARGS.models) for (const pp of ARGS.pps) {
  const best = soloLap(m, ARGS.lay, pp);
  for (const df of ARGS.diffs) for (const st of ARGS.starts) {
    const rs = []; for (let k = 0; k < ARGS.seeds; k++) rs.push(race(m, ARGS.lay, pp, df, best, st));
    const gaps = rs.map(r => r.gap), mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    out.push([m, 'pp', pp, 'best', best.toFixed(2), df, st, 'gap(CPU1-you)', gaps.join(','), 'mean', mean.toFixed(2), 'pos', rs.map(r => r.pos).join(','), 'cpuBest', rs.map(r => r.cpuBestLap).join(','), 'tgt', rs[0].tgt, 'resp', rs.map(r => r.resp).join(',')].join(' '));
  }
}
return out.join('\n');
