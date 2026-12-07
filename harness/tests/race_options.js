// file: race_options.js
// version: 1.2
// author: Sam Cao
// created: 2026-12-05
// last_updated: 2026-12-07
// description: v1.16.1 race options: clipping zones off/on in race sessions (paint, minimap, x2) vs timed modes, and
//   qualifying from your saved best lap (grid slot by time, back of the grid without one, rally timed bests count).
// ai_update: Update last_updated and version. Append changelog at bottom.
const out = {};
const go = (mp, m) => { paused = true; if (MAP !== mp) setMap(mp); if (P.key !== m) setModel(m); };
// --- clipping zones on the Drift Track
go('track', 'hybrid');
const zoneAt = () => { const r = TRK.roads[0]; for (let i = 0; i < r.N; i++) if (TRK.zoneMask[0][i]) { const o = TRK.zoneOuter[0][i] * (TRK.half - 3); return [r.X[i] + r.NX[i] * o, r.Y[i] + r.NY[i] * o, i]; } };
const probe = () => { const [x, y, i] = zoneAt(); car.x = x; car.y = y; trackStep && 0; const nr = circuitNearest(TRK, x, y); trk.road = nr.road; trk.ti = nr.i; trk.d = (x - TRK.roads[0].X[nr.i]) * TRK.roads[0].NX[nr.i] + (y - TRK.roads[0].Y[nr.i]) * TRK.roads[0].NY[nr.i]; return { inClip: inClip(), groundClip: typeof groundBase !== 'undefined' ? groundBase && groundBase.clip : groundPainter().clip }; };   // v1.19: the ground is painted on demand
const run = (mode, clip) => { if (MODE !== mode) setMode(mode); Object.assign(store.race, { qual: false, opp: 3, diff: 'med', laps: 3, you: 'off', clip }); leaveRun(); if (mode === 'race') beginRaceSession(); else startGame(); paused = true; resetGround(); return probe(); };
out.clip = { raceOff: run('race', false), raceOn: run('race', true), laps: run('laps', false) };
leaveRun(); RACE = null;
// --- qualifying from your best lap (Roval)
go('roval', 'hybrid'); setMode('race');
const L = raceLayout(), k = bestKey(L, 'hybrid'), saved = store.rb[k];
const grid = (t) => { if (t === undefined) delete store.rb[k]; else store.rb[k] = t; Object.assign(store.race, { qual: 'best', opp: 5, diff: 'med', laps: 3, you: 'off', clip: false }); leaveRun(); beginRaceSession(); paused = true;
  const g = RACE.grid, p = g.findIndex(x => x.player); return { state, phase: RACE.phase, pos: p + 1, of: g.length, myT: g[p].t, cpuT: g.filter(x => !x.player).map(x => x.t == null ? null : +x.t.toFixed(2)), fromBest: RACE.fromBest }; };
out.best = { fast: grid(30), slow: grid(999), none: grid(undefined) };
const cpuMid = out.best.fast.cpuT.filter(t => t != null).sort((a, b) => a - b);
out.best.middle = grid((cpuMid[1] + cpuMid[2]) / 2);
if (saved == null) delete store.rb[k]; else store.rb[k] = saved;
// --- rally timed best counts
go('rx', 'rally'); setMode('race'); const Lr = raceLayout(), kb = mapKey() + '.rally', sb = store.b[kb], sr = store.rb[bestKey(Lr, 'rally')];
delete store.rb[bestKey(Lr, 'rally')]; store.b[kb] = { lap: 55.5, lapScore: 0, run: 0, runTime: null };
out.rallyBest = { key: kb, yourBest: yourBest(Lr, 'rally') };
if (sb) store.b[kb] = sb; else delete store.b[kb]; if (sr != null) store.rb[bestKey(Lr, 'rally')] = sr;
leaveRun();
return JSON.stringify(out, null, 1);
// CHANGELOG
// v1.0 (2026-12-05): Initial release (v1.16.1).
// v1.1 (2026-12-06): Reads the ground painter's clip flag (v1.19 paints the ground on demand; v1.18 and earlier still work).
// v1.2 (2026-12-07): Fixed the v1.1 edit, which left probe's closing brace inside a comment (the file didn't parse).
