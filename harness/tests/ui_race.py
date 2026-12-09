# file: ui_race.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-08
# last_updated: 2026-12-08
# description: Highway street race smoke test with screenshots (v1.20 step 8): the Street race menu rows and record key, the rolling start, the race HUD after the green, a Battle HUD, the results panel, and your reset (Backspace) in a street race and on a circuit.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Usage: python3 ui_race.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
ROWS = "[...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' '))"
HUD = "({ green: RACE.sr.green, t: +(RACE.t - RACE.sr.t0).toFixed(1), rivals: RACE.ht.rv.length, pos: srOrder().indexOf(car) + 1, you: Math.round(car.speed / MPH), rv: RACE.ht.rv.map(c => [c.name, c.pers, Math.round(c.speed / MPH), c.lane]), phase: RACE.phase })"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    pg.click('#map_hwy'); pg.wait_for_timeout(300); pg.click('#mode_street'); pg.wait_for_timeout(200)
    pg.click('#srf_laps'); pg.click('#srl_2'); pg.click('#sro_5'); pg.click('#srd_med'); pg.click('#htraf_around'); pg.click('#hden_med'); pg.click('#hex_closed'); pg.wait_for_timeout(200)
    r = {'menu': pg.evaluate("({ mode: MODE, street: store.street, key: srKey(), rows: " + ROWS + " })")}
    pg.screenshot(path=pre + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(1500)
    pg.screenshot(path=pre + '_rolling.png'); r['rolling'] = pg.evaluate(HUD)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(9000)
    pg.screenshot(path=pre + '_racing.png'); r['racing'] = pg.evaluate(HUD)
    # your reset: off the road onto the verge, then Backspace
    pg.keyboard.up('ArrowUp')
    pg.evaluate("() => { car.x += car.vy / Math.max(1, car.speed) * 0 + RACE.R.NX[car.rt.i] * 25; car.y += RACE.R.NY[car.rt.i] * 25; car.vx = 0; car.vy = 0; }"); pg.wait_for_timeout(400)
    before = pg.evaluate("({ lost: car.rt.lost, d: +car.rt.d.toFixed(1) })")
    pg.keyboard.press('Backspace'); pg.wait_for_timeout(500)
    r['reset'] = {'before': before, 'after': pg.evaluate("({ lost: car.rt.lost, d: +car.rt.d.toFixed(1), ghost: +car.ghost.toFixed(1), resets: car.resets || 0 })")}
    pg.screenshot(path=pre + '_reset.png')
    # results: finish now
    pg.evaluate("() => { car.srFin = RACE.t - RACE.sr.t0; RACE.sr.order.push(car); srFinish(); }"); pg.wait_for_timeout(2600)
    pg.screenshot(path=pre + '_results.png'); r['results'] = pg.evaluate("document.querySelector('.panel') && document.querySelector('.panel').innerText.slice(0, 400)")
    # Battle
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    pg.click('#srf_battle'); pg.wait_for_timeout(200); r['battleRows'] = pg.evaluate(ROWS)
    pg.click('#bStart'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(10000)
    pg.screenshot(path=pre + '_battle.png'); r['battle'] = pg.evaluate(HUD); pg.keyboard.up('ArrowUp')
    # reset on a circuit (Drift Track, 3 laps)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.click('#map_track'); pg.wait_for_timeout(300); pg.click('#mode_laps'); pg.click('#bStart'); pg.wait_for_timeout(500)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(3000); pg.keyboard.up('ArrowUp')
    pg.evaluate("() => { car.x += 30; car.y += 30; car.vx = 0; car.vy = 0; }"); pg.wait_for_timeout(300)
    b4 = pg.evaluate("({ off: trk.off, d: +trk.d.toFixed(1) })"); pg.keyboard.press('Backspace'); pg.wait_for_timeout(400)
    r['circuitReset'] = {'before': b4, 'after': pg.evaluate("({ off: trk.off, d: +trk.d.toFixed(1), resets: car.resets || 0 })")}
    pg.screenshot(path=pre + '_circuit_reset.png')
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-08): Initial release (v1.20 step 8, street race; your stuck reset).
