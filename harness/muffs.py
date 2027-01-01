# Hang time against distance on punts and kickoffs: how close the coverage is at the catch, who gets a muff, and what the return is worth. Nobody touches the controls, except that 'you' returns are run by a simple runner.
# usage: python3 harness/muffs.py [kicks per line, default 300] [js to run first, '' for none] ['talent' compares a weak, average and top kicker, 'mix' the kicks they would pick, 'you' the ones you return]
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 300;PRE=sys.argv[2] if len(sys.argv)>2 else ''
JS="""([N,pre,jobs])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,inj:0},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');unmodal();UI.after=null;(0,eval)(pre);const m0=PUNT.muff,out=[];let POW=75;
  const av=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:0;
  const one=(kind,ang,you,force,los)=>{PUNT.muff=force?9:m0;M.wx={t:'clear',x:0,y:0,w:0};M.std='open';M.bn=[{},{}];M.phase='live';M.auto=!you;M.clk=90;M.ot=0;M.run=0;L=null;K=null;const s=1;M.pos=s;const ko=kind==='ko',p=Object.assign({},kicker(teamOf(s),ko?'K':'P'),{fill:1,tr:-1,pow:POW,skl:78,inj:0});
    const a=ang+gs()*1.2,hk=gs()*.02;if(ko)koRun({s,p,f:flight(a,koLeg(p)*koRip(a),gs()*.05,hk,0),at:-.2,head:0});else{M.los=los;puntLive({s,p,f:flight(a,pooch(puntLeg(p,s),los),gs()*.05,hk,0),at:.5,head:5});}
    const l=L,inp={jx:0,jy:0,dash:false};let n=0,seen=0,cut=0,room=99,in5=0,fr=0,sp=0;while(l.st!=='dead'&&n++<2400){const u=l.rt;
      if(!seen&&l.st!=='punt'){seen=1;const d=l.ag.filter(q=>q.side==='D'&&q!==l.pn).map(q=>dist(q,u));room=Math.min(...d);in5=d.filter(v=>v<6).length;}
      inp.jx=inp.jy=0;inp.dash=false;
      if(you&&l.st==='punt'&&ko&&l.fl.lx<=-.5&&l.fl.T-l.fl.t<.2&&l.fl.lx>-3){inp.jx=1;}
      if(you&&l.st==='run'&&l.car===u){const fr=l.ag.filter(a=>a.side==='D'&&!a.eng&&!a.stun);let vx=1,vy=0;fr.forEach(a=>{const dx=a.x-u.x,dy=a.y-u.y,d=Math.hypot(dx,dy);if(dx>-1&&d<14)vy-=Math.sign(dy||1)*(14-d)/14*1.1;});if(u.y<5)vy=Math.max(vy,.3);if(u.y>FW-5)vy=Math.min(vy,-.3);const m=Math.hypot(vx,vy);inp.jx=vx/m;inp.jy=vy/m;inp.dash=true;const t=fr.filter(a=>a.x>u.x-.3).map(a=>[dist(a,u),a]).sort((a,b)=>a[0]-b[0])[0];if(t&&t[0]<1.9&&l.t-cut>.7){cut=l.t;juke(u,t[1].y>u.y?-1:1);}}
      step(1/60,you?inp:null);l.ag.forEach(q=>{if(q.side==='D'&&q!==l.pn&&l.fl.t>0&&l.st!=='dead'){fr++;sp+=!!q.dash;}});}
    return{sp:sp/Math.max(1,fr),l,r:l.res||{t:'stuck',x:0},room,in5};};
  for(const[kind,ang,you,los,pw]of jobs){POW=pw||75;let x=[],T=[],room=[],in5=[],ret=[],st=[],c={},rec=0,mf=0,spr=[],net=[],nm=0,nf=0,lost=0,sc=0;
    for(let i=0;i<N;i++){if(i%50===0){newLeague(i%32,'dynasty');kick0((i%32+5)%32,1,()=>{});A.recv('1');unmodal();UI.after=null;}
      let q=one(kind,ang,you,0,los);x.push(q.l.fl.lx);spr.push(q.sp);T.push(q.l.fl.T);if(q.room<90){room.push(q.room);in5.push(q.in5);}c[q.r.t]=(c[q.r.t]||0)+1;if(q.l.start!=null&&['tackle','oob','td'].includes(q.r.t)&&!q.l.muffed){ret.push(q.r.x-q.l.start);st.push(q.r.x);}
      if(q.l.muffed==='m')nm++;if(q.l.muffed==='f')nf++;if(q.r.t==='lost'){lost++;if(q.r.x<=0)sc++;}net.push(q.r.t==='tb'?(kind==='ko'?25:20):q.r.t==='kob'&&kind==='ko'?40:q.r.t==='td'?100:q.r.x);
      q=one(kind,ang,you,1,los);if(q.l.muffed==='m'){mf++;if(q.r.t==='lost')rec++;}}
    out.push(`${kind==='ko'?'kickoff':'punt '+los} ${ang} deg pow ${POW}${you?' YOU':'    '} lands ${av(x).toFixed(0).padStart(3)}  hang ${av(T).toFixed(1)}  coverage sprints ${(100*av(spr)).toFixed(0)}%  nearest ${av(room).toFixed(1).padStart(4)}, within 6: ${av(in5).toFixed(1)}  MUFF LOST ${mf?(100*rec/mf).toFixed(0).padStart(3):'  -'}% of ${mf}  returned ${(100*ret.length/N).toFixed(0)}% avg ${av(ret).toFixed(1)} to the ${av(st).toFixed(0)}, 20+ ${(100*ret.filter(v=>v>=20).length/Math.max(1,ret.length)).toFixed(0)}%, they start ${av(net).toFixed(1)}  real muffs ${(100*nm/N).toFixed(1)}%, fumbles ${(100*nf/N).toFixed(1)}%, kicking team ball ${(100*lost/N).toFixed(1)}%, for a score ${(100*sc/N).toFixed(1)}%, return td ${(100*(c.td||0)/N).toFixed(1)}%  ${JSON.stringify(c)}`);}
  return out;}"""
