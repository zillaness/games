# Coach contracts and divas: how often coaches come up, what they ask, who stays, what divas cost, the tag, no way around any of it, and saves from before contracts.
from playwright.sync_api import sync_playwright
J=r"""()=>{const o={},off=()=>{let n=0;while(G.phase!=='resign'&&n++<40){G.drama=null;myGame()?finishWeek([24,10],true):finishWeek(null,true);}},next=(f)=>{if(f)f();toFA();toDraft();while(curPick())aiDraft();newSeason();},cap=()=>{G.cash=300;while(me().ros.length>40)me().ros.pop();syncDepth(me());};
 // 24 seasons, always paying: never two at once, about every other year, nobody leaves
 newLeague(12,'dynasty');G.opt.snd=0;G.opt.inj=0;const ids=ROLES.map(k=>me().co[k].id),per=[];for(let y=0;y<24;y++){off();per.push(G.cexp.length);next(()=>G.cexp.slice().forEach(k=>coachTalk(k,'pay')));G.cash=50;}
 o.per=per.join('');o.never2=per.every(n=>n<=1);o.often=per.filter(n=>n).length<=13&&per.filter(n=>n).length>=10;o.stay=ROLES.every((k,i)=>me().co[k].id===ids[i]);o.allLive=G.teams.every(t=>ROLES.every(k=>t.co[k]&&t.co[k].yrs>0&&isFinite(t.co[k].sal)));
 // with hires every year still never two at once
 let mx=0;for(let y=0;y<16;y++){off();mx=Math.max(mx,G.cexp.length);next();const k=pick(ROLES),c=G.mkt.find(c=>c.role===k);hire(c);}o.hires=mx<=1;
 // price: talent, success, cap, no pay cuts, locked during the deal
 const c=mkC('OC',3);c.sal=3;c.deal={w:0,l:0,o:0};const a0=cask(c);c.deal={w:48,l:48,o:0};const a1=cask(c);c.deal={w:90,l:6,o:0};const a2=cask(c);c.deal={w:96,l:0,o:6};const a3=cask(c);o.price=a0===csal(c)&&a1===a0&&a2>a1&&a3>a2&&a3<=csal(c)*1.25+.06;c.sal=99;o.noCut=cask(c)===99;c.sal=3;const p0=cpay(c);c.lv=5;o.locked=cpay(c)===p0;
 const lo=mkC('DC',4);lo.sal=3;o.odds=lowOdds(lo)===COACH.low&&Math.abs(lowOdds(c)-COACH.lowWin)<1e-9;
 // low offers, leaving, and doing nothing
 let st=0,N=600;for(let i=0;i<N;i++){const x=me().co.OC=mkC('OC',4);x.sal=3;x.deal=newDeal();G.cexp=['OC'];const half=clow(x);coachTalk('OC','low');if(me().co.OC===x){st++;if(x.sal!==half)o.badHalf=1;}else if(me().co.OC.lv!==1||!G.teams.some(t=>t.co.OC===x))o.badLeave=1;}o.lowRate=Math.abs(st/N-.75)<.07&&!o.badHalf&&!o.badLeave;delete o.badHalf;delete o.badLeave;
 const z=me().co.HC;G.cexp=['HC'];coachTalk('HC','go');const riv=G.teams.find(t=>t.co.HC===z);o.go=!!riv&&riv.i!==G.me&&me().co.HC!==z&&!G.mkt.includes(z);const twice=coachTalk('HC','go');o.once=twice==='';
 G.phase='resign';G.exp=[];const q=me().co.DC;q.sal=1;G.cexp=['DC'];const w=cask(q);toFA();o.idle=me().co.DC===q&&q.sal===w&&!G.cexp.length;
 // firing him to rehire him cheaply does not work
 const f=me().co.ST;f.lv=4;f.sal=1;const cheap=mkC('ST',1);G.mkt.push(cheap);hire(cheap);o.noRehire=f.sal>=csal(f)&&G.mkt.includes(f);
 // over budget: allowed to keep, costs cash, blocks hires
 ROLES.forEach(k=>me().co[k].sal=6);G.phase='season';const u=upkeep();o.over=staffOver()===6;const h=mkC('HC',5);G.mkt.push(h);o.blocked=!!hire(h);ROLES.forEach(k=>me().co[k].sal=2);o.costs=Math.abs(u-upkeep()-.5)<.11;
 // divas: they always sign, they cost 30% more unless tagged, and cutting or untagging does not get around it
 newLeague(12,'dynasty');me().ros.forEach((p,i)=>{p.cha=i%2?90:40;p.yrs=1;p.age=25;p.hg=1;});G.champ=3;startOff();G.cexp=[];cap();G.exp=G.exp.filter(i=>byId(me(),i));const L=G.exp.map(i=>byId(me(),i)).filter(p=>ask(p)>3),D=L.filter(p=>p.cha>=72),N1=L.find(p=>p.cha<72);
 const near=(a,b)=>Math.abs(a-b)<.06;o.more=D.every(p=>near(askTitle(p),ask(p)*1.3));o.calm=askTitle(N1)===ask(N1);const d=D[0];tagFr(d);o.tag=askTitle(d)===ask(d)&&!resign(d)&&d.sal===ask(d);const c0=capUsed(me());o.halfCap=(d.fr=0,near(capUsed(me())-c0,d.sal/2));d.fr=1;
 o.allSign=D.slice(1,-1).every(p=>{const w=askTitle(p);return!resign(p)&&p.sal===w;});const last=D[D.length-1],w2=askTitle(last);G.exp=[last.id];toFA();o.faSame=G.fa.includes(last)&&askMe(last)===w2&&!sign(last)&&last.sal===w2;
 toDraft();while(curPick())aiDraft();newSeason();const x=D[1];o.ext=near(askTitle(x),ask(x)*1.3);release(x);o.noCutTrick=near(askMe(x),ask(x)*1.3)&&!sign(x);o.tagFree=!tagFr(d)&&!d.fr;const other=G.teams[3].ros.find(p=>ask(p)>2);other.cha=95;o.others=askMe(other)===ask(other)||alum(other);
 // title cap: there for re-signing, all next season and its playoffs, then gone, and it does not stack
 newLeague(12,'dynasty');G.opt.snd=0;const c1=()=>capOf(me())-capBase()-(bonus(me()).cap||0),cs=[c1()];off();cs.push(G.champ===G.me?c1():-1,capOf(G.teams[3])-capBase()-(bonus(G.teams[3]).cap||0));next();cs.push(c1());while(G.phase==='season')finishWeek([24,10],true);cs.push(c1());let k=0;while(G.phase!=='resign'&&k++<9)finishWeek(myGame()?[24,10]:null,true);cs.push(c1());next();while(G.phase==='season')finishWeek([24,10],true);if(byeOn())finishWeek(null,true);finishWeek(myGame()?[3,40]:null,true);while(G.phase!=='resign'&&k++<30)finishWeek(null,true);cs.push(c1());next();cs.push(c1());o.titleCap=cs.join()==='0,5,0,5,5,5,0,0';o.cs=cs.join();
 // a save from before contracts, by Continue and by save code
 newLeague(12,'dynasty');G.teams.forEach(t=>ROLES.forEach(k=>{const c=t.co[k];delete c.sal;delete c.yrs;delete c.deal;}));G.mkt.forEach(c=>delete c.sal);delete G.cexp;const want=ROLES.map(k=>csal(me().co[k])).join();window.OLD=JSON.stringify(G);return o;}"""
