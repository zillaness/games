// ---- preview only: a practice field that goes straight to the kicks and saves nothing ----
Storage.prototype.setItem=()=>{};
{let kind='fg:45',good=0,n=0;const bar=document.createElement('div');bar.id='prac';bar.style.cssText='position:absolute;left:0;right:0;bottom:0;z-index:9;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:8px;background:#0a1f15ee';
 const KS=[['fg:28','28 yd'],['fg:45','45 yd'],['fg:52','52 yd'],['on','Onside'],['punt','Punt']],DF=['Rookie','Veteran','All-star'];
 const draw=t=>{bar.innerHTML='<b style="width:100%;text-align:center;font-size:20px">'+(t||'Kicking practice')+(n?'<span class="dim"> &nbsp;'+good+' of '+n+'</span>':'')+'</b>'+KS.map(([k,l])=>'<button data-k="'+k+'" class="'+(k===kind?'hot':'')+'">'+l+'</button>').join('')+'<button data-k="wind">New wind</button><button data-k="diff">'+DF[G.opt.diff]+'</button>';bar.style.display='flex';};
 const wind=()=>{const w=ri(0,15),a=R()*6.28;M.wx={t:'clear',x:Math.cos(a)*w,y:Math.sin(a)*w,w};};
 const go=()=>{bar.style.display='none';hideCtl();unmodal();L=null;UI.after=null;UI.wait=0;const[k,d]=kind.split(':');M.pos=0;M.pat=0;M.q=1;M.clk=80;M.sc=[0,0];M.run=0;M.down=4;M.los=k==='fg'?117-d:k==='on'?35:30;M.ltg=Math.min(100,M.los+6);M.phase='call';M.ban=null;startKick(k);};
 setup0=Object.assign({snd:1,push:0,auto:1},DEF.quick,{diff:1});newLeague(12,'quick');kick0(13,1,()=>{});A.recv('1');UI.after=null;M.std='open';wind();$('app').appendChild(bar);
 route=()=>{hideCtl();const b=M.ban||['',''],w=M.pos===0||/good|recovered/i.test(b[0])&&!/No good/.test(b[0]);if(kind!=='punt'){n++;if(w&&!/No good/.test(b[0]))good++;}L=null;M.phase='practice';draw(esc(b[0])+(b[1]?', '+esc(b[1].charAt(0).toLowerCase()+b[1].slice(1)):''));};
 bar.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;audio();const k=x.dataset.k;if(k==='wind'){wind();draw();}else if(k==='diff'){G.opt.diff=(G.opt.diff+1)%3;draw();}else{if(k!==kind){kind=k;n=good=0;}go();}});
 hideCtl();M.phase='practice';draw();cam={x:60,y:CY,s:H/39};}
