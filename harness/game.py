# Whole games by the human-like player. usage: python3 harness/game.py [games] [skill] [quarter seconds]
import sys,os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 20;SK=float(sys.argv[2]) if len(sys.argv)>2 else .5;Q=int(sys.argv[3]) if len(sys.argv)>3 else 120
LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
JS=r"""([N,SK,diff,Q])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};cardArt=()=>{};coinDraw=()=>{};hud=()=>{};drawKick=()=>{};setup0=Object.assign({diff,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:Q,kick:0});newLeague(12,'dynasty');G.tips=99;const A_=newS(),D_=newS();let w=0,pf=0,pa=0,pl=0,dr=0;
 for(let g=0;g<N;g++){avgTeams(12,3);let done=null;kick0(3,g%2,s=>done=s);A.recv(String(g%2));let n=0;while(M&&M.phase!=='final'&&n++<20000){if(UI.after){tick(1/10);continue;}if(M.phase==='kchoice'){A.deep();continue;}if(M.phase==='pat'&&M.pos===0){A.xp();continue;}
   if(M.phase==='call'&&!$('call').classList.contains('hide')){if(M.pos===0){if(M.down===4){const f=fourth(0);if(f!=='go'){A[f==='fg'?'fg':'punt']();continue;}}if(M.down===1)dr++;UI.tempo=cpuTempo();lineUp(cpuOff(),cpuDef());}else lineUp(UI.cpu,cpuDef());if(!L)continue;UI.auto=0;snap();M.phase='live';pl++;humanPlay(SK,M.pos?D_:A_,{});continue;}
   tick(1/10);}
  if(!M)break;w+=M.sc[0]>M.sc[1]?1:0;pf+=M.sc[0];pa+=M.sc[1];unmodal();UI.after=null;L=null;}
 return ['Rookie','Veteran','All-star'][diff].padEnd(9)+`won ${w} of ${N}, ${(pf/N).toFixed(1)} to ${(pa/N).toFixed(1)}, ${(pl/N).toFixed(0)} plays\n   you: ${fmtS(A_)}\n   cpu: ${fmtS(D_)}`;}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    for d in map(int,os.environ.get('DIFFS','0,1,2').split(',')):
        g.goto('file://'+os.environ.get('GAME','/tmp/superb_owl_test.html')+'');g.evaluate(LIB);print(g.evaluate(JS,[N,SK,d,Q]),flush=True)
    if E:print('errors',E[:3])
