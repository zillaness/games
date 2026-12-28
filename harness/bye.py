# Bye week: shows up once after week 6, each pick does what it says, computer teams follow the rule, old saves work, and it plays by touch.
# usage: python3 harness/bye.py [older game file, whose saves must load]
from playwright.sync_api import sync_playwright
import os,sys
OLD=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','superb_owl_v1.19.html')
H="""window.to=(w,m)=>{newLeague(12,m||'dynasty');G.opt.snd=0;while(G.week<w){G.drama=null;simGame();}G.drama=null;};
 window.harm=(p,n,o)=>Object.assign(p,{inj:n,sev:2,it:'Knee sprain',ph:0,sx:0,wk:0},o||{});
 window.well=()=>G.teams.forEach(t=>t.ros.forEach(p=>{p.inj=0;p.wk=0;p.ph=0;}));0"""
with sync_playwright() as p:
    b=p.chromium.launch();E=[];bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
    g.goto('file:///tmp/superb_owl_test.html');g.evaluate(H)
    r=g.evaluate("""()=>{const on=[];newLeague(12,'dynasty');G.opt.snd=0;let n=0;while(G.phase==='season'&&n++<30){G.drama=null;if(byeOn()){on.push(G.week);takeBye('cash');}simGame();}return{on,w:me().w+me().l+me().d,all:G.teams.every(t=>t.w+t.l+t.d===12)}}""");ok('one bye, after week 6, and still 12 games for everyone',r['on']==[6] and r['w']==12 and r['all'],r)
    ok('next season has one too',g.evaluate("()=>{G.week=6;G.phase='season';const a=byeOn();G.year++;return !a&&byeOn()}"))
    ok('not in Gauntlet or a quick game',g.evaluate("()=>{const o=[];['run','quick'].forEach(m=>{newLeague(3,m);G.week=6;o.push(byeOn());});return!o.some(x=>x)}"))
    r=g.evaluate("""()=>{to(6);const w=G.week;gm('home');const o=[];['play','simwk','plan'].forEach(a=>{A[a]();o.push(SCREEN==='gm'&&G.week===w&&byeOn());});return o}""");ok('nothing plays until you pick',all(r),r)
    r=g.evaluate("""()=>{to(6);well();const R=me().ros,[a,b,c,d,e]=R;harm(a,5);harm(b,3);harm(c,0,{wk:2});harm(d,1,{it:'Suspended',sev:0});harm(e,6,{ph:1});const cash=G.cash,tr=G.train;takeBye('heal');return[a.inj,b.inj,b.wk,c.wk,d.inj,e.inj,e.ph,G.cash-cash,G.train-tr]}""");ok('heal: three weeks off each injury, nagging gone, suspension stays, still playing hurt',r==[2,0,0,0,1,3,1,0,0],r)
    r=g.evaluate("""()=>{const o=[];for(const k of['train','cash']){to(6);well();const a=me().ros[0],c=me().ros[1];harm(a,5);harm(c,0,{wk:2});const cash=G.cash,tr=G.train,led=G.led.length;takeBye(k);o.push([a.inj,c.wk,Math.round((G.cash-cash)*10)/10,G.train-tr,G.led.length-led]);}return o}""");ok('practice and money: one normal week of rest plus the reward',r==[[4,2,0,3,0],[4,2,5,0,1]],r)
    r=g.evaluate("""()=>{to(6);well();const t=G.teams[3],u=G.teams[4],q=t.ros.find(p=>p.id===t.dep.QB[0]);harm(q,5);const x=T=>T.ros.reduce((s,p)=>s+p.xp+ATT.reduce((z,k)=>z+p[k],0)*25,0),a=x(t),b=x(u);takeBye('cash');return{qb:q.inj,t:x(t)-a,u:Math.round(x(u)-b)}}""");ok('computer teams heal a hurt starter, or practice when healthy',r['qb']==2 and r['t']==0 and r['u']>60,r)
    ok('a second tap does nothing',g.evaluate("()=>{const c=G.cash;A.bye('cash');return G.cash===c}"))
    # by touch, each card
    for k in['heal','train','cash']:
        g.evaluate("()=>{to(6);well();harm(starters(me(),'QB')[0],4);harm(starters(me(),'WR')[0],2);harm(me().ros[9],0,{wk:1});gm('home')}");g.wait_for_timeout(80)
        if k=='heal':
            g.screenshot(path='/tmp/bye1.png');t=g.inner_text('#view');ok('screen names who is hurt and what is next',all(x in t for x in['Bye week','Heal up','Practice','Make money','Next up','out 1w (out 3w otherwise)']),'');ok('nothing runs off the side',g.evaluate("$('view').scrollWidth<=$('view').clientWidth+1"))
        g.locator('[data-a=bye][data-v=%s]'%k).tap();g.wait_for_timeout(80);ok(k+' works by touch and is spent',g.evaluate("!byeOn()&&TAB")==('train' if k=='train' else 'home'));g.screenshot(path='/tmp/bye_%s.png'%k)
    g.evaluate("()=>{gm('home')}");ok('then week 7 is ready to play','Week 7 of 12' in g.inner_text('#view'))
    g.evaluate("()=>{SUB.lg='Schedule';gm('league')}");ok('schedule shows it','Made money' in g.inner_text('#view'))
    ok('kept through save and load',g.evaluate("()=>{save();load('dynasty');return G.bye===G.year&&G.bk==='cash'&&!byeOn()}"))
    # Rest is a visible choice on the Medical screen
    r=g.evaluate("()=>{newLeague(12,'dynasty');well();const p=me().ros[0];harm(p,4);gm('med');return p.id}");t=g.inner_text('#view');ok('knee sprain: Rest is shown, picked, with its catch','✓ Rest, 4 weeks' in t and 'leaves a nagging injury' in t and 'Surgery, 6 to 9 weeks' in t and 'Play hurt' in t);ok('medical screen fits',g.evaluate("$('view').scrollWidth<=$('view').clientWidth+1"));g.screenshot(path='/tmp/rest.png')
    g.locator('#view [data-a=hurtplay]').tap();g.wait_for_timeout(80);a='✓ Play hurt' in g.inner_text('#view') and g.evaluate("me().ros[0].ph")==1;g.locator('#view [data-a=sit]').tap();g.wait_for_timeout(80);ok('switch to playing hurt and back to rest',a and '✓ Rest' in g.inner_text('#view') and g.evaluate("me().ros[0].ph")==0)
    ok('the catch is true: rest leaves it nagging, a small sprain does not',g.evaluate("()=>{const [p,q]=me().ros;harm(p,4);harm(q,2,{sev:1});for(let i=0;i<4;i++){healWeek(p);healWeek(q);}return p.inj===0&&p.wk===1&&q.inj===0&&!q.wk}"))
    g.evaluate("()=>{well();harm(me().ros[0],1,{sev:1});harm(me().ros[1],7,{sx:1});gm('med')}");t=g.inner_text('#view');ok('small sprain and after surgery: fully healed, no catch',t.count('comes back fully healed')==2 and 'leaves a nagging' not in t and 'Rest, 1 week\n' in t+'\n')
    # offseason surgery
    g.evaluate("()=>{newLeague(12,'dynasty');G.opt.snd=0;while(G.phase!=='resign'){G.drama=null;simGame();}well();const [a,b]=me().ros;a.wk=2;harm(b,3);b.sx=0;delete b.ops;delete a.ops;gm('home')}")
    t=g.inner_text('#view');ok('season end: Home lists who could have surgery','Offseason surgery' in t and '2 nagging injuries' in t and 'out 3 weeks next season' in t);g.screenshot(path='/tmp/op.png');ok('panel fits',g.evaluate("$('view').scrollWidth<=$('view').clientWidth+1"))
    r=g.evaluate("()=>{const p=me().ros[0];A.surg(p.id);const t=$('box').innerText;A.close();return t}");ok('it says he is ready for the opener','ready for the opener' in r,r[:90])
    i=g.evaluate("me().ros[0].id");g.locator('#view [data-a=surg][data-v="%d"]'%i).tap();g.locator('[data-a=dosurg]').tap();g.wait_for_timeout(80);ok('done by touch, once per offseason',g.evaluate("()=>{const p=me().ros[0];return p.ops===G.year&&p.inj===0&&(p.wk===0||p.wk===3)&&!canOp(p)}"));g.evaluate("A.close()")
    r=g.evaluate("()=>{const n=6000,p=me().ros[0];let c=0,o=0;for(let i=0;i<n;i++){p.wk=1;p.inj=0;p.sx=0;delete p.ops;surgery(p);if(p.wk===2)c++;else if(p.wk||p.inj)o++;}const q=me().ros[1];q.wk=1;q.inj=3;q.sx=0;delete q.ops;surgery(q);const inj=q.inj;p.wk=0;newSeason0();return{c:c/n,o,inj}}".replace('newSeason0()','0'));ok('1 in 20 has complications, a long injury keeps its weeks',.035<r['c']<.065 and r['o']==0 and r['inj']==3,r)
    r=g.evaluate("()=>{const f=t=>t.ros.filter(p=>p.wk>0).length;let ai=0,mine=0,bad=0;for(let y=0;y<3;y++){newLeague(12,'dynasty');G.opt.snd=0;while(G.phase!=='resign'){G.drama=null;if(byeOn())takeBye('cash');simGame();}G.teams.forEach(t=>{if(t.i!==G.me){ai+=f(t);bad+=t.ros.filter(canOp).length;}});}return{ai:ai/3,bad}}");ok('computer teams all get it too',r['bad']==0 and r['ai']<8,r)
    r=g.evaluate("()=>{toFA();const a=offNow();toDraft();const b=offNow();while(curPick())curPick().own===G.me?draftP(G.cls[0]):aiDraft();newSeason();const p=me().ros[0];p.wk=1;p.inj=0;const h=opPanel();surgery(p);return[a,b,offNow(),h,p.inj>=6]}");ok('open until training camp, then surgery costs weeks again',r==[True,True,False,'',True],r)
    # saves from an older version
    for w,want in((4,True),(6,True),(9,False)):
        g.goto('file://'+os.path.abspath(OLD));g.evaluate(H);tx=g.evaluate("w=>{to(w);return JSON.stringify(G)}",w)
        g.goto('file:///tmp/superb_owl_test.html');g.evaluate(H);r=g.evaluate("""tx=>{localStorage.clear();localStorage.setItem(KEY+'dynasty',tx);A.cont('dynasty');const w=G.week;let on=0,n=0;while(G.phase==='season'&&n++<20){G.drama=null;if(byeOn()){on++;takeBye('heal');}simGame();}return{w,on,g:me().w+me().l+me().d}}""",tx);ok('older save in week %d'%(w+1),r=={'w':w,'on':int(want),'g':12},r)
    print('errors',E,'RESULT','PASS' if not bad and not E else 'FAIL')
