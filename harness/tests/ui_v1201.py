# v1.20.1 UI smoke (real clicks and keys): Direction row on the Roval and the Drift Track, a reversed race start, K toggles
# drift assist mid-run, Your drivers text on a rally map. usage: python3 ui_v1201.py build.html shotprefix
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(600)
    out = {}
    pg.click('#map_roval'); pg.click('#mode_race'); pg.click('#qual_off'); pg.click('#rdir_rev'); pg.wait_for_timeout(200)
    out['roval'] = pg.evaluate("() => ({ layout: raceLayout().key, name: raceLayout().name, row: [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' ')).filter(t => /^Direction/.test(t))[0], layOn: !!document.querySelector('#lay_roval.on') })")
    pg.screenshot(path=sys.argv[2] + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(600)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(5200)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(4000)
    k0 = pg.evaluate("() => store.kda"); pg.keyboard.press('KeyK'); pg.wait_for_timeout(150)
    k1 = pg.evaluate("() => ({ kda: store.kda, pop: popups.map(q => q.text) })"); pg.screenshot(path=sys.argv[2] + '_race.png')
    pg.keyboard.press('KeyK'); pg.wait_for_timeout(100)
    out['race'] = pg.evaluate("() => ({ L: RACE.L.key, phase: RACE.phase, speed: Math.round(car.speed), fwd: +(Math.cos(car.th) * RACE.R.TX[car.rt.i] + Math.sin(car.th) * RACE.R.TY[car.rt.i]).toFixed(2), wrong: RACE.wrongT, cpus: cpus.length, kdaBack: store.kda })")
    out['kda'] = [k0, k1]
    pg.keyboard.up('ArrowUp'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    pg.click('#map_track'); pg.wait_for_timeout(200)
    out['track'] = pg.evaluate("() => ({ layout: raceLayout().key, row: !!document.getElementById('rdir_rev') })")
    pg.click('#mode_pass'); pg.wait_for_timeout(200); out['trackPass'] = pg.evaluate("() => ({ layout: raceLayout().key, row: !!document.getElementById('rdir_rev'), key: passKey() })")
    pg.click('#rdir_fwd'); pg.click('#map_rx'); pg.click('#mode_race'); pg.wait_for_timeout(200)
    out['rx'] = pg.evaluate("() => ({ layout: raceLayout().key, row: !!document.getElementById('rdir_rev'), yours: [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' ')).filter(t => /^Your drivers/.test(t))[0] })")
    print(json.dumps(out, indent=1)); print('ERRORS', errs); b.close()
