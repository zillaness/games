# Save slots and renaming: a save made by the published game loads untouched as slot 1, slots stay separate, nine long saves fit, deleting and replacing ask first, names follow everywhere.
# usage: python3 harness/slots.py [older game html, default superb_owl_v1.14.html, the version on the site before slots]
import os,sys,http.server,threading,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OLD=sys.argv[1] if len(sys.argv)>1 else 'superb_owl_v1.14.html'
D='/tmp/slots_site';os.makedirs(D,exist_ok=True)
H=type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None,'end_headers':lambda s:(s.send_header('Cache-Control','no-store'),http.server.SimpleHTTPRequestHandler.end_headers(s))[1]})
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_port}/g.html'
put=lambda f:open(D+'/g.html','w').write(open(f).read())
bad=0
def ok(n,v):
    global bad
    bad+=not v;print(('PASS ' if v else 'FAIL ')+n)
RAW="k=>localStorage.getItem('sunday_dynasty_1_'+k)"
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True);g=c.new_page();g.set_default_timeout(6000);idle=lambda:(g.wait_for_timeout(150),g.wait_for_function('!packing'));E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' and '404' not in x.text else None)
    # 1. saves made by the older game, one paused mid-game
    put(f'{ROOT}/{OLD}');g.goto(U);g.evaluate("localStorage.clear()");g.goto(U)
    g.evaluate("""()=>{for(const [m,t] of [['office',3],['run',9],['dynasty',12]]){A.mode(m);A.start(t);if(m==='run')A.reward(0);else for(let i=0;i<4;i++)finishWeek([24,10],true);G.cash=33.3;save();}
      record('season',me().ros[0],{py:999},2027);save();gm('home');A.play();A.recv('1');L=null;K=null;M.sc=[7,3];M.phase='call';keepLive();}""")
    before={k:g.evaluate(RAW,k) for k in('dynasty','office','run','live')}
    put('/tmp/superb_owl_test.html');g.goto(U);g.wait_for_timeout(300)
    ok('paused game from the older version comes back',g.evaluate("SCREEN==='match'&&G.me===12&&M.sc.join()==='7,3'"))
    ok('nothing was changed by the update (idle slots may get compressed)',all(g.evaluate("async([k,v])=>{const o=async s=>packed(s)?await gunz(s):s;return await o(localStorage.getItem('sunday_dynasty_1_'+k))===await o(v)}",[k,v]) for k,v in before.items() if k!='live'))
    g.click('[data-a=leave]');g.click('[data-a=mode][data-v=dynasty]');t=g.inner_text('#box');ok('old save is listed as slot 1',"Slot 1: 2027, week 5, 4-0, game in progress" in t and t.count('empty')==2);g.screenshot(path='/tmp/sl1.png')
    g.click('[data-a=cont]');ok('Continue returns to the paused game',g.evaluate("SCREEN==='match'&&M.sc.join()==='7,3'"))
    g.evaluate("A.leave()")
    for m,me in(('office',3),('run',9)):
        g.evaluate("m=>{A.mode(m);A.cont(m)}",m);idle();ok(f'old {m} save loads',g.evaluate("([m,t])=>G.mode===m&&G.me===t&&G.cash===33.3",[m,me]));g.evaluate("A.menu()")
    o=g.evaluate("t=>{const x=JSON.parse(t);return[x.me,x.nid,x.cash,x.week,x.teams.length,x.teams[x.me].ros.map(p=>p.id+p.n+p.ovr).join()].join('|')}",before['dynasty'])
    ok('idle slot was compressed',g.evaluate(RAW,'dynasty').startswith('SD1.'))
    ok('paused game survives looking at other saves',g.evaluate("liveMode()==='dynasty'"))
    g.evaluate("dropLive();LM=null;A.mode('dynasty')");g.click('[data-a=cont]');idle()
    ok('compressed old dynasty opens exactly as it was',g.evaluate("SCREEN==='gm'&&[G.me,G.nid,G.cash,G.week,G.teams.length,me().ros.map(p=>p.id+p.n+p.ovr).join()].join('|')")==o)
    # 2. slots stay apart, and a paused game is protected
    g.evaluate("A.play();A.recv('1');L=null;K=null;M.phase='call';keepLive();A.leave()")
    g.click('[data-a=mode][data-v=dynasty]');g.click('[data-a=newslot][data-v="2"]');ok('new game screen names the slot','slot 2' in g.inner_text('#box'));g.click('[data-a=teams]');g.click('[data-a=team][data-v="20"]');g.click('[data-a=start]')
    ok('slot 2 starts',g.evaluate("G.me===20&&G.sl===2&&!!rawOf('dynasty_2')"))
    g.click('#view [data-a=play]');ok('kickoff warns about the paused game','game in progress' in g.inner_text('#box') and 'Dynasty slot 1' in g.inner_text('#box'));g.screenshot(path='/tmp/sl2.png')
    g.click('[data-a=close]');ok('Not now keeps it',g.evaluate("liveMode()==='dynasty'&&SCREEN==='gm'"))
    g.click('#view [data-a=play]');g.click('[data-a=kickgo]');ok('Start this one kicks off',g.evaluate("SCREEN==='match'&&M&&G.me===20"));g.evaluate("A.recv('1');L=null;K=null;M.phase='call';keepLive()");g.reload();g.wait_for_timeout(200);ok('paused slot 2 game resumes in slot 2',g.evaluate("G.sl===2&&G.me===20"));g.evaluate("A.quitgame()");g.wait_for_timeout(300)
    # 3. renaming
    g.evaluate("A.mode('dynasty');A.cont('dynasty')");idle();g.evaluate("gm('roster')")
    pid=g.evaluate("me().ros[0].id");g.evaluate("A.player(me().ros[0].id)");g.click('[data-a=ren]');g.screenshot(path='/tmp/sl3.png');g.fill('#nm','  O\'Sam <b>"Rocket"</b> Cao');g.keyboard.press('Enter')
    n=g.evaluate("me().ros[0].n");ok('name is cleaned and capped: '+n,n.startswith("O'Sam bRocket") and len(n)<=22 and '<' not in n)
    ok('card and roster show it',n in g.inner_text('#box') and n in g.inner_text('#view'));ok('franchise record follows',g.evaluate("G.rec.season.py[1]")==n)
    g.evaluate("A.ren(me().ros[0].id)");g.fill('#nm','   ');g.click('[data-a=doren]');ok('empty name refused',g.evaluate("me().ros[0].n")==n)
    g.fill('#nm','Zeus');g.click('[data-a=doren]');ok('one-word name works on the field',g.evaluate("lastN(me().ros[0])==='Zeus'&&lastN({n:'Al De Soto'})==='De Soto'"))
    ok('id kept, league only changed once',g.evaluate("id=>me().ros[0].id===id&&G.teams.flatMap(t=>t.ros).filter(p=>p.n==='Zeus').length===1",pid))
    g.evaluate("A.close();A.player(G.fa[0].id)");ok('no rename for players who are not yours',g.locator('#box [data-a=ren]').count()==0);g.evaluate("A.close();A.menu()")
    g.reload();g.evaluate("A.cont('dynasty')");idle();ok('name is saved',g.evaluate("me().ros[0].n")=='Zeus')
    # 4. codes into a chosen slot, replace asks, delete asks
    code=g.evaluate("pack(JSON.stringify(G))");g.evaluate("A.menu();A.mode('dynasty');A.restore()");g.fill('#code',code);g.click('[data-a=chkcode]');g.wait_for_selector('[data-a=usecode][data-v="3"]');g.screenshot(path='/tmp/sl4.png')
    g.click('[data-a=askcode][data-v="2"]');ok('replacing asks','overwritten' in g.inner_text('#box'));g.click('[data-a=impsheet]');g.click('[data-a=usecode][data-v="3"]');idle();ok('code lands in slot 3 only',g.evaluate("G.sl===3&&G.me===12&&slotInfo('dynasty_2').me===20"))
    g.evaluate("A.menu();A.mode('dynasty')");g.click('[data-a=delslot][data-v="3"]');ok('delete asks','cannot be undone' in g.inner_text('#box'));g.screenshot(path='/tmp/sl5.png');g.click('[data-a=slots]');ok('Keep it keeps it',g.evaluate("hasSave('dynasty_3')"))
    g.click('[data-a=delslot][data-v="2"]');g.click('[data-a=backup]');g.wait_for_selector('#code');cd=g.input_value('#code');ok('save code of an idle slot is that slot',g.evaluate("c=>unpack(c).then(x=>x.me)",cd)==20);g.click('[data-a=slots]')
    g.click('[data-a=delslot][data-v="3"]');g.click('[data-a=dodel]');g.evaluate("A.menu()");ok('deleted slot stays deleted, others stay',g.evaluate("!hasSave('dynasty_3')&&hasSave('dynasty')&&hasSave('dynasty_2')"))
    # 5. nine long saves plus a paused game
    g.evaluate("localStorage.clear()");g.reload()
    peak=g.evaluate("""async()=>{let peak=0;const size=()=>{let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=k.length+localStorage.getItem(k).length;}return n;};
      for(const m of ['dynasty','office'])for(let n=1;n<=3;n++){SET={m,sl:n,o:Object.assign({},DEF[m])};A.start(n);for(let y=0;y<7;y++){while(G.phase==='season'||G.phase==='playoffs')finishWeek(myGame()?[21,20]:null,true);toFA();toDraft();while(curPick())aiDraft();newSeason();}gm('home');peak=Math.max(peak,size());while(packing)await new Promise(r=>setTimeout(r,20));await packIdle();}
      for(let n=1;n<=3;n++){SET={m:'run',sl:n,o:Object.assign({},DEF.run)};A.start(n);A.reward(0);peak=Math.max(peak,size());while(packing)await new Promise(r=>setTimeout(r,20));await packIdle();}
      A.menu();await A.cont('dynasty_2');A.play();A.recv('1');L=null;K=null;M.phase='call';keepLive();while(packing)await new Promise(r=>setTimeout(r,20));await packIdle();peak=Math.max(peak,size());return[Math.round(peak/1024),Math.round(size()/1024),allSids().filter(hasSave).length,FULL];}""")
    print('KB of text at worst, at rest, slots filled, save failures:',peak);ok('nine long saves and a paused game stay under half the usual limit',peak[0]<2500 and peak[2]==9 and peak[3]==0)
    ok('every slot opens',g.evaluate("""async()=>{dropLive();LM=null;for(const id of allSids()){await A.cont(id);if(gid(G)!==id)return false;while(packing)await new Promise(r=>setTimeout(r,20));}return true;}"""))
    # 6. a full browser says so and keeps the last good save
    g.evaluate("A.menu()");g.evaluate("A.cont('dynasty')");idle();w=g.evaluate(RAW,'dynasty');g.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.endsWith('_dynasty'))throw Error('full');return o.call(this,k,v);};G.cash=1;save();}");g.wait_for_timeout(200);ok('failed save warns and keeps the last one','out of room' in g.inner_text('#toast') and g.evaluate(RAW,'dynasty')==w)
    g.reload();g.evaluate("localStorage.setItem('sunday_dynasty_1_dynasty','SD1.broken')");g.evaluate("A.mode('dynasty');A.cont('dynasty')");g.wait_for_timeout(300);ok('a damaged slot is reported, not opened',g.evaluate("SCREEN==='title'") and 'could not be read' in g.inner_text('#toast'))
print('errors',E,'RESULT','PASS' if not bad and not E else 'FAIL')
