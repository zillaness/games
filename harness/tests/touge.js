// v1.21 Mountain Pass (standalone): the road never comes within 40 m of itself, then 7-CPU Alien races per physics model in both directions: finishers, respawns, off-road time, best laps, standing grid.
const out = [];
setMap('touge'); const C = TRK, R0 = C.roads[0]; let minSep = 1e9;
for (let i = 0; i < R0.N; i += 3) for (let j = i + 60; j < R0.N; j += 3) { if (R0.N - (j - i) < 60) continue; const d = Math.hypot(R0.X[i] - R0.X[j], R0.Y[i] - R0.Y[j]); if (d < minSep) minSep = d; }
let maxK = 0; const xs = Array.from(R0.X), ys = Array.from(R0.Y);
out.push(JSON.stringify({ N: R0.N, minSepM: +minSep.toFixed(1), bbox: [Math.min(...xs) | 0, Math.max(...xs) | 0, Math.min(...ys) | 0, Math.max(...ys) | 0], W: C.W, H: C.H, zones: (C.zones || []).length, gates: C.gates.length }));
for (const m of ['hybrid', 'momentum', 'tire', 'rally']) for (const dir of ['fwd', 'rev']) {
  paused = true; if (MODE !== 'race') setMode('race'); setCar(m === 'rally' ? 'rsedan' : 'fd'); setModel(m);
  Object.assign(store.race, { dir, format: 'sprint', damage: false, qual: false, opp: 7, diff: 'alien', laps: 2, line: 'auto', you: 'off', start: 'standing' });
  leaveRun(); beginRaceSession(); paused = true; car.ghost = 1e9;
  const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog; let t = 0, off = 0;
  while (t < 500 && !(car.fin != null && cpus.every(c => c.fin != null))) { const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP); input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false; simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP); for (const c of cpus) if (c.offTrack) off += STEP; }
  out.push([RACE.L.key, m, 'fin', cpus.filter(c => c.fin != null).length + '/7', 'you', car.fin != null, 'resp', cpus.reduce((a, c) => a + (c.respawns || 0), 0), 'off/car', (off / 7).toFixed(1), 'best', Math.min(...cpus.map(c => c.best || 999)).toFixed(2), 'you', (car.best || 0).toFixed(2), 'grid standing', !RACE.rolling].join(' '));
}
store.race.dir = 'fwd'; leaveRun();
return out.join('\n');
