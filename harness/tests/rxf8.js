// file: rxf8.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-06
// last_updated: 2026-12-06
// description: v1.18 RX Figure-8 checks (prepend nothing). Autopilot laps per surface and jump setting, the joker's
//   cost, over/under contact at the X with a car parked under the flight path, clearance and landing by lip speed,
//   Drop (fall in, contact below, put back before the ramp, no cut), Bridge (never airborne), and turning at the
//   crossing from the under leg (must be blocked). window.F8ARGS = { model: 'rally', laps: 3 }.
const A = Object.assign({ model: 'rally', laps: 3, parts: ['laps', 'joker', 'park', 'speeds', 'turn'] }, window.F8ARGS || {});
const out = {};
let hits = 0, crossHits = 0;
const cc = carContact;
carContact = (a, b, o) => { const v = cc(a, b, o); if (v > 0.3) { hits++; const X = TRK.xing; if (X && Math.hypot(a.x - X.Xx, a.y - X.Xy) < 25 && Math.abs(Math.cos(a.th - b.th)) < 0.7) crossHits++; } return v; };
let drops = 0; const dr = dropRespawn; dropRespawn = c => { drops++; return dr(c); };
function race(surf, jump, opp) {
  paused = true; store.f8.surf = surf; store.f8.jump = jump;
  if (MAP !== 'rxf8') setMap('rxf8'); else { applyMap(); }
  if (MODE !== 'race') setMode('race'); if (P.key !== A.model) setModel(A.model);
  Object.assign(store.race, { qual: false, opp: opp || 3, laps: 5, diff: 'med', line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); applyMap(); resetRun(); beginRaceSession();
  RACE.phase = 'race'; started = true; RACE.t = 0; paused = true;
  if (!opp) { cpus.length = 0; RACE.order = [car]; }
  car.def = CAR; car.P = P;
}
function prep(i, lap) {
  const R = RACE.R; i = R.idx(i); car.rt = makeRouteState(i, lap); car.rt.prog = lap * R.N + i; car.maxLap = lap; car.rt.pen = 0;
  car.cutStats = { cuts: 0, forgiven: 0, served: 0, missed: 0, added: 0 }; car.det = newDetourState(); car.hitT = null; car.blockT = null; car.respawns = 0;
}
// drive the player with the CPU driver on route R/line/plan; cap: max speed (m/s) from index capFrom on
function drive(R, line, plan, maxT, stop, cap) {
  const ai = newAI(1, makeRouteState(nearestOnRoad(R, car.x, car.y), 0)); let t = 0;
  const ev = { air: 0, deck: 0, maxV: 0, minZx: 99, offD: 0 }; let wasAir = false, wasDeck = false;
  while (t < maxT) {
    const inp = cpuInput(car, ai, R, line, plan, RACE.order.length ? RACE.order : [car], RACE.T, TRK.half, STEP);
    const capNow = cap && cap(ai.rt.i);
    input.steer = inp.steer; input.throttle = capNow && car.speed > capNow ? 0 : inp.throttle; input.brake = capNow && car.speed > capNow + 1 ? 0.6 : inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP;
    routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    if (car.air && !wasAir) ev.air++; wasAir = car.air;
    if (car.onDeck && !wasDeck) ev.deck++; wasDeck = car.onDeck;
    ev.maxV = Math.max(ev.maxV, car.speed);
    if (car.offTrack) ev.offD += car.speed * STEP;
    if (TRK.xing && inXing(car.x, car.y) && Math.abs(Math.cos(car.th - Math.atan2(TRK.xing.ty, TRK.xing.tx))) > 0.7) { const X = TRK.xing, e = (car.x - X.Ux) * X.ux + (car.y - X.Uy) * X.uy; if (Math.abs(e) < X.hu - 0.5) ev.minZx = Math.min(ev.minZx, car.z || 0); }
    if (stop(t, ai)) break;
  }
  ev.t = +t.toFixed(2); ev.maxV = +ev.maxV.toFixed(1); ev.offD = +ev.offD.toFixed(1); ev.minZx = +ev.minZx.toFixed(2);
  return ev;
}
// flying laps on the main route: start 120 m before the line at the planned speed, time each lap at the line
function laps(n) {
  const R = RACE.R, i0 = R.idx(-120); placeOnRoute(car, i0, RACE.line.O[i0]); const v = RACE.plan[i0]; car.vx = Math.cos(car.th) * v; car.vy = Math.sin(car.th) * v;
  prep(i0, 1);
  const ts = []; let last = null, prev = i0;
  const ev = drive(R, RACE.line, RACE.plan, 60 * n + 60, (t, ai) => { const i = ai.rt.i; if (i < prev - R.N / 2) { if (last != null) ts.push(+(t - last).toFixed(2)); last = t; } prev = i; return ts.length >= n; });
  return { ts, ev, cuts: car.cutStats ? car.cutStats.cuts : 0 };
}
if (A.parts.includes('laps')) {
  out.laps = {};
  for (const sf of ['mixed', 'asphalt', 'dirt']) for (const jm of ['safe', 'drop', 'bridge']) {
    race(sf, jm, 0); hits = 0; crossHits = 0; drops = 0;
    const r = laps(A.laps); out.laps[sf + '/' + jm] = { key: mapKey(), laps: r.ts, air: r.ev.air, deck: r.ev.deck, maxV: r.ev.maxV, offD: r.ev.offD, minZx: r.ev.minZx, drops, vMin: RACE.line.jr.map(j => j.vMin) };
  }
}
// the joker: a flying lap on the joker variant (the main lap with the joker swapped in) against the main lap
function lapOn(Rt, line, plan, n) {
  const i0 = Rt.idx(-120); placeOnRoute(car, i0, line.O[i0], Rt); const v = plan[i0]; car.vx = Math.cos(car.th) * v; car.vy = Math.sin(car.th) * v; prep(nearestOnRoad(RACE.R, car.x, car.y), 1);
  const ts = []; let last = null, prev = i0;
  drive(Rt, line, plan, 60 * n + 60, (t, ai) => { const i = ai.rt.i; if (i < prev - Rt.N / 2) { if (last != null) ts.push(t - last); last = t; } prev = i; return ts.length >= n; });
  return ts.length ? +(ts[ts.length - 1]).toFixed(2) : null;
}
if (A.parts.includes('joker')) {
  out.joker = {};
  for (const sf of ['mixed', 'dirt', 'asphalt']) {
    race(sf, 'safe', 0); const J = RACE.alts.find(a => a.kind === 'joker');
    const tm = lapOn(RACE.R, RACE.line, RACE.plan, 2), tj = lapOn(J.V, J.line, J.plan, 2);
    out.joker[sf] = { main: tm, joker: tj, cost: tm != null && tj != null ? +(tj - tm).toFixed(2) : null, extraM: J.V.N - RACE.R.N };
  }
}
// a car parked on the under leg where the player's line crosses it; the player laps at race pace, and slowly
if (A.parts.includes('park')) {
  out.park = {};
  for (const jm of ['safe', 'drop', 'bridge']) for (const slow of [false, true]) {
    race('mixed', jm, 1); const R = RACE.R, X = TRK.xing, c = cpus[0];
    const near = (lo, hi) => { let b = 0, bd = 1e18; for (let i = lo; i < hi; i++) { const d = (R.X[i] - X.Xx) ** 2 + (R.Y[i] - X.Xy) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
    const kx = near(0, R.N >> 1), ku = near(R.N >> 1, R.N);   // the X on the jump leg and on the under leg
    const px = RACE.line.LX[kx], py = RACE.line.LY[kx];
    c.x = px; c.y = py; c.th = Math.atan2(-X.ux, X.uy); c.vx = 0; c.vy = 0; c.w = 0; c.fin = -100; c.ghost = 0;
    const i0 = R.idx(kx - 300); placeOnRoute(car, i0, RACE.line.O[i0]); prep(i0, 1);
    hits = 0; crossHits = 0; drops = 0; let cut0 = car.cutStats ? car.cutStats.cuts : 0, pen0 = car.rt.pen || 0, passes = 0, last = 0;
    const cap = slow ? (i => ((i - (kx - 120) + R.N) % R.N) < 140 ? 11 : 0) : null;
    const ev = drive(R, RACE.line, RACE.plan, 150, (t, ai) => { const d = (car.rt.i - kx + R.N) % R.N; if (last > R.N - 30 && d < 30) {} if (car.rt.i > kx + 40 && car.rt.i < kx + 80 && t - last > 20) { passes++; last = t; } c.x = px; c.y = py; c.vx = 0; c.vy = 0; c.ghost = Math.abs(car.rt.i - ku) < 90 ? 1 : 0; return passes >= (slow ? 2 : 4); }, cap);   // the parked car is only there for the jump leg
    out.park[jm + (slow ? '/slow' : '/race')] = { passes, hits, crossHits, drops, air: ev.air, deck: ev.deck, minZx: ev.minZx, cuts: (car.cutStats ? car.cutStats.cuts : 0) - cut0, pen: (car.rt.pen || 0) - pen0, resp: car.respawns || 0, t: ev.t };
  }
}
// lip speed sweep: coast through the crossing at a fixed speed
if (A.parts.includes('speeds')) {
  out.speeds = {};
  for (const jm of ['safe', 'drop', 'bridge']) {
    const rows = [];
    for (const v of [7, 12, 18, 20, 22, 23, 24, 26, 30, 40, 48]) {
      race('mixed', jm, 0); drops = 0; const r = TRK.roads[TRK.xing.road], X = TRK.xing, i0 = r.idx(X.lip - 60);
      car.x = r.X[i0]; car.y = r.Y[i0]; car.th = Math.atan2(r.TY[i0], r.TX[i0]); car.vx = r.TX[i0] * v; car.vy = r.TY[i0] * v; car.w = 0;
      prep(nearestOnRoad(RACE.R, car.x, car.y), 1);
      let minZ = 99, air = false, deck = false, land = null, dropped = false, got = false, t = 0, zMax = 0;
      while (t < 30) {
        input.steer = 0; input.throttle = car.speed < v ? 0.6 : 0; input.brake = 0; input.handbrake = false;
        if (car.air) { input.throttle = 0; }
        const wasAir = car.air;
        simStep(STEP); t += STEP;
        if (car.air) air = true; if (car.onDeck) deck = true; if (car.drop) dropped = true;
        zMax = Math.max(zMax, car.z || 0);
        if (wasAir && !car.air && land == null) land = +(((car.x - X.Xx) * X.tx + (car.y - X.Xy) * X.ty)).toFixed(1);
        if (inXing(car.x, car.y)) { const e = (car.x - X.Ux) * X.ux + (car.y - X.Uy) * X.uy; if (Math.abs(e) < X.hu - 0.5) minZ = Math.min(minZ, car.z || 0); }
        const a = (car.x - X.Xx) * X.tx + (car.y - X.Xy) * X.ty; if (a > 40 && !car.air) { got = true; break; }
        if (drops) break;
      }
      rows.push({ v, air, zMax: +zMax.toFixed(2), deck, land, minZover: minZ === 99 ? null : +minZ.toFixed(2), dropped, through: got });
    }
    out.speeds[jm] = rows;
  }
}
// from the under leg, try to turn onto the jump leg (forward, toward the landing) at the crossing
if (A.parts.includes('turn')) {
  out.turn = {};
  for (const jm of ['safe', 'drop', 'bridge']) {
    race('mixed', jm, 0); const r = TRK.roads[0], X = TRK.xing, ui = r.idx(F8U - 60);
    const pts = []; for (let i = F8U - 60; i <= F8U; i++) pts.push([r.X[r.idx(i)], r.Y[r.idx(i)]]);
    for (let k = 1; k <= 80; k++) pts.push([X.Xx + X.tx * k, X.Xy + X.ty * k]);
    const Rp = sampleRoad(pts, false), O = new Float64Array(Rp.N), ln = buildLine(Rp, 0.01, 0, O), pl = speedPlan(ln, RACE.T);
    car.x = r.X[ui]; car.y = r.Y[ui]; car.th = Math.atan2(r.TY[ui], r.TX[ui]); car.vx = 0; car.vy = 0; prep(nearestOnRoad(RACE.R, car.x, car.y), 1);
    const cap = () => 12;
    drive(Rp, ln, pl, 25, () => false, cap);
    const a = (car.x - X.Xx) * X.tx + (car.y - X.Xy) * X.ty;
    out.turn[jm] = { along: +a.toFixed(1), passedLanding: a > 25 && !car.air, z: car.z || 0, onDeck: !!car.onDeck };
  }
}
carContact = cc; dropRespawn = dr;
return out;
// CHANGELOG
// v1.0 (2026-12-06): Initial release (v1.18 RX Figure-8).
