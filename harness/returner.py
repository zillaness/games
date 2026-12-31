# file: harness/returner.py | author: Sam Cao | Who returns kicks (v1.65, Sam): age drives injuries on returns, a rookie learns the most, and played, skipped and simulated games all count.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');ev=g.evaluate
    ev("()=>{setup0=null;newLeague(12,'dynasty');G.opt.snd=0;G.fac.med=0;window.CLR=()=>G.teams.forEach(t=>t.ros.forEach(p=>{p.inj=0;p.wk=0;p.ph=0;delete p.gm;}));window.RP=(age,rk)=>{CLR();const p=depth(me(),'WR')[0];me().pr=p.id;p.age=age;p.rk=rk||0;p.frag=0;p.pot=99;return p;};0}")
    r=ev("()=>[22,24,27,30,33,35].map(a=>retRisk(RP(a)))");ok('risk climbs with age',all(x<=y for x,y in zip(r,r[1:])) and r[3]>4*r[0] and r[0]<.009,r)
    r=ev("()=>[23,31].map(a=>{let n=0;for(let i=0;i<20000;i++){const p=RP(a);if(retDone(p,20,0,1))n++;}return n/20000})");ok('and it is what happens',abs(r[0]-.004)<.002 and abs(r[1]-.032)<.005,r)
    r=ev("()=>{const p=RP(35);let n=0;for(let i=0;i<3000;i++){p.inj=0;if(retDone(p,20,0,0))n++;}G.opt.inj=0;for(let i=0;i<3000;i++){p.inj=0;if(retDone(p,20,0,1))n++;}G.opt.inj=1;return n}");ok('safe when nobody tackles him, or with injuries off',r==0,r)
    # real live returns: the end of the play counts it once
    r=ev("""()=>{const o={};for(const [k,res] of [['tackle',{t:'tackle'}],['slide',{t:'tackle',slide:1}],['oob',{t:'oob'}],['td',{t:'td'}],['knee',{t:'tb',x:0,knee:1}],['fair',{t:'fair'}]]){let hurt=0,gm=null;for(let i=0;i<150;i++){const p=RP(35);p.frag=1;p.wk=3;kick0(3,1,()=>{});M.ks=1;cpuKoLive();const u=L.rt;L.st='run';L.car=u;L.start=5;u.x=30;finish({x:res.t==='td'?100:30,...res});hurt+=p.inj>0;gm=p.gm;L=null;}o[k]=[hurt,gm&&gm.kr||0,gm&&gm.kry||0,gm&&gm.krt||0];}return o}""")
    ok('live: only a tackle can hurt him, and only a real return counts',r['tackle'][0]>10 and all(r[k][0]==0 for k in('slide','oob','td','knee','fair')) and r['tackle'][1:]==[1,25,0] and r['td'][1:]==[1,95,1] and r['knee'][1]==r['fair'][1]==0,r)
    r=ev("()=>{const e=G.teams[3],x=(a,rk,n)=>{const p=RP(a,rk),z=perfXP(me(),e,10,20)[p.id];p.gm={kr:n,kry:n*22};return perfXP(me(),e,10,20)[p.id]-z};return[x(23,1,4),x(24,0,4),x(27,0,4),x(31,0,4),x(23,1,40)]}")
    ok('a rookie gains the most by far, with a cap',r[0]>20 and r[0]>2*r[1]>2*r[2]>2*r[3]>0 and r[4]<=34.01,r)
    r=ev("()=>{const n={me:0,kr:0,wk:0,inj:0};for(let y=0;y<3;y++){newLeague(12,'dynasty');G.opt.snd=0;while(G.phase==='season'){const f=returner(me());G.drama=null;simGame();if(f.gm&&f.gm.kr){n.me++;n.kr+=f.gm.kr;}n.wk++;}}return n}");ok('simulated games: he returns two to four a game or so',r['me']>r['wk']*.8 and 1.6<r['kr']/r['wk']<5,r)
    r=ev("()=>{newLeague(12,'dynasty');G.opt.snd=0;kick0(3,1,()=>{});G.opt.ret=0;const p=returner(me());let i=0;while(i++<20)kickoff(1);return p.gm&&p.gm.kr||returner(me())!==p}");ok('skipped returns count too',bool(r),r)
    r=ev("()=>{const p=RP(23,1);SUB.pos='Returns';SCREEN='gm';matchLine();const b=$('box').innerText;G.opt.inj=0;const c=retTab();G.opt.inj=1;const m=G.mode;G.mode='quick';const d=retTab();G.mode=m;return[/injury risk a game/.test(b),/XP a game/.test(b),/injury risk/.test(c),/XP a game/.test(d)]}");ok('the Returns tab shows both, unless they do not apply',r==[True,True,False,False],r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
