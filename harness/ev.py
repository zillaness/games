# usage: python3 ev.py build.html script.js  -> prints JSON result of evaluating the script (an async fn body)
import sys, json, os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, js = sys.argv[1], open(sys.argv[2]).read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 1200, 'height': 800})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    r = pg.evaluate('async () => {' + js + '}')
    print(json.dumps(r, indent=1) if not isinstance(r, str) else r)
    if errs: print('ERRORS:', errs[:10])
    b.close()
