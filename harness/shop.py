# Shopping by position: the list is complete, every offer shown really goes through at the price shown, no lineup is broken, team by team trading still works, and the deadline is respected.
from playwright.sync_api import sync_playwright
J=r"""()=>{const o={},T=[];newLeague(12,'dynasty');G.opt.snd=0;SUB={};TR_=null;
 // offers over a few seasons: every one is accepted by the same rules as trading by hand
 let n=0,none=0,bad=[],kinds={},ms=0,over=0;for(let y=0;y<3;y++){for(const pos of POS){const l=G.teams.flatMap(t=>t.i===G.me?[]:t.ros.filter(p=>p.pos===pos)).sort((a,b)=>b.ovr-a.ovr);for(const p of [l[0],l[5],l[20],l[Math.floor(l.length/2)]]){const t0=performance.now(),w=wants(p);ms=Math.max(ms,performance.now()-t0);if(!w.length)none++;w.forEach(x=>{n++;const e=tradeEval(x.ti,x.give,x.get);if(!e.ok||x.give.length>3||x.give.some(a=>a.fr))bad.push(p.n);over+=e.inn/e.out;kinds[x.give.map(a=>a.pos?'p':'k').sort().join('')]=1;
   const cnt=k=>me().ros.filter(q=>q.pos===k).length-x.give.filter(a=>a.pos===k).length+(p.pos===k?1:0);if(POS.some(k=>x.give.some(a=>a.pos===k)&&cnt(k)<START[k]))bad.push('hole '+p.n);});}}
  while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,17]:null,true);}G.cexp=[];toFA();toDraft();while(curPick())aiDraft();newSeason();me().ros.length>MAXR&&(me().ros.length=MAXR);}
 o.n=n>150;o.none=none<40;o.legal=!bad.length;o.kinds=Object.keys(kinds).length>=3;o.fast=ms<400;o.info=[n,none,Math.round(ms),(over/n).toFixed(2),Object.keys(kinds).join(),bad.slice(0,3).join()].join(' | ');
 // the franchise tag stays out, and the cap note is what the cap really becomes
 newLeague(12,'dynasty');let hit=0,same=1;for(let i=0;i<12;i++){const p=G.teams[(i*3+1)%32===12?5:(i*3+1)%32].ros.filter(p=>p.ovr>70&&p.ovr<80)[0],w=p&&wants(p)[0];if(!w)continue;hit++;const c=capLeft(w.give,p);doTrade(w.ti,w.give,w.get);if(Math.abs(capOf(me())-capUsed(me())-c)>.01||!me().ros.includes(p))same=0;}o.cap=hit>5&&!!same;return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
    r=g.evaluate(J);info=r.pop('info');ev=g.evaluate;tap=lambda s:g.locator(s).first.tap()
    ev("()=>{newLeague(12,'dynasty');G.opt.snd=0;SUB={};TR_=null;gm('home')}");tap('[data-a=tab][data-v=trade]');g.screenshot(path='/tmp/sh1.png')
    r['opensOnPosition']=ev("()=>document.querySelector('.tabs .on').dataset.v===weakSpot()")
    tap('[data-a=shpos][data-v=TE]');r['complete']=ev("()=>{const a=[...document.querySelectorAll('#view .pl')].map(e=>+e.dataset.v),w=G.teams.flatMap(t=>t.i===G.me?[]:t.ros.filter(p=>p.pos==='TE').map(p=>p.id));return a.length===Math.min(SHOP.show,w.length)&&a.every(i=>w.includes(i))}")
    tap('.sort [data-v="shop:price"]');r['sort']=ev("()=>{const v=[...document.querySelectorAll('#view .pl')].map(e=>findP(e.dataset.v).sal);return v.every((x,i)=>!i||v[i-1]>=x)}");tap('.sort [data-v="shop:ovr"]')
    r['fits']=ev("()=>{const v=$('view');return v.scrollWidth<=v.clientWidth+1}")
    k=ev("()=>{const l=[...document.querySelectorAll('#view .pl')].map(e=>findP(e.dataset.v));return (l.find(p=>p.ovr<82&&wants(p).length>2)||l.find(p=>wants(p).length)).id}")
    g.locator(f'[data-a=wantp][data-v="{k}"]').tap();g.wait_for_timeout(100);g.screenshot(path='/tmp/sh2.png');tap('[data-a=accoff]');r['trade']=ev(f"()=>me().ros.some(p=>p.id==={k})&&$('modal').classList.contains('hide')&&!SUB.tv")
    tap('[data-a=wantp]');g.wait_for_timeout(2600);g.screenshot(path='/tmp/sh3.png');tap('[data-a=tradefor]');r['own']=ev("()=>document.querySelector('#view .cols>div:last-child .pl').classList.contains('sel')&&SUB.tv==='team'&&TR_.t.length===1&&!!$('tsel')&&$('modal').classList.contains('hide')");g.screenshot(path='/tmp/sh4.png')
    tap('[data-a=tview]');r['back']=ev("()=>!$('tsel')&&!!document.querySelector('[data-a=shpos]')")
    ev("()=>{G.week=DEADLINE;gm('trade')}");r['deadline']=ev("()=>!document.querySelector('[data-a=wantp]')&&document.body.innerText.includes('deadline has passed')&&!wants(G.teams[3].ros[5]).length");g.screenshot(path='/tmp/sh5.png')
    ok=all(r.values()) and not E;print(info);print(r,E,'RESULT','PASS' if ok else 'FAIL')
