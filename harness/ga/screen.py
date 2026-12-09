"""
file: screen.py
version: 1.1
author: Sam Cao
created: 2026-12-04
last_updated: 2026-12-04
description: Screen ga3p candidates with tests/turn1.js: patch each genome into CPU_TUNE[model] and count Turn 1 contact over n starts.
ai_update: Update last_updated and version. Append changelog at bottom.
"""
# usage: python3 screen.py build.html model state.json n [ranks|all] [out.json]
#   ranks: comma list like base,0,1,2 picked from the union of the 'tops' history (deduplicated, best fit first),
#   or 'all' for every distinct top-3 genome. 'base' is the shipped tune.
import sys, json, os, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, model, sf, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
sel = sys.argv[5] if len(sys.argv) > 5 else 'all'
outf = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] != '-' else None
maps = sys.argv[7].split(',') if len(sys.argv) > 7 else ['roval']     # v1.1: race maps for the starts (trucks: stadium,shore)
d = os.path.dirname(os.path.abspath(__file__))
lib = open(os.path.join(d, '..', 'lib.js')).read()
t1 = open(os.path.join(d, '..', 'tests', 'turn1.js')).read()
st = json.load(open(sf))
seen, cands = set(), []
for gen in st.get('tops', []):
    for r in gen:
        key = json.dumps(r['g'], sort_keys=True)
        if key in seen: continue
        seen.add(key); cands.append(r)
cands.sort(key=lambda r: r['fit'])
pick = [('base', None)]
if sel == 'all': pick += [(str(i), c['g']) for i, c in enumerate(cands)]
else:
    pick = []
    for s in sel.split(','):
        pick.append(('base', None) if s == 'base' else (s, cands[int(s)]['g']))
res = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    for name, g in pick:
        pg = b.new_page(viewport={'width': 800, 'height': 600})
        pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
        t0 = time.time()
        hs, outs = 0, []
        for mp in maps:
            body = ('window.T3ARGS = %s;\n' % json.dumps({'models': [model], 'n': n, 'lay': 'roval', 'map': mp, 'car': 'truck' if model == 'truck' else None}))
            if g: body += 'Object.assign(CPU_TUNE[%s], %s);\n' % (json.dumps(model), json.dumps(g))
            o = pg.evaluate('async () => { %s\n%s\n%s }' % (lib, body, t1))
            hs += int(o.split('you: ')[1].split('/')[0]); outs.append(mp + ': ' + o)
        pg.close(); out = ' | '.join(outs)
        res.append({'cand': name, 'hitStarts': hs, 'n': n * len(maps), 'line': out, 'g': g})
        print('%-5s %4.0fs %s' % (name, time.time() - t0, out), flush=True)
        if outf: json.dump(res, open(outf, 'w'))
    b.close()

# CHANGELOG
# v1.0 (2026-12-04): Initial release (session 3), formalizing the v1.15 screening step.
# v1.1 (2026-12-08): optional 7th argument, the race maps for the starts (trucks: stadium,shore); '-' skips the output file.
