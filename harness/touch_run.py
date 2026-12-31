# Real touches while carrying the ball, both hands and both directions: hold sprints, flicks juke and dive, slow slides do nothing.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for hand,d in [('R','L'),('R','R'),('L','R'),('L','L')]:
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
        g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        g.evaluate("([h,d])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h,dirO:d},DEF.dynasty,{flags:0});newLeague(12,'dynasty');G.teams.forEach(t=>t.ros.forEach(p=>{p.tr=-1;}));kick0(13,1,()=>{});A.recv('1');UI.after=null}",[hand,d])
        def run():
            try:T('touchEnd',[])
            except Exception:pass
            g.evaluate("()=>{unmodal();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.ban=null;M.pos=0;M.los=30;M.clk=90;firstTen();route();lineUp(PLAYS.find(x=>x.n==='Stretch'),DPLAYS.find(x=>x.n==='Cover 4'));snap();$('pre').className='hide';M.phase='live';L.st='run';L.car=L.me=L.rb;L.hand=2;L.rb.x=45;L.rb.y=16;L.ag.forEach(a=>{if(a!==L.rb){a.x=a.side==='D'?20:15;a.stun=9;}})}")
        X=600 if hand=='R' else 240;J=120 if hand=='R' else 724;f=-1 if d=='L' else 1;res=[]
        def ok(n,v):
            global bad
            res.append(('ok ' if v else 'FAIL ')+n);bad+=0 if v else 1
        run();T('touchStart',[(1,J,280)]);T('touchStart',[(1,J,280),(2,X,200)]);g.wait_for_timeout(250);r=g.evaluate("[inp.dash,L.car.sta,$('pad').classList.contains('hide'),$('pre').className,$('hint').textContent]");ok('hold sprints',r[0] and r[1]<100);ok('no buttons in the way',r[2] and 'hide' in r[3]);ok('guide shown',g.evaluate("!$('gest').classList.contains('hide')") and 'on his own' in r[4])
        if hand=='R' and d=='L':g.screenshot(path='/tmp/run_sw.png')
        T('touchMove',[(1,J,280),(2,X,170)]);r=g.evaluate("[L.car.juke>0&&L.car.dy,inp.dash]");ok('flick up jukes up while sprinting',r[0]==-1 and r[1])
        T('touchEnd',[(2,X,170)]);g.wait_for_timeout(60);z=g.evaluate("[inp.dash,!!SW,padDash,live(),L&&L.st,!!JOY,L&&L.res&&L.res.t]");ok('letting go stops the sprint '+str(z),not z[0])
        run();T('touchStart',[(2,X,200)]);T('touchMove',[(2,X,232)]);ok('flick down jukes down',g.evaluate("L.car.dy")==1 and g.evaluate("L.car.juke>0"))
        run();T('touchStart',[(2,X,200)]);T('touchMove',[(2,X+f*45,204)]);ok('flick forward hurdles, nothing to reach for',g.evaluate("L.car.hur>0&&L.car.vx>0"))
        run();T('touchStart',[(2,X,200)]);T('touchMove',[(2,X-f*45,204)]);ok('a short pull back does nothing while the thumb is down, a dive or juke least of all',g.evaluate("L.st==='run'&&!(L.car.dive>0)&&!(L.car.juke>0)"))
        run();T('touchStart',[(2,X,200)])
        for k in range(1,9):g.wait_for_timeout(110);T('touchMove',[(2,X+f*k*7,200+k*5)])
        ok('slow slide keeps running',g.evaluate("L&&L.st==='run'&&!(L.car.dive>0)&&!(L.car.juke>0)&&L.car.jcd<=0&&inp.dash"))
        run();g.evaluate("G.opt.runc='btn';padMode()");ok('buttons option still shows them',g.evaluate("!$('pad').classList.contains('hide')&&$('bJ').textContent==='JUKE'"));g.evaluate("G.opt.runc='swipe'")
        print(hand+' thumb, going '+d+':',', '.join(res),E);bad+=len(E);c.close()
    print('RESULT','FAIL' if bad else 'PASS')
