# How much the special teams coach helps a fake, by level and Trick Plays (T), at 4th and 1 and 4th and 5, in both kicker setups. Settings take turns with the same teams. | author: Sam Cao
# usage: python3 harness/fake_coach.py [fakes per row]
import os,sys,textwrap,json
from concurrent.futures import ProcessPoolExecutor
def run(a):
    N,one=a
    from playwright.sync_api import sync_playwright
    s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kicks.py')).read();setup=s[s.index('    g.evaluate("""()=>{setup0'):s.index("    # one gesture")]
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');exec(textwrap.dedent(setup),{'g':g})
        return g.evaluate("""([N,one])=>{const o={};M.auto=false;G.opt.kp=one;posMode();
 for(let i=0;i<N;i++){if(i%5===0)[0,1].forEach(s=>{const t=teamOf(s);t.ros=[];POS.forEach(p=>{for(let k=0;k<NEED[p];k++){const o=k<START[p]?ri(68,82):64;t.ros.push(mkP(p,o,26,o));}});autoDepth(t);});for(const [lv,tr] of[[1,0],[5,0],[1,1],[5,1]])for(const D of[1,5])for(const [k,l] of[['fg',70],['punt',40]]){
  [0,1].forEach(s=>teamOf(s).ros.forEach(p=>{p.en=100;p.inj=0;}));me().co.ST=Object.assign(mkC('ST',1),{lv,tal:tr?[4]:[]});M.bn[0]=bonus(me());
  const q=o[D+' '+lv+(tr?'T':'')]=o[D+' '+lv+(tr?'T':'')]||[0,0,0,0,0,0];go(k,l);M.ltg=l+D;snapKick();for(let j=0;j<60&&K;j++)kickTick(1/60);if(!K||!canFake())continue;fakeKick();M.auto=true;let n=0,th=0;while(L&&L.st!=='dead'&&n++<1500){qbAI(1/60);step(1/60);if(L.st==='air')th=1;}M.auto=false;const r=L.res;if(!r)continue;const x=r.t==='inc'?l:r.x;q[0]++;if(r.t==='td'||!['int','fum'].includes(r.t)&&x>=l+D)q[1]++;if(th){q[2]++;if(!['inc','int'].includes(r.t))q[3]++;if(r.t==='int')q[4]++;}q[5]+=x-l;}}return o}""",[N,one])
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex:R=list(ex.map(run,[(int(sys.argv[1])//8,i%2) for i in range(8)]))
    for one in(0,1):
        for k in[d+x for d in('1 ','5 ') for x in('1','5','1T','5T')]:
            q=[sum(r[k][j] for i,r in enumerate(R) if i%2==one) for j in range(6)];print('one kicker' if one else 'punter    ',k.ljust(3),f'n {q[0]} first downs {100*q[1]/q[0]:.0f}% caught {100*q[3]/q[2]:.0f}% int {100*q[4]/q[2]:.1f}% yds {q[5]/q[0]:.1f}')
