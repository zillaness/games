# file: ga3pt.py
# version: 1.0
# author: Sam Cao
# created: 2026-12-08
# last_updated: 2026-12-08
# description: v1.20 Turn 1 stage (ga3p) for the Truck physics: the 2-lap sprints run on the Stadium and Shoreline and
#   the short starts are split between them, in the Stadium Truck body with Easy air control.
# ai_update: Update last_updated and version. Append changelog at bottom.
# usage: python3 ga3pt.py build.html gens pop state.json [full starts] [stage1.json]
#   stage1.json: start from that state's best genome (default: the build's CPU_TUNE.truck plus CPU_RACECRAFT)
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, gens, popn, sf = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
full = int(sys.argv[5]) if len(sys.argv) > 5 else 1
starts = int(sys.argv[6]) if len(sys.argv) > 6 else 16
model = 'truck'
d = os.path.dirname(os.path.abspath(__file__))
ga3 = open(os.path.join(d, 'ga3.js')).read()
a = "const GA3_LAYS = [['roval', 'roval'], ['roval', 'fig8'], ['roval', 'infield']];"
assert ga3.count(a) == 1
ga3 = ga3.replace(a, "const GA3_LAYS = [['stadium', 'stadium'], ['shore', 'shore']];")
g3p = open(os.path.join(d, 'ga3p.js')).read()
b = """  const ctx = GA_ctx('roval', 'roval', model);
  for (let s = 0; s < starts; s++) {
    const r = GA3P_race(GA3P_field(g, model), ctx, model, 2, 15);"""
assert g3p.count(b) == 1
g3p = g3p.replace(b, """  let ctx = null;
  for (let s = 0; s < starts; s++) {
    if (s === 0 || s === Math.ceil(starts / 2)) ctx = GA_ctx(s === 0 ? 'stadium' : 'shore', s === 0 ? 'stadium' : 'shore', model);
    const r = GA3P_race(GA3P_field(g, model), ctx, model, 2, 15);""")
js = open(os.path.join(d, 'ga.js')).read() + '\n' + ga3 + '\n' + g3p
with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-gpu'])
    pg = br.new_page(viewport={'width': 800, 'height': 600})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.evaluate("() => { setCar('truck'); store.airCtl = 'easy'; }")
    pg.add_script_tag(content=js)
    if os.path.exists(sf): st = json.load(open(sf))
    else:
        g0 = pg.evaluate('m => { const o = {}; for (const k in GA2_KEYS) o[k] = k in CPU_TUNE[m] ? CPU_TUNE[m][k] : CPU_RACECRAFT[k]; return o; }', model)
        st = {'model': model, 'gen': 0, 'g0': g0, 'hist': [], 'full': full, 'starts': starts}
        t0 = time.time()
        st['base'] = pg.evaluate('([g, m, s]) => GA3P_eval(g, m, 2, s)', [g0, model, max(40, starts * 3)])
        st['pop'] = [g0] + pg.evaluate('([g, n]) => { const o = []; for (let k = 1; k < n; k++) o.push(GA2_mut(g, 1.2, 0.6)); return o; }', [g0, popn])
        json.dump(st, open(sf, 'w'))
        print('base %.0fs' % (time.time() - t0), st['base'], flush=True)
    for _ in range(gens):
        t0 = time.time(); st['sig'] = max(0.4, 1.0 - 0.05 * st['gen'])
        r = pg.evaluate('st => GA3P_gen(st)', st)
        top = r['ranked'][0]; st['best'] = top; st['pop'] = r['next']; st['gen'] += 1
        st['hist'].append({'gen': st['gen'], 'fit': top['fit'], 'e': top['e']})
        st.setdefault('tops', []).append(r['ranked'][:3])
        json.dump(st, open(sf, 'w'))
        print('gen %d %.1fs fit %.4f %s' % (st['gen'], time.time() - t0, top['fit'], top['e']), flush=True)
    print('ERRORS', errs[:3]); br.close()
# CHANGELOG
# v1.0 (2026-12-08): Initial release (v1.20 step 11, CPU trucks Turn 1 stage on the truck maps).
