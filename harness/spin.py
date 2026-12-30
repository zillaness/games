# Spin move: real touches for the gesture (both hands, both directions, small circles; many more in roll.py), what it does to a tackle on each side and at each moment, wrapped-up catches, keys and buttons.
from playwright.sync_api import sync_playwright
RUN="()=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;AIM=null;M.phase='call';M.ban=null;M.pat=0;M.pos=0;M.los=30;M.clk=90;M.run=0;firstTen();lineUp(PLAYS.find(x=>x.n==='Stretch'),DPLAYS.find(x=>x.n==='Cover 4'));snap();$('pre').className='hide';M.phase='live';L.st='run';L.car=L.me=L.rb;L.hand=2;L.rb.x=45;L.rb.y=16;L.ag.forEach(a=>{if(a!==L.rb){a.x=a.side==='D'?20:15;a.stun=9;}});padMode();}"
SETUP="([h,d])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:h,dirO:d},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');G.teams.forEach(t=>t.ros.forEach(p=>{p.spd=p.pow=p.skl=p.iq=75;p.tr=-1;}));kick0(13,1,()=>{});A.recv('1');UI.after=null}"
S="[L.car.spin>0?L.car.sd:0,L.car.juke>0?L.car.dy:0,L.car.dive>0]"
# one tackler running at him by himself. side: where he comes from (-1 above, 0 dead ahead, 1 below), how: move, at: how far away he is when the move starts, dir: which way
HIT="""([side,how,at,dir])=>{let t=0,f=0,n=1200;for(let i=0;i<n;i++){RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.vx=6.5;d.stun=0;d.x=c.x+4;d.y=c.y+side*2.2;d.vx=-4;d.vy=-side*2;let k=0,did=0;while(L.st!=='dead'&&!d.stun&&k++<90){if(!did&&dist(c,d)<at){did=1;if(how==='juke')juke(c,dir);if(how==='spin')spin(c,dir);}step(1/60,{jx:1,jy:0,dash:false});if(d.x<c.x-2)break;}if(L.st==='dead'){t++;if(L.res.t==='fum')f++;}}return[t/n,f/n];}"""
GRAB="""([way,at])=>{let f=0,n=1500;for(let i=0;i<n;i++){RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D'&&spotOn(a)==='CB');d.stun=0;d.x=c.x+.5;d.y=c.y+.6;grab(c,d);let k=0;while(L.grab&&L.st!=='dead'&&k<200){if(k===Math.round(at*60))spin(c,way);step(1/60,{jx:0,jy:0,dash:false});k++;}if(L.st!=='dead')f++;}return f/n;}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(**k):
        c=b.new_context(viewport={'width':844,'height':390},**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');return c,g
    for hand,d in [('R','L'),('R','R'),('L','R'),('L','L')]:
        c,g=page(has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]});g.evaluate(SETUP,[hand,d]);X=600 if hand=='R' else 240;f=1 if d=='R' else -1;n=hand+' thumb, going '+d+': '
        def draw(path,ms=0):
            try:T('touchEnd',[])
            except Exception:pass
            g.evaluate(RUN);T('touchStart',[(X,200)])
            for x,y in path:
                if ms:g.wait_for_timeout(ms)
                T('touchMove',[(X+f*x,200+y)])
            g.wait_for_timeout(40);return g.evaluate(S)
        import math
        def circ(cw,a0=0,r=26,n=14):
            o=[(r*math.cos(a0+cw*i/n*2*math.pi)-r*math.cos(a0),r*math.sin(a0+cw*i/n*2*math.pi)-r*math.sin(a0)) for i in range(1,n+1)];return [(f*x,y) for x,y in o] # draw() mirrors x, this undoes it
        a=[[draw(circ(cw,a0),16)[0] for a0 in (0,1.6,3.1,4.7)] for cw in (1,-1)];ok(n+'a small circle spins him the way it turns, wherever it starts',a==[[f]*4,[-f]*4],a)
        a=draw(circ(1,0,26,14)[:9],16);ok(n+'it goes off partway round',a[0]==f,a)
        a=[draw([(-14,0),(-28,-3),(-32,-14)]),draw([(-12,10),(-24,20)])];ok(n+'the old pull back and curl no longer spins',[q[0] for q in a]==[0,0],a)
        a=[draw([(0,-30)]),draw([(-10,-30)]),draw([(-12,31)]),draw([(45,4)]),draw([(-45,4)])];ok(n+'juke (even leaning back), dive and straight back are not spins',a==[[0,-1,False],[0,-1,False],[0,1,False],[0,0,True],[0,0,False]],a)
        a=draw(circ(-f)+circ(-f),16);g.wait_for_timeout(300);z=g.evaluate(S);ok(n+'finishing the circle adds no juke or dive',a[1:]==[0,False]==z[1:],[a,z]);draw(circ(-f),16);ok(n+'he keeps going forward and to that side',g.evaluate("L.rb.x>46&&L.rb.y<15.4"),g.evaluate("[L.rb.x,L.rb.y]"))
        g.evaluate(RUN);g.wait_for_timeout(80);r=g.evaluate("""()=>{const R_=i=>$(i).getBoundingClientRect(),q=['gu','gj','gd','gc','gs'].map(R_),o=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const a=q[i],b=q[j];if(a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1)o.push([i,j]);}return[o,(q[3].left-q[2].left)*dir()<0,q.every(a=>a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight)]}""");ok(n+'guide shows Spin behind him, nothing overlaps',r==[[],True,True],r)
        if hand=='R':g.screenshot(path=f'/tmp/spin_guide_{d}.png')
        c.close()
    c,g=page();g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.requestAnimationFrame=()=>0;drawMatch=()=>{};hud=()=>{};0");h=lambda *a:g.evaluate(HIT,list(a))
    no=h(1,'',1.7,0);aw=h(1,'spin',1.7,-1);into=h(1,'spin',1.7,1);jk=h(1,'juke',1.7,1);sq=h(0,'spin',1.7,1);sq2=h(0,'spin',1.7,-1);early=h(1,'spin',4,-1);T_=dict(none=no,juke=jk,away=aw,into=into,ahead=sq,ahead2=sq2,early=early);T_={k:[round(x,3) for x in v] for k,v in T_.items()}
    ok('tackled less often: a juke across his face helps, a spin away from him helps most',no[0]>jk[0]+.2 and jk[0]>aw[0]+.03,T_);ok('into him is worse than no move, and the ball comes out more',into[0]>no[0]+.03 and into[1]>no[1]);ok('dead ahead: either way helps, less than a clean one',aw[0]<sq[0]<no[0]-.2 and abs(sq[0]-sq2[0])<.08);ok('too early helps far less than on time',early[0]>aw[0]+.25)
    r=g.evaluate("""()=>{const go=(k,at)=>{const o={};for(let i=0;i<300;i++){RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.vx=6.5;d.stun=0;d.x=c.x+4;d.y=c.y+2.2;d.vx=-4;let n=0,s=0;while(L.st!=='dead'&&!d.stun&&n++<90){if(!s&&dist(c,d)<at){s=1;spin(c,k);}step(1/60,{jx:1,jy:0});}if(L.st==='dead')L.txt.forEach(t=>o[t.s]=1);}return Object.keys(o).filter(t=>/^Spun/.test(t))};RUNF();L.rb.sta=5;spin(L.rb,1);return[go(1,1.7),go(-1,1.7),L.txt.length,(RUNF(),L.rb.sta=5,spin(L.rb,1),L.txt.map(t=>t.s))]}""");ok('the field says why a spin failed',r[0]==['Spun into him!'] and 'Spun into him!' not in r[1] and r[3]==['Too tired to spin'],r)
    r=[g.evaluate(GRAB,a) for a in ([-1,.5],[1,.5],[-1,.1],[-1,.85])];ok('wrapped up: away on the flash usually works, into him or off the flash does not',.6<r[0]<.82 and max(r[1:])<.14,[round(x,2) for x in r])
    r=g.evaluate("""()=>{let s=0,t=0,ok_=0;for(let i=0;i<300;i++){RUNF();const c=L.rb,f=spin;M.auto=true;const d=L.ag.find(a=>a.side==='D'&&spotOn(a)==='S');d.stun=0;d.x=c.x+4;d.y=c.y+.5;let k=0,w=0;while(L.st!=='dead'&&k++<120){step(1/60,null);if(c.spin>0)w=1;}s+=w;}M.auto=false;return s/300}""");ok('other runners spin now and then',.01<r<.4,r);c.close()
    c,g=page();g.evaluate(SETUP,['R','R'])
    g.evaluate("setPC(true)")
    for k,v in (('q',-1),('e',1)):g.evaluate(RUN);g.keyboard.press(k);ok(k.upper()+' spins',g.evaluate(S)[0]==v)
    g.wait_for_timeout(60);ok('keys are shown','Spin' in g.evaluate("$('keys').innerText"));g.evaluate("setPC(false);G.opt.runc='btn'");g.evaluate(RUN);ok('buttons: stick held back + Juke spins, otherwise it jukes',g.evaluate("()=>{inp.jx=-.9;inp.jy=-.4;actJ();const a=[L.rb.spin>0,L.rb.sd];("+RUN+")();inp.jx=.9;actJ();return[...a,L.rb.juke>0,L.rb.spin>0]}")==[True,-1,True,False])
    r=g.evaluate("""()=>{const go=(a,b,wait)=>{RUNF();const c=L.rb;c.sta=100;L.ag=[c,...L.ag.filter(x=>x.side==='D').slice(0,1)];L.ag[1].x=c.x-20;const mv={s:()=>spin(c,-1),j:()=>juke(c,1)};mv[a]();for(let i=0;i<wait;i++)step(1/60,{jx:1,jy:0,dash:false});mv[b]();const o=[];let p='';for(let i=0;i<50;i++){step(1/60,{jx:1,jy:0,dash:false});const q=c.spin>0?'s':c.juke>0?'j':'';if(q&&q!==p)o.push(q);p=q;}return o.join('')+'/'+Math.round(c.sta<90?1:0);};const RUNF=RUN_;return[go('s','j',5),go('j','s',3),go('s','j',35),go('j','s',20),go('s','s',35),go('j','j',20)]}""".replace('RUN_','('+RUN+')'));ok('a spin runs into a juke and a juke into a spin, asked for early or right after, but the same move twice waits',r[:2]==['sj/1','js/1'] and r[2]=='j/1' and r[3]=='s/1' and r[4][0]=='/' and r[5][0]=='/',r)
    r=g.evaluate("()=>{const F="+RUN+";F();const c=L.rb;c.sta=20;const a=spin(c,1);for(let i=0;i<30;i++)step(1/60,{jx:1,jy:0,dash:true});juke(c,1);return[a,c.juke>0]}");ok('a tired runner cannot chain',r==[True,False],r)
    g.evaluate("window.HAS_=on=>{L.rb.p.tr=on?trOf('RB','Spin Cycle'):-1}")
    r=g.evaluate("()=>{const F="+RUN+";const go=(on,at)=>{let t=0;for(let i=0;i<700;i++){F();HAS_(on);const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');L.ag=[c,d];c.vx=6.5;d.stun=0;d.eng=null;d.x=c.x+4;d.y=c.y+2.2;d.vx=-4;let k=0,s=0;while(L.st!=='dead'&&!d.stun&&k++<90){if(!s&&dist(c,d)<at){s=1;spin(c,-1);}step(1/60,{jx:1,jy:0,dash:false});if(d.x<c.x-2)break;}if(L.st==='dead')t++;}return t/700};F();HAS_(1);const c=L.rb;c.vx=8;c.sta=100;spin(c,1);const sp=[c.sv,c.sta];return[go(0,1.7),go(1,1.7),go(0,4),go(1,4),sp]}");ok('Spin Cycle: tackled less, works from farther out, keeps his speed, costs less',r[1]<r[0]-.02 and r[3]<r[2]-.08 and r[4][0]>7 and r[4][1]>85,r)
    r=g.evaluate("()=>{const all=everyone(),n=()=>everyone().filter(p=>has(p,'Spin Cycle')).length,bad=all.some(p=>has(p,'Spin Cycle')&&!['RB','WR'].includes(p.pos)),a0=n();all.forEach(p=>{if(has(p,'Spin Cycle'))p.tr=-1;});const old=all.filter(p=>p.tr>=0).map(p=>p.id+':'+p.tr).join();delete G.sa;const t=JSON.stringify(G);useSave(t,'dynasty');const a=n(),keep=everyone().filter(p=>p.tr>=0&&!has(p,'Spin Cycle')).map(p=>p.id+':'+p.tr).join()===old;useSave(JSON.stringify(G),'dynasty');const b=n();return[bad,a0,a,b,keep]}");ok('some have it, older leagues get some once, nobody loses an ability',not r[0] and r[1]>5 and 5<=r[2]<=70 and r[2]==r[3] and r[4],r)
    g.evaluate(SETUP,['R','R'])
    # pictures of one spin each way
    g.evaluate("G.opt.runc='swipe';window.requestAnimationFrame=()=>0;1")
    for w,nm in ((-1,'up'),(1,'down')):
        g.evaluate(RUN);g.evaluate("w=>{const s=document.createElement('canvas');s.width=1400;s.height=330;s.id='strip';const q=s.getContext('2d');const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.vx=6;d.stun=0;d.x=c.x+1.9;d.y=c.y-w*.6;spin(c,w);const o=[];for(let i=0;i<27;i++){if(i%4===0){cam={x:c.x+1,y:c.y,s:cv.height/14};drawMatch(0);q.drawImage(cv,cv.width/2-cv.height*.3,cv.height*.18,cv.height*.6,cv.height*.6,(i/4)*200,0,200,330*200/330);}const r=Math.random;Math.random=()=>.999;step(1/60,{jx:1,jy:0,dash:false});Math.random=r;}s.style.cssText='position:fixed;left:0;top:0;width:844px;height:199px;z-index:99';document.body.append(s);}",w);g.screenshot(path=f'/tmp/spin_{nm}.png',clip=dict(x=0,y=0,width=844,height=122));g.evaluate("$('strip').remove()")
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
