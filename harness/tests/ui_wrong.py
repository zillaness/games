# file: ui_wrong.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-07
# last_updated: 2026-12-07
# description: Highway wrong-way smoke test with screenshots (v1.20): the crossover, the other carriageway against its traffic and with it, wrong way on our side, and the results rows.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Usage: python3 ui_wrong.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
PUT = """(a) => { const R = RACE.R, L = RACE.ht.L, i = R.idx(Math.round(a.s * R.N / L)); car.x = R.X[i] + R.NX[i] * a.d; car.y = R.Y[i] + R.NY[i] * a.d;
  car.th = Math.atan2(a.dir * R.TY[i], a.dir * R.TX[i]); car.vx = a.dir * R.TX[i] * a.v; car.vy = a.dir * R.TY[i] * a.v; car.w = 0; car.rt.i = i; car.rt.lost = false; car.rt.prog = car.rt.lap * R.N + i;
  for (const c of cpus) if (!c.hid) c.pm = Math.floor((car.rt.prog - c.rt.prog) / R.N); car.ghost = a.ghost || 0; }"""
STATE = "({ side: RACE.ht.side, onc: RACE.ht.onc, pp: RACE.ht.pp, dir: RACE.ht.dir, lost: car.rt.lost, d: +car.rt.d.toFixed(1), score: RACE.score, near: RACE.ps.near, other: RACE.ht.oc.filter(c => !c.hid).length, ours: cpus.filter(c => !c.hid).length })"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    pg.click('#map_hwy'); pg.wait_for_timeout(300); pg.click('#mode_pass'); pg.click('#hden_med'); pg.click('#hlc_normal'); pg.click('#hrush_off'); pg.wait_for_timeout(200)
    r = {'menuText': pg.evaluate("document.querySelector('.panel').innerText.includes('Wrong way')")}
    pg.click('#bStart'); pg.wait_for_timeout(1200)
    pg.evaluate(PUT, {'s': 10, 'd': -10.5, 'dir': 1, 'v': 6, 'ghost': 3}); pg.wait_for_timeout(700)
    pg.screenshot(path=pre + '_crossover.png'); r['crossover'] = pg.evaluate(STATE)
    pg.evaluate(PUT, {'s': 300, 'd': -20.8, 'dir': 1, 'v': 28, 'ghost': 6}); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(2500)
    pg.screenshot(path=pre + '_other_oncoming.png'); r['otherOncoming'] = pg.evaluate(STATE)
    pg.evaluate(PUT, {'s': 900, 'd': -22.8, 'dir': -1, 'v': 30, 'ghost': 0}); pg.wait_for_timeout(2500)
    pg.screenshot(path=pre + '_other_with.png'); r['otherWith'] = pg.evaluate(STATE)
    pg.evaluate(PUT, {'s': 2000, 'd': -6, 'dir': -1, 'v': 28, 'ghost': 6}); pg.wait_for_timeout(2500)
    pg.screenshot(path=pre + '_ours_wrong.png'); r['oursWrong'] = pg.evaluate(STATE)
    pg.keyboard.up('ArrowUp')
    pg.evaluate("() => { RACE.score += 4; RACE.ps.near += 2; finishPass('TIME'); }"); pg.wait_for_timeout(2600)
    pg.screenshot(path=pre + '_results.png'); r['results'] = pg.evaluate("(document.querySelector('.res') || {}).innerText || ''")
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-07): Initial release (v1.20 step 6).
