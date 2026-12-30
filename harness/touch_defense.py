# Two thumbs on defense with the Buttons option and automatic switching on (both off by default): joystick with one thumb, buttons with the other. Also saves screenshots.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    g.evaluate("setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,runc:'btn',asw:1});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('0');UI.after=null")
    ok=lambda n,v:print(('PASS ' if v else 'FAIL ')+n)
    def start(play,feat):
        g.evaluate("([p,f])=>{unmodal();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.ban=null;M.pos=1;M.los=40;M.clk=90;firstTen();M.feat=f;route();lineUp(PLAYS.find(x=>x.n===p),DPLAYS.find(x=>x.n==='Cover 3'));UI.auto=0}",[play,feat])
    def btn(i):
        r=g.evaluate("i=>{const r=$(i).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}",i);return r
    start('Curls','CB');g.wait_for_timeout(300);g.screenshot(path='/tmp/d_pre.png');ok('job shown before the snap','You are' in g.inner_text('#hint'))
    g.evaluate("doSnap()");J=(1,120,280);T('touchStart',[J]);T('touchMove',[(1,120,281)])
    g.evaluate("(()=>{const r=L.rec[0];L.me=L.ag.find(a=>a.man===r)||L.ag.find(a=>spotOn(a)==='CB');throwBall(r.x+4,r.y,true);L.air.T=1.3;L.air.tx=L.me.x+1;L.air.ty=L.me.y;})()")
    g.wait_for_function("L.st==='air'&&L.air.T-L.air.t<.42||L.st==='dead'",timeout=5000);ok('buttons say PICK and SWAT',g.inner_text('#bJ')=='PICK' and g.inner_text('#bV')=='SWAT')
    x,y=btn('bV');T('touchStart',[(1,120,281),(2,x,y)]);g.wait_for_timeout(60);g.screenshot(path='/tmp/d_air.png');r=g.evaluate("[L.me.ply&&L.me.ply.kind,!!JOY,L.res&&L.res.t]");ok('swat registers with the joystick held '+str(r),r[0]=='swat' and r[1]);T('touchEnd',[(1,120,281)]);T('touchEnd',[]);g.wait_for_timeout(4000)
    start('Curls','DL');g.evaluate("window.SWM=0;window.RM0=window.RM0||rushMove;rushMove=(d,k)=>{if(k==='swim')SWM++;return RM0(d,k)};0");g.evaluate("doSnap()");T('touchStart',[J]);g.wait_for_function("L.me.eng||L.st!=='qb'",timeout=5000);g.wait_for_timeout(50);lab=g.inner_text('#bJ');x,y=btn('bJ');T('touchStart',[J,(2,x,y)]);g.wait_for_timeout(40);g.screenshot(path='/tmp/d_rush.png');ok('swim registers ('+lab+')',lab=='SWIM' and g.evaluate("SWM>0"));T('touchEnd',[]);g.wait_for_timeout(5000)
    start('Stretch','LB');g.evaluate("doSnap()");g.wait_for_timeout(1300);g.screenshot(path='/tmp/d_run.png');g.wait_for_timeout(4000)
    sw=g.evaluate("(()=>{UI.after=null;let n=0;requestAnimationFrame=()=>0;for(let i=0;i<60;i++){hideCtl();M.phase='call';M.pos=1;M.los=40;firstTen();M.clk=90;M.feat='DL';lineUp(PLAYS[0],DPLAYS[0]);UI.auto=0;snap();M.phase='live';const a=L.me;while(L.st==='qb')tick(1/60);if(L.st==='air'){tick(1/60);if(L.me!==a)n++;}L=null;UI.after=null;}return n})()");ok('automatic switch at the throw ('+str(sw)+'/60)',sw>30);print('errors',E)
