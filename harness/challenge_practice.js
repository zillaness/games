// ---- preview only: one challenge call after another. It saves nothing, and calls cost nothing. ----
Storage.prototype.setItem=()=>{};
{let bag=[],n=0,right=0,last='',done=0;
 const deal=()=>{if(!bag.length){for(const k of['catch','fumble','drop'])for(const g of[true,false])bag.push([k,g]);bag.sort(()=>Math.random()-.5);}return bag.pop();};
 const TRUTH={catch:['it was a catch','the ball hit the turf'],fumble:['his knee was down first','the ball was out first'],drop:['the ball hit the turf','it was a catch']};
 // a play that ends in a close call, with new teams and players each time
 const next=()=>{hideCtl();unmodal();RV=null;L=null;K=null;UI.after=null;UI.wait=0;const [k,good]=deal(),t=G.teams.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,2);G.me=t[0];kick0(t[1],Math.random()<.5?1:0,()=>{});L=null;K=null;UI.after=null;UI.wait=0;M.ban=null;
  M.pos=k==='drop'?1:0;M.q=4;M.clk=80;M.phase='call';M.los=25+Math.floor(Math.random()*40);firstTen();M.ch=9;M.to=[3,3];lineUp(PLAYS.find(x=>x.n==='Dagger'),DPLAYS.find(x=>x.n==='Cover 3'));snap();M.phase='live';
  const x=M.los+14,rec=L.rec[Math.floor(Math.random()*3)]||L.rec[0];L.tgt=rec;L.air={tx:x,ty:rec.y,x0:M.los-5,y0:16,T:1,t:.9,d:17,pk:1,tip:{}};if(k==='drop')L.caught=rec;L.car=k==='fumble'?L.rb:k==='drop'?rec:null;rec.x=x;
  L.res=k==='catch'?{t:'inc',x}:k==='drop'?{t:'tackle',x}:{t:'fum',x:M.los+6,by:L.ag.filter(a=>a.side==='D')[Math.floor(Math.random()*11)]};
  L.st='dead';L.dt=9;L.rev={k,good,gap:(good?1:-1)*(1+Math.random()*7)};M.phase='practice';reviewUI();
  const h=document.querySelector('#modal h2');if(h){h.textContent='Challenge practice';h.insertAdjacentHTML('afterend','<div id="cpl" style="font-size:16px;font-weight:700;color:#ffd84a">'+(last?'Last call: '+last:'Make the call. Nothing here costs a timeout.')+(n?' &nbsp;'+right+' of '+n+' right':'')+'</div>');}
  const s=document.querySelector('#rvb small');if(s)s.remove();};
 const score=(yes)=>{const g=L.rev.good,k=L.rev.k,ok=yes===g;n++;if(ok)right++;last=(ok?'right, ':'wrong, ')+TRUTH[k][g?0:1]+'.';};
 A.chal=()=>{if(!RV||RV.v)return;score(true);rvVerdict();const c=$('cpl');if(c)c.textContent=last[0].toUpperCase()+last.slice(1)+'  '+right+' of '+n+' right';const s=document.querySelector('#rvb small');if(s)s.textContent=L.rev.good?'You win this one.':'In a game, that costs a timeout.';};
 A.nochal=()=>{if(!RV||RV.v)return;score(false);next();};
 A.rvend=()=>next();
 setup0=Object.assign({snd:1,push:0,auto:1},DEF.quick,{diff:1,inj:0});newLeague(12,'quick');next();}
