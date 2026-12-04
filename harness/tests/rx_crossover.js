// v1.15 RX Crossover and Rallycross jump checks (prepend nothing; uses the build's own driver).
// 1 full laps on the main route; 2 the shortcut gap jump; 3 turning at the crossing is blocked; 4 slow crossover;
// 5 Rallycross laps with the moved jumps. Model from window.RXARGS.model (default rally).
const A = window.RXARGS || { model: 'rally' };
const T = Object.assign({}, CPU_RACECRAFT, CPU_TUNE[A.model]);
function setup(map) {
  paused = true; if (MAP !== map) setMap(map); if (MODE !== 'laps') setMode('laps'); if (P.key !== A.model) setModel(A.model);
  resetRun(); state = 'run'; paused = false; car.def = CAR; car.P = P;
}
function mkPath(pts, closed) { const R = sampleRoad(pts, !!closed), O = new Float64Array(R.N), line = buildLine(R, 0.01, 0, O); return { R, line, plan: speedPlan(line, T) }; }
const road = (ri, a, b) => { const r = TRK.roads[ri], o = []; if (a <= b) for (let i = a; i <= b; i++) o.push([r.X[r.idx(i)], r.Y[r.idx(i)]]); else for (let i = a; i >= b; i--) o.push([r.X[r.idx(i)], r.Y[r.idx(i)]]); return o; };
const nearest = (ri, x, y) => { const r = TRK.roads[ri]; let b = 0, bd = 1e18; for (let i = 0; i < r.N; i++) { const d = (r.X[i] - x) ** 2 + (r.Y[i] - y) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
function drive(path, maxT, stop, cap) {
  const ai = newAI(1, makeRouteState(nearestOnRoad(path.R, car.x, car.y), 0)); let t = 0; const ev = { air: 0, airT: 0, hits: 0, maxV: 0 };
  let wasAir = false; ev.offLaps = []; ev.offAt = {}; let lastOff = 0, nl = trk.laps.length;
  while (t < maxT) {
    if (!car.air) { const inp = cpuInput(car, ai, path.R, path.line, path.plan, [car], T, 30, STEP); input.steer = inp.steer; input.throttle = cap && car.speed > cap ? 0 : inp.throttle; input.brake = cap && car.speed > cap + 1 ? 0.5 : inp.brake; input.handbrake = false; }
    const pv = car.speed;
    simStep(STEP); t += STEP;
    if (car.air && !wasAir) ev.air++; if (car.air) ev.airT += STEP; wasAir = car.air;
    if (pv - car.speed > 4 && !car.air) ev.hits++;
    ev.maxV = Math.max(ev.maxV, car.speed);
    if (trk.laps.length !== nl) { ev.offLaps.push(+lastOff.toFixed(1)); nl = trk.laps.length; }
    lastOff = trk.offDist;
    if (trk.off && started) { const n = circuitNearest(TRK, car.x, car.y), k = Math.round(nearest(0, car.x, car.y) / 20) * 20; ev.offAt[k] = +((ev.offAt[k] || 0) + car.speed * STEP).toFixed(1); }
    routeTrack(path.R, ai.rt, car.x, car.y, 30, car.speed * STEP);
    if (stop && stop(t)) break;
  }
  ev.t = +t.toFixed(2); return ev;
}
const out = {};
// 1: two laps on the main route
setup('rxc');
{ const r = TRK.roads[0], pts = road(0, 0, r.N - 1); const p = mkPath(pts.concat(pts).concat(pts), false);
  const ev = drive(p, 400, () => trk.laps.length >= 2);
  out.main = { ev, laps: trk.laps.map(l => ({ t: +l.t.toFixed(2), valid: l.valid })), offDist: +trk.offDist.toFixed(1) }; }
// 2: shortcut: main road to the spur, spur, gap, landing, main road on (two laps, the second via the spur)
setup('rxc');
{ const r = TRK.roads[0], s2 = TRK.roads[2], s3 = TRK.roads[3];
  const j0 = nearest(0, s2.X[0], s2.Y[0]), j1 = nearest(0, s3.X[s3.N - 1], s3.Y[s3.N - 1]);
  const lapS = road(0, 0, j0).concat(road(2, 3, s2.N - 1)).concat(road(3, 0, s3.N - 1)).concat(road(0, j1 + 6, r.N - 1));
  const lapM = road(0, 0, r.N - 1);
  const p = mkPath(lapM.concat(lapS).concat(lapM), false);
  let onLand = false; const ev = drive(p, 400, () => trk.laps.length >= 2, null);
  out.shortcut = { j0, j1, ev, laps: trk.laps.map(l => ({ t: +l.t.toFixed(2), valid: l.valid })), offDist: +trk.offDist.toFixed(1) }; }
// 3: westbound on the cross road, turn south at the crossing onto the jump straight
setup('rxc');
{ const r = TRK.roads[0], xi = TRK.faces[0].i + TRK.half, ci = 554;
  const pts = road(0, 0, ci - 6).concat(road(0, xi + 4, xi + 120));
  const p = mkPath(pts, false); let maxI = 0;
  const ev = drive(p, 40, () => false, 14);
  const n = circuitNearest(TRK, car.x, car.y);
  out.crossTurn = { ev, endRoad: n.road, endI: n.i, landingFaceI: TRK.faces[1].i, passedLanding: n.road === 0 && n.i > TRK.faces[1].i + 5 && n.i < TRK.faces[1].i + 200 }; }
// 4: slow down the jump straight (about 12 m/s): short landing in the crossing, then on over the landing ramp
setup('rxc');
{ const r = TRK.roads[0], f = TRK.faces[1].i; const p = mkPath(road(0, 0, f + 200), false);
  const ev = drive(p, 200, () => { const n = circuitNearest(TRK, car.x, car.y); return n.road === 0 && n.i > f + 40 && n.i < f + 300; }, null);
  // second run capped at 12 m/s from 1100 on
  setup('rxc'); const ev2 = drive(p, 300, () => { const n = circuitNearest(TRK, car.x, car.y); return n.road === 0 && n.i > f + 40 && n.i < f + 300; }, 12);
  out.slowCross = { fast: ev, slow: ev2 }; }
// 5: Rallycross laps with the moved jumps
setup('rx');
{ const r = TRK.roads[0], pts = road(0, 0, r.N - 1); const p = mkPath(pts.concat(pts).concat(pts), false);
  const ev = drive(p, 400, () => trk.laps.length >= 2);
  out.rx = { jumps: TRK.jumps.map(j => j.i), ev, laps: trk.laps.map(l => ({ t: +l.t.toFixed(2), valid: l.valid })), offDist: +trk.offDist.toFixed(1) }; }
paused = true;
return JSON.stringify(out, null, 1);
