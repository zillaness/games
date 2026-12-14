# v1.21 drag strip (v1.22: Manual launches by shifting out of neutral), real keys: open it from the Map row, stage (hold Up), let go, launch on the tree, manual shifts with Space,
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
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(330); pg.keyboard.press('Space')     # v1.22 Manual: rev in neutral, shift into first to go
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
# two players on one keyboard, real keys: both stage (W and Up), both let go, the right lane leaves first, then the left;
# a late bot-beating launch must still work in one-player mode (the bot leaves first on Alien)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(500); out = {}
    pg.click('#map_drag'); pg.click('#dbot_p2'); pg.click('#dshift_auto'); pg.click('#dtree_pro'); pg.click('#ddist_eighth'); pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.keyboard.down('KeyW'); pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged && DRAG.bot.staged", timeout=10000); pg.screenshot(path=sys.argv[2] + '_2p_stage.png'); pg.keyboard.up('KeyW'); pg.keyboard.up('ArrowUp')
    pg.wait_for_function("() => DRAG.phase === 'armed' && DRAG.lit >= 3", timeout=12000); pg.wait_for_timeout(150); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(250); pg.keyboard.down('KeyW')
    pg.wait_for_function("() => state === 'finished'", timeout=60000); pg.keyboard.up('KeyW'); pg.keyboard.up('ArrowUp'); pg.screenshot(path=sys.argv[2] + '_2p_result.png')
    out['2p'] = pg.evaluate("() => ({ left: DRAG.me.rt, right: DRAG.bot.rt, leftEt: DRAG.me.et, rightEt: DRAG.bot.et, leftWins: DRAG.res.win, why: DRAG.res.why, head: document.querySelector('.panel h2').innerText, bestSaved: Object.keys(store.dragBest).length })")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.click('#dbot_alien'); pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged", timeout=10000); pg.keyboard.up('ArrowUp')
    pg.wait_for_function("() => DRAG.bot.go != null", timeout=20000); pg.wait_for_timeout(500); pg.keyboard.down('ArrowUp')
    pg.wait_for_function("() => state === 'finished'", timeout=60000); pg.keyboard.up('ArrowUp')
    out['lateLaunch'] = pg.evaluate("() => ({ youLeft: DRAG.me.go != null, rt: DRAG.me.rt, et: DRAG.me.et, win: DRAG.res.win, why: DRAG.res.why })")
    print(json.dumps(out, indent=1)); print('ERRORS', errs); b.close()
