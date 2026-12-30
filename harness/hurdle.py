# file: harness/hurdle.py | author: Sam Cao | The hurdle (v1.55, Sam): with the ability a dive lands on his feet. Who has it, what it beats, what it doesn't, the goal line, the real controls, old saves.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('hurdle.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(**k):
        c=b.new_context(viewport={'width':844,'height':390},**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');return c,g
    HAS="(on=>{const r=L.rb;r.p.tr=on?TRAIT.RB.findIndex(t=>t[0]==='Hurdler'):-1;})"
    for hand,d in [('R','R'),('L','L')]:
        c,g=page(has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]});g.evaluate(SETUP,[hand,d]);X=600 if hand=='R' else 240;f=1 if d=='R' else -1
        for on in (True,False):
            g.evaluate(RUN);g.evaluate(HAS+'('+('true' if on else 'false')+')');T('touchStart',[(X,200)]);T('touchMove',[(X+f*45,204)]);g.wait_for_timeout(40);T('touchEnd',[])
            r=g.evaluate("[L.rb.hur>0,L.rb.dive>0]");g.wait_for_timeout(900);z=g.evaluate("[L.st,$('gd').lastChild.data]")
            ok(hand+' thumb swipe forward, ability '+str(on),r==[on,not on] and z[0]==('run' if on else 'dead'),[r,z])
            if on:ok('guide says Hurdle',z[1]=='Hurdle',z)
        c.close()
    c,g=page();g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.HAS="+HAS+";window.requestAnimationFrame=()=>0;0")
    r=g.evaluate("""()=>{const go=(x,v)=>{RUNF();HAS(true);const c=L.rb;L.ag=[c];c.x=x;c.vx=v;doDive(c,1,0);const h=c.hur>0;let k=0;while(L.st!=='dead'&&k++<70)step(1/60,{jx:1,jy:0,dash:false});return[h,L.st,L.res?L.res.t:'',Math.round(c.x-x)];};return[go(45,7),go(97,8),go(92,8)]}""");ok('open field: lands running. Within reach of the goal line: dives for the touchdown. Farther out: leaps, then runs it in',r[0][:2]==[True,'run'] and r[0][3]>=5 and r[1][:3]==[False,'dead','td'] and r[2][:3]==[True,'dead','td'],r)
    r=g.evaluate("""()=>{RUNF();HAS(true);const c=L.rb;L.ag=[c];c.vx=7;doDive(c,1,0);const a=[(spin(c,1),c.spin>0),slide(c),(juke(c,1),c.juke>0)],h=c.hur;doDive(c,1,0);const same=c.hur===h;c.nx=null;for(let i=0;i<40;i++)step(1/60,{jx:1,jy:0,dash:false});const early=(doDive(c,1,0),c.hur>0||c.dive>0);for(let i=0;i<70;i++)step(1/60,{jx:1,jy:0,dash:false});c.sta=0;doDive(c,1,0);return[a,same,early,c.hur>0,!!c.htd]}""");ok('no other move in the air, a second dive too soon does nothing, a tired man still leaps',r==[[False,False,False],True,False,True,True],r)
    r=g.evaluate("""()=>{const go=(a,b)=>{RUNF();HAS(true);const c=L.rb;L.ag=[c];c.vx=7;c.sta=100;a(c);step(1/60,{jx:1,jy:0,dash:false});b(c);const o=[];for(let i=0;i<60&&L.st==='run';i++){step(1/60,{jx:1,jy:0,dash:false});const k=c.hur>0?'hurdle':c.spin>0?'spin':c.juke>0?'juke':'';if(k&&o[o.length-1]!==k)o.push(k);}return o.join();},D=c=>doDive(c,1,0),S=c=>spin(c,1),J=c=>juke(c,1);return[go(D,S),go(D,J),go(S,D),go(J,D)]}""");ok('chains: a move asked for during another follows it',r==['hurdle,spin','hurdle,juke','spin,hurdle','juke,hurdle'],r)
    HIT="""([ox,vx,low,leap])=>{let t=0,s=0,n=1500;for(let i=0;i<n;i++){RUNF();HAS(true);const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');L.ag=[c,d];d.stun=0;d.eng=null;c.vx=7;c.sta=100;d.x=c.x+ox;d.y=c.y+.2;d.vx=vx;if(leap){hurdle(c);c.hur=.3;}if(low){d.dive=.25;d.lv=11;d.dx=ox>0?-1:1;d.dy=0;}const x0=c.x;let k=0;while(L.st!=='dead'&&k++<16)step(1/60,{jx:1,jy:0,dash:false});if(L.st==='dead'){t++;if(L.res.x>=c.x+BALL.dive-.6)s++;}}return[t/n,s/Math.max(1,t)];}"""
    m=lambda *a:g.evaluate(HIT,list(a))
    a,b_=m(-1.5,11,1,0),m(-1.5,11,1,1);ok('leaping beats a dive from behind',b_[0]<a[0]*.35,[a,b_])
    a,b_=m(2.2,-5,1,0),m(2.2,-5,1,1);ok('and a dive from the front',b_[0]<a[0]*.4,[a,b_])
    a,b_=m(2.2,-5,0,0),m(2.2,-5,0,1);ok('a man standing in front still gets him often, less than with no move',.25<b_[0]<a[0]-.1,[a,b_]);ok('hit in the air he stretches the ball out',b_[1]>.9,b_)
    r=g.evaluate("""()=>{const n=()=>everyone().filter(p=>has(p,'Hurdler')).length,all=everyone();const bad=all.some(p=>has(p,'Hurdler')&&!['RB','WR','TE'].includes(p.pos));all.forEach(p=>{if(has(p,'Hurdler'))p.tr=-1;});const old=all.filter(p=>p.tr>=0).map(p=>p.id+':'+p.tr).join();delete G.hd;const t=JSON.stringify(G);useSave(t,'dynasty');const a=n(),keep=everyone().filter(p=>p.tr>=0&&!has(p,'Hurdler')).map(p=>p.id+':'+p.tr).join()===old;useSave(JSON.stringify(G),'dynasty');const b=n();useSave(t,'dynasty');const c=n();return[bad,a,b,c,keep]}""");ok('an older league gets some hurdlers once, always the same, and nobody loses an ability',not r[0] and 15<=r[1]<=90 and r[1]==r[2]==r[3] and r[4],r)
    r=g.evaluate("""()=>{let h=0;for(let i=0;i<60;i++){newLeague(12,'quick');h+=everyone().filter(p=>has(p,'Hurdler')).length;}return h/60}""");ok('new leagues have some',20<r<70,r)
    g.evaluate("""()=>{newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;RUNF();HAS(true);const s=document.createElement('canvas');s.width=1400;s.height=230;const q=s.getContext('2d'),c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');L.ag=[c,d];c.vx=8;d.stun=0;d.x=c.x-1.9;d.y=c.y+.2;d.vx=11;d.gth=L.t+.1;c.gx=99;c.gy=c.y;for(let i=0;i<7;i++){if(i===1){hurdle(c);d.gth=0;d.dive=.26;d.lv=11;d.dx=1;d.dy=0;}for(let k=0;i&&k<5;k++)step(1/60,{jx:1,jy:0,dash:false});cam={x:c.x,y:c.y,s:cv.height/12};drawMatch(0);q.drawImage(cv,cv.width/2-cv.height*.35,cv.height*.1,cv.height*.7,cv.height*.7,i*200,0,200,200);}s.style.cssText='position:fixed;left:0;top:0;width:844px;height:139px;z-index:99';document.body.append(s);}""");g.screenshot(path='/tmp/hurdle_strip.png',clip=dict(x=0,y=0,width=844,height=122))
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
