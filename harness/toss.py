# file: harness/toss.py | author: Sam Cao | Quick tosses to the running back behind the line (v1.40.1, Sam): a throw a little off is still caught on his feet and he keeps running; wild throws, longer throws and other receivers are as before.
from playwright.sync_api import sync_playwright
import os,re
H=os.path.dirname(os.path.abspath(__file__));SET=re.search(r'SET="""(.*?)"""',open(H+'/realism.py').read(),re.S).group(1)
# The back alone behind the line, running to the side; the ball aimed ox,oy yards from where he will be. who: the back (4) or another receiver
CH="""([ox,oy,o])=>{const r_={c:0,dive:0,down:0,v:0,n:150,jump:0};for(let i=0;i<r_.n;i++){GO('Curls','Cover 3',40);const q=L.qb,b=L.rec[o.who==null?4:o.who],e=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');q.p=Object.assign({},q.p,{skl:200});L.ag.forEach(a=>{if(a!==q&&a!==b&&!(o.eng&&a===e)){a.x=-5;a.y=a.side==='O'?1:FW-1;a.stun=99;a.eng=null;}});
 q.x=M.los-7;q.y=CY;b.x=M.los+(o.at==null?-5:o.at);b.y=CY+3;b.vx=0;b.vy=o.eng?0:6;b.eng=null;b.wp=[{x:b.x,y:CY+14}];b.wi=0;b.sc=0;if(o.eng){e.x=b.x+.8;e.y=b.y;e.eng=b;b.eng=e;e.et=0;}
 const w=o.eng?{x:b.x,y:b.y}:predict(b,.3);throwBall(w.x+ox,w.y+oy,false);const T=[L.ball.x,L.ball.y];let k=0,dv=0;while(L.st==='air'&&k++<200){const x=L.ball.x,y=L.ball.y;step(1/60,IN(0,0));if(b.dive>0)dv=1;}
 if(L.caught!==b)continue;r_.c++;if(dv)r_.dive++;r_.jump=Math.max(r_.jump,Math.hypot(b.x-L.ball.x,b.y-L.ball.y));if(b.stun>0)r_.down++;const x0=b.x,y0=b.y;for(let j=0;j<30&&L.st==='run';j++)step(1/60,IN(1,0,1));r_.v+=Math.hypot(b.x-x0,b.y-y0);}
 return{caught:r_.c/r_.n,dive:r_.dive/r_.n,down:r_.down/r_.n,ran:r_.v/Math.max(1,r_.c)};}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html'));g.evaluate(open(H+'/human.js').read());g.evaluate(SET)
    t=lambda x,y,**o:g.evaluate(CH,[x,y,o]);f=lambda r:{k:round(v,2) for k,v in r.items()}
    for n,x,y in [('right to him',0,0),('2 yards behind him',0,-2),('2 yards too far ahead',0,2),('2 yards toward the quarterback',-2,0),('2 yards upfield',2,0)]:
        r=t(x,y);ok('toss '+n+': caught on his feet and running',r['caught']>.85 and r['dive']==0 and r['down']==0 and r['ran']>1.5,f(r))
    r=t(0,-6);ok('a toss thrown nowhere near him is still incomplete',r['caught']<.1,f(r))
    r=t(0,0,eng=1);ok('a back who is blocking lets go and catches it',r['caught']>.7 and r['dive']==0,f(r))
    d=[t(0,y,at=8,who=0) for y in (4,4.5,5)];ok('receivers downfield still dive for a ball out of reach',max(x['dive'] for x in d)>.2,[f(x) for x in d])
    d=g.evaluate("""()=>{GO('Curls','Cover 3',40);const b=L.rb,q=L.qb;b.x=M.los-4;b.y=CY+6;q.x=M.los-7;q.y=CY;L.ag.forEach(a=>{if(a.side==='D'){a.x=M.los+30;}});b.vy=6;b.wp=[{x:b.x,y:CY+16}];b.wi=0;b.sc=0;L.rec.forEach(a=>{if(a!==b){a.x=M.los+20;a.wp=null;}});const w=predict(b,.35);return[0,-2,-7].map(e=>{const o=readThrow(w.x,w.y+e,false);return o.r?o.c||0:0;});}""");ok('the aiming label knows: a toss 2 yards off still reads as an easy catch',d[1]>d[0]-.08 and d[2]<d[0]-.2,[round(x,2) for x in d])
    print('errors',E);print('RESULT','PASS' if not bad and not E else 'FAIL')
