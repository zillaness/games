import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build = os.path.abspath(sys.argv[1]); shots = sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + build); pg.wait_for_timeout(600)
    pg.evaluate("() => { setMap('roval'); setMode('race'); showTitle(); }")
    pg.click('#edNew'); pg.wait_for_timeout(200)
    # world points along the built-in Infield, then drag them with the real mouse
    pts = pg.evaluate("""() => { const R = routeFor(RACE_LAYOUTS.roval.find(l => l.key === 'infield')).R, r = document.getElementById('edc').getBoundingClientRect(), v = ED.view, out = [];
      for (let i = 0; i <= R.N * 0.6; i += 6) out.push([r.left + v.ox + R.X[i] * v.s, r.top + v.oy + R.Y[i] * v.s]); return out; }""")
    pg.mouse.move(*pts[0]); pg.mouse.down()
    for q in pts[1:]: pg.mouse.move(*q, steps=2)
    pg.mouse.up(); pg.screenshot(path=shots + '_open.png')
    st1 = pg.evaluate("() => ({ closed: ED.closed, len: Math.round(edLen(ED.path, false)), msg: document.getElementById('edMsg').textContent })")
    pg.click('#edClose'); pg.wait_for_timeout(100)
    st2 = pg.evaluate("() => ({ closed: ED.closed, len: Math.round(ED.len), err: ED.err, msg: document.getElementById('edMsg').textContent })")
    pg.fill('#edName', 'Test loop'); pg.screenshot(path=shots + '_closed.png'); pg.click('#edSave'); pg.wait_for_timeout(200)
    st3 = pg.evaluate("() => ({ layout: store.race.layout, name: raceLayout().name, drawnBtns: [...document.querySelectorAll('button[id^=lay_u]')].map(b => b.textContent), title: !ov.classList.contains('hidden') })")
    pg.screenshot(path=shots + '_menu.png')
    pg.reload(); pg.wait_for_timeout(600)
    st4 = pg.evaluate("() => { showTitle(); return { map: MAP, mode: MODE, layout: raceLayout().name, custom: store.custom.length }; }")
    # rename and delete through the editor
    pg.click('#edOpen'); pg.wait_for_timeout(100); pg.screenshot(path=shots + '_edit.png')
    pg.fill('#edName', 'Renamed'); pg.click('#edRen'); pg.wait_for_timeout(100)
    st5 = pg.evaluate("() => raceLayout().name")
    pg.click('#edOpen'); pg.click('#edDel'); pg.click('#edDel'); pg.wait_for_timeout(100)
    st6 = pg.evaluate("() => ({ layout: raceLayout().key, custom: store.custom.length, saved: JSON.parse(localStorage.getItem(SAVE_KEY)).custom.length })")
    # keys: Esc closes the editor, typing in the name doesn't drive the game
    pg.click('#edNew'); pg.keyboard.press('Escape'); st7 = pg.evaluate("() => ({ open: ED.open })")
    print(json.dumps([st1, st2, st3, st4, st5, st6, st7], indent=0)); print('ERRORS', errs)
    b.close()
