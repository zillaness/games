# What motion is worth, play by play: yards without it, snapped while he moves, and snapped after. usage: python3 harness/motion_balance.py [plays per case]
import sys
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
SEED="let z=7;Math.random=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.reseed=()=>z=7;" # the same two teams every time
RUN="""([N,name])=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:90,kick:0});reseed();newLeague(12,'dynasty');kick0(3,2,()=>{});unmodal();M.wx={t:'clear',x:0,y:0,w:0};FAST=true;const op=PLAYS.find(p=>p.n===name),out=[];
 for(const [mo,w] of [[0,0],[1,1.1],[1,4]]){PRE.odds=mo;let y=0,s2=0;for(let i=0;i<N;i++){M.pos=0;M.los=35;firstTen();M.clk=99;M.hot={};M.pat=0;M.run=0;M.phase='call';if(i%40===0)[me(),G.teams[3]].forEach(t=>t.ros.forEach(p=>{p.en=100;p.inj=0;}));
  UI.flip=R()<.5;lineUp(op,cpuDef0());for(let j=0;j<w*60;j++)preStep(1/60);L.me=null;doSnap();let k=0;while(L.st!=='dead'&&k++<1500){qbAI(1/60);step(1/60,null);}const r=L.res,g=Math.min(40,r.t==='inc'||r.t==='int'?0:r.x-35);y+=g;s2+=g*g;UI.after=null;}out.push([y/N,Math.sqrt(s2/N-(y/N)**2)/Math.sqrt(N)]);}return out;}"""
def go(a):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script(SEED);g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(RUN,list(a));b.close();return a[1],r,E
if __name__=='__main__':
    N=int(sys.argv[1]) if len(sys.argv)>1 else 700
    with sync_playwright() as p:b=p.chromium.launch();g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');names=g.evaluate("Object.keys(MOT).filter(n=>PLAYS.some(p=>p.n===n))");b.close()
    T=[0,0,0]
    with Pool(4) as pool:
        for n,r,E in pool.imap(go,[(N,n) for n in names]):print(n.ljust(20),'  '.join(f'{y:5.2f} (+-{e:.2f})' for y,e in r),E or '',flush=True);T=[a+b[0]/len(names) for a,b in zip(T,r)]
    print('average'.ljust(20),'  '.join(f'{t:5.2f}         ' for t in T))
