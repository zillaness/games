# Locker room events: right positions only, no back-to-back repeats, every choice works.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
    r=g.evaluate("""()=>{newLeague(12,'dynasty');G.opt.snd=0;const c={},bad=[];let last=-1,rep=0,n=0;for(let i=0;i<9000;i++){me().ros.forEach(p=>{p.cha=40;p.inj=0;p.xp=50;});const p=pick(me().ros);p.cha=90;G.cash=50;G.hype=50;rollDrama();if(!G.drama)continue;n++;const d=DRAMA[G.drama.k];if(d.pos&&!d.pos.includes(p.pos))bad.push(p.pos+' '+d.t);if(G.drama.k===last)rep++;last=G.drama.k;c[G.drama.k]=(c[G.drama.k]||0)+1;settle(i%2);if(!isFinite(G.cash+G.hype+p.xp+p.cha))bad.push('nan '+d.t);}
      G.drama={id:me().ros.find(p=>p.pos==='LB').id,k:1};SUB.tab='home';gm();const hid=!document.body.innerText.includes('every single play');const lb=me().ros.find(p=>p.pos==='LB');lb.cha=90;G.drama={id:lb.id,k:7};gm();return{n,seen:Object.keys(c).length,all:DRAMA.length,bad:bad.slice(0,3),rep,hid,shown:document.body.innerText.includes('rehearsing the dance')};}""")
    g.screenshot(path='/tmp/dr.png');ok=r['seen']==r['all'] and not r['bad'] and r['rep']==0 and r['hid'] and r['shown'] and not E;print(r,E,'RESULT','PASS' if ok else 'FAIL')
