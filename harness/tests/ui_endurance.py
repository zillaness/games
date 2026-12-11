# v1.21 endurance UI (real clicks): Format row, Distance row, laps from the distance, the pit box on the track and the map,
# the wear bars, a pit stop by you (the car is placed rolling into the box and you brake to a stop), the results line.
# usage: python3 ui_endurance.py build.html prefix
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(500)
    out = {}
    pg.click('#map_roval'); pg.click('#mode_race'); pg.click('#qual_off'); pg.click('#rfmt_lemons'); pg.wait_for_timeout(150)
    out['menu'] = pg.evaluate("() => ({ fmt: store.race.format, rows: [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g, ' ')).filter(t => /^(Format|Distance|Damage|Laps)/.test(t)) })")
    pg.screenshot(path=sys.argv[2] + '_menu.png')
    pg.click('#bStart'); pg.wait_for_timeout(400); pg.keyboard.press('Enter'); pg.wait_for_timeout(5300)
    out['race'] = pg.evaluate("() => ({ laps: RACE.laps, end: !!RACE.end, lemons: RACE.end.lemons, trait: car.wr.trait.name, box: RACE.end.pit.a, cpuTraits: cpus.map(c => c.wr.trait.k) })")
    # put you 45 m before the box on its side at 20 m/s with worn tires, low fuel and damage, and brake into it
    pg.evaluate("() => { const R = RACE.R, B = RACE.end.pit, i = R.idx(B.a + 4), d = (B.d0 + 1.8) * B.side; car.x = R.X[i] + R.NX[i] * d; car.y = R.Y[i] + R.NY[i] * d; car.th = Math.atan2(R.TY[i], R.TX[i]); car.vx = Math.cos(car.th) * 8; car.vy = Math.sin(car.th) * 8; car.w = 0; car.rt.i = i; car.wr.tire = 0.86; car.wr.fuel = 0.1; car.wr.dmg = 0.55; }")
    pg.keyboard.down('ArrowDown'); pg.wait_for_timeout(120); pg.screenshot(path=sys.argv[2] + '_approach.png'); pg.wait_for_function("() => car.wr.pit || car.speed < 0.3", timeout=20000); pg.keyboard.up('ArrowDown'); pg.wait_for_timeout(1200)
    out['pit'] = pg.evaluate("() => ({ pit: !!car.wr.pit, need: car.wr.pit && +car.wr.pit.need.toFixed(1), inBox: inBox(car, RACE.end.pit), ghost: car.ghost > 0 })")
    pg.screenshot(path=sys.argv[2] + '_service.png')
    pg.wait_for_function("() => !car.wr.pit", timeout=30000); pg.wait_for_timeout(300)
    out['after'] = pg.evaluate("() => ({ tire: car.wr.tire, fuel: +car.wr.fuel.toFixed(2), dmg: car.wr.dmg, stops: car.wr.stops })")
    out['results'] = pg.evaluate("() => { RACE.laps = 1; car.rt.lap = 2; car.maxLap = 1; car.lapT0 = 0; onCross(Object.assign(car, { rt: Object.assign(car.rt, { lap: 3 }) })); return endResults().replace(/<[^>]+>/g, ''); }")
    print(json.dumps(out, indent=1)); print('ERRORS', errs); b.close()
