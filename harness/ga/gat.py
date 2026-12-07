# file: gat.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-06
# last_updated: 2026-12-06
# description: v1.20 stage-1 tuner for the Truck physics: ga.py with the lap set and race layouts swapped for the
#   truck maps, run in the Stadium Truck body.
# ai_update: Update last_updated and version. Append changelog at bottom.
# usage: python3 gat.py build.html gens pop state.json "lay1,lay2,..." "race1,race2"   (map keys; roval means the Roval layout)
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, gens, popn, sf = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
lays = sys.argv[5].split(',') if len(sys.argv) > 5 else ['stadium', 'rx', 'rxf8', 'roval']
races = sys.argv[6].split(',') if len(sys.argv) > 6 else ['stadium', 'rxf8']
model = 'truck'
here = os.path.dirname(os.path.abspath(__file__))
gajs = open(os.path.join(here, 'ga.js')).read()
L = '[' + ','.join("['%s', '%s']" % (m, m) for m in lays) + ']'
RL = '[' + ','.join("['%s', '%s']" % (m, m) for m in races) + ']'
a = "const GA_LAYS = [['roval', 'roval'], ['roval', 'oval'], ['roval', 'fig8'], ['roval', 'short'], ['roval', 'infield'], ['track', 'full']];"
b = "const GA_RACE_LAYS = [['roval', 'roval'], ['roval', 'fig8'], ['track', 'full'], ['roval', 'infield']];"
assert gajs.count(a) == 1 and gajs.count(b) == 1
gajs = gajs.replace(a, 'const GA_LAYS = ' + L + ';').replace(b, 'const GA_RACE_LAYS = ' + RL + ';')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-gpu'])
    pg = br.new_page(viewport={'width': 800, 'height': 600})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.evaluate("() => { setCar('truck'); store.airCtl = 'easy'; store.race.layout = 'roval'; }")
    pg.add_script_tag(content=gajs)
    if os.path.exists(sf):
        st = json.load(open(sf))
    else:
        base = pg.evaluate('m => CPU_TUNE[m]', model)
        bl = pg.evaluate('([m, g]) => GA_laps([g], m)[0]', [model, base])
        st = {'model': model, 'gen': 0, 'base': base, 'baseLaps': {k: v['lap'] for k, v in bl.items()}, 'hist': []}
        st['pop'] = [base] + pg.evaluate('([g, n]) => { const o = []; for (let k = 1; k < n; k++) o.push(GA_mut(g, 1.5, 0.6)); return o; }', [base, popn])
        print('base laps', st['baseLaps'], flush=True)
        json.dump(st, open(sf, 'w'))
    for _ in range(gens):
        t0 = time.time()
        st['sig'] = max(0.4, 1.2 - 0.025 * st['gen'])
        r = pg.evaluate('st => GA_gen(st)', st)
        top = r['ranked'][0]
        st['hist'].append({'gen': st['gen'], 'fit': top['fit'], 'lapS': top['lapS'], 'cc': top['cc'], 'lay': r['lay']})
        st['hof'] = r['hof']
        st['best'] = top; st['pop'] = r['next']; st['gen'] += 1; st['last'] = r['ranked'][:4]
        json.dump(st, open(sf, 'w'))
        print('gen %d %.1fs fit %.4f lapS %.4f pos %.2f cc %.1f resp %d [%s] hof %.4f laps %s' % (st['gen'], time.time() - t0, top['fit'], top['lapS'], top['pos'], top['cc'], top['resp'], r['lay'], r['hof']['lapS'], top['laps']), flush=True)
        if errs: print('ERRORS', errs[:5], flush=True); errs.clear()
    br.close()
