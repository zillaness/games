# Defense by feel, with real two-thumb touches, both hands and both directions: hold dashes, a swipe does the move that fits, a tap switches, nothing switches by itself.
from playwright.sync_api import sync_playwright
START="""([p,f,st])=>{unmodal();UI.after=null;UI.wait=0;L=null;K=null;JOY=null;SW=null;AIM=null;M.phase='call';M.ban=null;M.pos=1;M.los=40;M.clk=90;M.run=0;M.pat=0;firstTen();M.feat=f;route();lineUp(PLAYS.find(x=>x.n===p),DPLAYS.find(x=>x.n==='Cover 3'));UI.auto=0;if(st==='pre')return;
 snap();$('pre').className='hide';M.phase='live';const u=L.me;L.ag.forEach(a=>{a.stun=99;a.x=a.side==='D'?75:35;});u.stun=0;u.x=50;u.y=20;
 if(st==='run'){L.st='run';L.car=L.rb;L.hand=2;L.rb.x=47;L.rb.y=20;}
 if(st==='far'){L.qb.x=32;L.car=L.qb;}
 if(st==='air'||st==='hot'||st==='bump'){const r=L.rec[0];r.stun=0;r.x=51.4;r.y=20;r.wp=null;throwBall(52,20,true);L.tgt=r;L.air.tx=51.5;L.air.ty=20;L.air.T=st==='bump'?3:st==='air'?1.2:.7;L.air.t=st==='bump'?.2:st==='air'?.78:.5;}
 if(st==='eng'){const b=L.ag.find(a=>a.role==='OL');b.stun=0;b.x=49.2;b.y=20;b.eng=u;u.eng=b;u.et=0;}}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for hand,d in [('R','L'),('R','R'),('L','R'),('L','L')]:
        c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
        g.goto('file:///tmp/superb_owl_test.html');cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]});w=g.wait_for_timeout
        g.evaluate("([h,d])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h,dirD:d},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('0');UI.after=null}",[hand,d])
        g.evaluate("window.SETD="+START+";window.D0=defSwipe;window.LOG=[];defSwipe=(...a)=>{const k=D0(...a);LOG.push([k,a[0],a[1],a[2]]);return k;};0")
        X=600 if hand=='R' else 240;J=120 if hand=='R' else 724;s=1 if d=='R' else -1;res=[]
        def ok(n,v,x=''):
            global bad
            res.append(('ok ' if v else 'FAIL ')+n+('' if v else ' '+str(x)));bad+=0 if v else 1
        def start(st,feat='LB',play='Curls'):
            try:T('touchCancel',[])
            except Exception:pass
            g.evaluate("a=>{LOG.length=0;SETD(a)}",[play,feat,st])
        def flick(dx,dy,joy=False):
            j=[(1,J,280)] if joy else []
            if joy:T('touchStart',j)
            T('touchStart',j+[(2,X,200)]);T('touchMove',j+[(2,X+dx,200+dy)]);r=g.evaluate("LOG.map(x=>[x[0],Math.round(x[1]),Math.round(x[2])])");T('touchEnd',j);return r
        start('far');T('touchStart',[(1,J,280),(2,X,200)]);w(120);r=g.evaluate("[inp.dash,!!JOY,$('pad').classList.contains('hide'),!$('gest').classList.contains('hide'),$('gw').innerText,getComputedStyle($('gu')).display]");ok('hold dashes, no buttons, guide shown',r==[True,True,True,True,'Swipe: Cut','none'],r)
        T('touchEnd',[]);w(60);ok('letting go stops',not g.evaluate("inp.dash"))
        start('far');r=flick(0,-40);ok('cut up',r==[['cut',0,-1]] and g.evaluate("L.me.vy<-3"),r)
        start('far');r=flick(40*s,0);ok('cut follows the screen direction',r==[['cut',1,0]],r)
        for spot in (330 if hand=='R' else 60,460,800 if hand=='R' else 20):
            if hand=='R' and spot<844*.44 or hand=='L' and spot>844*.56:continue
            start('run');T('touchStart',[(2,spot,120)]);T('touchMove',[(2,spot,155)]);r=g.evaluate("LOG.map(x=>x[0])");T('touchEnd',[]);ok(f'tackle from x={spot}',r==['tackle'],r)
        start('eng','DL');r=flick(-40,0,True);ok('swipe sheds a block',r and r[0][0]=='shed' and g.evaluate("L.me.tr!=null"),r)
        start('hot');r=flick(0,40);ok('on time picks',r==[['pick',0,1]],r)
        start('air');r=flick(0,40);ok('early swats',r==[['swat',0,1]],r)
        start('bump');r=flick(40*s,0);z=g.evaluate("[!!L.bump,L.rec[0].slow>0]");ok('swipe into the receiver bumps him',r==[['bump',1,0]] and z==[True,True],[r,z])
        start('bump');r=flick(-40*s,0);ok('swipe away from him does not',r==[['cut',-1,0]] and not g.evaluate("!!L.bump"),r)
        start('run');g.evaluate("()=>{const q=L.ag.filter(a=>a.side==='D'&&a!==L.me)[0];q.stun=0;q.x=52;q.y=22;q.cd=9;L.rb.stun=0;L.rb.cd=9;L.me.x=70;L.me.cd=9;L.rb.x=40;window.Q=q;window.U=L.me;window.MS=0}")
        w(500);r=g.evaluate("[L.me===U,L.sug===Q]");ok('never switches by itself, marks the better man',r==[True,True],r)
        if hand=='R' and d=='L':g.screenshot(path='/tmp/sd_mark.png')
        T('touchStart',[(2,X,200)]);w(60);T('touchEnd',[]);r=g.evaluate("[L.me===Q,L.swt!=null,LOG.length]");ok('tap switches',r==[True,True,0],r);w(120)
        if hand=='R' and d=='L':g.screenshot(path='/tmp/sd_switch.png')
        start('far');g.evaluate("window.U=L.me;L.ag.forEach(a=>{if(a.side==='D')a.stun=0})");T('touchStart',[(2,X,200)]);w(300);T('touchEnd',[]);ok('a longer hold does not switch',g.evaluate("L.me===U"))
        start('far')
        T('touchStart',[(2,X,200)])
        for k in range(1,9):w(110);T('touchMove',[(2,X+k*6,200+k*4)])
        r=g.evaluate("[LOG.length,inp.dash]");ok('a slow drift does nothing',r==[0,True],r);T('touchEnd',[])
        start('pre');q=g.evaluate("(()=>{const a=L.ag.filter(a=>a.side==='D'&&a!==L.me)[0];window.Q=a;return[sx(a.x),sy(a.y)-cam.s*1.4]})()");w(300);q=g.evaluate("[sx(Q.x),sy(Q.y)-cam.s*1.4]");T('touchStart',[(2,q[0],q[1])]);w(50);T('touchEnd',[]);ok('tap before the snap picks a man',g.evaluate("L.me===Q||Math.hypot(sx(L.me.x)-sx(Q.x),sy(L.me.y)-sy(Q.y))<40"))
        T('touchStart',[(1,J,300),(2,X,300)]);w(60);g.evaluate("(()=>{snap();$('pre').className='hide';M.phase='live'})()");T('touchMove',[(1,J+30,300),(2,X,300)]);w(80);r=g.evaluate("[!!JOY,inp.dash||!!L.me.eng,Math.abs(inp.jx)>.4]");ok('thumbs resting before the snap work after it',r==[True,True,True],r);T('touchEnd',[])
        if hand=='R' and d=='L':
            start('run');g.evaluate('G.gl={}');w(30);g.screenshot(path='/tmp/sd_tackle.png')
            r=g.evaluate("""()=>{const f=requestAnimationFrame;const run=b=>{let fl=0,cm=0,n=500;for(let i=0;i<n;i++){SETD(['Curls','LB','bump']);const r=L.rec[0];r.gx=51.5;L.air.t=1.2;L.air.T=2;if(b)bumpHit(L.me,r,i%2);L.me.stun=9;if(L.bump&&L.bump.flag)fl++;let k=0;while(L&&L.st==='air'&&k++<300)step(1/60,null);if(L.caught)cm++;L=null;UI.after=null;}return[fl/n,cm/n]};M.wx={t:'clear',x:0,y:0,w:0};return[run(1),run(0)]}""");ok('bumping cuts catches and draws some flags',.2<r[0][0]<.75 and r[0][1]<r[1][1]-.08,r);print('bump: flagged %.0f%%, caught %.0f%% against %.0f%%'%(r[0][0]*100,r[0][1]*100,r[1][1]*100))
            r=g.evaluate("""()=>{const t=(res,x)=>{SETD(['Curls','LB','bump']);M.los=40;L.bump={r:L.rec[0],by:L.me,x:52,pw:1,flag:true};L.caught=res==='tackle'||res==='td'?L.rec[0]:null;L.car=L.rec[0];finish({t:res,x,by:L.me});M.auto=true;const pos=M.pos;advance();M.auto=false;return[Math.round(M.los),M.pos]};return[t('inc',52),t('int',52),t('tackle',70)]}""");ok('flag: spot foul, wipes out an interception, declined on a longer gain',r==[[52,1],[52,1],[70,1]],r)
        print(hand+' thumb, they go '+d+':',', '.join(res),E);bad+=len(E);c.close()
    print('RESULT','FAIL' if bad else 'PASS')
