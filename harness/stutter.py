# Pulling back while running (Sam): a stutter step with nobody about to hit him, a slide with a tackler closing in, and always a slide when held. Real touches with both hands and both directions, then what it does.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('stutter.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
NEAR="(()=>{const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];d.eng=null;d.stun=0;d.go=1e9;Object.defineProperty(d,'x',{get:()=>c.x+.2,set(){}});Object.defineProperty(d,'y',{get:()=>c.y+1.43,set(){}});})()"
S="[L.st,!!(L.res&&L.res.slide),L.rb.stcd>0,L.rb.spin>0||L.rb.juke>0||L.rb.dive>0]";STU=['run',False,True,False];SLI=['dead',True];NO=['run',False,False,False]
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x if not v else '');bad+=0 if v else 1
    def page(**k):
        c=b.new_context(viewport={'width':844,'height':390},**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' and 'vibrate' not in x.text else None);g.goto('file:///tmp/superb_owl_test.html');return c,g
    for hand,d in [('R','L'),('R','R'),('L','R'),('L','L')]:
        c,g=page(has_touch=True,is_mobile=True);cd=c.new_cdp_session(g);T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]});g.evaluate(SETUP,[hand,d]);X=600 if hand=='R' else 240;f=1 if d=='R' else -1;n=hand+' thumb, going '+d+': '
        def draw(path,near=False,hold=0,then=None):
            try:T('touchEnd',[])
            except Exception:pass
            g.evaluate(RUN);g.wait_for_timeout(40);near and g.evaluate(NEAR);g.wait_for_timeout(20);w=g.evaluate("$('gb').textContent");T('touchStart',[(X,200)])
            for x,y in path:g.wait_for_timeout(12);T('touchMove',[(X+f*x,200+y)])
            if hold:g.wait_for_timeout(hold)
            if then:
                for x,y in then:g.wait_for_timeout(12);T('touchMove',[(X+f*x,200+y)])
                g.wait_for_timeout(500)
            g.wait_for_timeout(35);r=g.evaluate(S);T('touchEnd',[]);g.wait_for_timeout(30);return r,g.evaluate(S),w
        far=[(-20,0),(-40,3),(-60,5)]
        a=draw(far);q=draw([(-18,2),(-34,4)]);ok(n+'nobody near: a swipe back, long or quick, is a stutter step and the guide says Stutter',a[1]==STU and q[1]==STU and 'Stutter' in a[2] and 'Slide' not in a[2],[a,q])
        a=draw(far,near=True);ok(n+'a tackler on him: it is a slide and the guide says Slide',a[0][:2]==SLI and 'Slide' in a[2] and 'Stutter' not in a[2],a)
        a=draw(far,hold=560);ok(n+'pulled back and held is a slide with nobody near',a[0][:2]==SLI,a)
        a=draw(far,hold=60,then=[(-44,4),(-36,3)]);ok(n+'easing the thumb forward again keeps him up',a[0][:2]==['run',False],a)
        a=draw([(-20,0),(-38,2)],hold=150);ok(n+'a short pull that stops is a stutter step without lifting the thumb',a[0]==STU,a);a=draw([(-20,0),(-38,2)],hold=620);ok(n+'and held longer it is a slide',a[0][:2]==SLI,a)
        a=draw([(-6*i,0) for i in range(1,3)]);ok(n+'a resting thumb that creeps back does nothing',a[1]==NO,a)
        a=draw([(-20,0)]);ok(n+'a small pull does nothing',a[1]==NO,a)
        g.evaluate(RUN);g.wait_for_timeout(80);r=g.evaluate("""()=>{const q=['gu','gj','gd','gc','gs','gb','gh','gv'].map(i=>$(i).getBoundingClientRect()),o=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=q[i],b=q[j];if(a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1)o.push([i,j]);}return[o,$('gb').scrollWidth<=$('gb').clientWidth+1,q.every(a=>a.left>=0&&a.right<=innerWidth)]}""");ok(n+'the longer word fits in the guide',r==[[],True,True],r)
        if hand=='R':g.screenshot(path=f'/tmp/stut_guide_{d}.png')
        c.close()
    c,g=page();g.evaluate(SETUP,['R','R']);g.evaluate("window.RUNF="+RUN+";window.requestAnimationFrame=()=>0;window.ONE=(ox,oy,vx)=>{RUNF();const c=L.rb,d=L.ag.find(a=>a.side==='D');L.ag=[c,d];L.rec=[];c.vx=8;Object.assign(d,{x:c.x+ox,y:c.y+oy,vx:vx||0,vy:0,stun:0,cd:0,eng:null,dive:0,gth:0,rd:0});return[c,d]};0")
    W="((ox,oy,vx)=>{const[c]=ONE(ox,oy,vx);return backMove(c)})"
    r=g.evaluate("[%s(8,0,-6),%s(3.6,0,-7),%s(1.3,.3,0),%s(-1.6,.2,10.5),%s(-5,0,9),%s(4,6,0)]"%((W,)*6));ok('what he does by where the tackler is',r==['stutter','slide','slide','slide','stutter','stutter'],r)
    r=g.evaluate("()=>{const o=[];for(const[q,a,b,x]of[[4,24,21,96],[4,21,21,96],[4,20,21,96],[2,24,21,96],[4,24,21,80]]){const[c]=ONE(12,9);M.q=q;M.ot=0;M.sc=[a,b];c.x=x;L.ag[1].x=x-15;o.push(backMove(c));}M.q=1;M.sc=[0,0];return o}");ok('near the goal line late with the lead or a tie it is a slide, otherwise not',r==['slide','slide','stutter','stutter','stutter'],r)
    r=g.evaluate("""()=>{let f=0,n=600,sl=0,sf=0,up=0;for(let i=0;i<n;i++){const[c,d]=ONE(6,.5,-7);const v0=c.vx;stutter(c);const z=d.frz>L.t;if(z)f++;let lo=9;for(let k=0;k<20&&L.st==='run';k++){step(1/60,{jx:1,jy:0,dash:true});lo=Math.min(lo,c.vx);}if(lo<v0*.8)sl++;if(L.st==='run')up++;if(z&&Math.abs(d.vx)<4)sf++;}return[f/n,sl/n,sf/Math.max(1,f),up/n]}""");ok('about half of the men coming at him freeze and really stop, and he slows down for it',.38<r[0]<.62 and r[1]>.95 and r[2]>.9,r)
    r=g.evaluate("""()=>{const t=k=>{let f=0;for(let i=0;i<500;i++){const[c,d]=ONE(6,.5,-7);d.seen=k;stutter(c);if(d.frz>L.t)f++;}return f/500;};const[c]=ONE(6,0,0);const a=stutter(c),z=stutter(c);return[t(0),t(1),t(2),a,z]}""");ok('a man falls for it less each time, and it needs a moment between',r[1]<r[0]*.65 and r[2]<r[1]*.75 and r[3] and not r[4],r)
    r=g.evaluate("""()=>{const o=[];let[c]=ONE(12,0,0);stutter(c);juke(c,1);o.push(c.juke>0);[c]=ONE(12,0,0);stutter(c);o.push(spin(c,1),c.spin>0);[c]=ONE(12,0,0);stutter(c);o.push(slide(c));[c]=ONE(12,0,0);c.sta=3;o.push(stutter(c));[c]=ONE(12,0,0);c.hur=.2;o.push(stutter(c));c.hur=0;M.pat=1;o.push(backMove(c));M.pat=0;return o}""");ok('it runs into a juke, spin or slide, needs stamina, never in the air, and on a two point try it is only a stutter',r==[True,True,True,True,False,False,'stutter'],r)
    r=g.evaluate("""()=>{const[c,d]=ONE(6,.3,-7);L.m2=d;const o=[];for(let i=0;i<40;i++){d.seen=0;c.stcd=0;c.stut=0;d.frz=0;const m=L.me;L.me=d;stutter(c);L.me=m;o.push(d.frz>L.t);}L.m2=null;return o.some(x=>x)}""");ok('a defender someone is playing never freezes',r is False,r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
