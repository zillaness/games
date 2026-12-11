// file: hwy_wrong.js
// version: 1.1
// author: Sam Cao
// created: 2026-12-07
// last_updated: 2026-12-07
// description: Drift Gymkhana v1.20 wrong-way driving on the Highway (standalone; window.HWARGS parts/secs/dens/model). oncoming: a ghost driving against the traffic down one lane on each carriageway, per lane-change setting (cars that slowed under 2 m/s for it, how far they moved over, how hard they braked). headon: impact against closing speed. cross: both crossovers there and back, the median and the far guardrail hold elsewhere. score: wrong-way runs with contact on (our side, then the other side both ways); the score must equal stacks plus bank minus hits plus close calls, nothing may appear or vanish in view, and the cost per simulated second.
// ai_update: Update last_updated and version. Append changelog at bottom.
const A = Object.assign({ parts: ['oncoming', 'headon', 'cross', 'score'], secs: 60, dens: 'med', model: 'hybrid' }, window.HWARGS || {});
const out = [], wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const OL = HW.opp.lanes, ML = [-8, -4, 0, 4];
function begin(dens, lc, traffic) {
  setMap('hwy'); MODE = 'pass'; Object.assign(store.hwy, { dens, packed: 'tail', lc, rush: false, close: true, traffic: traffic || 'around', exits: A.exits || 'closed' }); applyMap();
  Object.assign(store.pass, { limit: 'time', time: 3600, contact: 'hits', drift: false });
  setModel(A.model); startGame(); paused = true;
}
const along = () => { const R = RACE.R, i = car.rt.i; return car.vx * R.TX[i] + car.vy * R.TY[i]; };
// steer toward (lookahead along dirn, offset dT) and hold speed vT along dirn
function drive(dirn, dT, vT, pt) {
  const R = RACE.R, ds = RACE.ht.L / R.N, i = car.rt.i, v = along() * dirn;
  let tx, ty;
  if (pt) { const q = hwAt(TRK.roads[0], pt[0], pt[1]); tx = q[0]; ty = q[1]; }
  else { const j = R.idx(i + dirn * Math.round((14 + 0.4 * Math.abs(v)) / ds)); tx = R.X[j] + R.NX[j] * dT; ty = R.Y[j] + R.NY[j] * dT; }
  const e = wrap(Math.atan2(ty - car.y, tx - car.x) - car.th);
  input.steer = clamp(e * 2.2 - car.w * 0.15, -1, 1); input.throttle = v < vT ? 1 : 0; input.brake = v > vT + 4 ? 0.6 : 0; input.handbrake = false;
}
// put you at (s, d) heading dirn at speed v
function put(s, d, dirn, v) {
  const R = RACE.R, L = RACE.ht.L, i = R.idx(Math.round(s * R.N / L));
  car.x = R.X[i] + R.NX[i] * d; car.y = R.Y[i] + R.NY[i] * d; car.th = Math.atan2(dirn * R.TY[i], dirn * R.TX[i]);
  car.vx = dirn * R.TX[i] * v; car.vy = dirn * R.TY[i] * v; car.w = 0; car.steer = 0; car.rt.i = i; car.rt.lost = false; car.rt.prog = car.rt.lap * R.N + i;
  for (const c of cpus) if (!c.hid) c.pm = Math.floor((car.rt.prog - c.rt.prog) / R.N);
}
const meS = () => car.rt.i * RACE.ht.L / RACE.R.N;
const step = () => { simStep(STEP); updateCamera(STEP); };

