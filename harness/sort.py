# Sorting: every list, every key, both directions, by tapping. Order must match what the row shows, nothing lost, and prospects never leak hidden ratings.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g.evaluate("()=>{newLeague(12,'dynasty');G.opt.snd=0;window.key=(k,p,scr)=>k==='price'?(scr==='fa'?askMe(p):scr==='exp'?askTitle(p):p.sal):SORTS[k][1](p);window.ids=()=>{const v=[...document.querySelectorAll(TAB==='trade'?'#view .cols>div:last-child .pl':'#view .pl')].map(e=>e.dataset.v);return v}}")
    def screen(name,setup,scr,total):
        g.evaluate(setup);keys=g.evaluate("[...document.querySelectorAll('.sort button')].map(e=>e.dataset.v.split(':')[1])");res=[];seen=set()
        for k in keys:
            if k in('best','board'):continue
            for _ in (1,2):
                g.locator(f'.sort [data-v="{scr}:{k}"]').tap();d=1 if g.evaluate("document.querySelector('.sort .on').textContent.slice(-1)")=='↓' else -1;seen.add((k,d));r=g.evaluate("""([k,d,scr])=>{const l=ids().map(i=>findP(+i)).filter(Boolean),v=l.map(p=>key(k,p,scr));let up=1;for(let i=1;i<v.length;i++)if((v[i-1]-v[i])*d<-1e-9)up=0;const e=document.querySelector('.sort .on');return[up,l.length,e.dataset.v,e.textContent.slice(-1),(()=>{const w=ATT.includes(k)?ATTN[k]+' '+l[0][k]:k==='pot'?'Potential '+l[0].pot:k==='age'?'Age '+l[0].age:k==='price'&&(scr==='ros'||scr==='trade'||scr==='train')?v$(l[0].sal):'';const e=document.querySelector((TAB==='trade'?'#view .cols>div:last-child .pl':'#view .pl')+' .nm small');return!w||e.textContent.startsWith(w);})()]}""",[k,d,scr]);res.append(r[0]==1 and r[1]>0 and r[2]==f'{scr}:{k}' and r[3]==('↓' if d>0 else '↑') and r[4])
                if not res[-1]:print('   ',name,k,d,r)
        n=g.evaluate("ids().length");t=g.evaluate(total);ok(f'{name}: {len(keys)} ways to sort',all(res) and len(seen)==len(res) and len(res)>5 and n>=t,[n,t])
    screen('roster',"gm('roster');A.pos('All')",'ros',"me().ros.length")
    g.screenshot(path='/tmp/so1.png')
    screen('train',"gm('train')",'train',"me().ros.filter(p=>p.ovr<p.pot).length")
    screen('market',"gm('fa');A.fapos('All')",'fa',"Math.min(120,G.fa.length)");g.locator('.sort [data-v="fa:price"]').tap();g.wait_for_timeout(80);g.screenshot(path='/tmp/so2.png')
    screen('market, one position',"A.fapos('WR')",'fa',"G.fa.filter(p=>p.pos==='WR').length")
    screen('trade',"SUB.tv='team';gm('trade')",'trade',"G.teams[TR_.ti].ros.length");g.screenshot(path='/tmp/so3.png')
    ok('sorting does not reorder the real roster or depth chart',g.evaluate("()=>{const a=me().ros.map(p=>p.id).join(),d=JSON.stringify(me().dep);A.sort('ros:age');A.sort('trade:pos');return a===me().ros.map(p=>p.id).join()&&d===JSON.stringify(me().dep)}"))
    # draft: compare with what each row prints
    g.evaluate("()=>{G.cls.slice(0,9).forEach(p=>{p.sc=1;delete p.gam;delete p.fate});gm('scout')}")
    for k,rx in (('ovr',r'^(\d+)'),('pot',r'otential (?:near )?(\d+)')):
        g.locator(f'.sort [data-v="cls:{k}"]').tap();v=g.evaluate("rx=>[...document.querySelectorAll('#view .pl')].map(e=>+(e.textContent.match(new RegExp(rx))||[])[1])",rx if k=='pot' else r'^(\d\d)');ok(f'draft by {k} follows the ratings on screen',len(v)>50 and all(a>=b_ for a,b_ in zip(v,v[1:])),v[:6])
    ok('draft offers no hidden ratings',g.evaluate("[...document.querySelectorAll('.sort button')].map(e=>e.dataset.v).join()")=='cls:board,cls:ovr,cls:pot,cls:fit,cls:pos')
    g.locator('.sort [data-v="cls:pos"]').tap();g.wait_for_timeout(80);g.screenshot(path='/tmp/so4.png')
    g.evaluate("()=>{while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,10]:null,true);}}");screen('expiring contracts',"gm('home')",'exp',"G.exp.length")
    ok('no errors',not E,E[:2]);print('RESULT','FAIL' if bad else 'PASS')
