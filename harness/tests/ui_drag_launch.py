# v1.22 drag launch, real keys and a scripted gamepad. usage: python3 ui_drag_launch.py build.html prefix
# brake: Auto, Pro, Medium: hold S + Up to rev against the brake (two-step), let go of S on the ambers: a clean launch, the light
#   timed from the keyup. plain: Up on the green from idle: a bog. limiter: Two-step Off, S + Up held: wheelspin.
# hstick: Manual with a standard pad (getGamepads replaced): rev with RT in neutral, launch with the stick up-left, then 2, 3, 4, 5 through
#   neutral at about 95% of redline; the gear follows the stick, the H is drawn. 2p: Manual, both lanes rev, D and Right launch.
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
PAD = """window.__pad = { connected: true, mapping: 'standard', id: 'scripted', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
if (window.__usePad) navigator.getGamepads = () => [window.__pad];"""
out, errs = {}, []
def page(p, pad=False):
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(('window.__usePad = true;' if pad else '') + PAD)
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(500); return b, pg
RES = "() => ({ kind: DRAG.me.lq && DRAG.me.lq.kind, rev: DRAG.me.lq && +DRAG.me.lq.rev.toFixed(2), left: DRAG.me.go != null ? +(DRAG.me.go - DRAG.green).toFixed(3) : null, rt: DRAG.me.rt != null ? +DRAG.me.rt.toFixed(3) : null, et: DRAG.me.et != null ? +DRAG.me.et.toFixed(3) : null, win: DRAG.res && DRAG.res.win, why: DRAG.res && DRAG.res.why })"
def stage(pg, brake):
    pg.click('#bStart'); pg.wait_for_timeout(300); pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged", timeout=8000)
    if brake: pg.keyboard.down('KeyS')
    else: pg.keyboard.up('ArrowUp')
    pg.wait_for_function("() => DRAG.phase === 'armed'", timeout=12000)
