# PC: only WASD, Shift, Space and the mouse, with real input events, both field directions, anywhere on the field. Also that touch stays touch.
from playwright.sync_api import sync_playwright
PLAY="n=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;AIM=null;M.phase='call';M.pat=0;M.ban=null;M.pos=0;M.los=30;M.clk=90;M.run=0;firstTen();lineUp(PLAYS.find(x=>x.n===n),DPLAYS.find(x=>x.n==='Cover 4'));}"
RUN="()=>{PLAY('Stretch');snap();$('pre').className='hide';M.phase='live';L.st='run';L.car=L.me=L.rb;L.hand=2;L.rb.x=40;L.rb.y=16;L.ag.forEach(a=>{if(a!==L.rb){a.x=a.side==='D'?20:15;a.stun=9;}});}"
SET="d=>{setup0=Object.assign({diff:0,snd:0,push:0,auto:1,dirO:d},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');G.teams.forEach(t=>t.ros.forEach(p=>{p.tr=-1;}));kick0(3,1,()=>{});A.recv('1')}"
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    for d in 'LR':
        g=b.new_page(viewport={'width':1366,'height':700});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');g.evaluate("window.PLAY="+PLAY+";0");g.evaluate(SET,d);keys=lambda:g.evaluate("$('keys').innerText.replace(/\\s+/g,' ')");w=g.wait_for_timeout;s=1 if d=='R' else -1
        g.evaluate(PLAY,'Dagger');w(120);ok(d+': shows how to snap','Space Snap' in keys(),keys());g.keyboard.press('Space');w(350)
        if d=='L':g.screenshot(path='/tmp/pc1.png')
        for btn,lob,x0 in (('left',False,300),('right',True,1000)):
            g.evaluate(PLAY,'Dagger');g.keyboard.press('Space');w(300);g.mouse.move(x0,350);g.mouse.down(button=btn);g.mouse.move(x0-s*90,360,steps=5);w(60);a=g.evaluate("[!!AIM&&AIM.on,UI.lob,AIM&&AIM.tx>L.qb.x,document.querySelector('#keys .hit')?.innerText]")
            if d=='L':g.screenshot(path=f'/tmp/pc_{btn}.png')
            g.mouse.up(button=btn);r=g.evaluate("[L.st,L.air&&L.air.pk>2.05+L.air.d*.1]");ok(f'{btn} drag from x={x0} throws a '+('lob' if lob else 'bullet'),a[0] and a[1]==lob and a[2] and ('Lob' if lob else 'Bullet') in (a[3] or '') and r[0]=='air' and r[1]==lob,[a,r])
        g.evaluate(PLAY,'Dagger');g.keyboard.press('Space');w(300);g.mouse.move(500,350);g.mouse.down();g.mouse.move(500-s*80,350,steps=3);g.mouse.down(button='right');q=g.evaluate("[!!AIM,UI.lob]");g.mouse.up(button='right');q2=g.evaluate("L.st");g.mouse.up();ok('the other button switches mid-aim without throwing',q==[True,True] and q2=='qb' and g.evaluate("L.st")=='air',[q,q2])
        for k,ex in (('w','L.rb.vy<-2'),('s','L.rb.vy>2'),('d','L.rb.vx*dir()>2'),('a','L.rb.vx*dir()<-2')):
            g.evaluate(RUN);g.keyboard.down(k);w(420);ok(k.upper()+' moves the right way on screen',g.evaluate(ex));g.keyboard.up(k)
        g.evaluate(RUN);w(60)
        if d=='L':g.screenshot(path='/tmp/pc2.png')
        g.keyboard.down('Shift');w(150);a=g.evaluate("[inp.dash,L.rb.sta<100]");g.keyboard.down('w');w(60);g.mouse.click(700,690);j=g.evaluate("[L.rb.juke>0,L.rb.dy,inp.dash]");g.keyboard.up('w');g.keyboard.up('Shift');w(60);ok('hold Shift sprints, W + left click jukes up without stopping, release stops',a==[True,True] and j==[True,-1,True] and not g.evaluate("inp.dash"),[a,j])
        for y,dy in ((120,-1),(640,1)):g.evaluate(RUN);w(80);g.mouse.click(500,y);ok('left click jukes toward the click',g.evaluate("[L.rb.juke>0,L.rb.dy]")==[True,dy])
        g.evaluate(PLAY,'Stretch');w(60);g.keyboard.down('Shift');g.keyboard.press('Space');w(200);ok('hold Shift through the snap and he sprints',g.evaluate("live()&&inp.dash"));g.keyboard.up('Shift');w(40);ok('and stops when you let go',not g.evaluate("inp.dash"))
        g.evaluate(RUN);w(60);g.mouse.click(700,300,button='right');ok('right click with nothing to reach for hurdles',g.evaluate("L.rb.hur>0&&!(L.rb.dive>0)"))
        fw,bk=('d','a') if d=='R' else ('a','d');M_="[L.st,L.rb.dive>0,L.rb.spin>0?L.rb.sd:0,!!(L.res&&L.res.slide)]"
        for ks,ex in (((fw,),['run',False,0,False]),((fw,'w'),['run',False,0,False]),((fw,'s'),['run',True,0,False]),(('w',),['run',False,0,False]),((bk,'w'),['run',False,0,False]),((bk,),['run',False,0,False])):
            g.evaluate(RUN);w(60);[g.keyboard.down(k) for k in ks];w(50);g.mouse.click(700,300,button='right');r=g.evaluate(M_);h=keys();[g.keyboard.up(k) for k in ks];hu=g.evaluate('L.rb.hur>0');ok('right click holding '+'+'.join(ks).upper()+(': always a dive' if ks==(fw,'s') else ''),r==ex and hu==(ks not in((fw,'s'),(bk,))),[r,hu])
        # Space is every move. ONE: one free tackler near him, standing at (x, y) from him, coming at speed v
        ONE="([x,y,v])=>{const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];c.sta=100;c.x=45;c.y=CY;c.vx=7;c.vy=0;d.eng=null;d.stun=0;d.cd=9;d.go=1e9;d.x=c.x+x;d.y=c.y+y;d.vx=v;d.vy=0;M.ltg=75;L.t=3;L.gv=null;L.gave=null;return 0}"
        DID="[L.rb.juke>0||L.rb.spin>0?(L.rb.spin>0?L.rb.sd:L.rb.dy):0,L.rb.hur>0,L.rb.dive>0]"
        def sp(ks,one,pre=None):
            g.evaluate(RUN);g.evaluate(ONE,one);pre and g.evaluate(pre);[g.keyboard.down(k) for k in ks];g.keyboard.down('Space');z=g.evaluate(DID);g.keyboard.up('Space');[g.keyboard.up(k) for k in ks];return z
        for ks,dy in ((('w',),-1),(('s',),1),((fw,'w'),-1),((fw,'s'),1),((fw,'w','Shift'),-1)):
            z=sp(ks,[14,0,0]);ok('Space holding '+'+'.join(ks)+' cuts that way, as the key goes down',z[:3]==[dy,False,False],z)
        for y,dy in ((.8,-1),(-.8,1)):z=sp((fw,),[3,y,-5]);ok('Space straight ahead cuts away from a man about to hit him',z[:3]==[dy,False,False],z)
        z=sp((fw,),[20,0,0]);ok('Space with nobody near is a hurdle',z[:3]==[0,True,False],z)
        z=sp((fw,),[3,0,-5],"L.ag[1].dive=.3");ok('Space over a man going low is a hurdle',z[:3]==[0,True,False],z)
        z=sp((fw,),[3,0,-5],"L.rb.x=97.5;L.ag[1].x=99");ok('Space at the goal line is a dive',z[:3]==[0,False,True],z)
        g.evaluate(RUN);g.evaluate(ONE,[20,0,0]);g.keyboard.down(bk);w(30);g.keyboard.press('Space');z=g.evaluate("[L.st,L.rb.stut>0]");ok('back + Space is a stutter step',z==['run',True],z);g.keyboard.up(bk)
        g.evaluate(RUN);g.evaluate(ONE,[20,0,0]);g.keyboard.down(bk);w(30);g.keyboard.down('Space');w(560);z=g.evaluate("[L.st,!!(L.res&&L.res.slide)]");g.keyboard.up('Space');g.keyboard.up(bk);ok('back + Space held is a slide',z==['dead',True],z)
        g.evaluate(RUN);g.evaluate(ONE,[20,0,0]);g.evaluate("L.rb.sta=5");g.keyboard.down('w');g.keyboard.press('Space');z=g.evaluate("[L.rb.juke>0||L.rb.spin>0,(L.txt||[]).length]");g.keyboard.up('w');ok('too tired: no move',not z[0],z)
        g.evaluate(RUN);g.evaluate(ONE,[20,0,0]);g.evaluate("L.rb.sta=30");g.keyboard.down('Shift');w(900);z=g.evaluate("[L.rb.sta>=8,inp.dash]");g.keyboard.up('Shift');ok('a long sprint leaves enough for one move',z==[True,True],z)
        g.evaluate(PLAY,'Stretch');w(60);g.keyboard.down('Space');z=[]
        for _ in range(6):w(120);z.append(g.evaluate("[L.rb.juke>0||L.rb.spin>0||L.rb.hur>0||L.rb.dive>0||L.qb.hur>0||L.qb.dive>0,inp.dash]"))
        g.keyboard.up('Space');ok('Space held from the snap sets off nothing, and does not sprint',not any(a or b_ for a,b_ in z),z)
        g.evaluate(PLAY,'Stretch');w(60);g.keyboard.press('Space');w(60);g.keyboard.press('Space');w(60);z=g.evaluate("[L.st,L.qb.hur>0||L.qb.dive>0||L.qb.juke>0,!!L.early]");ok('a double tap on the snap does nothing more',z==['qb',False,False],z)
        g.evaluate(RUN);w(40);h=keys();ok('the key list shows Shift and Space','Shift Hold to sprint' in h and 'Space' in h and g.evaluate("$('keys').scrollWidth<=innerWidth"),h)
        def back(ms,near):
            g.evaluate(RUN);w(60);near and g.evaluate("(()=>{const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];d.eng=null;d.stun=0;d.go=1e9;Object.defineProperty(d,'x',{get:()=>c.x+.2,set(){}});Object.defineProperty(d,'y',{get:()=>c.y+1.43,set(){}});})()");g.keyboard.down(bk);w(40);g.mouse.move(700,300);h=keys();g.mouse.down(button='right');w(ms);r0=g.evaluate(M_);g.mouse.up(button='right');w(20);r=g.evaluate(M_+"");s=g.evaluate("!!(L.rb.stut>0||L.rb.stcd>0)");g.keyboard.up(bk);return r0,r,s,h
        r=back(40,False);ok('back + right click with nobody near is a stutter step, and the key list says so',r[1][0]=='run' and r[2] and 'Stutter' in r[3],r)
        r=back(40,True);ok('with a tackler on him it is a slide, and the key list says so',r[1]==['dead',False,0,True] and 'Slide' in r[3],r)
        r=back(480,False);ok('back + right held slides with nobody near, before letting go',r[0]==['dead',False,0,True],r)
        for ks in ((),(fw,),(bk,),('w',),('s',),(fw,'s','Shift')):
            for up in (-1,1):
                g.evaluate(RUN);w(40);[g.keyboard.down(k) for k in ks];c0=(700,350);g.mouse.move(*c0);g.mouse.down(button='right');w(20)
                import math
                cw=up*(1 if d=='R' else -1);circ=[(c0[0]+30*math.cos(cw*q/12*2*math.pi)-30,c0[1]+30*math.sin(cw*q/12*2*math.pi)) for q in range(1,13)]
                for q in circ[:8]:g.mouse.move(*q);w(8)
                r=g.evaluate(M_);h=keys();[g.mouse.move(*q) for q in circ[8:]];g.mouse.up(button='right');z=g.evaluate(M_);[g.keyboard.up(k) for k in ks];ok('right held + a circle toward '+('up' if up<0 else 'down')+' holding '+('+'.join(ks) or 'nothing')+' spins before letting go, and letting go adds nothing',r==['run',False,up,False]==z and 'Spin' in h,[r,z])
        g.evaluate(RUN);g.mouse.move(700,350);g.mouse.down(button='right');w(500);r=g.evaluate(M_)
        for q in range(1,10):g.mouse.move(700+30*math.cos(q*.52)-30,350+30*math.sin(q*.52));w(8)
        z=g.evaluate(M_);g.mouse.up(button='right');ok('hold right ready, roll when it is time',r==['run',False,0,False] and z[2]!=0,[r,z])
        g.evaluate(RUN);g.mouse.move(700,350);g.mouse.down(button='right')
        for q in range(1,5):g.mouse.move(700+30*math.cos(q*.52)-30,350+30*math.sin(q*.52));w(8)
        g.mouse.up(button='right');z=g.evaluate(M_);ok('giving up partway round does nothing',z==['run',False,0,False],z)
        g.evaluate(RUN);g.mouse.move(700,350);g.mouse.down(button='right')
        for k in range(1,9):w(60);g.mouse.move(700,350+k*6)
        r=g.evaluate(M_);g.mouse.up(button='right');z=g.evaluate(M_);ok('a slow drift is not a circle, he leaps on letting go',r==['run',False,0,False] and g.evaluate('L.rb.hur>0'),[r,z])
        g.evaluate(RUN);g.mouse.move(700,350);g.mouse.down(button='right');g.mouse.move(640,342);w(25);r=g.evaluate(M_);g.mouse.up(button='right');ok('sideways is not a spin',r[2]==0,r)
        g.evaluate(RUN);g.mouse.down(button='right');g.evaluate(RUN);w(30);g.mouse.up(button='right');ok('a button held over from the last play does nothing',g.evaluate(M_)==['run',False,0,False])
        g.evaluate(RUN);w(60);g.screenshot(path=f'/tmp/pc_run_{d}.png')
        g.evaluate(RUN);g.keyboard.down('Shift');w(60);g.evaluate("dispatchEvent(new Event('blur'))");w(40);ok('nothing sticks when the window loses focus',not g.evaluate("inp.dash"));g.keyboard.up('Shift')
        g.evaluate("()=>{unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;M.phase='call';M.pos=1;M.los=30;firstTen();lineUp(PLAYS.find(x=>x.n==='Dagger'),DPLAYS.find(x=>x.n==='Cover 3'));M.feat}");w(80);k0=keys();g.keyboard.press('Space');w(150);k1=keys();g.evaluate("()=>{L.me=L.ag.find(a=>a.role==='LB'||a.p.pos==='LB')}");w(50);
        me=g.evaluate("L.me.p.id");g.mouse.click(600,300);ok('defense: snap, left click switches',('Play as him' in k0) and 'Switch' in k1 and g.evaluate("L.me.p.id")!=me,[k0,k1])
        g.keyboard.down('Shift');w(80);z=g.evaluate("inp.dash||!!L.me.eng");g.keyboard.up('Shift');ok('defense: Shift sprints',z)
        g.evaluate("()=>{const u=L.me,c=L.qb;u.eng=null;u.stun=0;u.dive=0;u.x=c.x+3;u.y=c.y;L.st='run';L.car=c;}");w(150);g.evaluate("()=>{const u=L.me,c=L.car;L.ag=[u,c,L.rb];L.rec=[];u.eng=null;u.stun=0;u.x=c.x+3;u.y=c.y;}");q0=g.evaluate("[L.st,L.t,defMove(L.me),L.ag.length]");g.keyboard.press('Space');q1=g.evaluate("[L.st,L.me.dive,L.me.stun]");ok('defense: Space tackles a man with the ball nearby',q1[0]=='dead' or q1[1]>0 or q1[2]>0,[q0,q1])
        g.evaluate("()=>{L=null;UI.after=null;UI.wait=0;M.pos=0;M.los=75;M.down=4;M.run=0;M.clk=80;M.phase='call';G.opt.kick=1;hideCtl();startKick('fg')}");w(120);k2=g.evaluate("$('hint').textContent");g.keyboard.press('Space');w(700);st=g.evaluate("K&&K.st");ks=keys();g.mouse.move(700,250);g.mouse.down();g.mouse.move(700,290,steps=4);an=g.evaluate("K&&K.ang");g.keyboard.press('Space');w(30);st2=g.evaluate("K&&K.st");g.mouse.up();ok('kick: Space snaps, drag aims, Space kicks',keys()=='' and 'WASD' in ks and 'snap' in k2 and st=='aim' and an>45 and st2 in('swing','fly'),[k2,st,an,st2]);g.close()
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.goto('file:///tmp/superb_owl_test.html');g.evaluate("window.PLAY="+PLAY+";0");g.evaluate(SET,'L');g.evaluate(RUN);g.wait_for_timeout(100);g.touchscreen.tap(600,200);g.wait_for_timeout(500);ok('a phone still gets the touch guide, no keys',g.evaluate("[PC,$('keys').innerText,getComputedStyle($('gest')).display!=='none',inp.dash]")==[False,'',True,False])
    print(E or '','RESULT','FAIL' if bad or E else 'PASS')
