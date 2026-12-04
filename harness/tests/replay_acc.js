// Your-lap driver accuracy: record one autopilot flying lap, then race that recording alone and time its flying laps.
const A = window.RA || { models: ['rally'], lays: ['fig8'] };
const out = [];
for (const m of A.models) for (const lay of A.lays) {
  H_setup(lay, m); let R = RACE.R, N = R.N;
  H_place(N - 250, RACE.plan[R.idx(-250)]);
  let tA = null, tB = null;
  H_drive(null, t => tB != null, 400, t => {
    const p = car.rt.prog;
    if (tA == null && p >= 2 * N) { tA = t; RACE.rec.fill(NaN); RACE.recV.fill(NaN); }
    else if (tA != null && tB == null && p >= 3 * N - 2) tB = t;
  });
  const lapT = tB - tA, pk = packLap(lapT);
  if (!pk) { out.push(m + ' ' + lay + ': recording failed'); continue; }
  const k = recKey(RACE.L, m); recs().lap[k] = Object.assign({ n: N }, pk);
  // race the recording: no qualifying, rolling off, only the your-lap car
  Object.assign(store.race, { layout: lay, qual: false, opp: 3, you: 'lap', start: 'rolling', diff: 'med', laps: 5 });
  leaveRun(); beginRaceSession(); paused = true;
  car.x = -3000; car.y = -3000; car.vx = car.vy = 0;
  // v1.15: filter AFTER any startRace (it rebuilds the field from the grid, so the old filter was undone and
  // cpus[0] could be a Medium CPU: the 'erratic' 12-14% slow runs), and hand the rolling start's lead to the kept car
  if (typeof startRace === 'function' && RACE.phase !== 'race') startRace();
  const keep = cpus.filter(c => c.replay); cpus.length = 0; cpus.push(...keep); RACE.order = [car].concat(cpus);
  if (!cpus.includes(RACE.leadCar)) RACE.leadCar = cpus[0];
  paused = false; started = true;
  const c = cpus[0], T = [];
  if (!c || !c.replay) { out.push(m + ' ' + lay + ': no replay car'); continue; } let last = c.rt.lap, t = 0;
  input.steer = 0; input.throttle = 0; input.brake = 0;
  while (t < lapT * 4.6 && T.length < 4) { simStep(STEP); t += STEP; car.x = -3000; car.y = -3000; car.vx = car.vy = 0; if (c.rt.lap > last) { T.push(t); last = c.rt.lap; } }
  const laps = T.slice(1).map((v, q) => v - T[q]);
  const fl = laps.length ? Math.min(...laps) : null;
  out.push(m + ' ' + lay + ': recorded ' + lapT.toFixed(2) + ' s, follower ' + laps.map(v => v.toFixed(2)).join(' / ') + (fl ? ' (' + ((fl / lapT - 1) * 100).toFixed(1) + '%)' : '') + ', respawns ' + (c.respawns || 0) + ', phase ' + RACE.phase);
}
return out.join('\n');
