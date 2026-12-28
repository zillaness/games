// ---- preview only: running plays that start over by themselves, to practice the handoff. Saves nothing ----
Storage.prototype.setItem=()=>{};
{let kind='run';const NM=[['run','Normal runs'],['draw','Draws and fakes'],['goal','Goal line']];
 const css=document.createElement('style');css.textContent='#prac{position:absolute;left:0;right:0;top:40px;z-index:4;text-align:center;pointer-events:none;font-weight:700;text-shadow:0 1px 0 #0a1f15,0 0 5px #0a1f15}#prac button{pointer-events:auto;min-height:44px;padding:4px 14px;margin:0 3px}#prac p{margin:4px auto 0;width:max-content;max-width:84%;padding:3px 12px;border-radius:6px;background:#0a1f15d0;font-size:15px}[data-a=simrest],[data-a=lineup]{display:none!important}#hint{display:none}';document.head.append(css);
 const bar=document.createElement('div');bar.id='prac';let was='';
 const draw=()=>{const pre=M&&M.phase==='pre',h='<div>'+NM.map(([k,l])=>'<button data-k="'+k+'" class="'+(k===kind?'hot':'')+'">'+l+'</button>').join('')+'</div>'+(pre?'<p>'+(UI.op?UI.op.n+'. ':'')+say('Press Snap. Then tap: hand off now. Pull back: wait. Swipe up or down: keep it.','Space to snap. Then left click: hand off now. Hold left: wait. Right click: keep it.')+'</p>':'');if(h!==was)bar.innerHTML=was=h;};
 const go=()=>{hideCtl();unmodal();L=null;K=null;JOY=null;SW=null;AIM=null;HB=null;UI.after=null;UI.wait=0;UI.prev=null;$('ban').innerHTML='';Object.assign(M,{pos:0,pat:0,q:2,ot:0,clk:80,sc:[0,0],run:0,down:1,los:kind==='goal'?95:30,phase:'call',ban:null,banShow:0,note:null,to:[3,3],ch:0,mom:0,hot:{}});firstTen();resetPC();
  G.teams.forEach(t=>t.ros.forEach(p=>{p.en=100;}));G.rt=9;UI.flip=R()<.5;
  lineUp(pick(PLAYS.filter(p=>hands(p)&&(kind==='draw'?p.delay:!p.delay))),cpuDef0());draw();};
 route=()=>go();const tick0=tick;tick=dt=>{tick0(dt);draw();};
 bar.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;audio();paused=false;kind=x.dataset.k;go();});
 setup0=Object.assign({},DEF.quick,{snd:1,push:0,auto:1,diff:1,rules:'pro',flags:0,inj:0});newLeague(12,'quick');kick0(13,1,()=>{});A.recv('1');hideCtl();unmodal();$('app').appendChild(bar);go();}
