# usage: python3 ga.py build.html model gens [pop] [statefile]  -> evolves CPU_TUNE[model], checkpointing to statefile
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, model, gens = sys.argv[1], sys.argv[2], int(sys.argv[3])
popn = int(sys.argv[4]) if len(sys.argv) > 4 else 16
sf = sys.argv[5] if len(sys.argv) > 5 else 'ga_%s.json' % model
here = os.path.dirname(os.path.abspath(__file__))
gajs = open(os.path.join(here, 'ga.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 800, 'height': 600})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.add_script_tag(content=gajs)
    if os.path.exists(sf):
        st = json.load(open(sf))
    else:
        base = pg.evaluate('m => CPU_TUNE[m]', model)
        bl = pg.evaluate('([m, g]) => GA_laps([g], m)[0]', [model, base])
        st = {'model': model, 'gen': 0, 'base': base, 'baseLaps': {k: v['lap'] for k, v in bl.items()}, 'hist': []}
        st['pop'] = [base] + pg.evaluate('([g, n]) => { const o = []; for (let k = 1; k < n; k++) o.push(GA_mut(g, 1.5, 0.6)); return o; }', [base, popn])
        print('base laps', st['baseLaps'], flush=True)
    for _ in range(gens):
        t0 = time.time()
        st['sig'] = max(0.4, 1.2 - 0.025 * st['gen'])
        r = pg.evaluate('st => GA_gen(st)', st)
        top = r['ranked'][0]
        st['hist'].append({'gen': st['gen'], 'fit': top['fit'], 'lapS': top['lapS'], 'cc': top['cc'], 'lay': r['lay']})
        st['hof'] = r['hof']
        st['best'] = top; st['pop'] = r['next']; st['gen'] += 1; st['last'] = r['ranked'][:4]
        json.dump(st, open(sf, 'w'))
        print('gen %d %.1fs fit %.4f lapS %.4f pos %.2f cc %.1f resp %d [%s] hof %.4f' % (st['gen'], time.time() - t0, top['fit'], top['lapS'], top['pos'], top['cc'], top['resp'], r['lay'], r['hof']['lapS']), flush=True)
        if errs: print('ERRORS', errs[:5], flush=True); errs.clear()
    b.close()
