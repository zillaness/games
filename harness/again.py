# file: harness/again.py | author: Sam Cao | No spamming one move (v1.64, Sam): repeats of a move get weaker and dearer, mixing chains, a crowd weakens every move, and return touchdowns take an athlete.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('again.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.requestAnimationFrame=()=>0;0")
    g.evaluate("""window.ALONE=(x,y)=>{RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.p={...c.p,tr:-1};L.ag=[c,d];c.vx=7;c.sta=100;c.x=45;M.ltg=75;d.stun=0;d.eng=null;d.cd=9;d.x=c.x+x;d.y=c.y+y;d.vx=0;return[c,d];};window.FREE=c=>{c.spin=c.juke=c.hur=0;c.scd=c.jcd=c.hcd=0;c.nx=null;};0""")
    r=g.evaluate("()=>{const[c]=ALONE(20,9),o=[];const go=(f,k)=>{FREE(c);const s=c.sta=100;f();o.push([k,c.rp,Math.round(s-c.sta)]);};const S=()=>spin(c,1),J=()=>juke(c,1),H=()=>hurdle(c,1,0);go(S,'s');go(S,'s');go(S,'s');go(J,'j');go(S,'s');go(H,'h');go(H,'h');go(J,'j');go(J,'j');L.t+=AGAIN.win+.1;go(J,'j');return o;}")
    ok('each repeat counts up and costs more, another move or a rest clears it',[x[1] for x in r]==[0,1,2,0,0,0,1,0,1,0] and r[0][2]<r[1][2]<r[2][2] and r[4][2]==r[0][2] and r[5][2]<r[6][2],r)
    r=g.evaluate("()=>{const go=(ks)=>{const[c,d]=ALONE(1,.5);ks.forEach(k=>{FREE(c);k==='s'?spin(c,1):juke(c,1);});c.sta=50;c.cb=0;c.cbt=null;d.bt=null;beat(c,d);return[c.sta-50,(ks[ks.length-1]==='s'?c.scd:c.jcd)<=COMBO.same+.01];};const l=()=>{const[c,d]=ALONE(1,.5);spin(c,1);beat(c,d);FREE(c);juke(c,1);c.sta=50;beat(c,{...d,bt:null});return c.sta-50;};return[go(['s']),go(['s','s']),go(['j','s']),l(),SPIN.cost]}")
    ok('a spin that beats a man no longer pays for itself, a repeat gives nothing back, a mixed combo gives more',0<r[0][0]<r[4] and r[1][0]==0 and r[2][0]>0 and r[3]>r[0][0],r)
    r=g.evaluate("()=>{const[c,d]=ALONE(1,-.3);const f=()=>[cutMove(c,1)];d.vx=-7;c.scd=c.jcd=0;const a=cutMove(c,1);c.mk='spin';c.mt=L.t;c.rp=0;const b=cutMove(c,1);c.jcd=1;return[a,b,cutMove(c,1)]}")
    ok('after a spin the swipe picks the juke, unless only the spin is ready',r==['spin','juke','spin'],r)
    HIT="([kind,rp,n])=>{let t=0;const N=2500;for(let i=0;i<N;i++){const[c,d]=ALONE(kind==='j'?.6:.8,kind==='j'?-.2:-.5);d.cd=0;for(let j=1;j<n;j++){const e={...d,p:d.p,cd:9,x:c.x-1.6,y:c.y+j*.5};L.ag.push(e);}kind==='s'?spin(c,1):kind==='j'?juke(c,1):hurdle(c,1,0);c.rp=rp;if(kind==='h'){c.hur=.2;d.dive=.3;d.dx=-1;d.dy=0;}step(1/60,{jx:1,jy:0,dash:false});if(L.st==='dead')t++;}return t/N;}"
    for k,nm in (('s','spin'),('j','juke'),('h','hurdle')):
        a=[g.evaluate(HIT,[k,q,n]) for q,n in ((0,1),(1,1),(2,1),(0,3))];ok(nm+': tackled more on each repeat, and with three men around',a[0]<a[1]<a[2] and a[3]>a[0]+.02,a)
    r=g.evaluate("()=>{const f=(s,k)=>wall({p:{spd:s,skl:k}});return[f(90,90),f(82,82),f(66,66),f(40,40)]}");ok('returns: a star is harder to bring down than a bench player',r[0]<1==r[1]<r[2]<=r[3],r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