if (A.parts.includes('oncoming')) for (const lc of ['normal', 'erratic']) for (const side of [0, 1]) {
  begin(A.dens, lc);
  const dirn = side ? 1 : -1, flow = -dirn, dT = side ? OL[1] : ML[1], list = () => side ? RACE.ht.oc : cpus;
  put(meS(), dT, dirn, 25);
  const seen = new Map(); let dead = 0, moved = 0, maxSw = 0, minA = 0, n = 0, slowest = 99;
  for (let t = 0; t < A.secs * 240; t++) {
    car.ghost = 1; drive(dirn, dT, 25); step();
    for (const c of list()) {
      if (c.hid || !c.kin) continue;
      const gap = -htRel(c.k.s) * flow;                       // metres it still has to come to reach you
      if (gap < -3 || gap > 150 || Math.abs(c.k.d - car.rt.d) > 2.6) continue;
      let q = seen.get(c); if (!q) { seen.set(c, q = { v0: c.k.v, vmin: c.k.v, sw: 0, a: 0 }); n++; }
      q.vmin = Math.min(q.vmin, c.k.v); q.sw = Math.max(q.sw, Math.abs(c.k.sw || 0)); q.a = Math.min(q.a, c.k.a);
    }
  }
  for (const q of seen.values()) { if (q.vmin < 2 && q.v0 > 8) dead++; if (q.sw > 0.2) moved++; maxSw = Math.max(maxSw, q.sw); minA = Math.min(minA, q.a); slowest = Math.min(slowest, q.vmin); }
  out.push(JSON.stringify({ part: 'oncoming', lc, side: side ? 'other' : 'ours', carsMet: n, stoppedDead: dead, slowestMps: +slowest.toFixed(1), movedOver: moved, maxMoveM: +maxSw.toFixed(2), hardestBrake: +minA.toFixed(1), onc: RACE.ht.onc, lost: car.rt.lost, ok: dead === 0 && (lc === 'erratic' ? moved === 0 : moved > 0) }));
}

if (A.parts.includes('headon')) {
  const rows = [];
  for (const side of [0, 1]) for (const vm of [5, 20, 40, 60]) {
    begin('light', 'calm');
    const dirn = side ? 1 : -1, dT = side ? OL[1] : ML[1], R = RACE.R, L = RACE.ht.L, list = side ? RACE.ht.oc : cpus;
    put(meS(), dT, dirn, vm);
    const s0 = meS(), c = list.find(o => !o.hid && o.kin && o.def.kind === 'sedan') || list.find(o => !o.hid && o.kin);
    for (const o of list) if (o !== c && !o.hid) htHide(o);
    RACE.ht.pool.length = 0; RACE.ht.opool.length = 0;                     // nothing else joins
    const sc = ((s0 + dirn * 70) % L + L) % L;
    if (side) htOppPlace(c, sc, 1, 25); else { htPlace(c, sc, 1, 25); c.k.vd0 = 25; }
    const kd0 = c.k.d, kl0 = c.k.lane;                                    // v1.1: the target holds its lane until the impact (it used to dodge or change lanes about 1 run in 3)
    let dv = 0, hit = false, pvx = car.vx, pvy = car.vy;
    for (let t = 0; t < 240 * 8 && !(hit && dv > 0 && t > 0 && car._after > 60); t++) {
      const i = car.rt.i;
      if (!hit) { car.vx = dirn * R.TX[i] * vm; car.vy = dirn * R.TY[i] * vm; car.th = Math.atan2(dirn * R.TY[i], dirn * R.TX[i]); car.w = 0; input.steer = 0; input.throttle = 0; input.brake = 0; }
      if (!hit && c.kin && !c.hid) { c.k.lc = null; c.k.want = -1; c.k.blink = 0; c.k.lane = kl0; c.k.d = kd0; }
      pvx = car.vx; pvy = car.vy; step();
      const d = Math.hypot(car.vx - pvx, car.vy - pvy);
      if (d > 1.5) { hit = true; car._after = 0; } if (hit) { car._after++; dv = Math.max(dv, d); }
    }
    rows.push({ side: side ? 'other' : 'ours', closing: vm + 25, dv: +dv.toFixed(1), ratio: +(dv / (vm + 25)).toFixed(3), knocked: !c.kin || c.hid });
  }
  let ok = true; for (const sd of ['ours', 'other']) { const r = rows.filter(q => q.side === sd); for (let i = 1; i < r.length; i++) if (!(r[i].dv > r[i - 1].dv)) ok = false; const ra = r.map(q => q.ratio); if (Math.max(...ra) > 1.5 * Math.min(...ra) || Math.min(...ra) <= 0) ok = false; }
  out.push(JSON.stringify({ part: 'headon', rows, ok }));
}

