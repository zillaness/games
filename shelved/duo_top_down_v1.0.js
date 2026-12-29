/**
 * @file duo_top_down_v1.0.js
 * @version 1.0
 * @author Samuel Cao
 * @created 2026-12-29
 * @lastUpdated 2026-12-29
 * @description The straight-down look live two players used in v1.36, shelved by Sam. Not part of the build. The whole version is commit 2ebdc5b.
 * @aiUpdate Update @lastUpdated and @version. Rename file to match. Append changelog at bottom.
 */
// If it comes back, Sam wants the thrower to actually see how far the ball will go. It is fine for the defense to see it too: look one way, then throw the other.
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

/** CHANGELOG
 * v1.0 (2026-12-29): Taken out of src/f_duo.js after v1.36.
 */
