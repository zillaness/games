# What a throw's accuracy is worth: lead a moving receiver perfectly, or miss ahead/behind by some yards. Average receivers, real defense and an open field.
import sys
from playwright.sync_api import sync_playwright
J=r"""([N,miss,open_,att])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};hud=()=>{};setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');G.tips=99;avgTeams(12,3);if(att)G.teams[12].ros.forEach(p=>{if(['WR','TE'].includes(p.pos))Object.assign(p,att);});kick0(3,1,()=>{});A.recv('1');UI.after=null;
 const h={},T={n:0,c:0,y:0,yac:0,arm:0};const P=[['Dagger','X'],['Mesh','X'],['Slants','X'],['Slants','Z'],['PA Deep Cross','X'],['Four Verts','X']];
 for(let i=0;i<N;i++){hideCtl();M.phase='call';M.pos=0;M.los=30;firstTen();M.clk=100;M.hot={};M.pat=0;M.wx={t:'clear',x:0,y:0,w:0};if(i%30===0)G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));const [pn,ro]=P[i%P.length];lineUp(PLAYS.find(p=>p.n===pn),DPLAYS.find(p=>p.n==='Cover 3'));snap();M.phase='live';const q=L.qb,r=L.rec.find(a=>a.role===ro);if(open_)L.ag.forEach(a=>{if(a.side==='D'){a.x=95;a.stun=2.2+R();}});
  let k=0;while(L.st!=='dead'&&k++<2500){if(L.st==='qb'&&L.t>1.15+R()*.4&&Math.hypot(r.vx,r.vy)>4){let w,t=.6;for(let j=0;j<4;j++){w=predict(r,t);t=Math.max(.25,Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,10));}const v=Math.hypot(r.vx,r.vy);const keep=gs;gs=()=>0;throwBall(w.x+r.vx/v*miss,w.y+r.vy/v*miss,false);L.tgt=r;gs=keep;}step(1/60,{jx:0,jy:0,dash:false});}
  T.n++;if(L.caught){T.c++;const g=L.res.x-L.cx;T.yac+=g;h[L.how]=(h[L.how]||0)+1;}T.y+=['inc','int'].includes(L.res.t)?0:L.res.x-30;L=null;UI.after=null;}
 return 'complete '+Math.round(T.c/T.n*100)+'%  after catch '+(T.yac/T.c).toFixed(1)+'  per throw '+(T.y/T.n).toFixed(1)+'  '+Object.entries(h).map(([k,v])=>k+' '+Math.round(v/T.c*100)+'%').join(' ');}"""
import os;LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));N=int(sys.argv[1]) if len(sys.argv)>1 else 300
    def run(l,*a):g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB.replace('window.humanPlay','try{gs}catch(e){}window.humanPlay'));print(l.ljust(30),g.evaluate(J.replace('const keep=gs;gs=()=>0;','').replace('gs=keep;',''),[N,*a]),flush=True)
    for m in (-4,-2.5,-1.2,0,1.2,2.5,4):run(f'real defense, off by {m}',m,False,None)
    for l,a in (('all 60',dict(spd=60,skl=60,pow=60)),('all 72',dict(spd=72,skl=72,pow=72)),('speed 95',dict(spd=95,skl=72,pow=72)),('catching 95',dict(spd=72,skl=95,pow=72)),('strength 95',dict(spd=72,skl=72,pow=95))):run('led well, '+l,0,False,a)
    print(E or '')
