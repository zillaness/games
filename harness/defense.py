# A human-like defender. For each role: does controlling him beat leaving the controls alone?
# usage: python3 harness/defense.py [plays] [skill 0..1] [difficulties, e.g. 0,1,2] [bump]
import sys,os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 400;SK=float(sys.argv[2]) if len(sys.argv)>2 else .5;BP='bump' in sys.argv;DS=[int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '0,1,2').split(',')]
JS=r"""([N,SK,diff,role,BP])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};hud=()=>{};setup0=Object.assign({snd:0,push:0,auto:1},DEF.dynasty,{flags:BP?1:0,inj:0},{diff});newLeague(12,'dynasty');G.tips=99;
 [12,3].forEach(i=>{const t=G.teams[i];t.ros=[];POS.forEach(p=>{for(let k=0;k<NEED[p];k++){const o=k<START[p]?ri(68,82):64;t.ros.push(mkP(p,o,26,o));}});t.co={};autoDepth(t);});
 kick0(3,1,()=>{});A.recv('1');UI.after=null;const S={n:0,y:0,suc:0,pn:0,att:0,cmp:0,py:0,sk:0,int:0,rn:0,ry:0,td:0,big:0,mt:0,ms:0,mi:0,mb:0,mv:0,mw:0,whiff:0,dv:0,sw:0,bp:0,fl:0};const dt=1/60,react=.32-.14*SK;
 for(let i=0;i<N;i++){hideCtl();M.phase='call';M.pos=1;M.los=ri(20,60);firstTen();M.clk=100;M.run=0;M.hot={};M.pat=0;M.wx={t:'clear',x:0,y:0,w:0};if(i%50===0)G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));if(role)M.feat=role;const pl=cpuOff();lineUp(pl,cpuDef());UI.auto=0;snap();M.phase='live';const st0=()=>L.me&&L.me.p.st;let t=0,nx=0,jv=null,mvT=.2+react,k=0,press=0,sg=0;const los=M.los;let who=new Set();
  while(L&&L.st!=='dead'&&k++<4000){t+=dt;
   if(role&&L.me){const u=L.me;who.add(u);if(t>nx){nx=t+.12;const c=L.car,g=L.air;let tx=null,ty;
      if(L.st==='air'){if(Math.hypot(g.tx-u.x,g.ty-u.y)<14&&g.t>react){tx=g.tx+gs()*(1-SK)*.8;ty=g.ty+gs()*(1-SK)*.8;}}
      else if(L.st==='run'||pl.run&&t>.5+react){const T=Math.min(1.2,dist(u,c)/9)*(.4+.6*SK);tx=c.x+c.vx*T;ty=c.y+c.vy*T;}
      else if(u.p.pos==='DL'||u.as===B_){tx=c.x;ty=c.y;}
      jv=tx==null?null:{x:tx-u.x,y:ty-u.y};}
     if(L.sug){sg=sg||t;if(t-sg>react+.12&&t-press>1.2){takeOver(tapMan());press=t;sg=0;nx=t+react;S.sw++;}}else sg=0;
     if(u.eng&&t>mvT&&(L.st==='qb'||L.st==='run')){mvT=t+.25+react;S.mv++;defSwipe(1,0,false);if(!u.eng)S.mw++;}
     if(L.car&&!u.eng&&!u.stun&&u.dive<=0&&dist(u,L.car)<1.2+.5*SK&&R()<.12){S.dv++;const c=L.car,d=dist(u,c)||1;defSwipe((c.x-u.x)/d,(c.y-u.y)/d,u.dash);}
     if(L.st==='air'&&Math.hypot(L.air.tx-u.x,L.air.ty-u.y)<2.6&&L.air.T-L.air.t<.12+.3*R()&&!u.ply&&!u.dive&&!u.eng){const w=defMove(u);if(w==='swat'||w==='pick')defSwipe(1,0,false);}
     if(BP&&L.st==='air'&&!L.bump&&R()<.06){const r=bumpMan(u);if(r&&r===L.tgt){const d=dist(u,r)||1;S.bp++;defSwipe((r.x-u.x)/d,(r.y-u.y)/d,false);}}
     const d=jv&&Math.hypot(jv.x,jv.y);JOY=d>.3?{id:9,x0:0,y0:0,jx:jv.x/d*dir(),jy:jv.y/d}:null;padDash=!!(jv&&d>3&&u.sta>35&&(L.st==='run'||L.st==='air'));}
   tick(dt);}
  JOY=null;padDash=false;if(L.bump&&L.bump.flag)S.fl++;const r=L.res,g=r.t==='inc'||r.t==='int'?0:Math.min(100,r.x)-los;S.n++;S.y+=g;if(g>=4)S.suc++;if(g>=20)S.big++;if(r.t==='td')S.td++;if(pl.run){S.rn++;S.ry+=g;}else{S.pn++;if(r.t==='sack')S.sk++;else if(L.air){S.att++;S.py+=g;if(L.caught)S.cmp++;if(r.t==='int')S.int++;}}
  if(role&&r.by&&who.has(r.by)){r.t==='sack'?S.ms++:r.t==='int'?S.mi++:S.mt++;}L=null;UI.after=null;UI.wait=0;}
 const f=(a,b)=>(100*a/Math.max(1,b)).toFixed(0).padStart(3)+'%';return (role||'hands off').padEnd(10)+`${(S.y/S.n).toFixed(1)} yd/play  success ${f(S.suc,S.n)}  20+ ${f(S.big,S.n)} | pass ${f(S.cmp,S.att)} ${(S.py/S.att).toFixed(1)}/att int ${(100*S.int/S.att).toFixed(1)}% sack ${(100*S.sk/S.pn).toFixed(1)}% | run ${(S.ry/S.rn).toFixed(1)}`+(role?` | you, per 100 plays: tackles ${(100*S.mt/S.n).toFixed(0)} sacks ${(100*S.ms/S.n).toFixed(1)} picks ${(100*S.mi/S.n).toFixed(1)}; moves won ${f(S.mw,S.mv)} switches ${S.sw} bumps ${S.bp} flagged ${S.fl}`:'');}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    for d in DS:
        print('==',['Rookie','Veteran','All-star'][d])
        for role in ['','DL','LB','CB','S']:
            g.goto('file:///tmp/superb_owl_test.html');print(g.evaluate(JS,[N,SK,d,role,BP]),flush=True)
    if E:print('errors',E[:3])
