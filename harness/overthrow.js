// file: harness/overthrow.js | author: Sam Cao | Throws a little past receivers: do they go for it, jump, catch it? Also how much each man the computer moves sprints.
// usage: node harness/overthrow.js [throws] [built html, or - for the current src] [part: over, sprint, mix; label; default all]. DIFF=0,1,2. PATCH='from=>to' as in plays.js
const fs=require('fs');global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
let code;if(process.argv[3]&&process.argv[3]!=='-'){const h=fs.readFileSync(process.argv[3],'utf8');code=h.slice(h.indexOf('<script>')+8,h.indexOf('// ===================== DRAWING + SOUND'));}
else code=['b_league','b_saves','b_hof','b_perf','b_draft','b_bye','c_match'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n').replace(/^<script>/m,'');
if(process.env.PATCH)process.env.PATCH.split(';;').forEach(p=>{const[a,b]=p.split('=>');if(!code.includes(a))throw Error('no '+a);code=code.replace(a,b);});
eval(code+`
;(()=>{
const part=process.argv[4],on=k=>!part||part===k,N=+process.argv[2]||300,dt=1/60,DF_=+(process.env.DIFF||1),pct=(a,b)=>(100*a/Math.max(1,b)).toFixed(1).padStart(5)+'%',still={jx:0,jy:0,dash:false};
function teams(){[12,3].forEach(i=>{const t=G.teams[i];t.ros=[];POS.forEach(p=>{for(let k=0;k<NEED[p];k++){const o=k<START[p]?ri(68,82):64;t.ros.push(mkP(p,o,26,o));}});t.co={};autoDepth(t);});newMatch(3,1);}
newLeague(12,'dynasty');G.opt.flags=0;G.opt.inj=0;G.week=8;teams();
function start(p,d,los){G.opt.diff=DF_;M.auto=false;M.pos=0;M.los=los;M.down=1;M.ltg=los+10;M.pat=0;M.clk=100;M.hot={};M.wx={t:'clear',x:0,y:0,w:0};G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));setup(p,d||cpuDef(),false);snap();}
const P_=PLAYS.filter(p=>!p.run&&p.pa!==2&&!p.hail&&!p.rpo);
// a throw led perfectly, then moved ex yards further on, along the way the receiver is running. hands: set his hands
function past(ex,lob,hands,far){const o={n:0,c:0,i:0,try_:0,idle:0,jump:0,dive:0,y:0};
  for(let i=0;i<N;i++){if(i%60===0)teams();start(pick(P_),null,ri(20,50));const T=1.2+R()*1.5;while(L.st==='qb'&&L.t<T)step(dt,still);if(L.st!=='qb')continue;
    const rs=L.rec.filter(r=>r.rt!=='block'&&r.x>M.los+(far||4)&&Math.hypot(r.vx,r.vy)>4);if(!rs.length)continue;const r=pick(rs),q=L.qb;if(hands)r.p=Object.assign({},r.p,{skl:hands,pow:hands});let w,t=.6;for(let j=0;j<5;j++){w=predict(r,t);const d=Math.hypot(w.x-q.x,w.y-q.y);t=Math.max(.25,d/ballSpeed(q,lob,d));}
    const d0=Math.hypot(w.x-q.x,w.y-q.y)||1,v=Math.hypot(r.vx,r.vy),ux=(r.vx/v+(w.x-q.x)/d0)/2,uy=(r.vy/v+(w.y-q.y)/d0)/2,m=Math.hypot(ux,uy)||1,x=w.x+ux/m*ex,y=w.y+uy/m*ex;
    if(x>107||y<1||y>FW-1||Math.hypot(x-q.x,y-q.y)>armMax(q)-3)continue;throwBall(x,y,lob);L.air.tx=x;L.air.ty=y;L.tgt=r;let tr=0,jp=0,dv=0,hj=0;
    while(L.st==='air'){if(r.lay){dv=1;}if(r.leap>0){jp=1;if(r.lz>HIGH.reach)hj=1;}step(dt,still);}
    o.n++;if(dv||jp)tr=1;o.jump+=jp;o.hj=(o.hj||0)+hj;o.dive+=dv;if(L.caught){o.c++;tr=1;}if(L.res&&L.res.t==='int')o.i++;if(!L.caught&&!(L.res&&(L.res.t==='int'||L.res.broke))&&!tr)o.idle++;}
  return 'caught '+pct(o.c,o.n)+'  picked '+pct(o.i,o.n)+'  reached up for it '+pct(o.jump,o.n)+', off the ground '+pct(o.hj,o.n)+'  dived '+pct(o.dive,o.n)+'  fell with no jump or dive '+pct(o.idle,o.n);}
if(on('over')){console.log('--- balls thrown past a running receiver');for(const lob of [false,true])for(const ex of [0,1,2,3,4,6])console.log(((lob?'lob':'bullet')+' +'+ex).padEnd(12)+past(ex,lob));
 for(const h of [60,75,92])console.log(('hands '+h+', +3').padEnd(14)+past(3,false,h)+'\\n'+" ".repeat(14)+past(3,true,h));}
// the aiming label against what happens: aimed up to 7 yards past, or up to 3 off to any side. short: nobody within reach when the ball comes down
if(on('label')){const o={},RAW=[];for(let i=0;i<N*10;i++){if(i%60===0)teams();start(pick(P_),null,ri(20,50));const T=.6+R()*2;while(L.st==='qb'&&L.t<T)step(dt,still);if(L.st!=='qb')continue;
  const rs=L.rec.filter(r=>r.rt!=='block'&&r.x>M.los);if(!rs.length)continue;const r=pick(rs),q=L.qb,lob=R()<.4;let w,t=.6;for(let j=0;j<5;j++){w=predict(r,t);const d=Math.hypot(w.x-q.x,w.y-q.y);t=Math.max(.25,d/ballSpeed(q,lob,d));}
  const v=Math.hypot(r.vx,r.vy)||1,e=R()*7,x=w.x+r.vx/v*e*(v>3)+gs()*1.2,y=w.y+r.vy/v*e*(v>3)+gs()*1.2;if(x>108||y<1||y>FW-1||Math.hypot(x-q.x,y-q.y)>armMax(q)-2)continue;
  const z=readThrow(x,y,lob),k=verdict(z,lob),sp=Math.hypot(r.vx,r.vy);throwBall(x,y,lob);const tg=L.tgt;let m=9,bat=0;while(L.st==='air'){const g=L.air;L.rec.forEach(a=>{if(L.ball.z<3)m=Math.min(m,a.leap>0?0:g.T-g.t<.03?Math.hypot(a.x-g.tx,a.y-g.ty):9);});if(g.T-g.t>.03)bat=1;else bat=0;step(dt,still);}bat=bat&&L.res&&L.res.broke&&m>1.6;
  if(z.r&&!z.out)RAW.push([z.p,z.T,L.caught?1:0]);for(const c of ['all',k.k,z.far?'far':'not far',k.k+(z.T<.8?' under .8 s':z.T<1.3?' .8 to 1.3 s':' over 1.3 s')]){const a=o[c]=o[c]||{n:0,c:0,i:0,sh:0,ot:0,s:0,sg:0};a.n++;a.s+=(k.n||0)/100;if(L.caught)a.c++;else if(L.res.t==='int')a.i++;else if(bat)a.b=(a.b||0)+1;else if(m>1.6)a.sh++;if(tg!==z.r)a.ot++;}}
 console.log('--- the label against what happened, difficulty '+DF_);{const A=[[0,0,0],[0,0,0],[0,0,0]],B=[0,0,0];RAW.forEach(([p,T,c])=>{const v=[1,p,-(T-1)];v.forEach((x,i)=>{B[i]+=x*c;v.forEach((y,j)=>A[i][j]+=x*y);});});const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(A);console.log('best fit for PCT: '+['a','b','t'].map((n,i)=>n+' '+(det(A.map((w,a)=>w.map((z,b)=>b===i?B[a]:z)))/D).toFixed(3)).join(', ')+' ('+RAW.length+' throws). by forecast: '+[0,.15,.3,.45,.6,.75,.9].map(x=>{const l=RAW.filter(z=>z[0]>=x&&z[0]<x+.15);return x+'+ '+pct(l.reduce((a,z)=>a+z[2],0),l.length).trim()+' ('+l.length+')';}).join(', '));}
 Object.keys(o).sort().forEach(k=>{const a=o[k];console.log(k.padEnd(24)+String(a.n).padStart(5)+' throws, said '+pct(a.s,a.n)+', caught '+pct(a.c,a.n)+', picked '+pct(a.i,a.n)+', batted on the way '+pct(a.b||0,a.n)+', nobody got there '+pct(a.sh,a.n)+', went to another man '+pct(a.ot,a.n));});}
// whole plays the computer calls and runs, both sides
if(on('mix')||on('sprint')){const G_={},R_={n:0,att:0,cmp:0,int:0,y:0,deep:0,dc:0,di:0,x20:0,x40:0,td:0,run:0,ry:0,r20:0};
 for(let i=0;i<N*12;i++){if(i%60===0)teams();const four=process.env.FOUR,p=four?PLAYS.find(p=>p.n==='Four Verts'):cpuOff();start(p,null,ri(20,50));M.auto=true;let k=0,th=null;
  while(L.st!=='dead'&&k++<1500){if(L.st==='qb'&&!L.play.run)qbAI(dt);step(dt,still);if(L.air&&!th)th=L.air.d;if(L.st==='run'&&L.car&&L.car.x>M.los)L.ag.forEach(a=>{if(a.eng||a.stun||a.dive>0)return;const g=a===L.car?'ball carrier':a.side==='O'?'blocker downfield':'defender chasing',v=Math.hypot(a.vx,a.vy)/topV(a),o=G_[g]=G_[g]||{n:0,s:0,v:0};o.n++;o.v+=v;if(v>1.06)o.s++;});
   if(L.st==='air'&&L.tgt&&!L.tgt.stun){const o=G_['receiver, ball in the air']=G_['receiver, ball in the air']||{n:0,s:0,v:0},v=Math.hypot(L.tgt.vx,L.tgt.vy)/topV(L.tgt);o.n++;o.v+=v;if(v>1.06)o.s++;}}
  if(!L.res)continue;const r=L.res,y=Math.min(100,r.x)-M.los;if(th!=null){R_.att++;if(L.caught){R_.cmp++;R_.y+=y;if(y>=20)R_.x20++;if(y>=40)R_.x40++;}if(r.t==='int')R_.int++;if(th>=20){R_.deep++;if(L.caught)R_.dc++;if(r.t==='int')R_.di++;}}else if(L.play.run){R_.run++;R_.ry+=y;if(y>=20)R_.r20++;}if(r.t==='td')R_.td++;R_.n++;}
 console.log('--- computer calls and plays both sides, difficulty '+DF_);console.log('complete '+pct(R_.cmp,R_.att)+'  picked '+pct(R_.int,R_.att)+'  yards an attempt '+(R_.y/R_.att).toFixed(2)+'  20+ '+pct(R_.x20,R_.att)+'  40+ '+pct(R_.x40,R_.att)+' | thrown 20+: complete '+pct(R_.dc,R_.deep)+' picked '+pct(R_.di,R_.deep)+' ('+R_.deep+') | runs '+(R_.ry/Math.max(1,R_.run)).toFixed(2)+' yd, 20+ '+pct(R_.r20,R_.run)+' | touchdowns a play '+pct(R_.td,R_.n));
 for(const g in G_)console.log(g.padEnd(28)+'sprinting '+pct(G_[g].s,G_[g].n)+' of the time, average speed '+(G_[g].v/G_[g].n).toFixed(2)+' of his top speed without sprint');}
})();`);
