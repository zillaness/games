// Same seeded random stream and the same scripted inputs in each build; returns a digest of the car and cone states.
window.__gate = false; await new Promise(r => setTimeout(r, 80));
const mode = window.__MODE || 'ref';            // 'ref' (v1.22), '2d' (fork, 3D off), '3d' (fork, 3D on: free drive)
if (typeof D3 !== 'undefined') D3.S.on = mode === '3d';
const out = {};
for (const model of ['momentum', 'hybrid', 'tire', 'rally', 'truck']) {
  let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  setModel(model, true); if (state !== 'title') toMenu(); startGame();
  const trace = [];
  const run = (n, thr, steer, hb, brake) => { for (let i = 0; i < n; i++) { input.throttle = thr; input.steer = steer; input.handbrake = !!hb; input.brake = brake || 0; simStep(STEP); } trace.push([car.x, car.y, car.th, car.vx, car.vy, car.w]); };
  run(600, 1, 0); run(120, 0.2, 1, true); run(300, 1, 0.6); run(240, 1, -0.5); run(200, 0, 0, false, 1); run(400, 1, 0.9); run(300, 1, -1, true); run(600, 1, 0.15); run(300, 0, 0, false, 1); run(240, 0, 0, false, 1);
  const cs = cones.reduce((s, k) => s + k.x * 1.37 + k.y * 2.11 + (k.hit ? 7 : 0), 0);
  out[model] = { trace, cones_digest: cs, cones_hit: cones.filter(k => k.hit).length, simClock, game: mode === '3d' ? null : { timer, score, objIdx, started, penalties, coneHits } };
}
return JSON.stringify(out);
