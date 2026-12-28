# Hall of Fame: totals add up over 22 seasons, trades and renames, saves from before it still load, and the screens work by touch.
from playwright.sync_api import sync_playwright
import os,sys
OLD=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','superb_owl_v1.15.html')
SIM=r"""window.season=(o)=>{let n=0;while((G.phase==='season'||G.phase==='playoffs')&&n++<40){G.drama=null;o&&o();simGame();}};
 window.off=()=>{const m=me();G.exp.map(i=>byId(m,i)).sort((a,b)=>b.ovr-a.ovr).forEach(p=>{if(p.ovr>=70&&capUsed(m)-p.sal+askTitle(p)<capOf(m)+15)resign(p);});toFA();toDraft();while(curPick())curPick().own===G.me?draftP(G.cls[0]):aiDraft();newSeason();autoDepth(m);while(m.ros.length>MAXR)release(m.ros.slice().sort((a,b)=>pval(a)-pval(b))[0]);};0"""
with sync_playwright() as p:
    b=p.chromium.launch();E=[];bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
    # a save made by the version before the Hall of Fame, three seasons in, then a game under way
    g.goto('file://'+os.path.abspath(OLD));old=g.evaluate("()=>{"+SIM+";newLeague(12,'dynasty');G.opt.snd=0;for(let y=0;y<3;y++){season();off();}for(let i=0;i<4;i++){G.drama=null;simGame();}save();return{has:!!G.hof,ros:me().ros.map(p=>[p.id,p.n,p.car||{},p.st,p.y]),me:G.me,w:G.hist.reduce((s,h)=>s+h.w,0)+me().w,y:G.year,txt:JSON.stringify(G)}}")
    g.goto('file:///tmp/superb_owl_test.html');g.evaluate(SIM);r=g.evaluate("""o=>{localStorage.setItem(KEY+'dynasty',o.txt);A.cont('dynasty');SUB.lg='Hall of Fame';gm('league');const H=G.hof;let n=0,wrong=0;o.ros.forEach(([id,nm,car,st,y])=>{const ys=Object.keys(y||{}).filter(k=>+k>=2027),r=H.p[id];if(ys.some(k=>y[k]!==o.me)){if(r)wrong++;return;}if(!ys.length||!r)return;n++;for(const k in HOFS)if((r.s[k]||0)!==Math.round((car[k]||0)+(st[k]||0)))wrong++;});return{y:G.year===o.y,n,wrong,w:H.g.w===o.w}}""",old)
    ok('a save from before the Hall of Fame loads and brings current players along',not old['has'] and r['y'] and r['n']>5 and r['wrong']==0 and r['w'],r)
    r=g.evaluate("""()=>{SUB.lg='Standings';const p0=starters(me(),'QB')[0],a=(G.hof.p[p0.id]||{s:{}}).s.py||0;const mg=myGame();kick0(mg[0]===G.me?mg[1]:mg[0],1,doneFor('dynasty'));setCoin(true);M.phase='call';bump(p0,'py',50);delete G.hof;const st=p0.st.py;hofInit(true);const mid=(G.hof.p[p0.id]||{s:{}}).s.py||0;SUB.res=[21,3];finishWeek([21,3]);const r=G.hof.p[p0.id];M=null;return{gm:G.hof.g.w+G.hof.g.l===G.hist.reduce((s,h)=>s+h.w+h.l,0)+me().w+me().l,ok:r.s.py===mid+50&&(!a||mid===a),a,mid,now:r.s.py}}""");ok('resuming a game from an old save counts it once',r['ok'] and r['gm'],r)
    # an independent ledger, kept by wrapping bump, against the Hall of Fame records
    r=g.evaluate("""()=>{newLeague(12,'dynasty');G.opt.snd=0;const L={},b0=bump,W={w:0,l:0,pw:0,pl:0};bump=(p,k,n)=>{b0(p,k,n);if(p&&!p.fill&&n&&HOFS[k]&&me().ros.includes(p)){const l=L[p.id]=L[p.id]||{};l[k]=(l[k]||0)+n;}};const f0=finishWeek;finishWeek=(s,x)=>{if(s){const po=G.phase==='playoffs';W[(po?'p':'')+(s[0]>s[1]?'w':'l')]++;}f0(s,x);};
      let bad=[],ind=0,kb=0,tr=0,ren=0,seen={};const T0=performance.now();for(let y=0;y<22;y++){let w=0;season(()=>{if(++w===4){const o=(G.me+1+y)%32,t=G.teams[o],a=me().ros.find(p=>p.pos==='WR'&&(G.hof.p[p.id]||{s:{}}).s.recy>0),z=t.ros.find(p=>p.pos==='WR');if(a){doTrade(o,[a],[z]);autoDepth(me());tr++;}}if(w===6){const q=starters(me(),'RB')[0];q.n='Renamed '+q.id;ren++;}});
        if(G.champ===G.me)W.r=(W.r||0)+1;off();const H=G.hof;for(const i in H.p){const r=H.p[i],l=L[i]||{};for(const k in HOFS)if((r.s[k]||0)!==Math.round(l[k]||0))bad.push([y,i,k,r.s[k],l[k]]);if(r.in&&!seen[i]){seen[i]=1;ind++;}const q=findP(+i);if(q&&q.n!==r.n)bad.push(['name',i]);if(me().ros.includes(q)&&r.in&&!(q.y&&Object.values(q.y).length))bad.push(['in early',i]);}
        for(const i in L){const s=hofScore({pos:(findP(+i)||{}).pos||'QB',s:L[i],g:0,pk:0,r:0});if(!H.p[i]&&s>=HOF.bar)bad.push(['lost',i,s]);}kb=Math.max(kb,JSON.stringify(H).length/1024);}
      bump=b0;finishWeek=f0;save();const g=G.hof.g;return{bad:bad.slice(0,5),n:bad.length,ind,kb:Math.round(kb),tr,ren,gm:g.w===W.w&&g.l===W.l&&g.pw===W.pw&&g.pl===W.pl&&g.r===(W.r||0),co:Object.values(me().co).every(c=>G.hof.c[c.id]),ms:Math.round(performance.now()-T0),W,g,rec:Object.values(G.rec.season).every(x=>x.length===4)}}""")
    ok('22 seasons with trades and renames: every total matches a separate count',r['n']==0 and r['gm'] and r['co'] and r['rec'] and r['tr']>10,r);ok('about one player every two to six seasons gets in',2<=r['ind']<=14,r['ind']);ok('the save grows by under 25 KB',r['kb']<25,r['kb'])
    ok('kept through save and load',g.evaluate("()=>{const a=JSON.stringify(G.hof);load('dynasty');return JSON.stringify(G.hof)===a}"))
    g.evaluate("()=>{unmodal();gm('home')}");g.locator('[data-a=tab][data-v=league]').tap();g.locator('[data-a=lg][data-v="Hall of Fame"]').tap();g.wait_for_timeout(150);g.screenshot(path='/tmp/hof1.png')
    t=g.evaluate("document.querySelector('#view').innerText");ok('screen has your record, the Hall, who is close and the leaders',all(x.lower() in t.lower() for x in['general manager','Hall of Fame','On the way','Career leaders']))
    ok('nothing runs off the side',g.evaluate("$('view').scrollWidth<=$('view').clientWidth+1"))
    g.evaluate("$('view').scrollTop=330");g.wait_for_timeout(100);g.screenshot(path='/tmp/hof2.png');g.evaluate("$('view').scrollTop=9999");g.wait_for_timeout(100);g.screenshot(path='/tmp/hof3.png')
    g.locator('#view button[data-a=hofcard]').first.tap();g.wait_for_timeout(100);g.screenshot(path='/tmp/hof4.png');ok('a plaque opens the full record',g.evaluate("$('box').innerText.includes('class of')"))
    g.evaluate("()=>{unmodal();G.hof.nw=[...Object.keys(G.hof.p).filter(i=>G.hof.p[i].in).slice(0,1).map(i=>'p'+i)];gm('home')}");g.wait_for_timeout(100);g.screenshot(path='/tmp/hof5.png');g.locator('[data-a=hofgo]').tap();ok('the announcement leads to the Hall',g.evaluate("SUB.lg==='Hall of Fame'&&!G.hof.nw.length"))
    ok('Gauntlet and quick games stay out',g.evaluate("()=>{newRun(3);const a=!G.hof;newLeague(4,'quick');finishWeek([20,3],true);return a&&!G.hof}"))
    ok('winning the title counts for the players, the coaches and you',g.evaluate("()=>{newLeague(12,'dynasty');G.opt.snd=0;G.opt.inj=0;while(G.phase!=='resign'){G.drama=null;finishWeek([30,10],true);}const H=G.hof,c=Object.values(H.c);return H.g.r===1&&H.g.w===12&&H.g.pw===4&&c.length===4&&c.every(r=>r.r===1&&r.w===12&&r.pw===4)&&Object.values(H.p).filter(r=>r.r===1&&r.ny===1).length>35}"))
    ok('kicker gets his field goals',g.evaluate("()=>{newLeague(5,'dynasty');season();const k=Object.values(G.hof.p).find(r=>r.pos==='K');return!!k&&k.s.fg>5}"))
    print('errors',E,'RESULT','PASS' if not bad and not E else 'FAIL')
