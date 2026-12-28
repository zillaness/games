// Long simulation. usage: node harness/seasons.js [seasons] [team] [style: idle|active]
const fs=require('fs');const [,,N=20,T=12,ST='active']=process.argv;
global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
const src=['b_league','b_hof','c_match'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n')+`
const SUB={};
const simStart=(${fs.readFileSync(__dirname+'/../src/f_play.js','utf8').match(/function simGame\(\)\{[\s\S]*?\n(?=function simReport)/)[0].trim().replace(/;?$/,'')});
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
newLeague(${+T},'dynasty');const bad=[],ACC={n:0,d:0,r:0,i:0,w:0};
function check(w){const seen=new Set();G.teams.forEach(t=>t.ros.forEach(p=>{if(seen.has(p.id))bad.push(w+' dup '+p.id);seen.add(p.id);if([p.ovr,p.pot,p.sal,p.cha,p.xp].some(v=>!isFinite(v)))bad.push(w+' nan '+p.n);}));G.fa.forEach(p=>{if(seen.has(p.id))bad.push(w+' dupFA '+p.id);seen.add(p.id);});G.teams.forEach(t=>{POS.forEach(k=>{if(t.dep[k].some(i=>!byId(t,i)))bad.push(w+' ghost '+k);});if(t.i!==G.me&&t.ros.length<38)bad.push(w+' short '+t.i+' '+t.ros.length);});}
console.log('year  me    cash  pay  hype ros | ovr min med max | age | stars>=85 | QBmed WR OL DL | AIpay med | FA | saveKB');
for(let y=0;y<${+N};y++){for(let w=0;w<WEEKS;w++){const c=G.teams.flatMap(t=>[t.i]);const s=G.sched[w].flat();if(new Set(s).size!==32)bad.push('sched wk'+w);}
 let g=0;while(G.phase==='season'||G.phase==='playoffs'){if(G.drama)settle(ri(0,1));if('${ST}'==='active'){const l=me().ros.filter(p=>p.ovr<p.pot).sort((a,b)=>trainGain(b)*(b.pot-b.ovr)-trainGain(a)*(a.pot-a.ovr));while(G.train>0&&l.length){G.train--;gainXP(l[0],trainGain(l[0]),'skl');}bornCheck();const f=FAC.map(f=>f[0]).filter(k=>G.fac[k]<5).sort((a,b)=>G.fac[a]-G.fac[b])[0];if(f&&G.cash>facCost(f)+8){G.cash-=facCost(f);G.fac[f]++;}}if(G.phase==='season'){const mg=myGame(),o=G.teams[mg[0]===G.me?mg[1]:mg[0]],a=strength(me()),b=strength(o);ACC.n++;ACC.d+=(a.o+a.d-b.o-b.d)/2;ACC.r+=ovrT(me());ACC.i+=me().ros.filter(p=>p.inj).length;const w0=me().w;simStart();ACC.w+=me().w-w0;}else simStart();if(G.phase!=='resign')check(G.year+'w'+G.week);if(g++>40)throw Error('loop');}
 const o=G.teams.map(ovrT).sort((a,b)=>a-b),all=G.teams.flatMap(t=>t.ros),m=me();const pm=k=>med(G.teams.map(t=>Math.max(...t.ros.filter(p=>p.pos===k).map(p=>p.ovr))));
 console.log(G.year,(m.w+'-'+m.l+(G.champ===G.me?'*':'')).padEnd(6),String(G.cash).padStart(6),capUsed(m).toFixed(0).padStart(4),String(Math.round(G.hype)).padStart(4),m.ros.length,'|',ovrT(m),o[0],o[16],o[31],'|',(all.reduce((s,p)=>s+p.age,0)/all.length).toFixed(1),'|',all.filter(p=>p.ovr>=85).length,'|',pm('QB'),pm('WR'),pm('OL'),pm('DL'),'|',med(G.teams.filter(t=>t!==m).map(capUsed)).toFixed(0),'|',G.fa.length,'|',(JSON.stringify(G).length/1024).toFixed(0));
 if('${ST}'==='active')G.exp.map(id=>byId(m,id)).sort((a,b)=>b.ovr-a.ovr).forEach(p=>{if(p.ovr>=70&&p.age<32&&capUsed(m)-p.sal+ask(p)<capOf(m)+5)resign(p);});toFA();
 if('${ST}'==='active')POS.forEach(k=>{for(let i=0;i<4;i++){const h=m.ros.filter(p=>p.pos===k);if(h.length>=NEED[k])break;const c=G.fa.filter(p=>p.pos===k&&capUsed(m)+askMe(p)<capOf(m)).sort((a,b)=>b.ovr-a.ovr)[0];if(!c||sign(c))break;}});
 toDraft();while(curPick()){if(curPick().own===G.me)draftP(G.cls.slice().sort((a,b)=>pval(b,1)*needMul(m,b.pos,b.ovr+6)-pval(a,1)*needMul(m,a.pos,a.ovr+6))[0]);else aiDraft();}newSeason();autoDepth(m);while(m.ros.length>MAXR)release(m.ros.slice().sort((a,b)=>pval(a)-pval(b))[0]);check('new'+G.year);}
const ch={};G.hist.forEach(h=>ch[h.c]=(ch[h.c]||0)+1);console.log('in season: my rating',(ACC.r/ACC.n).toFixed(1),'edge over opponent',(ACC.d/ACC.n).toFixed(2),'win rate',(ACC.w/ACC.n).toFixed(3),'injured per week',(ACC.i/ACC.n).toFixed(1));console.log('champions',Object.values(ch).sort((a,b)=>b-a).join(' '),'mine',ch[G.me]||0,'| problems',bad.length,[...new Set(bad.map(b=>b.replace(/\\d+/g,'#')))].slice(0,8));
`;
new Function('require','process','setTimeout',src)(require,process,()=>{});
