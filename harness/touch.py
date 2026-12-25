# Real multi-touch through CDP: joystick with one thumb while the other aims, for both hands.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for hand in 'RL':
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
        g.goto('file:///tmp/sunday_dynasty_test.html');cd=c.new_cdp_session(g)
        g.evaluate("h=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h},DEF.dynasty,{flags:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');M.los=40;firstTen();UI.op=0}",hand);g.wait_for_timeout(100)
        g.screenshot(path=f'/tmp/t_{hand}_call.png')
        g.evaluate("lineUp(PLAYS.find(p=>p.n==='Flood'),DPLAYS.find(p=>p.n==='Cover 4'))");g.wait_for_timeout(700);g.screenshot(path=f'/tmp/t_{hand}_pre.png');g.locator('#pre .hot').tap();g.wait_for_timeout(700)
        m=lambda x:x if hand=='R' else 844-x
        T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        q0=g.evaluate("[L.qb.x,L.qb.y]");J=(1,m(120),280);T('touchStart',[J]);J2=(1,m(120),240);T('touchMove',[J2]);A0=(2,m(600),200);T('touchStart',[J2,A0]);T('touchMove',[J2,(2,m(690),215)]);g.wait_for_timeout(350);g.screenshot(path=f'/tmp/t_{hand}_aim.png')
        r=g.evaluate("({joy:!!JOY,aim:AIM&&AIM.on,tx:AIM&&AIM.tx-M.los,left:AIM&&sx(AIM.tx)<sx(L.qb.x),qb:[L.qb.x,L.qb.y],st:L.st})");T('touchEnd',[J2]);g.wait_for_timeout(120);r2=g.evaluate("({st:L&&L.st,joy:!!JOY})");T('touchEnd',[]);print(hand,r,q0,r2)
        g.wait_for_timeout(5000);g.evaluate("UI.after=null;unmodal();M.phase='call';M.ban=null;M.pos=0;M.los=40;firstTen();route();lineUp(PLAYS.find(p=>p.n==='Stretch'),DPLAYS[1])");g.locator('#pre .hot').tap();g.wait_for_timeout(1000)
        d=g.evaluate("(()=>{const L_=L;window.J0=juke;return L.st})()");T('touchStart',[(3,m(500),150)]);T('touchMove',[(3,m(500),100)]);k=g.evaluate("L.car&&{juke:L.car.juke,dy:L.car.dy,jcd:L.car.jcd}");T('touchEnd',[]);g.screenshot(path=f'/tmp/t_{hand}_run.png');print(' run',d,'swipe',k,E)
        c.close()
