// file: hwy_traffic.js
// version: 1.2
// author: Sam Cao
// created: 2026-12-06
// last_updated: 2026-12-07
// description: Highway traffic soak: overlaps, stuck cars, lane-change and blinker counts per setting.
// ai_update: Update last_updated and version. Append changelog at bottom.
// Highway traffic soak (v1.19): you parked off the road, traffic alone for window.HTARGS.secs per setting.
// Overlaps: any two cars on the road whose bodies overlap (checked 4 times a second). Stuck: longest any car sat
// under 1 m/s outside a rush-hour jam. Blinker: lane changes started with under 0.8 s of blinker (Calm/Normal: 0),
// and changes by drivers who don't signal (Erratic: about 20%). Also exits, on-ramp spawns, the drop's queue.
const A = window.HTARGS || {}, secs = A.secs || 600, sets = A.sets || [['light', 'calm'], ['med', 'normal'], ['heavy', 'erratic'], ['heavy', 'normal'], ['light', 'erratic'], ['med', 'calm']];
const out = [];
const obb = (a, b) => {          // separating axis test on the two bodies
  for (const c of [a, b]) for (const th of [c.th, c.th + Math.PI / 2]) {
    const ax = Math.cos(th), ay = Math.sin(th), pr = q => { const cs = Math.cos(q.th), sn = Math.sin(q.th); return Math.abs(q.def.hl * (cs * ax + sn * ay)) + Math.abs(q.def.hw * (-sn * ax + cs * ay)); };
    if (Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) > pr(a) + pr(b)) return false;
  }
  return true;
};
for (const [dens, lc] of sets) {
  setMap('hwy'); MODE = 'cruise'; Object.assign(store.hwy, { dens, lc, rush: !!A.rush, traffic: A.traffic || 'whole', exits: A.exits || 'closed' }); applyMap(); startGame();
  paused = true;
  car.x = W / 2; car.y = H / 2; car.vx = 0; car.vy = 0; car.rt.lost = true;
  const t0 = performance.now(); let stuckAt = null, ovDet = [], overl = 0, ovPairs = new Set(), stuck = new Map(), stuckMax = 0, dropQ = 0, steps = 0, minV = 99;
  for (let t = 0; t < secs; t += STEP) {
    car.x = W / 2; car.y = H / 2; car.vx = 0; car.vy = 0; car.rt.lost = true;
    raceStep(STEP); steps++;
    if (steps % 60 === 0) {
      const live = cpus.filter(c => !c.hid).sort((p, q) => p.x - q.x);
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length && live[j].x - live[i].x < 20; j++) {
        const a = live[i], b = live[j]; if (Math.abs(a.y - b.y) > 20) continue;
        if (obb(a, b)) { overl++; ovPairs.add(cpus.indexOf(a) + '-' + cpus.indexOf(b)); if (ovDet.length < 6) ovDet.push([a, b].map(c => ({ kind: c.def.kind, kin: c.kin, s: +c.k.s.toFixed(1), d: +c.k.d.toFixed(2), lane: c.k.lane, lc: c.k.lc ? [c.k.lc.from, c.k.lc.to, +c.k.lc.t.toFixed(2)] : null, ramp: c.k.ramp ? (c.k.ramp.off ? 'off' : 'on') + c.k.ramp.I.exit : null, v: +c.k.v.toFixed(1), want: c.k.want }))); }
      }
      for (const c of live) {
        const sl = c.speed < 1 && !(c.k.slow > 0);
        const v = sl ? (stuck.get(c) || 0) + 0.25 : 0; stuck.set(c, v); if (v > stuckMax) { stuckMax = v; stuckAt = { s: Math.round(c.k.s), lane: c.k.lane, want: c.k.want, ramp: !!c.k.ramp, kin: c.kin, kind: c.def.kind, exit: c.k.exit }; }
        if (sl && c.kin && c.k.lane === 3 && Math.abs(c.k.s - HW.drop[1]) < 120) dropQ = Math.max(dropQ, v);
      }
    }
  }
  const ms = performance.now() - t0, HT = RACE.ht;
  out.push({ dens, lc, cars: cpus.length - HT.pool.length, msPerSimSec: +(ms / secs).toFixed(2), overlapSamples: overl, overlapPairs: ovPairs.size, ovDet, stuckMaxS: stuckMax, stuckAt, dropQueueS: dropQ, st: HT.st, knockedNow: HT.free });
}
return out;
// CHANGELOG
// v1.0 (2026-12-06): Initial release (v1.19).
// v1.1 (2026-12-07): Sets Traffic (window args traffic, default 'whole': this suite is the v1.19 whole-road traffic; the bubble has hwy_bubble.js).
// v1.2 (2026-12-07): Takes exits (window args, default closed) for the v1.20 open exits.