K=r"""async()=>{const o={},ok=()=>ROLES.map(k=>me().co[k].yrs).join()==='1,3,5,7'&&G.teams.every(t=>ROLES.every(k=>t.co[k].sal===csal(t.co[k])&&t.co[k].yrs>0))&&G.mkt.every(c=>c.sal);const code=await pack(OLD);localStorage.setItem(KEY+'dynasty',OLD);G=null;A.cont('dynasty');o.cont=ok();gm('staff');o.staff=document.body.innerText.includes('season left')&&document.body.innerText.includes('$18.0M');
 modal('<textarea id="code"></textarea>');$('code').value=code;await A.chkcode();G=null;await A.usecode(3);o.slot=G.sl===3;o.code=ok();
 let n=0;while(G.phase!=='resign'&&n++<40){G.drama=null;finishWeek(myGame()?[24,10]:null,true);}gm('home');o.card=document.body.innerText.includes('wants a new deal')&&!!document.querySelector('[data-a=ctalk]');return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
    r=g.evaluate(J);r.update(g.evaluate(K));g.wait_for_timeout(200);g.screenshot(path='/tmp/ct1.png')
    g.click('[data-a=ctalk][data-v$=pay]');r['tap']=g.evaluate("()=>G.cexp.length===0&&!document.querySelector('[data-a=ctalk]')")
    g.evaluate("()=>{const l=me().ros.slice(0,4);l.forEach((p,i)=>{p.cha=i<3?90:30;p.yrs=0;p.y[G.year]=G.me;p.fr=0;p.hg=i===0;if(!G.exp.includes(p.id))G.exp.push(p.id);});gm('home')}");g.wait_for_timeout(100);g.screenshot(path='/tmp/ct2.png');g.evaluate("()=>gm('staff')");g.screenshot(path='/tmp/ct3.png')
    ok=all(v for v in r.values()) and not E;print(r,E,'RESULT','PASS' if ok else 'FAIL')
