setMap('roval');
const res = {};
// sloppy redraw: 12 m steps, 4 m jitter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
res.sloppy = [];
for (const key of ['roval', 'fig8', 'infield']) {
  const R = routeFor(RACE_LAYOUTS.roval.find(l => l.key === key)).R;
  edOpen(null); edPointer(R.X[0], R.Y[0], 'down');
  for (let i = 12; i < R.N + 60 && !ED.closed; i += 12) { const j = i % R.N; edPointer(R.X[j] + 8 * rnd(), R.Y[j] + 8 * rnd(), 'move'); }
  edPointer(0, 0, 'up'); if (!ED.closed) edCloseLoop();
  res.sloppy.push({ key, builtN: R.N, len: Math.round(ED.len), err: ED.err.length, startQ: ED.startQ, start: edPos(ED.path[ED.startQ]).map(Math.round) });
  if (key === 'fig8') res.key = edSave('Drawn 8');
  edExit();
}
// race on the drawn figure-8: 7 CPUs, Medium, player on autopilot
H_setup(res.key, 'momentum', 'time', 'back', 7);
res.cones = cones.length; res.builtFig8Cones = closureCones(RACE_LAYOUTS.roval.find(l => l.key === 'fig8'), routeFor(RACE_LAYOUTS.roval.find(l => l.key === 'fig8')), false).length;
const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
let t = 0, hits = 0; const orig = carContact; carContact = function (a, b, o) { const v = orig(a, b, o); if (v > 1.2) hits++; return v; };
paused = false; RACE.phase = 'race'; started = true;
while (t < 150) {
  const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order, RACE.T, TRK.half, STEP);
  input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
  simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
}
carContact = orig;
res.race = { t: Math.round(t), myLap: car.rt.lap, cpuLaps: cpus.map(c => c.rt.lap), respawns: cpus.reduce((a, c) => a + (c.respawns || 0), 0), hits, phase: RACE.phase };
// cut pricing: chord across the west turn
H_setup(res.key, 'momentum', 'time', 'back');
const N = RACE.R.N; let best = null;
for (let a = 0; a < N; a += 10) for (let d = 120; d < 600; d += 10) { const b = (a + d) % N, ch = Math.hypot(RACE.R.X[a] - RACE.R.X[b], RACE.R.Y[a] - RACE.R.Y[b]); if (ch < 140 && (!best || d - ch > best.g)) best = { a, b: a + d, g: d - ch, ch: Math.round(ch) }; }
res.cutAt = best;
res.cut = H_compare(H_pathRoute(H_cutPath(best.a, best.b)), best.a - 60, best.b + 120, 300);
return res;