with sync_playwright() as p:
    b, pg = page(p)
    pg.click('#map_drag'); pg.click('#dshift_auto'); pg.click('#dtree_pro'); pg.click('#dbot_med'); pg.click('#dtwo_on'); pg.wait_for_timeout(100)
    pg.screenshot(path=sys.argv[2] + '_menu.png')
    out['menuText'] = pg.evaluate("() => [...document.querySelectorAll('.opt span')].map(e => e.innerText).filter(t => /ambers|green|window/.test(t))")
    stage(pg, True); pg.wait_for_timeout(500)
    out['revving'] = pg.evaluate("() => ({ lrev: +DRAG.me.lrev.toFixed(2), win: DRAG.me.D.lw, held: !!DRAG.ev[0].held, x: +DRAG.me.x.toFixed(3) })")
    pg.screenshot(path=sys.argv[2] + '_revving.png')
    pg.wait_for_function("() => DRAG.lit >= 3", timeout=12000); pg.wait_for_timeout(240); pg.keyboard.up('KeyS')
    pg.wait_for_function("() => state === 'finished'", timeout=40000); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(200); pg.screenshot(path=sys.argv[2] + '_brake_result.png')
    out['brake'] = pg.evaluate(RES)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    stage(pg, False); pg.wait_for_function("() => DRAG.greenOn", timeout=12000); pg.wait_for_timeout(250); pg.keyboard.down('ArrowUp')
    pg.wait_for_function("() => state === 'finished'", timeout=40000); pg.keyboard.up('ArrowUp'); out['plain'] = pg.evaluate(RES)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.click('#dtwo_off')
    stage(pg, True); pg.wait_for_timeout(700); out['limiterRev'] = pg.evaluate("() => +DRAG.me.lrev.toFixed(2)")
    pg.wait_for_function("() => DRAG.lit >= 3", timeout=12000); pg.wait_for_timeout(240); pg.keyboard.up('KeyS')
    pg.wait_for_timeout(400); pg.screenshot(path=sys.argv[2] + '_spin.png')
    pg.wait_for_function("() => state === 'finished'", timeout=40000); pg.keyboard.up('ArrowUp'); out['limiter'] = pg.evaluate(RES)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.click('#dtwo_on'); b.close()
    # H-pattern on the scripted pad
    b, pg = page(p, True)
    pg.click('#map_drag'); pg.click('#dshift_manual'); pg.click('#dtree_pro'); pg.click('#dbot_easy'); pg.wait_for_timeout(100)
    pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.evaluate("() => { __pad.buttons[7].value = 1; __pad.buttons[7].pressed = true; }"); pg.wait_for_function("() => DRAG.me.staged", timeout=8000)
    pg.evaluate("() => { __pad.buttons[7].value = 0; __pad.buttons[7].pressed = false; }"); pg.wait_for_function("() => DRAG.phase === 'armed'", timeout=12000)
    pg.evaluate("() => { __pad.buttons[7].value = 1; __pad.buttons[7].pressed = true; }"); pg.wait_for_timeout(500)
    out['hN'] = pg.evaluate("() => ({ N: DRAG.me.N, lrev: +DRAG.me.lrev.toFixed(2) })"); pg.screenshot(path=sys.argv[2] + '_h_neutral.png')
    pg.wait_for_function("() => DRAG.lit >= 3", timeout=12000); pg.wait_for_timeout(240)
    pg.evaluate("() => { __pad.axes[2] = -1; __pad.axes[3] = -1; }"); pg.wait_for_function("() => DRAG.me.go != null", timeout=4000)
    gears = [pg.evaluate("() => [DRAG.me.gear, DRAG.me.N]")]
    for gx, gy in [(-1, 1), (0, -1), (0, 1), (1, -1)]:
        pg.wait_for_function("() => DRAG.me.v / DRAG.me.D.g[DRAG.me.gear] > 0.95 || state === 'finished'", timeout=40000)
        pg.evaluate("() => { __pad.axes[2] = 0; __pad.axes[3] = 0; }"); pg.wait_for_timeout(60)
        pg.evaluate("([x, y]) => { __pad.axes[2] = x; __pad.axes[3] = y; }", [gx, gy]); pg.wait_for_timeout(60)
        gears.append(pg.evaluate("() => [DRAG.me.gear, DRAG.me.N]"))
        if gx == 0 and gy == -1: pg.screenshot(path=sys.argv[2] + '_h_run.png')
    pg.wait_for_function("() => state === 'finished'", timeout=40000); pg.evaluate("() => { __pad.buttons[7].value = 0; }")
    out['hstick'] = dict(pg.evaluate(RES), gears=gears, shifts=pg.evaluate("() => DRAG.me.shifts.map(q => +q.toFixed(2))")); b.close()
    # 2 players, Manual: both rev in neutral, D and Right launch
    b, pg = page(p)
    pg.click('#map_drag'); pg.click('#dbot_p2'); pg.click('#dshift_manual'); pg.click('#ddist_eighth'); pg.click('#bStart'); pg.wait_for_timeout(300)
    pg.keyboard.down('KeyW'); pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged && DRAG.bot.staged", timeout=10000); pg.keyboard.up('KeyW'); pg.keyboard.up('ArrowUp')
    pg.wait_for_function("() => DRAG.phase === 'armed'", timeout=12000); pg.keyboard.down('KeyW'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(500)
    pg.wait_for_function("() => DRAG.lit >= 3", timeout=12000); pg.wait_for_timeout(240); pg.keyboard.press('KeyD'); pg.wait_for_timeout(40); pg.keyboard.press('ArrowRight')
    pg.wait_for_function("() => state === 'finished'", timeout=60000); pg.keyboard.up('KeyW'); pg.keyboard.up('ArrowUp')
    out['2p'] = pg.evaluate("() => ({ left: DRAG.me.lq && DRAG.me.lq.kind, right: DRAG.bot.lq && DRAG.bot.lq.kind, gap: +(DRAG.bot.go - DRAG.me.go).toFixed(3), why: DRAG.res.why })")
    pg.screenshot(path=sys.argv[2] + '_2p.png'); b.close()
print(json.dumps(out, indent=1)); print('ERRORS', errs)
