# v1.36.1 checks: what the screen says about yards is what the rules use. Adds up the gains shown on the banner, play by play, and compares them with the down and distance shown and the ruling.
import sys,re
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
F=sys.argv[1] if len(sys.argv)>1 else '/tmp/superb_owl_test.html';N=int(sys.argv[2]) if len(sys.argv)>2 else 1500
JS=r"""([N,flags])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};cardArt=()=>{};hud=()=>{};setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');FAST=true;
 const o={plays:0,one:0,ex:[],series:0,sum:0,frac:0,badDist:0,firsts:0};const shown=()=>+(dn().split('& ')[1]);let tot=0,s0=null;const fresh=()=>{tot=0;s0=shown();};
 for(let i=0;i<N;i++){UI.after=null;UI.wait=0;M.auto=true;M.pat=0;M.q=1;M.clk=90;M.ban=null;L=null;K=null;
  if(M.phase==='final'||!(M.los>0&&M.los<100)||M.los>80||i%40===0){M.phase='call';M.los=22+i%9;firstTen();fresh();}M.phase='call';
  const was=shown(),d0=M.down,p0=M.pos,l0=M.los,t0=M.ltg;setup(cpuOff(),cpuDef(),0);snap();let k=0;while(L.st!=='dead'&&k++<3000){if(L.st==='qb'&&!L.play.run)qbAI(1/60);step(1/60,null);}if(L.st!=='dead'){L=null;continue;}
  const t=L.res.t,m=/^([+-]?\d+) yards/.exec(M.ban[0]==='Sack'?M.ban[1].replace(/^.*, (?=[+-]?\d+ yards)/,''):M.ban[0]),fl=!!L.flag;if(L.rev)L.rev=null;advance();
  if(!M||t==='td'||t==='int'||t==='fum'||fl||p0!==M.pos&&M.phase!=='call'){if(M){M.pos=p0;M.los=30;M.phase='call';firstTen();fresh();}continue;}
  if(!m){if(t==='inc'&&M.pos===p0)continue;M.los=30;firstTen();fresh();continue;}
  o.plays++;const g=+m[1],turned=M.pos!==p0,first=!turned&&M.down===1;tot+=g;if(M.los%1)o.frac++;
  if(isFinite(was)){if((g>=was)!==first){o.one++;if(o.ex.length<4)o.ex.push(`needed ${was} on down ${d0}, banner +${g}, ${first?'first down':'no first down'} (exact ${(t0-l0).toFixed(2)} and gain ${turned?'?':(M.los-l0).toFixed(2)})`);}
   if(!first&&!turned&&isFinite(shown())&&shown()!==was-g)o.badDist++;if(first)o.firsts++;
   if(first||turned){if(isFinite(s0)){o.series++;if((tot>=s0)!==first){o.sum++;if(tot>=s0&&o.ex.length<8)o.ex.push(`series: needed ${s0}, banners add up to ${tot}, no first down`);}}fresh();}}
  if(turned){M.pos=p0;M.los=25+i%20;firstTen();fresh();}}
 return o;}"""
def one(fl):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file://'+F);r=g.evaluate(JS,[N,fl]);b.close();return r,E
bad=0
def ok(n,v,x=''):
    global bad
    print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
with ThreadPoolExecutor(2) as ex: R_=list(ex.map(one,[0,1]))
for (r,E),n in zip(R_,['no flags','flags on']):
    ok(n+': enough plays',r['plays']>N*.3,(r['plays'],r['firsts'],r['series']));ok(n+': gaining the yards shown is a first down, and gaining fewer is not',not r['one'],(r['one'],r['ex']));ok(n+': the gains shown over a whole series add up to the call',not r['sum'],r['sum']);ok(n+': the distance left is the old one minus the gain shown',not r['badDist'],r['badDist']);ok(n+': the ball is always on a whole yard',not r['frac'],r['frac']);ok(n+': no errors',not E,E[:2])
print('RESULT','PASS' if not bad else 'FAIL')
