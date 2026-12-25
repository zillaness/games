// v1.23 practice tree and eliminations (standalone; window.DEARGS { goes, n, cars }).
// same: 240 heads-up runs (every car, level and tree) with a seeded Math.random, summed to a fingerprint: run it on v1.22 and v1.23,
//   the lines must be equal (bots, launch and timing untouched). On builds before v1.23 only this part runs.
// practice: scripted goes: every light must equal press + rollout - green to 1 ms; last, best, average, goes and reds must match a
//   separate tally; race records stay as they were; a throttle still held doesn't stage; not going isn't counted; the bot never runs.
// sim: the ladder's simulated bot runs against the same bots in the lane (mean light, ET and reds per level).
// elim: whole ladders by a person-like player (leaves on the ambers, two-step) for both finals: level and opponent per round, winners
//   advance, a loss ends it, three wins make a champion, lane choice goes to the better ET, records match a tally; then forfeits.
const A = Object.assign({ goes: 200, n: 150, simN: 150 }, window.DEARGS || {});
const out = [], bad = [], ok = (c, m) => { if (!c && bad.length < 20) bad.push(m); return c; }, R0 = Math.random;
const g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
function stage(brake, deep) { let k = 0; while (DRAG.phase === 'stage' && k++ < 20000) { const there = deep ? DRAG.me.x >= 0.149 : DRAG.me.x >= 0; dragStep(DRAG.t + 0.004, there ? (brake ? 1 : 0) : 1, null, 0, null, there && brake ? 1 : 0); } return k < 20000; }
function go(brake, press) { let k = 0;
  if (brake) while (DRAG.t < press - 0.004 && DRAG.me.go == null && DRAG.phase !== 'done' && k++ < 20000) dragStep(Math.min(press - 0.002, DRAG.t + 0.004), 1, null, 0, null, 1);
  k = 0; while (DRAG.phase !== 'done' && DRAG.phase !== 'next' && k++ < 40000) dragStep(DRAG.t + 0.008, 1, press, 0, null, 0); }
// same
{ let sd = 12345; Math.random = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
  let h = 0, w = 0, n = 0, et = 0, rt = 0; store.drag.mode = 'race'; store.drag.shift = 'auto'; store.drag.two = 'on'; store.drag.dist = 'quarter';
  for (const id of ['fd', 'hatch', 'muscle', 'roadster', 'rsedan', 'truck']) for (const lv of ['easy', 'med', 'hard', 'alien']) for (const tr of ['pro', 'sportsman']) for (let i = 0; i < 5; i++) {
    setCar(id); store.drag.bot = lv; store.drag.tree = tr; dragStart(); stage(i % 2 === 0, i % 3 === 0); go(i % 2 === 0, DRAG.green - 0.15 + i * 0.05);
    const m = DRAG.me, b = DRAG.bot; for (const v of [m.rt, m.et, b.rt, b.et, b.lrevPlan, m.trap]) h = (h * 31 + Math.round((v || 0) * 1e6)) % 1000000007; n++; if (DRAG.res.win) w++; et += b.et || 0; rt += b.rt || 0; }
  Math.random = R0; out.push('same: runs ' + n + ' wins ' + w + ' bot light sum ' + rt.toFixed(4) + ' bot ET sum ' + et.toFixed(4) + ' fingerprint ' + h); }
