// ---- stage 3 (v1.14.4): racecraft in mixed-personality fields. Driving genes stay at CPU_TUNE[model]; the
// racecraft genes evolve in 8-car standing-start sprints (2 laps) where the cars carry the four personalities, as
// real fields do. Contact in the first 15 s (Turn 1) costs four times as much as later contact.
function GA3_T(g, model, pk) {
  const T = Object.assign({}, CPU_RACECRAFT, CPU_TUNE[model], g), pz = PERSONALITY[pk];
  for (const q in pz.T) T[q] = q === 'defend' || q === 'drafter' ? pz.T[q] : T[q] * pz.T[q];
  for (const q in pz.plan) T[q] = T[q] * pz.plan[q];
  return T;
}
const GA3_LAYS = [['roval', 'roval'], ['roval', 'fig8'], ['roval', 'infield']];
function GA3_race(Ts, ctx) {
  const orig = carContact; let early = 0;
  carContact = function (a, b, o) { const v = orig(a, b, o); if (v > 1.2 && RACE.t < 15) early += v; return v; };
  try { const r = GA_race(Ts, ctx, 2); return { r, early }; } finally { carContact = orig; }
}
function GA3_eval(g, model, reps) {
  const tot = { early: 0, cc: 0, resp: 0, time: 0 };
  for (let rep = 0; rep < (reps || 2); rep++) for (const [mp, l] of GA3_LAYS) {
    const ctx = GA_ctx(mp, l, model), pk = [];
    for (let k = 0; k < 8; k++) pk.push(PERS_KEYS[k % 4]);
    pk.sort(() => Math.random() - 0.5);
    const { r, early } = GA3_race(pk.map(p => GA3_T(g, model, p)), ctx);
    tot.early += early; for (const q of r) { tot.cc += q.cc; tot.resp += q.resp; tot.time += (q.fin || 400); }
  }
  return tot;
}
function GA3_fit(e, b) { return e.time / b.time + 0.06 * (4 * e.early + e.cc) / Math.max(20, 4 * b.early + b.cc) + 0.05 * e.resp; }
function GA3_gen(st) {
  const ev = st.pop.map(g => GA3_eval(g, st.model, 2)), b = st.base;
  const ranked = st.pop.map((g, k) => ({ g, e: ev[k], fit: GA3_fit(ev[k], b) })).sort((a, c) => a.fit - c.fit);
  const n = st.pop.length, next = ranked.slice(0, 3).map(r => r.g);
  const pick = () => { const a = ranked[Math.floor(Math.random() * n)], c = ranked[Math.floor(Math.random() * n)]; return (a.fit < c.fit ? a : c).g; };
  while (next.length < n) next.push(GA2_mut(Math.random() < 0.5 ? GA_cross(pick(), pick()) : pick(), st.sig || 1, 0.4));
  return { ranked: ranked.map(r => ({ fit: +r.fit.toFixed(4), e: r.e, g: r.g })), next };
}
