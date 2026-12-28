# Game performance XP: big games beat quiet ones, the cap holds, wins count, computer teams follow the same rule, and the average week still pays about what it did before v1.17.
from playwright.sync_api import sync_playwright
J=r"""()=>{const o={};newLeague(12,'dynasty');G.opt.snd=0;G.opt.inj=0;const t=me(),e=G.teams[3];[t,e].forEach(x=>x.ros.forEach(p=>delete p.gm));const wr=starters(t,'WR')[0],k=(gm,w=0)=>{wr.gm=gm;wr.age=23;const r=perfXP(t,e,w?21:10,w?10:21)[wr.id];delete wr.gm;return r;};
 const quiet=k({rec:1,recy:6}),big=k({rec:7,recy:120,rctd:1}),silly=k({rec:30,recy:600,rctd:8});o.bigger=big>quiet+5;o.cap=silly===PERF.cap*1.5&&big<=silly;o.win=Math.abs(k({},1)-k({},0)-PERF.win*1.5)<1e-9;o.never=k({})===0&&(()=>{const q=starters(t,'QB')[0];q.gm={int:6,py:20};const r=perfXP(t,e,0,30)[q.id];delete q.gm;return r===0;})();
 const ol=starters(t,'OL')[0],dl=e.ros.find(p=>p.pos==='DL');const clean=perfXP(t,e,10,21)[ol.id];dl.gm={sk:5};o.line=clean>perfXP(t,e,10,21)[ol.id];delete dl.gm;
 const lb=starters(t,'LB')[0];o.stops=perfXP(t,e,10,0)[lb.id]>perfXP(t,e,10,35)[lb.id];
 // a backup is paid for the share of snaps he played, and only that
 {const [a,b]=depth(t,'TE');o.te2sim=perfXP(t,e,10,21)[b.id]>0;starters(t,'QB')[0].sn=40;a.sn=30;b.sn=20;const h=perfXP(t,e,10,21)[b.id];b.sn=0;const z=perfXP(t,e,10,21)[b.id];o.te2=Math.abs(h-.5*(PERF.base-PERF.bench)*ageXP(b))<1e-9&&z===0;t.ros.forEach(p=>delete p.sn);kick0(3,1,()=>{});M.pos=0;M.phase='call';lineUp(P('Ace','x','go','go','go','go','go'),cpuDef());snap();o.snaps=depth(me(),'TE')[1].sn===1&&!depth(me(),'WR')[2].sn;L=null;t.ros.forEach(p=>delete p.sn);e.ros.forEach(p=>delete p.sn);unmodal();SCREEN='gm';SUB.pos='TE';matchLine();o.label=$('box').innerText.includes('Second tight end');unmodal();}
 // every team that played gets its own numbers, once a week, never last week's
 let sum=0,n=0,stale=0,ai=0,bad=0;const orig=perfXP;perfXP=(a,b,u,h)=>{const r=orig(a,b,u,h);const q=teamGm(a,'att');if(q>90)stale++;POS.forEach(z=>starters(a,z).forEach(p=>{sum+=r[p.id]/ageXP(p);n++;if(a.i!==G.me&&r[p.id])ai++;if(!isFinite(r[p.id]))bad++;}));return r;};
 for(let y=0;y<4;y++){newLeague(12,'dynasty');G.opt.inj=0;G.opt.snd=0;while(G.phase==='season'){G.drama=null;if(y%2)finishWeek([20,10]);else simGame();}while(G.phase==='playoffs'){G.drama=null;simGame();}}perfXP=orig;
 o.avg=(sum/n).toFixed(1);o.neutral=Math.abs(PERF.base+sum/n-14)<1.2;o.stale=!stale;o.ai=ai>1000;o.finite=!bad;
 // what the screens say is what he gained
 newLeague(12,'dynasty');G.opt.inj=0;G.opt.snd=0;const m=me();m.co={};const p=starters(m,'WR')[0];p.age=23;p.pot=99;p.xp=0;p.gm={rec:6,recy:90,rctd:1};kick0(3,1,()=>{});M.sc=[21,7];p.gm={rec:6,recy:90,rctd:1};endMatch();const post=$('box').innerText;finishWeek([21,7]);const extra=p.xp-PERF.base*1.5*(1+(bonus(m).dev||0));o.shown=Math.abs(extra-p.xl)<=.51&&post.includes('Bonus XP')&&post.includes('+'+p.xl+' XP');
 unmodal();SCREEN='gm';gm('roster');playerCard(p);o.card=$('box').innerText.includes('Last game: +'+p.xl+' bonus XP');
 const s=JSON.parse(JSON.stringify(G));s.teams.forEach(x=>x.ros.forEach(q=>{delete q.xl;delete q.gm;}));G=s;simGame();o.old=me().ros.some(q=>q.xl>0);
 kick0(3,1,()=>{});G.mode='quick';endMatch();o.quick=!$('box').innerText.includes('Bonus XP');return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(J)
    g.goto('file:///tmp/superb_owl_test.html')
    g.evaluate("()=>{newLeague(12,'dynasty');G.opt.snd=0;kick0(3,1,()=>{});M.sc=[24,17];const m=me(),q=starters(m,'QB')[0],w=starters(m,'WR'),d=starters(m,'DL')[0];q.gm={py:212,ptd:2,att:22,cmp:15};w[0].gm={rec:7,recy:124,rctd:1};w[1].gm={rec:3,recy:31};starters(m,'RB')[0].gm={car:12,ry:58,rtd:1};d.gm={sk:2,tk:4};endMatch();}");g.wait_for_timeout(300);g.screenshot(path='/tmp/perf_post.png')
    fits=g.evaluate("()=>{const b=$('box').querySelector('[data-a=after]').getBoundingClientRect();return [b.top,b.bottom,innerHeight]}")
    g.evaluate("()=>{finishWeek([24,17]);unmodal();gm('home');gm('roster');playerCard(starters(me(),'WR')[0]);}");g.wait_for_timeout(200);g.screenshot(path='/tmp/perf_card.png')
    ok=all(v for v in r.values()) and not E;print(r,fits,E[:3],'RESULT','PASS' if ok else 'FAIL')
