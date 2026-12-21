# 3D demo runner (v1.0). usage: python3 d3.py build.html script.js [w h]
# Loads the build in headless Chromium with software WebGL, stops the page's frame loop at the script's request
# (window.__gate = false), runs script.js as an async function body and prints the JSON it returns. Images returned under
# an 'img' key ({name: dataURL}) are saved to ./d3_out/.
import sys, json, os, base64
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, js = sys.argv[1], open(sys.argv[2]).read()
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1920; h = int(sys.argv[4]) if len(sys.argv) > 4 else 1080
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': w, 'height': h})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.add_init_script("window.__raf = window.requestAnimationFrame.bind(window); window.__gate = true; window.requestAnimationFrame = f => window.__gate ? window.__raf(f) : 0;")
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    r = pg.evaluate('async () => {' + js + '}')
    if isinstance(r, dict) and 'img' in r:
        for k, v in r['img'].items():
            os.makedirs('d3_out', exist_ok=True); open('d3_out/%s.%s' % (k, 'png' if v.startswith('data:image/png') else 'jpg'), 'wb').write(base64.b64decode(v.split(',', 1)[1]))
        r = {k: v for k, v in r.items() if k != 'img'}; r['saved'] = True
    print(json.dumps(r, indent=1) if not isinstance(r, str) else r)
    if errs: print('ERRORS:', errs[:12])
    b.close()
