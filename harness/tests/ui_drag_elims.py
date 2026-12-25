# v1.23 practice tree and eliminations with real keys, mouse and a scripted gamepad. usage: python3 ui_drag_elims.py build.html prefix
# practice: Mode row by N and by mouse, three goes by keyboard (plain, brake launch, a red light), the rolls back in between, Esc to the
#   menu, the session and the saved numbers after a reload. pad: D-pad down picks the mode, A starts, a go on the triggers, B leaves.
# elim: the ladder by Enter, lanes by the arrow keys and by mouse, a whole ladder run with real keys (the opponent is set to sleep at
#   the tree in rounds 1 and 2 so the run gets through; the final is raced as it comes), leaving a run on the tree, New ladder, the pad on the ladder.
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
PAD = """window.__pad = { connected: true, mapping: 'standard', id: 'scripted', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
if (window.__usePad) navigator.getGamepads = () => [window.__pad];"""
out, errs, bad, pre = {}, [], [], sys.argv[2]
def ok(c, m):
    if not c: bad.append(m)
def page(p, pad=False):
    b = p.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.add_init_script(('window.__usePad = true;' if pad else '') + PAD)
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(500); return b, pg
L = 60000
def btn(pg, i, down): pg.evaluate("([i, d]) => { __pad.buttons[i].pressed = d; __pad.buttons[i].value = d ? 1 : 0; }", [i, down])
def tap(pg, i): btn(pg, i, True); pg.wait_for_timeout(250); btn(pg, i, False); pg.wait_for_timeout(250)
S = "() => ({ mode: store.drag.mode, phase: DRAG.phase, state })"
def stage(pg, brake):
    pg.wait_for_function("() => DRAG.phase === 'stage' && state === 'run'", timeout=L); pg.keyboard.up('ArrowUp'); pg.wait_for_function("() => !DRAG.needUp", timeout=L)
    pg.keyboard.down('ArrowUp'); pg.wait_for_function("() => DRAG.me.staged", timeout=L)
    if brake: pg.keyboard.down('KeyS')
    else: pg.keyboard.up('ArrowUp')
    pg.wait_for_function("() => DRAG.phase === 'armed'", timeout=L)
