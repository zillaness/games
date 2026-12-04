"""
file: ui_rx.py
version: 1.0
author: Sam Cao
created: 2026-12-04
last_updated: 2026-12-04
description: v1.16 rallycross race UI: menu with Race on the rally maps, a race start, the joker tower and labels mid-race, results.
ai_update: Update last_updated and version. Append changelog at bottom.
"""
# usage: python3 ui_rx.py build.html shotprefix [map]
import sys, os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
build, pre = sys.argv[1], sys.argv[2]
mp = sys.argv[3] if len(sys.argv) > 3 else 'rx'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(build)); pg.wait_for_timeout(800)
    pg.evaluate("m => { setMap(m); setMode('race'); Object.assign(store.race, { qual: false, opp: 7, laps: 5, diff: 'med', you: 'off' }); showTitle(); }", mp)
    pg.wait_for_timeout(300); pg.screenshot(path=pre + '_menu.png')
    menu = pg.evaluate("() => document.getElementById('ov') ? document.getElementById('ov').innerText.slice(0, 1500) : ''")
    # start, then drive the autopilot through the start and the first joker entries (sim fast, render once)
    pg.evaluate("""() => { startGame(); }""")
    pg.wait_for_timeout(300)
    r = pg.evaluate("""async () => {
      const R = RACE.R, ai = newAI(0.97, makeRouteState(car.rt.i, 0)); ai.rt.lap = car.rt.lap; ai.rt.prog = car.rt.prog;
      paused = true; let t = 0;
      const until = T => { while (RACE.t < T || RACE.phase !== 'race') { const inp = cpuInput(car, ai, R, RACE.line, RACE.plan, RACE.order.length ? RACE.order : [car], RACE.T, TRK.half, STEP);
        input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false; simStep(STEP); routeTrack(R, ai.rt, car.x, car.y, TRK.half, car.speed * STEP); t += STEP; if (t > 900) break; } };
      until(70); updateCamera(1); render(performance.now()); return { phase: RACE.phase, t: RACE.t, jok: cpus.map(c => c.jokers), pos: RACE.order.indexOf(car) + 1 };
    }""")
    pg.screenshot(path=pre + '_race.png')
    # take the player round the joker with the variant line (as a CPU would) to check it counts and isn't a cut
    r2 = pg.evaluate("""async () => {
      const A = RACE.alts.find(x => x.kind === 'joker'); car.ai = newAI(0.97, car.rt); car.jokers = 0; car.pers = 'steady'; car.jkLap = 1; car.clk = 0;
      let t = 0, wrong = 0; const c0 = car.cutStats ? car.cutStats.cuts : 0, j0 = trk.jokers;
      while (t < 300 && trk.jokers === j0) {
        if (!car.alt) { const i = car.rt.i, N = RACE.R.N; if ((i - A.swIn + N) % N <= (A.a - 30 - A.swIn + N) % N) altEnter(car, A); }
        const srt = car.ai.rt; let inp;
        if (car.alt) { const v = car.alt.rt; car.ai.rt = { i: v.i, prog: srt.prog, d: v.d, lost: false }; inp = cpuInput(car, car.ai, A.V, A.line, A.plan, RACE.order, RACE.T, TRK.half, STEP); car.ai.rt = srt; }
        else inp = cpuInput(car, car.ai, RACE.R, RACE.line, RACE.plan, RACE.order, RACE.T, TRK.half, STEP);
        input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; input.handbrake = false;
        simStep(STEP); t += STEP;
        if (car.alt) { routeTrack(A.V, car.alt.rt, car.x, car.y, TRK.half, car.speed * STEP); if (car.alt.rt.lost) car.alt = null; }
        if (RACE.wrongT > 1) wrong++;
      }
      for (let k = 0; k < 240 * 8; k++) { const inp = cpuInput(car, car.ai, RACE.R, RACE.line, RACE.plan, RACE.order, RACE.T, TRK.half, STEP); input.steer = inp.steer; input.throttle = inp.throttle; input.brake = inp.brake; simStep(STEP); }
      car.alt = null; updateCamera(1); render(performance.now());
      return { jokers: trk.jokers, cuts: (car.cutStats ? car.cutStats.cuts : 0) - c0, pen: car.rt.pen || 0, wrong, onAltNow: !!car.onAlt, lost: car.rt.lost };
    }""")
    pg.screenshot(path=pre + '_afterjoker.png')
    print('menu:', menu.replace('\n', ' | ')[:900]); print('race:', r); print('player joker:', r2); print('errors', errs)
    b.close()
# CHANGELOG
# v1.0 (2026-12-04): Initial release (v1.16).