if (typeof dragPrac !== 'function') { store.drag.bot = 'med'; dragClose(); return out.join('\n'); }
// practice
{ setCar('fd'); store.dragBest = { 'fd.quarter': { rt: 0.2, et: 13 } }; const before = JSON.stringify(store.dragBest), all0 = Object.assign({}, store.dragPrac);
  Object.assign(store.drag, { mode: 'practice', bot: 'med', tree: 'pro' }); DRAG.prac = null; DRAG.w = 5; DRAG.l = 7; dragStart(); ok(cpus.length === 0, 'practice has a CPU car');
  const T = { n: 0, red: 0, sum: 0, best: 1e9 }; let worst = 0, time = 0, kinds = {};
  for (let i = 0; i < A.goes; i++) { const brk = i % 3 !== 0; ok(stage(brk, i % 2 === 0), 'go ' + i + ' never armed'); const press = DRAG.green - 0.2 + 0.09 * g() + (i % 4) * 0.08; go(brk, press);
    const m = DRAG.me, l = DRAG.prac.last, want = press - DRAG.green + (m.clear - m.go); worst = Math.max(worst, Math.abs(want - m.rt)); kinds[m.lq.kind] = (kinds[m.lq.kind] || 0) + 1;
    ok(DRAG.bot.go == null && DRAG.bot.x < -1, 'the bot moved'); ok(l.rt === m.rt && l.red === (m.rt < 0), 'last is wrong'); ok(m.x < 4, 'the go ran on to ' + m.x);
    T.n++; if (m.rt < 0) T.red++; else { T.sum += m.rt; T.best = Math.min(T.best, m.rt); } time += DRAG.t; ok(DRAG.phase === 'next', 'phase ' + DRAG.phase); dragStart(); ok(DRAG.needUp === true, 'needUp not set');
    if (i === 0) { for (let k = 0; k < 500; k++) dragStep(DRAG.t + 0.004, 1, null); ok(DRAG.me.x === -0.6, 'a held throttle staged the next go'); } dragStep(DRAG.t + 0.004, 0, null); }
  const q = DRAG.prac; ok(q.n === T.n && q.red === T.red && Math.abs(dragAvg(q) - T.sum / (T.n - T.red)) < 1e-9 && q.best === T.best, 'session numbers off');
  ok(store.dragPrac.n - all0.n === T.n && store.dragPrac.red - all0.red === T.red, 'saved numbers off'); ok(JSON.stringify(store.dragBest) === before, 'race records changed'); ok(DRAG.w === 5 && DRAG.l === 7, 'race score changed');
  stage(false, false); let k = 0; while (DRAG.phase !== 'next' && k++ < 5000) dragStep(DRAG.t + 0.004, 0, null); ok(DRAG.phase === 'next' && q.n === T.n, 'no go was counted or never ended'); const ng = DRAG.t - DRAG.green;
  store.drag.tree = 'sportsman'; dragPrac(); ok(DRAG.prac.n === 0, 'another tree keeps the session');
  out.push('practice: goes ' + T.n + ' reds ' + T.red + ' average ' + dragAvg(q).toFixed(3) + ' best ' + q.best.toFixed(3) + ' | worst light error ' + (worst * 1000).toFixed(2) + ' ms | launches ' + JSON.stringify(kinds) + ' | ' + (time / T.n).toFixed(2) + ' s a go | no go ends ' + ng.toFixed(2) + ' s after the green'); }
// sim against the lane
store.drag.tree = 'pro'; store.drag.mode = 'race'; store.drag.dist = 'quarter';
for (const lv of ['easy', 'med', 'hard', 'alien']) { const a = [], b = []; store.drag.bot = lv;
  for (let i = 0; i < A.simN; i++) { a.push(dragSimRun(lv)); dragStart(); stage(true, true); go(true, DRAG.green + 0.05); b.push({ rt: DRAG.bot.rt, et: DRAG.bot.et, red: DRAG.bot.red }); }
  const m = (q, f) => q.reduce((s, x) => s + f(x), 0) / q.length, me = q => m(q.filter(x => x.et != null), x => x.et), la = m(a, x => x.rt), lb = m(b, x => x.rt);
  ok(Math.abs(la - lb) < 0.025 && Math.abs(me(a) - me(b)) < 0.03, 'sim differs from the lane on ' + lv); out.push('sim ' + lv + ': light ' + la.toFixed(3) + ' / lane ' + lb.toFixed(3) + ' ET ' + me(a).toFixed(3) + ' / ' + me(b).toFixed(3) + ' reds ' + a.filter(x => x.red).length + ' / ' + b.filter(x => x.red).length); }
