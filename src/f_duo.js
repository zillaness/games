// ===================== LIVE TWO PLAYERS, ONE TABLET (Sam) =====================
// Two people face each other across the tablet, one at each short end, on one shared field that runs lengthwise between them (Sam). Each drives away from their own end. One runs the offense, the other the defense, at the same time.
// Inside a play the offense is always side 0 (M.pos 0) and swapSides() turns the teams over when the ball changes hands, so M.who is the player with the ball. The screen is drawn sideways as always: player 1 sits at its left end and player 2 at its right, so up is right for one and left for the other.
// The offense uses the normal globals (JOY, SW, AIM, inp, L.me). The defense keeps its own set in D2 and L.m2, and asDef() lends them to the normal defense code.
// Touches stay in screen coordinates for both seats, because pushing a thumb across the screen means the same place on the field whichever side you sit on. Only words, menus and the kicking view are turned around.
// What it is running on. Live two players needs two pairs of thumbs, so it is offered on any touch screen and picked by default on a big one. iPads call themselves Macs, so ask about touch and size, not the name.
const touchy=()=>!!(navigator.maxTouchPoints>0||window.matchMedia&&matchMedia('(any-pointer: coarse)').matches),tablet=()=>touchy()&&!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches)&&Math.min(screen.width,screen.height)>=700;
const IN2={jx:0,jy:0,dash:false},D2={JOY:null,SW:null,pad:false};
const SEATC=['','#ffd84a','#5fe0ff'],seatOff=()=>M.who,seatDef=()=>3-M.who,seatHand=s=>(s===2?G.opt.hand2:G.opt.hand)||'R';
const faces=side=>(side==='D'?seatDef():seatOff())===1?1:-1; // quarter turns that make text upright for that player
// The kick is seen from behind the kicker, so its picture stands upright on the tablet, turned to him. asKick() swaps width and height while it is drawn and moved; kp() turns a touch the same way.
function asKick(fn){if(!duo()){fn();return;}const w=W,h=H;W=h;H=w;try{fn();}finally{W=w;H=h;}if(!K&&L&&live())cam.s=H/36;}
const kp=p=>!duo()?p:M.who===1?{x:p.y,y:W-p.x}:{x:H-p.y,y:p.x};
const above=()=>duo();
// Runs fn as if the defense were the only player.
function asDef(fn){if(!L)return;const k=[JOY,SW,inp,padDash,M.pos,L.me];JOY=D2.JOY;SW=D2.SW;inp=IN2;padDash=D2.pad;M.pos=1;L.me=L.m2;try{return fn();}finally{D2.JOY=JOY;D2.SW=SW;D2.pad=padDash;if(L){L.m2=L.me;L.me=k[5];}[JOY,SW,inp,padDash]=k;M.pos=k[4];}}
function duoReset(){D2.JOY=D2.SW=null;D2.pad=false;IN2.jx=IN2.jy=0;IN2.dash=false;}
// ---- touches ----
const ownsDef=e=>duo()&&!!(D2.JOY&&D2.JOY.id===e.pointerId||D2.SW&&D2.SW.id===e.pointerId);
function duoDown(e){if(!M||paused||UI.coach||!$('modal').classList.contains('hide'))return;const p=pt(e),s=p.x<W/2?1:2,off=s===seatOff();
  if(K){const q=kp(p);asKick(()=>{if(off)kickDown(e,q);else if(K.st==='hop')hopTapD(q,e.pointerType==='touch');});return;}
  if(!L||M.phase!=='pre'&&!live())return;const right=(seatHand(s)==='R')===(s===1),act=right?p.y>H*.47:p.y<H*.53,n=performance.now(),pre=M.phase==='pre';
  const joy=()=>({id:e.pointerId,x0:p.x,y0:p.y,sx:p.x,sy:p.y,jx:0,jy:0,t1:n});
  if(!off){if(act){if(!D2.SW)D2.SW=newSW(e,p,pre?1:0);}else if(!D2.JOY){D2.JOY=joy();if(pre)D2.JOY.pre=p;}return;}
  if(!act){if(!JOY)JOY=joy();return;}if(pre)return;
  if(L.st==='qb'&&!L.play.run){if(!AIM)AIM={id:e.pointerId,x0:p.x,y0:p.y,on:false};}else if(!SW)SW=newSW(e,p);}
