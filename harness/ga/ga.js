// Drift Gymkhana evolutionary CPU tuner (v1.13). Runs inside the build page (see ga.py).
// A genome is a CPU_TUNE entry. Fitness (lower is better): clean flying laps on all six race layouts relative to
// the v1.12 driver (half mean, half worst layout), plus finishing position and a contact cost in 8-car races.
const GA_KEYS = { aLat: [5, 400], aBrake: [4, 40], vLookK: [0, 0.7], look0: [5, 45], lookK: [0.08, 1.0], kw: [0.05, 3.5], thrMin: [0.02, 0.7],
  thrLock: [0.4, 3.2], slideLift: [0.05, 1.2], cs: [0, 3], passLook: [12, 40], corridor: [2.5, 5], passDelta: [0.3, 5], passGap: [3.2, 6.2],
  followGap: [2, 8], closeK: [0.5, 2.6], sideRate: [1, 5.5] };
const GA_LAYS = [['roval', 'roval'], ['roval', 'oval'], ['roval', 'fig8'], ['roval', 'short'], ['roval', 'infield'], ['track', 'full']];
const GA_RACE_LAYS = [['roval', 'roval'], ['roval', 'fig8'], ['track', 'full'], ['roval', 'infield']];
// off: per metre a flying lap spends off the track beyond 3 m (v1.13.1; a clean lap of yours allows 63 m a lap)
const GA_W = { pos: 0.012, contact: 0.0012, resp: 0.25, off: 0.002 };
let GA_CTX = {};
function GA_ctx(map, lay, model) {
  const k = map + '.' + lay + '.' + model;
  paused = true;
  if (MAP !== map) setMap(map);
  if (MODE !== 'race') setMode('race');
  if (P.key !== model) setModel(model);
  if (!GA_CTX[k]) {
    Object.assign(store.race, { layout: lay, qual: false, opp: 3, start: 'standing', diff: 'hard', line: 'auto', you: 'off' });
    leaveRun(); beginRaceSession(); paused = true;
    GA_CTX[k] = { R: RACE.R, line: RACE.line, phys: RACE.phys, RACE };
  }
  const c = GA_CTX[k];
  RACE = c.RACE; RACE.R = c.R; RACE.line = c.line; cones = [];
  return c;
}
function GA_T(g) { return Object.assign({}, CPU_RACECRAFT, g); }
function GA_mkCar(T, plan, i, off, phys) {
  const c = makeCar(0, 0, 0);
  c.def = CAR; c.P = Object.assign({}, phys); c.ghost = 0; c.sim = true; c.T = T; c.pPlan = plan;
  placeOnRoute(c, i, off); c.rt = makeRouteState(i, 0); c.ai = newAI(1, c.rt);
  return c;
}
function GA_lap(g, ctx, pace, power) {
  const T = GA_T(g), plan = speedPlan(ctx.line, T), R = ctx.R, i0 = R.idx(R.N - 150);
  const ph = Object.assign({}, ctx.phys);
  if (power != null) { if (ph.powerW) { ph.powerW *= power; ph.thrustMax *= power; } if (ph.power) { ph.power *= power; ph.engineF *= power; } }
  const c = GA_mkCar(T, plan, i0, ctx.line.O[i0], ph); c.ai.pace = pace || 1;
  const v0 = Math.min(25, plan[i0] * c.ai.pace); c.vx = Math.cos(c.th) * v0; c.vy = Math.sin(c.th) * v0;
  RACE.phase = 'sim';
  let t = 0, t0 = null, off = 0;
  while (t < 300) {
    cpuStep(c, STEP, [c]); t += STEP;
    if (t0 != null && c.offTrack) off += c.speed * STEP;
    if (c.lastCross === 1) { if (t0 == null) t0 = t; else return { lap: t - t0, resp: c.respawns || 0, off }; }
  }
  return { lap: null, resp: c.respawns || 0, off };
}
// n cars, standing start, laps laps. Returns per-car finish time, position, contact cost (closing speed above
// 1.2 m/s, full for the car behind, a quarter for the car ahead), respawns.
function GA_race(Ts, ctx, laps) {
  const R = ctx.R, N = R.N, cars = Ts.map((T, k) => {
    const c = GA_mkCar(T, speedPlan(ctx.line, T), R.idx(N - 8 - k * 7), (k % 2 ? 1 : -1) * 4.2, ctx.phys);
    c.gk = k; c.cc = 0; c.hits = 0; c.fin = null; c.laps = []; return c;
  });
  RACE.phase = 'race'; RACE.t = 0;
  const h = STEP;
  while (RACE.t < laps * 120) {
    RACE.t += h;
    for (const c of cars) if (c.fin == null) { cpuStep(c, h, cars); if (c.rt.lap >= laps + 1) c.fin = RACE.t; }
      else { c.vx *= 0.9; c.vy *= 0.9; c.ghost = 1; }
    draftStep(cars, h);
    for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b];
      if (A.ghost > 0 || B.ghost > 0 || Math.abs(A.x - B.x) > 6 || Math.abs(A.y - B.y) > 6) continue;
      const v = carContact(A, B, null);
      if (v > 1.2) { const back = A.rt.prog < B.rt.prog ? A : B, fr = back === A ? B : A; back.cc += v; fr.cc += 0.25 * v; back.hits++; fr.hits++; }
    }
    if (cars.every(c => c.fin != null)) break;
  }
  const ord = cars.slice().sort((p, q) => (p.fin == null) - (q.fin == null) || (p.fin != null ? p.fin - q.fin : q.rt.prog - p.rt.prog));
  return cars.map(c => ({ fin: c.fin, pos: ord.indexOf(c), cc: c.cc, hits: c.hits, resp: c.respawns || 0 }));
}
// Lap times for one genome on every layout (sorted by map so the map is built once per pass).
function GA_laps(gs, model) {
  const out = gs.map(() => ({}));
  for (const [m, l] of GA_LAYS) { const ctx = GA_ctx(m, l, model); gs.forEach((g, k) => { out[k][l] = GA_lap(g, ctx); }); }
  return out;
}
function GA_rand() { return Math.random(); }
function GA_gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function GA_mut(g, sig, p) {
  const o = Object.assign({}, g);
  for (const k in GA_KEYS) { if (!(k in o)) continue; if (Math.random() < p) { const [lo, hi] = GA_KEYS[k]; const s = (hi - lo) * 0.04 * sig; o[k] = +Math.min(hi, Math.max(lo, o[k] * (1 + 0.1 * sig * GA_gauss()) + s * GA_gauss() * 0.3)).toFixed(4); } }
  return o;
}
function GA_cross(a, b) { const o = {}; for (const k in a) o[k] = k in GA_KEYS && Math.random() < 0.5 ? b[k] : a[k]; return o; }
// One generation: evaluate pop, return sorted pop with scores and the next population.
function GA_gen(st) {
  const model = st.model, pop = st.pop, base = st.baseLaps;
  const L = GA_laps(pop, model);
  const sc = pop.map((g, k) => {
    let sum = 0, mx = 0, resp = 0, off = 0;
    for (const [, l] of GA_LAYS) { const r = L[k][l]; const ratio = r.lap ? r.lap / base[l] : 1.5; sum += ratio; mx = Math.max(mx, ratio); resp += r.resp; off += Math.max(0, (r.off || 0) - 3); }
    return { lapS: 0.5 * sum / GA_LAYS.length + 0.5 * mx + GA_W.off * off, resp, pos: 0, cc: 0, races: 0 };
  });
  // races: shuffled groups of 8 on this generation's race layout
  const lay = GA_RACE_LAYS[st.gen % GA_RACE_LAYS.length], ctx = GA_ctx(lay[0], lay[1], model);
  const idx = pop.map((_, k) => k).sort(() => Math.random() - 0.5);
  for (let s = 0; s < idx.length; s += 8) {
    const grp = idx.slice(s, s + 8), res = GA_race(grp.map(k => GA_T(pop[k])), ctx, st.raceLaps || 3);
    res.forEach((r, j) => { const q = sc[grp[j]]; q.pos += r.pos / (grp.length - 1); q.cc += r.cc; q.resp += r.resp; q.races++; });
  }
  sc.forEach(q => { q.fit = q.lapS + GA_W.pos * q.pos / Math.max(1, q.races) + GA_W.contact * q.cc / Math.max(1, q.races) + GA_W.resp * Math.min(q.resp, 4) / 4; });
  const ranked = pop.map((g, k) => ({ g, s: sc[k], laps: Object.fromEntries(GA_LAYS.map(([, l]) => [l, L[k][l].lap && +L[k][l].lap.toFixed(3)])) })).sort((a, b) => a.s.fit - b.s.fit);
  const n = pop.length, elite = st.elite || 4, sig = st.sig || 1, next = ranked.slice(0, elite).map(r => r.g);
  // the fastest lapper always survives (lap times are deterministic; race scores are noisy), as does the best ever
  const fast = ranked.slice().sort((a, b) => a.s.lapS - b.s.lapS)[0];
  if (!next.includes(fast.g)) next.push(fast.g);
  if (st.hof && !next.some(g => JSON.stringify(g) === JSON.stringify(st.hof.g))) next.push(st.hof.g);
  const pick = () => { const a = ranked[Math.floor(Math.random() * n)], b = ranked[Math.floor(Math.random() * n)]; return (a.s.fit < b.s.fit ? a : b).g; };
  while (next.length < n) next.push(GA_mut(Math.random() < 0.6 ? GA_cross(pick(), pick()) : pick(), sig, 0.35));
  const hof = !st.hof || fast.s.lapS < st.hof.lapS ? { lapS: fast.s.lapS, g: fast.g, laps: fast.laps } : st.hof;
  return { hof, ranked: ranked.map(r => ({ fit: +r.s.fit.toFixed(5), lapS: +r.s.lapS.toFixed(5), pos: +(r.s.pos / Math.max(1, r.s.races)).toFixed(3), cc: +r.s.cc.toFixed(1), resp: r.s.resp, laps: r.laps, g: r.g })), next, lay: lay[1] };
}
// ---- stage 2: racecraft only. Driving genes stay at the stage-1 champion; the racecraft genes (and the side
// awareness keys) evolve against contact in races where all 8 cars share the genome, as every CPU field does.
const GA2_KEYS = { passLook: [12, 40], corridor: [2.5, 5], passDelta: [0.3, 5], passGap: [3.2, 6.2], followGap: [2, 8], closeK: [0.5, 2.6],
  sideRate: [1, 5.5], sideGap: [3, 5], latTau: [0.3, 1.6], squeeze: [0, 0.06], ovFwd: [5, 9], ovBack: [5, 9] };
