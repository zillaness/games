// file: hwy_race.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-08
// last_updated: 2026-12-08
// description: v1.20 street race on the Highway (prepend lib.js). Per format and setting: a scripted weaver races
//   CPU rivals through the traffic. Reports, per run: each rival's finish (kept counting after you finish), the
//   longest it sat stuck behind traffic and where, respawns, lane changes, traffic it hit, rival/traffic overlaps left
//   after the contact step (cars the contact code didn't see), your finish and place, Battle's end (gap or time), and
//   simulation cost.
// ai_update: Update last_updated and version. Append changelog at bottom.
// window.HRARGS = { sets: [[fmt, dens, lc]], runs, model, opp, laps, vmax, exits, diff, maxT }
const A = Object.assign({ sets: [['sprint', 'med', 'normal'], ['laps', 'med', 'normal'], ['battle', 'med', 'normal']], runs: 2, model: 'hybrid', opp: 3, laps: 2, vmax: 62, exits: 'closed', diff: 'med', maxT: 420, traffic: 'around' }, window.HRARGS || {});
const obb = (a, b) => {
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    if (Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) > pr(a) + pr(b) - 0.05) return false;
  }
  return true;
};
function weaver(st) {
  const R = RACE.R, ds = RACE.ht.L / R.N, i = car.rt.i, s = i * ds, v = car.speed;
  st.dec -= STEP;
  if (st.dec <= 0) {
    st.dec = 0.3;
    const room = l => { let best = 160; for (const c of cpus.concat(RACE.ht.rv)) { if (c.hid) continue; const cs = c.kin ? c.k.s : c.rt.i * ds; let d = cs - s; d -= Math.round(d / RACE.ht.L) * RACE.ht.L; if (d < -6 || d > 160) continue; const cd = c.kin ? c.k.d : c.rt.d; if (Math.abs(cd - HW.lc(l)) < 3.2) best = Math.min(best, d); } return best; };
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
}
const out = [];
for (const [fmt, dens, lc] of A.sets) for (let run = 0; run < A.runs; run++) {
  setMap('hwy'); setMode('street'); Object.assign(store.street, { fmt, opp: A.opp, laps: A.laps }); store.race.diff = A.diff;
  Object.assign(store.hwy, { dens, packed: 'tail', lc, rush: !!A.rush, close: true, traffic: A.traffic, exits: A.exits }); applyMap();
  setModel(A.model); startGame(); paused = true;
  const SRr = RACE.sr, rv = RACE.ht.rv, N = RACE.R.N, ds = RACE.ht.L / N, st = { dec: 0, lane: 1, room: 160, vmax: A.vmax };
  const fin = new Map(), hits = new Map(), ov = new Map(), ovRun = new Map(); let simMs = 0, steps = 0, meBlk = 0, meBlkMax = 0, myFin = null, myPos = null, battle = null, live = 0, liveN = 0;
  for (const c of rv) { hits.set(c, 0); ov.set(c, 0); ovRun.set(c, 0); c._ht = null; }
  for (let n = 0; n < A.maxT * 240; n++) {
    weaver(st);
    const a = performance.now(); simStep(STEP); simMs += performance.now() - a; steps++;
    const t = RACE.t - SRr.t0;
    for (const c of rv) {
      if (c.hitT != null && c.hitT !== c._ht) { c._ht = c.hitT; hits.set(c, hits.get(c) + 1); }
      if (SRr.green && !fin.has(c) && fmt !== 'battle' && c.rt.prog >= SRr.fP) fin.set(c, +t.toFixed(1));
      if (n % 12 === 0) { let o = null; for (const q of cpus) if (!q.hid && Math.abs(q.x - c.x) < 12 && Math.abs(q.y - c.y) < 12 && obb(c, q)) { o = q; break; } if (o) { ovRun.set(c, ovRun.get(c) + 1); if (ovRun.get(c) > ov.get(c)) { ov.set(c, ovRun.get(c)); if (ovRun.get(c) >= 3) c._ovWhy = { t: +t.toFixed(1), s: Math.round(c.rt.i * ds), d: +c.rt.d.toFixed(1), ghost: +c.ghost.toFixed(1), kin: o.kin, ramp: !!o.k.ramp, lane: o.k.lane, od: +o.rt.d.toFixed(1), lz: o.lz || 0, ost: o.free ? 'free' : 'kin' }; } } else ovRun.set(c, 0); }
      if (c.srBlk > 15 && !c._blkWhy) { let w = null, bd = 99; for (const o of c.nb || []) { if (o === car || o.rv || !o.rt) continue; const dp = progGap(o, c.ai) * ds; if (dp > 0 && dp < 30 && Math.abs(o.rt.d - c.rt.d) < 2.4 && dp < bd) { bd = dp; w = o; } } c._blkWhy = w && { t: +t.toFixed(1), s: Math.round(c.rt.i * ds), d: +c.rt.d.toFixed(1), v: +c.speed.toFixed(1), lane: c.lane, slot: !!c.slot, cap: c.ai.vCap && +c.ai.vCap.toFixed(1), o: { dp: +bd.toFixed(1), d: +w.rt.d.toFixed(1), v: +w.speed.toFixed(1), kin: w.kin, free: !!w.free, lane: w.k.lane, ramp: !!w.k.ramp, lc: !!w.k.lc, want: w.k.want, merge: w.k.merge, wantT: w.k.wantT && +w.k.wantT.toFixed(1) } }; }
    }
    if (n % 240 === 0) { live += cpus.length - RACE.ht.pool.length; liveN++; }
    if (SRr.green && !SRr.done) { let held = false; for (const o of cpus) { if (o.hid) continue; let d = (o.kin ? o.k.s : o.rt.i * ds) - car.rt.i * ds; d -= Math.round(d / RACE.ht.L) * RACE.ht.L; if (d > 0 && d < 30 && Math.abs(o.rt.d - car.rt.d) < 2.4 && car.speed < o.speed + 3) { held = true; break; } } meBlk = held ? meBlk + STEP : 0; meBlkMax = Math.max(meBlkMax, meBlk); }
    if (SRr.done && myFin == null) { myFin = fmt === 'battle' ? +SRr.t.toFixed(1) : car.srFin != null ? +car.srFin.toFixed(1) : null; myPos = SRr.order.indexOf(car) + 1; if (fmt === 'battle') battle = { win: SRr.win, byGap: SRr.byGap, gap: Math.round(SRr.gap), t: +SRr.t.toFixed(1) }; }
    if (fmt === 'battle' ? SRr.done : SRr.done && rv.every(c => fin.has(c))) break;
  }
  out.push(JSON.stringify({ fmt, dens, lc, run, model: A.model, you: { fin: myFin, pos: myPos, stuckMax: +meBlkMax.toFixed(1) }, battle,
    rivals: rv.map(c => ({ n: c.name, p: c.pers, fin: fin.has(c) ? fin.get(c) : null, stuckMax: +c.srBlkMax.toFixed(1), at: c.srBlkAt, resp: c.respawns || 0, lanes: c.lanes, hits: hits.get(c), ovMax: ov.get(c), ovWhy: c._ovWhy, blkWhy: c._blkWhy })),
    carsAvg: Math.round(live / Math.max(1, liveN)), simSec: +(steps / 240).toFixed(0), msPerSimSec: +(simMs / (steps / 240)).toFixed(1) }));
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-08): Initial release (v1.20 step 8, street race).
