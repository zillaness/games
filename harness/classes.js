// How draft classes turn out over simulated seasons with computer teams. usage: node harness/classes.js [leagues] [seasons]
const fs=require('fs');const REPO=__dirname+'/..',[,,N=14,T=9]=process.argv;
global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
const lg=['b_league','b_saves','b_hof','b_perf','b_draft','b_bye','c_match'].map(f=>fs.readFileSync(REPO+'/src/'+f+'.js','utf8')).join('\n')+`
{const f0=mkProspect;mkProspect=function(a,k,f){const p=f0(a,k,f);p.ty=k;p.g0=p.gem;p.warn=(p.frag?'inj ':'')+(p.gam?'gam ':'')+(p.cha>=DIVA.star?'div':'');return p;};}`;
const src=lg+`
const SUB={},koLive=()=>false,puntLiveTo=()=>false,koOpen=()=>{};
const simStart=(${fs.readFileSync(REPO+'/src/f_play.js','utf8').match(/function simGame\(\)\{[\s\S]*?\n(?=function simReport)/)[0].trim().replace(/;?$/,'')});
(()=>{const DR=[],S85=[],CLS=[],LEFT=[];const SR={};
for(let L_=0;L_<${+N};L_++){newLeague(L_%32,'dynasty');const reg=[];
 for(let y=0;y<${+T};y++){
  let g=0;while(G.phase==='season'||G.phase==='playoffs'){if(G.drama)settle(0);if(byeOn())takeBye('train');simStart();if(g++>40)throw 1;}
  const T0=G.teams.flatMap(t=>t.ros);const slot=k=>32*START[k];
  // league rank among everybody at the position
  const rank={};POS.forEach(k=>{const l=T0.filter(p=>p.pos===k).map(p=>p.ovr).sort((a,b)=>b-a);rank[k]=l;});
  (S85[y]=S85[y]||[]).push(T0.filter(p=>p.ovr>=85).length);
  reg.forEach(r=>{r.y.push(r.p.ovr);const l=rank[r.k];(r.h=r.h||[]).push(r.p.ovr>=l[Math.min(l.length-1,16*START[r.k])]);});
  toFA();toDraft();
  const pre={};POS.forEach(k=>pre[k]=T0.filter(p=>p.pos===k).map(p=>p.ovr).sort((a,b)=>b-a));
  if(y<${+T}-5||y===0)CLS.push(G.cls.map(p=>[p.pos,p.ovr,p.pot]));
  while(curPick()){const n=G.dp;let p;const b4=G.cls.slice();aiDraft();p=b4.find(q=>!G.cls.includes(q));
   const med=pre[p.pos][16*START[p.pos]]||0,elite=pre[p.pos][Math.max(0,Math.round(3.2*START[p.pos])-1)];
   const r={p,k:p.pos,n,o:p.ovr,t:p.pot,y:[],st:p.ovr>=med,el:p.ovr>=elite,yr:y};reg.push(r);DR.push(r);}
  newSeason();autoDepth(me());while(me().ros.length>MAXR)release(me().ros.slice().sort((a,b)=>pval(a)-pval(b))[0]);
 }}
const av=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN,pc=(a,f)=>(100*a.filter(f).length/Math.max(1,a.length)).toFixed(0);
console.log('85+ in league by season',S85.map(a=>av(a).toFixed(0)).join(' '));
const NC=${+N}*${+T};
console.log('per draft: day one 76+',(DR.filter(r=>r.o>=76).length/NC).toFixed(1),'80+',(DR.filter(r=>r.o>=80).length/NC).toFixed(1),'85+',(DR.filter(r=>r.o>=85).length/NC).toFixed(1),'82+ '+(DR.filter(r=>r.o>=82).length/NC).toFixed(1),'pot85+',(DR.filter(r=>r.t>=85).length/NC).toFixed(1));
const F=DR.filter(r=>r.y.length>=4);
console.log('pos  /draft  day1 avg best(per draft) >=medianStarter/draft top10%/draft | yr1 yr2 yr3 yr4 avg | reached85 by yr4 /draft');
POS.forEach(k=>{const a=DR.filter(r=>r.k===k),f=F.filter(r=>r.k===k),fy=new Set(F.map(r=>r.yr)).size*${+N};const best={};a.forEach((r,i)=>{});
 console.log(k.padEnd(3),(a.length/NC).toFixed(1).padStart(5),av(a.map(r=>r.o)).toFixed(1),'  ',(a.filter(r=>r.st).length/NC).toFixed(2),(a.filter(r=>r.el).length/NC).toFixed(2),' | ',[0,1,2,3].map(i=>av(f.map(r=>r.y[i])).toFixed(1)).join(' '),' | ',(f.filter(r=>Math.max(...r.y.slice(0,4))>=85).length/fy).toFixed(2),(f.filter(r=>Math.max(...r.y.slice(0,4))>=78).length/fy).toFixed(2));});
[[0,10],[10,32],[32,64],[64,96],[96,128]].forEach(([a,b])=>{const x=DR.filter(r=>r.n>=a&&r.n<b),f=F.filter(r=>r.n>=a&&r.n<b);console.log('picks',a+1,b,'day1',av(x.map(r=>r.o)).toFixed(1),'pot',av(x.map(r=>r.t)).toFixed(1),'starter-ready',pc(x,r=>r.st)+'%','yr4 avg',av(f.map(r=>r.y[3])).toFixed(1),'85+ by yr4',pc(f,r=>Math.max(...r.y.slice(0,4))>=85)+'%','under 70 at yr4',pc(f,r=>r.y[3]<70)+'%','better than median starter: yr1 (after)',pc(x.filter(r=>r.h&&r.h.length),r=>r.h[0])+'%','yr4',pc(f,r=>r.h[3])+'%');});
 // what a normal set of four picks brings, and a rebuild with three firsts and two seconds
 const by={};F.forEach((r)=>{});const dr=[];{let c=null;DR.forEach(r=>{if(!c||r.n<c[c.length-1].n){c=[];dr.push(c);}c.push(r);});}
 const sets={normal:()=>{const s=ri(0,31);return[s,32+s,64+s,96+s];},rebuild:()=>[ri(0,4),ri(8,20),ri(20,31),32+ri(0,8),32+ri(9,31),64+ri(0,8),96+ri(0,8)]};
 for(const k in sets){let n=0,a=0,b=0,c=0,z=0,none=0;dr.filter(d=>d.every(r=>r.y.length>=4)).forEach(d=>{for(let i=0;i<40;i++){const g=sets[k]().map(j=>d[j]).filter(Boolean);n++;const st=g.filter(r=>r.st).length;a+=st;b+=g.filter(r=>r.o>=82).length;c+=g.filter(r=>r.h[3]).length;z+=g.filter(r=>Math.max(...r.y.slice(0,4))>=85).length;if(!g.some(r=>r.h[3]))none++;}});console.log(k,'day-one starters',(a/n).toFixed(2),'day-one 82+',(b/n).toFixed(2),'starters by yr4',(c/n).toFixed(2),'85+ by yr4',(z/n).toFixed(2),'drafts with no starter at all',(100*none/n).toFixed(0)+'%');}
if(DR[0].p.ty!=null){console.log('type counts per draft among 128 picks, [star ready year project depth] by pick range');[[0,10],[10,32],[32,64],[64,128]].forEach(([a,b])=>console.log(a+1,b,[0,1,2,3,4,5,6,7].map(t=>(DR.filter(r=>r.p.ty===t&&r.n>=a&&r.n<b).length/NC).toFixed(1)).join(' ')));
 console.log('yr4 beats median starter by type',[0,1,2,3,4,5,6,7].map(t=>pc(F.filter(r=>r.p.ty===t),r=>r.h[3])+'%').join(' '),'| avg yr1..4',[0,1,2,3,4,5,6,7].map(t=>{const f=F.filter(r=>r.p.ty===t);return[0,1,2,3].map(i=>av(f.map(r=>r.y[i])).toFixed(0)).join('/');}).join('  '));}
{const cd=dr.filter(d=>d.every(r=>r.y.length>=4)),B={},n=cd.length;let best1=0,bust1=0,b10=0,x10=0;const where=[0,0,0,0,0,0];
 cd.forEach(d=>{const pk=r=>r.y.slice(0,4).reduce((a,b)=>a+b,0)/4+Math.max(...r.y.slice(0,4))*.001,b=d.slice().sort((x,y)=>pk(y)-pk(x))[0],q=b.n+1;where[q===1?0:q<=10?1:q<=32?2:q<=64?3:q<=96?4:5]++;if(!d[0].h[3])bust1++;d.slice(0,10).forEach(r=>{x10++;if(!r.h[3])b10++;});});
 console.log('classes',n,'best player taken at #1 / 2-10 / 11-32 / rd2 / rd3 / rd4:',where.map(w=>(100*w/n).toFixed(0)+'%').join(' '),'| #1 pick below median starter yr4',(100*bust1/n).toFixed(0)+'%','| top ten bust',(100*b10/x10).toFixed(0)+'%');
 const g=DR.filter(r=>r.p.ty===6&&r.p.g0>1),bl=g.filter(r=>!r.p.gem&&r.p.ovr>=78);console.log('gems drafted per draft',(g.length/NC).toFixed(2),'by round',[1,2,3,4].map(k=>(g.filter(r=>(r.n>>5)+1===k).length/NC).toFixed(2)).join(' '),'broke out',pc(g,r=>!r.p.gem&&r.p.ovr>=78)+'%','| 95+ in league now',G.teams.flatMap(t=>t.ros).filter(p=>p.ovr>=95).length);
 }
{const nt=G.teams.flatMap(t=>t.ros).filter(p=>p.age<=26),x=nt.filter(p=>p.tr>=0).length;console.log('players 26 and under with a special skill',x,'of',nt.length);}const W={};DR.filter(r=>r.p.ty<2&&r.y.length).forEach(r=>{const k=r.p.warn.trim()||'none';(W[k]=W[k]||[]).push(r.y[0]-r.o);});console.log('best prospects by warning: count, fell 4+ in year one, rose 6+ ',Object.entries(W).map(([k,a])=>k+' '+a.length+' '+pc(a,x=>x<=-4)+'% '+pc(a,x=>x>=6)+'%').join(' | '));
const m={};G.teams.forEach(t=>t.ros.forEach(p=>(m[p.pos]=m[p.pos]||[]).push(p.ovr)));console.log('median starter at end',POS.map(k=>k+' '+m[k].sort((a,b)=>b-a)[16*START[k]]).join(', '));})();
`;
new Function('require','process','setTimeout',src)(require,process,()=>{});
