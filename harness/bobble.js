// file: harness/bobble.js | author: Sam Cao | What becomes of tipped and bobbled passes, and whether catches and picks overall stay where they were.
// usage: node harness/bobble.js [throws] [built html, or - for the current src]. DIFF=0,1,2. PATCH='from=>to' as in plays.js
const fs=require('fs');global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
let code;if(process.argv[3]&&process.argv[3]!=='-'){const h=fs.readFileSync(process.argv[3],'utf8');code=h.slice(h.indexOf('<script>')+8,h.indexOf('// ===================== DRAWING + SOUND'));}
else code=['b_league','b_saves','b_hof','b_perf','b_draft','b_bye','c_match'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n').replace(/^<script>/m,'');
if(process.env.PATCH)process.env.PATCH.split(';;').forEach(p=>{const[a,b]=p.split('=>');if(!code.includes(a))throw Error('no '+a);code=code.replace(a,b);});
eval(code+`
;(()=>{const N=+process.argv[2]||4000,dt=1/60,still={jx:0,jy:0,dash:false},pct=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%';
function teams(){[12,3].forEach(i=>{const t=G.teams[i];t.ros=[];POS.forEach(p=>{for(let k=0;k<NEED[p];k++){const o=k<START[p]?ri(68,82):64;t.ros.push(mkP(p,o,26,o));}});t.co={};autoDepth(t);});newMatch(3,1);}
newLeague(12,'dynasty');G.opt.flags=0;G.opt.inj=0;G.week=8;const P_=PLAYS.filter(p=>!p.run&&p.pa!==2&&!p.hail&&!p.rpo),O={};
const add=(k,w)=>{const o=O[k]=O[k]||{n:0,c:0,i:0};o.n++;if(w==='c')o.c++;if(w==='i')o.i++;};
for(let i=0;i<N;i++){if(i%60===0)teams();G.opt.diff=+(process.env.DIFF||1);M.auto=false;M.pos=0;M.los=ri(20,55);M.down=1;M.ltg=M.los+10;M.pat=0;M.clk=100;M.hot={};M.seen=[];M.wx={t:'clear',x:0,y:0,w:0};G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));setup(pick(P_),cpuDef(),false);snap();
  const T=.9+R()*2,lob=R()<.4;while(L.st==='qb'&&L.t<T)step(dt,still);if(L.st!=='qb')continue;const rs=L.rec.filter(r=>r.rt!=='block'&&r.x>M.los-1);if(!rs.length)continue;const r=pick(rs),q=L.qb;let w,t=.6;for(let j=0;j<4;j++){w=predict(r,t);const d=Math.hypot(w.x-q.x,w.y-q.y);t=Math.max(.25,d/ballSpeed(q,lob,d));}
  const e=R()<.5?0:1.2,x=w.x+gs()*e,y=w.y+gs()*e;if(Math.hypot(x-q.x,y-q.y)>armMax(q))continue;let tip=0,jug=0,k=0,who='',cr=0;throwBall(x,y,lob);let T0=L.air;
  while(L.st==='air'&&k++<900){step(dt,still);if(L.air&&L.air!==T0){if(L.air.jg){if(!jug){who=L.air.jg.side;cr=[L.rec,L.ag.filter(z=>z.side==='D'&&!z.eng)].map(l=>l.filter(z=>z!==L.air.jg&&dist(z,L.air.jg)<2.6).length);}jug=Math.max(jug,L.air.n);}else tip=1;T0=L.air;}}
  const res=L.caught?'c':L.res&&L.res.t==='int'?'i':'x',broke=L.res&&L.res.t==='inc'&&L.res.broke;add('every throw',res);
  if(tip)add('batted or knocked up, stayed alive',res);if(jug)add('bobbled',res);if(jug){add(who==='O'?'  first by a receiver':'  first by a defender',res);const w_=who==='O'?'    receiver':'    defender';if(cr[0]+cr[1]===0)add(w_+', nobody close by',res);add(w_+', other receivers close by: '+Math.min(1,cr[0]),res);add(w_+', defenders close by: '+Math.min(3,cr[1]),res);}if(tip||jug||broke)add('a defender got a hand on it, or a bobble',res);}
for(const k of Object.keys(O).sort((a,b)=>a.trim()<b.trim()?-1:1)){const o=O[k];console.log(k.padEnd(42)+String(o.n).padStart(6)+' ('+pct(o.n,O['every throw'].n)+')  caught '+pct(o.c,o.n)+'  picked '+pct(o.i,o.n)+'  incomplete '+pct(o.n-o.c-o.i,o.n));}})();`);
