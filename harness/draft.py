# Draft: one position at a time with sorting inside it, need marks that follow the roster and every pick, auto draft (one pick, the rest) that ignores scouting reports. Works with any list of positions.
from playwright.sync_api import sync_playwright
SETUP="""()=>{newLeague(12,'dynasty');G.opt.snd=0;SUB={};while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,17]:null,true);}G.cexp=[];toFA();toDraft();G.drama=null;unmodal();let k;while((k=curPick())&&k.own!==G.me)aiDraft();gm('scout')}"""
ROWS="[...document.querySelectorAll('#view .pl')].map(e=>e.querySelector('.nm .dim').textContent)"
with sync_playwright() as p:
    b=p.chromium.launch();r={};E=[]
    for name,o in (('phone',dict(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)),('small',dict(viewport={'width':667,'height':375},has_touch=True,is_mobile=True)),('pc',dict(viewport={'width':1440,'height':900}))):
        g=b.new_context(**o).new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');ev=g.evaluate;click=lambda s:g.locator(s).first.click();R=lambda k,v:r.__setitem__(name+' '+k,v)
        ev(SETUP.replace("SUB={};","SUB={};posSwitch('kp',1);posSwitch('db',1);",1) if name=='phone' else SETUP);R('positions',ev('POS.length')==(9 if name=='phone' else 11));g.screenshot(path=f'/tmp/dr_{name}_all.png')
        R('buttons',ev("()=>[...document.querySelectorAll('[data-a=dpos]')].map(e=>e.dataset.v).join()===['All',...POS].join()"))
        R('fits',ev("()=>{const v=$('view');return v.scrollWidth<=v.clientWidth+1}"))
        MARK="()=>POS.every(k=>{const n=me().ros.filter(p=>p.pos===k).length,t=document.querySelector(`[data-a=dpos][data-v=${k}]`).textContent;return n<NEED[k]?t===k+'need '+(NEED[k]-n):!t.includes('need')})"
        R('marks',ev(MARK))
        every=True
        for k in ev("POS.slice()"):
            click(f'[data-a=dpos][data-v={k}]');rows=ev(ROWS);every&=rows==[k]*ev(f"Math.min(100,G.cls.filter(p=>p.pos==='{k}').length)") and ev("!!$('dline').textContent.includes('Yours')")
        R('only that position',every)
        click('[data-a=dpos][data-v=WR]');click('.sort [data-v="cls:pot"]');v=ev("[...document.querySelectorAll('#view .pl')].map(e=>+e.textContent.match(/otential (?:near )?(\\d+)/)[1])");R('sort inside',len(v)>5 and all(x>=y for x,y in zip(v,v[1:])) and set(ev(ROWS))=={'WR'})
        g.screenshot(path=f'/tmp/dr_{name}_wr.png')
        # short of receivers: the mark counts down with a pick, and the filter stays on
        ev("()=>{const m=me();m.ros.filter(p=>p.pos==='WR').slice(0,3).forEach(p=>m.ros.splice(m.ros.indexOf(p),1));syncDepth(m);gm()}");a=ev("draftNeeds().find(d=>d.k==='WR').short");click('[data-a=dodraft]')
        R('mark follows a pick',a>0 and ev("draftNeeds().find(d=>d.k==='WR').short")==a-1 and ev(MARK) and ev("dpos()")=='WR')
        # scouting shows a man's real stats, exactly as they are, and nobody else's
        ev("()=>{G.scout=Math.max(2,G.scout);gm()}");i=ev("+document.querySelector('[data-a=doscout]').dataset.v");R('hidden before',ev("[...document.querySelectorAll('#view .pl')].every(e=>findP(e.querySelector('[data-a=dodraft],[data-a=doscout]').dataset.v).sc||!e.querySelector('.dst'))") if ev("curPick().own===G.me") else True);click('[data-a=doscout]')
        R('real stats',ev("i=>{const p=G.cls.find(p=>p.id===i),e=[...document.querySelectorAll('#view .pl')].find(e=>e.textContent.includes(p.n)&&e.querySelector('.dst'));return !!e&&e.querySelector('.dst').textContent===ATT.map(a=>ATTN[a]+' '+p[a]).join(', ')&&+e.querySelector('.ov').textContent===p.ovr&&document.querySelectorAll('.dst').length===G.cls.filter(p=>p.sc&&p.pos==='WR').length}",i))
        R('stats fit',ev("[...document.querySelectorAll('.pl .nm')].every(e=>!e.querySelector('.dst')||e.scrollWidth<=e.clientWidth+1)"));ev("document.querySelector('.dst').scrollIntoView({block:'center'})");g.screenshot(path=f'/tmp/dr_{name}_scouted.png');ev("$('view').scrollTop=0")
        R('tabs stay put',ev("()=>{const t=()=>document.querySelector('.dneed');t().scrollLeft=60;const a=t().scrollLeft;gm();return t().scrollLeft===a}"))
        # auto pick keeps to the position shown
        ev("()=>{let k;while((k=curPick())&&k.own!==G.me)aiDraft();gm()}");d=ev("G.dp");n=ev("me().ros.length");click('[data-a=autopick]');R('auto pick',ev("G.dp")==d+1 and ev("me().ros.length")==n+1 and ev("me().ros[me().ros.length-1].pos")=='WR')
        # scouting reports change nothing about what auto draft picks
        R('ignores scouting',ev("()=>{SUB.dp='All';const a=autoChoice().id,s=G.cls.map(p=>p.sc);G.cls.forEach(p=>p.sc=1);const b=autoChoice().id;G.cls.forEach((p,i)=>p.sc=s[i]);return a===b}"))
        # empty position
        ev("()=>{window._c=G.cls.slice();G.cls=G.cls.filter(p=>p.pos!=='TE');A.dpos('TE')}");R('empty',ev("document.querySelector('#view').textContent.includes('No TE left')"));ev("()=>{G.cls=_c;A.dpos('All')}")
        # the rest: asks first, can be called off, then makes exactly my picks
        left=ev("myLeft()");d=ev("G.dp");click('[data-a=autorest]');g.screenshot(path=f'/tmp/dr_{name}_ask.png');click('#box [data-a=close]');R('called off',ev("G.dp")==d);n=ev("me().ros.length");click('[data-a=autorest]');click('[data-a=doautorest]')
        R('the rest',ev("curPick()")is None and ev("me().ros.length")==n+left and g.locator('#box .pl').count()==left and left>0);g.wait_for_timeout(2600);g.screenshot(path=f'/tmp/dr_{name}_done.png')
        click('#box [data-a=close]');click('[data-a=newseason]');R('next season',ev("G.phase")=='season');click('#rail [data-v=scout]');R('scouting in season',ev("!!document.querySelector('.dneed')&&!document.querySelector('[data-a=autopick]')"))
        g.context.close()
    # empty starting spots are filled before the picks run out
    g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');g.evaluate(SETUP);r['fills holes']=g.evaluate("()=>{const m=me(),k=POS.find(k=>START[k]===1&&k!=='QB');POS.forEach(q=>{while(m.ros.filter(p=>p.pos===q).length<NEED[q])m.ros.push(mkP(q,70,25));});m.ros=m.ros.filter(p=>p.pos!==k&&p.pos!=='QB');syncDepth(m);autoRest();return m.ros.some(p=>p.pos===k)&&m.ros.some(p=>p.pos==='QB')}")
    print({k:v for k,v in r.items() if not v},E[:3],len(r),'RESULT','PASS' if all(r.values()) and not E else 'FAIL')
