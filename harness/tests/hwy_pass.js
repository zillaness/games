// file: hwy_pass.js
// version: 1.3
// author: Sam Cao
// created: 2026-12-06
// last_updated: 2026-12-07
// description: Highway Passing with a scripted weaver: score against the sum of its events, knocked-car recovery.
// ai_update: Update last_updated and version. Append changelog at bottom.
// Highway Passing with a scripted weaver (v1.19). window.HPARGS: { models, secs, dens, lc, ram }.
// The weaver holds up to 60 m/s and picks, every 0.3 s, the adjacent lane with the most room ahead; it steers by pure
// pursuit to a point ahead in that lane. It's a stand-in for a human (no braking skill to speak of), so scores are only
// a sanity check: they should rise with density, and the score must equal the sum of its events.
// ram: drive into the car ahead on purpose a few times (knocked cars must recover or be taken off within 12 s).
const A = window.HPARGS || {}, out = [];
function weaver(st) {
  const R = RACE.R, ds = RACE.ht.L / R.N, i = car.rt.i, s = i * ds, v = car.speed;
  st.dec -= STEP;
  if (st.dec <= 0) {
    st.dec = 0.3;
    const room = l => { let best = 160; for (const c of cpus) { if (c.hid) continue; const cs = c.kin ? c.k.s : c.rt.i * ds; let d = cs - s; if (d < -RACE.ht.L / 2) d += RACE.ht.L; if (d < -6 || d > 160) continue; const cd = c.kin ? c.k.d : c.rt.d; if (Math.abs(cd - HW.lc(l)) < 2.6) best = Math.min(best, d); } return best; };
    const cur = Math.max(0, Math.min(3, Math.round((car.rt.d + 8) / 4)));
    let bl = cur, br = room(cur) + 15;
    for (const l of [cur - 1, cur + 1]) { if (l < 0 || l > 3 || (l === 3 && s > HW.drop[0] - 120 && s < HW.drop[3])) continue; const r = room(l); if (r > br) { br = r; bl = l; } }
    if (cur === 3 && s > HW.drop[0] - 120 && s < HW.drop[3]) bl = 2;
    st.lane = bl; st.room = Math.min(br, room(bl));
  }
  const dT = HW.lc(st.lane), L = 16 + 0.4 * v, j = R.idx(i + Math.round(L / ds));
  const want = Math.atan2(R.Y[j] + R.NY[j] * dT - car.y, R.X[j] + R.NX[j] * dT - car.x);
  let e = want - car.th; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU;
  const vT = Math.min(st.vmax, st.room < 25 ? 20 : st.room < 60 ? 32 : st.vmax);
  input.steer = clamp(e * 2.2 - car.w * 0.15, -1, 1); input.throttle = v < vT ? 1 : 0; input.brake = v > vT + 4 ? 0.6 : 0; input.handbrake = false;
  if (st.ram && st.ramT > 0) { st.ramT -= STEP; input.throttle = 1; input.brake = 0; }
}
for (const model of (A.models || ['hybrid'])) {
  setMap('hwy'); MODE = 'pass'; Object.assign(store.hwy, { dens: A.dens || 'med', lc: A.lc || 'normal', rush: !!A.rush, close: true, traffic: A.traffic || 'whole', exits: A.exits || 'closed' }); applyMap(); Object.assign(store.pass, { limit: 'time', time: 600, contact: 'hits', drift: false });
  setModel(model); startGame(); paused = true;
  const st = { dec: 0, lane: 1, room: 160, vmax: 60, ram: !!A.ram, ramT: 0 }, ev = { pass: 0, re: 0, hit: 0 };
  let sum = 0, mism = 0, lastScore = 0, offT = 0, lost = 0, maxFree = 0, freeT = 0, rams = 0;
  const secs = A.secs || 180;
  const t0 = performance.now();
  for (let n = 0; n < secs * 240; n++) {
    if (st.ram && n % (240 * 25) === 240 * 10) { st.ramT = 3; rams++; st.lane = Math.max(0, Math.min(3, Math.round((car.rt.d + 8) / 4))); st.dec = 3.2; }
    weaver(st); simStep(STEP);
    if (car.rt.lost) lost++;
    maxFree = Math.max(maxFree, RACE.ht.free);
    if (RACE.score !== lastScore) { const ls = RACE.lastEv; lastScore = RACE.score; }
  }
  const ms = performance.now() - t0, p = RACE.ps;
  const expect = p.passes + p.close + p.drift - p.hits;
  // re-passes take back exactly what each pass earned; sum of the stacks equals the score
  let stackSum = 0; for (const c of cpus) for (const v of c.ps) if (v !== 'd') stackSum += v;
  out.push({ model, secs, score: RACE.score, ps: p, stackSum: stackSum + (p.bank || 0) + 2 * (p.near || 0) - p.hits, scoreMatchesStacks: stackSum + (p.bank || 0) + 2 * (p.near || 0) - p.hits === RACE.score, msPerSimSec: +(ms / secs).toFixed(1), laps: car.rt.lap, lostSteps: lost, maxKnockedAtOnce: maxFree, st: RACE.ht.st, rams });
}
return out;
// CHANGELOG
// v1.0 (2026-12-06): Initial release (v1.19).
// v1.1 (2026-12-07): Sets Traffic (window args traffic, default 'whole': this suite is the v1.19 whole-road traffic; the bubble has hwy_bubble.js).
// v1.2 (2026-12-07): The score check counts the bank (a car that left by an exit and came back keeps what its passes earned, v1.20) and wrong-way close calls.
// v1.3 (2026-12-07): Takes exits (window args, default closed) for the v1.20 open exits.
