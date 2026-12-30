# file: harness/combo.py | author: Sam Cao | Combos (v1.59, Sam): a move that makes a tackler miss readies the next one, early swipes are remembered, close calls slow time for a blink, and doing nothing gets you tackled a bit more. Only for the man you control.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('combo.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.raf0=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;0")
    g.evaluate("""window.ALONE=(x,y)=>{RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.p={...c.p,tr:-1};L.ag=[c,d];c.vx=7;c.sta=60;c.x=45;M.ltg=75;d.stun=0;d.eng=null;d.cd=9;d.x=c.x+x;d.y=c.y+y;d.vx=0;return[c,d];};window.GO=n=>{for(let i=0;i<n&&L.st==='run';i++)step(1/60,{jx:1,jy:0,dash:false});};0""")
    r=g.evaluate("()=>{const[c,d]=ALONE(1,.5);juke(c,-1);const w=c.scd;c.scd=.9;c.hcd=.9;beat(c,d);const a=[c.scd,c.hcd,c.jcd<=COMBO.same,c.sta>60,c.cb];beat(c,d);a.push(c.cb);const e={...d,bt:null};beat(c,e);a.push(c.cb,L.cbm,L.cls>0);return a;}")
    ok('a miss readies the other moves, shortens the same one, gives stamina back; one man counts once; the next is x2',r==[0,0,True,True,1,1,2,2,True],r)
    r=g.evaluate("()=>{const[c,d]=ALONE(20,9);L.ag=[c];const o=[];juke(c,-1);c.scd=.2;cutBy(c,1);GO(1);o.push(!!c.nx);let k=0;while(!(c.spin>0)&&k++<40)GO(1);o.push(k<16);ALONE(20,9);const e=L.rb;L.ag=[e];juke(e,-1);e.scd=5;e.jcd=5;cutBy(e,1);e.jcd=5;let m=0;for(let i=0;i<60;i++){GO(1);if(i>14&&(e.juke>0||e.spin>0))m=1;}o.push(m,e.nx);return o;}")
    ok('an early swipe is remembered and goes off when it can, and forgotten if it takes too long',r==[True,True,0,None],r)
    r=g.evaluate("()=>{const[c,d]=ALONE(1.6,.3);d.vx=-6;d.go=1e9;let k=0;juke(c,-1);while(!c.cb&&k++<60&&L.st==='run')GO(1);const n=c.cb;const[a,z]=ALONE(9,6);z.go=1e9;juke(a,-1);GO(50);return[n,a.cb||0]}")
    ok('missing by a hair counts, a man far away does not',r==[1,0],r)
    r=g.evaluate("()=>{const[c,d]=ALONE(1,.5);M.auto=true;juke(c,-1);c.scd=.9;beat(c,d);const a=[c.scd,c.cb||0,idle(c)];M.auto=false;const o=[idle(L.rb)];L.rb.mt=null;o.push(idle(L.rb));L.rb.x=M.los+1;o.push(idle(L.rb));return[a,o]}")
    ok('not for the computer; no move for a while counts as doing nothing, but not near the line',r==[[.9,0,False],[False,True,False]],r)
    HIT="""k=>{let t=0;const n=3000,A=[COMBO.idle,COMBO.arm];if(k==='old'){COMBO.idle=0;COMBO.arm=1;}for(let i=0;i<n;i++){const[c,d]=ALONE(.6,.2);d.cd=0;if(k==='move'){juke(c,-1);}GO(1);if(L.st==='dead')t++;}COMBO.idle=A[0];COMBO.arm=A[1];return t/n;}"""
    o,z,m=[g.evaluate(HIT,k) for k in ('old','idle','move')];ok('doing nothing: tackled a bit more, a juke far less',o+.03<z<o+.25 and m<o*.4,[o,z,m])
    r=g.evaluate("""()=>{const run=slo=>{G.opt.slo=slo;ALONE(30,9);L.cls=.3;L.ag=[L.rb];const t=L.t;for(let i=0;i<12;i++)tick(1/60);return L.t-t;};const a=run(0),b=run(1),c=run(3);G.opt.slo=1;return[a,b,c]}""");ok('a close call slows time for a moment, by the slow motion setting, and not when that is off',r[0]>r[1]>r[2]>0,r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