with sync_playwright() as p:
    b, pg = page(p); pg.click('#map_drag'); pg.wait_for_timeout(200)
    m = [pg.evaluate(S)['mode']]
    for _ in range(3): pg.keyboard.press('KeyN'); pg.wait_for_timeout(120); m.append(pg.evaluate(S)['mode'])
    out['modesByN'] = m; ok(m == ['race', 'practice', 'elim', 'race'], 'N does not cycle the modes'); pg.screenshot(path=pre + '_menu_race.png')
    pg.click('#dmode_practice'); pg.wait_for_timeout(100); ok(not pg.query_selector('#dbot_med') and not pg.query_selector('#ddist_quarter'), 'opponent rows in practice'); pg.screenshot(path=pre + '_menu_practice.png')
    pg.keyboard.press('Enter'); goes = []
    for k, (brake, cue, wait) in enumerate([(False, 'DRAG.greenOn', 200), (True, 'DRAG.lit >= 3', 230), (False, "DRAG.phase === 'armed'", 0)]):
        stage(pg, brake)
        if k == 1: pg.wait_for_timeout(400); pg.screenshot(path=pre + '_practice_rev.png')
        pg.wait_for_function('() => ' + cue, timeout=L); pg.wait_for_timeout(wait)
        if brake: pg.keyboard.up('KeyS')
        else: pg.keyboard.down('ArrowUp')
        pg.wait_for_function("n => DRAG.prac.n === n", arg=k + 1, timeout=L); pg.wait_for_timeout(150)
        goes.append(pg.evaluate("() => ({ rt: +DRAG.prac.last.rt.toFixed(3), red: DRAG.prac.last.red, kind: DRAG.prac.last.kind, x: +DRAG.me.x.toFixed(2) })")); pg.screenshot(path=pre + '_practice_go%d.png' % (k + 1))
    out['goes'] = goes; ok(goes[2]['red'] and not goes[0]['red'], 'red light flags'); ok(goes[1]['kind'] == 'clean', 'brake launch not clean')
    pg.wait_for_function("() => DRAG.phase === 'stage'", timeout=L); pg.wait_for_timeout(1500); held = pg.evaluate("() => [DRAG.needUp, DRAG.me.x]"); out['heldThrottle'] = held; ok(held == [True, -0.6], 'a held throttle staged the next go'); pg.keyboard.up('ArrowUp')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); out['practiceMenu'] = pg.evaluate("() => [...document.querySelectorAll('.muted')].map(e => e.innerText).find(t => /This session/.test(t))"); pg.screenshot(path=pre + '_menu_practice_after.png')
    pg.reload(); pg.wait_for_timeout(500); sv = pg.evaluate("() => ({ prac: store.dragPrac, mode: store.drag.mode, best: Object.keys(store.dragBest).length })"); out['saved'] = sv; ok(sv['prac']['n'] == 3 and sv['prac']['red'] == 1 and sv['mode'] == 'practice' and sv['best'] == 0, 'saved numbers')
    # eliminations
    pg.click('#map_drag'); pg.wait_for_timeout(100); pg.click('#dmode_elim'); pg.click('#dfinal_hard'); pg.click('#ddist_eighth'); pg.wait_for_timeout(100); pg.screenshot(path=pre + '_menu_elim.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(400); ok(pg.evaluate(S)['phase'] == 'ladder', 'Enter does not open the ladder'); pg.screenshot(path=pre + '_ladder1.png')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); a = pg.evaluate("() => DRAG.elim.lane"); pg.click('#dlane_left'); a2 = pg.evaluate("() => DRAG.elim.lane"); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350); out['lanes'] = [a, a2]; ok([a, a2] == ['right', 'left'], 'lane keys')
    rounds = []
    for r in range(3):
        pg.keyboard.press('Enter'); stage(pg, True)
        if r < 2: pg.evaluate("() => { DRAG.bot.pressT = DRAG.green + 2.5; }")
        if r == 0: pg.wait_for_timeout(300); pg.screenshot(path=pre + '_elim_right_lane.png')
        pg.wait_for_function("() => DRAG.lit >= 3", timeout=L); pg.wait_for_timeout(260); pg.keyboard.up('KeyS')
        pg.wait_for_function("() => state === 'finished'", timeout=120000); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(800); pg.screenshot(path=pre + '_elim_result%d.png' % (r + 1))
        rounds.append(pg.evaluate("() => ({ head: document.querySelector('.panel h2').innerText, sub: document.querySelector('.sub').innerText, y: DRAG.me.y, rt: DRAG.me.rt, round: DRAG.elim.round, over: DRAG.elim.over })"))
        pg.keyboard.press('Enter'); pg.wait_for_timeout(400); ok(pg.evaluate(S)['phase'] == 'ladder', 'no ladder after round %d' % (r + 1)); pg.screenshot(path=pre + '_ladder%d.png' % (r + 2))
        if rounds[-1]['over']: break
    out['rounds'] = rounds; ok(rounds[0]['y'] > 0, 'the right lane was not used'); ok(len(rounds) == 3, 'the ladder ended early')
    out['ladderHead'] = pg.evaluate("() => document.querySelector('.panel h2').innerText"); out['rec'] = pg.evaluate("() => store.dragElim")
    # new ladder with the mouse; leave before staging (it waits), then through the on-screen Menu button once the tree has armed (a loss)
    pg.click('#bStage'); pg.wait_for_timeout(350); pg.click('#bStage'); pg.wait_for_timeout(300); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); w = pg.evaluate("() => [DRAG.phase, DRAG.elim.over, DRAG.elim.round]"); ok(w == ['ladder', False, 0], 'leaving before the tree')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); ok(bool(pg.query_selector('#bNewL')), 'no New ladder button'); pg.screenshot(path=pre + '_menu_elim_waiting.png'); pg.click('#bStart'); pg.wait_for_timeout(350); pg.keyboard.press('Enter'); stage(pg, False)
    pg.click('#menuBtn'); pg.wait_for_timeout(250); out['left'] = pg.evaluate("() => [DRAG.phase, DRAG.elim.over, document.querySelector('.panel .sub').innerText]"); ok(out['left'][1] is True, 'leaving on the tree was free'); pg.screenshot(path=pre + '_ladder_left.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); ok(pg.evaluate("() => !DRAG.on && !!document.getElementById('map_roval')"), 'Esc does not lead back to the tracks'); b.close()
    # gamepad
    b, pg = page(p, True); pg.click('#map_drag'); pg.wait_for_timeout(300); tap(pg, 13); ok(pg.evaluate(S)['mode'] == 'practice', 'D-pad down'); tap(pg, 0); ok(pg.evaluate(S)['phase'] == 'stage', 'A does not start practice')
    btn(pg, 7, True); pg.wait_for_function("() => DRAG.me.staged", timeout=L); btn(pg, 6, True); pg.wait_for_function("() => DRAG.lit >= 3", timeout=L); pg.wait_for_timeout(240); btn(pg, 6, False); pg.wait_for_function("() => DRAG.prac.n === 1", timeout=L); btn(pg, 7, False)
    out['padGo'] = pg.evaluate("() => ({ rt: +DRAG.prac.last.rt.toFixed(3), kind: DRAG.prac.last.kind })"); tap(pg, 1); ok(pg.evaluate(S)['phase'] == 'menu', 'B does not leave practice')
    tap(pg, 13); ok(pg.evaluate(S)['mode'] == 'elim', 'D-pad down to eliminations'); tap(pg, 0); pg.wait_for_timeout(200); ok(pg.evaluate(S)['phase'] == 'ladder', 'A does not open the ladder'); tap(pg, 15); ok(pg.evaluate("() => DRAG.elim.lane") == 'right', 'D-pad right'); tap(pg, 14); ok(pg.evaluate("() => DRAG.elim.lane") == 'left', 'D-pad left')
    tap(pg, 0); ok(pg.evaluate(S)['phase'] == 'stage', 'A does not stage the round'); tap(pg, 1); ok(pg.evaluate(S)['phase'] == 'ladder', 'B from the run'); tap(pg, 1); ok(pg.evaluate(S)['phase'] == 'menu', 'B from the ladder'); b.close()
print(json.dumps(out, indent=1)); print('ERRORS', errs); print('FAILED ' + ' | '.join(bad) if bad else 'ALL CHECKS PASS')
