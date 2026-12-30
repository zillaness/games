# Fake kicks: the holder or punter keeps the ball, and what happens to the down, the score and the kick when he does. Also a ball off a referee. | author: Sam Cao
import textwrap
from playwright.sync_api import sync_playwright
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kicks.py')).read();setup=s[s.index('    g.evaluate("""()=>{setup0'):s.index("    # one gesture")]
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');exec(textwrap.dedent(setup));ev=g.evaluate
    ev("""()=>{window.st8=()=>({st:L&&L.st,ph:M.phase,k:!!K,qb:L&&L.qb.p.pos,me:!!L&&L.me===L.qb,n:L?L.ag.length:0,los:M.los,down:M.down,pos:M.pos,sc:M.sc.slice()});
      window.fk=(k,l,w)=>{go(k,l);M.ltg=Math.min(100,l+5);snapKick();adv(w);fakeKick();};
      window.end=(t,x)=>{L.car=L.qb;finish({t,x});let n=0;while(!(UI.wait<=0||L===null)&&n++<900)tick(1/60);adv(3);return st8()};}""")
    ev("go('fg',70)");ok('no fake before the snap',not ev("canFake()"));ev("snapKick();adv(1)")
    ok('the button shows after the snap',ev("$('pre').textContent")=='Keep it' and not ev("$('pre').classList.contains('hide')"));g.click('#pre button');r=ev("st8()")
    ok('the holder has it and you steer him',r['st']=='qb' and r['ph']=='live' and not r['k'] and r['qb']=='QB' and r['me'] and r['n']==22,r);ok('the button is gone',ev("!$('pre').dataset.fake"))
    ev("go('fg',70);snapKick();adv(1)");g.keyboard.press('f');ok('F does the same',ev("!K&&!!L&&L.play.fake")==1)
    ev("go('fg',70);snapKick();fakeKick();adv(1)");ok('asked for early, he keeps it once the ball arrives',ev("!K&&!!L"))
    ev("go('fg',70);snapKick();adv(1);strike()");ok('too late once the kick is on its way',not ev("canFake()"));ev("adv(.3)");ok('and the button hides',ev("!$('pre').dataset.fake"))
    ev("fk('fg',70,1)");r=ev("end('tackle',77)");ok('past the marker is a first down',r['pos']==0 and r['down']==1 and abs(r['los']-77)<.1,r)
    ev("fk('fg',70,1)");r=ev("end('tackle',72)");ok('short of it is their ball',r['pos']==1 and abs(r['los']-28)<.1,r)
    ev("fk('punt',40,1)");ok('the kicker keeps a punt',ev("L.qb.p.pos")=='K');r=ev("end('td',100)");ok('and can score',r['sc'][0]==6,r)
    ev("fk('xp',98,1)");r=ev("end('td',100)");ok('a fake extra point is worth two',r['sc'][0]==2 and r['pos']==1 or r['sc'][0]==2,r)
    ev("fk('xp',98,1)");r=ev("end('tackle',99)");ok('or nothing',r['sc']==[0,0],r)
    r=ev("""()=>{const o={};M.auto=false;for(const [k,l,w] of[['fg',70,1],['fg',70,3.2],['punt',40,1.2]]){let ok=0,y=0,m=0;for(let i=0;i<120;i++){go(k,l);M.ltg=l+5;snapKick();for(let j=0;j<w*60&&K;j++)kickTick(1/60);if(!K||!canFake())continue;fakeKick();M.auto=true;let n=0;while(L&&L.st!=='dead'&&n++<1500){qbAI(1/60);step(1/60);}M.auto=false;const r=L.res;m++;if(!r)return 'never ended';const x=r.t==='inc'?l:r.x;if(r.t==='td'||!['int','fum'].includes(r.t)&&x>=l+5)ok++;y+=x-l;}o[k+' '+w]=[m,Math.round(ok*100/m),+(y/m).toFixed(1)];}return o}""")
    print('    4th and 5, plays, first downs %, yards:',r);ok('a fake is a fair gamble, and a late one is a bad idea',25<r['fg 1'][1]<62 and r['fg 3.2'][1]<r['fg 1'][1]-10,r)
    r=ev("""()=>{const dk=drawKick;drawKick=()=>{};G.ach=G.ach||{};let best=null;for(let d=52;d<66&&!best;d++)for(let a=30;a<46&&!best;a++){go('fg',117-d,1);snapKick();adv(2);K.ang=a;K.az=Math.atan(5.3/(d+.8));strike();adv(.16);if(!K||!K.v)continue;K.hook=0;let n=0;while(K&&!K.bonk&&n++<400)tick(1/60);if(K&&K.bonk){const w=K.why;n=0;while(K&&n++<600)tick(1/60);best=[w,M.sc[0],!K];}K=null;}drawKick=dk;return best}""");ok('a low miss can hit the referee',bool(r) and 'referee' in r[0] and r[1]==0 and r[2],r)
    ok('no errors',not E,E[:3]);print('RESULT','PASS' if not bad else 'FAILED')
