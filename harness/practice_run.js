// ---- preview only: running plays that start over by themselves. Saves nothing ----
Storage.prototype.setItem=()=>{};
{let kind=window.PKIND||'open',hold=0,first=true;const NM=[['hurdle','Hurdle'],['chase','Chased'],['open','Open field'],['goal','Goal line'],['play','Full running play'],['toss','Toss to the back']];
 const TIP={hurdle:'This man has the hurdle. Dive when a tackler goes for you, also from behind.',chase:'Defenders start right behind and beside you. Hold to sprint and see if they get you.',goal:'Up by 3, they have no timeouts. Slide just short of the goal line to run the clock.',open:'Try every move: juke, spin, dive and slide. It starts over after each play.',play:'A real run from the line. Press Snap.',toss:'Press Snap, then throw to the running back while he is still behind the line.'};
 const css=document.createElement('style');css.textContent='#prac{position:absolute;left:0;right:0;top:40px;z-index:4;text-align:center;pointer-events:none;font-weight:700;text-shadow:0 1px 0 #0a1f15,0 0 5px #0a1f15}#prac button{pointer-events:auto;min-height:44px;padding:4px 14px;margin:0 3px}#prac p{margin:4px auto 0;width:max-content;max-width:80%;padding:3px 12px;border-radius:6px;background:#0a1f15d0;font-size:15px}[data-a=simrest],[data-a=lineup]{display:none!important}#hint{display:none}';document.head.append(css);
 const bar=document.createElement('div');bar.id='prac';
 const draw=()=>{bar.innerHTML='<div>'+NM.map(([k,l])=>'<button data-k="'+k+'" class="'+(k===kind?'hot':'')+'">'+l+'</button>').join('')+'</div>'+'<p>'+(first&&kind!=='toss'?say('Touch anywhere to run. ','Press any key or click to run. '):'')+TIP[kind]+'</p>';};
 const go=()=>{hideCtl();unmodal();L=null;K=null;JOY=null;SW=null;AIM=null;UI.after=null;UI.wait=0;UI.prev=null;$('ban').innerHTML='';const g=kind==='goal';Object.assign(M,{pos:0,pat:0,q:4,ot:0,clk:80,sc:g?[24,21]:[0,0],run:0,down:1,los:g?80:30,phase:'call',ban:null,banShow:0,note:null,to:g?[3,0]:[3,3],ch:0,mom:0,hot:{}});firstTen();resetPC();
  G.teams.forEach(t=>t.ros.forEach(p=>{p.en=100;if(has(p,'Hurdler'))p.tr=-1;}));G.rt=9;
  const runs=PLAYS.filter(p=>p.run&&!p.sneak&&!p.keep&&p.f!=='Heavy'),tos=PLAYS.filter(p=>!p.run&&!p.rpo&&['swing','flat'].includes(p.r.R)),op=kind==='toss'?pick(tos):kind==='play'?pick(runs):PLAYS.find(p=>p.n==='Stretch');lineUp(op,DPLAYS.find(p=>p.n==='Cover 3'));if(kind==='play'||kind==='toss')return;
  snap();$('pre').className='hide';M.phase='live';L.st='run';L.car=L.me=L.rb;L.hand=2;hold=first?1e9:.8;ac=0;
  // a few men in space, everyone else is left out
  const hu=kind==='hurdle',h=kind==='chase'||hu,c=h&&R()<.6?L.car=L.me=L.rec[0]:L.rb,s=R()<.5?-1:1,D_=L.ag.filter(a=>a.side==='D'&&a.p.pos!=='DL').sort((a,b)=>b.p.spd-a.p.spd);c.x=g?84:37;c.vx=h?8:5;c.y=CY+gs()*2;
  if(hu)c.p.tr=TRAIT[c.p.pos].findIndex(t=>t[0]==='Hurdler');
  const at=hu?[[-3.4,s*(.3+R()*.8)],[12,-s*R()*2],[21,s*4],[-4,-s*2]]:h?[[-1.9,s*(.4+R())],[-3,-s*1.6],[.5,-s*(2.6+R())],[17,s*7]]:g?[[-6.5,s*3],[-8,-s*4],[-2,s*13]]:[[11,-s*3],[15,s*5],[20,-s*8],[-5,s*4]],men=at.map(([x,y],i)=>{const d=D_[i];d.x=c.x+x+(h?R()*.5:R());d.y=cl(c.y+y+gs()*(h?.2:1),2,FW-2);d.rd=0;d.eng=null;if(h&&x<3)d.vx=8;return d;});L.ag=[c,...men];L.rec=[];cam={x:c.x+4,y:CY,s:H/30};padMode();};
 const step0=step;step=(dt,i)=>{if(hold>0){hold-=dt;return;}step0(dt,i);};
 route=()=>go();
 const begin=()=>{if(!first)return;first=false;hold=.25;draw();};addEventListener('pointerdown',begin,true);addEventListener('keydown',begin,true);
 bar.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;audio();paused=false;kind=x.dataset.k;draw();go();});
 setup0=Object.assign({},DEF.quick,{snd:1,push:0,auto:1,diff:1,rules:'pro'});newLeague(12,'quick');kick0(13,1,()=>{});A.recv('1');hideCtl();unmodal();$('app').appendChild(bar);draw();go();}
