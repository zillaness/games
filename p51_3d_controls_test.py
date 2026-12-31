"""
file: p51_3d_controls_test.py
version: 1.1
author: Sam Cao
created: 2026-12-30
last_updated: 2026-12-30
description: Checks flight safety, every input method, pause and end screens, and phone layout for P-51 Dogfight 3D. usage: p51_3d_controls_test.py GAME.html [outdir]
ai_update: Update last_updated and version. Append changelog at bottom.
"""
import sys,pathlib
from playwright.sync_api import sync_playwright
f=pathlib.Path(sys.argv[1]).resolve().as_uri();out=sys.argv[2] if len(sys.argv)>2 else '/tmp/w';bad=0
def ok(n,c,x=''):
    global bad;print('ok  ' if c else 'FAIL',n,'' if c else x);bad|=not c
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
FLY="""([x,y,sec,p,f])=>{HOLD=true;S.gap=0;S.foes=[];S.p.hp=100;inp.bot=true;inp.x=x;inp.y=y;inp.fire=inp.boost=inp.brake=false;if(p)S.p.p=p;if(f){S.p.f=unit(f);S.p.u=[0,1,0];ortho(S.p)}let low=1e9,inv=false,up=-1,turn=0,pf=S.p.f;for(let i=0;i<sec*60;i++){step(1/60);const q=S.p;low=Math.min(low,q.p[1]-ground(q.p[0],q.p[2]));if(q.u[1]<-.8)inv=true;up=Math.max(up,q.f[1]);turn+=Math.acos(clamp(dot(q.f,pf),-1,1));pf=q.f}const q=S.p;return{low,inv,up,turn,fy:q.f[1],uy:q.u[1],ry:q.r[1],y:q.p[1]}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=A);E=[];g=b.new_page(viewport={'width':640,'height':360});g.on('pageerror',lambda e:E.append(str(e)));g.goto(f);g.wait_for_timeout(500)
    # flight, stepped by hand
    g.evaluate("HOLD=true;cfg.mute=true;start()")
    r=g.evaluate(FLY,[0,1,6.5,[950,500,950],[0,0,-1]]);ok('holding up flies a full loop',r['inv'] and r['turn']>6.2,r)
    r=g.evaluate(FLY,[0,0,6,None,None]);ok('levels itself after letting go',abs(r['fy'])<.12 and r['uy']>.98 and abs(r['ry'])<.05,r)
    r=g.evaluate(FLY,[0,-1,20,[950,600,950],[0,0,-1]]);ok('holding a dive never hits the water',r['low']>8.5,r)
    r=g.evaluate(FLY,[0,0,8,[950,500,950],[0.02,-1,-.02]]);ok('pulls out of a straight-down dive',r['low']>10 and r['fy']>-.2,r)
    r=g.evaluate("""F=>{const R=[],q=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const c=isleAt(i,j);if(c)q.push(c)}const fly=eval(F);for(const c of q)for(let k=0;k<4;k++){const a=k*1.57,s=[c.x+Math.cos(a)*1300,60,c.z+Math.sin(a)*1300];R.push(fly([0,0,16,s,[-Math.cos(a),0,-Math.sin(a)]]).low)}return[R.length,Math.min(...R)]}""",FLY);ok(f'{r[0]} low passes straight at mountains, none hit',r[1]>8.5,r)
    r=g.evaluate(FLY,[0,1,60,[950,1400,950],[0,.5,-1]]);ok('stays under the ceiling',r['y']<1800,r)
    # roll and mouse response, stepped by hand
    r=g.evaluate("""()=>{const p=S.p;p.p=[950,500,950];p.f=[0,0,-1];p.u=[0,1,0];ortho(p);p.bank=p.rollv=p.sx=p.sy=0;inp.bot=true;inp.y=0;inp.x=1;for(let i=0;i<150;i++)step(1/60);const full=p.bank;inp.x=-1;let t=0,mx=0;while(p.bank>-full*.95&&t<5){const b=p.bank;step(1/60);mx=Math.max(mx,Math.abs(p.bank-b)*60);t+=1/60}return[full,t,mx]}""");ok('full bank to full bank is quick but not a snap',.3<r[1]<.6 and r[2]<7.1,r);q=g.evaluate("()=>{const p=S.p;p.bank=p.rollv=p.sx=p.sy=0;inp.x=1;inp.y=0;let t=0;while(p.bank<.6&&t<3){step(1/60);t+=1/60}return t}");ok('half bank within 0.2 s of a full input',q<.2,q);print('    half bank',round(q,2));print('    reversal',[round(v,2) for v in r])
    r=g.evaluate("""()=>{const p=S.p,o=[];for(const[x,y]of[[.6,0],[0,.6],[-.4,.4],[.06,0]]){p.p=[950,600,950];p.f=[0,0,-1];p.u=[0,1,0];ortho(p);p.bank=p.rollv=p.sx=p.sy=0;inp.bot=false;mouse.live=true;S.aim=unit([x,y,-1]);const A=S.aim.slice(),a0=Math.acos(dot(A,p.f));let t=0,set=0,over=0;for(let i=0;i<300;i++){readInput(1/60);step(1/60);t+=1/60;const a=Math.acos(clamp(dot(p.f,A),-1,1));if(a>.015)set=t;const side=(x?(p.f[0]-A[0])*Math.sign(x):(p.f[1]-A[1])*Math.sign(y));over=Math.max(over,side)}o.push([a0,set,over,Math.abs(p.bank)])}return o}""")
    for q in r:print('    aim change',[round(v,3) for v in q])
    ok('plane settles on the aim point without swinging past',all(q[1]<2.6 and q[2]<.05 and q[3]<.05 for q in r),r)
    r=g.evaluate("""()=>{const p=S.p,mv=x=>dispatchEvent(new MouseEvent('mousemove',{movementX:x}));p.p=[950,600,950];p.f=[0,0,-1];p.u=[0,1,0];ortho(p);p.bank=p.rollv=p.sx=p.sy=0;S.mode='fly';inp.bot=false;mouse.live=true;S.aim=p.f.slice();for(let i=0;i<60;i++){mv(25);readInput(1/60);step(1/60)}const b=p.bank;let t=0,px=0;while(p.bank>0&&t<3){mv(-10);px+=10;readInput(1/60);step(1/60);t+=1/60}return[b,t,px]}""");ok('reversing out of a hard turn takes under 0.35 s and a small mouse move',r[0]>1 and r[1]<.35 and r[2]<=200,r);print('    out of a hard turn',[round(v,2) for v in r])
    # live loop: mouse and keyboard
    g.evaluate("inp.bot=false;HOLD=false;toTitle()");g.click('#start');g.wait_for_timeout(400);g.evaluate("S.gap=99");print('    pointer captured here:',g.evaluate("locked()"))
    g.mouse.move(320,180);g.wait_for_timeout(100);g.mouse.move(420,90);g.wait_for_timeout(250);r=g.evaluate("[inp.x,inp.y,inp.src,S.p.bank]");ok('mouse up and right climbs and turns right',r[0]>.1 and r[1]>.1 and r[2]=='mouse' and r[3]>0,r)
    g.mouse.down();g.wait_for_timeout(400);g.mouse.up();ok('click fires',g.evaluate("S.fired")>0)
    for i in range(12):g.mouse.move(100 if i%2 else 600,180)
    g.wait_for_timeout(100);ok('aim point stays on a leash and on screen',g.evaluate("Math.acos(dot(S.aim,S.p.f))<.8"))
    f0=g.evaluate("S.p.f");g.keyboard.down('ArrowLeft');g.wait_for_timeout(500);r=g.evaluate("[inp.x,inp.src]");g.keyboard.up('ArrowLeft');ok('left arrow turns left',r[0]<-.4 and r[1]=='key',r)
    g.keyboard.down('KeyW');g.wait_for_timeout(1200);r=g.evaluate("S.p.spd");g.keyboard.up('KeyW');ok('W boosts',r>108,r)
    # sensitivity
    M="""dx=>{HOLD=true;S.aim=S.p.f.slice();cam.f=S.p.f;cam.u=S.p.u;ortho(cam);mouse.live=true;dispatchEvent(new MouseEvent('mousemove',{movementX:dx}));const a=Math.acos(clamp(dot(S.aim,S.p.f),-1,1));HOLD=false;return[a,cfg.sens]}"""
    a=g.evaluate(M,60);[g.mouse.wheel(0,-100) for _ in range(5)];g.wait_for_timeout(250);c=g.evaluate(M,60);g.screenshot(path=out+'/sens.png');ok('wheel up: same mouse movement swings the aim further',a[1]==1 and c[1]==1.5 and abs(c[0]/a[0]-1.5)<.05,[a,c])
    [g.mouse.wheel(0,100) for _ in range(20)];g.wait_for_timeout(250);d=g.evaluate(M,60);ok('wheel down softens and stops at 0.4x',d[1]==.4 and abs(d[0]/a[0]-.4)<.03,[a,d])
    g.keyboard.press('Escape');g.click('#pause [data-s="1"]');ok('pause + button works',g.evaluate("cfg.sens")==.5);g.screenshot(path=out+'/pause.png');[g.click('#pause [data-s="1"]') for _ in range(5)];g.wait_for_timeout(300);g.keyboard.press('Escape');g.wait_for_timeout(150);g.evaluate("release()");g.wait_for_timeout(150);r=g.evaluate("S.mode");ok('losing the captured mouse pauses the game',r=='pause' or not g.evaluate('!!cv.requestPointerLock'),r);g.wait_for_timeout(300);g.evaluate("S.mode==='pause'&&resume()");g.wait_for_timeout(200)
    g.keyboard.press('Escape');ok('Esc pauses',g.evaluate("S.mode")=='pause');t=g.evaluate("S.time");g.wait_for_timeout(300);ok('time stops while paused',g.evaluate("S.time")==t);g.wait_for_timeout(300);g.keyboard.press('Escape');ok('Esc resumes',g.evaluate("S.mode")=='fly')
    # gamepad (simulated)
    g.evaluate("""()=>{window.GP={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[GP];GP.axes=[.8,-.7,0,0];GP.buttons[7]={pressed:true,value:1};S.fired=0}""");g.wait_for_timeout(500);r=g.evaluate("[inp.x,inp.y,inp.src,S.fired]");ok('gamepad steers and fires',r[0]>.3 and r[1]>.2 and r[2]=='pad' and r[3]>0,r)
    g.evaluate("GP.axes=[0,0,0,0];GP.buttons[7]={pressed:false,value:0};GP.buttons[9]={pressed:true,value:1}");g.wait_for_timeout(250);ok('Start pauses',g.evaluate("S.mode")=='pause');g.evaluate("GP.buttons[9]={pressed:false,value:0};navigator.getGamepads=()=>[]");g.click('#resume')
    # end screens
    g.evaluate("S.p.hp=1;S.p.inv=0;hurt(10,[0,0,0])");g.wait_for_timeout(5500);ok('losing shows the end screen',g.evaluate("S.mode==='over'&&overh.textContent==='Shot down'"),g.evaluate("[S.mode,S.endT]"));g.click('#again');g.evaluate("S.wave=3;S.gap=0;waveDone()");g.evaluate("S.endT=.1");g.wait_for_timeout(900);ok('winning shows the end screen',g.evaluate("S.mode==='over'&&overh.textContent==='Mission complete'"));g.screenshot(path=out+'/over.png')
    g.reload();g.wait_for_timeout(400);ok('best time is remembered',g.evaluate("cfg.best>0"));ok('sensitivity is remembered',g.evaluate("cfg.sens")==1,g.evaluate('cfg.sens'));ok('desktop: no page errors',not E,E[:3])
    # phones
    for name,w,h,ins in(('sideways',852,393,(59,0,59,21)),('upright',393,852,(0,59,0,34)),('small',667,375,(0,0,0,0))):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));cd=c.new_cdp_session(g);cd.send('Emulation.setSafeAreaInsetsOverride',{'insets':dict(zip(('left','top','right','bottom'),ins))});g.goto(f);g.wait_for_timeout(500);g.screenshot(path=f'{out}/ph_{name}_title.png')
        r=g.evaluate("(()=>{const q=document.getElementById('start').getBoundingClientRect();return[q.top,q.bottom,innerHeight,q.left]})()");ok(f'{name}: start button in view',r[0]>=0 and r[1]<=r[2]-ins[3] and r[3]>=ins[0],r)
        g.locator('#start').tap();g.wait_for_timeout(300);g.evaluate("S.gap=99;S.fired=0");T=lambda t,p:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':p})
        jx,jy=w*.2,h*.65;T('touchStart',[{'x':jx,'y':jy,'id':1}]);T('touchMove',[{'x':jx+40,'y':jy-30,'id':1}]);q=g.evaluate("(()=>{const q=bfire.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]})()");T('touchStart',[{'x':jx+40,'y':jy-30,'id':1},{'x':q[0],'y':q[1],'id':2}]);g.wait_for_timeout(700)
        r=g.evaluate("[inp.x,inp.y,S.fired,S.mode]");ok(f'{name}: left thumb steers while right thumb fires',r[0]>.1 and r[1]>.05 and r[2]>0,r);T('touchMove',[{'x':jx+120,'y':jy,'id':1},{'x':q[0],'y':q[1],'id':2}]);T('touchMove',[{'x':jx+70,'y':jy,'id':1},{'x':q[0],'y':q[1],'id':2}]);g.wait_for_timeout(200);r=g.evaluate('touch.x');ok(f'{name}: joystick follows the thumb',r<.2,r);T('touchMove',[{'x':jx+110,'y':jy-20,'id':1},{'x':q[0],'y':q[1],'id':2}]);g.evaluate("spawnWave()");g.wait_for_timeout(500);g.screenshot(path=f'{out}/ph_{name}_fly.png');T('touchEnd',[]);g.wait_for_timeout(200);r=g.evaluate("[inp.x,inp.y,inp.fire]");ok(f'{name}: letting go centres the stick',abs(r[0])+abs(r[1])<.01 and not r[2],r)
        r=g.evaluate("([l,t,r,b])=>['bfire','bboost','bbrake','bpause'].filter(i=>{const q=document.getElementById(i).getBoundingClientRect();return!q.width||q.left<l||q.top<t||q.right>innerWidth-r||q.bottom>innerHeight-b})",list(ins));ok(f'{name}: buttons clear of the cutout',not r,r)
        g.locator('#bpause').tap();g.wait_for_timeout(150);ok(f'{name}: pause button works',g.evaluate("S.mode")=='pause');ok(f'{name}: no page errors',not E,E[:3]);c.close()
    b.close()
sys.exit(bad)
# CHANGELOG
# v1.0 (2026-12-30): Initial release.
# v1.1 (2026-12-30): Added sensitivity checks.
