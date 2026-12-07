// file: truck.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-06
// last_updated: 2026-12-06
// description: v1.20 Truck physics and air control (standalone). (air) a truck held at a lip speed on RX Crossover's
//   bottom jump, flown four ways: Easy, Manual holding the throttle, Manual coasting, Manual with a levelling pilot;
//   speed kept through the landing, pitch at touchdown, bounces. (laps) autopilot laps (Easy air) per map against
//   Rally AWD in the same truck body. (grass) speed lost coasting 2 s on grass from 30 m/s, per model. (accel) 0-60 mph
//   and top speed on the Roval's straight.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.TKARGS = { parts: ['air','laps','grass','accel'], maps: [...] }
const A = Object.assign({ parts: ['air', 'laps', 'grass', 'accel'], maps: ['rx', 'rxc', 'rxf8', 'roval', 'track'] }, window.TKARGS || {});
const out = [];
function setup(map, model, carId) {
  paused = true; store.f8.surf = 'mixed'; store.f8.jump = 'safe';
  if (CAR.id !== carId) setCar(carId);
  if (MAP !== map) setMap(map); else applyMap();
  if (MODE !== 'race') setMode('race'); if (P.key !== model) setModel(model);
  Object.assign(store.race, { qual: false, opp: 3, laps: 5, diff: 'med', line: 'auto', you: 'off', start: 'standing', layout: 'roval' });
  leaveRun(); applyMap(); resetRun(); beginRaceSession();
  RACE.phase = 'race'; started = true; RACE.t = 0; paused = true; cpus.length = 0; RACE.order = [car];
  car.def = CAR; car.P = P;
}
function placeAt(c, x, y, th, v) { c.x = x; c.y = y; c.th = th; c.vx = Math.cos(th) * v; c.vy = Math.sin(th) * v; c.w = 0; c.speed = v; c.u = v; c.lat = 0; c.beta = 0; c.air = false; c.z = 0; c.vz = 0; c.onDeck = false; c.drop = 0; c.xj = false; c.pitch = null; }
if (A.parts.includes('air')) {
  setup('rxc', 'truck', 'truck');
  const line = RACE.line, jp = line.J.find(j => j.landD === 0) || line.J[0];
  for (const v of [28, 36]) for (const how of ['easy', 'hold', 'coast', 'pilot', 'dive']) {
    store.airCtl = how === 'easy' ? 'easy' : 'manual';
    const i0 = RACE.R.idx(jp.J - 30), th = Math.atan2(jp.ty, jp.tx);
    placeAt(car, line.LX[i0], line.LY[i0], th, v);
    let t = 0, vLand = null, vAfter = null, pitchAt = null, bounces = 0, lands = 0, wasAir = false, tAir = 0, vz0 = 0;
    while (t < 7) {
      let thr = car.speed < v ? 1 : 0.3, brk = 0;
      if (car.air) {
        if (how === 'hold') thr = 1;
        else if (how === 'coast') thr = 0;
        else if (how === 'dive') { thr = 0; brk = 1; }
        else if (how === 'pilot') { const p = car.pitch || 0, pr = p + 0.35 * (car.pq || 0); thr = pr < -0.02 ? 1 : 0; brk = pr > 0.02 ? 1 : 0; }
      }
      input.steer = 0; input.throttle = thr; input.brake = brk; input.handbrake = false;
      const sp = car.speed, z0 = car.z;
      simStep(STEP); t += STEP;
      if (car.air) tAir += STEP;
      const touch = wasAir && (!car.air || (vz0 < 0 && car.vz > 0));     // a landing, or a bounce off the ground
      if (touch) { lands++; if (vLand == null) { vLand = sp; pitchAt = car.landPitch; vAfter = Math.hypot(car.vx, car.vy); } else bounces++; }
      wasAir = car.air; vz0 = car.vz;
      if (lands > 0 && !car.air) break;
    }
    out.push(JSON.stringify({ part: 'air', v, how, pitchDeg: pitchAt == null ? null : Math.round(pitchAt * 57.3), keep: vLand ? +(vAfter / vLand).toFixed(3) : null, bounces, airS: +tAir.toFixed(2) }));
  }
  store.airCtl = 'manual';
}
if (A.parts.includes('laps')) {
  store.airCtl = 'easy';
  for (const map of A.maps) for (const model of ['truck', 'rally']) {
    setup(map, model, 'truck');
    const R = RACE.R, i0 = R.idx(-60); placeOnRoute(car, i0, RACE.line.O[i0]); car.vx = Math.cos(car.th) * 20; car.vy = Math.sin(car.th) * 20;
    car.rt = makeRouteState(i0, 0); car.rt.prog = i0; car.maxLap = 0; car.rt.pen = 0;
    const ai = newAI(1, makeRouteState(i0, 0)); let t = 0, lastLap = 0; const laps = []; let off = 0, maxV = 0;
    const lap0 = () => ai.rt.lap;
    while (t < 400 && laps.length < 3) {
      const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
      const lp = ai.rt.lap; simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
      if (car.offTrack) off += car.speed * STEP; maxV = Math.max(maxV, car.speed);
      if (ai.rt.lap > lp) { if (lp >= 0 && lastLap > 0) laps.push(+(t - lastLap).toFixed(2)); lastLap = t; }
    }
    out.push(JSON.stringify({ part: 'laps', map, model, laps, offM: Math.round(off), maxMph: Math.round(maxV * 2.237) }));
  }
  store.airCtl = 'manual';
}
if (A.parts.includes('grass')) {
  for (const model of ['rally', 'hybrid', 'momentum', 'tire', 'truck']) {
    setup('rx', model, model === 'rally' ? 'rsedan' : model === 'truck' ? 'truck' : 'fd');
    // find a grass spot: 40 m off the start straight
    // a grass spot with 80 m of grass ahead: search the map
    let x = 0, y = 0, th = 0;
    for (let k = 0; k < 4000; k++) { const gx = 30 + Math.random() * (TRK.W - 60), gy = 30 + Math.random() * (TRK.H - 60), a = Math.random() * TAU; let ok = true;
      for (let d = 0; d <= 80 && ok; d += 4) { const px = gx + Math.cos(a) * d, py = gy + Math.sin(a) * d; if (onRoads(TRK, px, py, circuitNearest(TRK, px, py), 8)) ok = false; }
      if (ok) { x = gx; y = gy; th = a; break; } }
    placeAt(car, x, y, th, 30);
    let t = 0; simStep(STEP); const off = car.offTrack; while (t < 2) { input.steer = 0; input.throttle = 0; input.brake = 0; simStep(STEP); t += STEP; }
    out.push(JSON.stringify({ part: 'grass', model, onGrass: off, coast2s: +car.speed.toFixed(1) }));
  }
}
if (A.parts.includes('accel')) {
  for (const model of ['truck', 'rally', 'hybrid']) {
    setup('roval', model, 'truck');
    const R = RACE.R, i0 = R.idx(0); placeOnRoute(car, i0, 0); car.vx = 0; car.vy = 0; car.speed = 0;
    let t = 0, t60 = null, top = 0;
    const ai = newAI(1, makeRouteState(i0, 0));
    while (t < 40) {
      const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = 1; input.brake = 0; input.handbrake = false;
      simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
      if (t60 == null && car.speed >= 26.82) t60 = +t.toFixed(2); top = Math.max(top, car.speed);
      if (car.offTrack) break;
    }
    out.push(JSON.stringify({ part: 'accel', model, zeroTo60: t60, topMph: Math.round(top * 2.237) }));
  }
}
return out.join('\n');