def work(jobs):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html')
        r=g.evaluate(JS,[N,PRE,jobs]);b.close();return r+['ERROR '+e for e in E[:2]]
J=[['ko',a,0,0] for a in(36,41,46,51,56)]+[['punt',a,0,30] for a in(42,47,52,58,64)]+[['punt',60,0,50]]+[['ko',a,1,0] for a in(41,46)]+[['punt',a,1,30] for a in(47,52)]
if len(sys.argv)>3 and sys.argv[3]=='avg':J=[[k,a,0,30,w] for k,w,a in(('punt',62,52),('punt',75,54),('punt',92,56),('ko',62,42),('ko',75,44),('ko',92,50)) for _ in(0,1)]
elif len(sys.argv)>3 and sys.argv[3]=='you':J=[[k,a,1,30,w] for k,w,a in(('punt',62,50),('punt',75,51),('punt',92,55),('ko',62,40),('ko',75,42),('ko',92,46))]
elif len(sys.argv)>3 and sys.argv[3]=='mix':J=[[k,a,0,30,w] for k,w,a in(('punt',62,50),('punt',75,51),('punt',75,56),('punt',92,54),('punt',92,60),('ko',62,42),('ko',75,42),('ko',75,50),('ko',92,46),('ko',92,57))]
elif len(sys.argv)>3:J=[['punt',a,0,30,w] for a in(47,54,60) for w in(62,75,92)]+[['ko',a,0,0,w] for a in(41,48,54) for w in(62,75,92)]+[['punt',50,1,30,w] for w in(62,75,92)]+[['ko',43,1,0,w] for w in(62,75,92)]
with ThreadPoolExecutor(4) as ex:R=list(ex.map(lambda j:work([j]),J))
for r in R:print('\n'.join(r))
