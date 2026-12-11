const A = window.SA || {};
paused = true; setMap('stadium'); setMode('pass'); setCar('truck'); setModel('truck'); store.airCtl='easy';
Object.assign(store.pass, { limit: 'time', time: 900, laps: 5, n: 79, pace: 'mixed', fixed: 'med', def: 'some', contact: 'hits', drift: false, joker: false, close: false, traffic: 'whole', dens: 'med' });
leaveRun(); startGame(); paused = true; car.ghost = 1e9;
const R = RACE.R; const log = [];
const r0 = respawn; respawn = function (c) { log.push({ i: c.ai.rt.i, pace: +c.ai.pace.toFixed(2), np: c.ai.npT > 5, v: +c.speed.toFixed(1), air: !!c.air, z: +(c.z||0).toFixed(1) }); return r0(c); };
const ai = newAI(0.97, makeRouteState(car.rt.i, 0));
let t = 0; const t0 = performance.now();
while (t < 120) { const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP); input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false; simStep(STEP); t += STEP; routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP); }
const hist = {}; for (const l of log) { const b = Math.floor(l.i / 20) * 20; hist[b] = (hist[b] || 0) + 1; }
const paces = cpus.map(c => c.ai.pace).sort((a, b) => a - b);
return JSON.stringify({ n: cpus.length, resp: log.length, np: log.filter(l => l.np).length, hist, N: R.N, jumps: R.jumps.map(j => [j.J, j.kind || '', +(j.vmin || 0).toFixed(1)]), paceMin: paces[0], paceMed: paces[paces.length >> 1], slowResp: log.filter(l => l.pace < 0.7).length, sample: log.slice(0, 8), ms: ((performance.now() - t0) / (120 * 240) * 4).toFixed(2) });