// the receiving team falls on the onside kick with the same tap
function hopTapD(p,touch){if(!K.live||K.end||K.cd2>K.t)return;const q=hopXY();if(Math.hypot(p.x-q.x,p.y-q.y)<=K.r*(touch?HOP.touch:1)){K.res='lost';K.end=.9;K.b.z=.2;sfx('catch');}else{K.cd2=K.t+HOP.miss;sfx('juke');}}
function duoInput(){const j=D2.JOY;IN2.jx=j?j.jx*dir():0;IN2.jy=j?j.jy:0;IN2.dash=!!D2.SW&&!(L.m2&&L.m2.eng);}
// ---- what each seat sees ----
const seatEl=s=>$('duo').children[s-1];
function seatPanel(s,h,cls){const e=seatEl(s).querySelector('.dp');e.className='dp '+(cls||'');e.innerHTML=h;}
function duoClear(){[1,2].forEach(s=>seatPanel(s,''));UI.dh='';}
const db=(l,a,v,c)=>'<button class="'+(c||'')+'" data-d="'+a+'" data-v="'+(v??'')+'">'+l+'</button>';
const DGRP=[['Run Stuff','Contain','Bear','LB Fire'],['Man Press','Man Free','Robber','QB Spy'],['Cover 2','Tampa 2','Cover 3','Cover 2 Drop'],['Edge Blitz','Zero Blitz','Cover 4']];
// Four calls a side, one of each kind, new ones on request. The other player may see the four, never which one was picked.
function dealOff(old){const tg=M.ltg-M.los,ok=p=>(tg<=2||!p.sneak&&p.n!=='Goal Line Dive')&&!p.hail&&!(M.los>88&&deepN(p)>=2),used=(old||[]).slice(),l=['run','short',M.los>85?'short':'long'].map(k=>{let c=PLAYS.filter(p=>ptype(p)===k&&ok(p)&&!used.includes(p));if(!c.length)c=PLAYS.filter(p=>ptype(p)===k&&ok(p));const p=pick(c);used.push(p);return p;});
  if(lastShot())l.push(PLAYS.find(p=>p.hail));else l.push(pick(PLAYS.filter(p=>ok(p)&&!used.includes(p))));return l;}
function dealDef(old){return DGRP.map(g=>{let c=DPLAYS.filter(p=>g.includes(p.n)&&!(old||[]).includes(p));if(!c.length)c=DPLAYS.filter(p=>g.includes(p.n));return pick(c);});}
function cardsH(l,a,all){return'<div class="dc">'+l.map(p=>'<button data-d="'+a+'" data-v="'+all.indexOf(p)+'"><canvas width="240" height="168"'+(a==='dp'?' style="transform:rotate(180deg)"':UI.flip?' style="transform:scaleX(-1)"':'')+'></canvas><b>'+p.n+'</b><small>'+(a==='op'?plain(p):p.tag)+'</small></button>').join('')+'</div>';}
function paint(s,l,def){seatEl(s).querySelectorAll('.dc canvas').forEach((c,i)=>cardArt(c,l[i],def));}
const tmo=i=>M.run&&!M.pat&&M.to[i]?db('Timeout ('+M.to[i]+')','tmo',i):'';
function duoOff(){const u=UI.du,s=seatOff();if(u.op){seatPanel(s,'<div class="row"><b class="sp">Picked. Waiting for Player '+(3-s)+'.</b>'+db('Change it','undo')+'</div>');return;}
  if(u.kick&&!M.pat){seatPanel(s,'<div class="row"><b class="sp">'+dn()+'</b>'+db('Field goal, '+Math.round(117-M.los)+' yd','kick','fg',117-M.los<=56?'hot':'')+db('Punt','kick','punt',117-M.los>56?'hot':'')+'</div><div class="row">'+(M.down>=4?db('Go for it','kpage','0'):db('Back to plays','kpage','0'))+(M.run?db('Spike','clock','spike'):'')+db('Kneel','clock','kneel')+tmo(0)+'</div>');return;}
  seatPanel(s,cardsH(u.ol,'op',PLAYS)+'<div class="row"><b class="sp">'+dn()+'</b>'+tmo(0)+(M.run?db(UI.tempo==='hurry'?'Hurry: on':'Hurry: off','hurry','',UI.tempo==='hurry'?'gold':''):'')+(M.pat?'':db('Kicks','kpage','1'))+db('Flip','flip','',UI.flip?'gold':'')+db('Other plays','deal','o')+'</div>');paint(s,u.ol);}
