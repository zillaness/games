# Handoffs with real touches and a real mouse: it always comes on time, whatever you steer or bump, and you can give it early, wait, or keep it.
from playwright.sync_api import sync_playwright
SET="([d,h])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h,dirO:d},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');[12,3].forEach(i=>G.teams[i].ros.forEach(p=>{p.spd=p.pow=p.skl=p.iq=75;p.tr=-1;}));kick0(3,1,()=>{});A.recv('1');UI.after=null}"
GO="(n)=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;AIM=null;SW=null;JOY=null;HB=null;M.phase='call';M.pat=0;M.ban=null;M.pos=0;M.los=40;M.down=1;M.ltg=50;M.clk=90;M.q=1;M.run=0;M.hot={};M.wx={t:'clear',x:0,y:0,w:0};G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));UI.flip=false;lineUp(PLAYS.find(x=>x.n===n),DPLAYS.find(x=>x.n==='Cover 3'));}"
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(**k):
        c=b.new_context(**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');g.evaluate("window.GO="+GO+";0");return c,g
    CALM="L.ag.forEach(a=>{if(a.side==='D')a.stun=9;})" # nobody gets to him while we test the hands
    # ---- every run, alone, steered and bumped: the ball leaves his hands on time ----
    c,g=page();g.evaluate(SET,['R','R'])
    r=g.evaluate("""()=>{window.requestAnimationFrame=()=>0;const o={};PLAYS.filter(p=>p.run).forEach(p=>{let hi=0,no=0,far=0;for(let i=0;i<120;i++){GO(p.n);snap();M.phase='live';const j=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[R()*2-1,R()*2-1]][i%6];let k=0;while(L.st==='qb'&&k++<900){if(i%4===1&&L.t>.2){L.rb.stun=.3;L.rb.vx=-3;}if(i%4===2&&L.t>.2){L.qb.stun=.3;L.qb.vy=3;}step(1/60,{jx:j[0],jy:j[1],dash:i%2===0});}
      if(L.st==='qb')no++;if(L.st==='run'){hi=Math.max(hi,L.t);if(L.car===L.rb&&!p.toss&&i%4===0)far=Math.max(far,dist(L.rb,L.qb));}}o[p.n]=[+hi.toFixed(2),no,+far.toFixed(1)];});return o;}""")
    ok('left alone, steered or bumped, every handoff comes on time',all(v[0]<=(1.0 if k=='Statue of Liberty' else .75) and v[1]==0 for k,v in r.items()),r)
    ok('and the two men are close when it does',all(v[2]<3 for v in r.values()));c.close()
    # ---- phone ----
    for h,d in (('R','L'),('L','R'),('R','R')):
        c,g=page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);g.evaluate(SET,[d,h]);f=1 if d=='R' else -1;X=600 if h=='R' else 240;w=g.wait_for_timeout;n=h+' thumb, going '+d+': '
        T=lambda t,*q:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in q]})
        until=lambda e:g.wait_for_function(e,polling=16,timeout=6000)
        def sn(nm='Inside Zone'):g.evaluate("a=>GO(a)",nm);w(60);g.evaluate("doSnap()")
        S="[L.st,L.car===L.rb,!!L.kept,+(L.gave||0).toFixed(2)]"
        sn();w(100);hint=g.evaluate("$('hint').textContent");until("L.st!=='qb'");r=g.evaluate(S);ok(n+'do nothing, handoff on time',r[0]=='run' and r[1] and not r[2] and r[3]<.6 and 'Pull back' in hint,[r,hint])
        sn('HB Draw');until("L.t>.2");T('touchStart',(1,X,200));T('touchEnd');until("L.st!=='qb'");r=g.evaluate(S);ok(n+'a tap gives it early',r[1] and r[3]<.6,r)
        sn();until("L.t>.15");T('touchStart',(1,X,200));T('touchMove',(1,X+3,202));until("L.st!=='qb'");w(60);r=g.evaluate(S+".concat(inp.dash)");T('touchEnd');ok(n+'a resting thumb does not hold it up, and sprints',r[1] and r[3]<.6 and r[4],r)
        sn();until("L.t>.15");g.evaluate(CALM);T('touchStart',(1,X,200));T('touchMove',(1,X-f*20,202));T('touchMove',(1,X-f*45,203));until("L.t>.85");r0=g.evaluate("[L.st,!!L.wait]");T('touchEnd');w(80);r=g.evaluate(S);ok(n+'pull back and hold makes him wait, let go and he gives it',(r0==['qb',True] and r[1] and r[3]>.8),[r0,r])
        for s in (-1,1):
            sn();until("L.t>.15");T('touchStart',(1,X,200));T('touchMove',(1,X,200+s*20));T('touchMove',(1,X,200+s*45));until("L.st!=='qb'");w(250);r=g.evaluate(S+".concat(L.me===L.qb,L.kd,L.qb.dive>0)");T('touchEnd');ok(n+'swipe '+('up' if s<0 else 'down')+' and he keeps it that way',r[2] and not r[1] and r[4] and r[5]==s and not r[6],r)
        sn();until("L.t>.15");g.evaluate(CALM);T('touchStart',(1,X,200));T('touchMove',(1,X-f*45,203));until("L.t>.6");T('touchMove',(1,X-f*45,240));T('touchMove',(1,X-f*45,262));w(80);r=g.evaluate(S);T('touchEnd');ok(n+'wait, then swipe to keep it',r[2],r)
        sn();until("L.t>.15");g.evaluate(CALM);T('touchStart',(1,X,200));T('touchMove',(1,X-f*45,203));until("L.st!=='qb'");r=g.evaluate("[L.st,L.gave]");T('touchEnd');ok(n+'he cannot wait for ever',r[1]<1.5,r)
        g.evaluate("G.opt.runc='btn'");sn();until("L.t>.15");w(30);l=g.evaluate("[$('bJ').textContent,$('bV').textContent]");g.evaluate("$('bV').dispatchEvent(new PointerEvent('pointerdown'))");until("L.st!=='qb'");w(60);r=g.evaluate(S+".concat($('bJ').textContent)");ok(n+'with buttons: Give and Keep, then Juke and Dive',l==['GIVE','KEEP'] and r[2] and r[4]=='JUKE',[l,r]);c.close()
    # ---- option plays keep their own handoff ----
    c,g=page(viewport={'width':1366,'height':700});g.evaluate(SET,['R','R']);g.mouse.move(700,350);g.evaluate("a=>GO(a)",'RPO Slant');g.wait_for_timeout(60);g.keyboard.press('Space');g.wait_for_function("L.t>.3",polling=16);r=g.evaluate("[myRide(),riding(),rideKeep(1),L.rp,$('keys').innerText.includes('Keep it')]");g.mouse.click(700,350);g.wait_for_timeout(80);r2=g.evaluate("[L.st,L.rp,!!L.early,!!L.wait]");g.wait_for_function("L.st!=='qb'",polling=16);r3=g.evaluate("[L.rp,L.car===L.rb,hands(L.play)]");ok('option plays: wait and keep stay out of the way, a click gives it',r==[False,False,False,1,False] and r2[1:]==[3,True,False] and r3==[3,True,False],[r,r2,r3]);c.close()
    # ---- mouse ----
    c,g=page(viewport={'width':1366,'height':700});g.evaluate(SET,['R','R']);w=g.wait_for_timeout;g.mouse.move(700,350)
    until=lambda e:g.wait_for_function(e,polling=16,timeout=6000)
    def sn(nm='Inside Zone'):g.evaluate("a=>GO(a)",nm);w(60);g.keyboard.press('Space')
    sn();until("L.t>.2");k=g.evaluate("$('keys').innerText.replace(/\\s+/g,' ')");until("L.st!=='qb'");r=g.evaluate(S);ok('PC: do nothing, handoff on time',r[1] and r[3]<.6 and 'Keep it and run' in k,[r,k])
    sn('HB Draw');until("L.t>.2");g.mouse.click(700,350);until("L.st!=='qb'");r=g.evaluate(S);ok('PC: left click gives it early',r[1] and r[3]<.6,r)
    sn();until("L.t>.2");g.evaluate(CALM);g.mouse.down();until("L.t>.8");r0=g.evaluate("[L.st,L.wait]");g.screenshot(path='/tmp/hand_wait.png');g.mouse.up();w(60);r=g.evaluate(S);ok('PC: hold left and he waits, let go and he gives it',(r0==['qb',1] and r[1] and r[3]>.75),[r0,r])
    sn();until("L.t>.2");g.mouse.click(700,350,button='right');until("L.st!=='qb'");w(200);r=g.evaluate(S+".concat(L.me===L.qb,L.qb.dive>0)");g.screenshot(path='/tmp/hand_keep.png');ok('PC: right click keeps it, no dive',r[2] and r[4] and not r[5],r)
    sn();g.keyboard.down('w');until("L.t>.3");g.mouse.click(700,350,button='right');until("L.st!=='qb'");r=g.evaluate("L.kd");g.keyboard.up('w');ok('PC: W and right click keeps it upward',r==-1,r)
    sn();until("L.st==='run'");g.mouse.click(700,350,button='right');w(30);r=g.evaluate("L.rb.dive>0||L.rb.hur>0");w(250);g.mouse.click(700,350,button='right');w(30);ok('PC: a keep that comes a moment late is not a dive or a hurdle, a later one is',not r and g.evaluate("L.rb.dive>0||L.rb.hur>0||L.st==='dead'||L.rb.x<=M.los-3"),r)
    sn();until("L.t>.2");g.mouse.down();until("L.t>.4");g.evaluate("dispatchEvent(new Event('blur'))");until("L.st!=='qb'");r=g.evaluate(S);g.mouse.up();ok('PC: losing the window does not leave him holding it',r[3]<.65,r)
    g.evaluate("a=>GO(a)",'Dagger');w(60);g.keyboard.press('Space');until("L.t>.3");g.mouse.move(700,350);g.mouse.down();g.mouse.move(610,350,steps=4);r=g.evaluate("[!!AIM&&AIM.on,!!L.wait]");g.mouse.up();ok('PC: passing is unchanged',r==[True,False] and g.evaluate("L.st")=='air',r)
    for nm,t in (('HB Draw',.3),('HB Draw',.62),('Inside Zone',.45),('Statue of Liberty',.55)):
        sn(nm);until(f"L.t>{t}");g.screenshot(path=f"/tmp/hand_{nm.split()[0]}_{t}.png")
    print(E or '','RESULT','FAIL' if bad or E else 'PASS')
