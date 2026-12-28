# Live punts with real touches: the kick turns into coverage, their punts put you on the returner, and every ending leaves the right team with the ball in the right place.
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,*pt:(cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(pt)]}),g.wait_for_timeout(40))
    ev=g.evaluate
    ev("""()=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;M.bn=[{},{}];window.after=null;
      window.reset=(pos,los)=>{unmodal();paused=false;hideCtl();L=null;K=null;UI.after=null;UI.wait=0;M.std='open';M.bn=[{},{}];M.wx={t:'clear',x:0,y:0,w:0};M.pos=pos;M.pat=0;M.los=los;M.down=4;M.run=0;M.q=1;M.ot=0;M.clk=80;M.sc=[0,0];M.phase='call';M.ban=null;M.ltg=Math.min(100,los+5);G.opt.flags=0};
      const rt=route;route=()=>{window.after=window.after||{pos:M.pos,los:M.los,down:M.down,sc:M.sc.slice(),phase:M.phase,clk:M.clk};rt();};
      window.adv=t=>{for(let i=0;i<t*60;i++)tick(1/60)};
      // put a live punt on the field with the ball landing at lx
      window.live_=(s,lx,ang,prep)=>{reset(s,30);window.after=null;const q=Object.assign({},kicker(teamOf(s),'P'),{pow:75,tr:-1,inj:0,fill:1}),f=flight(ang||50,puntLeg(q,s),0,0,0);puntLive({s,p:q,f,at:.9});L.fl.k*=(L.fl.x0-lx)/(L.fl.x0-L.fl.lx);L.fl.lx=lx;L.qb.x=lx;if(prep)prep(L);};
      window.clear_=()=>L.ag.forEach(a=>{if(a!==L.rt&&a!==L.me){a.x=a.side==='D'?105:100;a.eng=null;a.stun=99;}});
      window.rest=()=>{let n=0;while(L&&L.st!=='dead'&&n++<2400)tick(1/60);const r=L&&L.res&&L.res.t,b=M.ban&&M.ban.slice();let m=0;while(!window.after&&m++<600)tick(1/60);return{t:r,ban:b,...(window.after||{})}};}""")
    # your punt
    ev("reset(0,30);startKick('punt')");T('touchStart',(500,150));T('touchMove',(500,160));ev("adv(1)");r=ev("puntRead()");ok('the aim says where it lands and how long it hangs',15<r['x']<35 and 4<r['T']<6,r)
    a=ev("K.ang=45,puntRead()");d=ev("K.ang=62,puntRead()");ok('higher = longer in the air and shorter',d['T']>a['T']+.7 and d['yd']<a['yd']-3,[a,d]);ok('aimed at the sideline it says out of bounds',ev("K.az=.33;K.ang=50;puntRead().oob"));ev("K.az=0;K.ang=52;K.df.forEach(d=>{d.k='line';d.arm=-9})")
    T('touchEnd');r=ev("(()=>{let n=0;while(K&&n++<300)tick(1/60);return[!!L&&L.ret,M.pos,L&&L.st,L&&L.me&&L.me.side,M.phase,L&&L.ag.filter(a=>a.side==='D').length,L&&L.ag.filter(a=>a.side==='O').length]})()");ok('it becomes a live play and you cover it',r==[1,1,'punt','D','live',11,11],r)
    T('touchStart',(120,280));T('touchMove',(80,280));x0=ev("L.me.x");ev("adv(1.2)");x1=ev("L.me.x");ok('the stick moves your man downfield',x1<x0-3,[x0,x1]);T('touchEnd');m=ev("L.ag.indexOf(L.me)");T('touchStart',(700,250));T('touchEnd');ok('a tap switches men',ev("L.ag.indexOf(L.me)")!=m);r=ev("rest()");ok('and the other side gets the ball',r['pos']==(0 if r['t']=='lost' else 1) and r['down']==1,r)
    # endings
    r=ev("live_(0,-2),rest()");ok('into the end zone is a touchback at the 20',r['t']=='tb' and r['los']==20 and r['pos']==1,r)
    r=ev("live_(0,9,50,L=>{L.fl.oob=1}),rest()");ok('out of bounds is spotted there',r['t']=='kob' and abs(r['los']-9)<.1 and 'corner' in r['ban'][0],r)
    r=ev("(()=>{live_(0,20);L.st='loose';L.rt.x=60;L.rt.stun=99;L.ro={x:3,y:16,z:0,vx:-.5,vy:0,vz:0,t:1,n:3};L.me.x=3.4;L.me.y=16;return rest()})()");ok('you can down it near the goal line',r['t']=='down' and 1<=r['los']<3.5 and 'Pinned' in r['ban'][0],r)
    r=ev("(()=>{live_(0,20);clear_();L.me.x=100;L.st='loose';L.rt.x=60;L.rt.stun=99;L.ro={x:3,y:16,z:0,vx:-6,vy:0,vz:0,t:1,n:3};return rest()})()");ok('if nobody gets there it rolls in for a touchback',r['t']=='tb' and r['los']==20,r)
    r=ev("(()=>{let f=0,n=0;for(let i=0;i<30;i++){live_(0,30);clear_();L.ag.filter(a=>a.side==='D'&&a!==L.me&&a!==L.pn).slice(0,2).forEach((a,i)=>{a.stun=0;a.x=36;a.y=L.rt.y+(i?3:-3)});L.fl.t=L.fl.T-.9;L.rt.x=30;L.rt.y=L.fl.ly;const r=rest();n++;if(r.t==='fair')f++;}return f/n})()");s=ev("(()=>{let f=0;for(let i=0;i<30;i++){live_(0,30);clear_();L.me.x=100;L.fl.t=L.fl.T-.9;L.rt.x=30;L.rt.y=L.fl.ly;while(L.st==='punt')tick(1/60);if(L.st==='dead'&&L.res.t==='fair')f++;}return f/30})()");ok('close coverage makes him fair catch, open field does not',r>.5 and s<.1,[r,s])
    r=ev("(()=>{live_(0,30);G.opt.flags=1;L.fl.t=L.fl.T-.6;L.rt.x=30;L.rt.y=L.fl.ly;L.think=1;L.me.x=30.6;L.me.y=L.fl.ly;const o=rest();G.opt.flags=0;return o})()");ok('hitting him early costs 15',r['t']=='kci' and 43<r['los']<48,r)
    r=ev("(()=>{live_(0,30);clear_();L.st='run';L.car=L.rt;L.start=30;L.ct=L.t;popOut(L.rt,null,1);L.me.x=L.ro.x;L.me.y=L.ro.y;L.me.stun=0;L.rt.stun=99;L.ro.vx=L.ro.vy=0;return rest()})()");ok('a muff you fall on is your ball',r['t']=='lost' and r['pos']==0 and 60<r['los']<80 and r['down']==1,r)
    r=ev("(()=>{live_(0,30);clear_();L.st='run';L.car=L.rt;L.start=30;L.ct=L.t;L.me.x=0;L.rt.x=99;L.rt.vx=6;return rest()})()");ok('a return touchdown scores for them and brings up the extra point',r['t']=='td' and r['sc'][1]>=6 and r['pos']==1 and r['phase']=='pat',r)
    # pop: a hit right after the catch is dangerous, later it is not
    r=ev("""(()=>{const dd=drawMatch;const go=late=>{let f=0;for(let i=0;i<500;i++){live_(0,30);clear_();L.st='run';L.car=L.rt;L.start=30;L.rt.x=30;L.rt.y=16;L.ct=L.t-(late?2:0);L.me.x=30.5;L.me.y=16;L.me.stun=0;let n=0;while(L.st==='run'&&n++<20)step(1/60,null);if(L.muffed)f++;}return f/500};return[go(0),go(1)]})()""");ok('a hit right after the catch can knock it loose',.06<r[0]<.25 and r[1]<.05,r)
    # their punt
    ev("reset(1,30);const F=fourth;fourth=()=>'punt';M.los=30;M.ltg=40;route();fourth=F");r=ev("[!!L&&L.ret,M.pos,L.me===L.rt,L.st]");ok('their punt puts you on the returner',r==[1,0,True,'punt'],r);ok('and says how',ev("/fair catch/.test($('hint').textContent)"));k=ev("(()=>{let n=0;while(L.fl.t<1&&n++<300)tick(1/60);return L.fc||0})()")
    T('touchStart',(700,200));T('touchEnd');ok('a tap waves for the fair catch',ev("!!L.fc"));r=ev("rest()");ok('and nobody can touch you',r['t'] in('fair','kept','lost','kob','tb'),r)
    r=ev("(()=>{let c=0,k={};for(let i=0;i<30;i++){live_(1,35);const r=(()=>{let n=0;while(L.st==='punt'&&n++<900)tick(1/60);return L.st})();k[r]=(k[r]||0)+1;}return k})()");ok('do nothing and he catches it',r.get('run',0)>=26,r)
    ev("live_(1,35)");T('touchStart',(120,250));T('touchMove',(120,200));r=ev("(()=>{let n=0;while(L.st==='punt'&&n++<900)tick(1/60);return L.st})()");T('touchEnd');ok('steer away and it bounces',r=='loose',r);r=ev("rest()");ok('it is still your ball',r['pos']==0,r)
    ev("live_(1,35);clear_();L.fl.t=L.fl.T-.3;L.rt.x=35;L.rt.y=L.fl.ly;L.kp={tr:-1,pos:'P'};PUNT.muff=0");ev("adv(.5)");x=ev("L.car&&L.car.x");T('touchStart',(700,200));T('touchMove',(700,160));ok('the running moves work on a return',ev("L.car&&L.car.juke>0||L.car&&L.car.jcd>0"),x);T('touchEnd');r=ev("rest()");ok('open field is a touchdown for you',r['sc'][0]>=6 and r['phase']=='pat',r);ev("PUNT.muff=.02")
    # who returns
    r=ev("""(()=>{reset(0,30);const t=me(),d=returner(t),o=depth(t,d.pos).indexOf(d)>=START[d.pos];const w=depth(t,'WR')[0];SUB.lm=1;SUB.pos='Returns';matchLine();A.setpr(w.id);const p=returner(t)===w;w.inj=3;w.ph=0;const q=returner(t)!==w;w.inj=0;SUB.lm=1;SUB.pos='Returns';matchLine();const n=$('box').textContent.includes('Returns punts')&&$('box').textContent.includes(w.n);A.setpr(0);unmodal();SUB.lm=0;return[o,p,q,n,returner(t)===d,RETPOS.includes(d.pos)]})()""");ok('returner: best backup, your pick, skips the injured, on the Lineup screen',r==[True]*6,r)
    ok('every team has one',ev("G.teams.every(t=>returner(t)&&RETPOS.includes(returner(t).pos))"))
    # abilities
    r=ev("""(()=>{const q=k=>({...kicker(me(),'P'),tr:TRAIT.P.findIndex(t=>t[0]===k)});const T_=k=>{reset(0,30);puntLive({s:0,p:q(k),f:flight(50,24,0,0,0),at:1});return L.fl.T};const roll=k=>{let s=0;for(let i=0;i<150;i++){live_(0,40);clear_();L.kp=q(k);L.me.x=109;L.rt.x=90;L.rt.stun=99;let n=0;while(L.st!=='dead'&&n++<900)step(1/60,null);s+=40-L.res.x;}return s/150};return[T_('Hang Time')/T_('Coffin Corner'),roll('Backspin'),roll('Coffin Corner')]})()""");ok('Hang Time and Backspin do what they say',r[0]>1.08 and r[1]<r[2]-3,r)
    # nothing gets stuck, from anywhere, and the clock runs
    r=ev("""(()=>{const dm_=drawMatch;drawMatch=()=>{};let o={},w=0,big=0;for(let i=0;i<160;i++){const s=i%2;reset(s,5+ri(0,60));window.after=null;const c0=M.clk;if(s)cpuPuntLive();else{const q=kicker(teamOf(0),'P');puntLive({s:0,p:q,f:flight(35+R()*33,pooch(puntLeg(q,0),M.los),gs()*.15,0,1),at:.9,head:9});}const r=rest();o[r.t]=(o[r.t]||0)+1;if(!r.t||!after||after.los<1||after.los>99||after.clk>=c0)w++;}drawMatch=dm_;return[w,o]})()""");ok('160 punts from everywhere all end properly',r[0]==0 and len(r[1])>=4,r);print('   ',r[1])
    ok('automatic kicking still uses dice',ev("(()=>{reset(0,30);G.opt.kick=0;startKick('punt');const r=!K&&!L&&M.pos===1;G.opt.kick=1;return r})()"))
    ok('no errors',not E,E[:3]);print('RESULT','PASS' if not bad else 'FAILED')
