# (In CDP, touchEnd lists the finger that lifts.) Swapping bullet and lob with the steering thumb: a tap swaps (also mid pull back), a slide steers, and the quarterback keeps moving through a tap.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for hand in 'RL':
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]});w=g.wait_for_timeout
        g.evaluate("h=>{setup0=Object.assign({diff:0,snd:0,push:0,auto:1,hand:h},DEF.dynasty,{flags:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');}",hand)
        def play():
            try:T('touchCancel',[])
            except Exception:pass
            g.evaluate("()=>{unmodal();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.ban=null;M.pos=0;M.los=30;M.clk=90;firstTen();lineUp(PLAYS.find(x=>x.n==='Curls'),DPLAYS.find(x=>x.n==='Cover 4'));snap();M.phase='live';padMode();L.ag.forEach(a=>{if(a.side==='D')a.stun=9;})}")
        lit=lambda:g.evaluate("UI.lob")
        s=1 if hand=='R' else -1;X=600 if hand=='R' else 240;J=120 if hand=='R' else 724;A=(1,X+60*s,200);BU=False;LO=True
        def ok(n,v):
            global bad
            print(hand,'ok  ' if v else 'FAIL',n);bad+=0 if v else 1
        def pull():T('touchStart',[(1,X,200)]);T('touchMove',[A])
        def tap(x,y,held,ms=40):T('touchStart',held+[(2,x,y)]);w(ms);T('touchEnd',[(2,x,y)])
        play();ok('starts on bullet',lit()==BU);ok('no button on the screen',g.evaluate("$('pre').classList.contains('hide')&&!document.querySelector('#bL')"))
        pull();w(60);a0=g.evaluate("AIM.pk");tap(J,150,[A]);w(40);z=g.evaluate("[AIM&&AIM.on,AIM&&AIM.pk]");ok('tap mid pull back swaps to lob and keeps the aim',lit()==LO and z[0] and z[1]>a0)
        g.screenshot(path=f'/tmp/b_lob_{hand}.png')
        T('touchEnd',[]);w(30);ok('letting go throws the lob',g.evaluate("!!L.air&&L.air.lob===true"))
        play();pull();tap(J,345,[A]);one=lit();tap(J,300,[A]);ok('a tap low in the corner counts, and a second tap swaps back',one==LO and lit()==BU)
        play();pull();tap(J,250,[A],400);ok('a resting thumb does not swap',lit()==BU)
        play();pull();T('touchStart',[A,(2,J,250)]);T('touchMove',[A,(2,J,215)]);w(60);m=g.evaluate("inp.jy");T('touchEnd',[(2,J,215)]);ok('a quick slide steers and does not swap',m<-.5 and lit()==BU)
        play();pull();T('touchStart',[A,(2,J,250)]);T('touchMove',[A,(2,J,205)]);w(300);T('touchEnd',[(2,J,205)]);w(50);k=[g.evaluate("inp.jy")];T('touchStart',[A,(2,J,240)]);w(50);k.append(g.evaluate("inp.jy"));T('touchEnd',[(2,J,240)]);w(40);k.append(g.evaluate("inp.jy"));l=lit();w(300);k.append(g.evaluate("inp.jy"));ok('he keeps moving through lift and tap, then stops '+str(k),all(v<-.5 for v in k[:3]) and k[3]==0 and l==LO)
        play();T('touchStart',[(2,J,250)]);w(40);T('touchEnd',[]);w(50);g.screenshot(path=f'/tmp/b_pre_{hand}.png');ok('works before pulling back too',lit()==LO)
        g.evaluate("()=>{L.st='run';L.car=L.me=L.rb;L.hand=2}");T('touchStart',[(2,J,250)]);w(40);T('touchEnd',[]);ok('no swap once someone is running',g.evaluate("UI.lob")==True)
        play();ok('next play starts on bullet',lit()==BU)
        if E:print('FAIL',E);bad+=1
        c.close()
    print('RESULT','FAIL' if bad else 'PASS')
