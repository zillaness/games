# Live kickoffs with real touches: when they happen, both sides of the play, every ending, and all the ways to leave one halfway.
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,*pt:(cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(pt)]}),g.wait_for_timeout(40));ev=g.evaluate
    ev("""()=>{window.start=(recv,mode,o)=>{unmodal();setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF[mode||'dynasty'],{flags:0,inj:0},o||{});L=null;K=null;newLeague(12,mode||'dynasty');kick0(13,1,()=>{});A.recv(String(recv));};
      window.adv=t=>{for(let i=0;i<t*60;i++)tick(1/60)};window.where=()=>[M.phase,K&&K.kind,!!L&&!!L.ko,M.pos];
      window.kclean=s=>{start(1);L=null;K=null;UI.after=null;UI.wait=0;hideCtl();unmodal();M.wx={t:'clear',x:0,y:0,w:0};M.std='open';M.bn=[{},{}];M.q=1;M.ot=0;M.sc=[0,0];M.clk=80;M.ban=null;M.banShow=0;M.phase='call';koDue(s);};
      // a live kickoff from side s that comes down at lx, ly yards off the middle
      window.live_=(s,lx,prep,ly)=>{kclean(s);const q=Object.assign({},kicker(teamOf(s),'K'),{pow:75,skl:80,tr:-1,inj:0,fill:1});koRun({s,p:q,f:flight(40,koLeg(q),0,0,0),at:.9,head:5.5});L.fl.k=(L.fl.x0-lx)/(L.fl.x0-L.fl.lx);L.fl.lx=lx;if(ly)L.fl.ly=CY+ly;if(prep)prep(L);};
      window.alone=()=>L.ag.forEach(a=>{if(a!==L.rt&&a!==L.me){a.x=a.side==='D'?105:100;a.eng=null;a.stun=99;}});
      window.rest=()=>{let n=0;const l=L;while(L===l&&l.st!=='dead'&&n++<2400)tick(1/60);const b=M.ban&&M.ban.slice(),t=l.res&&l.res.t;let m=0;while(L===l&&m++<600)tick(1/60);return{t,ban:b,pos:M.pos,los:M.los,down:M.down,sc:M.sc.slice(),phase:M.phase,clk:M.clk}};}""")
    # when they happen
    r=ev("start(1),where()");ok('you receive: they kick off to you, live',r==['live',None,True,0],r);r=ev("start(0),where()");ok('you defer: you kick off',r==['kick','ko',False,0],r)
    for m in['quick','run']:
        r=ev(f"start(1,'{m}'),where()");ok('also in '+m,r==['live',None,True,0],r)
    r=ev("[[1,{kick:0}],[1,{ret:0}],[1,{off:'skip'}],[0,{ko:0}],[0,{kick:0,ret:1}]].map(([v,o])=>{start(v,'dynasty',o);const w=where();return !w[1]&&!w[2]&&w[0]!=='ko'&&(o.off||M.los>=18&&M.los<=34)})");ok('each kind can be skipped, and automatic kicking skips both until Returns is picked',all(r),r)
    r=ev("[{dfn:'skip'},{kick:0,ret:1},{ko:0}].map(o=>{start(1,'dynasty',o);return where()})");ok('returns still come up with Defense on Skip, with automatic kicking, and with your kickoffs skipped',r==[['live',None,True,0]]*3,r)
    r=ev("""(()=>{const go=(o)=>{const c={live:0,dice:0,bad:0,ban:''};for(let i=0;i<60;i++){start(0,'dynasty',Object.assign({dfn:'skip',ko:0},o));UI.after=null;hideCtl();L=K=null;M.pos=1;M.los=30;M.pat=0;M.q=1;M.clk=100;M.phase='call';M.ban=null;const a=M.sc[1];route();const punt=M.ban||$('ban').textContent;if(/punt/i.test(String($('ban').textContent))){let n=0;while(!L&&n++<400&&M.phase==='pret'||UI.after&&!L&&n++<400)tick(1/60);if(L&&L.ret&&!L.ko&&L.me===L.rt){c.live++;const r=rest();if(!r.t||(r.pos!==0&&r.t!=='lost'&&r.t!=='td'))c.bad++;}else c.dice++;}}return c};return[go({}),go({ret:0})]})()""");ok('Defense on Skip: a drive that ends in a punt is punted to you, unless returns are skipped',r[0]['live']>5 and r[0]['dice']==0 and r[0]['bad']==0 and r[1]['live']==0 and r[1]['dice']>5,r)
    r=ev("[0,1].map(f=>{kclean(0);M.first=f;M.phase='call';M.pos=1;M.los=50;M.q=2;M.clk=0;checkQ();return[M.phase,M.ks,M.q,M.note]})");ok('the second half starts with one, the other way round',r==[['ko',0,3,'Halftime'],['ko',1,3,'Halftime']] ,r)
    r=ev("(()=>{kclean(0);M.phase='call';M.pos=0;M.los=80;M.pat=1;kickDone(true,true,33);const a=[M.phase,M.ks,M.sc[0]];kclean(1);M.phase='call';M.pos=1;M.los=80;kickDone(true,false,30);return[a,[M.phase,M.ks,M.sc[1]]]})()");ok('after an extra point and after their field goal',r==[['ko',0,1],['ko',1,3]],r)
    r=ev("(()=>{kclean(0);M.phase='call';M.q=4;kickoff(0);const a=M.phase;hideCtl();M.phase='kchoice';A.deep();return[a,...where()]})()");ok('late in the game you choose, and Kick deep is live',r==['kchoice','kick','ko',False,0],r)
    r=ev("(()=>{const o=[];for(const[q,sc]of[[1,[7,0]],[2,[7,0]],[3,[7,0]],[4,[7,0]],[4,[7,7]]]){kclean(0);M.phase='call';M.q=q;M.clk=0;M.first=0;M.sc=sc.slice();kickoff(1);o.push([M.phase,M.q,M.ks])}return o})()");ok('a score as the quarter runs out ends the quarter first',[x[:2] for x in r]==[['ko',2],['ko',3],['ko',4],['final',5],['ko',5]] and [x[2] for x in r[:3]]==[1,0,1],r)
    r=ev("(()=>{kclean(1);M.phase='call';M.auto=true;kickoff(1);const p=M.phase;M.auto=false;return p})()");ok('simulated games still roll it',r=='call',r)
    # your kick
    ev("kclean(0);route()");ok('no snap and no rush',ev("K.df.length")==0)
    r=ev("[28,33,38,44,50,57].map(a=>{K.ang=a;const q=koRead();return[q.yd,q.T]})");ok('lower goes farther, higher hangs longer',all(b_[0]<a_[0] and b_[1]>a_[1] for a_,b_ in zip(r[2:],r[3:])) and r[0][0]>=r[2][0] and r[1][0]>r[2][0],r);print('   ',r)
    r=ev("K.az=.3;K.ang=40;koRead().oob");ok('aimed at the sideline it says out of bounds',r);ev("K.az=0;K.ang=KO.start")
    T('touchStart',(500,150));ok('touching starts the aim',ev("K.st")=='aim');T('touchMove',(500,190));a=ev("K.ang");T('touchMove',(500,110));d=ev("K.ang");ok('dragging aims, inside its limits',a!=d and all(28<=x<=58 for x in(a,d)),[a,d]);ev("K.ang=40;K.az=0")
    T('touchEnd');r=ev("(()=>{let n=0;while(K&&n++<300)tick(1/60);return[...where(),L.me.side,L.ag.filter(a=>a.side==='D').length,L.ag.filter(a=>a.side==='O').length,new Set(L.ag.map(a=>a.p)).size]})()");ok('letting go kicks it, and you cover: 11 on 11, nobody twice',r==['live',None,True,1,'D',11,11,22],r)
    c0=ev("M.clk");ev("adv(1)");ok('the clock waits until somebody has the ball',ev("M.clk")==c0 and ev("L.st")=='punt')
    T('touchStart',(120,280));T('touchMove',(80,280));x0=ev("L.me.x");ev("adv(.8)");ok('the stick moves your man',ev("L.me.x")<x0-1.5);T('touchEnd');m=ev("L.ag.indexOf(L.me)");T('touchStart',(700,250));T('touchEnd');ok('a tap switches men',ev("L.ag.indexOf(L.me)")!=m)
    r=ev("rest()");ok('then they have the ball, first down',r['phase']in('call','pat') and (r['pos']==1 or r['t']=='lost') and r['down']==1,r)
    ev("kclean(0);route()");g.keyboard.press('Space');g.keyboard.press('Space');r=ev("(()=>{let n=0;while(K&&n++<300)tick(1/60);return L&&Math.abs(L.fl.ly-CY)})()");ok('on a computer, Space twice kicks it straight',r is not None and r<6,r);ev("setPC(false)")
    # through the uprights (Sam): possible, worth nothing, still a touchback
    ev("""()=>{let RB=null;const r0=route;route=()=>{if(M.ban)RB=M.ban.slice();r0()};window.kothruTest=(pow,ang,az,w,sd)=>{kclean(sd||0);M.wx={t:'clear',x:w||0,y:0,w:Math.abs(w||0)};route();K.p=Object.assign({},K.p,{pow,skl:80,tr:-1,inj:0,fill:1});K.ang=ang;K.az=az;K.st='aim';strike();let n=0,far=0,lab=[];while(K&&n++<1500){tick(1/60);if(K&&K.st==='fly'&&K.t<.05)K.hook=0;if(K&&K.res==='good')lab.push(koOops()?'off':'up');if(K&&K.far){far=1;if(n%5===0)drawKick()}}const b=RB;return{far,live:!!L,ban:b,sc:M.sc.slice(),pos:M.pos,los:M.los,down:M.down,clk:M.clk,phase:M.phase,lab:[...new Set(lab)]}}}""")
    r=ev("(()=>{delete got.kothru;const r=kothruTest(70,32,0);r.got=!!got.kothru;return r})()");ok('an average leg can put a kickoff through the uprights: no points, a touchback, their ball, no time gone',r['far'] and 'good' in r['ban'][0] and r['sc']==[0,0] and r['pos']==1 and r['los']==25 and r['down']==1 and r['clk']==80 and r['got'],r)
    ok('the officials signal it, then take it back',r['lab']==['up','off'],r['lab'])
    r=ev("[kothruTest(70,32,.06),kothruTest(56,32,0),kothruTest(53,32,0),kothruTest(62,32,0,14)]");ok('wide, short and wind: only the good one says so, all of them touchbacks',['good' in x['ban'][0] for x in r]==[False,False,False,True] and all(x['los']==25 and x['pos']==1 and x['sc']==[0,0] for x in r),[x['ban'] for x in r])
    r=ev("[kothruTest(92,38,0),kothruTest(70,40,0)]");ok('a normal kickoff is the same live play as before',all(x['live'] and not x['far'] for x in r),r)
    r=ev("(()=>{const o=[];for(let i=0;i<40;i++){kclean(0);M.wx={t:'clear',x:0,y:0,w:0};route();K.ang=32;K.az=.0383;K.st='aim';K.p=Object.assign({},K.p,{pow:85,skl:99,tr:-1,inj:0});strike();let n=0,d=0;while(K&&n++<1500){tick(1/60);if(K&&K.dk)d=1}if(d)o.push([M.log[0],M.los,M.sc.join()])}return o})()");ok('off the iron works too',len(r)>3 and all(x[1]==25 and x[2]=='0,0' for x in r),r[:4])
    r=ev("(()=>{live_(1,-14,L=>{L.fl.up=true});return rest()})()");ok('theirs through the uprights is worth nothing too',r['t']=='tb' and 'good' in r['ban'][0] and r['sc']==[0,0] and r['los']==25 and r['pos']==0,r)
    # the Kickoff camera setting (Sam): follow the ball, then cut to the field before the catch
    ev("""()=>{window.folK=(cam_,ang,az,stop)=>{kclean(0);G.opt.kcam=cam_;route();K.ang=ang;K.az=az||0;K.st='aim';K.p=Object.assign({},K.p,{pow:75,skl:80,tr:-1,inj:0,fill:1});strike();let n=0,fol=0;while(K&&n++<900){tick(1/60);if(K&&K.fol){fol++;drawKick();if(stop&&fol===stop)return{fol}}}return{fol,L:!!L&&L.st,left:L&&L.fl.T-L.fl.t,me:!!L&&!!L.me&&L.me.side==='D'&&!L.me.eng&&L.me!==L.pn,auto:!!M.auto,men:L&&L.ag.length,cov:L&&L.ag.filter(a=>a.side==='D'&&a!==L.pn).reduce((s,a)=>s+a.x,0)/10,nan:L&&L.ag.some(a=>isNaN(a.x+a.y))}}}""")
    r=ev("folK(1,42)");ok('follow the ball: it cuts to the field with time to cover, and you have a free man',r['fol']>40 and r['L']=='punt' and 1.3<r['left']<1.6 and r['me'] and not r['auto'] and r['men']==22 and not r['nan'],r)
    r=ev("folK(0,42)");ok('off, nothing changes',r['fol']==0 and r['L']=='punt' and r['left']>2.4,r)
    r=ev("(()=>{delete G.opt.kcam;kclean(0);return koCam()})()");ok('off unless picked',r is False,r)
    r=ev("(()=>{const at=c=>{let s=0;for(let i=0;i<25;i++){folK(c,42);M.auto=true;L.me=null;while(L.fl.t<L.fl.T-.1&&L.st==='punt')step(1/60,{jx:0,jy:0});M.auto=false;s+=L.ag.filter(a=>a.side==='D'&&a!==L.pn).reduce((q,a)=>q+a.x,0)/10}return s/25};return[at(1),at(0)]})()");ok('the coverage is as far down the field either way',abs(r[0]-r[1])<1.5,r)
    ev("folK(1,42,0,20)");T('touchStart',(120,250));r=ev("[!K,!!L&&L.st,L&&L.fl.T-L.fl.t,!!JOY]");T('touchMove',(80,250));x0=ev("L.me.x");ev("adv(.6)");ok('a touch cuts right away, and the same thumb steers',r[0] and r[1]=='punt' and r[2]>1.8 and r[3] and ev("L.me.x")<x0-1,r);T('touchEnd')
    ev("folK(1,42,0,20)");g.keyboard.press('Space');r=ev("[!K,!!L&&L.st]");ok('so does Space',r==[True,'punt'],r);ev("setPC(false)")
    r=ev("(()=>{const o=[];for(const az of[.3,-.3,.12]){const q=folK(1,38,az);o.push([q.L,L.fl.oob,rest().t])}return o})()");ok('out of bounds and corners work',[x[1] for x in r]==[True,True,False] and r[0][2]==r[1][2]=='kob',r)
    r=ev("(()=>{kclean(0);G.opt.kcam=1;const a=kothruTest(92,32,0);G.opt.kcam=0;return a})()");ok('through the uprights still plays out with it on',r['far'] and 'good' in r['ban'][0] and r['los']==25,r)
    # Sam: on a touchback he takes a knee, he doesn't fall
    KN="""(s,mode)=>{for(let j=0;j<200;j++){kclean(s);route();if(s===0){K.ang=34;K.az=0;K.st='aim';strike();let n=0;while(K&&n++<900)tick(1/60);}if(!L)continue;let n=0;while(L&&L.st==='punt'&&n++<900){if(mode==='fair'&&L.fl.t>.5&&!L.fc)L.fc=L.t||.01;tick(1/60);}if(!L||L.st!=='dead'||!L.car||!(mode==='fair'?L.res.fair:L.res.knee)||mode==='deep'&&L.res.t!=='tb')continue;const o=[];for(let i=0;i<70&&L;i++){o.push(poseOf(L.car).n);tick(1/60);}return[...new Set(o)].concat('last:'+o.at(-1))}return null}"""
    ev("window.KN="+KN+";0")
    for s,who in((1,'you'),(0,'the computer')):
        r=ev(f"KN({s},'knee')");ok('a touchback caught by '+who+': down on one knee, never on his back',r and r[-1]=='last:knee' and not set(r)&{'hit','fall','back','face','dive2'},r)
    r=ev("KN(1,'fair')");ok('a fair catch: he stays on his feet',r and r[-1]=='last:hold' and not set(r)&{'hit','fall','back','face','dive2','knee'},r)
    # safeties: only when he had it in the field and it went back into his own end zone
    ev("""()=>{window.saf=(s,o)=>{live_(s,o.lx,null,0);alone();const u=L.rt,l=L;L.fl.t=L.fl.T;L.st='run';L.car=u;L.ct=L.t;L.ez=o.lx<=0;u.x=o.lx;u.y=CY;L.start=ballX(u);if(o.muff){L.ez=false;}
      const at=x=>{u.x=x;u.vx=0;if(L.st==='run')step(1/60,null);};(o.via||[]).forEach(at);
      if(o.loose!=null){popOut(u,null,o.muff?1:0);Object.assign(L.ro,{x:o.loose,y:o.side?-.1:CY,z:0,vx:0,vy:0,vz:0,t:1});if(!o.side&&o.loose>-9.8){const m=o.them?L.ag.find(a=>a.side==='D'&&a!==L.me):L.ag.find(a=>a.side==='O'&&a!==u);u.x=40;m.stun=0;m.eng=null;m.x=o.loose;m.y=CY;let n=0;while(L===l&&L.st!=='dead'&&n++<200){m.x=L.ro.x;m.y=L.ro.y;m.miss=0;puntBall(1/60,[],[],null)}}else step(1/60,null);}
      else finish({t:o.end||'tackle',x:o.x});
      const r=rest();return[(r.ban||M.log[0]),r.sc[0],r.sc[1],r.pos,Math.round(r.los),r.phase]}}""")
    for n,s,o,want in[
      ('fumbled from the 3 back into the end zone, his team on it: safety',1,{'lx':3,'loose':-3},'saf'),('the same for the computer',0,{'lx':3,'loose':-3},'saf'),
      ('fumbled back in and out the back: safety',1,{'lx':3,'loose':-9.9},'saf'),('fumbled back in and out the side: safety',1,{'lx':3,'loose':-3,'side':1},'saf'),
      ('brought out to the 6, fumbled back in: safety',1,{'lx':-3,'via':[6],'loose':-3},'saf'),('brought out, then run back in and tackled: safety',1,{'lx':-3,'via':[6,-2],'x':-2},'saf'),
      ('brought out, back in and out of bounds: safety',1,{'lx':-3,'via':[6,-2],'x':-2,'end':'oob'},'saf'),('caught in the field, run back in and tackled: safety',1,{'lx':4,'via':[-2],'x':-2},'saf'),
      ('caught in the end zone, never out, tackled: touchback',1,{'lx':-3,'via':[-1],'x':-1},'tb'),('caught in the end zone, fumbled there: touchback',1,{'lx':-3,'loose':-4},'tb'),
      ('caught in the end zone, fumbled there, out the back: touchback',1,{'lx':-3,'loose':-9.9},'tb'),
      ('a muff that rolls in, his team on it: touchback',1,{'lx':3,'muff':1,'loose':-3},'tb'),('a muff that rolls in and out the back: touchback',1,{'lx':3,'muff':1,'loose':-9.9},'tb'),
      ('fumbled in, kicking team on it: touchdown',1,{'lx':3,'loose':-3,'them':1},'td'),('fumbled but kept in the field: play on from there',1,{'lx':20,'loose':17},'kept')]:
        r=ev("([s,o])=>saf(s,o)",[s,o]);k=1-s;me,them=(r[1],r[2]) if s==1 else (r[2],r[1]);pos=0 if s==1 else 1
        ok('safeties: '+n,{'saf':them==2 and me==0 and r[3]!=pos and 30<=r[4]<=42,'tb':me==them==0 and r[3]==pos and r[4]==25,'td':them>=6 and me==0,'kept':me==them==0 and r[3]==pos and 12<r[4]<22}[want],r)
    # endings
    r=ev("live_(0,-12),rest()");ok('through the end zone is a touchback at the 25',r['t']=='tb' and r['los']==25 and r['pos']==1,r)
    r=ev("live_(0,12,L=>{L.fl.oob=1}),rest()");ok('out of bounds: they start at the 40',r['t']=='kob' and r['los']==40 and 'out of bounds' in r['ban'][0],r)
    r=ev("(()=>{live_(0,20);alone();L.st='loose';L.rt.x=0;L.rt.stun=99;L.ro={x:20,y:16,z:0,vx:0,vy:0,vz:0,t:1,n:3};L.me.x=21;L.me.y=16;return rest()})()");ok('a loose kickoff you fall on is your ball',r['t']=='lost' and r['pos']==0 and 78<r['los']<82 and r['down']==1,r)
    r=ev("(()=>{live_(0,20);alone();L.me.x=100;L.st='loose';L.rt.x=0;L.ro={x:20,y:16,z:0,vx:0,vy:0,vz:0,t:1,n:3};while(L.st==='loose')tick(1/60);return[L.st,L.car===L.rt]})()");ok('otherwise they pick it up and run',r==['run',True],r)
    r=ev("(()=>{live_(0,5);alone();L.me.x=0;L.st='run';L.car=L.rt;L.start=30;L.ct=L.t;L.rt.x=99;L.rt.vx=6;return rest()})()");ok('a return touchdown brings up their extra point or your kickoff',r['t']=='td' and r['sc'][1]>=6,r)
    # their kick
    r=ev("(()=>{const n={};for(let i=0;i<25;i++){live_(1,-3);const r=rest();n[r.t+r.los+r.pos]=(n[r.t+r.los+r.pos]||0)+1}return n})()");ok('do nothing in the end zone and he takes a knee',r.get('tb250',0)>=22,r)
    ev("live_(1,-3);L.fl.t=L.fl.T-.6;L.rt.x=-3;L.rt.y=CY;PUNT.muff=-1;KO.pop=0");T('touchStart',(120,250));T('touchMove',(170,250));r=ev("(()=>{let n=0;while(L.st==='punt'&&n++<900)tick(1/60);return L.st})()");T('touchEnd');ok('steer and he brings it out',r in('run','loose'),r)
    r=ev("(()=>{let n=0;for(let i=0;i<20;i++){live_(1,4);while(L.st==='punt')tick(1/60);if(L.st==='run'&&L.me===L.rt)n++}return n})()");ok('short of the goal line he catches it and you run',r>=18,r);ev("PUNT.muff=.02;KO.pop=.03")
    ev("live_(1,6)");T('touchStart',(700,200));T('touchEnd');r=ev("rest()");ok('a tap is still a fair catch',r['t'] in('fair','kept','lost'),r)
    r=ev("(()=>{live_(1,5);alone();while(L.st==='punt'||L.st==='loose')tick(1/60);return rest()})()");ok('open field is a touchdown for you',r['sc'][0]>=6 and r['phase']=='pat',r)
    r=ev("(()=>{let n=0,far=0;for(let i=0;i<150;i++){kclean(1);const w=R()*14,a=R()*6.28;M.wx={t:'clear',x:Math.cos(a)*w,y:Math.sin(a)*w,w};cpuKoLive();if(L.fl.oob&&L.fl.lx>0)n++;if(L.fl.lx<-10||L.fl.lx>22)far++}return[n,far]})()");ok('their kicker allows for the wind',r[0]<=8 and r[1]<=15,r);print('    of 150 in the wind: out of bounds, very short or long',r)
    # leaving halfway
    r=ev("(()=>{const o=[];for(const f of[()=>{kclean(0);},()=>{kclean(0);route()},()=>{kclean(0);route();snapKick();strike();adv(.7)},()=>{kclean(1);route();adv(2)},()=>{kclean(1);route();while(L&&L.st!=='dead')tick(1/60)}]){f();simRest();o.push(M.phase==='final'&&!K&&!L);unmodal()}return o})()");ok('Sim to the end works at any point of a kickoff',all(r),r)
    r=ev("(()=>{localStorage.removeItem(LIVE);kclean(1);M.sc=[3,10];route();const w=where();L=null;K=null;M=null;const r=resumeLive(false);return[w,r,where(),M&&M.sc]})()");ok('a reload during a kickoff kicks it again',r[0]==r[2]==['live',None,True,0] and r[1] and r[3]==[3,10],r)
    r=ev("(()=>{kclean(0);route();A.pause();const a=/Kickoffs/.test($('box').textContent);A.opt('ko:0');const o=G.opt.ko;A.opt('ko:1');A.resume();return[a,o,G.opt.ko,K&&K.kind]})()");ok('there is an option to skip them',r==[True,0,1,'ko'],r)
    r=ev("(()=>{kclean(0);M.ot=1;M.otp=0;M.ko1=1;koRun({s:0,p:kicker(me(),'K'),f:flight(40,24,0,0,0),at:.9});const a=M.otp;M.ko1=0;koRun({s:0,p:kicker(me(),'K'),f:flight(40,24,0,0,0),at:.9});return[a,M.otp]})()");ok('overtime counts possessions the same way',r==[0,1],r)
    # nothing gets stuck
    r=ev("""(()=>{const dm_=drawMatch;drawMatch=()=>{};let o={},w=[];for(let i=0;i<160;i++){const s=i%2;kclean(s);const a=R()*6.28,q=kicker(teamOf(s),'K');M.wx={t:'rain',x:Math.cos(a)*10,y:Math.sin(a)*10,w:10};if(s)cpuKoLive();else koRun({s,p:q,f:flight(28+R()*30,koLeg(q),gs()*.17,0,1),at:.9,head:5.5});const r=rest();o[r.t]=(o[r.t]||0)+1;if(!r.t||!(r.los>=1&&r.los<=99))w.push(r)}drawMatch=dm_;return[w,o]})()""");ok('160 kickoffs all end properly',not r[0] and len(r[1])>=4,r);print('   ',r[1])
    # live two players: the kicker's player covers, the other one returns
    r=ev("""(()=>{setup0=Object.assign({snd:0},DEF.h2h,{call:2,off:'play',dfn:'play'});newLeague(12,'h2h');SUB.h2=[12,13];kick0(13,2,()=>{});const o=[];for(const v of['1','0']){L=K=null;A.recv(v);const k=K&&K.kind,w=M.who;snapKick();strike();let n=0;while(K&&n++<300)tick(1/60);o.push([k,w,M.who,L&&L.me===L.rt,L&&L.m2&&L.m2.side])}return o})()""");ok('live two players: one kicks and covers, the other returns',r==[['ko',2,1,True,'D'],['ko',1,2,True,'D']] or r==[['ko',2,1,True,'D'],['ko',2,1,True,'D']],r)
    r=ev("(()=>{G.opt.call=0;G.opt.off='play';L=K=null;M.phase='call';A.recv('1');return where()})()");ok('passing one phone: the half starts without one, so nobody has to hand it over twice',r[0]!='ko' and not r[1] and not r[2],r)
    ok('no errors',not E,E[:3]);print('RESULT','PASS' if not bad else 'FAILED')
