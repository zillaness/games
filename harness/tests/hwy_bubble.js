// file: hwy_bubble.js
// version: 1.2
// author: Sam Cao
// created: 2026-12-07
// last_updated: 2026-12-07
// description: v1.20 traffic bubble on the Highway (standalone). Per density: a scripted weaver in Passing, then you
//   stopped on the hard shoulder. Reports cars in the bubble, spawns and removals, the nearest any of them happened to
//   you and how many fell inside a 2560x1080 screen's view, overlapping cars, the score against its events (stacks
//   plus banked), cars that passed you while stopped (per lane per minute), and simulation time.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.HBARGS = { sets: [[dens, packed]], secs, stop, model }
const A = Object.assign({ sets: [['light'], ['med'], ['heavy'], ['packed', 'tail'], ['packed', 'jam']], secs: 120, stop: 30, model: 'hybrid', lc: 'normal' }, window.HBARGS || {});
const out = [];
const obb = (a, b) => {
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    if (Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) > pr(a) + pr(b)) return false;
  }
  return true;
};
function weaver(st) {
  const R = RACE.R, ds = RACE.ht.L / R.N, i = car.rt.i, s = i * ds, v = car.speed;
  st.dec -= STEP;
  if (st.dec <= 0) {
    st.dec = 0.3;
    const room = l => { let best = 160; for (const c of cpus) { if (c.hid) continue; const cs = c.kin ? c.k.s : c.rt.i * ds; let d = cs - s; if (d < -RACE.ht.L / 2) d += RACE.ht.L; if (d < -6 || d > 160) continue; const cd = c.kin ? c.k.d : c.rt.d; if (Math.abs(cd - HW.lc(l)) < 3.2) best = Math.min(best, d); } return best; };
    const cur = Math.max(0, Math.min(3, Math.round((car.rt.d + 8) / 4)));
    let bl = cur, br = room(cur) + 15;
    for (const l of [cur - 1, cur + 1]) { if (l < 0 || l > 3 || (l === 3 && s > HW.drop[0] - 120 && s < HW.drop[3])) continue; const r = room(l); if (r > br) { br = r; bl = l; } }
    if (cur === 3 && s > HW.drop[0] - 120 && s < HW.drop[3]) bl = 2;
    st.lane = bl; st.room = Math.min(br, room(bl));
  }
  const dT = st.park ? HW.lc(3) + 5.5 : HW.lc(st.lane), L = 16 + 0.4 * v, j = R.idx(i + Math.round(L / ds));
  const want = Math.atan2(R.Y[j] + R.NY[j] * dT - car.y, R.X[j] + R.NX[j] * dT - car.x);
  let e = want - car.th; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU;
  const vT = st.park ? 0 : Math.min(st.vmax, st.room < 25 ? 20 : st.room < 60 ? 32 : st.vmax);
  input.steer = clamp(e * 2.2 - car.w * 0.15, -1, 1); input.throttle = v < vT ? 1 : 0; input.brake = v > vT + (st.park ? 0 : 4) ? 0.6 : 0; input.handbrake = false;
}
const VW = 2560, VH = 1080;
for (const set of A.sets) {
  const [dens, packed] = set;
  setMap('hwy'); MODE = 'pass'; Object.assign(store.hwy, { dens, packed: packed || 'tail', lc: A.lc, rush: !!A.rush, close: true, traffic: 'around', exits: A.exits || 'closed' }); applyMap();
  Object.assign(store.pass, { limit: 'time', time: 900, contact: 'hits', drift: false });
  setModel(A.model); startGame(); paused = true;
  const st = { dec: 0, lane: 1, room: 160, vmax: 60, park: false }, R = RACE.R, ds = RACE.ht.L / R.N;
  const seen = new Map(); for (const c of cpus) seen.set(c, c.hid);
  let inView = 0, minD = 1e9, spawns = 0, outs = 0, overl = 0, live = 0, liveN = 0, stopPass = 0, steps = 0;
  const t0 = performance.now(); let simMs = 0;
  const total = (A.secs + A.stop) * 240;
  for (let n = 0; n < total; n++) {
    if (n === A.secs * 240) st.park = true;
    weaver(st);
    const a = performance.now(); simStep(STEP); simMs += performance.now() - a; steps++;
    updateCamera(STEP);
    const z = Math.min(VW, VH) / 48 / (1 + car.speed / 40), hx = VW / 2 / z + 4, hy = VH / 2 / z + 4;
    for (const c of cpus) {
      const was = seen.get(c);
      if (was !== c.hid) {
        const x = c.hid ? c._lx : c.x, y = c.hid ? c._ly : c.y, d = Math.hypot(x - car.x, y - car.y);
        if (c.hid) outs++; else spawns++;
        if (!(c.hid && c.k.exitedRamp)) { minD = Math.min(minD, d); if (Math.abs(x - cam.x) < hx && Math.abs(y - cam.y) < hy) inView++; }
        seen.set(c, c.hid);
      }
      if (!c.hid) { c._lx = c.x; c._ly = c.y; }
    }
    if (st.park && n % 24 === 0) for (const c of cpus) { if (c.hid) { c._rs = null; continue; } const r = htRel(c.kin ? c.k.s : c.rt.i * ds); if (c._rs != null && c._rs < 0 && r >= 0 && r < 50) stopPass++; c._rs = r; }
    if (n % 60 === 0) {
      const L2 = cpus.filter(c => !c.hid); live += L2.length; liveN++;
      L2.sort((p, q) => p.x - q.x);
      for (let i = 0; i < L2.length; i++) for (let j = i + 1; j < L2.length && L2[j].x - L2[i].x < 20; j++) { if (Math.abs(L2[i].y - L2[j].y) < 20 && obb(L2[i], L2[j])) overl++; }
    }
  }
  const p = RACE.ps; let stackSum = 0; for (const c of cpus) for (const v of c.ps) if (v !== 'd') stackSum += v;
  // cars that went by you while you were stopped: passes of you (debt markers and re-passes) in the stop window
  out.push(JSON.stringify({ dens, packed: packed || null, carsInBubble: Math.round(live / liveN), pool: RACE.ht.pool.length, spawns, removals: outs, nearestSpawnOrRemovalM: Math.round(minD), insideView: inView, overlaps: overl, passedYouWhileStoppedPerMin: Math.round(stopPass * 60 / A.stop),
    score: RACE.score, stacksPlusBank: stackSum + (p.bank || 0) + 2 * (p.near || 0) - p.hits, ok: stackSum + (p.bank || 0) + 2 * (p.near || 0) - p.hits === RACE.score,
    msPerSimSec: +(simMs / (A.secs + A.stop)).toFixed(1), st: { bubIn: RACE.ht.st.bubIn, bubOut: RACE.ht.st.bubOut, ramps: RACE.ht.st.spawns - (RACE.ht.st.bubIn || 0), exits: RACE.ht.st.exits, knocked: RACE.ht.st.knocked } }));
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-07): Initial release (v1.20).
// v1.1 (2026-12-07): Dropped the loose 'events' figure; the score check counts wrong-way close calls (step 6).
// v1.2 (2026-12-07): Takes exits (window args, default closed) for the v1.20 open exits.
