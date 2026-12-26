# v1.7 checks: aiming never snaps by default, slow motion moves on every frame, vibration follows its own setting.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);bad=0
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g.add_init_script("window.BZ=[];navigator.vibrate=v=>{BZ.push(v);return true}")
    g.goto('file:///tmp/superb_owl_test.html')
    S="d=>{window.RAF=window.RAF||requestAnimationFrame;requestAnimationFrame=()=>0;setup0=Object.assign({diff:d,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');UI.after=null;UI.wait=0;M.ban=null;M.pos=0;M.phase='call';lineUp(PLAYS.find(x=>x.n==='Dagger'),DPLAYS.find(x=>x.n==='Cover 3'));doSnap();for(let i=0;i<40;i++)tick(1/60);}"
    for d in (0,1,2,3):
        g.evaluate(S,d)
        r=g.evaluate("""()=>{AIM={id:1,x0:600,y0:200,on:false};let mx=0,snap=0;for(let i=0;i<60;i++){const a=i/60*6.28;aimAt({x:600+80*Math.cos(a),y:200+80*Math.sin(a)});const q=L.qb,dx=AIM.tx-q.x,dy=AIM.ty-q.y,want=3+Math.min(1,80/(H*.4))*(armMax(q)-3);mx=Math.max(mx,Math.abs(Math.hypot(dx,dy)-want));if(AIM.r)snap++;}AIM=null;return[mx,snap]}""");ok(f'difficulty {d}: aim goes exactly where you point',r[0]<.01 and r[1]==0,r)
    g.evaluate(S,1)
    r=g.evaluate("""()=>{AIM={id:1,x0:600,y0:200,on:false};aimAt({x:660,y:200});const seen=[],o=drawMatch;let raw=new Set();drawMatch=()=>{seen.push(L.rec[0].x)};for(let i=0;i<60;i++){tick(1/60);raw.add(L.rec[0].x);}drawMatch=o;AIM=null;const st=seen.slice(1).map((x,i)=>x-seen[i]);return{distinct:new Set(seen).size,steps:raw.size,back:st.filter(x=>x*Math.sign(seen[59]-seen[0])<-1e-6).length,min:Math.min(...st.map(Math.abs)),max:Math.max(...st.map(Math.abs))}}""");ok('slow motion draws a new picture every frame',r['distinct']>=58 and r['back']==0 and r['max']<r['min']*3+.02,r)
    g.evaluate("()=>{BZ.length=0;['snap','throw','catch','hit','td'].forEach(sfx)}");ok('vibrates with sound off',g.evaluate("BZ.length")==5);g.evaluate("()=>{BZ.length=0;G.opt.vib=0;['catch','hit'].forEach(sfx);G.opt.vib=1}");ok('vibration off is off',g.evaluate("BZ.length")==0)
    g.evaluate("()=>{requestAnimationFrame=RAF;A.menu&&0;A.mode('dynasty')}");g.wait_for_timeout(200);g.evaluate("document.querySelectorAll('#box *').forEach(e=>{if(e.scrollHeight>e.clientHeight+20)e.scrollTop=9999});$('box').scrollTop=9999");g.screenshot(path='/tmp/f_opt.png')
    g.evaluate("()=>{A.start(5);}");g.wait_for_timeout(100);g.evaluate("()=>{SUB.tab='train';A.tab?A.tab('train'):0;SUB.focus='pow';gm()}");g.wait_for_timeout(150);g.screenshot(path='/tmp/f_train.png')
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
