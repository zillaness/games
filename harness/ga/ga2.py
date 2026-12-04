# usage: python3 ga2.py build.html model gens pop stage1.json state2.json [which: top|hof]  -> racecraft stage
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, model, gens, popn, s1, sf = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], sys.argv[6]
which = sys.argv[7] if len(sys.argv) > 7 else 'top'
gajs = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ga.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 800, 'height': 600})
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.add_script_tag(content=gajs)
    if os.path.exists(sf): st = json.load(open(sf))
    else:
        S1 = json.load(open(s1)); g0 = S1['hof']['g'] if which == 'hof' else S1['best']['g']
        st = {'model': model, 'gen': 0, 'g0': g0, 'hist': []}
        st['base2'] = pg.evaluate('([g, m]) => GA2_eval(g, m)', [S1['base'], model])
        st['champ0'] = pg.evaluate('([g, m]) => GA2_eval(g, m)', [g0, model])
        st['pop'] = [g0] + pg.evaluate('([g, n]) => { const o = []; for (let k = 1; k < n; k++) o.push(GA2_mut(g, 1.2, 0.6)); return o; }', [g0, popn])
        print('base', st['base2'], 'stage1 champ', st['champ0'], flush=True)
    for _ in range(gens):
        t0 = time.time(); st['sig'] = max(0.4, 1.0 - 0.04 * st['gen'])
        r = pg.evaluate('st => GA2_gen(st)', st)
        top = r['ranked'][0]; st['best'] = top; st['pop'] = r['next']; st['gen'] += 1
        st['hist'].append({'gen': st['gen'], 'fit': top['fit'], 'e': top['e']})
        json.dump(st, open(sf, 'w'))
        print('gen %d %.1fs fit %.4f %s' % (st['gen'], time.time() - t0, top['fit'], top['e']), flush=True)
    b.close()
