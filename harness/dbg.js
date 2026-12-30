const fs=require('fs');global.sfx=()=>{};global.UI={};global.inp={jx:0,jy:0};
const src=fs.readFileSync(__dirname+'/../src/b_league.js','utf8')+fs.readFileSync(__dirname+'/../src/b_saves.js','utf8')+fs.readFileSync(__dirname+'/../src/b_hof.js','utf8')+fs.readFileSync(__dirname+'/../src/b_perf.js','utf8')+fs.readFileSync(__dirname+'/../src/b_draft.js','utf8')+fs.readFileSync(__dirname+'/../src/c_match.js','utf8').replace("if(out){finish","L.sepA=dd;if(out){finish").replace("L.tgt=bd<9?best:null;","L.tgt=bd<9?best:null;if(L.tgt)L.sepT=Math.min(...L.ag.filter(a=>a.side==='D').map(a=>dist(a,L.tgt)));")+`
const DBG={n:0,air:0,sep:0,c:0,yac:0,st:0,o:0};newLeague(0);const S={};let games=+process.argv[2]||20,pts=0,plays=0;const cnt={};const pn={};
for(let g=0;g<games;g++){if(g%5==0)newLeague(g%32);newMatch((G.me+1+ri(0,30))%32,ri(0,1));M.auto=true;M.phase='call';let n=0;
 while(M.phase!=='final'&&n++<400){
  if(M.phase==='pat'){if(R()<.1)twoPt();else cpuPat();continue;}
  if(!runoff('normal'))continue;
  if(M.down===4&&!M.pat){const f=fourth(M.pos);cnt['4'+f]=(cnt['4'+f]||0)+1;if(f==='punt'){punt();continue;}if(f==='fg'){cpuKick(false);continue;}}
  const pf=presnap();if(pf){markOff(pf);cnt.pre=(cnt.pre||0)+1;continue;}const pl=cpuOff();setup(pl,cpuDef(),R()<.5);snap();let k=0;while(L.st!=='dead'&&k++<2000){qbAI(1/60);step(1/60,null);}
  if(k>=2000)throw Error('stuck '+pl.n);const r=L.res;plays++;if(!pl.run&&L.air){const g=L.air;DBG.n++;DBG.air+=g.tx-M.los;DBG.sep+=L.sepA||0;DBG.st+=L.sepT||0;if((L.sepA||0)>1.7)DBG.o++;if(L.caught){DBG.c++;DBG.yac+=r.x-L.cx;}}const type=pl.run?'run':'pass';const c=S[type]=S[type]||{n:0,y:0,t:0};c.n++;c.t+=L.t;c[r.t]=(c[r.t]||0)+1;const y=r.t==='inc'||r.t==='int'?0:Math.min(100,r.x)-M.los;c.y+=y;if(y>=20)c.big=(c.big||0)+1;if(isNaN(r.x))throw Error('nan');
  const q=pn[pl.n]=pn[pl.n]||[0,0];q[0]++;q[1]+=y;
  if(L.flag)cnt.flag=(cnt.flag||0)+1;advance();}
 pts+=M.sc[0]+M.sc[1];if(g<4)console.log(M.sc,M.stats.map(Math.round));}
for(const k in S)console.log(k,JSON.stringify(S[k]),'avg',(S[k].y/S[k].n).toFixed(2),'t',(S[k].t/S[k].n).toFixed(2));
console.log('air',DBG.air/DBG.n,'sepArr',DBG.sep/DBG.n,'yac',DBG.yac/DBG.c,'sepThrow',DBG.st/DBG.n,'opened',DBG.o/DBG.n);console.log('ppg/team',pts/games/2,'plays',plays/games,cnt);console.log(Object.entries(pn).map(([k,v])=>k+' '+(v[1]/v[0]).toFixed(1)).join(' | '));
`;
new Function('require','process','__dirname',src)(require,process,__dirname);
