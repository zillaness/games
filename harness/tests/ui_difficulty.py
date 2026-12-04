import os, sys, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(600)
    diffTxt = "() => [...document.querySelectorAll('.opt')].map(e => e.innerText.replace(/\\s+/g,' ')).filter(t => /^Difficulty/.test(t))[0]"
    pg.evaluate("() => { setMap('roval'); setMode('race'); setModel('momentum'); store.race.layout = 'roval'; store.race.qual = true; store.race.diff = 'med'; delete store.rb['roval.roval.momentum']; leaveRun(); showTitle(); }")
    pg.wait_for_timeout(300)
    out = {'noBest': pg.evaluate(diffTxt)}
    pg.evaluate("() => { store.rb['roval.roval.momentum'] = 47.5; leaveRun(); showTitle(); }"); pg.wait_for_timeout(200)
    out['withBest_med'] = pg.evaluate(diffTxt)
    for lv in ['easy', 'hard', 'alien']:
        pg.click('#diff_' + lv); pg.wait_for_timeout(200); out['click_' + lv] = pg.evaluate(diffTxt)
    pg.screenshot(path='menu13.png')
    pg.click('#diff_med'); pg.wait_for_timeout(200)
    # qualifying: race session targets 47.5; a 46.0 lap set during qualifying re-targets the field
    r = pg.evaluate("""() => { leaveRun(); beginRaceSession(); const d0 = Object.assign({}, RACE.diff), p0 = RACE.drivers.map(d => d.pace);
      store.rb['roval.roval.momentum'] = 46.0; RACE.bestQ = 46.0; finishQual();
      return { before: { tgt: d0.target, lap: d0.lap, s: d0.pace }, after: { tgt: RACE.diff.target, lap: RACE.diff.lap, s: RACE.diff.pace }, paceRatio: RACE.drivers.map((d, k) => +(d.pace / p0[k]).toFixed(4)), grid: RACE.grid.map(g => g.name + ' ' + (g.t && g.t.toFixed(2))) }; }""")
    out['qual'] = r
    pg.wait_for_timeout(300)
    out['gridText'] = pg.evaluate("() => document.querySelector('#ov .panel p.muted') && document.querySelector('#ov .panel p.muted').innerText")
    pg.screenshot(path='grid13.png')
    pg.evaluate("() => startRace()"); pg.wait_for_timeout(6000)
    pg.screenshot(path='race13.png')
    out['racing'] = pg.evaluate("() => ({ phase: RACE.phase, cpus: cpus.length, power: cpus[0].P.powerW || cpus[0].P.power })")
    out['errors'] = errs
    print(json.dumps(out, indent=1))
    b.close()
