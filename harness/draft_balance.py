# What auto draft costs: the same draft played by auto draft, and by a careful player who spends the scouting reports on the best looking names and picks by what they show. usage: python3 harness/draft_balance.py [leagues]
import sys,json
from playwright.sync_api import sync_playwright
J=r"""(N)=>{const S={auto:[],care:[],noscout:[]};const T=G=>0;let reps=[];
 const careful=(only)=>{ // same talent times need as auto draft, but from what is on screen after scouting
  const D={};draftNeeds().forEach(d=>D[d.k]=d);const w=p=>{const d=D[p.pos];return d.open?DRN.open:d.short?DRN.short:d.weak?DRN.poor:d.n>NEED[p.pos]?DRN.spare:DRN.full;},v=p=>(pval(p,1)+20)*w(p);
  let b;for(;;){b=G.cls.slice().sort((x,y)=>v(y)-v(x))[0];if(b.sc||!G.scout||only)break;const left=Math.max(1,myLeft());if(G.scout<=G._keep*(left-1))break;G.scout--;b.sc=1;}b.sc=1;draftP(b);return b;};
 for(let i=0;i<N;i++){newLeague(i%32,'dynasty');G.opt.snd=0;while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,17]:null,true);}G.cexp=[];toFA();toDraft();reps.push(G.scout);const s=JSON.stringify(G);
  for(const m of['auto','care','noscout']){G=JSON.parse(s);if(m==='noscout')G.scout=0;G._keep=Math.floor(G.scout/Math.max(1,myLeft()));let k;while(k=curPick()){if(k.own!==G.me){aiDraft();continue;}const n=G.dp+1,q=curPick().r,p=m==='auto'?autoPick():careful();S[m].push({r:q,o:p.ovr,t:p.pot,v:pval({...p,sc:1},1)});}}}
 return{S,reps};}"""
n=int(sys.argv[1]) if len(sys.argv)>1 else 60
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(J,n)
print('reports on hand',sum(r['reps'])/n)
for m,l in r['S'].items():
    for R in (0,1,2,3,4):
        x=[a for a in l if not R or a['r']==R];c=len(x)
        print(m,'all' if not R else 'round %d'%R,'n',c,'rating %.1f potential %.1f value %.0f | good (potential 85+) %d%% bust (potential under 70) %d%%'%(sum(a['o'] for a in x)/c,sum(a['t'] for a in x)/c,sum(a['v'] for a in x)/c,100*sum(a['t']>=85 for a in x)/c,100*sum(a['t']<70 for a in x)/c))
