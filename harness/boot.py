from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});g.on('console',lambda m:print(m.type,m.text));g.on('pageerror',lambda e:print('PE',e,e.stack));g.goto('file:///tmp/sunday_dynasty_test.html');g.wait_for_timeout(500)
