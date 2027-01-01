"""
file: p51_3d_stereo_test.py
version: 1.0
author: Sam Cao
created: 2026-12-31
last_updated: 2026-12-31
description: Measures the side-by-side stereo picture of P-51 Dogfight 3D. usage: p51_3d_stereo_test.py GAME.html [outdir]
ai_update: Update last_updated and version. Append changelog at bottom.
"""
import sys,pathlib
from playwright.sync_api import sync_playwright
f=pathlib.Path(sys.argv[1]).resolve().as_uri();out=sys.argv[2] if len(sys.argv)>2 else '/tmp/w';bad=0
def ok(n,c,x=''):
    global bad;print('ok  ' if c else 'FAIL',n,'' if c else x);bad|=not c
# Puts one bright marker at a distance, and finds it in each half by comparing with the same frame without it.
MARK="""([d,off])=>{S.foes=[];S.shots=[];S.motes=[];S.p.trail=[[],[]];S.p.alive=false;cam.shake=0;CONV=25;const grab=()=>{for(let i=0;i<2;i++){CONV=25;render()}const a=new Uint8Array(cv.width*cv.height*4);gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
S.fx=[];const A=grab();S.fx=[{p:add(add(add(cam.p,cam.f,d),cam.u,d*.3),cam.r,d*off),v:[0,0,0],s0:d*.012,s1:d*.012,t:1,t0:1,c:[9,9,9,3],k:1,rot:0}];const B=grab(),w=cv.width,h=cv.height,o=[];
for(const s of[0,1]){let m=0,x=0,y=0;for(let j=0;j<h;j++)for(let i=s*w/2;i<(s+1)*w/2;i++){const k=(j*w+i)*4,v=Math.abs(B[k]-A[k])+Math.abs(B[k+1]-A[k+1])+Math.abs(B[k+2]-A[k+2]);if(v>24){m+=v;x+=v*(i-s*w/2);y+=v*j}}o.push([m,x/m,y/m])}S.fx=[];return{l:o[0],r:o[1],w:w/2,want:2*cfg.depth/100*s3(d,25)/2}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1920,'height':1080});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto(f);g.wait_for_timeout(600)
    g.click('#title .stT');ok('title button turns stereo on and doubles the menu',g.evaluate("cfg.stereo&&!document.getElementById('twin').classList.contains('hidden')"));g.wait_for_timeout(200);g.screenshot(path=out+'/st_title.png')
    x=g.evaluate("(()=>{const q=document.querySelectorAll('#twin button')[2].getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]})()");g.mouse.click(*x);ok('clicking the right-hand copy works',g.evaluate("cfg.diff")=='ace');g.evaluate("cfg.diff='veteran'")
    g.evaluate("HOLD=true;start();S.msg=null;S.gap=99;document.querySelectorAll('.screen').forEach(e=>e.classList.add('hidden'));for(let i=0;i<30;i++)step(1/60)")
    R={d:g.evaluate(MARK,[d,.1]) for d in(8,14,25,60,150,300,600,1000,2500)};P={}
    for d,q in R.items():
        px=(q['r'][1]-q['l'][1])/q['w']*100;P[d]=px;print(f"    {d:5} m: {px:+.2f}% of the width, planned {q['want']*100:+.2f}%")
        ok(f'{d} m: both eyes, level, right amount',q['l'][0]>0 and q['r'][0]>0 and abs(q['l'][2]-q['r'][2])<.6 and abs(px-q['want']*100)<.08,q)
    v=list(P.values());ok('farther is always deeper',all(a<b for a,b in zip(v,v[1:])),v);ok('never more than the depth setting',max(map(abs,v))<=1.95);ok('the plane sits at the screen',abs(P[25])<.05);ok('200 to 1000 m bogeys are separated',P[1000]-P[150]>.35,P)
    HALF="""()=>{for(let i=0;i<2;i++)render();const w=cv.width,h=cv.height,a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let j=0;j<h;j++)for(let i=0;i<w/2;i++){const k=(j*w+i)*4,m=k+w*2;if(Math.abs(a[k]-a[m])+Math.abs(a[k+1]-a[m+1])+Math.abs(a[k+2]-a[m+2])>30)n++}return n/(w/2*h)}"""
    g.evaluate("S.p.alive=true;cfg.depth=0");z=g.evaluate(HALF);g.evaluate("cfg.depth=1.9");n=g.evaluate(HALF);ok('depth 0 gives two identical halves',z<.0005,z);ok('depth on makes them differ',n>.02,n)
    g.evaluate("cfg.swap=true");q=g.evaluate(MARK,[600,.1]);ok('swap eyes reverses the depth',(q['r'][1]-q['l'][1])<0,q);g.evaluate("cfg.swap=false;S.p.alive=true")
    # the HUD ring has to land on the 3D picture in each eye
    r=g.evaluate("""()=>{const q=add(add(cam.p,cam.f,400),cam.r,60),o=[];for(const e of[-1,1]){EYE=e;o.push(project(q).x)}EYE=0;return[(o[1]-o[0])/W*100,2*cfg.depth*s3(400,CONV)/2]}""");ok('HUD markers use the same depth as the scene',abs(r[0]-r[1])<.02,r)
    g.evaluate("""()=>{S.gap=0;spawnWave();S.msg=null;const p=S.p;S.foes.forEach((e,i)=>{e.p=add(add(add(p.p,p.f,[110,260,620][i]),p.r,[-28,45,-60][i]),p.u,[14,30,50][i]);e.state='roam';e.st=9});for(let i=0;i<25;i++)step(1/60);inp.fire=false;for(let i=0;i<20;i++)render();drawHud()}""");g.screenshot(path=out+'/st_fly.png')
    # live: keys and pause menu
    g.evaluate("HOLD=false;toTitle()");g.click('#start');g.wait_for_timeout(300);g.evaluate("S.gap=99");k=lambda c:(g.keyboard.press(c),g.wait_for_timeout(80))
    k('Minus');ok('- lowers depth',g.evaluate("cfg.depth")==1.7);k('Equal');k('BracketLeft');ok('[ moves the screen closer',g.evaluate("cfg.conv")<1);k('BracketRight');k('KeyX');ok('X swaps eyes',g.evaluate("cfg.swap"));k('KeyX');k('Escape');g.wait_for_timeout(200);ok('pause menu is doubled',g.evaluate("S.mode==='pause'&&document.querySelectorAll('#twin button').length===document.querySelectorAll('#pause button').length"));g.screenshot(path=out+'/st_pause.png');g.wait_for_timeout(200);k('Escape');k('Digit3');ok('3 turns it off in flight',not g.evaluate("cfg.stereo"));k('Digit3');g.reload();g.wait_for_timeout(300);ok('setting is remembered',g.evaluate("cfg.stereo"));ok('no page errors',not E,E[:3]);b.close()
sys.exit(bad)
# CHANGELOG
# v1.0 (2026-12-31): Initial release.
