# Regression tests for the v1.1 audit fixes and save codes. Prints PASS or FAIL per check.
from playwright.sync_api import sync_playwright
JS=r"""async()=>{const o=[],T=(n,v)=>o.push((v?'PASS ':'FAIL ')+n);requestAnimationFrame=()=>0;const NL=(m,x)=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF[m||'dynasty'],x||{});m==='run'?newRun(4):newLeague(4,m||'dynasty');};
const GO=(x)=>{NL('dynasty',Object.assign({flags:0},x));kick0(9,1,()=>{});A.recv('1');UI.after=null;};
// trades
NL();SUB.tv='team';gm('home');const star=me().ros.slice().sort((a,b)=>b.ovr-a.ovr)[0];A.tab('trade');A.tg(star.id);release(star);A.tab('trade');T('released player leaves the trade table',!TR_.g.length);
save();A.tab('trade');A.tg(me().ros[0].id);A.cont('dynasty');SUB.tv='team';A.tab('trade');T('trade table cleared on load',!TR_.g.length);
let v=0;{NL();const n0=Math.max(...me().ros.map(p=>pval(p)));let cur=me().ros.slice().sort((a,b)=>Math.abs(pval(a)-200)-Math.abs(pval(b)-200))[0],v0=pval(cur);for(let k=0;k<30;k++){let best=null;G.teams.forEach(t=>{if(t.i===G.me)return;t.ros.forEach(p=>{if(pval(p)>pval(best||cur)&&tradeEval(t.i,[cur],[p]).ok)best=p,best.T=t.i;});});if(!best)break;const ti=best.T;delete best.T;doTrade(ti,[cur],[best]);cur=best;}v=pval(cur)/v0;}T('no 1-for-1 value loop (x'+v.toFixed(2)+')',v<1.05);
// season flow
NL();{const n=me().ros[5];const c=ask(n);release(n);T('no reunion discount in the year he left',askMe(n)===c);}
NL();{let g=0;while(G.phase!=='resign'&&g++<30){if(G.drama)settle(0);simGame();}const po=G.order.slice(-16);T('playoff teams pick after the rest',po.includes(G.champ)&&G.order[31]===G.champ);T('film study cleared',!G.tell);const mine=G.picks.filter(k=>k.own===G.me&&pickLive(k)).length;T('current picks tradeable in offseason',mine>=8);
 const inj=G.teams[4].ros.length;T('league stats exist',G.teams.flatMap(t=>t.ros).filter(p=>p.st.py>300).length>20);const mx=k=>Math.max(...G.teams.flatMap(t=>t.ros).map(p=>p.st[k]||0));o.push('INFO season leaders py '+mx('py')+' ry '+mx('ry')+' recy '+mx('recy')+' sk '+mx('sk')+' tk '+mx('tk')+' di '+mx('di')+' ptd '+mx('ptd'));
 toFA();toDraft();for(let i=0;i<16;i++){const p=G.fa[0];G.fa.splice(0,1);me().ros.push(p);}syncDepth(me());while(curPick())aiDraft();newSeason();T('roster cut to the limit',me().ros.length<=MAXR);T('used picks are not live',G.picks.filter(k=>k.y===G.year).every(pickLive));}
{let h=0;NL();for(let y=0;y<12;y++){simGame();h+=me().ros.filter(p=>p.inj).length;}T('simulated games injure your players ('+h+' player weeks)',h>0);NL('dynasty',{inj:0});for(let y=0;y<12;y++)simGame();T('injuries off means off',!G.teams.some(t=>t.ros.some(p=>p.inj)));}
NL();{const p=me().ros[0];p.inj=0;G.drama={id:p.id,k:4};settle(0);T('suspension is labelled',p.it==='Suspended'&&p.inj===1);gm('med');T('no rehab for a suspension',!$('view').querySelector('[data-a=rehab][data-v="'+p.id+'"]'));}
// match
GO({dfn:'skip'});M.pos=1;M.sc=[0,6];M.pat=1;twoPt();M.pat=1;simDrive();T('two-point try is worth 0 or 2',[6,8].includes(M.sc[1])&&!M.pat);
GO();M.pos=0;M.sc=[6,7];M.pat=1;M.phase='pat';M.q=4;M.clk=0;simRest();T('sim to end settles the extra point',M.phase==='final'||M.ot);
GO();M.pos=0;M.los=90;firstTen();setup(PLAYS[0],DPLAYS[0]);snap();L.car=L.rec[0];L.st='run';L.caught=L.rec[0];finish({t:'td',x:100});afterPlay();M.q=4;M.clk=0;simRest();T('touchdown counts when you sim during the banner',M.sc[0]>=6);T('no leftover callback',!UI.after);
GO();hideCtl();M.phase='call';UI.after=()=>{};A.resume();T('resume waits for the banner',$('call').classList.contains('hide'));UI.after=null;
GO();M.q=5;M.ot=1;M.sc=[14,14];M.pos=0;M.los=90;firstTen();setup(PLAYS[0],DPLAYS[0]);snap();L.car=L.rb;L.st='run';finish({t:'td',x:100});advance();T('overtime touchdown ends it',M.phase==='final');
GO();M.q=4;M.clk=0;M.sc=[17,14];M.pos=0;kickoff(0);T('no onside prompt at 0:00',M.phase!=='kchoice');
GO();M.pos=0;M.los=40;firstTen();const c0=M.clk=50;M.pat=1;setup(PLAYS[0],DPLAYS[0]);snap();for(let i=0;i<30;i++)step(1/60,null);T('clock stops on a two-point try',M.clk===c0);M.pat=0;
GO();M.pos=0;M.los=40;firstTen();setup(PLAYS[0],DPLAYS[0]);const qb=L.qb.p,s0=JSON.stringify(qb.st);snap();L.car=L.rec[0];L.st='run';L.caught=L.rec[0];finish({t:'td',x:100});L.flag={side:'O',n:'Holding',y:10,dec:true};advance();T('called back touchdown keeps no stats',JSON.stringify(qb.st)===s0&&M.sc[0]===0&&M.stats[0]===0);
GO();M.pos=1;M.los=40;firstTen();M.down=4;M.run=1;M.clk=100;route();T('punt after a running clock costs runoff ('+Math.round(M.clk)+')',M.clk<92);
NL('run');G.run.rel=['fifth','ref'];kick0(33,1,()=>{});A.recv('1');M.pos=0;M.los=40;firstTen();M.down=4;A.spike();T('Fifth Down Card survives a spike',M.pos===0&&M.down===5);let f=0;for(let i=0;i<3000;i++){M.pos=1;const p=presnap();if(p&&p.side==='O')f++;}T('Bribed Referee works in Arcade ('+f+'/3000)',f>90);
NL('run');G.run.pend=null;rewardUI();const a=JSON.stringify(G.run.pend);rewardUI();T('rewards cannot be rerolled',JSON.stringify(G.run.pend)===a);
// saves
NL();for(let i=0;i<3;i++)simGame();G.cash=77.7;save();const code=await pack(JSON.stringify(G)),g=await unpack(code.slice(0,50)+'\n '+code.slice(50));T('save code round trip ('+Math.round(code.length/1024)+' KB)',g.cash===77.7&&g.week===3&&g.teams.length===32);
const evil=JSON.parse(JSON.stringify(G));evil.teams[4].ros[0].n='<img src=x onerror=alert(1)>';const e2=await unpack(await pack(JSON.stringify(evil)));T('markup stripped from imported saves',!/[<>]/.test(e2.teams[4].ros[0].n));let bad=0;for(const x of ['hello','SD1.AAAA',code.slice(0,900)])try{await unpack(x);}catch(e){bad++;}T('bad codes rejected',bad===3);
SUB.imp=g;A.usecode();T('imported save plays on',SCREEN==='gm'&&G.week===3);['home','roster','train','staff','money','med','trade','fa','scout','league','opt'].forEach(t=>gm(t));A.tab('league');A.lg('Leaders');T('league leaders render',$('view').querySelectorAll('.pan').length>=8);return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.goto('file:///tmp/superb_owl_test.html');print('\n'.join(g.evaluate(JS)));print('errors',E)
    g.screenshot(path='/tmp/lead.png');g.evaluate("A.tab('opt');A.backup()");g.wait_for_timeout(300);g.screenshot(path='/tmp/backup.png')
