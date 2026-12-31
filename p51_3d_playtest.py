"""
file: p51_3d_playtest.py
version: 1.0
author: Sam Cao
created: 2026-12-30
last_updated: 2026-12-30
description: Bot pilot and screenshots for P-51 Dogfight 3D. usage: p51_3d_playtest.py GAME.html [runs] [outdir]
ai_update: Update last_updated and version. Append changelog at bottom.
"""
import sys,pathlib,statistics as st
from playwright.sync_api import sync_playwright
f=pathlib.Path(sys.argv[1]).resolve().as_uri();N=int(sys.argv[2]) if len(sys.argv)>2 else 6;out=sys.argv[3] if len(sys.argv)>3 else '/tmp/w'
# The bot sees what a player sees: the lead point, with a reaction lag and a wobble. skill: 0 clumsy, 1 good.
BOT="""([diff,skill,max])=>{HOLD=true;cfg.diff=diff;cfg.mute=true;start();inp.bot=true;inp.src='mouse';let wx=0,wy=0,lx=0,ly=0,low=1e9,nan=false,t=0;const dt=1/60,n=max*60;
for(let i=0;i<n&&S.mode==='fly';i++){const p=S.p;if(i%6===0){const L=S.foes.filter(e=>!e.dead).sort((a,b)=>(dist(a.p,p.p)*(1.6-dot(unit(sub(a.p,p.p)),p.f)))-(dist(b.p,p.p)*(1.6-dot(unit(sub(b.p,p.p)),p.f))));let x=0,y=0,d=0;
if(L.length){const e=L[0];d=dist(e.p,p.p);const q=unit(sub(d<700?lead(p.p,e.p,vel(e),vel(p),T.bullet).p:e.p,p.p)),X=dot(q,p.r),Y=dot(q,p.u),Z=dot(q,p.f),g=3.2;if(Z<0){x=Math.sign(X)||1;y=.25}else{x=X*g;y=Y*g}}
wx=wx*.8+rnd(-1,1)*.16*(1-skill);wy=wy*.8+rnd(-1,1)*.16*(1-skill);lx=clamp(x+wx,-1,1);ly=clamp(y+wy,-1,1);inp.fire=!!S.aimT&&S.aimA<.09;inp.boost=d>600;inp.brake=d<140&&d>0}
const k=mix(.12,.3,skill);inp.x+=(lx-inp.x)*k;inp.y+=(ly-inp.y)*k;step(dt);if(p.alive)low=Math.min(low,p.p[1]-ground(p.p[0],p.p[2]));if(!isFinite(p.p[0]+p.f[0]))nan=true}
inp.bot=false;return{won:S.won,wave:S.wave,kills:S.kills,hp:S.p.hp,time:S.time,first:S.firstKill,low,nan,acc:S.hits/Math.max(1,S.fired)}}"""
bad=0
def ok(n,c,x=''):
    global bad;print('ok  ' if c else 'FAIL',n,'' if c else x);bad|=not c
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);E=[]
    g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type in('error','warning') and 'GPU stall' not in m.text and E.append(m.text));g.goto(f);g.wait_for_timeout(1500);g.screenshot(path=out+'/title.png')
    for diff in('rookie','veteran','ace'):
        for skill in(0,1):
            R=[g.evaluate(BOT,[diff,skill,420]) for _ in range(N)];print(f"{diff:8} skill {skill}: won {sum(r['won'] for r in R)}/{N}, wave {st.mean(r['wave'] for r in R):.1f}, hull {st.mean(r['hp'] for r in R):.0f}, time {st.mean(r['time'] for r in R):.0f}s, first kill {st.median(r['first'] for r in R):.0f}s, hit rate {st.mean(r['acc'] for r in R):.0%}, lowest {min(r['low'] for r in R):.0f} m")
            ok(f'{diff} {skill} no bad numbers',not any(r['nan'] for r in R));ok(f'{diff} {skill} never hits the ground',min(r['low'] for r in R)>=8)
            if diff=='rookie' and skill==1:ok('rookie can be cleared',all(r['won'] for r in R),R);ok('first kill inside a minute',st.median(r['first'] for r in R)<60)
    ok('no page errors',not E,E[:4]);b.close()
sys.exit(bad)
# CHANGELOG
# v1.0 (2026-12-30): Initial release.
