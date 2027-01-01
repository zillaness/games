# Throws on fake kicks, led in front of a man on his route: does he go, does he get there, why isn't it caught? | author: Sam Cao
# usage: python3 harness/fake_throws.py [fakes per row] [built html] ; ARM=1 gives the holder a real quarterback's arm, OFF=1 takes the defenders away, ONEK=0 has a separate punter
import sys,os,textwrap
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 150;F=sys.argv[2] if len(sys.argv)>2 else '/tmp/superb_owl_test.html'
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kicks.py')).read();setup=s[s.index('    g.evaluate("""()=>{setup0'):s.index("    # one gesture")]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file://'+os.path.abspath(F));exec(textwrap.dedent(setup))
    r=g.evaluate("""([N,ARM,OFF,ONEK])=>{G.opt.kp=+ONEK;if(ONEK)posMode();const out=[],pc=(a,b)=>Math.round(100*a/Math.max(1,b))+'%',st={jx:0,jy:0};M.auto=false;if(ARM)FAKE.arm={pow:75,skl:75,iq:75,spd:62};
      for(const kind of['fg','punt'])for(const role of['T','Z','S'])for(const ex of[0,2,4]){const o={n:0,c:0,i:0,bat:0,brk:0,drop:0,late:0,no:0,oth:0,back:0,sc:0,said:0,div:0};
        for(let i=0;i<N;i++){go(kind,kind==='fg'?65:40);M.ltg=M.los+5;snapKick();for(let j=0;j<60&&K;j++)kickTick(1/60);if(!K||!canFake())continue;fakeKick();if(OFF)L.ag.forEach(a=>{if(a.side==='D'){a.stun=99;}});
          const T=.5+R()*1.3;while(L.st==='qb'&&L.t<T)step(1/60,st);if(L.st!=='qb')continue;const q=L.qb,r=L.rec.find(a=>a.role===role);let w,t=.5;for(let j=0;j<5;j++){w=predict(r,t);t=Math.max(.25,Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,1));}
          const w2=predict(r,t+.1),h=Math.hypot(w2.x-w.x,w2.y-w.y)||1,x=Math.min(108,w.x+(w2.x-w.x)/h*ex),y=cl(w.y+(w2.y-w.y)/h*ex,.8,FW-.8);const v=verdict(readThrow(x,y,false),false);
          throwBall(x,y,false);const g=L.air;o.n++;o.said+=(v.n||0)/100;o.sc+=Math.hypot(g.tx-x,g.ty-y);const tg=L.tgt;if(!tg)o.no++;else if(tg!==r)o.oth++;let m=9,bk=0,k=0,dv=0;while(L.st==='air'&&k++<400){const a=tg||r;dv=a.lay||a.leap>0?1:0;m=Math.hypot(a.x-g.tx,a.y-g.ty);bk=a.vx*(g.x0-a.x)+a.vy*(g.y0-a.y)<0;step(1/60,st);}
          const s=L.res||{};if(L.caught)o.c++;else if(s.t==='int')o.i++;else if(s.broke&&m>2)o.bat++;else if(s.broke)o.brk++;else if(s.drop){o.drop++;if(bk&&!dv)o.back++;if(dv)o.div++;}else if(m>1.5)o.late++;else o.brk++;L=null;}
        out.push(`${kind.padEnd(4)} ${role} +${ex}  ${String(o.n).padStart(4)} throws, said ${pc(o.said,o.n)}, caught ${pc(o.c,o.n)}, dropped ${pc(o.drop,o.n)} (on his feet, back to the ball ${pc(o.back,o.n)}, diving or jumping ${pc(o.div,o.n)}), broken up ${pc(o.brk,o.n)}, batted ${pc(o.bat,o.n)}, picked ${pc(o.i,o.n)}, nobody there ${pc(o.late,o.n)} | nobody went ${pc(o.no,o.n)}, other man went ${pc(o.oth,o.n)}, landed ${(o.sc/o.n).toFixed(1)} yd off the aim`);}return out.join('\\n')}""",[N,int(os.environ.get('ARM','0')),int(os.environ.get('OFF','0')),int(os.environ.get('ONEK','1'))]);print(r)
