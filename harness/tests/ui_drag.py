# v1.21 drag strip, real keys: open it from the Map row, stage (hold Up), let go, launch on the tree, manual shifts with Space,
# the results card, rematch with Enter, Esc back to the drag menu and back to the tracks. usage: python3 ui_drag.py build.html prefix
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(500)
    out = {}
    pg.click('#map_drag'); pg.wait_for_timeout(200); pg.click('#dshift_manual'); pg.click('#dtree_sportsman'); pg.click('#dbot_easy'); pg.wait_for_timeout(100)
    pg.screenshot(path=sys.argv[2] + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged", timeout=8000); pg.wait_for_timeout(60); pg.keyboard.up('ArrowUp')
    pg.screenshot(path=sys.argv[2] + '_staged.png')
    pg.wait_for_function("() => DRAG.phase === 'armed' && DRAG.lit >= 3", timeout=12000)
    pg.screenshot(path=sys.argv[2] + '_tree.png')
    pg.wait_for_timeout(330); pg.keyboard.down('ArrowUp')
    for k in range(4):
        pg.wait_for_function("() => DRAG.me.v / DRAG.me.D.g[DRAG.me.gear] > 0.93 || DRAG.phase === 'done'", timeout=40000); pg.keyboard.press('Space')
        print(k, pg.evaluate("() => [DRAG.phase, DRAG.me.gear, DRAG.me.v.toFixed(1), DRAG.t.toFixed(2), DRAG.me.shifts.length]"), flush=True)
        if k == 1: pg.screenshot(path=sys.argv[2] + "_run.png")
    pg.wait_for_function("() => state === 'finished'", timeout=30000); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(200)
    pg.screenshot(path=sys.argv[2] + '_result.png')
    out['run'] = pg.evaluate("() => ({ rt: DRAG.me.rt, et: DRAG.me.et, red: DRAG.me.red, shifts: DRAG.me.shifts.map(q => +q.toFixed(2)), win: DRAG.res.win, why: DRAG.res.why, botRt: DRAG.bot.rt, botEt: DRAG.bot.et, best: store.dragBest })")
    pg.wait_for_timeout(700); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); out['rematch'] = pg.evaluate("() => DRAG.phase")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); out['menu'] = pg.evaluate("() => DRAG.phase + '/' + state")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); out['back'] = pg.evaluate("() => ({ drag: DRAG.on, state, map: MAP, title: !!document.getElementById('map_roval') })")
    pg.click('#bStart'); pg.wait_for_timeout(500); out['gymRun'] = pg.evaluate("() => ({ state, x: Math.round(car.x) })")
    print(json.dumps(out, indent=1)); print('ERRORS', errs); b.close()
