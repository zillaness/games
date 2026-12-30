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
// Runs fn as if the defense were the only player.
function asDef(fn){if(!L)return;const k=[JOY,SW,inp,padDash,M.pos,L.me];JOY=D2.JOY;SW=D2.SW;inp=IN2;padDash=D2.pad;M.pos=1;L.me=L.m2;try{return fn();}finally{D2.JOY=JOY;D2.SW=SW;D2.pad=padDash;if(L){L.m2=L.me;L.me=k[5];}[JOY,SW,inp,padDash]=k;M.pos=k[4];}}
// Which long side the picture is seen from (Sam). By default it follows the ball: the player on offense has their throwing hand toward the top, so the field looks to them just as it does in the regular game. It turns between plays, or as a kick view cuts to the return, never during a play.
// Player 1 looks right along the glass, so their right hand is at its bottom edge. Player 2 looks left, so theirs is at the top.
function duoView(){if(!duo()||!M)return;const v=G.opt.view||'ball',s=seatOff(),t=v==='r'?false:v==='l'?true:(seatHand(s)==='R')===(s===1);if(t!==VF){VF=t;JOY=SW=AIM=null;duoReset();}}
function duoReset(){D2.JOY=D2.SW=null;D2.pad=false;IN2.jx=IN2.jy=0;IN2.dash=false;}
// ---- touches ----
const ownsDef=e=>duo()&&!!(D2.JOY&&D2.JOY.id===e.pointerId||D2.SW&&D2.SW.id===e.pointerId);
// Most of the defense lines up on the offense's half of the glass, so a finger put right on a defender (or on the man marked Tap) belongs to the defense, unless it is down by the offense's own edge where those thumbs rest.
function onDef(p){if((seatOff()===1?p.x:W-p.x)<W*.24)return false;const q=turnP(p),l=M.phase==='pre'?L.ag.filter(a=>a.side==='D'):live()&&L.sug?[L.sug]:[];return l.some(a=>Math.hypot(sx(a.x)-q.x,sy(a.y)-cam.s*1.4-q.y)<34);}
function duoDown(e){if(!M||paused||UI.coach||!$('modal').classList.contains('hide'))return;let p=ptS(e),s=p.x<W/2?1:2;if(s===seatOff()&&!K&&L&&onDef(p))s=3-s;const off=s===seatOff();
  if(K){const q=kp(p);asKick(()=>{if(off)kickDown(e,q);else if(K.st==='hop')hopTapD(q,e.pointerType==='touch');});return;}
  if(!L||M.phase!=='pre'&&!live())return;const right=(seatHand(s)==='R')===(s===1),act=right?p.y>H*.47:p.y<H*.53,n=performance.now(),pre=M.phase==='pre';p=turnP(p);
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
function duoDefP(){const u=UI.du,s=seatDef();if(duoAuto()){seatPanel(s,'<div class="row"><b class="sp">'+dn()+'. Player '+(3-s)+' is deciding.</b></div>');return;}if(u.dp){seatPanel(s,'<div class="row"><b class="sp">Picked. Waiting for Player '+(3-s)+'.</b>'+db('Change it','undo')+'</div>');return;}
  seatPanel(s,cardsH(u.dl,'dp',DPLAYS)+'<div class="row"><b class="sp">Stop them: '+dn()+'</b>'+tmo(1)+db('Other plays','deal','d')+'</div>');paint(s,u.dl,1);}
// which player the next menu over the field is turned to
function faceBox(s){UI.mt=s;$('modal').classList.toggle('t2',s===2);}
function duoRoute(){UI.mt=0;if(M.pos===1)swapSides();duoView();M.hand=M.who;hudS='';duoClear();const s=seatOff();
  if(M.phase==='kchoice'){seatPanel(s,'<div class="row"><b class="sp">Kickoff. An onside kick is a race to the ball.</b>'+db('Kick deep','go','deep','hot')+db('Onside kick','go','onside')+'</div>');return;}
  if(M.phase==='pat'){seatPanel(s,'<div class="row"><b class="sp">Touchdown! Take the point or go for two?</b>'+db('Kick','go','xp','hot')+db('Go for two','go','two')+'</div>');return;}
  UI.flip=false;UI.tempo='normal';const late=(M.q===2||M.q>=4)&&M.clk<=12&&117-M.los<=57,kick=!M.pat&&(M.down>=4||late);if(duoAuto()&&!kick){duoCall();return;}UI.du={ol:dealOff(),dl:dealDef(),kick};duoOff();duoDefP();}
function duoPicked(){const u=UI.du;if(!u.op||!u.dp){duoOff();duoDefP();return;}UI.du=null;duoClear();lineUp(u.op,u.dp);}
// Keep the ball instead of kicking it: a small button for the kicker, gone once the ball is away.
function duoFake(on){const e=seatEl(seatOff()).querySelector('[data-d=fake]');if(on===!!e)return;if(on)seatPanel(seatOff(),db('Keep it','fake'),'snap '+(seatHand(seatOff())==='R'?'l':''));else duoClear();}
// ---- plays called for both of you (Sam) ----
// Each player can read the other's menu upside down, so by default the coaches pick and nothing on the screen names or draws the play.
// Peek shows your own call, small and at your edge, only while you hold it, so you can shade it with your other hand. Audible swaps it for another call without showing which: the other player sees that you changed it, not to what.
const duoAuto=()=>G.opt.plays!=='pick',AUD=3;
function duoCall(){UI.du=null;duoClear();UI.rk=null;UI.flip=R()<.5;UI.tempo=cpuTempo();lineUp(cpuOff(),cpuDef());}
function duoAud(s){if(M.phase!=='pre'||!L)return;const o=s===seatOff(),n=UI.au||(UI.au=[0,0,0]);if(n[s]>=AUD)return;n[s]++;
  let op=UI.op,dp=UI.dp;if(o){for(let i=0;i<40&&(op===UI.op||ptype(op)===ptype(UI.op)&&i<30);i++)op=cpuOff();if(op===UI.op)op=pick(dealOff([UI.op]));}else{const g=DGRP.find(g=>g.includes(dp.n));dp=pick(dealDef([dp]).filter(p=>p!==UI.dp&&!(g&&g.includes(p.n))));}
  // the same defender stays yours, wherever the new call puts him
  const me_=L.m2&&L.m2.p;UI.op=op;UI.dp=dp;setup(op,dp,o?R()<.5:UI.flip);if(o)UI.flip=L.flip<0;const k=L.ag.find(a=>a.side==='D'&&a.p===me_);if(k)L.m2=k;M.phase='pre';preInit();sfx('switch');duoPre(1);duoShout(s);}
// both players see that something changed
function duoShout(s){UI.sh={s,t:performance.now()};}
// At the line only the offense can start the play. The other player can read this hint, so it never says whether a run or a pass is coming.
function duoPre(again){if(!again)UI.au=[0,0,0];$('pre').className='hide';$('hint').textContent=(G.tips<14?'Steer with one thumb. To throw, pull back with the other and let go. Snap when ready.':'');UI.dh=G.tips<14?'Tap any defender to play as him.':'';
  [1,2].forEach(s=>{const o=s===seatOff(),left=AUD-UI.au[s],side='<div class="pkb"><div class="pk'+(seatHand(s)==='R'?'':' r')+'"></div>'+db('Hold to peek','peek')+(left?db('Audible ('+left+')','aud'):'')+'</div>',R_=seatHand(s)==='R';seatPanel(s,o?(R_?side+db('Snap','snap','','hot big_'):db('Snap','snap','','hot big_')+side):side,'line '+(R_||o?'':'end'));});}
function peek(s,on){const e=seatEl(s).querySelector('.pk');if(!e)return;if(!on||M.phase!=='pre'||!L){e.innerHTML='';return;}const o=s===seatOff(),p=o?UI.op:UI.dp;
  e.innerHTML='<canvas width="240" height="168" style="transform:'+(o?UI.flip?'scaleX(-1)':'none':'rotate(180deg)')+'"></canvas><div>'+(o?plain(p):p.tag+'. '+esc(asDef(()=>defJob()).replace(/^You are /,'')))+'</div>';cardArt(e.firstChild,p,o?0:1);}
const PEEK={};['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{const s=PEEK[e.pointerId];if(s){delete PEEK[e.pointerId];peek(s,0);}}));
const DA={
 op(v,s){if(s===seatOff()&&UI.du){UI.du.op=PLAYS[+v];duoPicked();}},dp(v,s){if(s===seatDef()&&UI.du){UI.du.dp=DPLAYS[+v];duoPicked();}},
 undo(v,s){if(!UI.du)return;if(s===seatOff()){UI.du.op=null;duoOff();}else{UI.du.dp=null;duoDefP();}},
 deal(v){if(!UI.du)return;if(v==='o'){UI.du.ol=dealOff(UI.du.ol);duoOff();}else{UI.du.dl=dealDef(UI.du.dl);duoDefP();}},
 flip(){UI.flip=!UI.flip;duoOff();},hurry(){UI.tempo=UI.tempo==='hurry'?'normal':'hurry';duoOff();},kpage(v){if(!+v&&duoAuto()){duoCall();return;}UI.du.kick=+v;duoOff();},
 tmo(i){i=+i;if(!UI.du||!M.run||!M.to[i])return;M.to[i]--;M.run=0;resetPC();duoOff();duoDefP();},
 kick(k){UI.du=null;duoClear();startKick(k);},clock(k){UI.du=null;duoClear();A[k]();},go(k){duoClear();A[k]();},snap(){if(M.phase==='pre')doSnap();},aud(v,s){duoAud(s);},peek(v,s,id){PEEK[id]=s;peek(s,1);},fake(v,s){if(s===seatOff())fakeKick();},pause(v,s){faceBox(s);pauseUI();}};
// Buttons answer the moment they are touched. A browser only makes a click out of the first finger down, and the other player's thumb is usually on the glass already.
$('duo').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-d]');if(!b||!M||paused&&b.dataset.d!=='pause')return;e.preventDefault();e.stopPropagation();audio();const s=b.closest('.s2')?2:1;DA[b.dataset.d](b.dataset.v,s,e.pointerId);});
// Score, messages and hints on both sides. The game writes them once, in #ban and #hint, and this copies them to the seats.
function duoHud(){setPC(false);const st=$('app').style;if(st.getPropertyValue('--w')!==W+'px'||st.getPropertyValue('--h')!==H+'px'){st.setProperty('--w',W+'px');st.setProperty('--h',H+'px');$('duo').className=H<600?'slim':'';}$('modal').classList.toggle('t2',UI.mt===2);const ban=$('ban').innerHTML,hint=$('hint').textContent,clk=M.phase==='final'?'Final':(M.ot?'OT':'Q'+M.q)+' '+mmss(M.clk),sit=K&&K.kind==='xp'?'Extra point':M.pat?'Two-point try':koNow()?'Kickoff':L&&L.ret?'Punt':M.phase==='pat'||M.phase==='kchoice'?'':dn()+' at '+(M.los>50?'opp ':'own ')+Math.round(M.los>50?100-M.los:M.los);
  let mv='';if(live()&&L.m2&&(G.gl&&G.gl.ds||0)<12){const k=asDef(()=>defMove(L.me));if(k&&k!=='cut')mv='Swipe: '+MOVE[k];}
  [1,2].forEach(s=>{const me_=s===M.who?0:1,t=i=>TEAMS[i?M.opp:G.me],box=i=>'<div style="background:'+t(i).c1+';box-shadow:inset 0 -3px 0 '+t(i).c2+'">'+(i===0?'● ':'')+t(i).a+' '+M.sc[i]+'</div>',e=seatEl(s);
    const h=box(me_)+'<div>'+clk+'</div>'+(sit?'<div>'+sit+'</div>':'')+box(1-me_)+'<button data-d="pause" aria-label="Pause">❚❚</button>',d=e.querySelector('.dh');if(d._h!==h){d._h=h;d.innerHTML=h;}
    const w=ban?'<div class="big">'+ban+'</div>':'<div>'+esc(UI.sh&&M.phase==='pre'&&performance.now()-UI.sh.t<1300?(UI.sh.s===s?'You changed the play':'They changed the play'):s===M.who?hint:M.phase==='pre'?UI.dh||'':mv)+'</div>',m=e.querySelector('.dm');if(m._h!==w){m._h=w;m.innerHTML=w;}});}
// ---- on the field ----
function duoMarks(){const s=cam.s;if(!L)return;
  // The regular view from the sideline: the men stand up for a long side of the tablet and both players see them side on.
  const mark=(a,seat)=>{if(!a)return;const x=sx(a.x),y=sy(a.y),c=SEATC[seat];if(L.st!=='dead'){const ty=y-s*3.4;X.fillStyle='#0a1f15';X.beginPath();X.moveTo(x-12,ty-14);X.lineTo(x+12,ty-14);X.lineTo(x,ty+4);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(x-8,ty-11.5);X.lineTo(x+8,ty-11.5);X.lineTo(x,ty);X.fill();}
    if(live()&&(a===L.car&&L.st==='run'||a.side==='D')){const by=y+s*.8;X.fillStyle='#0a1f15';X.fillRect(x-20,by,40,6);X.fillStyle='#8fe388';X.fillRect(x-19,by+1,38*a.sta/100,4);}};
  mark(L.me,seatOff());mark(L.m2,seatDef());
  if(L.m2&&L.swt!=null&&L.t-L.swt<.9&&L.st!=='dead'){const a=L.m2,k=(L.t-L.swt)/.9;X.strokeStyle=SEATC[seatDef()];if(L.swf){X.globalAlpha=1-k;X.lineWidth=5;X.beginPath();X.moveTo(sx(L.swf.x),sy(L.swf.y));X.lineTo(sx(a.x),sy(a.y));X.stroke();X.globalAlpha=1;}X.lineWidth=4;X.beginPath();X.ellipse(sx(a.x),sy(a.y),s*(3.2-2*k),s*(1.7-k),0,0,7);X.stroke();}
  if(M.phase==='live')[1,2].forEach(q=>{const j=q===seatOff()?JOY:D2.JOY,far=(seatHand(q)==='R')===(q===1),g=turnP({x:q===1?W*.13:W*.87,y:far?H*.17:H*.83}),gx=j?j.x0:g.x,gy=j?j.y0:g.y;X.strokeStyle=SEATC[q]+(j?'99':'55');X.lineWidth=3;X.beginPath();X.arc(gx,gy,46,0,7);X.stroke();X.fillStyle=SEATC[q]+(j?'aa':'33');X.beginPath();X.arc(gx+(j?j.jx*46:0),gy+(j?j.jy*46:0),20,0,7);X.fill();});}
// ---- setup and pause options ----
function duoOpts(o){const line=(l,h)=>'<div class="row" style="margin-top:7px"><span style="width:92px;flex:none" class="dim">'+l+'</span>'+h+'</div>',hand=k=>seg(k,[['R','Right thumb'],['L','Left thumb']],{[k]:o[k]||'R'});
  return '<p class="dim" style="margin:8px 0 0">Sit at the two short ends of the tablet. You each drive away from yourself.</p>'+line('Player 1',hand('hand')+'<span class="dim">throws</span>')+line('Player 2',hand('hand2')+'<span class="dim">throws</span>')+line('View from',seg('view',[['ball','Follows the ball'],['r','Player 1\'s right'],['l','Player 1\'s left']],{view:o.view||'ball'}))+line('Plays',seg('plays',[['auto','Called for you'],['pick','Pick your own']],{plays:o.plays||'auto'}))+line('Aim snaps',seg('help',[[0,'Off'],[1,'A little'],[2,'More'],[3,'Fully']],{help:Math.round(helpLv(o))}))+line('Quarter',seg('ql',[[60,'1 min'],[90,'1:30'],[120,'2 min'],[180,'3 min']],o))+line('Sound',seg('snd',[[1,'On'],[0,'Off']],o));}