function duoDefP(){const u=UI.du,s=seatDef();if(u.dp){seatPanel(s,'<div class="row"><b class="sp">Picked. Waiting for Player '+(3-s)+'.</b>'+db('Change it','undo')+'</div>');return;}
  seatPanel(s,cardsH(u.dl,'dp',DPLAYS)+'<div class="row"><b class="sp">Stop them: '+dn()+'</b>'+tmo(1)+db('Other plays','deal','d')+'</div>');paint(s,u.dl,1);}
// which player the next menu over the field is turned to
function faceBox(s){UI.mt=s;$('modal').classList.toggle('t2',s===2);}
function duoRoute(){UI.mt=0;if(M.pos===1)swapSides();M.hand=M.who;hudS='';duoClear();const s=seatOff();
  if(M.phase==='kchoice'){seatPanel(s,'<div class="row"><b class="sp">Kickoff. An onside kick is a race to the ball.</b>'+db('Kick deep','go','deep','hot')+db('Onside kick','go','onside')+'</div>');return;}
  if(M.phase==='pat'){seatPanel(s,'<div class="row"><b class="sp">Touchdown! Take the point or go for two?</b>'+db('Kick','go','xp','hot')+db('Go for two','go','two')+'</div>');return;}
  UI.flip=false;UI.tempo='normal';UI.du={ol:dealOff(),dl:dealDef(),kick:M.down>=4};duoOff();duoDefP();}
function duoPicked(){const u=UI.du;if(!u.op||!u.dp){duoOff();duoDefP();return;}UI.du=null;duoClear();lineUp(u.op,u.dp);}
// Keep the ball instead of kicking it: a small button for the kicker, gone once the ball is away.
function duoFake(on){const e=seatEl(seatOff()).querySelector('[data-d=fake]');if(on===!!e)return;if(on)seatPanel(seatOff(),db('Keep it','fake'),'snap '+(seatHand(seatOff())==='R'?'l':''));else duoClear();}
// At the line only the offense can start the play. The other player can read this hint, so it never says whether a run or a pass is coming.
function duoPre(){const s=seatOff();$('pre').className='hide';$('hint').textContent=(G.tips<14?'Steer with one thumb. To throw, pull back with the other and let go. Snap when ready.':'');UI.dh=G.tips<14?'Tap any defender to play as him.':'';seatPanel(s,db('Snap','snap','','hot'),'snap '+(seatHand(s)==='R'?'':'l'));}
const DA={
 op(v,s){if(s===seatOff()&&UI.du){UI.du.op=PLAYS[+v];duoPicked();}},dp(v,s){if(s===seatDef()&&UI.du){UI.du.dp=DPLAYS[+v];duoPicked();}},
 undo(v,s){if(!UI.du)return;if(s===seatOff()){UI.du.op=null;duoOff();}else{UI.du.dp=null;duoDefP();}},
 deal(v){if(!UI.du)return;if(v==='o'){UI.du.ol=dealOff(UI.du.ol);duoOff();}else{UI.du.dl=dealDef(UI.du.dl);duoDefP();}},
 flip(){UI.flip=!UI.flip;duoOff();},hurry(){UI.tempo=UI.tempo==='hurry'?'normal':'hurry';duoOff();},kpage(v){UI.du.kick=+v;duoOff();},
 tmo(i){i=+i;if(!M.run||!M.to[i])return;M.to[i]--;M.run=0;resetPC();duoOff();duoDefP();},
 kick(k){UI.du=null;duoClear();startKick(k);},clock(k){UI.du=null;duoClear();A[k]();},go(k){duoClear();A[k]();},snap(){if(M.phase==='pre')doSnap();},fake(v,s){if(s===seatOff())fakeKick();},pause(v,s){faceBox(s);pauseUI();}};
