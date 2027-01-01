# The salary cap's yearly rise: when it comes, who gets it, older saves, save codes, and that other modes stay at the start value.
from playwright.sync_api import sync_playwright
J=r"""async()=>{const o={},off=()=>{let n=0;while(G.phase!=='resign'&&n++<40){G.drama=null;finishWeek(myGame()?[10,24]:null,true);}},next=()=>{toFA();toDraft();while(curPick())aiDraft();newSeason();},own=t=>capOf(t)-(bonus(t).cap||0)-(t===me()?titleCap():0);
 newLeague(12,'dynasty');G.opt.snd=0;o.start=G.teams.every(t=>own(t)===185);const seen=[];
 for(let y=0;y<4;y++){const a=capBase();off();seen.push(capBase());if(y===0){gm('home');o.said=document.body.innerText.includes('The salary cap is now $190M for every team, up $5M.');}const b=capBase();next();if(capBase()!==b||b!==a+5)o.badWhen=1;}
 o.rise=seen.join()==='190,195,200,205'&&!o.badWhen;delete o.badWhen;o.all=G.teams.every(t=>own(t)===205);
 // computer teams are held to the new cap, not the old one
 const t=G.teams[3];t.ros.forEach(p=>p.sal=6);fitCap(t);o.fit=capUsed(t)<=201&&capUsed(t)>181;
 gm('money');o.money=document.body.innerText.includes('which rises $5M every offseason');
 // tax counts from the new cap
 me().ros.forEach(p=>{p.sal=0;p.fr=0;});me().ros[0].sal=capOf(me())+6;o.tax=Math.abs(over()-6)<1e-6;
 // a save code keeps it
 const code=await pack(JSON.stringify(G));o.code=(await unpack(code)).cap===205;
 // a league from before the rise: unchanged on load, in its seventh season, then +5 once, also when it is saved during the offseason
 const old=ph=>{newLeague(12,'dynasty');G.opt.snd=0;G.year=2033;if(ph==='resign')off();delete G.cap;localStorage.setItem(KEY+'dynasty',JSON.stringify(G));G=null;A.cont('dynasty');};
 old();o.oldLoad=capBase()===185&&G.year===2033;off();o.oldRise=capBase()===190;
 old('resign');gm('home');o.oldOff=capBase()===185&&!document.body.innerText.includes('The salary cap is now');next();off();o.oldOffRise=capBase()===190;
 newLeague(12,'dynasty');o.fresh=capBase()===185;return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
    r=g.evaluate(J);g.evaluate("()=>{unmodal();let n=0;while(G.phase!=='resign'&&n++<40){G.drama=null;finishWeek(myGame()?[10,24]:null,true);}gm('home');}");g.screenshot(path='/tmp/cap1.png');g.evaluate("()=>gm('money')");g.screenshot(path='/tmp/cap2.png')
    ok=all(v for v in r.values()) and not E;print(r,E,'RESULT','PASS' if ok else 'FAIL')
