# Is the audible worth abusing? Yards per play on Veteran, played by the computer's passer and runners, for different habits at the line.
# usage: python3 harness/presnap_balance.py [plays per habit]
import sys
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
SEED="let z=7;Math.random=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.reseed=()=>z=7;" # the same two teams every time
RUN="""([N,h])=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:1,inj:0,ql:90,kick:0});reseed();newLeague(12,'dynasty');kick0(3,2,()=>{});unmodal();M.wx={t:'clear',x:0,y:0,w:0};FAST=true;
 let y=0,suc=0,to=0,fl=0,dead=0,n=0,sy=0;PRE.fs=0;PRE.jump=0;PRE.odds=h.mo||0;const steady=h.aud?(h.often?6.7:1):0;
 for(let i=0;i<N;i++){M.pos=0;M.los=35;firstTen();M.clk=99;M.hot={};M.pat=0;M.run=0;M.phase='call';UI.prev=null;if(i%40===0)[me(),G.teams[3]].forEach(t=>t.ros.forEach(p=>{p.en=100;p.inj=0;}));
  UI.flip=R()<.5;const op=cpuOff0(),dp=cpuDef0();if(h.aud){let o0=cpuOff0();lineUp(o0,dp);M.aud=steady-1;for(let k=0;k<h.aud;k++){A.audible();UI.flip=R()<.5;let o1=k===h.aud-1?op:cpuOff0();A.playc(PLAYS.indexOf(o1));let q=0;if(k<h.aud-1)for(let j=0;j<20;j++)preStep(1/60);}
   if(!h.early){let q=0;while(!offSet()&&q++<600)preStep(1/60);if(h.wait)for(let j=0;j<h.wait*60;j++)preStep(1/60);}else for(let j=0;j<h.early*60;j++)preStep(1/60);}
  else{lineUp(op,dp);for(let j=0;j<(h.wait||0)*60;j++)preStep(1/60);}
  L.me=null;doSnap();if(!L){dead++;continue;}let k=0;while(L.st!=='dead'&&k++<1500){qbAI(1/60);step(1/60,null);}const r=L.res,g=r.t==='inc'||r.t==='int'?0:Math.min(100,r.x)-35;n++;const G_=Math.min(g,40);if(L.fp){fl++;y+=cpuFlag(L.fp)?-5:G_;}else y+=G_;sy+=G_*G_;if(g>=4)suc++;if(r.t==='int'||r.t==='fum')to++;UI.after=null;}
 return{y:y/n,s:suc/n*100,to:to/n*100,flags:fl/n*100,n,sd:Math.sqrt(sy/n)};}"""
H=[('No audible',{}),('Motion, snapped while he moves',{'mo':1,'wait':1.3}),('Motion, snapped after',{'mo':1,'wait':4}),('Audible now and then, snap when set',{'aud':1}),('Audible every down, snap when set',{'aud':1,'often':1}),('Audible, then wait 2 s',{'aud':1,'wait':2}),('Three audibles, snap when set',{'aud':3,'often':1}),('Audible, snap before set',{'aud':1,'early':.5})]
def go(a):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script(SEED);g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(RUN,[a[0],a[1][1]]);b.close();return a[1][0],r,E
if __name__=='__main__':
    N=int(sys.argv[1]) if len(sys.argv)>1 else 2500
    with Pool(3) as pool:
        for n,r,E in pool.imap(go,[(N,h) for h in H]):print(n.ljust(38),f"{r['y']:.2f} yd (+-{r['sd']/r['n']**.5:.2f})  {r['s']:.0f}% gain 4+  {r['to']:.1f}% TO  {r['flags']:.0f}% flagged",E or '',flush=True)
