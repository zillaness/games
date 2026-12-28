// ===================== DRAWING + SOUND =====================
const $=i=>document.getElementById(i),cv=$('cv'),X=cv.getContext('2d');
let W=844,H=390,ROT=false,DPR=1;
function size(){const w=innerWidth,h=innerHeight;ROT=h>w*1.05;W=ROT?h:w;H=ROT?w:h;const a=$('app').style;a.width=W+'px';a.height=H+'px';a.transform=ROT?'translateX('+w+'px) rotate(90deg)':'none';$('app').classList.toggle('rot',ROT);DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;if(typeof SCREEN!=='undefined'&&SCREEN==='title')drawTitle();}
const pt=e=>ROT?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
let AC=null;
function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});}
function tone(f,t,ty,v,f2,del){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+(del||0);o.type=ty;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+t);}
function noise(t,v,fq){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*t,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=fq||800;g.gain.value=v;s.connect(f).connect(g).connect(AC.destination);s.start();}
// Vibration, in ms (on, off, on...). Android browsers support it. iPhones have no vibration for web pages; toggling a hidden switch gives a light tick on some iOS versions.
const HAP={snap:12,throw:18,catch:28,juke:14,switch:[22,40,22],brk:[18,30,18],hit:45,kick:35,td:[60,50,60,50,140],bad:[90,60,90],ui:8};
let hapEl=null;
function haptic(k){const v=HAP[k];if(!v||!G||G.opt.vib===0)return;try{if(navigator.vibrate){navigator.vibrate(v);return;}if(!/iP(hone|ad|od)/.test(navigator.userAgent))return;if(!hapEl){hapEl=document.createElement('label');hapEl.style.cssText='position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';hapEl.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(hapEl);}hapEl.click();}catch(e){}}
function sfx(k){if(FAST||!G)return;haptic(k);if(!G.opt.snd)return;try{if(k==='snap')tone(180,.08,'square',.05);else if(k==='throw')tone(300,.18,'sine',.08,700);else if(k==='catch')tone(520,.09,'triangle',.12,640);else if(k==='hit'){noise(.16,.5,240);}else if(k==='juke')noise(.09,.18,1800);else if(k==='switch'){tone(660,.06,'triangle',.09);tone(990,.09,'triangle',.09,0,.06);}else if(k==='brk')noise(.08,.3,420);else if(k==='whistle'){tone(2300,.22,'square',.025);tone(2380,.22,'square',.025);}else if(k==='td'){[392,523,659,784].forEach((f,i)=>tone(f,.25,'square',.05,0,i*.11));noise(1.8,.5,900);}else if(k==='bad')tone(220,.5,'sawtooth',.05,90);else if(k==='kick')noise(.1,.6,160);}catch(e){}}
let FAST=false;

// ---- pixel sprites ----
const SPR={};
function sprite(h,j,p,tr,sk,fr){const key=h+j+p+tr+sk+fr;if(SPR[key])return SPR[key];const c=document.createElement('canvas');c.width=20;c.height=24;const x=c.getContext('2d');const r=(cl_,a,b,w,q)=>{x.fillStyle=cl_;x.fillRect(a+2,b+2,w,q);};
  const dk='#1a1712';
  if(fr===1){r(p,3,13,4,3);r(sk,1,15,3,2);r(dk,0,16,3,2);r(p,8,13,4,3);r(sk,11,15,2,2);r(dk,12,16,3,2);}
  else if(fr===3){r(p,4,13,4,4);r(sk,3,16,2,2);r(dk,2,18,4,2);r(p,7,13,4,2);r(sk,9,14,3,2);r(dk,11,14,2,3);}
  else if(fr===2){r(p,5,13,5,3);r(sk,6,16,3,2);r(dk,6,18,4,2);}
  else{r(p,4,13,3,4);r(p,8,13,3,4);r(sk,4,17,2,1);r(sk,9,17,2,1);r(dk,4,18,3,2);r(dk,9,18,3,2);}
  r(p,4,11,7,3);r(j,4,6,7,6);r(j,3,6,9,3);r(tr,6,8,3,3);r(tr,3,8,1,1);r(tr,11,8,1,1);
  if(fr===4){r(j,11,3,2,4);r(sk,11,0,2,3);}else if(fr===1){r(sk,11,9,3,2);r(sk,1,8,2,2);}else if(fr===3){r(sk,1,9,2,3);r(sk,10,10,2,2);}else{r(sk,2,9,2,3);r(sk,11,9,2,3);}
  r(h,4,0,7,6);r(h,3,1,9,4);r(tr,7,0,2,3);r(sk,9,3,2,2);r('#d8d8d8',11,3,2,1);r('#d8d8d8',11,5,2,1);r('#d8d8d8',12,3,1,3);
  const o=document.createElement('canvas');o.width=20;o.height=24;const y=o.getContext('2d');[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>y.drawImage(c,d[0],d[1]));y.globalCompositeOperation='source-in';y.fillStyle='#14100c';y.fillRect(0,0,20,24);y.globalCompositeOperation='source-over';y.drawImage(c,0,0);return SPR[key]=o;}
