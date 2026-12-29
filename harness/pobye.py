# First-round playoff bye: 7 teams a conference, only the 1 seed sits out, each pick does what it says, old brackets and paused games still work.
# usage: python3 harness/pobye.py [older game file with 8 team brackets]
from playwright.sync_api import sync_playwright
import os,sys
OLD=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','superb_owl_v1.36.html')
H="""window.harm=(p,n,o)=>Object.assign(p,{inj:n,sev:2,it:'Knee sprain',ph:0,sx:0,wk:0},o||{});
 window.well=()=>G.teams.forEach(t=>t.ros.forEach(p=>{p.inj=0;p.wk=0;p.ph=0;}));
 window.po=(s,m)=>{newLeague(12,m||'dynasty');G.opt.snd=0;G.opt.inj=0;while(G.phase==='season'){G.drama=null;if(byeOn())takeBye('cash');finishWeek(s,true);}G.drama=null;};0"""
with sync_playwright() as p:
    b=p.chromium.launch();E=[];bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
    new=lambda:(g.goto('file:///tmp/superb_owl_test.html'),g.evaluate(H))
    new()
    r=g.evaluate("""()=>{po([30,10]);const s=[seeds(0),seeds(1)],f=G.br.flatMap(m=>onBye(m)?[m[0]]:m.slice(0,2));return{n:G.br.length,by:G.br.filter(onBye).map(m=>m[0]).join()===s.map(q=>q[0]).join(),teams:new Set(f).size,seven:s.every(q=>q.length===7),me:s.some(q=>q[0]===G.me),on:byeOn(),pairs:G.br.slice(1,4).map(m=>[s[0].indexOf(m[0])+1,s[0].indexOf(m[1])+1])}}""")
    ok('7 a side, each 1 seed off, 4-5 2-7 3-6',r=={'n':8,'by':True,'teams':14,'seven':True,'me':True,'on':True,'pairs':[[4,5],[2,7],[3,6]]},r)
    ok('nothing plays until you pick',g.evaluate("()=>{gm('home');return ['play','simwk','plan'].every(a=>{A[a]();return G.rd===0&&byeOn()&&SCREEN==='gm'})}"))
    r=g.evaluate("""()=>{po([30,10]);well();const [a,b,c,d,e]=me().ros;harm(a,5);harm(b,3);harm(c,0,{wk:2});harm(d,1,{it:'Suspended',sev:0});harm(e,6,{ph:1});const cash=G.cash;takeBye('heal');return[a.inj,b.inj,b.wk,c.wk,d.inj,e.inj,e.ph,G.cash-cash,G.rd,G.train-weekTrain()]}""");ok('heal: three weeks off each injury, nagging gone, suspension stays, still playing hurt',r==[2,0,0,0,1,3,1,0,1,0],r)
    r=g.evaluate("""()=>['train','cash'].map(k=>{po([30,10]);well();const a=me().ros[0],c=me().ros[1];harm(a,5);harm(c,0,{wk:2});const cash=G.cash,l=G.led.length;takeBye(k);return[a.inj,c.wk,Math.round((G.cash-cash)*10)/10,G.train-weekTrain()]})""");ok('practice and money: one week of rest plus the reward',r==[[4,2,0,3],[4,2,5,0]],r)
    r=g.evaluate("""()=>{po([30,10]);takeBye('cash');const m=myGame(),x={rd:G.rd,n:G.br.length,home:!!m&&m[0]===G.me,again:takeBye('cash'),off:!byeOn(),out:G.out[G.me]==null&&Object.keys(G.out).length};let k=0;while(G.phase==='playoffs'&&k++<9)finishWeek(myGame()?[30,10]:null,true);return{...x,k,champ:G.champ===G.me,ph:G.phase,order:new Set(G.order).size,last:G.order[31]===G.me}}""");ok('then a home Divisional round game, and three wins take the title',r=={'rd':1,'n':4,'home':True,'again':False,'off':True,'out':6,'k':3,'champ':True,'ph':'resign','order':32,'last':True},r)
    r=g.evaluate("""()=>{po([30,10]);const o=G.br.filter(onBye).map(m=>m[0]).find(i=>i!==G.me),t=G.teams[o];const run=h=>{well();const q=t.ros.find(p=>p.id===t.dep.QB[0]);if(h)harm(q,5);const s=JSON.stringify(G);takeBye('cash');const v=t.ros.find(p=>p.id===q.id).inj;G=JSON.parse(s);return v};return run(1)}""");ok('the other 1 seed heals a hurt starter',r==2,r)
    r=g.evaluate("""()=>{let hurt=0;for(let i=0;i<25;i++){po([30,10]);G.opt.inj=1;well();takeBye('cash');hurt+=me().ros.filter(p=>p.inj).length;}return hurt}""");ok('nobody gets hurt on the week off',r==0,r)
    r=g.evaluate("""()=>{po([10,30]);const a=!byeOn()&&!myGame();gm('home');const t=$('view').innerText.includes('Your season is over');const on=['run','quick'].map(m=>{newLeague(3,m);return byeOn()});return[a,t,on.some(x=>x)]}""");ok('missing the playoffs works as before, no bye in other modes',r==[True,True,False],r)
    r=g.evaluate("""()=>{const o={};for(let y=0;y<40;y++){newLeague(12,'dynasty');G.opt.snd=0;let n=0;while(G.phase!=='resign'&&n++<40){G.drama=null;if(byeOn()){if(poBye())o.bye=(o.bye||0)+1;takeBye(['heal','train','cash'][y%3]);}else simGame();}if(G.phase!=='resign')o.stuck=1;else if(!G.br)o.x=1;const s=G.br&&G.champ;o.seasons=(o.seasons||0)+1;}return o}""");ok('40 simulated seasons finish',r.get('seasons')==40 and 'stuck' not in r,r)
    for k in['heal','train','cash']:
        g.evaluate("()=>{po([30,10]);well();harm(starters(me(),'QB')[0],4);harm(starters(me(),'WR')[0],2);gm('home')}");g.wait_for_timeout(80)
        if k=='heal':
            g.screenshot(path='/tmp/pobye1.png');t=g.inner_text('#view');ok('screen explains it',all(x in t for x in['First-round bye','1 seed','the winner of','Heal up','Practice','Make money']));ok('fits',g.evaluate("$('view').scrollWidth<=$('view').clientWidth+1"))
            g.evaluate("SUB.lg='Playoffs';gm('league')");ok('bracket tab shows both byes',g.inner_text('#view').count('first-round bye')==2);g.screenshot(path='/tmp/pobye2.png');g.evaluate("gm('home')")
        g.locator('[data-a=bye][data-v=%s]'%k).tap();g.wait_for_timeout(80);ok(k+' works by touch',g.evaluate("!byeOn()&&G.rd===1&&TAB")==('train' if k=='train' else 'home'))
    g.evaluate("gm('home')");t=g.inner_text('#view');ok('Divisional round is ready','Divisional round' in t and 'Kick off' in t)
    r=g.evaluate("()=>{po([30,10],'office');gm('home');const a=byeOn();save();load('office');return[a,byeOn()]}");ok('Front office too, kept through save and load',r==[True,True],r)
    # brackets from the older version
    def old(s,live=''):
        g.goto('file://'+os.path.abspath(OLD));g.evaluate(H);tx=g.evaluate("s=>{po(s);return JSON.stringify(G)}",s);lv=g.evaluate("()=>{const m=myGame();kick0(m[0]===G.me?m[1]:m[0],1,doneFor('dynasty'));setCoin(true);M.phase='call';keepLive();return localStorage.getItem(LIVE)}") if live else None
        new();return g.evaluate("""([tx,lv])=>{localStorage.clear();LM=null;localStorage.setItem(KEY+'dynasty',tx);if(lv)localStorage.setItem(LIVE,lv);const w=JSON.parse(tx).br.map(m=>m.join()).join(';');A.cont('dynasty');const o={scr:SCREEN,same:G.br.map(m=>m.join()).join(';')===w,on:byeOn(),n:G.br.length};if(lv)M.auto=true;if(byeOn())takeBye('heal');else finishWeek(myGame()?[30,10]:null,true);o.rd=G.rd;o.n2=G.br.length;let k=0;while(G.phase==='playoffs'&&k++<9)finishWeek(myGame()?[30,10]:null,true);o.end=G.phase;o.champ=G.champ===G.me;return o}""",[tx,lv])
    r=old([30,10]);ok('older save, 1 seed waiting in the Wild card round: gets the bye',r=={'scr':'gm','same':False,'on':True,'n':8,'rd':1,'n2':4,'end':'resign','champ':True},r)
    r=old([30,10],1);ok('older save, that game already kicked off: resumes and counts',r=={'scr':'match','same':True,'on':False,'n':8,'rd':1,'n2':4,'end':'resign','champ':True},r)
    r=old([10,30]);ok('older save, not a 1 seed: bracket untouched',r['same'] and not r['on'] and r['end']=='resign',r)
    print('errors',E,'RESULT','PASS' if not bad and not E else 'FAIL')
