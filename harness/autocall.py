# Just play: the coach calls the plays and the user plays them, for offense and defense separately. Fourth downs, two point tries and late kickoffs still ask.
import os
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
NEW="""([o,d])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:90,kick:0,off:o,dfn:d});newLeague(12,'dynasty');G.tips=99;kick0(3,0,()=>{});A.recv('1');}"""
GAMES="""([N,o,d])=>{requestAnimationFrame=()=>0;const R_={off:0,offBad:0,def:0,snaps:[0,0],noMe:0,coach:0,done:0,wait:0};const oP=offPanel,dP=defPanel;
 offPanel=()=>{R_.off++;if(M.down<4&&!M.pat)R_.offBad++;oP();};defPanel=()=>{R_.def++;dP();};
 for(let g=0;g<N;g++){setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:90,kick:0,off:o,dfn:d});newLeague(12,'dynasty');G.tips=99;kick0(3,g%2,()=>{});A.recv(String(g%2));let n=0;
  while(M&&M.phase!=='final'&&n++<60000){if(UI.after){tick(1/10);continue;}if(M.phase==='kchoice'){A.deep();continue;}if(M.phase==='pat'&&M.pos===0){g%2?A.xp():A.two();continue;}
   if(M.phase==='pre'){R_.snaps[M.pos]++;if(!L.me)R_.noMe++;if(UI.coach)R_.coach++;if(M.pos===1){let k=0;while(M.phase==='pre'&&k++<100)tick(1/10);if(k>60)R_.wait++;}else doSnap();if(L&&M.phase==='live')humanPlay(.5,newS(),{});continue;}
   if(M.phase==='call'&&!$('call').classList.contains('hide')){if(M.pos===0){if(M.down>=4&&!M.pat){const f=fourth(0);if(f!=='go'){A[f==='fg'?'fg':'punt']();continue;}}lineUp(cpuOff(),cpuDef());}else lineUp(UI.cpu,cpuDef());continue;}
   tick(1/10);}
  if(M&&M.phase==='final')R_.done++;unmodal();UI.after=null;L=null;}
 offPanel=oP;defPanel=dP;return R_;}"""