// Buttons answer the moment they are touched. A browser only makes a click out of the first finger down, and the other player's thumb is usually on the glass already.
$('duo').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-d]');if(!b||!M||paused&&b.dataset.d!=='pause')return;e.preventDefault();e.stopPropagation();audio();const s=b.closest('.s2')?2:1;DA[b.dataset.d](b.dataset.v,s);});
// Score, messages and hints on both sides. The game writes them once, in #ban and #hint, and this copies them to the seats.
function duoHud(){setPC(false);const st=$('app').style;if(st.getPropertyValue('--w')!==W+'px'||st.getPropertyValue('--h')!==H+'px'){st.setProperty('--w',W+'px');st.setProperty('--h',H+'px');$('duo').className=H<600?'slim':'';}$('modal').classList.toggle('t2',UI.mt===2);const ban=$('ban').innerHTML,hint=$('hint').textContent,clk=M.phase==='final'?'Final':(M.ot?'OT':'Q'+M.q)+' '+mmss(M.clk),sit=K&&K.kind==='xp'?'Extra point':M.pat?'Two-point try':koNow()?'Kickoff':L&&L.ret?'Punt':M.phase==='pat'||M.phase==='kchoice'?'':dn()+' at '+(M.los>50?'opp ':'own ')+Math.round(M.los>50?100-M.los:M.los);
  let mv='';if(live()&&L.m2&&(G.gl&&G.gl.ds||0)<12){const k=asDef(()=>defMove(L.me));if(k&&k!=='cut')mv='Swipe: '+MOVE[k];}
  [1,2].forEach(s=>{const me_=s===M.who?0:1,t=i=>TEAMS[i?M.opp:G.me],box=i=>'<div style="background:'+t(i).c1+';box-shadow:inset 0 -3px 0 '+t(i).c2+'">'+(i===0?'● ':'')+t(i).a+' '+M.sc[i]+'</div>',e=seatEl(s);
    const h=box(me_)+'<div>'+clk+'</div>'+(sit?'<div>'+sit+'</div>':'')+box(1-me_)+'<button data-d="pause" aria-label="Pause">❚❚</button>',d=e.querySelector('.dh');if(d._h!==h){d._h=h;d.innerHTML=h;}
    const w=ban?'<div class="big">'+ban+'</div>':'<div>'+esc(s===M.who?hint:M.phase==='pre'?UI.dh||'':mv)+'</div>',m=e.querySelector('.dm');if(m._h!==w){m._h=w;m.innerHTML=w;}});}
