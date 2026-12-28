# How often snap and kick with no aiming (Space twice) is good, by distance and leg. usage: python3 harness/double_space.py [kicks per cell]
import sys
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 400
JS=r"""([N,diff,WMAX])=>{setup0=Object.assign({diff,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;FAST=true;let res=null;kickOver=()=>{res=K.late?'late':K.res;K=null;};
 const out=[];for(const pow of[52,72,95]){let l='leg '+pow;for(const d of['xp',25,30,35,40,45,50,55,60,65]){const c={};for(let i=0;i<N;i++){unmodal();L=null;UI.after=null;UI.wait=0;M.pos=0;M.down=4;M.run=0;M.clk=80;M.phase='call';M.std='open';M.bn=[{},{}];const w=WMAX?ri(0,WMAX):0,a=R()*6.28;M.wx={t:'clear',x:Math.cos(a)*w,y:Math.sin(a)*w,w};
   M.pat=d==='xp'?1:0;M.los=d==='xp'?98:117-d;startKick(d==='xp'?'xp':'fg');K.p=Object.assign({},K.p,{pow,skl:74,tr:null,inj:0});snapKick();res=null;let t=0,k=0;const go=.5+R()*.8;while(!res&&k++<900){t+=1/60;if(K.st==='aim'&&t>go)strike();kickTick(1/60);}c[res]=(c[res]||0)+1;}
   l+=' | '+d+': '+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([x,n])=>x+' '+Math.round(n*100/N)).join(' ');}out.push(l);}return ['Rookie','Veteran','All-star'][diff]+' wind to '+WMAX+'\n '+out.join('\n ')}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.add_init_script("window.requestAnimationFrame=()=>0")
    for d,w in((1,12),):g.goto('file:///tmp/superb_owl_test.html');print(g.evaluate(JS,[N,d,w]),flush=True)
    print('errors',E[:3])
