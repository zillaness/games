# Does adaptive difficulty settle to a close game for weak, average and strong players, and do better rosters still win more?
# usage: python3 harness/adaptive.py [games]
import sys,os,re
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 40
H=os.path.dirname(os.path.abspath(__file__));LIB=open(H+'/human.js').read()
JS=r"""([N,SK,bump,dHuman])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};cardArt=()=>{};coinDraw=()=>{};hud=()=>{};drawKick=()=>{};setup0=Object.assign({diff:3,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,kick:0});AD={o:.6,d:.6,n:0};newLeague(12,'dynasty');G.tips=99;const O_=newS(),D_=newS();let w=0,pf=0,pa=0,late=0,ln=0,close=0;const tr=[];
 for(let g=0;g<N;g++){avgTeams(12,3);if(bump)me().ros.forEach(p=>{ATT.forEach(a=>p[a]=cl(p[a]+bump,30,99));calc(p);});kick0(3,g%2,()=>{});A.recv(String(g%2));let n=0;while(M&&M.phase!=='final'&&n++<20000){if(UI.after){tick(1/10);continue;}if(M.phase==='kchoice'){A.deep();continue;}if(M.phase==='pat'&&M.pos===0){A.xp();continue;}
   if(M.phase==='call'&&!$('call').classList.contains('hide')){if(M.pos===0){if(M.down===4){const f=fourth(0);if(f!=='go'){A[f==='fg'?'fg':'punt']();continue;}}UI.tempo=cpuTempo();lineUp(cpuOff(),cpuDef());}else lineUp(UI.cpu,cpuDef());if(!L)continue;UI.auto=0;snap();M.phase='live';humanPlay(SK,M.pos?D_:O_,{});continue;}tick(1/10);}
  if(!M)break;const W_=M.sc[0]>M.sc[1]?1:0;w+=W_;if(g>=N/3){late+=W_;ln++;if(Math.abs(M.sc[0]-M.sc[1])<=8)close++;pf+=M.sc[0];pa+=M.sc[1];}if([0,1,3,7,15,N-1].includes(g))tr.push((g+1)+': '+AD.o.toFixed(1)+'/'+AD.d.toFixed(1));unmodal();UI.after=null;L=null;}
 return `after settling: won ${late}/${ln}, ${(pf/ln).toFixed(1)} to ${(pa/ln).toFixed(1)}, within 8 points ${close}/${ln} | off/def level after game ${tr.join('  ')} | comp ${(100*O_.cmp/O_.att).toFixed(0)}%`;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    for name,sk,bump in [('clumsy',.05,0),('average',.5,0),('sharp',.95,0),('average, roster +6',.5,6),('average, roster -6',.5,-6)]:
        g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB);print(name.ljust(20),g.evaluate(JS,[N,sk,bump,0]),flush=True)
    if E:print('errors',E[:3])
