# v1.74 checks: receivers go after balls thrown past them, jump for the ones low enough, hands matter, and "Open" means he can get there. overthrow.js prints the full numbers.
from playwright.sync_api import sync_playwright
SET="""()=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');avgTeams(12,3);[12,3].forEach(i=>G.teams[i].ros.forEach(p=>{p.spd=p.pow=p.skl=p.iq=75;p.tr=-1;}));kick0(3,1,()=>{});A.recv('1');G.tips=99;
 window.GO=()=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.pat=0;M.ban=null;M.pos=0;M.los=30;M.clk=90;M.q=1;M.run=0;M.hot={};M.seen=[];M.wx={t:'clear',x:0,y:0,w:0};M.down=1;M.ltg=40;G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));UI.flip=false;lineUp(PLAYS.find(x=>x.n==='Four Verts'),DPLAYS.find(x=>x.n==='Cover 2'));M.phase='pre';snap();$('pre').className='hide';M.phase='live';while(L.st==='qb'&&L.t<1.6)step(1/60,{jx:0,jy:0});return L.st==='qb';};
 window.PAST=(ex,lob,skl)=>{while(!GO());const r=L.rec[0],q=L.qb;r.p=Object.assign({},r.p,{skl,pow:skl});L.ag.forEach(z=>{if(z.side==='D')z.stun=9;});let w,t=.6;for(let j=0;j<5;j++){w=predict(r,t);const d=Math.hypot(w.x-q.x,w.y-q.y);t=Math.max(.25,d/ballSpeed(q,lob,d));}const v=readThrow(w.x+ex,w.y,lob);throwBall(w.x+ex,w.y,lob);L.air.tx=w.x+ex;L.air.ty=w.y;L.tgt=r;return[r,v];};
 window.TRY=(ex,lob,skl,n)=>{let c=0,tr=0,j=0;for(let i=0;i<n;i++){const[r]=PAST(ex,lob,skl);let a=0;while(L.st==='air'){if(r.leap>0){a=1;}if(r.lay)a=a||2;step(1/60,{jx:0,jy:0});}if(a===1)j++;if(a||L.caught)tr++;if(L.caught)c++;}return[c/n,tr/n,j/n];};1}"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    import os;g.goto('file:///tmp/superb_owl_test.html');g.evaluate(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read());g.evaluate(SET);T=lambda *a:g.evaluate('a=>TRY(...a)',list(a))
    r=T(7.5,False,75,200);ok('a bullet well past him: he goes for it, mostly with a jump',r[1]>.85 and r[2]>.4,r)
    r0=T(0,False,75,200);ok('led well he rarely needs to jump, and catches more',r0[2]<.1 and r0[0]>r[0]+.05,r0)
    lo,hi=T(7.5,False,60,150),T(7.5,False,92,150);ok('hands and strength bring down more of them',hi[0]>lo[0]+.15,[lo[0],hi[0]])
    r=T(14,False,75,60);ok('far too long is still incomplete',r[0]<.1,r)
    r=g.evaluate("""()=>{let n=0,o=0;for(let i=0;i<60;i++){const[,v]=PAST(14,false,75);n++;if(verdict(v,false).k==='open')o++;}return o/n}""");ok('the label never calls that open',r<.05,r)
    r=g.evaluate("""()=>{for(let i=0;i<80;i++){const[a]=PAST(8,false,92);while(L.st==='air'&&!(a.leap>0&&a.leap<HIGH.t*.7&&a.lz>HIGH.reach))step(1/60,{jx:0,jy:0});if(L.st==='air'){const q=poseOf(a);cam={x:a.x,y:a.y,s:H/22};drawMatch(0);return[q.n,+q.up.toFixed(2)];}}return 0}""");ok('he is drawn up in the air',r and r[0]=='leap' and r[1]>.3,r);g.screenshot(path='/tmp/ot_leap.png')
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