if (A.parts.includes('cross')) {
  begin('light', 'normal');
  const L = RACE.ht.L, res = {}; let lost = 0, off = 0;
  const run = (secs, f) => { for (let t = 0; t < secs * 240; t++) { car.ghost = 1; if (f() === false) return true; step(); if (car.rt.lost) lost++; if (trk.off) off++; } return false; };
  for (const [name, g] of [['A', HW.xo[0]], ['B', HW.xo[1]]]) {
    // over: from our fast lane through the gap onto the other side, still heading up the lap (against their traffic)
    put(((g[0] - 60) % L + L) % L, -10.5, 1, 15); lost = 0; off = 0;
    let ph = 0;
    const over = run(20, () => { const s = htRel(g[0]) * -1; if (ph === 0 && s >= 6) ph = 1; if (ph === 1 && car.rt.d < -15) ph = 2; if (ph === 2 && s > 70) return false; if (ph === 0) drive(1, -10.5, 15); else if (ph === 1) drive(1, 0, 15, [g[0] + 34, -17]); else drive(1, OL[0], 15); });
    res[name + '_over'] = { done: over, side: RACE.ht.side, onc: RACE.ht.onc, d: +car.rt.d.toFixed(1), lostSteps: lost, offSteps: off };
    // back: turned round on the other side (now with their traffic), through the gap to our side heading down the lap
    put(g[1] + 60, OL[0], -1, 15); lost = 0; off = 0; ph = 0;
    const back = run(20, () => { const s = htRel(g[1]); if (ph === 0 && s >= 6) ph = 1; if (ph === 1 && car.rt.d > -11.5) ph = 2; if (ph === 2 && s > 70) return false; if (ph === 0) drive(-1, -17, 15); else if (ph === 1) drive(-1, 0, 15, [g[1] - 34, -10.5]); else drive(-1, ML[0], 15); });
    res[name + '_back'] = { done: back, side: RACE.ht.side, onc: RACE.ht.onc, d: +car.rt.d.toFixed(1), lostSteps: lost, offSteps: off };
  }
  // the barrier holds away from the gaps, and so does the far guardrail
  put(1000, ML[0], 1, 15); let dmin = 0; run(5, () => { drive(1, -22, 15); dmin = Math.min(dmin, car.rt.d); });
  res.median = { minD: +dmin.toFixed(2), holds: dmin > HW.med + 0.5 };
  put(1200, OL[3], 1, 15); dmin = 0; run(5, () => { drive(1, -48, 15); dmin = Math.min(dmin, car.rt.d); });
  res.farRail = { minD: +dmin.toFixed(2), holds: dmin > HW.opp.rail, lost: car.rt.lost };
  const okc = ['A', 'B'].every(n => res[n + '_over'].done && res[n + '_over'].side === 1 && res[n + '_back'].done && res[n + '_back'].side === 0 && !res[n + '_over'].lostSteps && !res[n + '_back'].lostSteps && res[n + '_over'].offSteps < 30 && res[n + '_back'].offSteps < 30);
  out.push(JSON.stringify({ part: 'cross', res, ok: okc && res.median.holds && res.farRail.holds }));
}

