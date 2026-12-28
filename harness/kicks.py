# Kicking with real touches: snap, hold, pull back, let go. Rushers block what the aim says they block. Onside: tap the ball. No meter anywhere.
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,*pt:(cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pt]}),g.wait_for_timeout(40))
    g.evaluate("""()=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;M.std='open';M.bn=[{},{}];
      window.go=(k,los,clear)=>{unmodal();hideCtl();L=null;UI.after=null;UI.wait=0;M.std='open';M.wx={t:'clear',x:0,y:0,w:0};M.pos=0;M.pat=k==='xp'?1:0;M.los=los;M.down=4;M.run=0;M.q=1;M.clk=80;M.sc=[0,0];M.phase='call';M.ban=null;startKick(k);K.p=Object.assign({},K.p,{pow:80,skl:80,tr:null,inj:0,fill:1});if(clear)K.df.forEach(d=>{d.k='line';d.arm=-9;});tick(.016)};
      const rt=route;route=()=>{window.ban=M.ban;rt();};window.adv=t=>{for(let i=0;i<t*60;i++)tick(1/60)};window.done=()=>{let n=0;while(K&&n++<900)tick(1/60);return[ban&&ban[0],M.sc[0],M.pos,ban&&ban[1]]}}""")
    # one gesture: touch snaps, the same finger pulls back, letting go kicks
    g.evaluate("go('fg',80,1)");ok('waits for the touch',g.evaluate("adv(3);K.st")=='set');T('touchStart',(500,150));ok('touch snaps',g.evaluate("K.st")=='snap');T('touchMove',(500,180));a=g.evaluate("K.ang");ok('pull back = higher',a>45,a);T('touchMove',(540,180));ok('pull right = aim left',g.evaluate("K.az")<0);T('touchMove',(500,180))
    g.evaluate("adv(.2)");T('touchEnd');ok('let go early waits for the hold',g.evaluate("K.st")=='snap');g.evaluate("adv(.5)");ok('then kicks by itself',g.evaluate("K.st") in('swing','fly'));r=g.evaluate("done()");ok('good from 37',r[1]==3 and 'good' in r[0],r)
    # tap to snap, then aim with a second touch
    g.evaluate("go('fg',80,1)");T('touchStart',(500,150));T('touchEnd');g.evaluate("adv(.8)");ok('tap only snaps',g.evaluate("K.st")=='aim');T('touchStart',(600,150));T('touchEnd');ok('a stray tap does not kick',g.evaluate("K.st")=='aim');T('touchStart',(600,150));T('touchMove',(600,170));T('touchEnd');ok('drag and let go kicks',g.evaluate("K.st")=='swing');ok('good',g.evaluate("done()")[1]==3)
    g.evaluate("go('xp',98,1)");T('touchStart',(500,150));T('touchMove',(500,170));T('touchEnd');r=g.evaluate("done()");ok('extra point',r[1]==1,r)
    g.evaluate("G.opt.push=1;go('fg',80,1)");T('touchStart',(500,200));T('touchMove',(540,170));ok('push toward: up is higher, right is right',g.evaluate("K.ang>45&&K.az>0"));T('touchEnd');g.evaluate("done();G.opt.push=0")
    g.evaluate("go('fg',80,1);snapKick();adv(.7);K.az=.3;strike()");r=g.evaluate("done()");ok('wide right',r[3]=='Wide right' and r[1]==0,r)
    # doinks: off the iron, in or out, and the ball stays in the picture on the way there
    r=g.evaluate("(()=>{const o={};for(const [k,p,i,d] of[['in',{y:3.0,z:6},1,0],['out',{y:3.2,z:6},0,0],['bar',{y:0,z:3.4},1,0],['dbl',{y:-3.1,z:7},0,1]]){go('fg',80,1);snapKick();adv(.8);strike();while(!K.far)tick(1/60);while(K.b0.x<K.d-1)tick(1/60);startDoink(k==='bar'?'bar':'up',{x:K.d,...p},!!i,!!d);o[k]=done();}return o})()")
    ok('doinks score or not, and say so',r['in'][1]==3 and r['bar'][1]==3 and r['out'][1]==0 and r['dbl'][1]==0 and 'Double doink' in r['dbl'][3] and 'crossbar' in r['bar'][3],r)
    ok('doink achievements',g.evaluate("['doink','doinkin','doink2'].every(k=>got[k]&&ACH.some(a=>a[0]===k))"))
    r=g.evaluate("(()=>{let n=0,b=0,t=0;for(let i=0;i<60;i++){go('fg',117-ri(25,52),1);K.ang=34+R()*20;K.az=(R()-.5)*.1;snapKick();adv(.8);strike();let f=0;while(K&&!K.res&&f++<900){tick(1/60);if(K&&K.far&&!K.res&&!K.dk&&K.b0.x>20){const q=kpr(K.b0.x,K.b0.y,Math.max(.1,K.b0.z));n++;if(q.y<30||q.x<0||q.x>W)b++;}}t=Math.max(t,f);if(K)done();}return[b/n,t]})()");ok('you can see the ball come in',r[0]<.12 and r[1]<420,r)
    g.evaluate("go('fg',80,1);snapKick();adv(.8);strike();while(!K.far)tick(1/60)");T('touchStart',(400,200));T('touchEnd');ok('a tap hurries it',g.evaluate("K&&K.quick")==1);g.evaluate("done()")
    # the rush
    g.evaluate("go('fg',80);snapKick()");r=g.evaluate("done()");ok('too slow = blocked',r[1]==0 and 'Too slow' in r[3] and r[2]==1,r)
    r=g.evaluate("""()=>{const dk=drawKick;drawKick=()=>{};let w=0,wb=0,c=0,cb=0;for(let i=0;i<400;i++){go('fg',75);snapKick();adv(.7+R()*2);if(!K||K.st!=='aim')continue;K.ang=30+R()*28;K.az=(R()-.5)*.12;const x=!!inWay(K.ang,K.az,kv());strike();let n=0,b=0;while(K&&n++<900){if(K.res==='blk')b=1;tick(1/60);}x?(w++,wb+=b):(c++,cb+=b);}drawKick=dk;return[w,wb/w,c,cb/c]}""");ok('orange means blocked, white means clear',r[0]>30 and r[1]>.85 and r[2]>30 and r[3]<.06,r)
    # a hurt kicker is the only thing that shortens a kick
    r=g.evaluate("(()=>{go('fg',60,1);const v=kv();K.p.sev=1;K.p.inj=1;K.p.it='Ankle sprain';const w=kv();K=null;return w/v})()");ok('minor injury takes leg',.93<r<.97,r)
    r=g.evaluate("(()=>{G.opt.inj=1;let n=0;for(let i=0;i<300;i++){const p={n:'A B',pos:'K',inj:0};if(kickHurt({p,hit:1})){n++;if(p.sev!==1||!p.ph||p.inj>2)return-1;}}return n})()");ok('contact sometimes hurts him, never badly',15<r<90,r);ok('no contact, no injury',g.evaluate("kickHurt({p:{n:'A B',inj:0}})")=='')
    # punts share it
    g.evaluate("go('punt',30,1)");T('touchStart',(500,150));T('touchMove',(500,160));T('touchEnd');r=g.evaluate("done()");ok('punt goes live',g.evaluate("!!L&&L.ret===1&&M.pos===1"));g.evaluate("L=null")
    # onside: early taps do nothing, a tap on the ball wins it, a miss costs time, too slow loses it
    g.evaluate("go('on',35)");T('touchStart',(400,200));T('touchEnd');ok('touch kicks it',g.evaluate("K.st")=='hop');g.evaluate("adv(.2)");q=g.evaluate("hopXY()");T('touchStart',(q['x'],q['y']));T('touchEnd');ok('too early does not count and says so',g.evaluate("!K.res&&!K.cd&&K.soon!=null"))
    g.evaluate("while(!K.live)tick(1/60);adv(.2)");T('touchStart',(5,380));T('touchEnd');ok('a miss costs a moment',g.evaluate("K.cd>.3&&!K.res"));g.evaluate("hopTap(hopXY());");ok('no mashing',g.evaluate("!K.res"));g.evaluate("adv(.65)");q=g.evaluate("hopXY()");T('touchStart',(q['x']+12,q['y']-10));T('touchEnd');ok('tap on the ball gets it',g.evaluate("K.res")=='got');r=g.evaluate("done()");ok('we keep the ball',r[2]==0 and 'recovered' in r[0],r)
    g.evaluate("go('on',35);hopKick()");r=g.evaluate("done()");ok('too slow, they have it',r[2]==1 and 'fails' in r[0],r)
    r=g.evaluate("""()=>{const dk=drawKick;drawKick=()=>{};let m=0,o=0;for(let i=0;i<600;i++){go('on',35);hopKick();let n=0;while(K&&n++<900){const q=hopXY();if(K.live&&(q.x<30||q.x>W-30||q.y<40||q.y>H-10))o++;tick(1/60);}m=Math.max(m,n);}drawKick=dk;return[m,o]}""");ok('ball stays on the screen and it always ends',r[0]<500 and r[1]==0,r)
    g.evaluate("G.opt.kick=0;M.pat=0;M.los=80;M.phase='call';startKick('fg')");ok('Automatic kicking still skips it',g.evaluate("!K&&/yard|No good/.test(ban[0])"));ok('no meter words left',not g.evaluate("/power meter.,|marker hits/.test(document.documentElement.innerHTML.split('<!-- CHANGELOG')[0])"));ok('no errors',not E,E[:3])
print('RESULT PASS' if not bad else 'RESULT FAIL')
