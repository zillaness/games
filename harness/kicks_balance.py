# Kicks thousands of balls like a person and prints how often they are good. usage: python3 harness/kicks_balance.py [kicks per line]
# eyes = moves off a blocked line, blind = ignores the rush. Onside: taps where the ball was a moment ago, with a thumb's error.
import sys
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 300
JS=r"""([N,diff])=>{setup0=Object.assign({diff,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(13,1,()=>{});A.recv('1');UI.after=null;FAST=true;const real=kickOver;let res=null,DK=0;kickOver=()=>{res=K.late?'late':K.res;if(K.dk)DK++;K=null;};const dt=1/60,out=[];
 const reset=()=>{unmodal();L=null;UI.after=null;UI.wait=0;M.pos=0;M.down=4;M.run=0;M.clk=80;M.phase='call';const w=ri(0,13),a=R()*6.28;M.std='open';M.bn=[{},{}];M.wx={t:'clear',x:Math.cos(a)*w,y:Math.sin(a)*w,w};};
 // the highest angle that still clears the bar
 const hi=(d,z,m)=>{for(let a=m;a>=30;a--){const v=kv();for(let t=.5;t<6;t+=.02){const q=kpos(t,a,v,0,0);if(q.x>=d){if(q.z>=z)return a;break;}}}return 33;};
 for(const[eyes,pow]of[[1,72],[0,72],[1,52],[1,95]]){let l=(eyes?'eyes ':'blind')+' leg '+pow;for(const d of[33,45,50,55,60,64]){const c={};for(let i=0;i<N;i++){reset();M.los=117-d;startKick('fg');K.p=Object.assign({},K.p,{pow,skl:74,tr:null,inj:0});snapKick();res=null;let t=0,go=1.1+R()*1.3,az=0,ang=hi(d,4.4,46)+gs()*1.2,see=0,k=0;
    while(!res&&k++<900){t+=dt;if(K.st==='aim'){if(!az){const T=d/19;az=-(.5*M.wx.y*.1*T*T)/d*(1+gs()*.5)+gs()*.006;}K.az=az;K.ang=ang;see-=dt;if(eyes&&see<=0&&t>.8){see=.3;const w=inWay(ang,az,kv());if(w){const mx=hi(d,3.8,66);let sd=null;for(let a=ang;a<=mx&&!sd;a+=3)sd=[0,-1,1].map(k=>[a,az+k*2/d]).find(q=>!inWay(q[0],q[1],kv()));if(sd)[ang,az]=sd;go=Math.max(go,t+.25);}}if(t>go&&(!eyes||t>K.T-.35||!inWay(ang,az,kv())))strike();}kickTick(dt);}
    c[res]=(c[res]||0)+1;}l+=' | '+d+'yd '+['good','blk','late','wide','short'].map(x=>x+' '+Math.round((c[x]||0)*100/N)).join(' ');}out.push(l);}
 kickOver=real;out.push('doinks '+(DK*100/(N*24)).toFixed(1)+'% of kicks');for(const [n,lag,er] of[['quick',.2,14],['average',.28,20],['slow',.36,28]]){let ok=0;for(let i=0;i<N;i++){reset();M.los=35;startKick('on');hopKick();const h=[];let k=0,wait=.25+R()*.15;while(!K.end&&k++<900){hopTick(dt);const q=hopXY();h.push(q);if(K.live){wait-=dt;if(wait<=0&&K.cd<=0&&h.length>30){const a=h[h.length-1-Math.round(lag*60)],b=h[h.length-5-Math.round(lag*60)],f=.5*lag*60/4;hopTap({x:a.x+(a.x-b.x)*f+gs()*er,y:a.y+(a.y-b.y)*f*.5+gs()*er},PC);wait=.12+R()*.2;}}}if(K.res==='got')ok++;K=null;}out.push('onside '+n+' '+Math.round(ok*100/N)+'%');}
 return['Rookie','Veteran','All-star'][diff]+'\n '+out.join('\n ');}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});g.add_init_script("window.requestAnimationFrame=()=>0")
    for d in range(3):g.goto('file:///tmp/superb_owl_test.html');print(g.evaluate(JS,[N,d]),flush=True)
