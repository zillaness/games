// Personality behaviour: 16-car races (you as a ghost), per personality: share of race time in a slipstream (draftS > 0.3),
// share within 0.5 s of the car ahead, passes made per car, respawns.
const A = window.PA || { lays: ['roval', 'oval'], models: ['momentum', 'hybrid'], reps: 2 };
const agg = {};
for (const lay of A.lays) for (const m of A.models) for (let rep = 0; rep < A.reps; rep++) {
  paused = true;
  if (MAP !== 'roval') setMap('roval'); if (MODE !== 'race') setMode('race'); if (P.key !== m) setModel(m);
  Object.assign(store.race, { layout: lay, qual: false, opp: 15, diff: 'med', laps: 3, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9; car.x = -3000; car.y = -3000;
  if (typeof startRace === 'function' && RACE.phase !== 'race') startRace();
  paused = false; started = true;
  const st = new Map(cpus.map(c => [c, { draft: 0, near: 0, passes: 0, t: 0 }]));
  let prevRank = new Map(), t = 0;
  input.steer = 0; input.throttle = 0; input.brake = 0;
  while (t < 400 && !cpus.every(c => c.fin != null)) {
    simStep(STEP); t += STEP; car.x = -3000; car.y = -3000; car.vx = car.vy = 0;
    if (RACE.phase !== 'race' || RACE.t < 8) continue;
    const live = cpus.filter(c => c.fin == null).sort((a, b) => b.rt.prog - a.rt.prog);
    live.forEach((c, r) => {
      const s = st.get(c); s.t += STEP;
      if ((c.draftS || 0) > 0.3) s.draft += STEP;
      if (r > 0) { const a = live[r - 1], gap = (a.rt.prog - c.rt.prog) / Math.max(5, c.speed); if (gap < 0.5) s.near += STEP; }
      if (Math.round(t / STEP) % Math.round(1 / STEP) === 0) { const pr = prevRank.get(c); if (pr != null && r < pr) s.passes += pr - r; prevRank.set(c, r); }
    });
  }
  for (const c of cpus) {
    const k = c.pers || 'none', s = st.get(c), a = agg[k] || (agg[k] = { n: 0, t: 0, draft: 0, near: 0, passes: 0, resp: 0 });
    a.n++; a.t += s.t; a.draft += s.draft; a.near += s.near; a.passes += s.passes; a.resp += c.respawns || 0; a.pulls = (a.pulls || 0) + (c.ai.pulls || 0);
  }
}
return Object.entries(agg).map(([k, a]) => k.padEnd(9) + ' slipstream ' + (100 * a.draft / a.t).toFixed(1) + '%  within 0.5 s ' + (100 * a.near / a.t).toFixed(1) + '%  passes/car ' + (a.passes / a.n).toFixed(2) + '  pulls/car ' + (a.pulls / a.n).toFixed(1) + '  respawns/car ' + (a.resp / a.n).toFixed(2)).join('\n');
