# v1.80 checks: a bobble comes in sometimes, even alone; receivers close by help the catch, defenders close by help the pick; your swats can stay up. bobble.js prints the full numbers.
from playwright.sync_api import sync_playwright
SET="""()=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');avgTeams(12,3);[12,3].forEach(i=>G.teams[i].ros.forEach(p=>{p.spd=p.pow=p.skl=p.iq=75;p.tr=-1;}));kick0(3,1,()=>{});A.recv('1');G.tips=99;
 window.GO=()=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.pat=0;M.ban=null;M.pos=0;M.los=30;M.clk=90;M.q=1;M.run=0;M.hot={};M.seen=[];M.wx={t:'clear',x:0,y:0,w:0};M.down=1;M.ltg=40;G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));UI.flip=false;lineUp(PLAYS.find(x=>x.n==='Four Verts'),DPLAYS.find(x=>x.n==='Cover 2'));M.phase='pre';snap();$('pre').className='hide';M.phase='live';while(L.st==='qb'&&L.t<1.6)step(1/60,{jx:0,jy:0});return L.st==='qb';};
 // who: 'O' or 'D' has it, no: other receivers close by, nd: other defenders close by
 window.BOBB=(who,no,nd)=>{while(!GO());const r=L.rec[0],D_=L.ag.filter(z=>z.side==='D');L.ag.forEach(z=>{z.eng=null;if(z!==L.qb&&z.role!=='OL'){z.x=12;z.stun=0;}});throwBall(45,20,false);const a=who==='O'?r:D_[D_.length-1],put=(z,i)=>{z.x=45+[.9,-.9,.4,-.4][i];z.y=20+[1,-1,-1.6,1.6][i];z.vx=4;z.vy=0;z.man=null;};a.x=45;a.y=20;a.vx=4;a.vy=0;let i=0;L.rec.filter(z=>z!==a).slice(0,no).forEach(z=>put(z,i++));D_.filter(z=>z!==a&&z.p.pos!=='DL').slice(0,nd).forEach(z=>put(z,i++));
  L.ball.x=45;L.ball.y=20;L.ball.z=1.6;bobble(a);return a;};
 window.ODDS=(who,no,nd,n)=>{let c=0,p=0;for(let i=0;i<n;i++){BOBB(who,no,nd);let k=0;while(L.st==='air'&&k++<300)step(1/60,{jx:0,jy:0});if(L.caught)c++;else if(L.res&&L.res.t==='int')p++;}return[+(c/n).toFixed(3),+(p/n).toFixed(3)];};1}"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    import os;g.goto('file:///tmp/superb_owl_test.html');g.evaluate(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read());g.evaluate(SET);T=lambda *a:g.evaluate('a=>ODDS(...a)',list(a));N=900
    a=T('O',0,0,2500);ok('a receiver alone sometimes brings it in, mostly not, never a pick',.2<a[0]<.5 and a[1]==0,a)
    b=T('O',2,0,2500);ok('two more receivers close by: more catches',b[0]>a[0]+.03,b)
    c=T('O',0,2,N);ok('two defenders close by: some picks, fewer than catches',.02<c[1]<c[0],c)
    d=T('D',0,0,2500);ok('a defender alone can bring it in for a pick',.15<d[1]<.5 and d[0]==0,d)
    e=T('D',0,3,2500);ok('three more defenders: more picks',e[1]>d[1]+.03,e)
    f=T('D',2,0,N);ok('receivers close by can steal it from him',f[0]>.05,f)
    r=g.evaluate("""()=>{let up=0,n=0;for(let i=0;i<400;i++){const r=BOBB('O',0,0);L.air.jg=null;L.air.tp=0;const u=L.ag.find(z=>z.side==='D'&&z.p.pos!=='DL');M.pos=1;L.me=u;u.x=L.air.tx;u.y=L.air.ty;u.stun=0;u.ply={kind:'swat',left:.1,ok:true};if(ballSkill(r)){n++;if(L.st==='air'&&L.air.tp)up++;}}return[n,up/n]}""");ok('a ball you swat sometimes stays up',r[0]>100 and .08<r[1]<.35,r)
    for who in 'OD':
        r=g.evaluate("""w=>{const a=BOBB(w,0,1);for(let i=0;i<9;i++)step(1/60,{jx:0,jy:0});cam={x:a.x,y:a.y,s:H/16};drawMatch(0);return[L.st,poseOf(a).n,+L.ball.z.toFixed(2),+(L.ball.x-a.x).toFixed(2)]}""",who);ok('he is drawn with his hands up, the ball above them',r[1]=='reach' and r[2]>1.7 and abs(r[3])<.8,r);g.screenshot(path='/tmp/bob_'+who+'.png')
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
