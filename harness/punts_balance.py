# How live punts come out when nobody touches the controls, next to the dice version. usage: python3 harness/punts_balance.py [punts per line, default 300]
import sys
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 300
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html')
    print(g.evaluate("""N=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1,inj:0},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');unmodal();UI.after=null;const out=[];
      const run=(name,los,ang,az,prep)=>{const c={};let net=0,ret=0,nr=0,big=0,fum=0,t=0,catches=0;for(let i=0;i<N;i++){M.wx={t:'clear',x:0,y:0,w:0};M.std='open';M.los=los;M.pos=0;M.phase='live';M.auto=true;M.clk=90;L=null;K=null;const s=i%2;M.pos=s;const p0=kicker(teamOf(s),'P'),p=Object.assign({},p0,{fill:1,tr:-1});if(prep)prep(p);
          const a=ang+gs()*2;puntLive({s,p,f:flight(a,pooch(puntLeg(p,s),los),az,gs()*.02,0),at:.9,head:7});let n=0;while(L.st!=='dead'&&n++<2400){step(1/60,null);}if(n>=2400){c.stuck=(c.stuck||0)+1;continue;}const r=L.res;c[r.t]=(c[r.t]||0)+1;if(L.muffed)fum++;if(L.muffed!=='m'&&(['tackle','oob','td'].includes(r.t)||L.muffed)){ret+=r.x-L.start;nr++;if(r.x-L.start>=20)big++;}if(L.car===L.rt)catches++;const end=r.t==='tb'?20:r.t==='td'?100:r.x;net+=(100-los)-end;t+=n/60;}
        out.push(name+'  net '+(net/N).toFixed(1)+'  returns '+(100*nr/N).toFixed(0)+'% avg '+(ret/Math.max(1,nr)).toFixed(1)+', 20+ '+(100*big/Math.max(1,nr)).toFixed(0)+'%, loose '+(100*fum/N).toFixed(1)+'%  '+(t/N).toFixed(1)+' s  '+JSON.stringify(c));};
      run('own 30, 45 deg',30,45,0);run('own 30, 52 deg',30,52,0);run('own 30, 60 deg',30,60,0);run('own 30, corner ',30,52,.24);run('midfield, 52  ',52,52,0);run('midfield, 60  ',52,60,0);run('midfield, 65  ',52,65,0);run('midfield corner',52,54,.27);
      run('knuckler      ',30,52,0,p=>{p.tr=3;});run('backspin mid 60',52,60,0,p=>{p.tr=2;});run('hang time     ',30,52,0,p=>{p.tr=1;});
      for(const los of[30,52]){let net=0,c={};for(let i=0;i<N*3;i++){M.los=los;M.pos=i%2;M.phase='call';M.clk=90;M.ot=0;const s=M.pos;puntDice();const e=M.pos===s?100-M.los:M.los;net+=100-los-e;c[M.ban[0]]=(c[M.ban[0]]||0)+1;}out.push('dice from '+los+'  net '+(net/N/3).toFixed(1)+' '+JSON.stringify(c));}
      return out.join('\\n');}""",N));print('errors',E[:3])
