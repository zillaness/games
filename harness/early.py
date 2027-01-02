# Punts and kickoffs: how much room the returner has at the catch, how soon the first hit comes, how often that hit knocks it loose, and how often the kicking team is flagged for hitting him early. | author: Sam Cao
# 'their' punts come to you (a simple runner who never waves, or always with 'wave'), 'your' punts go to the computer. usage: python3 harness/early.py [kicks per line, default 200] [js to run first]
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 200;PRE=sys.argv[2] if len(sys.argv)>2 else ''
JS="""([N,pre,kind,pow,ang,skl])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');unmodal();UI.after=null;(0,eval)(pre);const c={},room=[],hang=[],land=[],hit=[0,0,0,0],loose=[0,0,0,0],ret=[];let fc=0,nc=0,lost=0,kf=0;
  for(let i=0;i<N;i++){if(i%50===0){newLeague(i%32,'dynasty');kick0((i%32+5)%32,1,()=>{});A.recv('1');unmodal();UI.after=null;}
    const you=/their/.test(kind),ko=/ko/.test(kind),s=you?1:0;M.wx={t:'clear',x:0,y:0,w:0};M.std='open';M.bn=[{},{}];M.phase='live';M.auto=!you;M.clk=90;M.q=1;M.ot=0;M.run=0;L=null;K=null;M.pos=s;M.los=30;
    const p=Object.assign(kicker(teamOf(s),ko?'K':'P'),{tr:-1,pow,skl,inj:0});
    if(ko){if(you)cpuKoLive();else{const a=ang+gs();koRun({s,p,f:flight(a,koLeg(p)*koRip(a),0,0,0),at:-.2,head:0});}}else if(you)cpuPuntLive();else puntLive({s,p,f:flight(ang+gs(),pooch(puntLeg(p,s),30),gs()*.05,0,0),at:.5,head:5});
    const l=L,inp={jx:0,jy:0,dash:false};let n=0,seen=0,h=0,cut=0;
    while(l.st!=='dead'&&n++<2400){const u=l.rt;if(!seen&&(l.st!=='punt'||l.fl.T-l.fl.t<.03)){seen=1;if(!l.away)room.push(Math.min(...l.ag.filter(q=>q.side==='D'&&q!==l.pn&&!q.eng&&!q.stun).map(q=>dist(q,u))));}
      inp.jx=inp.jy=0;inp.dash=false;if(you&&l.st==='run'&&l.car===u){const fr=l.ag.filter(a=>a.side==='D'&&!a.eng&&!a.stun);let vx=1,vy=0;fr.forEach(a=>{const dx=a.x-u.x,dy=a.y-u.y,d=Math.hypot(dx,dy);if(dx>-1&&d<14)vy-=Math.sign(dy||1)*(14-d)/14*1.1;});if(u.y<5)vy=Math.max(vy,.3);if(u.y>FW-5)vy=Math.min(vy,-.3);const m=Math.hypot(vx,vy);inp.jx=vx/m;inp.jy=vy/m;inp.dash=true;const t=fr.filter(a=>a.x>u.x-.3).map(a=>[dist(a,u),a]).sort((a,b)=>a[0]-b[0])[0];if(t&&t[0]<1.9&&l.t-cut>.7){cut=l.t;juke(u,t[1].y>u.y?-1:1);}}
      if(/wave/.test(kind)&&l.st==='punt'&&l.fl.T-l.fl.t<.8)fairCatch();const ran=l.st==='run';let D0=null;if(ran)D0=new Map(l.ag.map(a=>[a,[closing(a,u),u.vx]]));step(1/60,you?inp:null);if(!h&&ran&&(l.muffed==='f'||l.st==='dead'&&l.res.t==='tackle')){h=1;const q=l.t-l.ct,by=l.res&&l.res.by||l.ag.filter(a=>a.side==='D').sort((a,b)=>dist(a,u)-dist(b,u))[0],[cs,ux]=D0.get(by),j=q>=.8?3:ux>5?2:cs>=5?0:1;hit[j]++;if(l.muffed)loose[j]++;}}
    hang.push(l.fl.T);land.push(l.fl.lx);const t=l.res?l.res.t:'stuck';c[t]=(c[t]||0)+1;if(l.fc)fc++;if(t==='kci'){if(l.fc)kf++;}if(t==='lost')lost++;if(['tackle','oob','td'].includes(t)&&!l.muffed)ret.push(l.res.x-l.start);}
  room.sort((a,b)=>a-b);const av=l=>l.reduce((a,b)=>a+b,0)/(l.length||1),P=f=>(100*room.filter(f).length/room.length).toFixed(0)+'%',pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
  return `${kind.padEnd(10)} pow ${pow} skl ${skl} ${kind.startsWith('your')?ang+' deg':'      '} lands ${av(land).toFixed(0)} hang ${av(hang).toFixed(1)} (${Math.min(...hang).toFixed(1)}-${Math.max(...hang).toFixed(1)}) | room <3: ${P(v=>v<3)} 3-7: ${P(v=>v>=3&&v<7)} 7-12: ${P(v=>v>=7&&v<12)} 12+: ${P(v=>v>=12)} | waves ${pc(fc,N)} return ${av(ret).toFixed(1)} | just caught it: hit at speed ${pc(hit[0],N)} loose ${pc(loose[0],hit[0])}, hit slowly ${pc(hit[1],N)} loose ${pc(loose[1],hit[1])}, already running ${pc(hit[2],N)} loose ${pc(loose[2],hit[2])} | later loose ${pc(loose[3],hit[3])} | flag ${(100*(c.kci||0)/N).toFixed(1)}% (${kf} on a fair catch) kicking team ball ${(100*lost/N).toFixed(1)}%  ${JSON.stringify(c)}`;}"""
def work(j):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(JS,[N,PRE,*j]);b.close();return r+(' ERROR '+E[0] if E else '')
J=[('their',w,0,s) for w,s in((62,65),(75,75),(92,90))]+[('your',w,a,80) for w in(62,75,92) for a in(46,54,62)]+[('their wave',75,0,75),('their wave',92,0,90),('theirko',75,0,75),('yourko',75,44,80),('yourko',92,54,80)]
with ThreadPoolExecutor(4) as ex:print('\n'.join(ex.map(work,J)))