// ---- on the field ----
function duoMarks(){const s=cam.s;if(!L)return;
  const mark=(a,seat)=>{if(!a)return;const c=SEATC[seat];X.save();X.translate(sx(a.x),sy(a.y));X.rotate((seat===1?1:-1)*Math.PI/2);if(L.st!=='dead'){const ty=-s*1.7;X.fillStyle='#0a1f15';X.beginPath();X.moveTo(-10,ty-12);X.lineTo(10,ty-12);X.lineTo(0,ty+3);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(-7,ty-10);X.lineTo(7,ty-10);X.lineTo(0,ty);X.fill();}
    if(live()&&(a===L.car&&L.st==='run'||a.side==='D')){const by=s*1.45;X.fillStyle='#0a1f15';X.fillRect(-20,by,40,6);X.fillStyle='#8fe388';X.fillRect(-19,by+1,38*a.sta/100,4);}X.restore();};
  mark(L.me,seatOff());mark(L.m2,seatDef());
  if(L.m2&&L.swt!=null&&L.t-L.swt<.9&&L.st!=='dead'){const a=L.m2,k=(L.t-L.swt)/.9;X.strokeStyle=SEATC[seatDef()];if(L.swf){X.globalAlpha=1-k;X.lineWidth=5;X.beginPath();X.moveTo(sx(L.swf.x),sy(L.swf.y));X.lineTo(sx(a.x),sy(a.y));X.stroke();X.globalAlpha=1;}X.lineWidth=4;X.beginPath();X.arc(sx(a.x),sy(a.y),s*(3.2-1.8*k),0,7);X.stroke();}
  if(M.phase==='live')[1,2].forEach(q=>{const j=q===seatOff()?JOY:D2.JOY,far=(seatHand(q)==='R')===(q===1),gx=j?j.x0:q===1?W*.13:W*.87,gy=j?j.y0:far?H*.17:H*.83;X.strokeStyle=SEATC[q]+(j?'99':'55');X.lineWidth=3;X.beginPath();X.arc(gx,gy,46,0,7);X.stroke();X.fillStyle=SEATC[q]+(j?'aa':'33');X.beginPath();X.arc(gx+(j?j.jx*46:0),gy+(j?j.jy*46:0),20,0,7);X.fill();});}
