# file: perf_hwy.py
# version: 1.1
# author: Sam Cao
# created: 2026-12-06
# last_updated: 2026-12-07
# description: Highway render and simulation time per frame with the scripted weaver driving.
# ai_update: Update last_updated and version. Append changelog at bottom.
# Highway render and frame timing (v1.19): the scripted weaver drives at Heavy density in the real game loop; reports
# render() and simulation time per frame, and tiles painted. Usage: python3 perf_hwy.py build.html [dens] [exits] [traffic]
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build = sys.argv[1]; dens = sys.argv[2] if len(sys.argv) > 2 else 'heavy'; exits = sys.argv[3] if len(sys.argv) > 3 else 'closed'; traffic = sys.argv[4] if len(sys.argv) > 4 else 'around'
W = open(os.path.join(os.path.dirname(__file__), 'hwy_pass.js')).read().split('for (const model of')[0]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(500)
    pg.evaluate("() => {" + W.replace('const A = window.HPARGS || {}, out = [];', '') + """
      window.__w = weaver; setMap('hwy'); MODE = 'pass'; Object.assign(store.hwy, { dens: '""" + dens + """', lc: 'normal', rush: false, exits: '""" + exits + """', traffic: '""" + traffic + """' }); applyMap(); Object.assign(store.pass, { limit: 'time', time: 600 });
      setModel('hybrid'); startGame(); window.__st = { dec: 0, lane: 1, room: 160, vmax: 60 };
      const ps = pollInput; pollInput = function (dt) { ps(dt); };
      const s0 = simStep; simStep = function (h) { window.__w(window.__st); s0(h); };
      window.__rt = []; window.__sim = 0; const r0 = render; render = function (now) { const t = performance.now(); r0(now); window.__rt.push(performance.now() - t); };
      const s1 = simStep; simStep = function (h) { const t = performance.now(); s1(h); window.__sim += performance.now() - t; };
      window.__b0 = GT.baked; }""")
    pg.wait_for_timeout(2000); pg.evaluate("() => { window.__rt = []; window.__sim = 0; window.__b0 = GT.baked; }")
    pg.wait_for_timeout(8000)
    r = pg.evaluate("() => { const a = window.__rt.slice().sort((x, y) => x - y); return { frames: a.length, renderMean: a.reduce((p, q) => p + q, 0) / a.length, renderP95: a[Math.floor(a.length * 0.95)], renderMax: a[a.length - 1], simPerFrame: window.__sim / a.length, tilesPainted: GT.baked - window.__b0, tilesHeld: GT.used, cars: cpus.length - RACE.ht.pool.length, speed: car.speed, score: RACE.score }; }")
    os.makedirs('/tmp/shots', exist_ok=True); pg.screenshot(path='/tmp/shots/perf_hwy_' + exits + '.png')
    print(json.dumps({k: (round(v, 2) if isinstance(v, float) else v) for k, v in r.items()}), 'ERRORS', errs[:3])
    b.close()
# CHANGELOG
# v1.0 (2026-12-06): Initial release (v1.19).
# v1.1 (2026-12-07): exits and traffic arguments (v1.20 open exits); the screenshot goes to /tmp/shots.
