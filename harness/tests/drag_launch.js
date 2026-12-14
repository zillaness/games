// v1.22 drag launch and fair bots (standalone; window.DLARGS { n, levels, trees, car }). launch: each launch rev (idle, under,
// inside, over, limiter) on the fd: rollout, 60 ft and ET (inside must be quickest). human: a person-like player stages deep, then
// leaves on a cue (green, or the ambers on Pro) after a reaction of 0.24 +/- 0.035 s plus 0.025 s of display lag, launching from idle
// (plain) or revving against the brake with two-step (two); amber3: Sportsman, staged shallow, on the third amber; per bot level: your mean light, the bot's, reds and your win rate.
const A = Object.assign({ n: 300, levels: ['easy', 'med', 'hard', 'alien'], trees: ['pro', 'sportsman'], car: 'fd' }, window.DLARGS || {});
const out = [], g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
function stage(brakeAfter, shallow) { dragStart(); let k = 0;
  while (DRAG.phase === 'stage' && k++ < 20000) { const deep = shallow ? DRAG.me.x >= 0 : DRAG.me.x >= 0.149; dragStep(DRAG.t + 0.004, deep ? (brakeAfter ? 1 : 0) : 1, null, 0, null, deep && brakeAfter ? 1 : 0); } }
function run(method, press) { let k = 0;
  if (method === 'two') { while (DRAG.t < press - 0.004 && DRAG.me.go == null && DRAG.phase !== 'done' && k++ < 20000) dragStep(Math.min(press - 0.002, DRAG.t + 0.004), 1, null, 0, null, 1); }
  k = 0; while (DRAG.phase !== 'done' && k++ < 40000) dragStep(DRAG.t + 0.008, 1, press, 0, null, 0); }
setCar(A.car); store.drag.dist = 'quarter'; store.drag.shift = 'auto'; store.drag.two = 'on';
// launch revs
const lr = [];
for (const rev of [0.15, 0.45, 0.62, 0.8, 1.0]) { store.drag.bot = 'med'; stage(false); DRAG.me.lrev = rev; const press = DRAG.green - 0.1; run("plain-forced", press);
  const m = DRAG.me; lr.push({ rev, kind: m.lq.kind, rollout: +(m.clear - m.go).toFixed(3), t60: +m.t60.toFixed(3), et: +m.et.toFixed(3) }); }
out.push('launch ' + JSON.stringify(lr));
for (const tree of A.trees) { store.drag.tree = tree;
  for (const lv of A.levels) { store.drag.bot = lv; const row = [tree + ' ' + lv];
    for (const [cue, method] of [['green', 'plain'], ['green', 'two'], ['amber', 'two'], ['amber3', 'two']]) {
      if (cue === 'amber' && tree !== 'pro' || cue === 'amber3' && tree !== 'sportsman') continue;
      let w = 0, ml = 0, bl = 0, red = 0, bred = 0, nb = 0;
      for (let i = 0; i < A.n; i++) { stage(method === 'two', cue === 'amber3'); const cueT = cue === 'green' ? DRAG.green : cue === 'amber3' ? DRAG.t0 + 1.0 : DRAG.t0; const press = cueT + 0.24 + 0.035 * g() + 0.025;
        run(method, press); const me = DRAG.me, b = DRAG.bot; if (DRAG.res.win) w++; if (me.red) red++; else ml += me.rt; if (b.rt != null) { if (b.red) bred++; else { bl += b.rt; nb++; } } }
      row.push(cue + '/' + method + ': win ' + Math.round(100 * w / A.n) + '% light ' + (ml / Math.max(1, A.n - red)).toFixed(3) + ' red ' + red + ' | bot ' + (bl / Math.max(1, nb)).toFixed(3) + ' red ' + bred);
    }
    out.push(row.join('  ·  ')); } }
store.drag.bot = 'med'; store.drag.tree = 'pro'; dragClose();
return out.join('\n');
