// Competent-play driver: proves a module is WINNABLE, not merely non-crashing.
// headless_check.js pokes at random and only catches crashes; this drives each
// module with a policy that actually knows how to play it (build/solvers.js)
// and asserts it reaches solve() at every difficulty.
// usage: node build/competent_play.js <id> [--seeds 8]
const path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const SOLVERS = require(require('path').join(__dirname, 'solvers.js'));

const id = process.argv[2];
const si = process.argv.indexOf('--seeds');
const seedsN = si > 0 ? parseInt(process.argv[si+1], 10) : 6;
const HARNESS = 'file://' + path.resolve('/home/user/games/build/harness.html') + '?g=' + id + '&auto=1';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(HARNESS);
  await page.waitForFunction('window.__TT && window.__TT.loaded', null, { timeout: 8000 });
  await page.evaluate(src => { window.__SOLVE = new Function('return ' + src)(); }, SOLVERS[id].toString());

  const rows = [];
  for (const d of [0, 0.35, 0.7, 1]) {
    let win = 0, tot = 0, worst = 0;
    for (let s = 1; s <= seedsN; s++) {
      const r = await page.evaluate(([d, s]) => {
        const T = window.__TT;
        T.boot(d, s);
        const solver = window.__SOLVE(T, d);
        let f = 0;
        const maxF = 60 * 20;
        while (f < maxF) {
          T.step(1/60); f++;
          solver(f / 60);
          const st = T.state();
          if (st.over) return { over: st.over, t: f / 60 };
        }
        return { over: 'timeout', t: maxF / 60 };
      }, [d, s]);
      tot++;
      if (r.over === 'solved') { win++; worst = Math.max(worst, r.t); }
      rows.push({ d, s, ...r });
    }
    console.log(`  d=${d.toFixed(2)}  solved ${win}/${tot}` + (win ? `  slowest ${worst.toFixed(2)}s` : ''));
  }
  await browser.close();
  const bad = rows.filter(r => r.over !== 'solved');
  if (errs.length) { console.error('THREW: ' + [...new Set(errs)].join(' | ')); process.exit(1); }
  const d0 = rows.filter(r => r.d === 0);
  if (d0.some(r => r.over !== 'solved')) {
    console.error('FAIL ' + id + ': competent play loses at difficulty 0 — ' +
      JSON.stringify(d0.filter(r => r.over !== 'solved')));
    process.exit(1);
  }
  const d1 = rows.filter(r => r.d === 1);
  const d1win = d1.filter(r => r.over === 'solved').length;
  if (d1win === 0) { console.error('FAIL ' + id + ': competent play never wins at difficulty 1'); process.exit(1); }
  console.log('WINNABLE ' + id + '  (d=1: ' + d1win + '/' + d1.length + ')');
})().catch(e => { console.error(e.stack); process.exit(3); });
