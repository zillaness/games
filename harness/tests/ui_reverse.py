import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(600)
    pg.evaluate("() => { setMap('roval'); setMode('race'); showTitle(); }")
    pg.click('#edNew'); pg.select_option('#edFrom', 'roval'); pg.wait_for_timeout(200)
    a = pg.evaluate("() => ({ closed: ED.closed, len: Math.round(ED.len), name: document.getElementById('edName').value })")
    pg.click('#edRev'); pg.screenshot(path=sys.argv[2]); pg.click('#edSave'); pg.wait_for_timeout(200)
    c = pg.evaluate("() => ({ layout: raceLayout().name })")
    pg.click('#edOpen'); pg.click('#edRcopy'); pg.wait_for_timeout(200)
    d = pg.evaluate("() => ({ closed: ED.closed, name: document.getElementById('edName').value })")
    print(json.dumps([a, c, d])); print('ERRORS', errs); b.close()
