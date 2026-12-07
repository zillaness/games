// file: jump_land.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-07
// last_updated: 2026-12-07
// description: Drift Gymkhana jump landings in full CPU races (standalone; window.JLARGS parts/maps/models/opp/laps/races/f8/detail). drop: a car parked exactly where a flight off each lip comes down at four speeds, then the flight (you onto a CPU and a CPU onto you, centred and 1.2 m off): landings that came down on the parked car, pairs locked inside each other over 0.5 s, the deepest overlap, how often and how long the flier rode over the roof. race, per map: landings that come down on another car (same level, boxes overlapping), landings under a deck (at road level inside a crossing that has a deck), pairs of cars left inside each other (over 0.4 m deep for over half a second) and the deepest overlap, CPU cars crawling (under 6 m/s) at road level inside a deck crossing for over 2 s, and CPU cars under 1 m/s for over 3 s (the scripted player has no recovery, so it isn't counted).
// ai_update: Update last_updated and version. Append changelog at bottom.
const A = Object.assign({ parts: ['drop', 'race'], maps: ['rx', 'rxc', 'rxf8', 'stadium', 'shore'], models: { rx: 'rally', rxc: 'rally', rxf8: 'rally', stadium: 'truck', shore: 'truck' }, opp: 7, laps: 3, races: 2, tmax: 600, diff: 'med' }, window.JLARGS || {});
const out = [], ev = [];
const who = c => (c === car ? 'you' : 'cpu' + cpus.indexOf(c)) + '{t ' + RACE.t.toFixed(1) + ' i ' + c.rt.i + ' d ' + c.rt.d.toFixed(1) + ' v ' + c.speed.toFixed(1) + ' z ' + (c.z || 0).toFixed(2) + (c.onDeck ? ' deck' : '') + (c.ghost > 0 ? ' ghost' : '') + (c.drop ? ' drop' : '') + (c.rt.lost ? ' lost' : '') + (c.onAlt ? ' alt' : '') + ' resp ' + (c.respawns || 0) + ' landed ' + (c._lt == null ? '-' : (RACE.t - c._lt).toFixed(1)) + '}';
// separating-axis overlap depth of two car boxes (0: apart)
function depth(a, b) {
  let m = 1e9;
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    const o = pr(a) + pr(b) - Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay); if (o <= 0) return 0; m = Math.min(m, o);
  }
  return m;
}
const level = (a, b) => Math.abs((a.z || 0) - (b.z || 0)) <= 0.5;
const S = { landOn: 0, underDeck: 0, lands: 0 };
const a0 = airStep;
airStep = function (h, c) {
  c = c || car; const was = c.air; a0(h, c);
  if (!was || c.air || (c !== car && !cpus.includes(c))) return;      // not the simulated qualifying laps
  S.lands++; c._lt = RACE.t;
  for (const o of [car].concat(cpus)) if (o !== c && !o.air && !o.hid && level(c, o) && depth(c, o) > 0.15) { S.landOn++; break; }
  if (!(c.z > 0.5)) for (const X of (TRK.xings || [])) if (X.h && X.quad && inXingK(X, c.x, c.y) && Math.abs(c.vx * X.tx + c.vy * X.ty) > 0.94 * c.speed) { S.underDeck++; break; }     // heading along the jump leg (a truck on the road below can bounce there)
};
if (A.f8) Object.assign(store.f8, A.f8);
if (A.parts.includes('race')) for (const mp of A.maps) {
  const m = A.models[mp] || 'rally', tot = { lands: 0, landOn: 0, underDeck: 0, stuckPairs: 0, deepest: 0, inCrossing: 0, stalled: 0, respawns: 0, unfinished: 0 };
  for (let rc = 0; rc < A.races; rc++) {
    paused = true; S.landOn = 0; S.underDeck = 0; S.lands = 0;
    if (MAP !== mp) setMap(mp); else applyMap(); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
    Object.assign(store.race, { qual: false, opp: A.opp, diff: A.diff, laps: A.laps, line: 'auto', you: 'off', start: 'standing' });
    leaveRun(); beginRaceSession(); paused = true;
    const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
    const all = [car].concat(cpus), pairT = new Map(), sit = new Map(), slow = new Map(); let t = 0, n = 0;
    while (t < A.tmax && cpus.some(c => c.fin == null)) {
      const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order.length ? RACE.order : [car], RACE.T, TRK.half, STEP);
      input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
      simStep(STEP); t += STEP; n++; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
      if (finished) car.fin = car.fin || RACE.t;
      if (n % 12) continue;                     // 20 times a second
      const dt = 12 * STEP;
      for (let i = 0; i < all.length; i++) {
        const a = all[i];
        if (RACE.phase === 'race' && a.fin == null && a !== car) { const v = a.speed < 1 ? (slow.get(a) || 0) + dt : 0; if (v >= 3 && v - dt < 3) { tot.stalled++; ev.push('stalled ' + who(a)); } slow.set(a, v); }
        let inX = false; if (!a.air && !(a.z > 0.5) && a.speed < 6 && a !== car) for (const X of (TRK.xings || [])) if (X.h && X.quad && inXingK(X, a.x, a.y) && Math.abs((a.x - X.Xx) * X.nx + (a.y - X.Xy) * X.ny) < X.hj - 1) inX = true;
        { const v = inX ? (sit.get(a) || 0) + dt : 0; if (v >= 2 && v - dt < 2) { tot.inCrossing++; ev.push('inCrossing ' + who(a)); } sit.set(a, v); }
        for (let j = i + 1; j < all.length; j++) {
          const b = all[j], k = i * 64 + j;
          const d = a.air || b.air || a.ghost > 0 || b.ghost > 0 || !level(a, b) || Math.abs(a.x - b.x) > 12 || Math.abs(a.y - b.y) > 12 ? 0 : depth(a, b);
          if (d > tot.deepest) tot.deepest = +d.toFixed(2);
          if (d > 1 && !(pairT.get(k) > 0)) ev.push('deep d' + d.toFixed(2) + ' ' + who(a) + ' + ' + who(b));
          const v = d > 0.4 ? (pairT.get(k) || 0) + dt : 0; if (v >= 0.5 && v - dt < 0.5) { tot.stuckPairs++; ev.push('stuck d' + d.toFixed(2) + ' ' + who(a) + ' + ' + who(b)); } pairT.set(k, v);
        }
      }
    }
    tot.lands += S.lands; tot.landOn += S.landOn; tot.underDeck += S.underDeck; tot.respawns += cpus.reduce((q, c) => q + (c.respawns || 0), 0); tot.unfinished += cpus.filter(c => c.fin == null).length;
  }
  out.push(mp + ' ' + m + ' x' + A.races + ': ' + JSON.stringify(tot)); if (A.detail) { out.push(...ev.slice(0, 12)); } ev.length = 0;
}
// ---- drop: a car parked exactly where a flight off each lip comes down, then the flight (you onto a CPU, and a CPU onto you)
if (A.parts.includes('drop')) {
  const placeAt = (c, x, y, th, v) => { c.x = x; c.y = y; c.th = th; c.vx = Math.cos(th) * v; c.vy = Math.sin(th) * v; c.w = 0; c.speed = v; c.u = v; c.lat = 0; c.beta = 0; c.air = false; c.z = 0; c.vz = 0; c.onDeck = false; c.drop = 0; c.xj = false; c.ghost = 0; c.roof = 0; };
  const hold = (c, v) => { const e = v - c.speed; return { steer: 0, throttle: e > 0 ? Math.min(1, e * 0.5) : 0, brake: e < -0.5 ? Math.min(1, -e * 0.2) : 0, handbrake: false }; };
  const ci0 = cpuInput; let cc = null; cpuInput = function (q) { return q === cc ? cc.__inp : ci0.apply(null, arguments); };
  for (const mp of A.maps) {
    const m = A.models[mp] || 'rally';
    paused = true; if (MAP !== mp) setMap(mp); else applyMap(); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
    Object.assign(store.race, { qual: false, opp: 3, diff: 'med', laps: 5, line: 'auto', you: 'off', start: 'standing' });
    leaveRun(); applyMap(); resetRun(); beginRaceSession(); RACE.phase = 'race'; started = true; RACE.t = 0; paused = true;
    cc = cpus[0]; cpus.length = 1; RACE.order = [car, cc]; car.def = CAR; car.P = P;
    const tot = { cases: 0, landedOn: 0, lockedOver05s: 0, deepest: 0, rodeOver: 0, longestRideS: 0, stillTouchingAfter3s: 0 }, bad = [];
    for (const j of TRK.launch) for (const v of [16, 24, 32, 40]) for (const who2 of ['you', 'cpu']) for (const off of [0, 1.2]) {
      const fly = who2 === 'you' ? car : cc, park = who2 === 'you' ? cc : car, th = Math.atan2(j.ty, j.tx), lx = (j.x1 + j.x2) / 2, ly = (j.y1 + j.y2) / 2;
      const run = (parkAt) => {
        placeAt(fly, lx - j.tx * 30, ly - j.ty * 30, th, v);
        if (parkAt) placeAt(park, parkAt[0] - j.ty * off, parkAt[1] + j.tx * off, th, 0); else { const R = RACE.R, q = R.idx(nearestOnRoad(R, lx, ly) + (R.N >> 1)); placeAt(park, R.X[q], R.Y[q], Math.atan2(R.TY[q], R.TX[q]), 0); }     // out of the way, on the track
        if (parkAt && parkAt[2]) { park.z = parkAt[2]; park.onDeck = parkAt[3]; }
        let t = 0, flew = false, land = null, tl = null, over = 0, deep = 0, ride = 0, on = false;
        while (t < 9) {
          const fi = hold(fly, v), pi = { steer: 0, throttle: 0, brake: 1, handbrake: true };
          cc.__inp = fly === cc ? fi : pi; const mi = fly === car ? fi : pi; input.steer = 0; input.throttle = mi.throttle; input.brake = mi.brake; input.handbrake = !!mi.handbrake;
          const was = fly.air; simStep(STEP); t += STEP;
          if (fly.air) flew = true;
          if (fly.roof > 0 && fly.air) ride += STEP;
          if (was && !fly.air && !land) { land = [fly.x, fly.y, fly.z || 0, fly.onDeck || false]; tl = t; }
          if (land && parkAt) { const d = level(fly, park) && !fly.air ? depth(fly, park) : 0; if (t - tl < 0.05 && d > 0.15) on = true; deep = Math.max(deep, d); if (d > 0.4) over += STEP; if (t - tl > 3) return { flew, land, on, over, deep, ride, still: d > 0.05 }; }
          if (land && !parkAt && t - tl > 0.2) break;
        }
        return { flew, land, on, over, deep, ride, still: false };
      };
      const solo = run(null); if (!solo.flew || !solo.land) continue;
      const r = run(solo.land); if (!r.flew) continue;      // a hop so short the flier ran into the parked car before the lip: not a landing
      tot.cases++;
      if (r.on) tot.landedOn++; if (r.over > 0.5) tot.lockedOver05s++; tot.deepest = Math.max(tot.deepest, +r.deep.toFixed(2)); if (r.ride > 0) tot.rodeOver++; tot.longestRideS = Math.max(tot.longestRideS, +r.ride.toFixed(2)); if (r.still) tot.stillTouchingAfter3s++;
      if (r.over > 0.5 || r.still || !r.land) bad.push('lip ' + j.i + ' v ' + v + ' ' + who2 + ' flies, off ' + off + ': deep ' + r.deep.toFixed(2) + ' locked ' + r.over.toFixed(2) + 's ride ' + r.ride.toFixed(2) + (r.land ? '' : ' never landed: flew ' + r.flew + ' flier air ' + fly.air + ' z ' + (fly.z || 0).toFixed(2) + ' v ' + fly.speed.toFixed(1) + ' roof ' + (fly.roof || 0).toFixed(2) + ' gap ' + Math.hypot(fly.x - park.x, fly.y - park.y).toFixed(1) + ' ghost ' + (fly.ghost > 0) + '/' + (park.ghost > 0) + ' resp ' + (fly.respawns || 0)));
    }
    out.push(mp + ' drop: ' + JSON.stringify(tot)); if (A.detail) out.push(...bad.slice(0, 8));
  }
  cpuInput = ci0;
}
airStep = a0;
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-07): Initial release (v1.20: Sam's report of cars landing on each other and getting stuck).
