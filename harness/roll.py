# The spin gesture on its own: thousands of drawn circles (size, speed, starting point, both ways, wobble, squashed, 60 and 120 touches a second) must spin him the right way and never set off a dive, slide or juke, and flicks that bend must still be flicks.
from playwright.sync_api import sync_playwright
import re
src=open(__file__.replace('roll.py','spin.py')).read();RUN=re.search(r'^RUN="(.*)"$',src,re.M).group(1);SETUP=re.search(r'^SETUP="(.*)"$',src,re.M).group(1)
JS="""()=>{let now=1e6;performance.now=()=>now;let log=[];cutMove=()=>'juke';const s0=spin,j0=juke,d0=doDive,l0=slide;spin=(u,k)=>{log.push(['spin',k,now]);return true;};juke=(u,k)=>log.push(['juke',k,now]);doDive=(a,x,y,f)=>log.push([f==='hurdle'?'hurdle':f?'down':'dive',1,now]);slide=()=>{log.push(['slide',1,now]);return true;};stutter=()=>{log.push(['slide',1,now]);return true;};
 const rnd=()=>Math.random()-.5;
 // path: list of [ms,x,y]; hold: rest there before lifting
 window.play=(path,hz,hold)=>{RUNF();log=[];now+=5000;const t0=now,X0=420,Y0=200,at=t=>{let i=1;while(i<path.length-1&&path[i][0]<t)i++;const a=path[i-1],b=path[i],k=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]||1)));return{x:X0+a[1]+(b[1]-a[1])*k,y:Y0+a[2]+(b[2]-a[2])*k};},T=path[path.length-1][0];SW=newSW({pointerId:1},at(0));let p=at(0);
  for(let t=1000/hz*Math.random();;t+=1000/hz){now=t0+t;if(t<=T+1000/hz){const q=at(Math.min(t,T));p={x:Math.round((q.x+rnd())*3)/3,y:Math.round((q.y+rnd())*3)/3};swipe(p);}else if(SW&&now-SW.r.t>70)lateFlick(SW,now);if(t>T+1000/hz+hold)break;}
  const s=SW;up0(p);return log.map(l=>[l[0],l[1],l[2]-t0]);};
 window.up0=p=>{up({pointerId:1,type:'pointerup',clientX:p.x,clientY:p.y});SW=null;};
 window.circ=(r,ms,a0,cw,turns,sq,wob)=>{const o=[],n=60*turns;for(let i=0;i<=n;i++){const a=a0+cw*i/60*2*Math.PI,q=r*(1+wob*Math.sin(i/7));o.push([ms*i/60,q*Math.cos(a),q*Math.sin(a)*sq]);}const b=o[0];return o.map(v=>[v[0],v[1]-b[1],v[2]-b[2]]);};}"""
