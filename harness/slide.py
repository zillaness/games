# The slide: real touches (both hands, both directions) apart from the spin, juke and dive, then what it does: down at the spot, no hit, fumble or injury, clock running, short of the goal line.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('slide.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
S="[L.st,L.res&&L.res.slide||0,L.rb.spin>0?L.rb.sd:0,L.rb.juke>0?L.rb.dy:0,L.rb.dive>0||L.rb.hur>0]"
NONE=['run',0,0,0,False];SL=['dead',1,0,0,False]
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(**k):
        c=b.new_context(viewport={'width':844,'height':390},**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');return c,g
    for hand,d in [('R','L'),('R','R'),('L','R'),('L','L')]:
        c,g=page(has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]});g.evaluate(SETUP,[hand,d]);X=600 if hand=='R' else 240;f=1 if d=='R' else -1;n=hand+' thumb, going '+d+': '
        def draw(path,ms=12,lift=True,near=False):
            try:T('touchEnd',[])
            except Exception:pass
            g.evaluate(RUN);near and g.evaluate("(()=>{const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];d.eng=null;d.stun=0;d.go=1e9;Object.defineProperty(d,'x',{get:()=>c.x+.2,set(){}});Object.defineProperty(d,'y',{get:()=>c.y+1.43,set(){}});})()");T('touchStart',[(X,200)])
            for x,y in path:g.wait_for_timeout(ms);T('touchMove',[(X+f*x,200+y)])
            if lift:T('touchEnd',[])
            g.wait_for_timeout(30);return g.evaluate(S)
        a=[draw([(-20,0),(-40,3),(-60,5)],lift=False,near=True),draw([(-18,2),(-34,4)],near=True),draw([(-20,-3),(-44,-8),(-62,-12)],near=True)];ok(n+'with a tackler on him, swipe straight back slides, long or quick',a==[SL]*3,a)
        a=draw([(-6,-14),(-20,-24),(-36,-22),(-46,-10),(-46,6)]);ok(n+'a circle that starts by going back spins and does not slide',a[0]=='run' and a[2]==-1 and a[4]==False,a)
        a=[draw([(-20,0)]),draw([(-10,-30)]),draw([(45,4)]),draw([(-4,0)])];ok(n+'a small pull, a juke, a hurdle and a lift do not slide',a[0]==NONE and a[1][3]==-1 and a[2][4] and a[3]==NONE,a)
        a=draw([(-8*i,0) for i in range(1,8)],140);ok(n+'a thumb drifting back slowly does not slide',a==NONE,a)
        g.evaluate(RUN);g.wait_for_timeout(80);r=g.evaluate("""()=>{const q=['gu','gj','gd','gc','gs','gb','gh','gv'].map(i=>$(i).getBoundingClientRect()),o=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=q[i],b=q[j];if(a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1)o.push([i,j]);}return[o,(q[5].left-q[2].left)*dir()<0,q.every(a=>a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight)]}""");ok(n+'guide shows Slide behind him, nothing overlaps',r==[[],True,True],r)
        if hand=='R':g.screenshot(path=f'/tmp/slide_guide_{d}.png')
        c.close()
    c,g=page();g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.requestAnimationFrame=()=>0;G.opt.inj=1;0")
    r=g.evaluate("""()=>{let hurt=0,fum=0,x=0,stop=0,flag=0;G.opt.flags=1;for(let i=0;i<4000;i++){RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D');d.stun=0;d.x=c.x+.9;d.y=c.y;c.vx=7;const at=ballX(c);slide(c);if(L.res.t!=='tackle')fum++;if(c.p.inj){hurt++;c.p.inj=0;}if(L.res.x<at-.5||L.res.x>at+1.4||L.res.x%1||L.res.by)x++;if(M.stop)stop++;if(L.flag&&L.flag.n==='Facemask')flag++;}G.opt.flags=0;return[hurt,fum,x,stop,flag]}""");ok('4,000 slides under a tackler: no injury, fumble, clock stop or facemask, down on the whole yard nearest where it ended',r==[0]*5,r)
    g.evaluate("G.opt.inj=0")
    r=g.evaluate("""()=>{RUNF();const c=L.rb;M.los=94;M.down=1;firstTen();c.x=97.2;c.vx=8;slide(c);const t=M.ban[1],s=M.sc[0];advance();return[t.includes('stops short'),M.sc[0]===s,M.phase,Math.round(M.los*10)/10,M.down,M.run]}""");ok('at the goal line: no score, next down from there, clock running',r==[True,True,'call',99,2,1],r)
    r=g.evaluate("""()=>{const o=[];RUNF();const c=L.rb;for(const x of [90,97.5,98.9]){RUNF();const c=L.rb;c.x=x;c.vx=8.5;slide(c);let m=0;for(let i=0;i<110;i++){L.dt=i/60;const q=poseOf(c);onSpot(c,q);const e=c.x+q.ox+ballIn('slide')[1]*PXY;m=Math.max(m,e);if(q.n!=='slide'||L.res.t!=='tackle')m=999;if(i===109&&Math.abs(e-L.res.x)>.05)m=998;}o.push(m);}return o}""");ok('the ball comes to rest on the spot and never looks over the line',max(r)<=99.45 and 93.5<r[0]<94.6,r)
    r=g.evaluate("""()=>{const o=[];RUNF();M.pat=1;o.push(slide(L.rb));M.pat=0;L.rb.dive=.2;o.push(slide(L.rb));L.rb.dive=0;L.rb.spin=.2;o.push(slide(L.rb));L.rb.spin=0;const d=L.ag.find(a=>a.side==='D');d.x=L.rb.x+.5;d.y=L.rb.y;grab(L.rb,d);o.push(slide(L.rb),L.st,L.grab);RUNF();G.opt.runc='btn';setPC(false);inp.jx=-.9;inp.jy=0;(()=>{const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];d.eng=null;d.stun=0;d.go=1e9;Object.defineProperty(d,'x',{get:()=>c.x+.2,set(){}});Object.defineProperty(d,'y',{get:()=>c.y+1.43,set(){}});})();actV();o.push(!!L.res&&L.res.slide);inp.jx=0;G.opt.runc='swipe';return o}""");ok('not on a two point try or mid move, yes when wrapped up, and with buttons: back + Dive',r==[False,False,False,True,'dead',None,1],r)
    r=g.evaluate("""()=>{const far=(m,v,ahead)=>{RUNF();const c=L.rb;L.ag=ahead?[c,L.ag.find(a=>a.side==='D')]:[c];if(ahead)Object.assign(L.ag[1],{x:c.x+ahead,y:c.y,vx:0,vy:0,stun:0,eng:null,dive:0});c.vx=v;const b=ballX(c);m(c);let k=0;while(L.st!=='dead'&&k++<99)step(1/60,{jx:1,jy:0,dash:false});return L.res.x-b;};return[far(slide,4),far(slide,9.5),far(slide,9.5,1.8),far(c=>doDive(c,1,0,'dive'),4),far(c=>doDive(c,1,0,'dive'),9.8)]}""");ok('faster slides go farther, a man in the way stops one, and an open dive goes farther than both',.4<=r[0]<=2.1 and 3<=r[1]<=4.1 and r[2]<r[1]-1.4 and r[3]>=3.9 and 4.6<=r[4]<=6.1 and r[4]>r[1],r)
    g.evaluate("""()=>{RUNF();const s=document.createElement('canvas');s.width=1400;s.height=230;s.id='strip';const q=s.getContext('2d');const c=L.rb,d=L.ag.find(a=>a.side==='D'&&a.p.pos==='LB');c.vx=7;c.an=1;d.stun=0;d.x=c.x+3;d.y=c.y+.6;d.vx=-5;for(let i=0;i<7;i++){if(i===1)slide(c);if(i)L.dt=[0,.03,.1,.2,.35,.6,1][i];cam={x:c.x+1.5,y:c.y,s:cv.height/12};drawMatch(0);q.drawImage(cv,cv.width/2-cv.height*.35,cv.height*.15,cv.height*.7,cv.height*.7,i*200,0,200,200);}s.style.cssText='position:fixed;left:0;top:0;width:844px;height:139px;z-index:99';document.body.append(s);}""");g.screenshot(path='/tmp/slide_strip.png',clip=dict(x=0,y=0,width=844,height=122))
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
