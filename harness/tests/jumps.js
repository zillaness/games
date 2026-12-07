// file: jumps.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-06
// last_updated: 2026-12-06
// description: v1.20 jumps that reward speed (standalone). Per rally map and lip: (sweep) a car held at a set lip
//   speed from 30 m out: flight distance, height, and whether it lands on the road; (full) the autopilot on the
//   no-jump speed plan (flat out over every lip): lip speed and whether each flight lands on the road; (pass) two cars
//   side by side at a lip, one faster: contacts between them, who leads after landing; same lane too.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.JMARGS = { maps: ['rx','rxc','rxf8'], models: [...], parts: ['sweep','full','pass'], f8jump: 'safe' }
const A = Object.assign({ maps: ['rx', 'rxc', 'rxf8'], models: ['rally', 'hybrid', 'tire', 'momentum'], parts: ['sweep', 'full', 'pass'], f8jump: 'safe' }, window.JMARGS || {});
const out = [];
function setup(map, model, opp) {
  paused = true; store.f8.surf = 'mixed'; store.f8.jump = A.f8jump;
  if (MAP !== map) setMap(map); else applyMap();
  if (MODE !== 'race') setMode('race'); if (P.key !== model) setModel(model);
  Object.assign(store.race, { qual: false, opp: opp || 3, laps: 5, diff: 'med', line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); applyMap(); resetRun(); beginRaceSession();
  RACE.phase = 'race'; started = true; RACE.t = 0; paused = true;
  if (!opp) { cpus.length = 0; RACE.order = [car]; }
  car.def = CAR; car.P = P;
}
const onRoad = (x, y) => onRoads(TRK, x, y, circuitNearest(TRK, x, y), 0);
function placeAt(c, x, y, th, v) { c.x = x; c.y = y; c.th = th; c.vx = Math.cos(th) * v; c.vy = Math.sin(th) * v; c.w = 0; c.speed = v; c.u = v; c.lat = 0; c.beta = 0; c.air = false; c.z = 0; c.vz = 0; c.onDeck = false; c.drop = 0; c.xj = false; }
// hold speed v along heading th (no steering), throttle/brake on the speed error
function holdInput(c, v) { const e = v - c.speed; return { steer: 0, throttle: e > 0 ? Math.min(1, e * 0.5) : 0, brake: e < -0.5 ? Math.min(1, -e * 0.2) : 0, handbrake: false }; }

for (const map of A.maps) {
  // ---- sweep: rally model (the lip physics is the same for every model)
  if (A.parts.includes('sweep')) {
    setup(map, 'rally');
    const R = RACE.R, line = RACE.line;
    line.J.forEach((jp, k) => {
      const row = { map, part: 'sweep', k, lip: jp.J, vMin: line.jr[k].vMin, vMax: line.jr[k].vMax, flights: [] };
      for (let v = 15; v <= 60; v += 5) {
        const i0 = R.idx(jp.J - 30), th = Math.atan2(jp.ty, jp.tx);
        placeAt(car, line.LX[i0], line.LY[i0], th, v); car.vz = 0;
        let t = 0, x0 = null, y0 = null, zmax = 0, lv = 0, land = null;
        while (t < 8) {
          const inp = holdInput(car, v); input.steer = 0; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
          const wasAir = car.air;
          simStep(STEP); t += STEP;
          if (car.air && !wasAir) { x0 = car.x; y0 = car.y; lv = car.speed; }
          if (car.air) zmax = Math.max(zmax, car.z);
          if (wasAir && !car.air) { land = { d: Math.hypot(car.x - x0, car.y - y0), on: onRoad(car.x, car.y) }; break; }
        }
        row.flights.push(land ? [v, +lv.toFixed(1), +land.d.toFixed(0), +zmax.toFixed(1), land.on ? 1 : 0] : [v, 'no launch']);
      }
      out.push(JSON.stringify(row));
    });
  }
  // ---- full: autopilot flat out over the lips (no-jump speed plan), one lap per model
  if (A.parts.includes('full')) for (const m of A.models) {
    setup(map, m);
    const R = RACE.R, line = RACE.line, lj = line.J; line.J = []; const V0 = speedPlan(line, RACE.T); line.J = lj;
    const i0 = R.idx(lj[0].J - 300); placeOnRoute(car, i0, line.O[i0]); car.vx = Math.cos(car.th) * V0[i0] * 0.9; car.vy = Math.sin(car.th) * V0[i0] * 0.9;
    const ai = newAI(1, makeRouteState(i0, 0)); let t = 0, x0 = 0, y0 = 0, lv = 0; const fl = [];
    while (t < 90 && fl.length < lj.length) {
      const inp = cpuInput(car, ai, R, line, V0, [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
      const wasAir = car.air; simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
      if (car.air && !wasAir) { x0 = car.x; y0 = car.y; lv = car.speed; }
      if (wasAir && !car.air) {
        const fx = Math.cos(car.th), fy = Math.sin(car.th), u = car.vx * fx + car.vy * fy, w = -car.vx * fy + car.vy * fx;
        fl.push({ lipV: +lv.toFixed(1), d: +Math.hypot(car.x - x0, car.y - y0).toFixed(0), on: onRoad(car.x, car.y) ? 1 : 0, misDeg: Math.round(Math.abs(Math.atan2(w, Math.abs(u))) * 57.3) });
      }
    }
    out.push(JSON.stringify({ map, part: 'full', m, plannedLip: lj.map(jp => +V0[jp.J].toFixed(1)), flights: fl }));
  }
  // ---- pass: two cars at a lip with a long straight after it (RX Crossover's bottom jump, the RX Figure-8 crossover)
  if (A.parts.includes('pass') && map !== 'rx') {
    setup(map, 'rally', 3);
    const R = RACE.R, line = RACE.line, jp = line.J.reduce((b, j) => (!b || (j.landD === 0 && map === 'rxc')) ? j : b, null);
    const c = cpus[0]; cpus.length = 1; RACE.order = [car, c];
    let hits = 0; const cc0 = carContact; carContact = (a, b, o) => { const v = cc0(a, b, o); if (v > 0.3) hits++; return v; };
    const ci0 = cpuInput; cpuInput = function (cc) { return cc === c ? c.__inp : ci0.apply(null, arguments); };
    for (const [lane, vS, vF] of [['side', 25, 33], ['side', 30, 40], ['lane', 25, 33], ['lane', 30, 40]]) {
      hits = 0;
      const th = Math.atan2(jp.ty, jp.tx), nx = -jp.ty, ny = jp.tx, lx = line.LX[jp.J], ly = line.LY[jp.J];
      const off = lane === 'side' ? 1.8 : 0, dS = 50, dF = (dS + (lane === 'side' ? 0 : 7)) * vF / vS;   // side: both reach the lip together; lane: the fast car 7 m behind the slow one
      placeAt(c, lx - jp.tx * dS + nx * off, ly - jp.ty * dS + ny * off, th, vS);
      placeAt(car, lx - jp.tx * dF - nx * off, ly - jp.ty * dF - ny * off, th, vF);
      c.ghost = 0; car.ghost = 0;
      let t = 0, aheadAt = null, bothDown = false, airBoth = 0, sawAir = false;
      while (t < 6) {
        c.__inp = holdInput(c, vS); const pi = holdInput(car, vF);
        input.steer = 0; input.throttle = pi.throttle; input.brake = pi.brake; input.handbrake = false;
        simStep(STEP); t += STEP;
        if (car.air || c.air) sawAir = true;
        if (car.air && c.air) airBoth += STEP;
        const along = (car.x - c.x) * jp.tx + (car.y - c.y) * jp.ty;
        if (aheadAt == null && along > 5.5 && (car.air || c.air)) aheadAt = car.air && c.air ? 'both in the air' : car.air ? 'fast car in the air' : 'slow car in the air';
        if (sawAir && !car.air && !c.air && t > 1) { bothDown = true; break; }
      }
      const along = (car.x - c.x) * jp.tx + (car.y - c.y) * jp.ty;
      out.push(JSON.stringify({ map, part: 'pass', lane, vSlow: vS, vFast: vF, contacts: hits, bothAirS: +airBoth.toFixed(2), passedWhile: aheadAt, fastAheadAfterLanding: +along.toFixed(1) }));
    }
    carContact = cc0; cpuInput = ci0;
  }
}
return out.join('\n');
