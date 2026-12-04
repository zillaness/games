// ---- stage 3P (v1.14.8): stage 3 plus a scripted player. Seven CPUs with mixed personalities race a stand-in for
// you: a fixed driver (shipped tune, pace 0.97, like the autopilot in tests/turn1.js) starting last. Fitness adds
// the contact on the stand-in in the first 15 s, measured over many short Turn 1 starts, to the stage-3 terms.
// Needs ga.js and ga3.js loaded first.
function GA3P_race(Ts, ctx, model, laps, tmax) {
  const R = ctx.R, N = R.N, n = Ts.length + 1;
  const youT = Object.assign({}, CPU_RACECRAFT, CPU_TUNE[model]);
  const cars = [];
  for (let k = 0; k < n; k++) {
    const T = k < n - 1 ? Ts[k] : youT;
    const c = GA_mkCar(T, speedPlan(ctx.line, T), R.idx(N - 8 - k * 7), (k % 2 ? 1 : -1) * 4.2, ctx.phys);
    c.gk = k; c.cc = 0; c.fin = null; c.you = k === n - 1;
    if (c.you) c.ai.pace = 0.97;
    cars.push(c);
  }
  RACE.phase = 'race'; RACE.t = 0;
  let early = 0, me = 0, meN = 0, cc = 0;
  const h = STEP;
  while (RACE.t < tmax) {
    RACE.t += h;
    for (const c of cars) if (c.fin == null) { cpuStep(c, h, cars); if (c.rt.lap >= laps + 1) c.fin = RACE.t; }
      else { c.vx *= 0.9; c.vy *= 0.9; c.ghost = 1; }
    draftStep(cars, h);
    for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b];
      if (A.ghost > 0 || B.ghost > 0 || Math.abs(A.x - B.x) > 6 || Math.abs(A.y - B.y) > 6) continue;
      const v = carContact(A, B, null);
      if (v <= 1.2) continue;
      if (A.you || B.you) { if (RACE.t < 15) { me += v; meN++; } }
      else { cc += v; if (RACE.t < 15) early += v; }
    }
    if (cars.every(c => c.fin != null)) break;
  }
  const cpu = cars.filter(c => !c.you);
  return { early, me, meN, cc, resp: cpu.reduce((a, c) => a + (c.respawns || 0), 0),
    time: cpu.reduce((a, c) => a + (c.fin || laps * 200), 0) };
}
function GA3P_field(g, model) {
  const pk = []; for (let k = 0; k < 7; k++) pk.push(PERS_KEYS[k % 4]);
  pk.sort(() => Math.random() - 0.5);
  return pk.map(p => GA3_T(g, model, p));
}
// full: 2-lap sprints on each GA3 layout (time, all contact, respawns); starts: 15 s Turn 1 starts on the Roval.
function GA3P_eval(g, model, full, starts) {
  const tot = { early: 0, cc: 0, resp: 0, time: 0, me: 0, meN: 0, hitStarts: 0, starts: 0 };
  for (let rep = 0; rep < full; rep++) for (const [mp, l] of GA3_LAYS) {
    const r = GA3P_race(GA3P_field(g, model), GA_ctx(mp, l, model), model, 2, 400);
    tot.time += r.time; tot.cc += r.cc; tot.resp += r.resp;
  }
  const ctx = GA_ctx('roval', 'roval', model);
  for (let s = 0; s < starts; s++) {
    const r = GA3P_race(GA3P_field(g, model), ctx, model, 2, 15);
    tot.early += r.early; tot.me += r.me; tot.meN += r.meN; tot.resp += r.resp; tot.starts++; if (r.meN) tot.hitStarts++;
  }
  return tot;
}
// Lower is better. Per-start rates so the full and start counts can differ between base and candidates.
function GA3P_fit(e, b) {
  const rs = x => x.starts ? 1 / x.starts : 0;
  return e.time / b.time
    + 0.06 * (4 * e.early * rs(e) * b.starts + e.cc) / Math.max(20, 4 * b.early + b.cc)
    + 0.10 * (e.me * rs(e)) / Math.max(0.5, b.me * rs(b))
    + 0.05 * (e.hitStarts * rs(e)) / Math.max(0.05, b.hitStarts * rs(b))
    + 0.05 * e.resp;
}
function GA3P_gen(st) {
  const ev = st.pop.map(g => GA3P_eval(g, st.model, st.full, st.starts)), b = st.base;
  const ranked = st.pop.map((g, k) => ({ g, e: ev[k], fit: GA3P_fit(ev[k], b) })).sort((a, c) => a.fit - c.fit);
  const n = st.pop.length, next = ranked.slice(0, 3).map(r => r.g);
  const pick = () => { const a = ranked[Math.floor(Math.random() * n)], c = ranked[Math.floor(Math.random() * n)]; return (a.fit < c.fit ? a : c).g; };
  while (next.length < n) next.push(GA2_mut(Math.random() < 0.5 ? GA_cross(pick(), pick()) : pick(), st.sig || 1, 0.4));
  return { ranked: ranked.map(r => ({ fit: +r.fit.toFixed(4), e: r.e, g: r.g })), next };
}
