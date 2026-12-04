import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    pg.evaluate("() => { setMap('roval'); setMode('race'); store.race.layout = 'roval'; store.race.qual = false; leaveRun(); showTitle(); }")
    pg.wait_for_timeout(300)
    has = pg.evaluate("() => ({ pen: !!document.getElementById('rpen_detour'), forgive: !!document.getElementById('rfor_free') })")
    pg.click('#rpen_detour'); pg.wait_for_timeout(200)
    txt = pg.evaluate("() => [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g,' ')).filter(t => /Cut|Forgiven/.test(t))")
    pg.screenshot(path='/home/claude/harness/menu.png')
    pg.evaluate("() => { store.race.pen = 'detour'; leaveRun(); beginRaceSession(); }")
    pg.wait_for_timeout(5500)
    pg.evaluate("() => { car.det.owe.push(9); car.det.passes = 1; addPen(car, 2.4); }")
    pg.wait_for_timeout(1500)
    pg.screenshot(path='/home/claude/harness/hud.png')
    st = pg.evaluate("() => ({ phase: RACE.phase, gates: cones.filter(k => k.gate).length, store: store.race.pen })")
    print(json.dumps({'has': has, 'opts': txt, 'state': st, 'errors': errs}, indent=1))
    b.close()
