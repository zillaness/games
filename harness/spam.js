// file: harness/spam.js | author: Sam Cao | What calling the same play over and over is worth, against mixing it up. Plays whole drives from your own 25 with real downs, 10 to a game.
// usage: node harness/spam.js [games] [path to a built html, or - for the current src] [plans, comma separated; default all]   DIFF=0,1,2 picks the difficulty (default 1), BY=1 splits it by defense and by how well they know the play
// PATCH='from=>to;;from=>to' replaces text in the code first, to try a number without editing it.
const fs=require('fs');global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
let code;if(process.argv[3]&&process.argv[3]!=='-'){const h=fs.readFileSync(process.argv[3],'utf8');code=h.slice(h.indexOf('<script>')+8,h.indexOf('// ===================== DRAWING + SOUND'));}
else code=['b_league','b_saves','b_hof','b_perf','b_draft','b_bye','c_match'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n').replace(/^<script>/m,'');
if(process.env.PATCH)process.env.PATCH.split(';;').forEach(p=>{const[a,b]=p.split('=>');if(!code.includes(a))throw Error('no '+a);code=code.replace(a,b);});
new Function('require','process',code+`
const N=+process.argv[2]||40,dt=1/60,DIFF=+(process.env.DIFF||1),play=n=>PLAYS.find(p=>p.n===n),pct=(a,b)=>(100*a/Math.max(1,b)).toFixed(0)+'%';
newLeague(12,'dynasty');G.opt.flags=0;G.opt.inj=0;G.opt.diff=DIFF;G.week=8;
const teams=()=>{[12,3].forEach(i=>{const t=G.teams[i];t.ros=[];POS.forEach(p=>{for(let k=0;k<NEED[p];k++){const o=k<START[p]?ri(68,82):64;t.ros.push(mkP(p,o,26,o));}});t.co={};autoDepth(t);});};teams();
const DEEP=['Four Verts','Spread Verts','Post Wheel','Sluggo','Yankee'],SHORT=['Slants','Stick','Quick Outs','Curls'];
// a mixed game plan, but on a given share of snaps it is the favorite play
const fav=(n,k)=>()=>R()<k?play(n):suggPlay();
const PLANS={'mixed game plan':()=>suggPlay(),'Four Verts every down':()=>play('Four Verts'),'deep plays in turn':i=>play(DEEP[i%5]),'Four Verts 1 in 4':fav('Four Verts',.25),'Four Verts 1 in 2':fav('Four Verts',.5),'Slants every down':()=>play('Slants'),'Power every down':()=>play('Power'),'Mesh every down':()=>play('Mesh')};
// how the passer plays. reads: looks at the chance on the aiming label and the pick risk, like a careful player. chucks: waits two seconds and throws it up to the deep man with the most room
function pass(how,S){const q=L.qb,t=L.t;if(L.rp||t<1.3)return;if(how==='chucks'){if(t<2)return;const D_=L.ag.filter(a=>a.side==='D');let b=null,bs=-9;L.rec.forEach(r=>{if(r.rt==='block'||r.x<M.los+1)return;const s=Math.min(...D_.map(z=>dist(z,r)))+(r.x-M.los)*.12+gs()*.5;if(s>bs){bs=s;b=r;}});if(b)aim(b,b.x-M.los>11);return;}
 if((S.nx||0)>t)return;S.nx=t+.2;let b=null,bs=-9;const near_=Math.min(...L.ag.filter(a=>a.side==='D'&&!a.eng&&!a.stun).map(d=>dist(d,q)),9);
 L.rec.forEach(r=>{if(r.rt==='block')return;[false,true].forEach(lob=>{const w=spot(r,lob);if(!w)return;const o=readThrow(w.x,w.y,lob);if(!o.r)return;const v=verdict(o,lob);if(v.k==='none')return;const y=Math.min(w.x,100)-M.los,s=o.c*(y+4)-(v.k==='risk'?9:0)-(v.k==='jump'?2:0);if(s>bs){bs=s;b=[w,lob];}});});
 const need=9-(t-1.3)*3.2-(near_<2.5?4:0);if(b&&bs>need)throwBall(b[0].x+gs()*.7,b[0].y+gs()*.7,b[1]);}
function spot(r,lob){const q=L.qb;let w,t=.6;for(let j=0;j<4;j++){w=predict(r,t);const d=Math.hypot(w.x-q.x,w.y-q.y);t=Math.max(.25,d/ballSpeed(q,lob,d));}return Math.hypot(w.x-q.x,w.y-q.y)>armMax(q)||w.x>109?null:w;}
function aim(r,lob){const w=spot(r,lob)||spot(r,false);if(w)throwBall(w.x+gs()*.7,w.y+gs()*.7,lob);}
function run(how,plan){const T={dr:0,pts:0,n:0,y:0,att:0,cmp:0,int:0,sk:0,td:0,big:0,to:0,by:{}};let i=0;
 for(let g=0;g<N;g++){teams();newMatch(3,1);M.auto=false;
  for(let d=0;d<10;d++){T.dr++;M.q=2;M.clk=9999;M.pos=0;M.los=25;firstTen();let k=0;while(1){M.clk=9999;M.wx={t:'clear',x:0,y:0,w:0};M.hot={};G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));if(M.down>4)break;if(M.down===4){if(M.los>=65)T.pts+=3*.85;break;}
   const p=plan(i++);setup(p,cpuDef(),R()<.5);snap();const S={};let c=0;while(L.st!=='dead'&&c++<1500){if(L.st==='qb'&&!L.play.run)pass(how,S);step(dt,{jx:0,jy:0,dash:L.st==='run'&&L.me===L.car});}
   if(!L.res)break;const r=L.res,gn=r.t==='inc'||r.t==='int'?0:Math.min(100,r.x)-M.los;T.n++;T.y+=gn;if(L.air){T.att++;if(L.caught)T.cmp++;if(r.t==='int')T.int++;}if(r.t==='sack')T.sk++;if(gn>=20)T.big++;if(process.env.BY)for(const k of [L.dp.n,'known '+(L.know==null?0:L.know).toFixed(1)]){const z=T.by[k]=T.by[k]||[0,0,0];z[0]++;z[1]+=gn;if(gn>=20)z[2]++;}
   M.seen=M.seen||[];if(typeof sawPlay==='function')sawPlay(L.play);else{M.seen.push(L.play.n);if(M.seen.length>5)M.seen.shift();}
   if(r.t==='td'){T.td++;T.pts+=7;break;}if(r.t==='int'||r.t==='fum'){T.to++;break;}M.los=r.t==='inc'?M.los:cl(r.x,1,99);if(M.los>=M.ltg-.05)firstTen();else M.down++;if(++k>40)break;}}}
 return T;}
// PROBE=play: that one play from your own 25, known cold, against each defense: who catches it and how far it goes
if(process.env.PROBE){const P_=play(process.env.PROBE),K_=+(process.env.KNOW||1);DPLAYS.filter(d=>process.env.ALLD||['Cover 4','Tampa 2','Cover 2 Drop','Cover 3','Man Free','Man Press','Zero Blitz','Robber'].includes(d.n)).forEach(d=>{for(const how of (process.env.HOW||'reads,chucks').split(',')){const o={};let n=0,y=0,c=0,at=0,it=0,bat=0,sk=0,big=0,air=0,ct=0;for(let i=0;i<N;i++){if(i%20===0){teams();newMatch(3,1);}M.auto=false;M.pos=0;M.los=30;firstTen();M.clk=999;M.wx={t:'clear',x:0,y:0,w:0};setup(P_,d,process.env.FLIP?process.env.FLIP==='1':R()<.5);L.know=K_;snap();const S={};let k=0;while(L.st!=='dead'&&k++<1500){if(L.st==='qb'&&!L.play.run)pass(how,S);step(dt,{jx:0,jy:0,dash:L.st==='run'&&L.me===L.car});}const r=L.res,g=['inc','int'].includes(r.t)?0:r.x-30;n++;y+=g;if(g>=20)big++;if(L.caught){c++;if(L.cont)ct++;air+=L.cx-30;const z=o[L.caught.role]=o[L.caught.role]||[0,0];z[0]++;z[1]+=g;}if(L.air)at++;if(r.t==='int')it++;if(r.broke)bat++;if(r.t==='sack')sk++;}
 console.log((how+' v '+d.n).padEnd(24)+(y/n).toFixed(1)+' yd, caught '+pct(c,at)+' at '+(air/Math.max(1,c)).toFixed(0)+' yd, picked '+pct(it,at)+', broken up '+pct(bat,at)+', sack '+pct(sk,n)+', 20+ '+pct(big,n)+' | '+Object.entries(o).map(([k,z])=>k+' '+pct(z[0],n)+' for '+(z[1]/z[0]).toFixed(0)).join(', '));}});process.exit();}
const want=(process.argv[4]||'').split(',').filter(Boolean);console.log(['Rookie','Veteran','All-star'][DIFF]+', '+N+' games of 10 drives');
for(const how of (process.env.HOW||'reads,chucks').split(','))for(const k in PLANS){if(want.length&&!want.some(w=>k.includes(w)))continue;const T=run(how,PLANS[k]);console.log((how+', '+k).padEnd(32)+'points a drive '+(T.pts/T.dr).toFixed(2)+'  yards a play '+(T.y/T.n).toFixed(1)+'  caught '+pct(T.cmp,T.att)+'  picked '+(100*T.int/Math.max(1,T.att)).toFixed(1)+'%  sacked '+pct(T.sk,T.n)+'  20+ yards '+pct(T.big,T.n)+'  drives: touchdown '+pct(T.td,T.dr)+', turnover '+pct(T.to,T.dr));if(process.env.BY)Object.entries(T.by).sort().forEach(([k,z])=>console.log('    '+k.padEnd(16)+pct(z[0],T.n).padStart(4)+' of snaps, '+(z[1]/z[0]).toFixed(1)+' yd, 20+ '+pct(z[2],z[0])));}
`)(require,process);