def games(c):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB);r=g.evaluate(GAMES,[2,*c]);b.close();return r,E
COMBOS=[('auto','auto'),('auto','play'),('play','auto'),('play','play')]
if __name__=='__main__':
  with Pool(3) as pool:played=pool.map(games,COMBOS,chunksize=1)
  with sync_playwright() as p:
      b=p.chromium.launch();bad=0;E=[]
      def ok(n,v,x=''):
          global bad
          print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
      def page(**k):
          g=b.new_context(viewport={'width':844,'height':390},**k).new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB);return g
      for (o,d),(r,e) in zip(COMBOS,played):
          E+=e;n=f'offense {o}, defense {d}: '
          ok(n+'games finish and you play every snap',r['done']==2 and min(r['snaps'])>15 and not r['noMe'] and not r['coach'],r)
          ok(n+'offense menu '+('only on last downs and two point tries' if o=='auto' else 'on every down'),(r['offBad']==0 and r['off']>0) if o=='auto' else r['offBad']>20)
          ok(n+'defense menu '+('never' if d=='auto' else 'always'),(r['def']==0) if d=='auto' else r['def']>20)
          ok(n+'defense starts by itself',not r['wait'])
      g=page(has_touch=True,is_mobile=True);g.evaluate(NEW,['auto','auto']);g.evaluate("requestAnimationFrame=()=>0")
      RST="unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;M.phase='call';M.pat=0;M.note=M.ban=null;M.banShow=0;M.q=1;M.ot=0;M.clk=80;M.down=1;M.los=25;M.ltg=35;M.to=[3,3];M.sc=[0,0];"
      r=g.evaluate("()=>{const s={};for(let i=0;i<60;i++){"+RST+"M.pos=0;route();s[UI.op.n]=1;}return Object.keys(s).length}");ok('first down at the same spot gets varied calls',r>=6,r)
      r=g.evaluate("()=>{"+RST+"G.opt.rules='arcade';M.pos=0;M.run=1;route();const a=M.clk,t=$('pre').innerText;const h=$('hint').textContent;A.pto();return[a,M.clk,M.to[0],t,$('pre').innerText,h,UI.op.n]}");ok('timeout before the snap gives the clock back',r[0]<80 and abs(r[1]-80)<1e-6 and r[2]==2 and 'Timeout' in r[3] and 'Timeout' not in r[4],r);ok('play name shows',r[6] in r[5])
      r=g.evaluate("()=>{"+RST+"G.opt.rules='arcade';M.pos=1;M.run=1;route();const a=M.clk;A.pto();return[a,M.clk,M.to[0],M.phase,$('hint').textContent,UI.dp.n]}");g.evaluate("G.opt.rules='pro';0");ok('and on defense',r[0]<80 and abs(r[1]-80)<1e-6 and r[2]==2 and r[3]=='pre' and r[5] in r[4],r)
      r=g.evaluate("()=>{"+RST+"M.pos=0;M.q=4;M.clk=1.5;M.run=1;M.sc=[0,3];route();const a=[M.phase,M.q,M.to[0],M.clk];"+RST+"M.pos=0;M.q=4;M.clk=1.5;M.run=1;M.sc=[7,3];route();return[a,M.phase,M.to[0]]}");ok('coach saves the half with a timeout when behind, not when ahead',r[0]==['pre',4,2,1.5] and r[2]==3,r)
      r=g.evaluate("()=>{"+RST+"M.pos=0;route();A.audible();const v=!$('call').classList.contains('hide'),rec=$('call').querySelector('.rec b').textContent===UI.op.n;const i=PLAYS.findIndex(x=>x.n==='Four Verts');A.playc(i);return[v,rec,M.phase,UI.op.n,$('hint').textContent]}");ok('audible still opens the menu',r[0] and r[1] and r[2]=='pre' and r[3]=='Four Verts' and 'Coach' not in r[4],r)
      r=g.evaluate("()=>{"+RST+"M.pos=1;route();A.audible();const v=!$('call').classList.contains('hide');A.dplayc(0);return[v,M.phase,UI.dp===DPLAYS[0]]}");ok('audible on defense too',r==[True,'pre',True],r)
      r=g.evaluate("()=>{"+RST+"M.pos=0;route();M.phase='call';UI.tempo='milk';M.down=4;M.los=60;M.ltg=66;route();return[!$('call').classList.contains('hide'),$('call').innerText.includes('Punt'),UI.tempo]}");ok('fourth down asks, with the kick menu up',r==[True,True,'normal'],r)
      r=g.evaluate("()=>{"+RST+"M.pos=0;route();pauseUI();const t=[...document.querySelectorAll('#modal button')].filter(b=>b.textContent==='Just play').length;[...document.querySelectorAll('#modal button')].find(b=>b.dataset.v==='off:play').click();A.resume();M.phase='call';L=null;route();return[t,G.opt.off,G.opt.dfn,!$('call').classList.contains('hide'),UI.flip]}");ok('switch it off from pause, one side at a time',r==[2,'play','auto',True,False],r)
      g.context.close()
      for hand in 'RL':
          g=page(has_touch=True,is_mobile=True);g.evaluate(NEW,['auto','auto']);g.evaluate("h=>{G.opt.hand=h;}",hand)
          for pos in (0,1):
              g.evaluate("pos=>{"+RST+"M.pos=pos;M.run=1;route();UI.auto=0;}",pos);g.wait_for_timeout(500);r=g.evaluate("[...document.querySelectorAll('#pre button')].map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=844&&r.top>=0&&r.bottom<=390&&r.height>=40})");ok(f'buttons fit, {hand} thumb, '+('defense' if pos else 'offense'),len(r)==4 and all(r),r);g.screenshot(path=f'/tmp/ac_{hand}{pos}.png')
          g.evaluate("pauseUI()");g.wait_for_timeout(100);g.screenshot(path='/tmp/ac_opt.png');g.context.close()
      print(E or '','RESULT','FAIL' if bad or E else 'PASS')
