// ---- XP for how the week went (Sam): stats and a win add to the weekly XP in finishWeek(). Computer teams follow the same rule. ----
// base and bench: what everyone gets for being on the team. An average starter adds about 6, so an average week pays the 14 it always did and the league does not inflate.
// cap: the most stats can add in one game, so feeding one star every play stops paying.
const PERF={base:8,bench:4,cap:12,win:2,vol:90};
const PS={QB:g=>g('py')/40+g('ptd')*1.5+(g('ry')+g('recy'))/12+g('rtd')*2-g('int')*2,
  RB:g=>(g('ry')+g('recy'))/12+(g('rtd')+g('rctd'))*2.5,
  WR:g=>(g('recy')+g('ry'))/12+g('rec')*.4+(g('rctd')+g('rtd'))*2.5,
  DL:g=>g('tk')*1.5+g('sk')*3.5+g('ff')*3+g('pd')*1.5+g('di')*5,
  LB:g=>g('tk')*.9+g('sk')*3.5+g('ff')*3+g('pd')*1.5+g('di')*5,
  CB:g=>g('tk')*1.2+g('sk')*3.5+g('ff')*3+g('pd')+g('di')*5,
  K:g=>2+g('fg')*2.5,P:()=>5};
PS.TE=g=>PS.WR(g)*1.25;PS.S=PS.DB=PS.CB;
const ageXP=p=>p.age<25?1.5:p.age<29?.8:.3;
const teamGm=(t,k)=>t.ros.reduce((s,p)=>s+(p.gm&&p.gm[k]||0),0);
// Backups who rotate in (Sam: he should get credit if he plays) earn starter pay for their share of the snaps. Without counted snaps, in simulated games, RSHARE is the usual share for the next man up.
const RSHARE={TE:.35,RB:.3,WR:.1};
const OFFP=['QB','RB','WR','TE','OL'];
function snapShare(t){const o={},top={};t.ros.forEach(p=>{const k=OFFP.includes(p.pos)?0:1;top[k]=Math.max(top[k]||0,p.sn||0);});
  POS.forEach(k=>{const n=START[k],m=top[OFFP.includes(k)?0:1];let j=0;depth(t,k).forEach((p,i)=>{const h=avail(p)?j++:99;o[p.id]=i<n?1:'KP'.includes(k)?0:m?(p.sn||0)/m:h<n?1:h===n?RSHARE[k]||0:0;});});return o;}
// {player id: XP} for team t after beating or losing to e. A game played by hand has about half the snaps of a simulated one, so its numbers count for more (vol); points come even slower there, hence f twice.
function perfXP(t,e,us,them){const o={},sh=snapShare(t),f=cl(PERF.vol/Math.max(1,teamGm(t,'att')+teamGm(t,'car')+teamGm(e,'att')+teamGm(e,'car')),1,1.5);
  const line=4-2*f*teamGm(e,'sk')+f*teamGm(t,'ry')/18,stop=cl((24-them*f*f)/4,0,5),on={};['OL','DL','LB','CB','S'].forEach(k=>depth(t,k).forEach(p=>on[p.id]=(sh[p.id]||0)*Math.max(0,k==='OL'?line:stop)));
  t.ros.forEach(p=>{const g=k=>f*(p.gm&&p.gm[k]||0),x=(PS[p.pos]?PS[p.pos](g):0)+(on[p.id]||0);o[p.id]=(cl(x,0,PERF.cap)+(us>them?PERF.win:0)+(t.dep[p.pos].indexOf(p.id)<START[p.pos]?0:(sh[p.id]||0)*(PERF.base-PERF.bench)))*ageXP(p)+retGm(p);});return o;}
const perfNet=(t,p,x)=>Math.round(x*(1+(bonus(t).dev||0))*(p.ovr>=p.pot?CEIL:1)); // what he really gains, for the screens
const xpList=l=>{l=l.filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,3);return l.length?'<p style="margin:8px 0 0"><b class="gd">Bonus XP</b> '+l.map(([p,x])=>'<span style="white-space:nowrap">'+esc(p.n)+' <span class="dim">'+p.pos+'</span> <b>+'+x+' XP</b></span>').join(', ')+'</p>':'';};
// lineup screens: who comes in for whom
const NEXTUP={TE:'Second tight end, in on plays with two tight ends',RB:'Second back, in on I-formation plays',WR:'Fourth receiver, in on four wide plays'};
const lineHead=(k,i)=>{const n=START[k],t=i===n?NEXTUP[k]||'Bench':i===n+1&&NEXTUP[k]?'Bench':'';return t?'<div class="dim" style="padding:8px 8px 2px">'+t+'</div>':'';};
