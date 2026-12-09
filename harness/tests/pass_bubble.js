// file: pass_bubble.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-08
// last_updated: 2026-12-08
// description: v1.20 traffic bubble on the circuits (standalone). Per map, layout, model and density: a scripted
//   driver (the autopilot at window.PBARGS.pp of the CPU pace) runs Passing with Traffic Around you, then stops on the
//   racing line. Reports cars round you, drops and lifts, the nearest any happened to you and how many fell inside a
//   2560x1080 screen's view, crashes of dropped-in CPUs in their first 5 s against the field's rate (contact with
//   another CPU over 3 m/s, leaving the course, or a respawn), cars that went by you while stopped, overlapping cars,
//   the score against its events (stacks plus banked minus hits), and simulation time.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.PBARGS = { runs: [{ map, layout, model, dens, opts, f8 }], secs, stop, pp }
const A = Object.assign({ runs: [{ map: 'roval', layout: 'roval', model: 'hybrid', dens: 'med' }], secs: 150, stop: 30, pp: 1 }, window.PBARGS || {});
const out = [];
const obb = (a, b) => {
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    if (Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) > pr(a) + pr(b)) return false;
  }
  return true;
};
const VW = 2560, VH = 1080;
for (const r of A.runs) {
  paused = true; if (MAP !== r.map) setMap(r.map); if (MODE !== 'pass') setMode('pass'); if (P.key !== r.model) setModel(r.model);
  if (r.layout) store.race.layout = r.layout;
  if (r.f8) { Object.assign(store.f8, r.f8); applyMap(); }
  Object.assign(store.pass, { limit: 'time', time: 900, laps: 5, n: 79, pace: 'mixed', fixed: 'med', def: 'some', contact: 'hits', drift: false, joker: false, close: false, traffic: 'around', dens: r.dens || 'med' }, r.opts || {});
  const pb0 = JSON.stringify(store.pb);
  leaveRun(); startGame(); paused = true;
  const R = RACE.R, ai = newAI(A.pp, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
  // crash events per CPU: contact with another CPU over 3 m/s, going off the course, a respawn
  const ev = []; const cc = carContact, rs = respawn;
  carContact = function (a, b, o) { const v = cc(a, b, o); if (v > 3 && a !== car && b !== car) { ev.push([a, RACE.t, 'hit', yng(a)]); ev.push([b, RACE.t, 'hit', yng(b)]); } return v; };
  respawn = function (c) { ev.push([c, RACE.t, 'respawn', yng(c)]); return rs(c); };
  const born = new Map(), lostWas = new Map(); for (const c of cpus) born.set(c, -99);
  const yng = c => { const b = born.get(c); return b != null && b > -99 && RACE.t - b < 5 ? c.bubK || 'F' : null; };   // judged when the event happens (a pooled car comes back as a new one)
  let liveD = 0, liveDN = 0, inView = 0, minD = 1e9, drops = 0, lifts = 0, overl = 0, live = 0, liveN = 0, steps = 0, simMs = 0, stopPass = 0, newT = 0, oldT = 0, minLive = 1e9;
  let prevSet = new Set(cpus); const expK = {}, seenE = new Map(); const last = new Map();
  const total = Math.round((A.secs + A.stop) * 240), stopAt = Math.round(A.secs * 240);
  for (let n = 0; n < total; n++) {
    if (n < stopAt) {
      const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, car.nb || [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
    } else { input.steer = 0; input.throttle = 0; input.brake = 1; input.handbrake = false; }
    const a = performance.now(); simStep(STEP); simMs += performance.now() - a; steps++;
    routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
    updateCamera(STEP);
    const z = Math.min(VW, VH) / 44 / (1 + car.speed / 45), hx = VW / 2 / z + 4, hy = VH / 2 / z + 4;
    const now = new Set(cpus);
    for (const c of now) if (!prevSet.has(c)) { drops++; born.set(c, RACE.t); lostWas.set(c, !!c.rt.lost); const m = seenE.get(c); if (m) m.t = null; const d = Math.hypot(c.x - car.x, c.y - car.y); minD = Math.min(minD, d); if (Math.abs(c.x - cam.x) < hx && Math.abs(c.y - cam.y) < hy) inView++; }
    for (const c of prevSet) if (!now.has(c)) { lifts++; const p = last.get(c), d = Math.hypot(p[0] - car.x, p[1] - car.y); minD = Math.min(minD, d); if (Math.abs(p[0] - cam.x) < hx && Math.abs(p[1] - cam.y) < hy) inView++; }
    prevSet = now;
    for (const c of cpus) {
      last.set(c, [c.x, c.y]);
      const lw = lostWas.get(c), ls = !!c.rt.lost; if (ls && !lw) ev.push([c, RACE.t, 'off', yng(c)]); lostWas.set(c, ls);
      if (RACE.t - born.get(c) < 5) { newT += STEP; expK[c.bubK] = (expK[c.bubK] || 0) + STEP; } else oldT += STEP;
    }
    if (n >= stopAt && n % 24 === 0) for (const c of cpus) { if (!RACE.bub) break; const rr = pbRel(c); if (c._rs != null && c._rs < 0 && rr >= 0 && rr < 50) stopPass++; c._rs = rr; }
    if (n % 60 === 0) {
      live += cpus.length; liveN++; if (n < stopAt && n > 240 * 10) { liveD += cpus.length; liveDN++; } if (n > 240 * 10) minLive = Math.min(minLive, cpus.length);
      const L2 = cpus.slice().sort((p, q) => p.x - q.x);
      for (let i = 0; i < L2.length; i++) for (let j = i + 1; j < L2.length && L2[j].x - L2[i].x < 20; j++) if (Math.abs(L2[i].y - L2[j].y) < 20 && Math.abs((L2[i].z || 0) - (L2[j].z || 0)) < 0.5 && obb(L2[i], L2[j])) overl++;
    }
  }
  carContact = cc; respawn = rs;
  // crash incidents (any event, then nothing new for that car for 3 s) in a car's first 5 s against later (initial fill counts as later)
  let eNew = 0, eOld = 0; const kinds = { hit: [0, 0], off: [0, 0], respawn: [0, 0] }, byK = { F: 0, B: 0 };
  for (const [c, t, k, yk] of ev) { const key = k + (c.num || 0); const m = seenE.get(c) || {}; const tl = m.t; m.t = t; seenE.set(c, m); if (tl != null && t - tl < 3) continue; if (yk) { eNew++; kinds[k][0]++; byK[yk] = (byK[yk] || 0) + 1; } else { eOld++; kinds[k][1]++; } }
  const p = RACE.ps; let stackSum = 0; for (const c of cpus) for (const v of c.ps) if (v !== 'd') stackSum += v;
  const sum = stackSum + (p.bank || 0) - p.hits + (p.joker || 0);
  out.push(JSON.stringify({ run: r.map + '/' + RACE.L.key + ' ' + r.model + ' ' + (r.dens || 'med') + (r.opts ? ' ' + JSON.stringify(r.opts) : ''), win: RACE.bub ? [RACE.bub.back, RACE.bub.front] : 'whole road', carsRoundYou: Math.round(live / liveN), carsDriving: Math.round(liveD / Math.max(1, liveDN)), fewest: minLive, pool: RACE.bub ? RACE.bub.pool.length : 0, overlapsPer100CarSamples: +(overl / Math.max(1, live) * 100).toFixed(2),
    drops, lifts, st: RACE.bub ? RACE.bub.st : null, nearestDropOrLiftM: Math.round(minD), insideView: inView, overlaps: overl,
    crashPerCarMin: { first5s: +(eNew / Math.max(1e-9, newT) * 60).toFixed(2), field: +(eOld / Math.max(1e-9, oldT) * 60).toFixed(2), newCarS: Math.round(newT), kinds, perKind: Object.keys(expK).map(k => k + ' ' + (byK[k] || 0) + ' in ' + Math.round(expK[k]) + ' car-s = ' + ((byK[k] || 0) / expK[k] * 60).toFixed(1) + '/min').join(', ') },
    passedYouWhileStoppedPerMin: Math.round(stopPass * 60 / A.stop), score: RACE.score, events: sum, ok: sum === RACE.score, passes: p.passes, re: p.re, hits: p.hits, lap: car.rt.lap,
    msPerFrame: +(simMs / (steps / 4)).toFixed(2) }));
  store.pb = JSON.parse(pb0);
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-08): Initial release (v1.20 step 9).
