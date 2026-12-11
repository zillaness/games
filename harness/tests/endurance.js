// v1.21 endurance, damage, pit stops and Lemons (standalone; window.ENARGS runs [[map, layout, model, car, format]] / opp / dist).
// A scripted player (the CPU driver) races the field; when its tires, fuel or body call for it, it drives into the pit box
// and stops (like you would). Reports: laps, finishers, each CPU's stops, respawns, the wear a car reached before stopping,
// your stops and how long each service held you, your grip at the worst tires, out-of-fuel time, lemons traits and failures,
// and with Damage on in a sprint: damage from a scripted wall hit and the power it cost.
const A = Object.assign({ runs: [['roval', 'roval', 'hybrid', 'fd', 'endur'], ['roval', 'oval', 'momentum', 'fd', 'endur'], ['track', 'full', 'tire', 'fd', 'endur'], ['rx', 'rx', 'rally', 'rsedan', 'endur'], ['stadium', 'stadium', 'truck', 'truck', 'endur'], ['roval', 'short', 'hybrid', 'fd', 'lemons']], opp: 5, dist: 'short' }, window.ENARGS || {});
const out = [];
for (const [mp, lay, m, cr, fmt] of A.runs) {
  paused = true; if (MAP !== mp) setMap(mp); if (MODE !== 'race') setMode('race'); setCar(cr); if (P.key !== m) setModel(m); store.airCtl = 'easy';
  Object.assign(store.race, { layout: lay, dir: 'fwd', format: fmt, dist: A.dist, damage: false, qual: false, opp: A.opp, diff: 'med', laps: 3, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true;
  const R = RACE.R, B = RACE.end.pit, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  let stuckT = 0, missed = 0, skipUntil = 0;
  let t = 0, maxTire = 0, minWg = 1, noFuel = 0, svc = [], s0 = null, wantPit = false, fails = 0, lastFail = null, cpuMaxTire = 0, pitGhostHits = 0;
  while (t < 2400 && !(car.fin != null && cpus.every(c => c.fin != null))) {
    const w = car.wr, lapsLeft = RACE.laps - (car.rt.lap - 1);
    let inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car].concat(cpus), RACE.T, TRK.half, STEP);
    if (car.fin == null && w) {
      if (!wantPit && !w.pit && lapsLeft > 1 && (w.tire > 0.75 || w.fuel < 0.14 || w.dmg > 0.6)) wantPit = true;
      if (wantPit && !w.pit && car.speed < 0.6 && !inBox(car, B)) { stuckT += STEP; if (stuckT > 3) { missed++; stuckT = 0; skipUntil = t + 25; } } else stuckT = 0;
      if (wantPit && !w.pit && t > skipUntil) {            // steer for the middle of the box and stop in it
        const ahead = (B.a + 14 - car.rt.i + R.N) % R.N, past = (car.rt.i - B.a + R.N) % R.N;
        if (ahead < 140 || past < 30) {
          const i = car.rt.i, d = ((car.x - R.X[i]) * R.NX[i] + (car.y - R.Y[i]) * R.NY[i]) * B.side, dT = B.d0 + 1.7;
          const j = R.idx(i + 16), tx = R.X[j] + R.NX[j] * dT * B.side, ty = R.Y[j] + R.NY[j] * dT * B.side;
          let e = Math.atan2(ty - car.y, tx - car.x) - car.th; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU;
          const dd = ahead < R.N / 2 ? ahead : 0, vt = Math.sqrt(2 * 6 * dd) + 0.5;
          inp = { steer: clamp(e * 1.8 - car.w * 0.15, -1, 1), throttle: car.speed < vt - 1.5 ? 0.6 : 0, brake: car.speed > vt ? 1 : 0, handbrake: false };
        }
      }
      if (w.pit && s0 == null) { s0 = t; wantPit = false; } if (!w.pit && s0 != null) { svc.push(+(t - s0).toFixed(1)); s0 = null; }
      maxTire = Math.max(maxTire, w.tire); minWg = Math.min(minWg, car.wg); if (w.fuel <= 0) noFuel += STEP;
      if (w.fail && w.fail !== lastFail) { fails++; lastFail = w.fail; }
    }
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    for (const c of cpus) if (c.wr) cpuMaxTire = Math.max(cpuMaxTire, c.wr.tire);
  }
  out.push(JSON.stringify({ run: [mp, lay, m, fmt].join('/'), laps: RACE.laps, km: +(RACE.laps * R.N / 1000).toFixed(1), raceS: Math.round(t), fin: cpus.filter(c => c.fin != null).length + '/' + A.opp, youFin: car.fin != null, place: RACE.order.indexOf(car) + 1,
    cpuStops: cpus.map(c => c.wr.stops), cpuResp: cpus.reduce((a, c) => a + (c.respawns || 0), 0), cpuMaxTire: +cpuMaxTire.toFixed(2), cpuDmg: cpus.map(c => +c.wr.dmg.toFixed(2)), yourStops: car.wr.stops, missedBox: missed, service: svc, maxTire: +maxTire.toFixed(2), minGrip: +minWg.toFixed(2), noFuelS: +noFuel.toFixed(1), yourHits: car.wr.hits,
    trait: car.wr.trait ? car.wr.trait.k : null, cpuTraits: cpus.map(c => c.wr.trait ? c.wr.trait.k : '-').join(','), yourFails: fails, box: [B.a, B.side] }));
}
// sprint with Damage on: a wall hit at 14 m/s
{ paused = true; setMap('roval'); setMode('race'); setCar('fd'); setModel('hybrid'); Object.assign(store.race, { layout: 'oval', format: 'sprint', damage: true, opp: 3, laps: 3 }); leaveRun(); beginRaceSession(); paused = true;
  RACE.phase = 'race'; started = true; const p0 = wearP(car).powerW; lastImpactAt = -9; onImpact(14); const d1 = car.wr.dmg, p1 = wearP(car).powerW; simClock += 1; onImpact(14); onImpact(1.5);
  out.push(JSON.stringify({ sprintDamage: { end: !!RACE.end, dmgOn: RACE.dmgOn, afterOne: +d1.toFixed(2), power: +(p1 / p0).toFixed(2), afterTwo: +car.wr.dmg.toFixed(2), pull: +pullOf(car.wr).toFixed(3), hits: car.wr.hits } })); }
Object.assign(store.race, { format: 'sprint', damage: false }); leaveRun();
return out.join('\n');
