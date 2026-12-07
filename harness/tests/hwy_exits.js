// file: hwy_exits.js
// version: 1.0
// author: Sam Cao
// created: 2026-12-07
// last_updated: 2026-12-07
// description: Drift Gymkhana v1.20 open exits on the Highway (standalone, prepend lib.js; window.HEARGS parts/secs/sets/traffic/model). closed: the Closed map is the map as it was. traffic: traffic alone with the exits open (overlaps at the same height, stuck cars, cars round each loop). drive: the autopilot round every loop to the other carriageway. under: along both carriageways under the bridges.
// ai_update: Update last_updated and version. Append changelog at bottom.
const A = window.HEARGS || {}, parts = A.parts || ['closed', 'traffic', 'drive', 'under'], out = {};
const setup = (exits, o, mode) => { setMap('hwy'); MODE = mode || 'cruise'; Object.assign(store.hwy, { dens: 'med', lc: 'normal', rush: false, traffic: 'whole', exits }, o || {}); applyMap(); startGame(); paused = true; };
const obb = (a, b) => {
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    if (Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) > pr(a) + pr(b)) return false;
  }
  return true;
};
const hsh = a => { let x = 0; for (const v of a) x = (x * 31 + Math.round(v * 100)) | 0; return x; };
if (parts.includes('closed')) {
  // the Closed map against the numbers of the build before open exits (commit 31363bd)
  setMap('hwy'); store.hwy.exits = 'closed'; applyMap();
  const C = TRK, got = { roads: C.roads.length, rN: C.roads.map(r => r.N).join(), rh: C.roads.map(r => hsh(r.X.concat(r.Y))).join(), walls: C.walls.length, wh: hsh(C.walls.flatMap(w => [w.x, w.y, w.r])), guard: hsh(C.hwy.guard.map(g => g == null ? -1 : g)), decks: C.hwy.decks.length, loops: C.hwy.loops.length, tallWalls: C.walls.filter(w => w.z !== undefined).length };
  const want = { roads: 6, rN: '5127,223,204,186,177,4971', rh: '1891401745,1550802226,1993938352,-928525969,1725514984,825427284', walls: 16657, wh: 168070807, guard: -155098948, decks: 2, loops: 0, tallWalls: 0 };
  out.closed = { same: Object.keys(want).every(k => want[k] === got[k]), diff: Object.keys(want).filter(k => want[k] !== got[k]).map(k => [k, got[k]]) };
}
if (parts.includes('traffic')) {
  out.traffic = [];
  for (const [dens, lc, traffic] of (A.sets || [['med', 'normal', 'whole'], ['heavy', 'erratic', 'whole'], ['light', 'calm', 'whole']])) {
    setup('open', { dens, lc, traffic });
    const secs = A.secs || 300, HT = RACE.ht, n0 = [cpus.filter(c => !c.hid).length, HT.oc.filter(c => !c.hid).length];
    let overl = 0, ovDet = [], stuck = new Map(), stuckMax = 0, stuckAt = null, steps = 0, onLoop = 0, maxOnLoop = 0;
    const park = () => { car.x = W / 2; car.y = H / 2; car.vx = 0; car.vy = 0; car.rt.lost = true; };
    const t0 = performance.now();
    for (let t = 0; t < secs; t += STEP) {
      park(); raceStep(STEP); steps++;
      if (steps % 30) continue;
      const live = cpus.concat(HT.oc).filter(c => !c.hid).sort((p, q) => p.x - q.x);
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length && live[j].x - live[i].x < 20; j++) {
        const a = live[i], b = live[j]; if (Math.abs(a.y - b.y) > 20 || Math.abs((a.lz || 0) - (b.lz || 0)) > 0.5) continue;
        if (obb(a, b)) { overl++; if (ovDet.length < 6) ovDet.push([a, b].map(c => ({ opp: !!c.opp, kin: c.kin, s: +c.k.s.toFixed(1), d: +c.rt.d.toFixed(2), lane: c.k.lane, v: +c.k.v.toFixed(1), lp: c.k.lp ? c.k.lp.Q.kind + c.k.lp.Q.j + '@' + Math.round(c.k.lp.q) : null, ramp: c.k.ramp ? (c.k.ramp.off ? 'off' : 'on') : null, mo: c.k.mo || 0, lc: !!c.k.lc }))); }
      }
      let nl = 0;
      for (const c of live) {
        if (c.k.lp) nl++;
        const sl = c.speed < 1 && !(c.k.slow > 0), v = sl ? (stuck.get(c) || 0) + 30 * STEP : 0; stuck.set(c, v);
        if (v > stuckMax) { stuckMax = v; stuckAt = { opp: !!c.opp, s: Math.round(c.k.s), lane: c.k.lane, lp: c.k.lp ? c.k.lp.Q.kind + c.k.lp.Q.j + '@' + Math.round(c.k.lp.q) + '/' + c.k.lp.Q.N : null, ramp: !!c.k.ramp, want: c.k.want }; }
      }
      onLoop += nl; maxOnLoop = Math.max(maxOnLoop, nl);
    }
    const st = HT.st;
    out.traffic.push({ dens, lc, traffic, ours: [n0[0], cpus.filter(c => !c.hid).length], theirs: [n0[1], HT.oc.filter(c => !c.hid).length], msPerSimSec: +((performance.now() - t0) / secs).toFixed(2), overlapSamples: overl, ovDet, stuckMaxS: +stuckMax.toFixed(1), stuckAt,
      loopA: st.loopA || 0, mergeA: st.mergeA || 0, exitB: st.exitB || 0, loopB: st.loopB || 0, avgOnLoops: +(onLoop / (steps / 30)).toFixed(1), maxOnLoops: maxOnLoop, knocked: st.knocked, gaveUp: st.gaveUp, unstuck: st.unstuck });
  }
}
// a point of the main road at (s, d)
const at = (s, d) => hwAt(TRK.roads[0], s, d);
const put = (s, d, dir, v) => { const R = RACE.R, i = R.idx(Math.round(s * R.N / RACE.ht.L)), p = at(s, d); car.x = p[0]; car.y = p[1]; car.th = Math.atan2(dir * R.TY[i], dir * R.TX[i]); car.vx = Math.cos(car.th) * v; car.vy = Math.sin(car.th) * v; car.w = 0; car.rt = makeRouteState(i, 0); car.rt.prog = i; car.lp = null; car.lz = 0; car.air = false; };
if (parts.includes('drive')) {
  out.drive = [];
  for (const model of (A.models || ['hybrid', 'momentum'])) {
    setup('open', { dens: 'light', lc: 'calm' }); if (P.key !== model) { setModel(model); setup('open', { dens: 'light', lc: 'calm' }); }
    for (const Q of TRK.hwy.loops) {
      const I = Q.I, r = Q.r, pts = [], isA = Q.kind === 'A';
      if (isA) { for (let s = I.ex[1] - 40; s < I.sd; s += 3) pts.push(at(s, 8)); const o = TRK.roads[1 + Q.j * 2]; for (let q = 0; q < o.N; q += 3) pts.push([o.X[q], o.Y[q]]); for (let q = 3; q < Q.qLane + 60; q += 3) pts.push([r.X[q], r.Y[q]]); const sE = Q.S[Q.qLane + 60]; for (let u = 20; u < 220; u += 3) pts.push(at(sE - u, -30.8 - 4 * Math.max(0, 1 - u / 60))); }
      else { const s0 = 2 * I.sx - I.ex[1] + 70; for (let u = 0; u < 60; u += 3) pts.push(at(s0 - u, -30.8 - 4 * u / 60)); const q0 = Q.S.findIndex(s => s < s0 - 60); for (let q = q0; q < Q.N; q += 3) pts.push([r.X[q], r.Y[q]]); const o = TRK.roads[2 + Q.j * 2]; for (let q = 2; q < o.N; q += 3) pts.push([o.X[q], o.Y[q]]); for (let u = 4; u < 200; u += 3) pts.push(at(I.sj + u, 8 - 4 * Math.min(1, u / 60))); }
      const path = H_pathRoute(pts);
      if (isA) put(I.ex[1] - 40, 8, 1, 22); else put(2 * I.sx - I.ex[1] + 70, -30.8, -1, 24);
      car.ghost = 1e9;
      let maxZ = 0, offSteps = 0, steps = 0, onLoopSteps = 0, wasLost = false, minV = 99, hits = 0, lastImp = lastImpactAt, sides = new Set(), dMax = 0, hitAt = [];
      const t = H_drive(path, tt => { const done = isA ? (!car.rt.lost && car.rt.d < -20 && car.rt.d > -33 && tt > 8 && !car.lz) : (!car.rt.lost && car.rt.d < 6 && car.rt.d > -12 && tt > 8); return done && path.R.N - nearestOnRoad(path.R, car.x, car.y) < 40; }, 150, tt => {
        steps++; maxZ = Math.max(maxZ, car.lz || 0); if (car.offTrack) offSteps++; if (car.lp && car.lp.Q === Q) { onLoopSteps++; dMax = Math.max(dMax, Math.abs(car.lp.d)); } if (car.rt.lost) wasLost = true; if (tt > 2) minV = Math.min(minV, car.speed);
        if (lastImpactAt !== lastImp) { hits++; lastImp = lastImpactAt; if (hitAt.length < 4) hitAt.push({ q: car.lp ? car.lp.q : null, off: car.lp ? +car.lp.d.toFixed(1) : null, z: +(car.lz || 0).toFixed(1), s: Math.round(car.rt.i * RACE.ht.L / RACE.R.N), mph: Math.round(car.speed / MPH) }); } sides.add(RACE.ht.side);
      });
      out.drive.push({ model, loop: Q.kind + (Q.j + 1), secs: +t.toFixed(1), arrived: t < 150, side: RACE.ht.side, d: +car.rt.d.toFixed(1), lost: car.rt.lost, wasOffLap: wasLost, maxHeight: +maxZ.toFixed(2), offRoadSteps: offSteps, wallHits: hits, hitAt, minMph: +(minV / MPH).toFixed(0), maxOffCentre: +dMax.toFixed(1), onLoopS: +(onLoopSteps * STEP).toFixed(1) });
    }
  }
}
if (parts.includes('under')) {
  // along each carriageway under both bridges, in each lane's middle and along both edges: no bridge wall may touch you
  setup('open', { dens: 'light', lc: 'calm' });
  out.under = [];
  for (const Q of TRK.hwy.loops) {
    const sB = Q.kind === 'A' ? Q.I.sx - 10 - HW.loop.r : Q.I.sx + 10 + HW.loop.r;
    for (const [d, dir] of [[-11, 1], [-4, 1], [4, 1], [9.5, 1], [-15.5, -1], [-22.8, -1], [-30.8, -1], [-34, -1]]) {
      put(sB - dir * 60, d, dir, 30); car.ghost = 1e9;
      let hits = 0, lastImp = lastImpactAt, maxZ = 0, minV = 99, att = 0;
      for (let t = 0; t < 4; t += STEP) { input.steer = 0; input.throttle = 0.4; input.brake = 0; simStep(STEP); if (lastImpactAt !== lastImp) { hits++; lastImp = lastImpactAt; } maxZ = Math.max(maxZ, car.lz || 0); minV = Math.min(minV, car.speed); if (car.lp && car.lp.Q.Z[car.lp.q] > 0.6) att++; }
      if (hits || maxZ > 0.01 || att) out.under.push({ loop: Q.kind + (Q.j + 1), d, hits, maxZ, att, minV: +minV.toFixed(1) });
    }
  }
  out.underRuns = TRK.hwy.loops.length * 8; out.underBad = out.under.length;
}
return out;
// CHANGELOG
// v1.0 (2026-12-07): Initial release (v1.20 step 7).
