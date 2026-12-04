// Headless helpers: race setup with no CPUs, and an autopilot that drives the player car along any path.
function H_setup(layout, model, pen, forgive, opp) {
  paused = true;
  if (MAP !== 'roval') setMap('roval');
  if (MODE !== 'race') setMode('race');
  if (P.key !== model) setModel(model);
  Object.assign(store.race, { layout, pen: pen || 'time', forgive: forgive || 'back', qual: false, opp: opp || 3, start: 'standing' });
  leaveRun(); beginRaceSession();
  RACE.phase = 'race'; started = true; RACE.t = 0; paused = true;
  if (!opp) { cpus.length = 0; RACE.order = [car]; }
  car.def = CAR; car.P = P;
}
function H_place(iraw, v) {
  const R = RACE.R, i = R.idx(iraw), lap = 1 + Math.floor(iraw / R.N);
  placeOnRoute(car, i, RACE.line.O[i]);
  car.vx = Math.cos(car.th) * v; car.vy = Math.sin(car.th) * v;
  car.rt = makeRouteState(i, lap); car.rt.prog = lap * R.N + i; car.maxLap = lap; car.rt.pen = 0;
  car.cutStats = { cuts: 0, forgiven: 0, served: 0, missed: 0, added: 0 }; car.det = newDetourState();
  car.hitT = null; car.blockT = null;
}
// A path that follows the route from index a0 to a, goes straight (sampled) to b, then follows the route on.
function H_cutPath(a, b, extra) {
  const R = RACE.R, N = R.N, pts = [];
  for (let q = a - 600; q <= a; q += 2) { const i = R.idx(q); pts.push([R.X[i] + R.NX[i] * RACE.line.O[i], R.Y[i] + R.NY[i] * RACE.line.O[i]]); }
  const A = pts[pts.length - 1], ib = R.idx(b), B = [R.X[ib] + R.NX[ib] * RACE.line.O[ib], R.Y[ib] + R.NY[ib] * RACE.line.O[ib]];
  const mid = extra || [];
  const way = [A].concat(mid).concat([B]);
  for (let w = 0; w < way.length - 1; w++) { const p = way[w], q = way[w + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2)); for (let k = 1; k <= n; k++) pts.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }
  for (let q = b + 2; q <= b + 600; q += 2) { const i = R.idx(q); pts.push([R.X[i] + R.NX[i] * RACE.line.O[i], R.Y[i] + R.NY[i] * RACE.line.O[i]]); }
  return pts;
}
function H_pathRoute(pts, closed) {
  const Rp = sampleRoad(pts, !!closed);
  const O = new Float64Array(Rp.N);
  const ln = buildLine(Rp, 0.01, 0, O);              // follow the path itself: no relaxing across the road
  return { R: Rp, line: ln, plan: speedPlan(ln, RACE.T) };
}
// Drive the player along path P0 (or the race line if null) until stop() or maxT. Returns elapsed time.
function H_drive(path, stop, maxT, onStep) {
  const R = path ? path.R : RACE.R, line = path ? path.line : RACE.line, plan = path ? path.plan : RACE.plan;
  let j0 = nearestOnRoad(R, car.x, car.y);
  const ai = newAI(1, makeRouteState(j0, 0));
  let t = 0;
  while (t < maxT) {
    const inp = cpuInput(car, ai, R, line, plan, [car], RACE.T, path ? 30 : TRK.half, STEP);
    input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    simStep(STEP); t += STEP;
    routeTrack(R, ai.rt, car.x, car.y, path ? 30 : TRK.half, car.speed * STEP);
    if (onStep) onStep(t);
    if (stop(t)) break;
  }
  input.steer = 0; input.throttle = 0; input.brake = 0;
  return t;
}
// Path: race line up to route point a, then waypoints (world coords), then race line from route point b on.
function H_viaPath(a, way, b) {
  const R = RACE.R, pts = [], lp = i => { i = R.idx(i); return [R.X[i] + R.NX[i] * RACE.line.O[i], R.Y[i] + R.NY[i] * RACE.line.O[i]]; };
  for (let q = a - 600; q <= a; q += 2) pts.push(lp(q));
  const seq = [pts[pts.length - 1]].concat(way).concat([lp(b)]);
  for (let w = 0; w < seq.length - 1; w++) { const p = seq[w], q = seq[w + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2)); for (let k = 1; k <= n; k++) pts.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }
  for (let q = b + 2; q <= b + 600; q += 2) pts.push(lp(q));
  return H_pathRoute(pts);
}
// Points along a road between two of its indices (dir +1/-1), every 3 points.
function H_roadPts(r, i0, i1, dir) { const o = TRK.roads[r], out = []; for (let q = i0; ; q += dir) { const i = o.idx(q); if (((q - i0) * dir) % 3 === 0) out.push([o.X[i], o.Y[i]]); if (i === o.idx(i1)) break; } return out; }
function H_routeIdx(pt) { return nearestOnRoad(RACE.R, pt[0], pt[1]); }
// Time from route progress s to e on the race line (clean) and along a path (cut), plus penalty added.
function H_compare(path, s, e, pre) {
  const N = RACE.R.N, v0 = RACE.plan[RACE.R.idx(s - pre)];
  const run = pth => {
    H_place(s - pre, v0);
    let ts = null, te = null;
    H_drive(pth, t => te != null, 200, t => { if (ts == null && car.rt.prog >= N + s) ts = t; if (te == null && car.rt.prog >= N + e) te = t; });
    return { t: te == null ? null : te - ts, pen: car.rt.pen || 0, st: Object.assign({}, car.cutStats) };
  };
  const c = run(null), k = run(path);
  return { clean: +c.t.toFixed(2), cut: k.t && +k.t.toFixed(2), pen: k.pen, cuts: k.st.cuts, net: k.t && +(k.t + k.pen - c.t).toFixed(2), cleanPen: c.pen };
}
function H_teleport(iraw, v) {
  const R = RACE.R, i = R.idx(iraw), lap = 1 + Math.floor(iraw / R.N);
  placeOnRoute(car, i, RACE.line.O[i]); car.vx = Math.cos(car.th) * v; car.vy = Math.sin(car.th) * v;
  car.rt.i = i; car.rt.lap = lap; car.rt.prog = lap * R.N + i; car.rt.lost = false; car.maxLap = Math.max(car.maxLap, lap);
  if (car.det) car.det.lastI = null;
}
// The detour loop for the current layout: route entry index, road-1 points round the loop, route rejoin index.
function H_detourLoop(entry) {
  const o = TRK.roads[1], ex = RACE.det.ex, R = RACE.R, ep = [R.X[entry], R.Y[entry]];
  let best = null;
  for (let i = 0; i < o.N; i++) {
    const p = o.idx(i - 1); if (ex[i] === ex[p]) continue;
    const s = ex[i] ? i : p, dir = ex[i] ? 1 : -1, d = Math.hypot(o.X[s] - ep[0], o.Y[s] - ep[1]);
    if (!best || d < best.d) best = { d, s, dir };
  }
  const pts = []; let q = best.s, i = o.idx(q), runs = 0;
  for (let k = 0; k < o.N; k++) if (ex[k] && !ex[o.idx(k - 1)]) runs++;
  if (runs > 1) { for (let k = 0; k < o.N - 30; k++) { pts.push([o.X[i], o.Y[i]]); q += best.dir; i = o.idx(q); } }
  else while (ex[i]) { pts.push([o.X[i], o.Y[i]]); q += best.dir; i = o.idx(q); }
  for (let k = 0; k < 20; k++) { pts.push([o.X[i], o.Y[i]]); q += best.dir; i = o.idx(q); }
  const end = pts[pts.length - 1];
  return { pts: pts.filter((_, k) => k % 3 === 0), rejoin: nearestOnRoad(R, end[0], end[1]) };
}
