# Fewer positions: one kicker, and corners and safeties as DBs. New games start merged, old saves stay separate, switching loses nobody and can be undone, and every mix plays.
# usage: python3 harness/positions.py [older game file, whose saves must load]
from playwright.sync_api import sync_playwright
import os,sys
OLD=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','superb_owl_v1.36.1.html')
H="""window.snapAll=()=>JSON.stringify([G.teams.map(t=>t.ros.map(p=>[p.id,p.pos,p.ovr,p.pot,p.tr,p.sal])),G.fa.map(p=>[p.id,p.pos,p.ovr,p.pot,p.tr]),G.cls.map(p=>[p.id,p.pos,p.ovr,p.pot,p.tr]),POS.map(k=>me().dep[k])]);
 window.mk=(k,d)=>{setup0={kp:k,db:d};newLeague(12,'dynasty');G.opt.snd=0;SUB={};};
 window.sane=()=>{const ids=new Set(),o=[];G.teams.forEach(t=>{t.ros.forEach(p=>{if(ids.has(p.id))o.push('dup');ids.add(p.id);if(!POS.includes(p.pos))o.push('pos '+p.pos);if(!isFinite(p.ovr+p.pot))o.push('nan');if(p.tr>=0&&!TRAIT[p.pos][p.tr])o.push('ability');});if(POS.some(k=>new Set(t.dep[k]).size!==t.ros.filter(p=>p.pos===k).length))o.push('depth '+t.i);});return[...new Set(o)];};0"""
