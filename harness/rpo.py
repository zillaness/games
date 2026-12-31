# Run-pass options with real touches and real mouse input: wait = handoff, pull back = he keeps it and throws, late pulls, resting thumbs, flags, the computer's read, and what each choice is worth.
from playwright.sync_api import sync_playwright
SET="([d,h])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h,dirO:d},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');[12,3].forEach(i=>G.teams[i].ros.forEach(p=>{p.spd=p.pow=p.skl=p.iq=75;p.tr=-1;}));kick0(3,1,()=>{});A.recv('1');UI.after=null}"
GO="([n,up,def,los])=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;AIM=null;SW=null;JOY=null;M.phase='call';M.pat=0;M.ban=null;M.pos=0;M.los=los||40;M.down=1;M.ltg=M.los+10;M.clk=90;M.q=1;M.run=0;M.hot={};M.ro=0;M.wx={t:'clear',x:0,y:0,w:0};G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));UI.flip=false;lineUp(PLAYS.find(x=>x.n===n),def?DPLAYS.find(x=>x.n===def):cpuDef0());if(up!=null)L.up=up;}"
LIB="""()=>{window.requestAnimationFrame=()=>0;drawMatch=()=>{};hud=()=>{};window.lead=r=>{const q=L.qb;let T=.4,w;for(let i=0;i<4;i++){w=predict(r,T);T=Math.max(.25,Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,10));}return w;};
 // pol: give, throw, read. at: when the ball comes out
 window.PL=(n,up,pol,at)=>{GO([n,up]);M.phase='live';snap();let k=0;while(L.st!=='dead'&&k++<900){if(L.rp===1&&L.t>=.75&&(pol==='throw'||pol==='read'&&(L.key.vx<-2.2||L.key.x<M.los+2)))rpoPull();if(L.st==='qb'&&L.rp===2&&L.t>=(at||1.05)){const w=lead(L.rec.find(r=>r.role===L.play.q));throwBall(w.x,w.y,false);}step(1/60,{jx:0,jy:0,dash:L.st==='run'});}return L.res;};
 window.AV=(n,up,pol,N)=>{let y=0;for(let i=0;i<N;i++){const r=PL(n,up,pol);y+=r.t==='inc'||r.t==='int'?0:Math.min(20,r.x-M.los);}return y/N;};1}"""
