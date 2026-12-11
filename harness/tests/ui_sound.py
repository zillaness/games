# v1.21 sound (real keys and clicks, headless): the Web Audio graph is built on the first gesture, no page errors or console
# warnings, voices follow the car (engine gain and pitch rise on throttle), and the event log shows the start-light beeps,
# the go tone, a hit and UI ticks. usage: python3 ui_sound.py build.html
import sys, os, json
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu', '--autoplay-policy=no-user-gesture-required']); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(600)
    out = {'before': pg.evaluate("() => ({ ctx: !!Sound.ctx, row: !!document.getElementById('snd_med') })")}
    pg.evaluate("() => { Sound.log = []; }")
    pg.click('#map_roval'); pg.click('#mode_race'); pg.click('#qual_off'); pg.click('#bStart'); pg.wait_for_timeout(400)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(1500)
    idle = pg.evaluate("() => ({ ctx: !!Sound.ctx, state: Sound.ctx && Sound.ctx.state, g: Sound.eng[0].g.gain.value, f: Sound.eng[0].o1.frequency.value })")
    pg.wait_for_timeout(3800); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(3500)
    run = pg.evaluate("() => ({ g: +Sound.eng[0].g.gain.value.toFixed(3), f: Math.round(Sound.eng[0].o1.frequency.value), gear: Sound.eng[0].gear, cpuG: +Sound.eng[1].g.gain.value.toFixed(3), master: +Sound.master.gain.value.toFixed(2), speed: Math.round(car.speed) })")
    pg.evaluate("() => { onImpact(6); }"); pg.keyboard.press('KeyQ'); pg.wait_for_timeout(300)
    off = pg.evaluate("() => ({ on: Sound.on, master: +Sound.master.gain.value.toFixed(2), store: store.sound })"); pg.keyboard.press('KeyQ')
    pg.keyboard.up('ArrowUp'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.click('#snd_high'); pg.wait_for_timeout(100)
    out.update({'idle': idle, 'run': run, 'off': off, 'high': pg.evaluate("() => ({ vol: Sound.vol, store: store.sound })"), 'log': pg.evaluate("() => { const m = {}; for (const e of Sound.log) m[e] = (m[e] || 0) + 1; return m; }")})
    print(json.dumps(out, indent=1)); print('ERRORS', errs); b.close()