// The pass while it is being aimed: which way and roughly how hard, not where it lands, because the defender is looking at the same screen.
function duoAim(){const q=L.qb,dx=AIM.tx-q.x,dy=AIM.ty-q.y,d=Math.hypot(dx,dy)||1,n=2.5+Math.min(1,d/50)*4;for(let i=1;i<=6;i++){const k=n*i/6/d,x=sx(q.x+dx*k),y=sy(q.y+dy*k);X.fillStyle='#14251b';X.beginPath();X.arc(x,y,5.5,0,7);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(x,y,4,0,7);X.fill();}}
// ---- the men from straight above, so neither player sees them upside down ----
const angTo=(a,b,k)=>{let d=(b-a)%6.283;if(d>3.1416)d-=6.283;if(d<-3.1416)d+=6.283;return a+d*k;};
function drawTop(a){const s=cam.s,home=a.user?M.home!==0:M.home===0,ti=a.user?G.me:M.opp,big=(lineMan(a)?1.16:1)*1.08,q=poseOf(a),z=a.pz,x=sx(a.x+q.ox),y=sy(a.y+q.oy),D=dir(),v=Math.hypot(a.vx,a.vy),dead=L.st==='dead',P_=pal(ti,home),sk=SKIN[a.p.sk],ink='#14100c';
  let want=null;const ang=(dx,dy)=>Math.atan2(dy,dx*D);if(z.h==null)z.h=ang(a.side==='O'?1:-1,0);
  if(a.eng)want=ang(a.eng.x-a.x,a.eng.y-a.y);else if(a.dive>0||z.d)want=ang(a.dx||.01,a.dy||0);else if(a===L.qb&&(L.st==='qb'||a.anT))want=AIM&&AIM.on?ang(AIM.tx-a.x,AIM.ty-a.y):v>4?ang(a.vx,a.vy):ang(1,0);else if(L.st==='pre')want=v>.7?ang(a.vx,a.vy):ang(a.side==='O'?1:-1,0);else if(a.side==='D'&&L.st==='qb'&&a.vx>0&&v<4.8)want=ang(-1,0);else if(v>.7&&!dead)want=ang(a.vx,a.vy);
  if(want!=null)z.h=angTo(z.h,want,.28);let h=z.h;if(a.spin>0&&!dead)h+=(1-a.spin/SPIN.t)*6.283*a.sd*D;if(q.n==='slide')h+=Math.PI; // feet first
  const flat=q.flat||q.n==='dive1'||q.n==='dive2'||q.n==='back',yay=q.n==='yay',u=s*big*(1+q.up*.12);
  X.fillStyle='#0004';X.beginPath();X.ellipse(x+s*(.12+q.up*.3),y+s*(.16+q.up*.3),s*(flat?1.2:.85)*big,s*.8*big,h,0,7);X.fill();
  const seat=a===L.me?seatOff():a===L.m2?seatDef():0;if(seat){X.strokeStyle='#0a1f15';X.lineWidth=6;X.beginPath();X.arc(x,y,s*1.35,0,7);X.stroke();X.strokeStyle=SEATC[seat];X.lineWidth=3.5;X.stroke();}
  if(isStar(a.p)||M.hot[a.p.id]){X.strokeStyle=M.hot[a.p.id]?'#ff6a2b':'#ffffffaa';X.lineWidth=2;X.beginPath();X.arc(x,y,s*1.1,0,7);X.stroke();}
  X.save();X.translate(x,y);X.rotate(h);X.scale(u,u);const o=.09,el=(c,ex,ey,rx,ry,r)=>{X.fillStyle=ink;X.beginPath();X.ellipse(ex,ey,rx+o,ry+o,r||0,0,7);X.fill();X.fillStyle=c;X.beginPath();X.ellipse(ex,ey,rx,ry,r||0,0,7);X.fill();},w=Math.sin((a.an+(dead?0:0))*1.57);
  if(flat){el(P_[2],-1.05,-.3,.62,.2);el(P_[2],-1.05,.3,.62,.2);el(sk,.75,-.55,.34,.15);el(sk,.75,.55,.34,.15);}
  else{if(v>.7||a.eng){el(P_[2],w*.42-.08,-.3,.36,.18);el(P_[2],-w*.42-.08,.3,.36,.18);}
    if(yay){el(sk,.1,-1.1,.18,.3);el(sk,.1,1.1,.18,.3);}else if(a.eng||L.grab&&L.grab.d===a||/reach|leap|wrap|punch|drive|chop/.test(q.n)){el(sk,.62,-.48,.3,.15);el(sk,.62,.48,.3,.15);}else{el(sk,.12-w*.34,-.8,.24,.16);el(sk,.12+w*.34,.8,.24,.16);}}
  el(P_[1],0,0,.4,.84);X.fillStyle=P_[3];X.fillRect(-.12,-.78,.24,.2);X.fillRect(-.12,.58,.24,.2);
  X.strokeStyle='#d8d8d8';X.lineWidth=.13;X.beginPath();X.arc(.2,0,.47,-.8,.8);X.stroke();el(P_[0],.1,0,.42,.38);X.fillStyle=P_[3];X.fillRect(-.3,-.07,.76,.14);
  if(q.ball){X.save();X.translate(.42,.62);X.scale(1/u,1/u);X.rotate(.25);leather(u*.42,1.2,-.2);X.restore();}
  X.restore();}
// ---- setup and pause options ----
function duoOpts(o){const line=(l,h)=>'<div class="row" style="margin-top:7px"><span style="width:92px;flex:none" class="dim">'+l+'</span>'+h+'</div>',hand=k=>seg(k,[['R','Right thumb'],['L','Left thumb']],{[k]:o[k]||'R'});
  return '<p class="dim" style="margin:8px 0 0">Sit at the two short ends of the tablet. You each drive away from yourself.</p>'+line('Player 1',hand('hand')+'<span class="dim">throws</span>')+line('Player 2',hand('hand2')+'<span class="dim">throws</span>')+line('Aim snaps',seg('help',[[0,'Off'],[1,'A little'],[2,'More'],[3,'Fully']],{help:Math.round(helpLv(o))}))+line('Quarter',seg('ql',[[60,'1 min'],[90,'1:30'],[120,'2 min'],[180,'3 min']],o))+line('Sound',seg('snd',[[1,'On'],[0,'Off']],o));}
