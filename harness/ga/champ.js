const C = window.CHAMP;   // { model, cands: {name: genome} }
const m = C.model, out = { laps: {}, races: {} };
const names = Object.keys(C.cands);
for (const nm of names) out.laps[nm] = GA_laps([C.cands[nm]], m)[0];
for (const nm of names) {
  const tot = { hits: 0, cc: 0, resp: 0, time: 0 };
  for (const [mp, l] of GA_RACE_LAYS) {
    const ctx = GA_ctx(mp, l, m), T = GA_T(C.cands[nm]);
    const r = GA_race([T, T, T, T, T, T, T, T], ctx, 3);
    for (const q of r) { tot.hits += q.hits; tot.cc += q.cc; tot.resp += q.resp; tot.time += (q.fin || 400); }
  }
  tot.cc = +tot.cc.toFixed(1); tot.time = +(tot.time / 32).toFixed(2);
  out.races[nm] = tot;
}
for (const nm of names) for (const l in out.laps[nm]) out.laps[nm][l] = out.laps[nm][l].lap && +out.laps[nm][l].lap.toFixed(3);
return out;
