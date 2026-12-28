# What a player gets from the computer's punts: room at the catch and yards, for a simple runner (heads upfield, bends away from free tacklers, jukes late) who never fair catches. usage: python3 harness/returns_balance.py [returns, default 400] [js to run first]
import sys
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 400;PRE=sys.argv[2] if len(sys.argv)>2 else ''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html')
    print(PRE,g.evaluate("""([N,pre])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,inj:0},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');unmodal();UI.after=null;(0,eval)(pre);const out=[];const med=(l,q)=>l.sort((a,b)=>a-b)[Math.floor(l.length*(q||.5))];
      for(const diff of [0,1,2])for(const los of [20,35,50]){G.opt.diff=diff;const room=[],near=[],y=[];let td=0,c={},hang=0;for(let i=0;i<N;i++){if(i%40===0){newLeague(i%32,'dynasty');G.opt.diff=diff;kick0((i%32+5)%32,1,()=>{});A.recv('1');unmodal();UI.after=null;}M.wx={t:'clear',x:0,y:0,w:0};M.std='open';M.los=los;M.pos=1;M.phase='call';M.auto=false;M.clk=90;L=null;K=null;M.run=0;cpuPuntLive();hang+=L.fl.T;let n=0,seen=0,cut=0;const inp={jx:0,jy:0,dash:false};
          while(L.st!=='dead'&&n++<2400){const u=L.rt;if(L.st==='run'&&L.car===u){const fr=L.ag.filter(a=>a.side==='D'&&!a.eng&&!a.stun);if(!seen){seen=1;const d=fr.map(a=>dist(a,u)).sort((a,b)=>a-b);room.push(d[0]);near.push(d.filter(v=>v<10).length);}
              let vx=1,vy=0;fr.forEach(a=>{const dx=a.x-u.x,dy=a.y-u.y,d=Math.hypot(dx,dy);if(dx>-1&&d<14){vy-=Math.sign(dy||1)*(14-d)/14*1.1;}});if(u.y<5)vy=Math.max(vy,.3);if(u.y>FW-5)vy=Math.min(vy,-.3);const m=Math.hypot(vx,vy);inp.jx=vx/m;inp.jy=vy/m;inp.dash=true;
              const t=fr.filter(a=>a.x>u.x-.3).map(a=>[dist(a,u),a]).sort((a,b)=>a[0]-b[0])[0];if(t&&t[0]<1.9&&L.t-cut>.7&&typeof juke==='function'){cut=L.t;juke(u,t[1].y>u.y?-1:1);}}
            else{inp.jx=inp.jy=0;inp.dash=false;}step(1/60,inp);}
          const r=L.res;c[r.t]=(c[r.t]||0)+1;if(seen&&!L.muffed&&['tackle','oob','td'].includes(r.t)){y.push(r.x-L.start);if(r.t==='td')td++;}}
        const av=l=>l.reduce((a,b)=>a+b,0)/l.length;out.push(['Rookie ','Veteran','Allstar'][diff]+' from '+los+'  hang '+(hang/N).toFixed(1)+'  room '+med(room).toFixed(1)+' (worst quarter '+med(room,.25).toFixed(1)+'), men within 10: '+av(near).toFixed(1)+'  avg '+av(y).toFixed(1)+' median '+med(y).toFixed(1)+' 20+ '+(100*y.filter(v=>v>=20).length/y.length).toFixed(0)+'% td '+(100*td/y.length).toFixed(1)+'%  '+JSON.stringify(c));}
      return '\\n'+out.join('\\n');}""",[N,PRE]));print('errors',E[:3])
