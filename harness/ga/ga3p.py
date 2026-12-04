# usage: python3 ga3p.py build.html model gens pop state.json [full starts]  -> stage 3P: stage 3 plus a scripted
# player stand-in starting last; hits on it in the first 15 s are their own fitness term (v1.14.8)
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, model, gens, popn, sf = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
full = int(sys.argv[6]) if len(sys.argv) > 6 else 1
starts = int(sys.argv[7]) if len(sys.argv) > 7 else 16
d = os.path.dirname(os.path.abspath(__file__))
js = '\n'.join(open(os.path.join(d, f)).read() for f in ('ga.js', 'ga3.js', 'ga3p.js'))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 800, 'height': 600})
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.add_script_tag(content=js)
    if os.path.exists(sf): st = json.load(open(sf))
    else:
        g0 = pg.evaluate('m => { const o = {}; for (const k in GA2_KEYS) o[k] = k in CPU_TUNE[m] ? CPU_TUNE[m][k] : CPU_RACECRAFT[k]; return o; }', model)
        st = {'model': model, 'gen': 0, 'g0': g0, 'hist': [], 'full': full, 'starts': starts}
        t0 = time.time()
        st['base'] = pg.evaluate('([g, m]) => GA3P_eval(g, m, 3, 120)', [g0, model])
        st['pop'] = [g0] + pg.evaluate('([g, n]) => { const o = []; for (let k = 1; k < n; k++) o.push(GA2_mut(g, 1.2, 0.6)); return o; }', [g0, popn])
        print('base %.0fs' % (time.time() - t0), st['base'], flush=True)
    for _ in range(gens):
        t0 = time.time(); st['sig'] = max(0.4, 1.0 - 0.05 * st['gen'])
        r = pg.evaluate('st => GA3P_gen(st)', st)
        top = r['ranked'][0]; st['best'] = top; st['pop'] = r['next']; st['gen'] += 1
        st['hist'].append({'gen': st['gen'], 'fit': top['fit'], 'e': top['e']})
        st.setdefault('tops', []).append(r['ranked'][:3])
        json.dump(st, open(sf, 'w'))
        print('gen %d %.1fs fit %.4f %s' % (st['gen'], time.time() - t0, top['fit'], top['e']), flush=True)
    b.close()
