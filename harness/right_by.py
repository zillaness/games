# Fake kicks: balls that come down within 3 yards of where the tight end is heading, any side of him, early or late. How often does he make no try at all? | author: Sam Cao
# usage: python3 harness/right_by.py [fakes per row] [built html]
import sys,os,textwrap
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 250;F=sys.argv[2] if len(sys.argv)>2 else '/tmp/superb_owl_test.html'
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kicks.py')).read();setup=s[s.index('    g.evaluate("""()=>{setup0'):s.index("    # one gesture")]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file://'+os.path.abspath(F));exec(textwrap.dedent(setup))
    print(os.path.basename(F),g.evaluate("""N=>{const out=[],pc=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%',st={jx:0,jy:0};M.auto=false;
      for(const role of['T','S'])for(const[nm,lo,hi]of[['early',.05,.5],['later',.5,1.6]])for(const lob of[false,true]){const o={n:0,c:0,no:0,oth:0,near:0,stun:0,eng:0,miss:0,fly:0},ex=[];
        for(let i=0;i<N;i++){const kind=i%2?'fg':'punt';go(kind,kind==='fg'?65:40);M.ltg=M.los+5;snapKick();for(let j=0;j<60&&K;j++)kickTick(1/60);if(!K||!canFake())continue;fakeKick();const T=lo+R()*(hi-lo);while(L.st==='qb'&&L.t<T)step(1/60,st);if(L.st!=='qb')continue;
          const q=L.qb,r=L.rec.find(a=>a.role===role);let w,t=.5;for(let j=0;j<4;j++){w=predict(r,t);t=Math.max(.25,Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,lob,Math.hypot(w.x-q.x,w.y-q.y)));}const a=R()*6.283,e=R()*3;throwBall(w.x+Math.cos(a)*e,cl(w.y+Math.sin(a)*e,1,FW-1),lob);
          const g=L.air,tg=L.tgt,w2=predict(r,g.T);if(Math.hypot(g.tx-w2.x,g.ty-w2.y)>3||g.ty<0||g.ty>FW)continue;o.n++;let tried=0,m=9,fl=9,was=!!r.eng||r.stun>0;if(was)o.stun++;
          while(L.st==='air'&&L.air===g){m=Math.hypot(r.x-g.tx,r.y-g.ty);if(r.lay||r.leap>0)tried=1;const k=g.t/g.T;if(k>.2&&L.ball.z<2.6)fl=Math.min(fl,Math.hypot(r.x-L.ball.x,r.y-L.ball.y));step(1/60,st);}
          if(tg!==r)o.oth++;if(L.caught){o.c++;continue;}if(L.res&&L.res.broke&&m>3)continue;if(!tried&&m>CATCH.rad&&m<4){if(tg!==r){o.no++;}else o.miss++;if(ex.length<4)ex.push([+(tg!==r),+m.toFixed(1),+g.T.toFixed(2),+(r.stun||0).toFixed(1),+!!r.eng]);}if(!tried&&fl<.9&&m>CATCH.rad)o.fly++;}
        out.push(role+' '+nm+(lob?' lob   ':' bullet')+' '+o.n+' balls, caught '+pc(o.c,o.n)+', kept running his route '+pc(o.no,o.n)+', went but stood by as it dropped close '+pc(o.miss,o.n)+', it flew past within reach '+pc(o.fly,o.n)+' | other man picked '+pc(o.oth,o.n)+', tied up '+pc(o.stun,o.n)+' '+JSON.stringify(ex));}return '\\n '+out.join('\\n ')}""",N))
