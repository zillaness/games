# file: ui_exits.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-07
# last_updated: 2026-12-07
# description: Highway open exits smoke test with screenshots (v1.20): the Exits menu row, the spiral, the bridge over the traffic, coming down on the other side, the interchange from above, and the Closed map for comparison.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Usage: python3 ui_exits.py build.html prefix
import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
# put you on loop k at sample q, rolling at v
ON = """(a) => { const Q = TRK.hwy.loops[a.k], r = Q.r, q = a.q < 0 ? Q.N + a.q : a.q; car.x = r.X[q]; car.y = r.Y[q]; car.th = Math.atan2(r.TY[q], r.TX[q]); car.vx = r.TX[q] * a.v; car.vy = r.TY[q] * a.v; car.w = 0; car.lp = { Q, q, d: 0, f: q }; car.ghost = a.ghost || 0; }"""
STATE = "({ lost: car.rt.lost, side: RACE.ht.side, lz: +(car.lz || 0).toFixed(2), loop: car.lp ? car.lp.Q.kind + (car.lp.Q.j + 1) : null, onLoops: RACE.ht.oc.filter(c => !c.hid && c.k.lp).length, st: { loopA: RACE.ht.st.loopA || 0, mergeA: RACE.ht.st.mergeA || 0, exitB: RACE.ht.st.exitB || 0, loopB: RACE.ht.st.loopB || 0 } })"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    pg.click('#map_hwy'); pg.wait_for_timeout(300); pg.click('#mode_pass'); pg.click('#htraf_whole'); pg.click('#hden_med'); pg.click('#hlc_normal'); pg.click('#hrush_off'); pg.wait_for_timeout(200)
    r = {'defaultClosed': pg.evaluate("store.hwy.exits")}
    pg.click('#hex_open'); pg.wait_for_timeout(500)
    r['menu'] = pg.evaluate("({ exits: store.hwy.exits, loops: TRK.hwy.loops.length, decks: TRK.hwy.decks.length, row: [...document.querySelectorAll('.opt')].map(e => e.innerText).find(t => t.startsWith('Exits')), key: passKey() })")
    pg.screenshot(path=pre + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(15000)          # let traffic reach the loops
    pg.evaluate(ON, {'k': 0, 'q': 4, 'v': 14, 'ghost': 30}); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(450)
    pg.screenshot(path=pre + '_spiral_foot.png'); r['spiralFoot'] = pg.evaluate(STATE)
    pg.keyboard.up('ArrowUp')
    pg.evaluate(ON, {'k': 0, 'q': 215, 'v': 12, 'ghost': 30}); pg.wait_for_timeout(600)
    pg.screenshot(path=pre + '_bridge.png'); r['bridge'] = pg.evaluate(STATE)
    pg.evaluate(ON, {'k': 0, 'q': 420, 'v': 16, 'ghost': 30}); pg.wait_for_timeout(600)
    pg.screenshot(path=pre + '_their_onramp.png'); r['theirOnRamp'] = pg.evaluate(STATE)
    pg.evaluate(ON, {'k': 0, 'q': 640, 'v': 24, 'ghost': 30}); pg.wait_for_timeout(1500)
    pg.screenshot(path=pre + '_other_side.png'); r['otherSide'] = pg.evaluate(STATE)
    pg.evaluate(ON, {'k': 1, 'q': 560, 'v': 12, 'ghost': 30}); pg.wait_for_timeout(600)
    pg.screenshot(path=pre + '_loopB_bridge.png'); r['loopB'] = pg.evaluate(STATE)
    # under the bridge on our carriageway
    pg.evaluate("() => { const R = RACE.R, s = 548, i = R.idx(Math.round(s * R.N / RACE.ht.L)); car.x = R.X[i] + R.NX[i] * -4; car.y = R.Y[i] + R.NY[i] * -4; car.th = Math.atan2(R.TY[i], R.TX[i]); car.vx = R.TX[i] * 9; car.vy = R.TY[i] * 9; car.lp = null; car.rt.i = i; car.rt.lost = false; car.ghost = 30; }"); pg.wait_for_timeout(900)
    pg.screenshot(path=pre + '_under.png'); r['under'] = pg.evaluate(STATE)
    # the whole interchange from above
    pg.evaluate("() => { paused = true; updateCamera = () => {}; const q = hwAt(TRK.roads[0], 600, -13); cam.x = q[0]; cam.y = q[1]; cam.z = 2.6; }"); pg.wait_for_timeout(500)
    pg.screenshot(path=pre + '_interchange.png')
    print(json.dumps(r, indent=1)); print('ERRORS', errs[:5])
    b.close()
# CHANGELOG
# v1.0 (2026-12-07): Initial release (v1.20 step 7).
