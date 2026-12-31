# v1.62.1 checks: what is called a sack, on the screen and in the stats. usage: python3 harness/sacks.py [built html] [plays in the sweep]
import sys
from playwright.sync_api import sync_playwright
F=sys.argv[1] if len(sys.argv)>1 else '/tmp/superb_owl_test.html';N=int(sys.argv[2]) if len(sys.argv)>2 else 1500
LIB=r"""()=>{requestAnimationFrame=()=>0;drawMatch=()=>{};cardArt=()=>{};hud=()=>{};setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');FAST=true;
 window.GO=(n,pos)=>{UI.after=null;UI.wait=0;M.auto=true;M.pat=0;M.q=1;M.clk=90;M.ban=null;L=null;K=null;M.phase='call';M.pos=pos||0;M.los=40;firstTen();setup(PLAYS.find(p=>p.n===n),cpuDef(),0);snap();};
 window.tick=(f,max)=>{let k=0;while(L.st!=='dead'&&k++<(max||900)&&!(f&&f()))step(1/60,null);};
 window.st=()=>JSON.stringify(L.ag.map(a=>[a.p.gm&&a.p.gm.sk||0,a.p.gm&&a.p.gm.car||0,a.p.gm&&a.p.gm.ry||0]));
 // put a tackler on the ball carrier until he goes down; fumbles are thrown out
 window.HIT=(n,when,prep)=>{for(let i=0;i<60;i++){GO(n);tick(when);if(L.st==='dead')continue;if(prep)prep();const c=L.car,sk0=L.ag.reduce((s,a)=>s+(a.p.gm&&a.p.gm.sk||0),0),car0=c.p.gm&&c.p.gm.car||0;const x0=c.x;
   tick(()=>{if(L.car!==c)return true;c.stun=.5;c.x=x0;c.vx=c.vy=0;const d=L.ag.find(a=>a.side==='D');d.stun=0;d.cd=0;d.eng=null;d.x=c.x+.5;d.y=c.y;},120);
   if(L.st!=='dead'||L.res.t==='fum'||L.car!==c)continue;return{t:L.res.t,ban:M.ban,sk:L.ag.reduce((s,a)=>s+(a.p.gm&&a.p.gm.sk||0),0)-sk0,car:(c.p.gm&&c.p.gm.car||0)-car0,role:c.role,stop:M.stop};}return null;};
 window.OOB=(n,when,prep)=>{for(let i=0;i<60;i++){GO(n);tick(when);if(L.st==='dead')continue;if(prep)prep();const c=L.car,car0=c.p.gm&&c.p.gm.car||0,p0=M.stats[0],r0=M.stats[1];c.y=.05;c.vy=-1;step(1/60,null);if(L.st!=='dead')continue;return{t:L.res.t,ban:M.ban,stop:M.stop,car:(c.p.gm&&c.p.gm.car||0)-car0,pass:M.stats[0]-p0,rush:M.stats[1]-r0};}return null;};1}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];bad=0;g.on('pageerror',lambda e:E.append(str(e)));g.goto('file://'+F);g.evaluate(LIB)
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    tfl=lambda r:bool(r) and r['t']=='tackle' and not r['sk'] and r['car']==1 and r['ban'][0].startswith('-') and 'tackled for a loss' in r['ban'][1]
    r=g.evaluate("OOB('Dagger',()=>L.t>1)");ok('quarterback runs out of bounds behind the line: out of bounds, clock stops, counts as a run',bool(r) and r['t']=='oob' and 'out of bounds' in r['ban'][1] and r['stop'] and r['car']==1 and r['pass']==0 and r['rush']<0,r)
    r=g.evaluate("HIT('Dagger',()=>L.t>1)");ok('quarterback tackled in the pocket: still a sack, no carry',bool(r) and r['t']=='sack' and r['sk']==1 and r['car']==0 and r['ban'][0]=='Sack',r)
    r=g.evaluate("HIT('RPO Slant',()=>L.t>.3,()=>{})");ok('hit while the option handoff is held out: tackle for a loss',tfl(r),r)
    r=g.evaluate("HIT('Slants',()=>L.t>.5,()=>{L.tk={a:L.rb,t:L.t}})");ok('hit while the back is on his way to take it: tackle for a loss',tfl(r),r)
    for n in ('Power','Inside Zone','RPO Slant'):
        r=g.evaluate("n=>HIT(n,()=>L.st==='run'&&L.car===L.rb&&L.car.x<M.los-1)",n);ok(n+': running back behind the line: tackle for a loss',tfl(r) and r['role']=='R',r)
    r=g.evaluate("HIT('Power',()=>L.t>.36,()=>{rideKeep(1)})");ok('quarterback keeps a run: tackle for a loss',tfl(r),r)
    r=g.evaluate("HIT('Dagger',()=>L.t>1,()=>{L.st='run';L.scr=1;L.qb.x=M.los-3})");ok('scrambled past the line and came back: tackle for a loss',tfl(r),r)
    r=g.evaluate("""N=>{const o={n:0,sack:0,oob:0,bad:[]};for(let i=0;i<N;i++){const p=PLAYS[i%PLAYS.length];GO(p.n,i%2);let was='',k=0;while(L.st!=='dead'&&k++<1500){was=[L.st,!!L.play.run,L.rp||0].join();if(L.st==='qb'&&!L.play.run)qbAI(1/60);step(1/60,null);}if(L.st!=='dead')continue;o.n++;const r=L.res;if(r.t==='oob')o.oob++;if(r.t==='sack'){o.sack++;if(L.car!==L.qb||L.play.run||!r.by||L.scr)o.bad.push([p.n,was,L.car.role]);}else if(/Sack/.test(M.ban.join()))o.bad.push([p.n,'banner']);}return o}""",N)
    ok('every play in the book, both sides: only a passer is ever sacked',r['n']>N*.95 and r['sack']>0 and not r['bad'],r)
    ok('no errors',not E,E[:2]);b.close()
print('RESULT','PASS' if not bad else 'FAIL')
