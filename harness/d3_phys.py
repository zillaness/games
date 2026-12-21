# 3D demo physics check (v1.0). usage: python3 d3_phys.py reference_build.html demo_build.html
# Runs tests/d3_phys.js in the reference build, in the demo with the 3D view off and in the demo with it on, and
# compares the car and cone states exactly.
import sys, json, os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); REF, DEMO = sys.argv[1], sys.argv[2]
js = open(os.path.join(HERE, 'tests', 'd3_phys.js')).read(); res = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for name, build, mode in [('ref', REF, 'ref'), ('fork2d', DEMO, '2d'), ('fork3d', DEMO, '3d')]:
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("window.__MODE='%s'; window.__raf = window.requestAnimationFrame.bind(window); window.__gate = true; window.requestAnimationFrame = f => window.__gate ? window.__raf(f) : 0;" % mode)
        pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(500)
        res[name] = json.loads(pg.evaluate('async () => {' + js + '}')); 
        if errs: print(name, 'ERRORS', errs[:5])
        pg.close()
    b.close()
ok = True
for m in res['ref']:
    r, a, c = res['ref'][m], res['fork2d'][m], res['fork3d'][m]
    same2d = json.dumps(r, sort_keys=True) == json.dumps(a, sort_keys=True)
    same3d = r['trace'] == c['trace'] and r['cones_digest'] == c['cones_digest'] and r['simClock'] == c['simClock']
    ok = ok and same2d and same3d
    print('%-9s fork 2D identical (car, cones, timer, score, objectives): %s | fork 3D car+cones identical: %s | end pos %.2f, %.2f  cones hit %d  top speed sample %.1f m/s' % (m, same2d, same3d, r['trace'][-1][0], r['trace'][-1][1], r['cones_hit'], max((t[3]**2+t[4]**2)**0.5 for t in r['trace'])))
print('PASS' if ok else 'FAIL')
