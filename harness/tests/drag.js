// v1.21 drag strip (standalone). et: each car's run alone (auto shifts) on both distances. light: a scripted driver stages,
// lets go, and hits the throttle a set time before or after the green; the measured light must equal press + rollout - green
// to the millisecond, a press before (green - rollout) must be a red light, and deep staging must give a shorter rollout and
// a slower ET. bot: 200 armed trees per level: the bot's mean light, its red-light rate and its win rate against a 0.150 light.
// 2P: both lanes scripted: the better light wins an equal run, a red light loses on the spot, a lane that never leaves loses.
const out = [];
const sim = (id, dist, deep) => { setCar(id); store.drag.dist = dist; store.drag.shift = 'auto'; dragStart(); let thr = 1, guard = 0;
  while (DRAG.phase === 'stage' && guard++ < 20000) { thr = DRAG.me.x < (deep ? 0.149 : 0.001) ? 1 : 0; dragStep(DRAG.t + 0.004, thr, null); }
  return guard; };
// et
for (const dist of ['quarter', 'eighth']) { const row = [dist];
  for (const id of ['fd', 'hatch', 'rsedan', 'rhatch', 'truck']) { sim(id, dist, false); const press = DRAG.green - 0.2; let g = 0; while (DRAG.phase !== 'done' && g++ < 20000) dragStep(DRAG.t + 0.004, 1, press);
    const m = DRAG.me; row.push(id + ' 60ft ' + m.t60.toFixed(2) + ' ET ' + m.et.toFixed(2) + ' @ ' + (m.trap * 2.23694).toFixed(0) + ' mph g' + (m.gear + 1)); }
  out.push(row.join(' | ')); }
// light
const lights = [];
for (const [off, deep] of [[0.10, false], [0.0, false], [-0.05, false], [0.10, true], [-0.5, false]]) {
  sim('fd', 'quarter', deep); const me = DRAG.me, roll = 0.30 - 0.16 * me.depth;
  const press = DRAG.green + off - 0.2; let g = 0; while (DRAG.phase !== 'done' && g++ < 20000) dragStep(DRAG.t + 0.004, 1, press);
  lights.push({ pressVsGreen: +(press - DRAG.green).toFixed(3), deep, depth: +me.depth.toFixed(2), rollout: +(me.clear - me.go).toFixed(3), rt: +me.rt.toFixed(3), expect: +(press - DRAG.green + (me.clear - me.go)).toFixed(3), red: me.red, et: me.et != null ? +me.et.toFixed(3) : null, win: DRAG.res.win, why: DRAG.res.why });
}
out.push(JSON.stringify(lights, null, 0));
// bot
for (const lv of ['easy', 'med', 'hard', 'alien']) { store.drag.bot = lv; let s = 0, red = 0, wins = 0, n = 200;
  for (let k = 0; k < n; k++) { sim('fd', 'quarter', false); const b = DRAG.bot; s += b.rtPlan; if (b.rtPlan < 0) red++;
    const press = DRAG.green + 0.150 - Math.sqrt(2 * 0.30 / (DRAG.me.D.tr - 0.12)); let g = 0; while (DRAG.phase !== 'done' && g++ < 20000) dragStep(DRAG.t + 0.008, 1, press); if (DRAG.res.win) wins++; }
  out.push(lv + ': bot mean light ' + (s / n).toFixed(3) + ', red ' + red + '/' + n + ', you (0.150 light, auto) win ' + wins + '/' + n + ', your light ' + DRAG.me.rt.toFixed(3) + ' ET ' + (DRAG.me.et != null ? DRAG.me.et.toFixed(3) : 'cut short by the bot\'s red') + ' bot ET ' + (DRAG.bot.et != null ? DRAG.bot.et.toFixed(3) : 'red')); }
// 2 players: both lanes scripted (left a 0.080 light, right 0.030; then right red-lights; then left sleeps at the tree)
store.drag.bot = 'p2'; const two = [];
for (const [o1, o2] of [[0.08, 0.03], [0.08, -0.6], [null, 0.05]]) {
  setCar('fd'); store.drag.dist = 'eighth'; dragStart(); let g = 0;
  while (DRAG.phase === 'stage' && g++ < 20000) dragStep(DRAG.t + 0.004, DRAG.me.x < 0.001 ? 1 : 0, null, DRAG.bot.x < 0.001 ? 1 : 0, null);
  const roll = Math.sqrt(2 * 0.2936 / (DRAG.me.D.tr - 0.12)), p1 = o1 == null ? null : DRAG.green + o1 - roll, p2 = DRAG.green + o2 - roll; g = 0;
  while (DRAG.phase !== 'done' && g++ < 20000) dragStep(DRAG.t + 0.004, 0, p1, 0, p2);
  two.push({ left: DRAG.me.rt != null ? +DRAG.me.rt.toFixed(3) : null, right: +DRAG.bot.rt.toFixed(3), leftEt: DRAG.me.et != null ? +DRAG.me.et.toFixed(2) : null, rightEt: DRAG.bot.et != null ? +DRAG.bot.et.toFixed(2) : null, leftWins: DRAG.res.win, why: DRAG.res.why, armed: DRAG.phase });
}
out.push('2P ' + JSON.stringify(two));
store.drag.bot = 'med'; store.drag.dist = 'quarter'; dragClose();
return out.join('\n');
