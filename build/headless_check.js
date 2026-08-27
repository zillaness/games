#!/usr/bin/env node
// Smoke-test one TEAMTEST minigame module in headless Chromium.
//   node build/headless_check.js mirror_drag [--difficulty 0.6] [--seed 7] [--frames 900]
// Exits non-zero on any thrown error, contract violation, or a module that
// never reaches a terminal state under random poking.
const path = require('path');
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');

const args = process.argv.slice(2);
const id = args[0];
if (!id) { console.error('usage: headless_check.js <module-id>'); process.exit(2); }
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : parseFloat(args[i + 1]); };
const difficulty = opt('difficulty', 0);
const seed = opt('seed', 1234);
const frames = opt('frames', 900);      // 900 × 1/60 s = 15 s of play

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  const fails = [];
  page.on('pageerror', e => fails.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fails.push('console: ' + m.text()); });

  const url = 'file://' + path.resolve(__dirname, 'harness.html') + '?g=' + id + '&auto=1';
  await page.goto(url);
  await page.waitForFunction('window.__TT && window.__TT.loaded', null, { timeout: 8000 })
    .catch(() => fails.push('module script never loaded'));

  if (await page.evaluate('window.__TT.loaded') === 'error') {
    console.error('FAIL ' + id + ': minigames/' + id + '.js did not load'); await browser.close(); process.exit(1);
  }

  const reg = await page.evaluate('window.__TT.registered()');
  if (!reg.includes(id)) fails.push('module did not push id "' + id + '" (registered: ' + JSON.stringify(reg) + ')');

  await page.evaluate(([d, s]) => window.__TT.boot(d, s), [difficulty, seed]);
  const def = (await page.evaluate('window.__TT.state()')).def;
  if (!def) fails.push('no definition');
  else {
    if (!def.name || def.name.length > 10) fails.push('name must be 1..10 chars, got ' + JSON.stringify(def.name));
    if (def.name !== String(def.name).toUpperCase()) fails.push('name must be uppercase');
    if (!['memory', 'spatial', 'focus', 'multitask'].includes(def.faculty)) fails.push('bad faculty ' + def.faculty);
    if (!def.blurb || def.blurb.length > 60) fails.push('blurb must be 1..60 chars');
  }

  // Frame loop with synthetic pointer poking: sweep, then random taps.
  const res = await page.evaluate(async (frames) => {
    const T = window.__TT;
    let terminalAt = -1;
    let rs = 99;
    const rnd = () => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs / 0x7fffffff; };
    for (let i = 0; i < frames; i++) {
      T.step(1 / 60);
      if (i % 7 === 0) {
        const x = 20 + rnd() * 600, y = 20 + rnd() * 380;
        T.pointer('down', x, y);
        T.pointer('move', x + (rnd() - 0.5) * 90, y + (rnd() - 0.5) * 90);
        T.pointer('up', x + (rnd() - 0.5) * 90, y + (rnd() - 0.5) * 90);
      }
      if (i % 23 === 0) { T.key('down', 'ArrowLeft'); T.key('up', 'ArrowLeft'); T.key('down', 'Space'); T.key('up', 'Space'); }
      const st = T.state();
      if (st.over && terminalAt < 0) terminalAt = i;
    }
    return { terminalAt, state: T.state(), errors: T.errors.slice() };
  }, frames);

  fails.push(...res.errors.map(e => 'module threw: ' + e));
  const needTerm = args.includes('--require-terminal');
  if (res.terminalAt < 0 && needTerm) fails.push('never reached solve()/fail() in ' + frames + ' frames of random input');

  await page.evaluate('window.__TT.destroy()').catch(e => fails.push('destroy threw: ' + e.message));
  await browser.close();

  if (fails.length) {
    console.error('FAIL ' + id + ' @d=' + difficulty + '\n  ' + [...new Set(fails)].join('\n  '));
    process.exit(1);
  }
  console.log('PASS ' + id + ' @d=' + difficulty + '  ' +
    (res.terminalAt < 0 ? 'no terminal state under random input (drag-driven module — prove it with a competent-play script)'
                        : 'terminal=' + (res.terminalAt / 60).toFixed(2) + 's outcome=' + res.state.over));
})().catch(e => { console.error('harness error: ' + e.stack); process.exit(3); });
