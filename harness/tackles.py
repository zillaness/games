# file: harness/tackles.py | author: Sam Cao | Defenders against a sprinting runner (v1.38.2, Sam): men just behind or beside him dive, the dive gains on him, most but not all land, and jukes, spins and not sprinting still matter.
from playwright.sync_api import sync_playwright
import os,importlib.util,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'realism.py')).read();SET=re.search(r'SET="""(.*?)"""',src,re.S).group(1)
# One defender at (ox,oy) from a runner in the open field, both already at full speed. opt: jog (no sprint), move (juke or spin on contact), spd (runner's speed rating)
CH="""([ox,oy,opt])=>{let o={tk:0,dv:0,land:0,brk:0,n:220};for(let i=0;i<o.n;i++){GO('Dagger','Cover 3',30);const r=L.rec[0],d=L.ag.find(a=>a.side==='D'&&spotOn(a)==='CB');r.p=Object.assign({},r.p,{spd:opt.spd||75,tr:-1});L.ag.forEach(a=>{if(a.eng){a.eng.eng=null;a.eng=null;}});L.ag.forEach(a=>{if(a!==r&&a!==d){a.x=-5;a.y=a.side==='O'?1:FW-1;a.stun=99;}});
 r.x=45;r.y=FW/2;r.wp=null;r.sta=100;L.st='run';L.car=L.me=r;L.caught=r;L.hand=2;L.cx=45;const v=topV(r)*(opt.jog?1:1.2);r.vx=v;r.vy=0;d.x=45+ox;d.y=FW/2+oy;d.vx=ox>1?-3:topV(d)*1.1;d.vy=0;d.cd=0;d.stun=0;let k=0,dived=0,moved=0;
 while(L.st!=='dead'&&k++<(opt.t||90)){if(opt.move&&!moved&&dist(d,r)<1.7&&(d.dive>0||ox>1)){moved=1;(opt.move==='spin'?spin:juke)(r,d.y>r.y?-1:1);}step(1/60,IN(1,0,!opt.jog));if(d.dive>0)dived=1;if(d.cd>.5)o.brk++;if(d.stun>0&&L.st!=='dead'&&!(d.dive>0))break;}
 if(dived)o.dv++;if(L.st==='dead'&&L.res.t==='tackle'){o.tk++;if(dived)o.land++;}}return{tk:o.tk/o.n,dv:o.dv/o.n,land:o.land/Math.max(1,o.dv)};}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    H=os.path.dirname(os.path.abspath(__file__))
    g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html'));g.evaluate(open(H+'/human.js').read());g.evaluate(SET)
    t=lambda x,y,**o:g.evaluate(CH,[x,y,o]);f=lambda r:{k:round(v,2) for k,v in r.items()}
    a=t(-1.6,.5);ok('a man a step behind a sprinter dives',a['dv']>.85,f(a));ok('most of those dives bring him down, not all',.5<a['land']<.92)
    s=t(-1.6,.5,spd=95);ok('a star is harder to catch from behind, but they still try',s['dv']>.5 and s['tk']<a['tk']+.06,f(s))
    w=t(-.2,1.9);ok('a man running beside him dives too',w['dv']+w['tk']>.7,f(w))
    z=t(-3.6,0,t=30);ok('nobody dives from well out of reach',z['dv']<.12,f(z))
    j=t(-1.6,.5,move='juke');ok('a juke at the right moment still beats the dive',j['tk']<a['tk']-.15,f(j))
    print('errors',E);print('RESULT','PASS' if not bad and not E else 'FAIL')
