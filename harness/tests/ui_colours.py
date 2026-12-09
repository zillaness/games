# file: ui_colours.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-08
# last_updated: 2026-12-08
# description: Car colours (v1.20 step 10): the Colour and Stripe rows, a preset and the free picker, saved per car and restored after a reload, Stock, and CPU liveries never within PAINT_NEAR of your body colour (every preset plus random picker colours, on every car, in a 15-CPU Race, Passing at Max and a street race), with screenshots.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Usage: python3 ui_colours.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
CHECK = r"""() => {
  const out = { runs: 0, cars: 0, worst: 1e9, bad: [] };
  const cols = PAINTS.map(p => p[0]); for (let k = 0; k < 12; k++) cols.push('#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'));
  const check = (what, col) => { for (const c of cpus) { if (c.def.color === '#d9b44a' || c.def.color === '#c9ced6') continue; const d = colDist(c.def.color, CAR.color); out.cars++; out.worst = Math.min(out.worst, d); if (d <= PAINT_NEAR) out.bad.push([what, CAR.id, col, c.def.color, Math.round(d)]); } out.runs++; };
  for (const id of ['fd', 'hatch', 'rsedan', 'rhatch', 'truck']) {
    setCar(id);
    for (const col of cols) {
      setPaint('body', col, false);
      paused = true; setMap('roval'); setMode('race'); Object.assign(store.race, { layout: 'roval', opp: 15, qual: false }); leaveRun(); beginRaceSession(); check('race15', col);
      if (col === cols[0] || col === cols[13]) {
        setMode('pass'); Object.assign(store.pass, { traffic: 'whole', n: 999 }); leaveRun(); beginRaceSession(); check('passMax', col);
        setMap('hwy'); setMode('street'); Object.assign(store.street, { fmt: 'laps', opp: 7 }); leaveRun(); startGame(); paused = true; RACE.ht.rv.forEach(c => { const d = colDist(c.def.color, CAR.color); out.cars++; out.worst = Math.min(out.worst, d); if (d <= PAINT_NEAR) out.bad.push(['street', id, col, c.def.color, Math.round(d)]); }); out.runs++;
        leaveRun();
      }
    }
    setPaint('body', null, false);
  }
  out.worst = Math.round(out.worst); out.bad = out.bad.slice(0, 10); return out;
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    r = {}
    pg.click('#map_track'); pg.wait_for_timeout(200); pg.click('#car_hatch'); pg.wait_for_timeout(200)
    r['rows'] = pg.evaluate("[...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' ')).filter(t => /^(Colour|Stripe)/.test(t))")
    r['stock'] = pg.evaluate("({ color: CAR.color, stripe: CAR.stripe })")
    pg.click('#ptb_5'); pg.wait_for_timeout(100); pg.click('#pts_0'); pg.wait_for_timeout(100)
    r['preset'] = pg.evaluate("({ color: CAR.color, dark: CAR.dark, stripe: CAR.stripe, paint: store.paint, on: [...document.querySelectorAll('.sw.on')].map(e => e.id) })")
    pg.screenshot(path=pre + '_menu.png')
    pg.evaluate("() => { const el = document.getElementById('ptb_pick'); el.value = '#33cc99'; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); }")
    r['picker'] = pg.evaluate("({ color: CAR.color, paint: store.paint.hatch })")
    pg.click('#car_fd'); pg.wait_for_timeout(100); r['otherCar'] = pg.evaluate("({ color: CAR.color, paint: store.paint.fd || null })")
    pg.click('#car_hatch'); pg.wait_for_timeout(100)
    pg.reload(); pg.wait_for_timeout(700)
    r['afterReload'] = pg.evaluate("({ car: CAR.id, color: CAR.color, stripe: CAR.stripe, fd: CARS.fd.color })")
    pg.click('#bStart'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(2500); pg.keyboard.up('ArrowUp'); pg.screenshot(path=pre + '_drive.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('#ptb_stock'); pg.wait_for_timeout(100); r['stockAgain'] = pg.evaluate("({ color: CAR.color, dark: CAR.dark, stripe: CAR.stripe, paint: store.paint.hatch || null })")
    pg.click('#pts_stock'); pg.wait_for_timeout(100); r['allStock'] = pg.evaluate("({ stripe: CAR.stripe, paint: store.paint.hatch || null })")
    r['cpuLooks'] = pg.evaluate(CHECK)
    pg.evaluate("() => { setCar('fd'); setPaint('body', '#e8412c', false); paused = true; setMap('roval'); setMode('race'); Object.assign(store.race, { layout: 'roval', opp: 7, qual: false, start: 'standing' }); leaveRun(); startGame(); }")
    pg.wait_for_timeout(2500); pg.screenshot(path=pre + '_race_red.png')
    r['redRace'] = pg.evaluate("cpus.map(c => c.def.color)")
    pg.evaluate("() => { setPaint('body', null, false); leaveRun(); }")
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-08): Initial release (v1.20 step 10, car colours).
