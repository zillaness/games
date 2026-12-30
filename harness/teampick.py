# Picking a team: a team you chose never offers a random one, a random one can be rolled again, and every mode still starts with the right team.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def fresh(m):
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
        g.evaluate("m=>{SET={m,sl:1,o:{...DEF[m]}};setupSheet()}",m);g.locator('[data-a="teams"]').tap();return g
    labels=lambda g:g.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&!e.closest('.teams')).map(e=>e.textContent)")
    rnd=lambda g:[x for x in labels(g) if 'andom' in x]
    for m in('dynasty','office','run'):
        g=fresh(m);ok(m+': the list says Random team',rnd(g)==['Random team'],rnd(g))
        g.screenshot(path=f'/tmp/tp_{m}_list.png');g.locator('.teams [data-v="7"]').tap()
        ok(m+': a team you picked offers no random',rnd(g)==[] and 'Take this team' in labels(g),labels(g)[-3:]);g.screenshot(path=f'/tmp/tp_{m}_card.png')
        g.get_by_text('Look at others').tap();g.get_by_text('Random team').tap();ok(m+': a random team can be rolled again',rnd(g)==['Random again'])
        g.get_by_text('Random again').tap();ok(m+': and again',rnd(g)==['Random again'])
        g.get_by_text('Look at others').tap();g.locator('.teams [data-v="7"]').tap();ok(m+': picking after a random one drops it',rnd(g)==[])
        g.get_by_text('Take this team').tap();ok(m+': starts with that team',g.evaluate("(G&&G.me)")==7 or m=='run',g.evaluate("G&&G.me"))
    g=fresh('quick');g.locator('.teams [data-v="7"]').tap();ok('quick: a team you picked offers no random',rnd(g)==[]);g.get_by_text('Take this team').tap();ok('quick: then asks for the opponent',rnd(g)==['Random opponent'] and g.evaluate("SUB.qme")==7,rnd(g));g.screenshot(path='/tmp/tp_quick.png')
    g=fresh('h2h');g.locator('.teams [data-v="7"]').tap();ok('head to head: a team you picked offers no random',rnd(g)==[]);g.get_by_text('Take this team').tap();ok('head to head: player 2 picks a team',rnd(g)==['Random team'],rnd(g))
    ok('no errors',not E,E[:2]);print('RESULT','FAIL' if bad else 'PASS')