// Laid out flat, facing right: in the air (g 0) with the knees bent and arms reaching, or on the turf (g 1) at full stretch.
function diveSprite(h,j,p,tr,sk,g){const key='dv'+h+j+p+tr+sk+g;if(SPR[key])return SPR[key];const c=document.createElement('canvas');c.width=34;c.height=20;const x=c.getContext('2d'),r=(c_,a,b,w,q)=>{x.fillStyle=c_;x.fillRect(a+2,b+2,w,q);},dk='#1a1712';
  if(g){r(dk,0,9,2,3);r(sk,2,9,3,2);r(p,5,8,6,3);r(dk,1,12,2,3);r(sk,3,12,3,2);r(p,6,10,6,4);}
  else{r(dk,1,2,3,2);r(sk,3,4,2,3);r(p,5,6,6,3);r(dk,0,10,2,3);r(sk,2,10,4,2);r(p,6,9,6,3);}
  r(p,10,7,3,6);r(j,12,6,8,7);r(j,18,5,3,8);r(tr,14,8,3,3);r(tr,12,6,1,7);
  r(j,20,g?10:9,3,3);r(sk,23,g?11:9,4,2);r(j,20,5,2,2);r(sk,22,g?6:4,g?4:5,2);r(sk,g?26:27,g?11:8,2,2);
  r(h,19,g?4:2,7,6);r(h,20,g?3:1,5,8);r(tr,19,g?6:4,5,2);r(sk,24,g?7:5,2,2);r('#d8d8d8',26,g?6:4,1,4);r('#d8d8d8',24,g?9:7,2,1);
  const o=document.createElement('canvas');o.width=34;o.height=20;const y=o.getContext('2d');[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>y.drawImage(c,d[0],d[1]));y.globalCompositeOperation='source-in';y.fillStyle='#14100c';y.fillRect(0,0,34,20);y.globalCompositeOperation='source-over';y.drawImage(c,0,0);return SPR[key]=o;}
// How a dive looks right now: leaves his feet, stretches out, lands on his chest and slides. null when he is not diving.
function divePose(a){if(a.dive>0){if(!a.d0||a.dive>a.d0)a.d0=a.dive;const p=1-a.dive/a.d0;a.dove=1;a.dl=0;return{g:0,up:Math.sin(Math.PI*Math.min(1,p*.85+.12))*.95,tilt:-.42+p*.62,sl:0};}
  a.d0=0;if(!a.dove)return null;const dead=L.st==='dead'&&(a===L.car||a===(L.res&&L.res.by));if(a.stun<=.12&&!dead){a.dove=0;return null;}
  const n=performance.now();if(!a.dl){a.dl=n;for(let i=0;i<7;i++)L.parts.push({x:a.x+a.face*(1+R()*.6),y:a.y+gs()*.3,vx:a.face*(1+R()*2.5),vy:-1-R()*2,t:.35,c:pick(['#58b56a','#1d2b1a','#8fd49a'])});}
  const k=Math.min(1,(n-a.dl)/260);return{g:1,up:Math.sin(Math.PI*Math.min(1,k*1.6))*.12,tilt:.04*(1-k),sl:(1-(1-k)*(1-k))*.75};}
function pal(ti,home,no){const t=TEAMS[ti];return home?[t.c1,t.c1,t.c2,t.c2]:[t.c1,'#f4f1e8','#c9c5b8',t.c1];}
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11);};

