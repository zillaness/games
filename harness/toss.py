# file: harness/toss.py | author: Sam Cao | Quick tosses to the running back behind the line (v1.40.1, Sam): a throw a little off is still caught on his feet and he keeps running; wild throws, longer throws and other receivers are as before.
from playwright.sync_api import sync_playwright
import os,re
H=os.path.dirname(os.path.abspath(__file__));SET=re.search(r'SET="""(.*?)"""',open(H+'/realism.py').read(),re.S).group(1)
# The back alone behind the line, running to the side; the ball aimed ox,oy yards from where he will be. who: the back (4) or another receiver
CH="""([ox,oy,o])=>{const r_={c:0,dive:0,down:0,v:0,n:150,jump:0};for(let i=0;i<r_.n;i++){GO('Curls','Cover 3',40);const q=L.qb,b=L.rec[o.who==null?4:o.who],e=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');q.p=Object.assign({},q.p,{skl:200});L.ag.forEach(a=>{if(a!==q&&a!==b&&!(o.eng&&a===e)){a.x=-5;a.y=a.side==='O'?1:FW-1;a.stun=99;a.eng=null;}});
 q.x=M.los-7;q.y=CY;b.x=M.los+(o.at==null?-5:o.at);b.y=CY+3;b.vx=0;b.vy=o.eng?0:6;b.eng=null;b.wp=[{x:b.x,y:CY+14}];b.wi=0;b.sc=0;if(o.eng){e.x=b.x+.8;e.y=b.y;e.eng=b;b.eng=e;e.et=0;}
 const w=o.eng?{x:b.x,y:b.y}:predict(b,.3);throwBall(w.x+ox,w.y+oy,false);const T=[L.ball.x,L.ball.y];let k=0,dv=0;while(L.st==='air'&&k++<200){const x=L.ball.x,y=L.ball.y;step(1/60,IN(0,0));if(b.dive>0)dv=1;}
 if(L.caught!==b)continue;r_.c++;if(dv)r_.dive++;r_.jump=Math.max(r_.jump,Math.hypot(b.x-L.ball.x,b.y-L.ball.y));if(b.stun>0)r_.down++;const x0=b.x,y0=b.y;for(let j=0;j<30&&L.st==='run';j++)step(1/60,IN(1,0,1));r_.v+=Math.hypot(b.x-x0,b.y-y0);}
 return{caught:r_.c/r_.n,dive:r_.dive/r_.n,down:r_.down/r_.n,ran:r_.v/Math.max(1,r_.c)};}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html'));g.evaluate(open(H+'/human.js').read());g.evaluate(SET)
    t=lambda x,y,**o:g.evaluate(CH,[x,y,o]);f=lambda r:{k:round(v,2) for k,v in r.items()}
    for n,x,y in [('right to him',0,0),('2 yards behind him',0,-2),('2 yards too far ahead',0,2),('2 yards toward the quarterback',-2,0),('2 yards upfield',2,0)]:
        r=t(x,y);ok('toss '+n+': caught on his feet and running',r['caught']>.85 and r['dive']==0 and r['down']==0 and r['ran']>1.5,f(r))
    r=t(0,-6);ok('a toss thrown nowhere near him is still incomplete',r['caught']<.1,f(r))
    r=t(0,0,eng=1);ok('a back who is blocking lets go and catches it',r['caught']>.7 and r['dive']==0,f(r))
    d=[t(0,y,at=8,who=0) for y in (4,4.5,5)];ok('receivers downfield still dive for a ball out of reach',max(x['dive'] for x in d)>.2,[f(x) for x in d])
    d=g.evaluate("""()=>{GO('Curls','Cover 3',40);const b=L.rb,q=L.qb;b.x=M.los-4;b.y=CY+6;q.x=M.los-7;q.y=CY;L.ag.forEach(a=>{if(a.side==='D'){a.x=M.los+30;}});b.vy=6;b.wp=[{x:b.x,y:CY+16}];b.wi=0;b.sc=0;L.rec.forEach(a=>{if(a!==b){a.x=M.los+20;a.wp=null;}});const w=predict(b,.35);return[0,-2,-7].map(e=>{const o=readThrow(w.x,w.y+e,false);return o.r?o.c||0:0;});}""");ok('the aiming label knows: a toss 2 yards off still reads as an easy catch',d[1]>d[0]-.08 and d[2]<d[0]-.2,[round(x,2) for x in d])
    d=g.evaluate("()=>{const o=[];for(const u of [0,1]){GO('Curls','Cover 3',40);const a=L.rb;a.x=M.los-5;a.y=CY+8;a.vx=a.vy=0;a.wp=[{x:a.x,y:a.y}];a.wi=0;a.sc=0;if(u)tossTo(a);else throwBall(a.x,a.y,true);o.push([L.air.T,Math.hypot(L.air.tx-L.qb.x,L.air.ty-L.qb.y)/ballSpeed(L.qb,true,8)]);}return o;}");ok('tosses behind the line get there much faster than a normal lob',all(x[0]<x[1]*.75 for x in d),d)
    d=g.evaluate("()=>{const r=[];for(let i=0;i<60;i++){GO('Curls','Cover 3',40);const a=L.rb,q=L.qb;q.x=M.los-7;q.y=CY;a.x=M.los-4.6;a.y=CY+1.6;a.vx=a.vy=0;a.eng=null;a.sc=0;a.pb=0;const x0=a.x;tossTo(a);let m=0,k=0,h=L.st;while((L.st==='qb'||L.st==='air')&&k++<120){step(1/60,IN(0,0));m=Math.min(m,a.x-x0);}r.push([h,m,L.car===a?a.vx:null]);}return r;}")
    c_=[x for x in d if x[2] is not None];ok('a back in front of the quarterback gets a forward shovel pass, never runs back for it and starts fast',all(x[0]=='air' for x in d) and min(x[1] for x in d)>-.3 and len(c_)>45 and min(x[2] for x in c_)>4.5,[len(c_),min(x[1] for x in d),min(x[2] for x in c_)])
    # click him and he gets the ball (v1.45, Sam), with real clicks and taps
    XY="""([who,x,y])=>{GO('Curls','Cover 3',40);const a=L.rec[who];for(let i=0;i<6;i++)step(1/60,IN(0,0));if(x!=null){a.x=M.los+x;a.y=CY+y;a.vx=a.vy=0;}if(who!==4&&x!=null){a.wp=[{x:a.x,y:a.y+6}];a.wi=0;a.rt='swing';}cam={x:M.los,y:CY,s:H/39};const b=$('cv').getBoundingClientRect();return[b.left+sx(a.x)*b.width/W,b.top+(sy(a.y)-cam.s*1.4)*b.height/H];}"""
    RUN="""()=>{const r=[L.st,!!L.tk];let k=0;while(L.st==='qb'&&k++<90)step(1/60,IN(0,0));r.push(L.st,L.air?L.air.lob:null);k=0;while(L.st==='air'&&k++<120)step(1/60,IN(0,0));r.push(L.st,L.rec.indexOf(L.car),L.hand);return r;}"""
    for kind in ('mouse','touch'):
        c=b.new_context(viewport={'width':844,'height':390},has_touch=kind=='touch',is_mobile=kind=='touch');g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html'));g.evaluate(open(H+'/human.js').read());g.evaluate(SET)
        def hit(*a):
            q=g.evaluate(XY,list(a));(g.touchscreen.tap if kind=='touch' else g.mouse.click)(*q);return g.evaluate(RUN)
        r=hit(4,-5,1.8);ok(kind+': close back takes a handoff',r[2]=='run' and r[5]==4,r)
        n=[hit(4,-5,8) for _ in range(12)];ok(kind+': back farther away gets a flat pitch',all(x[2]=='air' and not x[3] for x in n) and sum(x[5]==4 for x in n)>7,n[0])
        n=[hit(2,-6,7) for _ in range(12)];ok(kind+': so does a receiver running behind the line',all(x[2]=='air' for x in n) and sum(x[5]==2 for x in n)>7,n[0])
        r=hit(0,None,None);ok(kind+': an outside receiver on a deep route does nothing',r[2]=='qb' or not r[3],r)
        # jet sweep (Sam): click the man in motion, before the snap or just after a normal one
        JP="()=>{const o=PRE.odds,fs=PRE.fs,ju=PRE.jump;PRE.odds=1;PRE.fs=PRE.jump=0;L=null;UI.prev=null;UI.after=null;K=null;Object.assign(M,{pos:0,phase:'call',los:40,pat:0});hideCtl();lineUp(PLAYS.find(p=>p.n==='%s'),DPLAYS.find(p=>p.n==='Cover 3'));PRE.odds=o;PRE.fs=fs;PRE.jump=ju;const a=L.pre.mo.a;let k=0;while((L.pre.mo.st!==1||Math.abs(a.vy)<4||%s)&&k++<600)preTick(1/60);window.JM=a;%s;cam={x:M.los,y:CY,s:H/39};const b=$('cv').getBoundingClientRect();return[b.left+sx(a.x)*b.width/W,b.top+(sy(a.y)-cam.s*1.4)*b.height/H];}"
        JR="()=>{const v0=L.pre.jq,ph=M.phase;let k=0;while(M.phase==='pre'&&k++<240)preTick(1/60);const t0=k;let v=0;while(L.st==='qb'&&k++<400){step(1/60,IN(0,0));}v=Math.hypot(JM.vx,JM.vy);const y=JM.y-L.qb.y,r=[ph,!!v0,L.st,L.car===JM,L.t,v,!!L.play.run];const x0=M.los;while(L.st==='run'&&k++<1200)step(1/60,IN(1,0,1));r.push(L.res?L.res.x-x0:null);return r;}"
        def jet(n,cond='false',then='0'):
            q=g.evaluate(JP%(n,cond,then));(g.touchscreen.tap if kind=='touch' else g.mouse.click)(*q);return g.evaluate(JR)
        for n in ('Flood','Smash','Bubble Screen','HB Draw','PA Post','Stretch'):
            r=[jet(n) for _ in range(6)];ok(kind+': '+n+', click the man in motion and he takes it at full speed',all(x[1] and x[2]=='run' and x[3] and x[5]>5 for x in r),[round(z,1) if isinstance(z,float) else z for z in r[0]]+['avg',round(sum(x[7] or 0 for x in r)/6,1)])
        r=[jet('Smash',"jetLeft(a,Math.sign(a.vy))>5","doSnap();for(let i=0;i<6;i++)step(1/60,IN(0,0))") for _ in range(6)];ok(kind+': snapped first, then clicked while he is still running across',all(x[0]=='live' and x[2]=='run' and x[3] for x in r),r[0])
        # options (Sam): give it early, and still give it after pulling the ball out to throw
        OP="""([n,pull])=>{GO(n,'Cover 3',40);for(let i=0;i<14;i++)step(1/60,IN(0,0));if(pull){rpoPull();for(let i=0;i<8;i++)step(1/60,IN(0,0));}const a=n==='RPO Bubble'?L.rec[2]:L.rb;cam={x:M.los,y:CY,s:H/39};const b=$('cv').getBoundingClientRect();return[b.left+sx(a.x)*b.width/W,b.top+(sy(a.y)-cam.s*1.4)*b.height/H];}"""
        def opt(*a):
            q=g.evaluate(OP,list(a));(g.touchscreen.tap if kind=='touch' else g.mouse.click)(*q);return g.evaluate(RUN)
        r=opt('RPO Slant',0);ok(kind+': option, click the back and he has it at once',r[2]=='run' and r[5]==4,r)
        n=[opt('RPO Slant',1) for _ in range(10)];ok(kind+': option, pulled it but want to run: click the back and he still gets it',sum(x[5]==4 for x in n)>7,n[0])
        n=[opt('RPO Bubble',0) for _ in range(10)];ok(kind+': option, click the screen receiver and he gets it',sum(x[5]==2 for x in n)>7,n[0])
        c.close()
    # a click with a hand that is not perfectly still, on a big screen (Sam: clicking the back was not forgiving, v1.66)
    c=b.new_context(viewport={'width':1600,'height':900});g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html'));g.evaluate(open(H+'/human.js').read());g.evaluate(SET)
    def press(play,off,mv,btn='left',wait=0):
        x,y,s=g.evaluate("(n)=>{GO(n,'Cover 3',40);AIM=null;PC=true;M.phase='live';for(let i=0;i<18;i++)step(1/60,IN(0,0));cam={x:M.los,y:CY,s:H/39};return[sx(L.rb.x),sy(L.rb.y)-cam.s*1.4,cam.s];}",play);y+=off*s;g.mouse.move(x,y);g.mouse.down(button=btn)
        for i in (1,2,3):g.mouse.move(x-mv*i/3,y)
        if wait:g.wait_for_timeout(wait);g.mouse.move(x-mv+1,y)
        g.evaluate("()=>{if(AIM&&AIM.on)rpoPull();}");g.mouse.up(button=btn)
        return g.evaluate("()=>{const th=L.st==='air'&&!L.air.toss;let k=0;while(L.st==='qb'&&k++<60)step(1/60,IN(0,0));while(L.st==='air'&&k++<200)step(1/60,IN(0,0));return[th,L.car===L.rb];}")
    for play in ('Curls','RPO Slant'):
        for n,a in (('3.5 yards off',(3.5,0)),('moving 30 pixels',(0,30)),('with the right button',(0,10,'right'))):
            r=[press(play,*a) for _ in range(12)];ok('big screen, '+play+', click '+n+': he gets it',sum(x[1] for x in r)>9 and not any(x[0] for x in r),sum(x[1] for x in r))
        r=[press(play,0,-120) for _ in range(6)];ok('big screen, '+play+', a real drag from the back is still a throw',all(x[0] for x in r),r[0])
        r=[press(play,0,-60,'left',400) for _ in range(3)];ok('big screen, '+play+', a slow short drag is still a throw',all(x[0] for x in r),r[0])
    c.close()
    print('errors',E);print('RESULT','PASS' if not bad and not E else 'FAIL')