// elim
store.dragElim = {}; DRAG.w = DRAG.l = 0;
for (const fin of ['hard', 'alien']) { Object.assign(store.drag, { mode: 'elim', final: fin }); const T = { n: 0, t: 0, r: 0 }, met = [0, 0, 0], won = [0, 0, 0]; let choice = 0, right = 0, seen = 0;
  for (let i = 0; i < A.n; i++) { dragElimNew(); const E = DRAG.elim; dragLadder(); ok(DRAG.phase === 'ladder' && !!document.getElementById('bStage'), 'no ladder screen');
    ok(new Set(E.f.map(c => c.name)).size === 8, 'names repeat'); let r = 0;
    while (!E.over && r < 4) { const o = dragOpp(); ok(E.round === r, 'round ' + E.round + ' not ' + r); ok(o.lv === DRAG_FINAL[fin][r] && dragLevel() === o.lv, 'level ' + o.lv + ' in round ' + r);
      if (r) { seen++; if (E.choice) choice++; const his = E.m[r - 1][1], e2 = (his.w === his.a ? his.ta : his.tb).et; ok(his.w === o, 'the wrong opponent'); ok(E.choice === (DRAG.me.et == null || DRAG.me.et <= e2), 'lane choice'); }
      dragStart(); if (DRAG.me.y > 0) right++; ok(DRAG.me.y === -DRAG.bot.y && (DRAG.me.y > 0) === (E.lane === 'right'), 'lanes'); stage(true, true); met[r]++;
      go(true, DRAG.t0 + 0.24 + 0.035 * g() + 0.025); ok(DRAG.phase === 'done', 'run not done'); const w = DRAG.res.win; if (w) won[r]++;
      ok(E.m[r].every(q => q.w && (q.w === q.a || q.w === q.b)), 'a pair without a winner'); ok(E.over === (!w || r === 2) && E.won === (w && r === 2), 'over/won'); if (!w) ok(E.m.length === 3 && (r === 2 || !E.m[r + 1].length), 'ran on after a loss');
      if (i < 3) { dragResults(); ok(document.getElementById('bAgain').textContent === 'The ladder', 'results button'); document.getElementById('bAgain').click(); ok(DRAG.phase === 'ladder', 'results do not lead to the ladder'); }
      T.r = Math.max(T.r, r + (w ? 1 : 0)); r++; }
    T.n++; if (E.won) T.t++; }
  const s = store.dragElim[fin]; ok(s.n === T.n && s.t === T.t && s.r === T.r, 'record ' + JSON.stringify(s) + ' against ' + JSON.stringify(T));
  out.push('elim ' + DRAG_FINAL[fin].join(', ') + ': ladders ' + T.n + ' titles ' + T.t + ' | won per round ' + won.map((w, k) => w + '/' + met[k]).join(' ') + ' | lane choice kept ' + choice + '/' + seen + ', runs from the right lane ' + right); }
ok(DRAG.w === 0 && DRAG.l === 0, 'eliminations counted in the heads-up score');
// leaving a run: before the tree the round waits, after it the round is lost; R does nothing on the ladder; a changed car starts over
{ store.drag.final = 'hard'; dragElimNew(); dragLadder(); const E = DRAG.elim, n0 = store.dragElim.hard.n; dragStart(); dragStep(DRAG.t + 0.1, 1, null); dragAction('back'); ok(DRAG.phase === 'ladder' && !E.over && E.round === 0, 'leaving before the tree cost the round');
  dragStart(); stage(true, true); const me = DRAG.me; dragAction('restart'); ok(DRAG.me === me && DRAG.phase === 'armed', 'R restarted an elimination run'); dragAction('back'); ok(E.over && !E.won && store.dragElim.hard.n === n0 + 1, 'leaving on the tree was free'); ok(DRAG.phase === 'ladder', 'no ladder after leaving');
  dragElimNew(); ok(dragElimLive() === DRAG.elim, 'ladder not live'); store.drag.dist = 'eighth'; ok(!dragElimLive(), 'another distance kept the ladder'); store.drag.dist = 'quarter'; out.push('leaving: checked'); }
Object.assign(store.drag, { mode: 'race', bot: 'med', tree: 'pro', final: 'hard' }); dragClose();
out.push(bad.length ? 'FAILED ' + bad.join(' | ') : 'ALL CHECKS PASS'); return out.join('\n');