CIRC="""([rs,mss,turns])=>{const D=dir(),o=[];for(const r of rs)for(const ms of mss){let n=0,good=0,wrong=0,early=0,late=[],bad={};for(const cw of [1,-1])for(let a=0;a<12;a++)for(const sq of [1,.7])for(const hz of [60,120]){n++;const l=play(circ(r,ms,a*Math.PI/6+.1,cw,turns,sq,.08),hz,a%2?0:150),s=l.filter(x=>x[0]==='spin');if(l.some(x=>x[0]!=='spin')){early++;l.filter(x=>x[0]!=='spin').forEach(x=>bad[x[0]]=(bad[x[0]]||0)+1);}if(s.length===1&&s[0][1]===cw*D){good++;late.push(s[0][2]);}else if(s.length)wrong++;}late.sort((a,b)=>a-b);o.push([r,ms,Math.round(good/n*100),wrong,Math.round(early/n*100),bad,Math.round(late[late.length>>1]||0)]);}return o;}"""
FLK="""([want,ang,len])=>{const o=[];for(const arc of [0,15,30,45])for(const ms of [70,130]){let n=0,g=0,lat=0;for(const s of [1,-1])for(let k=0;k<20;k++){n++;const A=ang*Math.PI/180,L=len*(1+Math.random()*.4),p=[[0,0,0]];let x=0,y=0;for(let i=0;i<12;i++){const h=A+s*(arc*Math.PI/180)*((i+.5)/12-.5);x+=Math.cos(h)*L/12*dir();y+=Math.sin(h)*L/12;p.push([ms*(i+1)/12,x,y]);}const l=play(p,k%2?60:120,k%4<2?0:200);if(l.length===1&&l[0][0]===want){g++;lat+=l[0][2];}}o.push([arc,ms,Math.round(g/n*100),Math.round(lat/g)]);}return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    for d in 'RL':
        g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');g.evaluate(SETUP,['R',d]);g.evaluate("window.RUNF="+RUN+";window.requestAnimationFrame=()=>0;0");g.evaluate(JS)
        for t,need in ((1,95),(1.6,95),(.7,85)):
            r=g.evaluate(CIRC,[[9,14,24,40,60],[220,400,700],t])
            ok(f'{d} {t} turns: spins the way it turns',min(x[2] for x in r)>=need and sum(x[3] for x in r)<=1,[min(x[2] for x in r),sum(x[3] for x in r)])
            ok(f'{d} {t} turns: soon enough, a third of the way round or so',max(x[6]/x[1] for x in r if x[0]>9)<.55,[x[6] for x in r])
            ok(f'{d} {t} turns: hardly ever anything else',max(x[4] for x in r)<=4,max(x[4] for x in r))
        for nm,a,l in (('juke',-90,36),('juke',90,36),('dive',0,50),('dive',-15,54),('dive',15,54),('hurdle',-40,48),('hurdle',-32,48),('hurdle',-48,48),('down',40,48),('down',32,48),('down',48,48),('juke',-66,40),('juke',66,40),('slide',180,60)):
            r=g.evaluate(FLK,[nm,a,l]);ok(f'{d} {nm} flick at {a}, even a bent one',all(x[2]>=(90 if a%90==0 or abs(a)==40 else 80 if x[0]<30 else 0) for x in r),r)
        r=g.evaluate(CIRC.replace('[1,.7]','[.35]'),[[20,45],[250,450,900],1.2]);ok(f'{d} flat circles count too',min(x[2] for x in r)>=95 and max(x[4] for x in r)<=8,[(x[2],x[4]) for x in r])
        r=g.evaluate(CIRC,[[80],[250,450,900],1.2]);ok(f'{d} a very big one spins, and is seldom a dive or a slide first',min(x[2] for x in r)>=90 and max(x[4] for x in r)<=25,r)
        r=g.evaluate("()=>{let n=0;for(let i=0;i<200;i++){const L=38+i%20,s=i%2?1:-1,w=i%3*8,l=play([[0,0,0],[70,0,-L],[100,s*w/2,-L-4],[130,s*w,-L],[220,s*w,-4]],60,200);if(l.length===1&&l[0][0]==='juke')n++;}return n/200}");ok(f'{d} a juke whose way back bends is not a spin as well',r>.97,r)
        r=g.evaluate("()=>{let n=0;for(let i=0;i<300;i++){const p=[];let x=0,y=0;for(let t=0;t<2500;t+=33){x=(x+(Math.random()-.5)*5)*.93;y=(y+(Math.random()-.5)*5)*.93;p.push([t,x,y]);}if(play(p,60,100).length)n++;}return n/300}");ok(f'{d} a trembling thumb does nothing',r<.02,r)
        r=g.evaluate("()=>{let n=0;const N=240;for(let i=0;i<N;i++){const up_=i%2?-1:1,cw=i%4<2?1:-1,ms=[250,350,500][i%3],q=circ(20+i%25,ms,cw>0?(up_>0?0:Math.PI):(up_>0?Math.PI:0),cw,1,1,.05),e=q[q.length-1],p=[...q,[e[0]+100,e[1],e[2]+up_*50]],l=play(p,i%5?60:120,0);if(l.length===2&&l[0][0]==='spin'&&l[0][1]===cw*dir()&&l[1][0]==='juke'&&l[1][1]===up_)n++;}return n/N}");ok(f'{d} straight up or down out of the circle, no pause, is a spin and then a juke',r>.95,r)
        r=g.evaluate("()=>{let n=0;for(let i=0;i<200;i++){const p=[];let t=0;for(;t<600;t+=30)p.push([t,Math.random()*4-2,Math.random()*4-2]);circ(28,350,i,1,1,1,.05).forEach(v=>p.push([t+v[0],v[1],v[2]]));t+=370;const e=p[p.length-1];for(let k=0;k<20;k++,t+=30)p.push([t,e[1]+Math.random()*4-2,e[2]+Math.random()*4-2]);p.push([t+90,e[1],e[2]-42]);const l=play(p,60,100);if(l.length===2&&l[0][0]==='spin'&&l[0][1]===dir()&&l[1][0]==='juke')n++;}return n/200}");ok(f'{d} a restless thumb holding to sprint, then a circle, then a juke (a flick that straddles two looks can be missed)',r>.88,r)
        g.close()
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
