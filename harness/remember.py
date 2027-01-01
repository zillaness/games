# The last settings picked are selected for the next new game, in every mode and after a reload. Saves keep their own.
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,'' if v else x);bad+=0 if v else 1
    def page(w=844,h=390):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True).new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');return g
    g=page();ev=g.evaluate
    def mode(m):g.reload();ev("()=>{A.menu()}");ev("m=>{A.mode(m);if(SET.pg==='slots'&&SET.sl)A.newslot(SET.sl)}",m)
    def tap(*v):
        for x in v:g.click(f'#modal [data-a=opt][data-v="{x}"]')
    gold=lambda:ev("[...document.querySelectorAll('#modal [data-a=opt].gold')].map(b=>b.dataset.v)")
    mode('quick');first=gold();mode('office');office=gold();mode('h2h');two=gold()
    ok('nothing stored until you pick something',ev("localStorage.getItem(SETS)")is None)
    mode('quick');tap('dfn:skip','ret:0','ko:0','diff:2','ql:180','hand:L','dirO:L','help:2')
    want={'dfn:skip','ret:0','ko:0','diff:2','ql:180','hand:L','dirO:L','help:2'}
    mode('quick');ok('quick game, after a reload',want<=set(gold()),gold())
    for m,q in(('dynasty','ql:120'),('run','ql:60')):
        mode(m);ok(m+': same way to play, its own quarter length',(want-{'ql:180'})|{q}<=set(gold()),gold())
    mode('office');s=set(gold());ok('front office: takes the difficulty, still skips its games','diff:2' in s and ev("SET.o.off==='skip'&&SET.o.dfn==='skip'&&!SET.o.kick&&SET.o.ret==null"),s)
    mode('h2h');s=set(gold());ok('two players: your feel, not your seat or your skips',{'help:2','hand:R','diff:1'}<=s and ev("SET.o.dfn==='skip'&&SET.o.ko==null"),s)
    tap('call:1');mode('h2h');ok('two players: remembers only calling plays',ev("SET.o.call===1&&SET.o.off==='coach'&&SET.o.dfn==='coach'&&SET.o.kick===0"));tap('call:0')
    mode('quick');ok('and that stays out of the other modes',want<=set(gold()),gold())
    tap('hand:R');mode('quick');ok('a new thumb clears the old directions',ev("SET.o.hand==='R'&&SET.o.dirO==null"))
    mode('dynasty');tap('rules:arcade','flags:1');mode('dynasty');ok('rules and flags, together',{'rules:arcade','flags:1','inj:0'}<=set(gold()),gold())
    ev("A.start(12)");ok('the new league gets them',ev("G.opt.dfn==='skip'&&G.opt.rules==='arcade'&&G.opt.diff===2"))
    ev("()=>{pauseUI()}");tap('snd:0','dfn:play');ev("A.close()")
    mode('quick');ok('picks made in a save count too',ev("SET.o.snd===0&&SET.o.dfn==='play'"));tap('dfn:coach')
    g.reload();ev("()=>{A.menu()}");ev("()=>{A.mode('dynasty');A.cont('dynasty')}");ok('the save keeps its own',ev("G.opt.dfn==='play'&&G.opt.snd===0&&G.opt.diff===2"))
    ev("()=>{A.autosub&&0;SUB.lm=0;G.tips=99;A.play();A.recv('1');L=null;K=null;M.phase='call';route();pauseUI()}");tap('dfn:skip');g.reload();ok('a game closed while paused keeps the change',ev("SCREEN==='match'&&G.opt.dfn==='skip'"))
    # player 2 has the ball: the sheet swaps the two difficulties
    g=page();ev=g.evaluate;ev("()=>{A.mode('h2h');A.start(3);A.opp(9,1);M.who=2;pauseUI()}");g.locator('#modal [data-v="diff:0"]').first.click()
    ev("M.who=1");lab=ev("JSON.parse(localStorage.getItem(SETS)).h2h");ok("player 2's half: the right player's difficulty",lab=={'diff2':0},lab)
    # first run after the update: learn from the save
    g=page();ev=g.evaluate;ev("()=>{A.mode('dynasty');SET.o.dfn='skip';SET.o.ql=60;A.start(4);save()}");ok('no picks yet',ev("localStorage.getItem(SETS)")is None)
    ev("()=>{A.menu();A.mode('dynasty');A.cont('dynasty');A.menu()}");mode('quick');ok('an older save teaches it how you play',ev("SET.o.dfn==='skip'&&SET.o.ql===90&&SET.o.diff===1"),ev("SET.o"))
    # damaged or blocked storage
    for v in('"x"','{bad','null'):
        ev("v=>localStorage.setItem(SETS,v)",v);mode('quick');ok('damaged settings are ignored: '+v,gold()==first,gold())
    ev("()=>{Storage.prototype.setItem=()=>{throw Error('full')}}");tap('dfn:skip');ev("()=>{A.menu();A.mode('quick')}");ok('no room to store: still remembered until you close it',ev("SET.o.dfn==='skip'"))
    # tablets start live two player, but not once you chose otherwise
    g=page(1180,820);ev=g.evaluate;mode('h2h');ok('tablet: live by default, not stored',ev("SET.o.call===2&&!localStorage.getItem(SETS)"));tap('call:0');mode('h2h');ok('tablet: your choice sticks',ev("SET.o.call===0"))
    g.screenshot(path='/tmp/rem.png')
    print(E or '','RESULT','FAIL' if bad or E else 'PASS')
