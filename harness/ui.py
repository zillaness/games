import sys
from playwright.sync_api import sync_playwright
P='file:///tmp/superb_owl_test.html'
S='/tmp/s_'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1)
    g=c.new_page(); errs=[]; g.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); g.on('pageerror',lambda e: errs.append(str(e)))
    shot=lambda n:g.screenshot(path=S+n+'.png')
    T=lambda sel:g.locator(sel).first.click()
    g.goto(P); g.wait_for_timeout(400); shot('title')
    T('[data-v=dynasty]'); shot('setup'); T('[data-a=teams]'); shot('teams'); T('[data-a=team][data-v="12"]'); shot('card'); T('[data-a=start]'); g.wait_for_timeout(200); shot('home')
    for t in ['roster','train','staff','money','med','trade','fa','scout','league','opt']:
        T(f'[data-a=tab][data-v={t}]'); shot('gm_'+t)
    T('[data-a=tab][data-v=roster]')
    for t in ['Schemes','Chemistry']: T(f'[data-a=pos][data-v={t}]'); shot('r_'+t)
    T('[data-a=tab][data-v=home]'); T('[data-a=play]'); g.wait_for_timeout(200); shot('coin'); T('#cb button'); g.wait_for_timeout(1500); shot('coin2')
    g.evaluate("setCoin(true);unmodal();M.phase='call';route()"); g.wait_for_timeout(1200); shot('call')
    g.evaluate("lineUp(PLAYS.find(p=>p.n==='Flood'),cpuDef())"); g.wait_for_timeout(900); shot('pre')
    g.evaluate("G.opt.flags=0"); T('#pre .hot'); g.wait_for_timeout(500)
    g.mouse.move(600,200); g.mouse.down(); g.mouse.move(520,215,steps=4); g.wait_for_timeout(250); shot('aim'); g.mouse.up(); g.wait_for_timeout(350); shot('air'); g.wait_for_timeout(700); shot('after')
    g.wait_for_timeout(5000)
    g.evaluate("M.phase='call';UI.after=null;unmodal();M.pos=0;M.los=40;firstTen();route();lineUp(PLAYS.find(p=>p.n==='Inside Zone'),cpuDef())"); g.wait_for_timeout(300); T('#pre .hot'); g.wait_for_timeout(1500); shot('run')
    g.wait_for_timeout(4500)
    g.evaluate("UI.after=null;unmodal();M.phase='call';M.note=null;M.ban=null;M.pos=1;M.clk=90;M.los=40;firstTen();route()"); g.wait_for_timeout(300); shot('dcall'); T('[data-a=feat][data-v=DL]'); T('#cards button'); g.wait_for_timeout(500); shot('dpre'); T('#pre .hot'); g.wait_for_timeout(900); shot('dlive'); g.wait_for_timeout(5000)
    g.evaluate("UI.after=null;unmodal();L=null;M.phase='call';M.pos=0;M.los=70;firstTen();M.run=0;startKick('fg')"); g.wait_for_timeout(200)
    g.mouse.move(400,200); g.mouse.down(); g.mouse.move(400,215,steps=3); shot('kick'); g.mouse.up(); g.wait_for_timeout(300); shot('kick2'); g.wait_for_function("K&&K.pw>.82&&K.pw<.9"); g.mouse.click(400,200); g.wait_for_timeout(1100); shot('kick3'); g.wait_for_timeout(3500); print(g.evaluate("M.ban+' '+M.sc"))
    g.evaluate("UI.after=null;unmodal();M.phase='dead';G.opt.flags=1;M.pos=0;setup(PLAYS[0],DPLAYS[0]);L.st='dead';L.dt=0;L.res={t:'inc',x:50,broke:1};L.rev={k:'catch',gap:4,good:true};reviewUI()"); shot('review')
    g.evaluate("unmodal();L=null;UI.after=null;pauseUI()"); shot('pause'); T('[data-a=simrest]'); g.wait_for_timeout(1500); shot('final')
    T('[data-a=after]'); g.wait_for_timeout(300); shot('home2')
    # season soak through UI actions
    print(g.evaluate("""()=>{const o=[];for(let y=0;y<3;y++){let n=0;while(G.phase==='season'||G.phase==='playoffs'){if(G.drama)A.settle(n%2);if(byeOn())A.bye(['heal','train','cash'][y%3]);A.simwk();if(n++>30)throw Error('loop '+G.phase+G.week)}o.push(G.year+' champ '+tn(G.champ)+' me '+me().w+'-'+me().l+' cash '+G.cash+' exp '+G.exp.length+' hype '+Math.round(G.hype));gm('home');G.exp.slice(0,5).forEach(id=>A.resign(id));A.tofa();A.fapos('Reunions');for(const p of G.fa.slice(0,3))A.sign(p.id);A.todraft();let d=0;while(curPick()&&d++<200){A.simmine();const k=curPick();if(k){offersUI(k);A.doscout(G.cls[0].id);A.dodraft(G.cls[0].id);}}gm('scout');A.newseason();me().ros.slice(0,6).forEach(p=>A.dotrain(p.id));o.push('ros '+me().ros.length+' cap '+capUsed(me()).toFixed(0)+' save '+JSON.stringify(G).length+' ai '+G.teams.map(t=>t.ros.length).slice(0,4)+' avg '+Math.round(G.teams.reduce((s,t)=>s+ovrT(t),0)/32));}return o.join('\\n')}"""))
    g.evaluate("unmodal();gm('home')"); shot('y4')
    # gauntlet
    g.evaluate("unmodal();A.menu();A.mode('run')"); shot('gsetup'); g.evaluate("A.start(27)"); g.wait_for_timeout(200); shot('reward'); T('[data-a=reward]'); shot('runhub')
    print(g.evaluate("(()=>{let i=0;while(G&&i++<20){A.play();M.auto=false;setCoin(true);simRest();SUB.res=R()<.9?[10,0]:[0,3];A.after();if(G&&G.run.pend)A.reward(0);}return i+' feathers '+meta.f})()")); shot('runend')
    # portrait
    g.set_viewport_size({'width':390,'height':844}); g.evaluate("unmodal();title()"); g.wait_for_timeout(300); shot('portrait')
    print('ERR',errs)
