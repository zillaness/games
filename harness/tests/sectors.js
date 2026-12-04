// Sector timing: autopilot qualifying (3 laps) then a 3-lap Medium race on the Roval; prepend lib.js.
// sector timing: qualifying with the autopilot (3 laps), then a 3-lap race with 5 CPUs
const out = {};
paused = true; if (MAP !== 'roval') setMap('roval'); if (MODE !== 'race') setMode('race'); if (P.key !== 'momentum') setModel('momentum');
Object.assign(store.race, { layout: 'roval', qual: true, opp: 5, diff: 'med', laps: 3, line: 'auto', you: 'off', start: 'standing', secPop: true });
delete store.sb['roval.roval.momentum'];
leaveRun(); beginRaceSession(); paused = true;
const R = RACE.R; let ai = newAI(0.96, makeRouteState(car.rt.i, 0));
let t = 0;
while (RACE.phase === 'qual' && t < 300) {
  const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, [car], RACE.T, TRK.half, STEP);
  input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; simStep(STEP); t += STEP;
  routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP); runQualSims(5);
}
out.qual = { phase: RACE.phase, laps: RACE.pLaps.map(l => l.t.toFixed(2)), myBestSec: car.bestSec && car.bestSec.map(v => v && v.toFixed(2)), saved: store.sb['roval.roval.momentum'], cpuSec: RACE.sec.cpu.map(c => c && c.t.toFixed(2) + ' ' + c.name), sum: car.bestSec && car.bestSec.join("|") };
out.diff = { d: Object.assign({}, RACE.diff), paces: RACE.drivers.map(d => +d.pace.toFixed(3)) };
startRace(); paused = true; out.diff.power = cpus.map(c => c.P.powerW || c.P.power).slice(0, 2); out.diff.cpuT = cpus.map(c => c.ai.pace.toFixed(3));
ai = newAI(0.96, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
t = 0;
while (!(car.fin != null && cpus.every(c => c.fin != null)) && t < 400) {
  const inp = car.fin != null ? { steer: 0, throttle: 0, brake: 0.5 } : cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order, RACE.T, TRK.half, STEP);
  input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; simStep(STEP); t += STEP;
  routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP);
}
out.race = { laps: car.laps.map(v => v.toFixed(2)), mySec: car.bestSec && car.bestSec.map(v => v && v.toFixed(2)), cpuSec: RACE.sec.cpu.map(c => c && c.t.toFixed(2) + ' ' + c.name), cpuLapVsSecSum: cpus.map(c => (c.best || 0).toFixed(2) + '/' + (c.bestSec ? c.bestSec.reduce((a, b) => a + b, 0).toFixed(2) : '-')), popups: popups.map(p => p.text) };
showRaceResults();
out.table = document.querySelector('#ov table').innerText.split('\n').slice(0, 3);
out.summary = [...document.querySelectorAll('#ov p.muted')].map(p => p.innerText);
return out;