const GA2_LAYS = [['roval', 'roval'], ['roval', 'fig8'], ['track', 'full']];
function GA2_eval(g, model) {
  const tot = { hits: 0, cc: 0, resp: 0, time: 0 };
  for (const [mp, l] of GA2_LAYS) {
    const ctx = GA_ctx(mp, l, model), T = GA_T(g), r = GA_race([T, T, T, T, T, T, T, T], ctx, 3);
    for (const q of r) { tot.hits += q.hits; tot.cc += q.cc; tot.resp += q.resp; tot.time += (q.fin || 500); }
  }
  return tot;
}
function GA2_mut(g, sig, p) {
  const o = Object.assign({}, g);
  for (const k in GA2_KEYS) { if (Math.random() >= p) continue; const [lo, hi] = GA2_KEYS[k], v = k in o ? o[k] : CPU_RACECRAFT[k]; o[k] = +Math.min(hi, Math.max(lo, v + (hi - lo) * 0.12 * sig * GA_gauss())).toFixed(4); }
  return o;
}
function GA2_gen(st) {
  const ev = st.pop.map(g => GA2_eval(g, st.model)), b = st.base2;
  const ranked = st.pop.map((g, k) => { const e = ev[k]; return { g, e, fit: e.time / b.time + 0.05 * e.cc / Math.max(20, b.cc) + 0.05 * e.resp }; }).sort((a, c) => a.fit - c.fit);
  const n = st.pop.length, next = ranked.slice(0, 3).map(r => r.g);
  const pick = () => { const a = ranked[Math.floor(Math.random() * n)], c = ranked[Math.floor(Math.random() * n)]; return (a.fit < c.fit ? a : c).g; };
  while (next.length < n) next.push(GA2_mut(Math.random() < 0.5 ? GA_cross(pick(), pick()) : pick(), st.sig || 1, 0.4));
  return { ranked: ranked.map(r => ({ fit: +r.fit.toFixed(4), e: r.e, g: r.g })), next };
}