# the control checks need the handoff to happen, and about 1 in 20 is blown up by a lineman first, so the linemen are held back there. The balance checks further down play them for real
HOLD="L.ag.forEach(a=>{if(a.role==='DL')a.stun=2;});1"
SNAP="doSnap();"+HOLD
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(**k):
        c=b.new_context(**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');g.evaluate("window.GO="+GO+";0");return c,g
    S="[L.st,L.rp,L.car===L.rb,L.air?L.air.pk>2.05+L.air.d*.1:null,L.rb.juke>0||L.rb.dive>0||L.rb.spin>0]"
    # ---- phone: both hands and both directions ----
    for h,d in (('R','L'),('L','R'),('R','R')):
        c,g=page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);g.evaluate(SET,[d,h]);f=1 if d=='R' else -1;X=600 if h=='R' else 240;X2=844-X;w=g.wait_for_timeout;n=h+' thumb, going '+d+': '
        T=lambda t,*pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        until=lambda e:g.wait_for_function(e,polling=16,timeout=6000)
        def snap_(nm='RPO Slant',up=None):g.evaluate("a=>GO(a)",[nm,up,'Cover 3']);w(60);g.evaluate(SNAP)
        snap_(up=False);w(120);hint=g.evaluate("$('hint').textContent")
        if h=='R' and d=='L':
            until("L.t>.7");g.screenshot(path='/tmp/rpo_mesh.png')
        until("L.st!=='qb'");r=g.evaluate(S);ok(n+'do nothing and it is a handoff',r[0]=='run' and r[1]==3 and r[2] and 'hand off' in hint,[r,hint])
        snap_(up=True);until("L.t>.6");T('touchStart',(1,X,200));T('touchMove',(1,X-f*30,204));T('touchMove',(1,X-f*70,206));w(80);r=g.evaluate("[L.st,L.rp,!!AIM&&AIM.on]")
        if h=='R' and d=='L':g.screenshot(path='/tmp/rpo_pull.png')
        T('touchEnd');w(40);q=g.evaluate(S);ok(n+'pull back and he keeps it, let go and he throws',r==['qb',2,True] and q[0]=='air' and q[3]==False,[r,q])
        snap_(up=True);until("L.t>.4");T('touchStart',(2,X2,330));T('touchEnd');w(40);a=g.evaluate("[UI.lob,L.rp]");ok(n+'a tap on the steering side swaps to a lob without pulling it',a==[True,1],a)
        snap_(up=False);until("L.t>.4");T('touchStart',(1,X,200));T('touchMove',(1,X+3,202));until("L.st==='run'");w(60);r=g.evaluate("[L.rp,inp.dash,!!SW]");T('touchEnd');ok(n+'a resting thumb hands off and then sprints',r==[3,True,True],r)
        snap_(up=False);until("L.t>.1");T('touchStart',(1,X,200));T('touchMove',(1,X+3,202));T('touchEnd');until("L.st!=='qb'");r=g.evaluate("[L.rp,L.car===L.rb,L.gv,L.rb.juke>0||L.rb.dive>0||L.rb.spin>0]");ok(n+'a tap hands it off right away',r[0]==3 and r[1] and r[2]<.5 and not r[3],r)
        snap_(up=True);until("L.t>.1");T('touchStart',(1,X,200));T('touchMove',(1,X-f*70,206));w(60);T('touchMove',(1,X-f*4,201));w(30);T('touchEnd');w(30);r=g.evaluate("[L.rp,!!L.early]");ok(n+'a pull taken back is not a handoff',r==[2,False],r)
        for nm in('RPO Slant','Statue of Liberty'):
            snap_(nm,False);until("L.t>.15");q=g.evaluate("[sx(L.rb.x),sy(L.rb.y)-cam.s*1.4]");T('touchStart',(3,q[0],q[1]));T('touchEnd');until("L.st!=='qb'");r=g.evaluate("[L.rp,L.gv,!!UI.lob]");ok(n+nm+': a tap on the back himself gives it to him',r[0]==3 and r[1]<.55 and not r[2],r)
        snap_('Statue of Liberty',False);until("L.t>.15");T('touchStart',(1,X,200));T('touchMove',(1,X-f*30,204));T('touchMove',(1,X-f*70,206));w(80);T('touchEnd');w(40);r=g.evaluate("[L.rp,L.st]");ok(n+'Statue of Liberty is a real throw if you pull back',r==[2,'air'],r)
        g.evaluate("a=>GO(a)",['Slants',None,'Cover 3']);w(60);g.evaluate(SNAP);until("L.t>.3");q=g.evaluate("[sx(L.rb.x),sy(L.rb.y)-cam.s*1.4]");l0=g.evaluate("!!UI.lob");T('touchStart',(3,q[0],q[1]));T('touchEnd');w(40);r=g.evaluate("[L.st,!!mesh()]");ok(n+'on an ordinary pass a tap on the back is harmless',r==['qb',False] or r[0]=='air',r);g.evaluate("UI.lob=0")
        snap_(up=False);until("L.st==='run'");T('touchStart',(1,X,200));T('touchMove',(1,X-f*20,196));T('touchMove',(1,X-f*40,180));T('touchMove',(1,X-f*60,170));w(20);r=g.evaluate(S);T('touchEnd');ok(n+'a pull just too late is not a spin or a dive',r[0]=='run' and r[4]==False,r)
        snap_(up=False);until("L.st==='run'");T('touchStart',(1,X,200));[T('touchMove',(1,X-f*d_,201)) for d_ in (20,40,60)];T('touchEnd');w(40);r=g.evaluate("[L.rp,!!(L.res&&L.res.slide),L.t-L.gv]");ok(n+'a straight pull just too late is not a slide',r[0]==3 and (not r[1] or r[2]>.3),r)
        snap_(up=False);until("L.t>.3");T('touchStart',(2,X2,200));T('touchMove',(2,X2,160));y0=g.evaluate("L.qb.y");w(300);r=g.evaluate("[L.rp,Math.abs(L.qb.y-CY)]");until("L.st==='run'");w(350);v=g.evaluate("L.rb.vy");T('touchEnd');ok(n+'steering early waits for the back, then steers him',r[1]<1 and v<-1,[r,v])
        if h=='R' and d=='L':
            g.evaluate("a=>GO(a)",['RPO Bubble',None,'Cover 3']);w(400);g.screenshot(path='/tmp/rpo_pre.png');g.evaluate("()=>{L=null;M.phase='call';UI.form='Gun';G.opt.pk=0;hideCtl();offPanel();$('cards').scrollLeft=9999}");w(200);g.screenshot(path='/tmp/rpo_cards.png')
        c.close()
    # ---- PC ----
    for d in 'LR':
        c,g=page(viewport={'width':1366,'height':700});g.evaluate(SET,[d,'R']);g.evaluate("setPC(true)");w=g.wait_for_timeout;f=1 if d=='R' else -1;until=lambda e:g.wait_for_function(e,polling=16,timeout=6000);keys=lambda:g.evaluate("$('keys').innerText.replace(/\\s+/g,' ')")
        for btn,lob in (('left',False),('right',True)):
            g.evaluate("a=>GO(a)",['RPO Slant',True,'Cover 3']);w(60);g.keyboard.press('Space');g.evaluate(HOLD);until("L.t>.5");k=keys();g.mouse.move(700,350);g.mouse.down(button=btn);w(30);a=g.evaluate("L.rp");g.mouse.move(700-f*90,356,steps=4);w(60);r=g.evaluate("[L.rp,AIM&&AIM.on]");g.mouse.up(button=btn);q=g.evaluate(S);ok(f'PC {d}: {btn} drag pulls it and throws a '+('lob' if lob else 'bullet'),a==1 and r==[2,True] and q[0]=='air' and q[3]==lob and 'Hand off' in k,[a,r,q,k])
        g.evaluate("a=>GO(a)",['RPO Slant',False,'Cover 3']);w(60);g.keyboard.press('Space');g.evaluate(HOLD);until("L.st==='run'")
        for btn in ('left','right'):g.mouse.click(700,300,button=btn)
        r=g.evaluate(S+".concat(L.t-L.gv<.3)");ok(f'PC {d}: a click just too late is not a juke or a dive',r[4]==False or not r[5],r)
        for b_,want in(('left',True),('right',False)):
            g.evaluate("a=>GO(a)",['RPO Slant',False,'Cover 3']);w(60);g.keyboard.press('Space');g.evaluate(HOLD);until("L.t>.1");k=keys();g.mouse.click(700,300,button=b_);until("L.st!=='qb'");r=g.evaluate("[L.rp,L.gv]");ok(f'PC {d}: a {b_} click '+('hands it off right away' if want else 'does not'),r[0]==3 and (r[1]<.5)==want and 'Hand off now' in k,r)
        g.evaluate("a=>GO(a)",['RPO Slant',False,'Cover 3']);w(60);g.keyboard.press('Space');g.evaluate(HOLD);until("L.st==='run'");w(500);g.mouse.click(700,300);ok(f'PC {d}: after that the clicks work as usual',g.evaluate("L.st!=='run'||L.rb.juke>0||L.rb.spin>0"));c.close()
    # ---- rules, the computer, numbers ----
    c,g=page(viewport={'width':844,'height':390});g.evaluate(SET,['R','R']);g.evaluate(LIB)
    r=g.evaluate("()=>{const f=(at,fl)=>{let n=0,t=0;G.opt.flags=fl;for(let i=0;i<120;i++){PL('RPO Glance',true,'throw',at);if(L.air)t++;if(L.fp&&L.fp.side==='O')n++;}return n/Math.max(1,t);};const a=[f(1.15,1),f(2,1),f(2,0)];G.opt.flags=0;return a}");ok('throw on time: no flag. Hold it: linemen downfield, only with penalties on',r[0]<.05 and r[1]>.3 and r[2]==0,r)
    r=g.evaluate("()=>{G.opt.flags=1;for(let i=0;i<200;i++){PL('RPO Glance',true,'throw',2);if(L.fp&&L.fp.side==='O'&&L.air)break;}const n=L.flag&&L.flag.n;L.flag.dec=true;advance();const a=[n,M.los,M.down,M.phase];G.opt.flags=0;return a}");ok('the flag is 5 yards and the down again',r==['Ineligible man downfield',35,1,'call'],r)
    r=g.evaluate("()=>{let n=0;for(let i=0;i<100;i++){PL('RPO Slant',true,'throw',9);if(L.res.t==='sack')n++;}return n/100}");ok('never throwing it is a sack',r>.85,r)
    r=g.evaluate("""()=>{const o={up:[0,0],stay:[0,0]};const c0=UI.coach;for(let i=0;i<240;i++){const up=i%2===0;GO(['RPO Slant',up]);M.phase='live';snap();while(L.st==='qb'&&L.rp===1){qbAI(1/60);if(L.rp===1)step(1/60,null);}const k=o[up?'up':'stay'];k[0]++;if(L.rp===2)k[1]++;}return[o.up[1]/o.up[0],o.stay[1]/o.stay[0]]}""");ok('the computer reads the linebacker, and is sometimes wrong',.75<r[0]<1 and 0<r[1]<.3,r)
    r=g.evaluate("""()=>{const res={};let stuck=0;for(let i=0;i<300;i++){GO([PLAYS.filter(p=>p.rpo)[i%5].n,null]);M.pos=i%2;setup(PLAYS.filter(p=>p.rpo)[i%5],cpuDef0(),i%3===0);M.phase='live';snap();let k=0;while(L.st!=='dead'&&k++<1500){qbAI(1/60);step(1/60,null);}if(L.st!=='dead')stuck++;else res[L.res.t]=(res[L.res.t]||0)+1;}return[stuck,res]}""");ok('300 computer-run options, both sides, all end',r[0]==0 and (r[1].get('sack',0)<30),r)
    r=g.evaluate("""()=>{let gv=0,no=0,key=0;for(let i=0;i<300;i++){GO(['Statue of Liberty',null]);if(L.key||L.up)key++;M.phase='live';snap();let k=0,t=null;while(L.st!=='dead'&&k++<900){step(1/60,{jx:0,jy:0,dash:L.st==='run'});if(t==null&&L.st==='run')t=L.t;}gv=Math.max(gv,t||9);if(L.res.x<=M.los)no++;}return[gv,no/300,key]}""");ok('Statue of Liberty left alone is a quick run that usually gains',r[0]<.6 and r[1]<.25 and r[2]==0,r)
    N=160;v={k:g.evaluate("([N,u,p])=>PLAYS.filter(p=>p.rpo&&!p.sell).reduce((s,q)=>s+AV(q.n,u,p,N),0)/4",[N*(3 if a[0] is None and a[1]!='give' else 1)]+a) for k,a in dict(give_up=[True,'give'],throw_up=[True,'throw'],give_stay=[False,'give'],throw_stay=[False,'throw'],always_give=[None,'give'],always_throw=[None,'throw'],read=[None,'read']).items()};v={k:round(x,1) for k,x in v.items()}
    ok('he runs up: the throw is worth much more. He stays: the handoff is',v['throw_up']>v['give_up']+2.5 and v['give_stay']>v['throw_stay']+1,v);ok('reading him beats always doing the same',v['read']>max(v['always_give'],v['always_throw'])+.3,'yards a play, capped at 20')
    r=g.evaluate("()=>{const f=ro=>{let n=0;for(let i=0;i<600;i++){GO(['RPO Slant',null,'Cover 3']);M.ro=ro;rpoSet();if(L.up)n++;}return n/600};return[f(-3),f(0),f(3)]}");ok('he leans against what you keep doing',r[0]<r[1]-.12<r[2]-.24,r)
    r=g.evaluate("()=>{M.down=3;M.los=40;M.ltg=52;const a=Array.from({length:400},()=>cpuOff()).some(p=>p.rpo);M.down=1;M.ltg=50;M.q=1;M.clk=90;return[a,Array.from({length:600},()=>cpuOff()).some(p=>p.rpo)]}");ok('the computer calls them, but not on third and long',r==[False,True],r)
    r=g.evaluate("()=>{GO(['RPO Slant',null,'Cover 3']);const a=L;UI.dp=DPLAYS[0];realign(PLAYS.find(p=>p.n==='RPO Bubble'),DPLAYS[0],true,1);const b=[L.rp,L.ag.includes(L.key),L.key.p.pos];realign(PLAYS.find(p=>p.n==='Dagger'),DPLAYS[0],false,1);return[...b,!!L.rp]}");ok('audibles into and out of an option',r==[1,True,'LB',False],r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
