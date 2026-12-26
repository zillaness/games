# The Bullet | Lob switch: tap each half with a second finger while aiming.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for hand in 'RL':
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        g.evaluate("h=>{setup0=Object.assign({diff:0,snd:0,push:0,auto:1,hand:h},DEF.dynasty,{flags:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;UI.wait=0;M.ban=null;lineUp(PLAYS.find(x=>x.n==='Curls'),DPLAYS.find(x=>x.n==='Cover 4'));A.snap();}",hand);g.wait_for_timeout(200)
        if not g.evaluate("live()&&!!document.querySelector('#bL')"):g.evaluate("doSnap()");g.wait_for_timeout(150)
        at=lambda l:(lambda r:(r['x']+r['width']/2,r['y']+r['height']/2))(g.locator(f'#bL [data-l="{l}"]').bounding_box())
        lit=lambda:g.evaluate("[UI.lob,document.querySelector('#bL .on').textContent,document.querySelectorAll('#bL .on').length]")
        X=600 if hand=='R' else 240;r=[lit()==[False,'Bullet',1]];T('touchStart',[(1,X,200)]);T('touchMove',[(1,X+(40 if hand=='R' else -40),200)])
        for l,want in ((1,[True,'Lob',1]),(1,[True,'Lob',1]),(0,[False,'Bullet',1])):
            x,y=at(l);T('touchStart',[(1,X+40,200),(2,x,y)]);T('touchEnd',[(1,X+40,200)]) if False else T('touchEnd',[(2,x,y)]) if False else None;r.append(lit()==want);T('touchCancel',[]);T('touchStart',[(1,X,200)])
            if l and hand=='R':g.screenshot(path='/tmp/b_lob.png')
        print(hand,'ok' if all(r) and not E else 'FAIL',r,E);bad+=0 if all(r) and not E else 1;c.close()
    print('RESULT','FAIL' if bad else 'PASS')