if (A.parts.includes('score')) for (const [dens, lc, traffic] of [[A.dens, 'normal'], [A.dens, 'erratic'], ['heavy', 'erratic'], ['med', 'normal', 'whole']]) {
  begin(dens, lc, traffic);
  const R = RACE.R, L = RACE.ht.L, ds = L / R.N, VW = 2560, VH = 1080;
  const st = { dec: 0, d: ML[1] };
  // a dodger: every 0.2 s take the offset (lane centres and lane lines) with the most clear road the way it's going
  const pick = (dirn, side) => {
    const lanes = side ? OL : ML, list = side ? RACE.ht.oc : cpus, cand = [];
    for (let q = 0; q < 4; q++) { cand.push(lanes[q]); if (q < 3) cand.push((lanes[q] + lanes[q + 1]) / 2); }
    let best = st.d, br = -1;
    for (const d of cand) {
      if (Math.abs(d - car.rt.d) > 4.5) continue;
      let room = 220; for (const c of list) { if (c.hid) continue; const a = dirn * htRel(c.kin ? c.k.s : c.rt.i * ds); if (a < -4 || a > 220) continue; if (Math.abs(c.rt.d - d) < CAR.hw + c.def.hw + 0.1) room = Math.min(room, a); }
      if (!side && d > 0 && meS() > HW.drop[0] - 150 && meS() < HW.drop[3]) room = 0;
      const sc = room + (d === st.d ? 12 : 0) + (cand.indexOf(d) % 2 ? 6 : 0);      // lane lines for the close calls
      if (sc > br) { br = sc; best = d; }
    }
    st.d = best;
  };
  const seen = new Map(), evs = []; let inView = 0, minD = 1e9, spawns = 0, outs = 0, steps = 0, simMs = 0, maxLive = 0;
  const watch = () => {
    const z = Math.min(VW, VH) / 48 / (1 + car.speed / 40), hx = VW / 2 / z + 4, hy = VH / 2 / z + 4; let live = 0;
    for (const c of cpus.concat(RACE.ht.oc)) {
      const was = seen.get(c); if (!c.hid) live++;
      if (was !== undefined && was !== c.hid) {
        const x = c.hid ? c._lx : c.x, y = c.hid ? c._ly : c.y, d = Math.hypot(x - car.x, y - car.y);
        if (c.hid) outs++; else spawns++;
        // not counted: leaving by an off-ramp or joining down an on-ramp (both under the overpass deck), and a crashed car taken off after 12 s (as v1.19)
        if (!(c.hid ? c.k.exitedRamp || c._wasFree : c.k.ramp)) { minD = Math.min(minD, d); if (Math.abs(x - cam.x) < hx && Math.abs(y - cam.y) < hy) { inView++; evs.push((c.hid ? 'out ' : 'in ') + (c.opp ? 'other ' : 'ours ') + Math.round(d) + 'm rel ' + Math.round(htRel(c.hid ? c._ls : c.k.s)) + ' dir ' + RACE.ht.dir); } }
      }
      seen.set(c, c.hid); if (!c.hid) { c._lx = c.x; c._ly = c.y; c._ls = c.k.s; c._wasFree = !c.kin; }
    }
    maxLive = Math.max(maxLive, live);
  };
  // legs: with the traffic, turn round (wrong way on our side), over to the other side against its traffic, turn round with it, back to ours
  const legs = [[1, 0, 12], [-1, 0, A.secs], [1, 1, A.secs], [-1, 1, 15], [1, 0, 12]];
  const near0 = { ours: 0, other: 0 };
  for (const [dirn, side, secs] of legs) {
    const lanes = side ? OL : ML; st.d = lanes[1]; put(meS(), st.d, dirn, 22); st.dec = 0;
    const nb = RACE.ps.near;
    for (let t = 0; t < secs * 240; t++) {
      st.dec -= STEP; if (st.dec <= 0) { st.dec = 0.2; pick(dirn, side); }
      drive(dirn, st.d, 24);
      const a = performance.now(); simStep(STEP); simMs += performance.now() - a; steps++; updateCamera(STEP);
      watch();
      // spun or stuck: set it going again where it is (keeps the run a wrong-way run)
      if (along() * dirn < 4 && t % 480 === 479) put(meS(), st.d, dirn, 22);
    }
    if (RACE.ht.onc || (side ? dirn > 0 : dirn < 0)) near0[side ? 'other' : 'ours'] += RACE.ps.near - nb;
  }
  const p = RACE.ps; let stackSum = 0; for (const c of cpus) for (const v of c.ps) if (v !== 'd') stackSum += v;
  const total = stackSum + (p.bank || 0) - p.hits + 2 * p.near;
  out.push(JSON.stringify({ part: 'score', dens, lc, traffic: traffic || 'around', score: RACE.score, stacksBankHitsNear: total, closeCalls: p.near, closeCallsBySide: near0, hits: p.hits, passes: p.passes, rePassed: p.re,
    spawns, removals: outs, nearestSpawnOrRemovalM: Math.round(minD), insideView: inView, inViewEvents: evs.slice(0, 6), mostCars: maxLive, msPerSimSec: +(simMs / (steps / 240)).toFixed(1), knocked: RACE.ht.st.knocked, gaveUp: RACE.ht.st.gaveUp,
    ok: total === RACE.score && (traffic === 'whole' || inView === 0) }));
}
return out.join('\n');
// CHANGELOG
// v1.0 (2026-12-07): Initial release (v1.20 step 6).
// v1.1 (2026-12-07): Takes exits (window args, default closed) for the v1.20 open exits.
