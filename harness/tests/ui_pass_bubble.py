# file: ui_pass_bubble.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-08
# last_updated: 2026-12-08
# description: Passing with Traffic Around you on the circuits (v1.20 step 9): the Traffic and Density rows, the menu text, the record key per setting, the HUD and results with screenshots, and Whole road's Cars row and key unchanged.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Usage: python3 ui_pass_bubble.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
ROWS = "[...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' '))"
TXT = "[...document.querySelectorAll('p.muted')].map(e => e.innerText).filter(t => t.startsWith('Passing'))[0] || null"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    r = {}
    pg.click('#map_roval'); pg.wait_for_timeout(300); pg.click('#mode_pass'); pg.wait_for_timeout(200)
    r['default'] = pg.evaluate("({ traffic: store.pass.traffic, key: passKey(), rows: " + ROWS + ", txt: " + TXT + " })")
    pg.screenshot(path=pre + '_menu_whole.png')
    pg.click('#ptraf_around'); pg.wait_for_timeout(200)
    r['around'] = pg.evaluate("({ traffic: store.pass.traffic, dens: store.pass.dens, key: passKey(), rows: " + ROWS + ", txt: " + TXT + " })")
    keys = {}
    for d in ['light', 'med', 'heavy', 'packed']:
        pg.click('#pden_' + d); pg.wait_for_timeout(100); keys[d] = pg.evaluate("[passKey(), [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' ')).find(t => t.startsWith('Density'))]")
    r['keys'] = keys
    pg.screenshot(path=pre + '_menu_around.png')
    pg.click('#bStart'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(8000)
    r['run'] = pg.evaluate("({ bub: !!RACE.bub, cars: cpus.length, target: RACE.bub && RACE.bub.n, pool: RACE.bub && RACE.bub.pool.length, score: RACE.score, t: +RACE.t.toFixed(1) })")
    pg.screenshot(path=pre + '_hud.png'); pg.keyboard.up('ArrowUp')
    pg.evaluate("() => finishPass('TIME')"); pg.wait_for_timeout(2600)
    r['results'] = pg.evaluate("document.querySelector('.panel') && document.querySelector('.panel').innerText.slice(0, 300)")
    pg.screenshot(path=pre + '_results.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    pg.click('#ptraf_whole'); pg.wait_for_timeout(200)
    r['backToWhole'] = pg.evaluate("({ key: passKey(), rows: " + ROWS + " })")
    pg.click('#map_stadium'); pg.wait_for_timeout(300); pg.click('#mode_pass'); pg.click('#ptraf_around'); pg.wait_for_timeout(200)
    r['stadium'] = pg.evaluate("({ key: passKey(), rows: " + ROWS + " })")
    pg.click('#bStart'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(6000); pg.keyboard.up('ArrowUp')
    r['stadiumRun'] = pg.evaluate("({ cars: cpus.length, target: RACE.bub.n })"); pg.screenshot(path=pre + '_stadium.png')
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-08): Initial release (v1.20 step 9, the bubble on the circuits).
