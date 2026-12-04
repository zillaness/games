import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    for build in sys.argv[1:]:
        pg = b.new_page(viewport={'width': 1280, 'height': 800})
        pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(500)
        pg.evaluate("""() => { setMap('roval'); setMode('race'); setModel('hybrid'); Object.assign(store.race, { layout: 'roval', qual: false, opp: 15, start: 'rolling', you: 'off' }); showTitle();
          window.__rt = []; const r0 = render; render = function (now) { const t = performance.now(); r0(now); window.__rt.push(performance.now() - t); }; }""")
        pg.click('#bStart'); pg.wait_for_timeout(1500)
        pg.evaluate("() => { window.__rt = []; }")
        pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(2000); pg.keyboard.down('ArrowLeft'); pg.keyboard.down('Space'); pg.wait_for_timeout(4000)
        r = pg.evaluate("() => { const a = window.__rt.slice().sort((x, y) => x - y); return { frames: a.length, mean: a.reduce((p, q) => p + q, 0) / a.length, p50: a[a.length >> 1], p95: a[Math.floor(a.length * 0.95)] }; }")
        print(os.path.basename(build), json.dumps({k: round(v, 2) for k, v in r.items()}))
        pg.close()
    b.close()
