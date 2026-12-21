# 3D demo keyboard walkthrough (v1.0). usage: python3 tests/ui_d3.py demo_build.html [shot_prefix]
import sys, json, os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
PRE = sys.argv[2] if len(sys.argv) > 2 else 'ui_d3'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.goto('file://' + os.path.abspath(sys.argv[1])); pg.wait_for_timeout(700)
    st = lambda: pg.evaluate("() => ({state, paused, MAP, active: D3.active(), g3: getComputedStyle(document.getElementById('g3')).display, ov: !document.getElementById('ov').classList.contains('hidden'), menuBtn: getComputedStyle(menuBtn).display, S: D3.S, started, objIdx, speed: +car.speed.toFixed(1), tiles: GT.used})")
    pg.screenshot(path=PRE + '_1_title.png'); print('title', st())
    pg.keyboard.press('Enter'); pg.keyboard.down('w'); pg.wait_for_timeout(2500); print('driving', st()); pg.screenshot(path=PRE + '_2_drive.png')
    pg.keyboard.press('b'); pg.keyboard.press(']'); pg.keyboard.press(']'); pg.keyboard.press('='); pg.keyboard.press('x'); pg.wait_for_timeout(300); print('tuned', st())
    pg.keyboard.press('1'); pg.wait_for_timeout(400); pg.screenshot(path=PRE + '_3_mono.png'); pg.keyboard.press('1')
    pg.keyboard.up('w'); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); print('paused', st()); pg.screenshot(path=PRE + '_4_paused.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(400); print('resumed', st())
    pg.keyboard.press('3'); pg.wait_for_timeout(400); print('2d view', st()); pg.screenshot(path=PRE + '_5_2d.png')
    pg.keyboard.press('3'); pg.wait_for_timeout(300); print('3d again', st())
    pg.keyboard.press('r'); pg.wait_for_timeout(300); print('restart', st())
    # settings persist across a reload; then put the defaults back
    pg.reload(); pg.wait_for_timeout(600); print('after reload', pg.evaluate("() => D3.S"))
    fps = pg.evaluate("async () => { startGame(); let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; if (performance.now() - t0 > 2000) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); return +(n / 2).toFixed(1); }")
    print('frames per second here (software renderer, 2 CPU cores, not the workstation):', fps)
    print('ERRORS:', errs[:10]); b.close()