with sync_playwright() as p:
    b=p.chromium.launch();E=[];bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));ev=g.evaluate;URL='file:///tmp/superb_owl_test.html'
    # a league from the older version, saved and opened here
    g.goto('file://'+os.path.abspath(OLD));ev("()=>{newLeague(12,'dynasty');G.opt.snd=0;while(G.week<9){G.drama=null;simGame();}save();}");n=ev("me().ros.map(p=>p.id+p.pos+p.ovr).join()")
    g.goto(URL);ev(H);ok('an older save opens with nothing changed',ev("load('dynasty')")and ev("me().ros.map(p=>p.id+p.pos+p.ovr).join()")==n and ev("POS.length")==11)
    for o in['kp','db']:
        r=ev("""o=>{const a=snapAll(),n=G.teams.map(t=>t.ros.length).join(),c=capUsed(me());posSwitch(o,1);const s=sane(),len=POS.length,same=G.teams.map(t=>t.ros.length).join()===n&&capUsed(me())===c;posSwitch(o,0);const z=snapAll();return{s,len,same,back:z===a}}""",o);ok(o+' on in an old save: everyone kept, and back again exactly',not r['s'] and r['len']==(10 if o=='kp' else 10) and r['same'] and r['back'],r)
    r=ev("""()=>{me().ros.forEach(p=>p.inj=0);const q=id=>starters(me(),id).map(p=>p.id),k=q('K')[0],cb=q('CB'),s=q('S'),u=starters(me(),'P')[0].id;posSwitch('kp',1);posSwitch('db',1);return{n:POS.length,k:kicker(me(),'K').id===k&&kicker(me(),'P').id===k&&me().dep.K.includes(u),cb:q('CB').join()===cb.join(),s:q('S').join()===s.join(),s2:sane()}}""");ok('both on: nine positions, your kicker, corners and safeties keep their jobs',r['n']==9 and r['k'] and r['cb'] and r['s'] and not r['s2'],r)
    r=ev("async()=>{G.opt.snd=0;save();const c=await pack(JSON.stringify(G)),g=await unpack(c);return g.opt.kp===1&&g.teams[12].ros.some(p=>p.pos==='DB')}");ok('save codes work',r)
    r=ev("()=>{const a=G;G=null;mk(0,0);const n=POS.length;return[n,load('dynasty'),POS.length,TRAIT.K.length]}");ok('each league keeps its own setting',r==[11,True,9,6],r)
    # new players
    r=ev("""()=>{mk(1,1);let k=0,q=0,u=0,d=0;for(let i=0;i<200;i++){mkClass();G.cls.forEach(p=>{if(p.pos==='K'){k++;if(p.tr<0)u++;else if(p.tr>=2)q++;}if(p.pos==='DB')d++;if(!POS.includes(p.pos))u+=1e6;});}return{perDraft:k/200,punt:q/k,none:u,db:d/200}}""");ok('every draft kicker has one ability, about half of them for punting',r['none']==0 and .42<r['punt']<.58 and r['perDraft']>=3,r)
    # whole seasons in every mix, switching halfway in some
    for k,d in[(0,0),(1,0),(0,1),(1,1)]:
        r=ev("""([k,d])=>{const s=[];mk(k,d);for(let y=0;y<3;y++){let n=0;while((G.phase==='season'||G.phase==='playoffs')&&n++<40){if(G.drama)G.drama=null;if(byeOn())takeBye('cash');simGame();}if(y===1){posSwitch('kp',!G.opt.kp);posSwitch('db',!G.opt.db);}G.cexp=[];toFA();toDraft();while(curPick())aiDraft();newSeason();s.push(...sane());}return[...new Set(s)]}""",[k,d]);ok('three seasons with kp %d, db %d'%(k,d),not r,r)
    # the field
    r=ev("""()=>{mk(1,1);newMatch(5,1);M.phase='live';const o=[],n={};for(const p of PLAYS)for(const f of DPLAYS){for(const s of[0,1]){M.pos=s;M.los=40;firstTen();setup(p,f);const D=L.ag.filter(a=>a.side==='D');if(D.length!==11||new Set(D.map(a=>a.p.id)).size!==11||D.some(a=>a.p.fill||!isFinite(topV(a)+a.x+a.y)))o.push(f.n);D.forEach(a=>{const z=spotOn(a);n[z]=(n[z]||0)+1;});}}M.pos=1;setup(PLAYS[0],DPLAYS[0]);const w=['CB','S'].map(k=>{pickDef(k);return L.me.role;});const cb=starters(me(),'CB').map(p=>p.id),sf=starters(me(),'S').map(p=>p.id);return{bad:[...new Set(o)],spots:Object.keys(n).sort().join(),w,dis:!cb.some(i=>sf.includes(i))&&cb.length===3&&sf.length===2}}""");ok('eleven different defenders on every call, corners and safeties at their spots',not r['bad'] and r['spots']=='CB,DL,LB,S' and r['w']==['CB','S'] and r['dis'],r)
    r=ev("""()=>{const o=[];for(let i=0;i<40;i++){const s=i%2;M.pos=s;M.los=40;firstTen();L=null;M.phase='live';puntLive({s,p:kicker(teamOf(s),'P'),f:flight(50,24,0,0,0),at:.9});const ids=L.ag.map(a=>a.p.id);if(L.ag.length!==22||new Set(ids).size!==22||L.ag.some(a=>!isFinite(topV(a))))o.push([L.ag.length,new Set(ids).size].join());if(L.pn.p.pos!=='K')o.push('punter '+L.pn.p.pos);}return[...new Set(o)]}""");ok('punts: 22 different men, and the kicker punts',not r,r)
    r=ev("""()=>{const o=[];for(let i=0;i<40;i++){const s=i%2;M.pos=1-s;M.los=35;L=null;M.phase='live';koRun({s,p:kicker(teamOf(s),'K'),f:flight(40,24,0,0,0),at:.9});const n=new Set(L.ag.map(a=>a.p.id)).size;if(L.ag.length!==22||n!==22||L.ag.some(a=>!isFinite(topV(a))))o.push([L.ag.length,n].join());}return[...new Set(o)]}""");ok('kickoffs: 22 different men',not r,r)
    r=ev("()=>{const h=holder(me());return h.pos==='QB'&&h!==depth(me(),'QB')[0]&&h!==kicker(me(),'K')}");ok('the backup quarterback holds on fakes',r)
    r=ev("()=>{const k=kicker(me(),'K');k.tr=TRAIT.K.findIndex(t=>t[0]==='Hang Time');return hangPlus(k)>1&&!has(k,'Big Leg')}");ok('a punting ability works, and he has no kicking one',r)
    # by touch
    g.goto(URL);ev(H);ev("()=>{localStorage.clear();A.mode('dynasty')}");g.wait_for_timeout(100);t=g.inner_text('#modal');ok('new game offers both, merged picked',all(x in t for x in['Kickers','Secondary']) and ev("[...document.querySelectorAll('#modal .gold')].map(e=>e.dataset.v).filter(v=>/^(kp|db):/.test(v)).join()")=='kp:1,db:1');g.locator('[data-v="kp:1"]').scroll_into_view_if_needed();g.screenshot(path='/tmp/pos1.png')
    ev("()=>A.start(12)");ok('and that is what you get',ev("POS.join()")=='QB,RB,WR,TE,OL,DL,LB,DB,K' and ev("SCREEN")=='gm')
    ev("()=>{G.opt.snd=0;gm('roster')}");g.locator('[data-a=pos][data-v=DB]').tap();g.wait_for_timeout(80);ok('the roster page says who plays where','next 2 safety' in g.inner_text('#view') and g.locator('#view .pl').count()==7);ok('nothing runs off the side',ev("$('view').scrollWidth<=$('view').clientWidth+1"));g.screenshot(path='/tmp/pos2.png')
    g.locator('[data-a=pos][data-v=K]').tap();g.wait_for_timeout(80);g.screenshot(path='/tmp/pos3.png')
    ev("gm('opt')");g.locator('#view [data-v="kp:0"]').tap();g.wait_for_timeout(80);ok('switch from Options',ev("POS.includes('P')&&!G.opt.kp&&G.opt.db===1"));ok('and it says if you are short a man','short at' in g.inner_text('body') if ev("!me().ros.some(p=>p.pos==='P')||!me().ros.some(p=>p.pos==='K')") else True);g.screenshot(path='/tmp/pos4.png')
    g.locator('#view [data-v="kp:1"]').tap();ev("gm('scout')");ok('draft page opens',g.locator('#view .pl').count()>50)
    for tab in['home','roster','train','staff','money','med','trade','fa','league']:ev("t=>gm(t)",tab)
    ok('no switching during a game',ev("()=>{newMatch(5,1);SCREEN='match';const h=optsHTML(G.opt,'dynasty');return !h.includes('kp:')&&!h.includes('db:')}"))
    ok('no errors',not E,E);print('RESULT','PASS' if not bad else 'FAIL')