// ---- field ----
let cam={x:40,y:CY,s:12},CROWD=null,shake=0;
// Three separate settings: hand (which thumb throws), dirO (the way your offense goes), dirD (the way the other team goes when you defend).
// Defaults follow the hand: a right thumb pulls back to the right, so the ball flies left.
const optDir=(o,k)=>o[k]||((o.hand==='L')===(k==='dirO')?'R':'L');
const lefty=()=>!!G&&G.opt.hand==='L';
const dirOf=pos=>G?(optDir(G.opt,pos===1&&!call2()?'dirD':'dirO')==='R'?1:-1):1;
const dir=()=>dirOf(M?M.pos:0);
const sx=x=>W/2+(x-cam.x)*dir()*cam.s, sy=y=>H*.565+(y-cam.y)*cam.s;
const wx=px=>cam.x+(px-W/2)/cam.s*dir(), wy=py=>cam.y+(py-H*.565)/cam.s;
function crowd(){const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#20281f';x.fillRect(0,0,256,96);const h=TEAMS[M.home===1?G.me:M.opp];for(let r=0;r<8;r++)for(let i=0;i<32;i++){x.fillStyle=pick([h.c1,h.c1,h.c2,'#e9e3d0','#6b5a48','#38506b']);x.fillRect(i*8+(r%2)*4,r*12+5,6,7);x.fillStyle=pick(SKIN);x.fillRect(i*8+(r%2)*4+1,r*12,4,5);}return CROWD=c;}
function drawField(){const s=cam.s,snow=M.wx.t==='snow',g1=snow?'#cfdcdc':M.wx.t==='rain'?'#2b6b3e':'#3a8a48',g2=snow?'#c2d1d2':M.wx.t==='rain'?'#27623a':'#348042';
  X.fillStyle='#20281f';X.fillRect(0,0,W,H);const C=CROWD||crowd();const top=sy(-2.6),bot=sy(FW+2.6);const off=((sx(0)%256)+256)%256-256;for(let x=off;x<W;x+=256){X.drawImage(C,x,top-96);X.drawImage(C,x,bot);}
  X.fillStyle='#8a7a62';X.fillRect(0,top,W,bot-top);X.fillStyle='#f4f1e6';const y0=sy(0),y1=sy(FW),xa=Math.min(sx(-10),sx(110)),xb=Math.max(sx(-10),sx(110));X.fillRect(xa-.5*s,y0-.5*s,xb-xa+s,y1-y0+s);
  for(let i=0;i<20;i++){const a=sx(i*5),b=sx(i*5+5);X.fillStyle=i%2?g1:g2;X.fillRect(Math.min(a,b)-.5,y0,Math.abs(b-a)+1,y1-y0);}
  const ez=(a,b,ti)=>{const t=TEAMS[ti],l=Math.min(sx(a),sx(b)),w=10*s;X.fillStyle=t.c1;X.fillRect(l,y0,w,y1-y0);X.save();X.translate(l+w/2,(y0+y1)/2);X.rotate(-Math.PI/2);X.fillStyle=t.c2;X.font='900 '+(s*4.6)+'px Impact,"Arial Narrow",sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(t.n.toUpperCase(),0,0,(y1-y0)*.92);X.restore();};
  ez(-10,0,M.pos?M.opp:G.me);ez(100,110,M.pos?G.me:M.opp);
  X.fillStyle=snow?'#8fa3a8':'#f4f1e6';for(let i=0;i<=20;i++){X.fillRect(sx(i*5)-s*.06,y0,Math.max(1.5,s*.12),y1-y0);}
  for(let i=1;i<100;i++){if(i%5===0)continue;const x=sx(i);if(x<0||x>W)continue;[11.5,20.5,.4,FW-.9].forEach(y=>X.fillRect(x-1,sy(y),2,s*.5));}
  X.font='800 '+(s*2.3)+'px "Arial Narrow",Arial,sans-serif';X.textAlign='center';X.textBaseline='middle';for(let i=10;i<100;i+=10){const n=i>50?100-i:i;X.fillText(String(n),sx(i),sy(5));X.fillText(String(n),sx(i),sy(FW-5));}
  // goal posts
  [[-10,-1],[110,1]].forEach(([p,d])=>{X.fillStyle='#ffd84a';const x=sx(p+d*.6);X.fillRect(x-2,sy(CY-3.1),4,s*6.2);});
}
function line(x,c,w){X.fillStyle=c;X.fillRect(sx(x)-w/2,sy(0),w,FW*cam.s);}
function drawAgent(a){const s=cam.s,x=sx(a.x),y=sy(a.y);const home=(a.user?M.home!==0:M.home===0);const ti=a.user?G.me:M.opp;const big=(a.p.pos==='OL'||a.p.pos==='DL'?1.13:1)*(!a.user&&foe('giant')&&(a.p.pos==='OL'||a.p.pos==='DL')?1.45:1);const h=s*3.1*big,w=h*20/24;
  X.fillStyle='#0004';X.beginPath();X.ellipse(x,y+s*.15,s*.7*big,s*.3,0,0,7);X.fill();
  const hot=M.hot[a.p.id];
  if(a===L.me&&!M.auto&&M.phase!=='coach'){X.strokeStyle='#fff';X.lineWidth=2.5;X.beginPath();X.ellipse(x,y+s*.15,s*1.05,s*.5,0,0,7);X.stroke();}
  if(isStar(a.p)||hot){X.strokeStyle=hot?'#ff6a2b':'#ffd84a';X.lineWidth=2;X.beginPath();X.ellipse(x,y+s*.15,s*.82,s*.38,0,0,7);X.stroke();if(hot&&R()<.25)L.parts.push({x:a.x+gs()*.3,y:a.y-1,vx:0,vy:-2.4,t:.4,c:pick(['#ff6a2b','#ffd84a'])});}
  const v=Math.hypot(a.vx,a.vy);let fr=0;if(a.anT)fr=4;else if(v>.7)fr=[1,2,3,2][Math.floor(a.an)%4];const P_=pal(ti,home);const im=sprite(P_[0],P_[1],P_[2],P_[3],SKIN[a.p.sk],fr);
  const down=a.stun>.15||a.dive>0||(L.st==='dead'&&a===L.car&&L.res.t!=='td'&&L.res.t!=='oob');
  const dv=divePose(a);if(dv){const im2=diveSprite(P_[0],P_[1],P_[2],P_[3],SKIN[a.p.sk],dv.g),u=h/24;let an=0;if(a.dive>0)an=Math.atan2(a.dy||0,Math.abs(a.dx||0)+.35)*.55;X.save();X.translate(x+a.face*dir()*dv.sl*s,y-dv.up*s);X.scale(a.face*dir(),1);X.rotate(dv.tilt+an);X.drawImage(im2,-15*u,-14*u,34*u,20*u);X.restore();return;}
  X.save();X.translate(x,y);X.scale(a.face*dir(),1);if(down){X.rotate(-1.4);X.drawImage(im,-w/2,-h*.62,w,h);}else{if(a.juke>0)X.rotate(a.dy*.3);const td=L.st==='dead'&&a===L.car&&L.res.t==='td'?Math.abs(Math.sin(L.dt*9))*s*1.2:0;X.drawImage(im,-w/2,-h*.93-td,w,h);}X.restore();}
function drawBall(){const b=L.ball,s=cam.s,rch=L.car&&L.car.dove&&L.st!=='air'?1.25+(L.car.dive>0?0:.7):0,x=sx(b.x)+(rch?L.car.face*dir()*rch*s:0),y=sy(b.y)+(rch?s*(L.car.dive>0?-.35:.35):0);if(L.st==='air'){X.fillStyle='#0006';X.beginPath();X.ellipse(x,y,s*.4,s*.18,0,0,7);X.fill();}X.save();X.translate(x,y-b.z*s*.85);let a=0;if(L.air)a=Math.atan2((L.air.ty-L.air.y0),(L.air.tx-L.air.x0)*dir());X.rotate(a);X.fillStyle='#14100c';X.beginPath();X.ellipse(0,0,s*.6,s*.38,0,0,7);X.fill();X.fillStyle='#9a5527';X.beginPath();X.ellipse(0,0,s*.5,s*.28,0,0,7);X.fill();X.fillStyle='#fff';X.fillRect(-s*.18,-1,s*.36,2);X.restore();}
const RC={X:'#ffd84a',Z:'#ff9a6b',S:'#9fe3ff',T:'#c8f08a',R:'#f7b6e0'};
function drawRoute(a,al){if(!a.wp)return;X.globalAlpha=al;X.strokeStyle=RC[a.role];X.lineWidth=3;X.setLineDash([]);X.beginPath();X.moveTo(sx(a.sx),sy(a.sy));let lx=a.sx,ly=a.sy;a.wp.slice(0,a.wn).forEach(w=>{const d=Math.hypot(w.x-lx,w.y-ly),m=Math.min(1,18/d);const ex=lx+(w.x-lx)*m,ey=ly+(w.y-ly)*m;X.lineTo(sx(ex),sy(ey));lx=ex;ly=ey;});X.stroke();if(a.st0)X.fillStyle=RC[a.role],X.fillRect(sx(lx)-5,sy(ly)-5,10,10);else{X.fillStyle=RC[a.role];X.beginPath();X.arc(sx(lx),sy(ly),5.5,0,7);X.fill();}X.globalAlpha=1;}
function label(t,x,y,c,sz){X.font='800 '+(sz||13)+'px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",Arial,sans-serif';X.textAlign='center';X.textBaseline='middle';X.lineWidth=4;X.strokeStyle='#0a1f15';X.lineJoin='round';X.strokeText(t,x,y);X.fillStyle=c||'#fff';X.fillText(t,x,y);}
let AIM=null,JOY=null;
function weather(){const t=performance.now()/1000;if(M.wx.t==='snow'){X.fillStyle='#fff';for(let i=0;i<90;i++){const x=(i*97+t*(20+i%30)+Math.sin(t+i)*12)%W,y=(i*53+t*(40+i%40))%H;X.fillRect(x,y,3,3);}}else if(M.wx.t==='rain'){X.strokeStyle='#cfe6ff66';X.lineWidth=1.5;X.beginPath();for(let i=0;i<80;i++){const x=(i*83+t*160)%W,y=(i*61+t*(620+i%90))%H;X.moveTo(x,y);X.lineTo(x-3,y+12);}X.stroke();}}
function drawMatch(dt){
  X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;
  let tx=M.los+9,ty=CY,ts=H/39;if(L){const f=L.car||L.ball;if(L.st==='pre'){tx=M.los+9;}else if(L.st==='qb'){tx=M.los+10;}else if(L.st==='air'){tx=Math.max(L.ball.x+3,M.los+6);}else{tx=(L.car?L.car.x:L.ball.x)+5;ty=CY+((L.car?L.car.y:CY)-CY)*.55;ts=H/27;}}
  const k=1-Math.exp(-dt*(L&&L.st==='run'?5:4));cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;cam.s+=(ts-cam.s)*k*.6;
  if(shake>0){shake-=dt;X.translate(gs()*3,gs()*3);}
  drawField();line(M.los,'#5fb4ff',3);if(M.ltg<100)line(M.ltg,'#ffd84a',3);
  if(!L){weather();return;}
  const showR=M.pos===0||M.auto?1:0;
  if(showR&&L.play&&!L.play.run&&(L.st==='pre'||L.st==='qb'))L.rec.forEach(a=>drawRoute(a,L.st==='pre'?.95:.35));
  if(showR&&L.play.run&&L.st==='pre'){const hy=CY+L.play.hole*L.flip,b=L.play.keep||L.play.sneak?L.qb:L.rb;X.strokeStyle='#ffd84a';X.lineWidth=4;X.beginPath();X.moveTo(sx(b.x),sy(b.y));X.lineTo(sx(M.los),sy(hy));X.lineTo(sx(M.los+6),sy(hy));X.stroke();}
  if(M.pos===1&&!M.auto&&L.st==='pre')L.ag.forEach(a=>{if(a.side!=='D')return;X.lineWidth=2.5;if(a.zn){X.fillStyle=a===L.me?'#ffd84a55':'#9fe3ff33';X.beginPath();X.ellipse(sx(a.zn.x),sy(a.zn.y),cam.s*3.2,cam.s*2.4,0,0,7);X.fill();}else if(a.man){X.strokeStyle='#ffffff88';X.beginPath();X.moveTo(sx(a.x),sy(a.y));X.lineTo(sx(a.man.x),sy(a.man.y));X.stroke();}else if(a.as===B_){X.strokeStyle='#ff6a2b';X.beginPath();X.moveTo(sx(a.x),sy(a.y));X.lineTo(sx(M.los-3),sy(a.y*.6+CY*.4));X.stroke();}});
  L.ag.slice().sort((a,b)=>a.y-b.y).forEach(drawAgent);if(L.st!=='dead'||(L.res.t!=='tackle')||L.car&&L.car.dove)drawBall();
  if(L.st==='pre'){L.ag.forEach(a=>{const mine=a.user&&(a.side==='D'||'XZSTR'.includes(a.role)&&a.role!=='OL'||a.role==='QB');if(!mine)return;const y=sy(a.y)-cam.s*3.4;if(a.side==='O'||a===L.me)label((a.side==='O'&&a.role!=='QB'?a.p.pos+' ':'')+a.p.n.split(' ').slice(1).join(' ')+' '+a.p.ovr,sx(a.x),y,isStar(a.p)?'#ffd84a':'#fff',12);});}
  else if(L.st==='qb'&&showR&&!L.play.run)L.rec.forEach(a=>{X.fillStyle=RC[a.role];X.beginPath();const x=sx(a.x),y=sy(a.y)-cam.s*3.3;X.moveTo(x-5,y-7);X.lineTo(x+5,y-7);X.lineTo(x,y);X.fill();if(a.rt!=='block'&&a.p.pos!=='WR')label(a.p.pos,x,y-14,RC[a.role],12);});
  if(AIM&&AIM.on){const q=L.qb;for(let i=1;i<=16;i++){const k=i/16;const px=q.x+(AIM.tx-q.x)*k,py=q.y+(AIM.ty-q.y)*k,z=1.5+4*AIM.pk*k*(1-k);X.fillStyle='#14251b';X.beginPath();X.arc(sx(px),sy(py)-z*cam.s*.85,4.5,0,7);X.fill();X.fillStyle=AIM.c;X.beginPath();X.arc(sx(px),sy(py)-z*cam.s*.85,3,0,7);X.fill();}
    if(AIM.v&&G.opt.rd!==0){const o=AIM.o,k=AIM.v.k;if(o.by&&(k==='risk'||k==='tight'||k==='jump')){const a=o.by;X.strokeStyle=AIM.c;X.lineWidth=4;X.beginPath();X.ellipse(sx(a.x),sy(a.y)+cam.s*.15,cam.s*1.3,cam.s*.65,0,0,7);X.stroke();if(k==='risk'){X.setLineDash([5,5]);X.lineWidth=2.5;X.beginPath();X.moveTo(sx(a.x),sy(a.y));X.lineTo(sx(AIM.tx),sy(AIM.ty));X.stroke();X.setLineDash([]);}}}X.strokeStyle=AIM.c;X.lineWidth=4;X.beginPath();X.ellipse(sx(AIM.tx),sy(AIM.ty),cam.s*1.5,cam.s*.9,0,0,7);X.stroke();if(AIM.r){const a=AIM.r;X.strokeStyle=AIM.c;X.lineWidth=3;X.beginPath();X.ellipse(sx(a.x),sy(a.y)+cam.s*.15,cam.s*1.2,cam.s*.6,0,0,7);X.stroke();label(a.p.n.split(' ').slice(1).join(' '),sx(a.x),sy(a.y)-cam.s*3.9,AIM.c,14);}label(Math.round(AIM.tx-M.los)+' yd',sx(AIM.tx),sy(AIM.ty)+cam.s*1.8,'#fff',14);if(AIM.v&&G.opt.rd!==0)label(AIM.v.t,sx(AIM.tx),sy(AIM.ty)-cam.s*1.7,AIM.c,17);}
  if(L.st==='air'&&M.pos===1&&!M.auto&&L.me){const g=L.air,lf=Math.max(0,g.T-g.t),x=sx(g.tx),y=sy(g.ty),hot=lf<.5;X.strokeStyle=hot?'#ffd84a':'#ffffff99';X.lineWidth=hot?5:3;X.beginPath();X.ellipse(x,y,cam.s*(1.1+lf*3.2),cam.s*(.6+lf*1.75),0,0,7);X.stroke();}
  if(L.st==='air'){X.strokeStyle='#ffffffaa';X.lineWidth=3;X.beginPath();X.ellipse(sx(L.air.tx),sy(L.air.ty),cam.s*1.1,cam.s*.6,0,0,7);X.stroke();}
  L.parts=L.parts.filter(p=>(p.t-=dt)>0);L.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;X.fillStyle=p.c;X.fillRect(sx(p.x)-2,sy(p.y)-2,4,4);});
  L.txt=L.txt.filter(p=>(p.t-=dt)>0);L.txt.forEach(p=>{p.y-=dt*2;label(p.s,sx(p.x),sy(p.y),p.c,17);});
  const u=L.me;if(u&&!M.auto&&(L.st==='run'&&u===L.car||u.side==='D')&&L.st!=='pre'&&L.st!=='dead'){const x=sx(u.x)-20,y=sy(u.y)+cam.s*.8;X.fillStyle='#0a1f15';X.fillRect(x,y,40,6);X.fillStyle='#8fe388';X.fillRect(x+1,y+1,38*u.sta/100,4);}
  if(L.grab&&L.st==='run'){const g=L.grab,d=g.d,hot=grabHot(),mn=g.c===L.me&&!M.auto&&!UI.coach;if(mn){X.strokeStyle=hot?'#ffd84a':'#ffffffaa';X.lineWidth=hot?6:3;X.beginPath();X.ellipse(sx(d.x),sy(d.y)+cam.s*.15,cam.s*(hot?1.7:1.2),cam.s*(hot?.85:.6),0,0,7);X.stroke();if(hot){X.globalAlpha=.32;X.fillStyle='#fff3a0';X.beginPath();X.ellipse(sx(d.x),sy(d.y)-cam.s*1.1,cam.s*.95,cam.s*1.6,0,0,7);X.fill();X.globalAlpha=1;}if(hot||(G.gb||0)<6)label(hot?'Juke!':'Wait for the flash, or dive',sx(g.c.x),sy(g.c.y)-cam.s*3.7,hot?'#ffd84a':'#fff',hot?19:14);}}
  if(L.sug&&L.sug!==L.me&&L.st!=='dead'&&!UI.coach){const a=L.sug;X.setLineDash([6,5]);X.strokeStyle='#ffd84a';X.lineWidth=3;X.beginPath();X.ellipse(sx(a.x),sy(a.y)+cam.s*.15,cam.s*1.25,cam.s*.62,0,0,7);X.stroke();X.setLineDash([]);if(!PC)label('Tap',sx(a.x),sy(a.y)-cam.s*3.6,'#ffd84a',13);}
  if(L.me&&M.pos===1&&!M.auto&&!UI.coach&&L.st!=='pre'&&L.st!=='dead'){const a=L.me,x=sx(a.x),y=sy(a.y)-cam.s*3.3;X.fillStyle='#0a1f15';X.beginPath();X.moveTo(x-10,y-11);X.lineTo(x+10,y-11);X.lineTo(x,y+3);X.fill();X.fillStyle='#fff';X.beginPath();X.moveTo(x-7,y-9);X.lineTo(x+7,y-9);X.lineTo(x,y);X.fill();const k=!PC&&swipeOn()&&((G.gl||{}).ds||0)<8?defMove(a):'';if(k&&k!=='cut'&&!(L.swt!=null&&L.t-L.swt<.9))label('Swipe: '+MOVE[k],x,y-20,'#fff',14);}
  if(L.me&&L.swt!=null&&L.t-L.swt<.9&&M.pos===1&&L.st!=='dead'){const a=L.me,k=(L.t-L.swt)/.9;if(L.swf){X.globalAlpha=1-k;X.strokeStyle='#ffd84a';X.lineWidth=5;X.beginPath();X.moveTo(sx(L.swf.x),sy(L.swf.y));X.lineTo(sx(a.x),sy(a.y));X.stroke();X.globalAlpha=1;}X.strokeStyle='#ffd84a';X.lineWidth=4;X.beginPath();X.ellipse(sx(a.x),sy(a.y),cam.s*(3.2-2*k),cam.s*(1.7-k),0,0,7);X.stroke();label('You: '+a.p.n.split(' ').slice(1).join(' '),sx(a.x),sy(a.y)-cam.s*4.3,'#ffd84a',16);}
  weather();
  if(!JOY&&!PC&&M.phase==='live'&&!UI.coach){const gx=lefty()?W*.86:W*.14,gy=H*.7;X.strokeStyle='#ffffff55';X.lineWidth=3;X.beginPath();X.arc(gx,gy,46,0,7);X.stroke();X.fillStyle='#ffffff33';X.beginPath();X.arc(gx,gy,20,0,7);X.fill();}
  if(JOY){X.strokeStyle='#ffffff88';X.lineWidth=3;X.beginPath();X.arc(JOY.x0,JOY.y0,46,0,7);X.stroke();X.fillStyle='#ffffffaa';X.beginPath();X.arc(JOY.x0+JOY.jx*46,JOY.y0+JOY.jy*46,20,0,7);X.fill();}
}
// ---- an owl, because it is that game ----
const OWL=['..X......X..','..XX....XX..','..XXXXXXXX..','.XXWWXXWWXX.','.XWKWXXWKWX.','.XXWWOOWWXX.','.XXXXOOXXXX.','.XXSXSSXSXX.','.XSXSXXSXSX.','..XSXSSXSX..','..XXXXXXXX..','....O..O....'];
function owl(x,y,s,c){const m={X:c||'#c9ced6',S:'#8c95a3',W:'#fff8e0',K:'#1a1712',O:'#ffb13a'};OWL.forEach((r,j)=>[...r].forEach((k,i)=>{if(m[k]){X.fillStyle=m[k];X.fillRect(x+i*s,y+j*s,s+.5,s+.5);}}));}
function drawTitle(){X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;const g=X.createLinearGradient(0,0,0,H*.6);g.addColorStop(0,'#1c0f33');g.addColorStop(1,'#c9502c');X.fillStyle=g;X.fillRect(0,0,W,H);
  X.fillStyle='#ffe9b0';X.beginPath();X.arc(W*.8,H*.24,H*.15,0,7);X.fill();owl(W*.8-H*.13,H*.115,H*.0215,'#2a1a3e');
  X.fillStyle='#160b26';X.fillRect(0,H*.46,W,H*.2);for(let i=0;i<W/7;i++)for(let j=0;j<6;j++){X.fillStyle=['#7c3b46','#c98a4a','#4b3a68','#8a5a5a','#e0b070'][(i*7+j*13)%5];X.fillRect(i*7+(j%2)*3,H*.475+j*9,4,5);}
  for(let i=0;i<12;i++){X.fillStyle=i%2?'#2c7a40':'#277038';X.beginPath();const a=W*(i-6)/6,b=W*(i-5)/6;X.moveTo(W/2+a*.8,H*.64);X.lineTo(W/2+b*.8,H*.64);X.lineTo(W/2+b*2.4,H);X.lineTo(W/2+a*2.4,H);X.fill();}
  X.fillStyle='#f4f1e6';X.fillRect(0,H*.64,W,3);
  const L_=(x)=>{X.fillStyle='#120a1e';X.fillRect(x-3,H*.06,6,H*.42);X.fillStyle='#fff6cf';for(let i=0;i<3;i++)for(let j=0;j<2;j++)X.fillRect(x-24+i*17,H*.05+j*13,13,9);const q=X.createRadialGradient(x,H*.1,4,x,H*.1,H*.5);q.addColorStop(0,'#fff6cf66');q.addColorStop(1,'#fff6cf00');X.fillStyle=q;X.fillRect(x-H*.5,0,H,H*.6);};L_(W*.05);L_(W*.95);
  const S=(t,x,y,h,f,fl)=>{const p=pal(t,true);const im=sprite(p[0],p[1],p[2],p[3],SKIN[(t*5)%6],f);X.save();X.translate(x,y);X.scale(fl||1,1);X.fillStyle='#0005';X.beginPath();X.ellipse(0,0,h*.32,h*.06,0,0,7);X.fill();X.drawImage(im,-h*.42,-h*.95,h*.84,h);X.restore();};
  S(6,W*.93,H*.8,H*.32,1,-1);S(27,W*.84,H*.88,H*.4,3,-1);S(15,W*.68,H*.96,H*.52,1,1);X.fillStyle='#9a5527';X.save();X.translate(W*.72,H*.78);X.rotate(-.4);X.beginPath();X.ellipse(0,0,H*.05,H*.03,0,0,7);X.fill();X.restore();
  X.textAlign='left';X.textBaseline='alphabetic';const f=Math.min(W*.115,H*.25),tx=Math.max(W*.05,parseFloat(getComputedStyle($('tmenu')).left)||0);X.font='900 '+f+'px Impact,"Haettenschweiler","Arial Narrow Bold","Arial Black",sans-serif';['Superb','Owl'].forEach((t,i)=>{const y=H*.3+i*f*.98;for(let k=7;k>0;k--){X.fillStyle='#160b26';X.fillText(t,tx+k,y+k);}X.fillStyle=i?'#ffd84a':'#fff8e6';X.fillText(t,tx,y);});
}
// playbook card art
function cardArt(c,p,def){const x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#2f7a40';x.fillRect(0,0,w,h);const s=w/30,ox=w/2,ly=h*(def?.72:.7);x.strokeStyle='#ffffff55';x.lineWidth=2;x.beginPath();x.moveTo(0,ly);x.lineTo(w,ly);x.stroke();
  const px=y=>ox+y*s*dirOf(def?1:0),py=d=>ly-d*s*.92;const dot=(d,y,col,sq)=>{x.fillStyle=col;x.beginPath();sq?x.rect(px(y)-4,py(d)-4,8,8):x.arc(px(y),py(d),4.5,0,7);x.fill();};
  if(!def){const f=FORM[p.f];for(let i=-2;i<3;i++)dot(-.6,i*1.5,'#f4f1e6',1);dot(f.QB[0],0,'#f4f1e6');x.lineWidth=3;x.lineJoin='round';['X','Z','S','T','R'].forEach(k=>{const[a,b]=f[k];const w_=RT[p.r[k]];if(w_){x.strokeStyle=RC[k];x.beginPath();x.moveTo(px(b),py(a));const inn=b>0?-1:1;w_.filter(q=>q!==1).forEach(q=>{let X_=b+q[1]*inn,Y_=a+q[0];const m=Math.min(1,13/Math.max(.1,Y_-a));x.lineTo(px(b+(X_-b)*m),py(a+(Y_-a)*m));});x.stroke();}dot(a,b,RC[k]);});
    if(p.run){const b=p.keep||p.sneak?f.QB:f.R;x.strokeStyle='#ffd84a';x.lineWidth=4;x.beginPath();x.moveTo(px(b[1]),py(b[0]));x.lineTo(px(p.hole),py(0));x.lineTo(px(p.hole),py(7));x.stroke();}}
  else{const fr=FRONT[p.f];for(let i=0;i<fr.DL;i++){const y=(i-(fr.DL-1)/2)*2.3;dot(.8,y,'#ff9a6b',1);}const draw=(a,d,y)=>{if(Array.isArray(a)){x.fillStyle=a[0]>12?'#5fb4ff88':'#ffd84a77';x.beginPath();x.ellipse(px(a[1]),py(Math.min(a[0],17)*.75),s*3.6,s*2.1,0,0,7);x.fill();}else if(a===B_){x.strokeStyle='#ff6a2b';x.lineWidth=3;x.beginPath();x.moveTo(px(y),py(d));x.lineTo(px(y*.7),py(-3));x.stroke();}dot(d,y,a===M_?'#fff':a===Y_?'#c8f08a':'#ffd84a');};
    p.a.LB.forEach((a,i)=>draw(a,4,(i-(p.a.LB.length-1)/2)*4.4));p.a.CB.forEach((a,i)=>draw(a,5,[-12.5,12.5,-8][i]));p.a.S.forEach((a,i)=>draw(a,10,Array.isArray(a)?a[1]*.8:i?5:-5));}}
