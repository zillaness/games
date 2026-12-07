# file: ui_hwy.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-06
# last_updated: 2026-12-06
# description: Highway menu, Passing and Cruise smoke test with screenshots.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Highway menu and HUD smoke test (v1.19): pick the map and options by clicking, start Passing, drive a little with the
# keyboard, then Cruise; screenshots to prefix_*.png. Usage: python3 ui_hwy.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    pg.click('#map_hwy'); pg.wait_for_timeout(300)
    r = {'mode': pg.evaluate('MODE')}
    pg.click('#hden_heavy'); pg.click('#hlc_erratic'); pg.click('#hrush_on'); pg.wait_for_timeout(200)
    r['store'] = pg.evaluate('store.hwy')
    pg.screenshot(path=pre + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(500)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(4000); pg.keyboard.up('ArrowUp')
    pg.screenshot(path=pre + '_pass.png')
    r['pass'] = pg.evaluate('({ hwy: !!RACE.hwy, cars: cpus.length - RACE.ht.pool.length, t: +RACE.t.toFixed(1), speed: +car.speed.toFixed(1), score: RACE.score })')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('#mode_cruise'); pg.wait_for_timeout(300)
    r['cruiseMenu'] = pg.evaluate("[...document.querySelectorAll('.opt b')].map(e => e.innerText)")
    pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.evaluate("() => { const R = RACE.R, i = R.idx(R.N - 30); placeOnRoute(car, i, -4); car.rt = makeRouteState(i, 0); car.vx = Math.cos(car.th) * 30; car.vy = Math.sin(car.th) * 30; }")
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(3000); pg.keyboard.up('ArrowUp')
    pg.screenshot(path=pre + '_cruise.png')
    r['cruise'] = pg.evaluate('({ cruise: RACE.cruise, lap: car.maxLap, lapT0: RACE.lapT0 })')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.click('#map_roval'); pg.wait_for_timeout(300)
    r['afterRoval'] = pg.evaluate('MODE')
    pg.click('#map_hwy'); pg.wait_for_timeout(200); r['backHwy'] = pg.evaluate('MODE')
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-06): Initial release (v1.19).
