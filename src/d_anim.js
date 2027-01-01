
// ---- player poses ----
// Every pose is a small skeleton (feet at 0,0, facing right, up is negative) drawn in chunky pixels, so a new pose is a line of numbers.
// hip, sh: ends of the body. hd: helmet x, y, quarter turns. ab/af: back and front arm (elbow x,y, hand x,y). lb/lf: back and front leg (knee, foot). b: ball x, y, angle.
const PW=60,PH=48,PX=28,PY=40;
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(v*k);return'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';};
const POSE={
  // the dive: push off, full stretch, on the turf. The helmet stays up, eyes on the marker.
  dive0:{hip:[-2,-7.5],sh:[3,-10.5],hd:[6.2,-13.4,0],lb:[-5,-4.5,-8.5,-1.5],lf:[1,-4.5,-2.5,-2],ab:[7,-11,11,-12],af:[7,-9.5,11.5,-11]},
  dive1:{hip:[-4,-5.5],sh:[2.5,-6.6],hd:[6,-9.2,0],lb:[-8,-6.6,-12,-7.6],lf:[-8,-4.4,-12.5,-4],ab:[8,-7.4,13.5,-8],af:[8,-5.6,13.5,-6.8]},
  dive2:{hip:[-4,-2.6],sh:[2.4,-3],hd:[6,-6,0],lb:[-8,-2.4,-11.5,-5.4],lf:[-8,-1.4,-12.5,-1],ab:[7.5,-3.4,12.5,-3],af:[7.5,-1.6,13,-1.6]},
  // brought down on his front, the ball tucked under him
  face:{hip:[-4,-2.6],sh:[2.4,-3],hd:[6,-6,0],lb:[-8,-2.4,-11.5,-4.4],lf:[-8,-1.4,-12.5,-1],ab:[5,-1.4,8,-1],af:[4.5,-.8,6.5,-.8]},
  // tackled: sat down, flat
  fall:{hip:[-1,-3],sh:[-5,-6.8],hd:[-6.6,-10.4,0],lb:[3,-5.5,6.5,-2.5],lf:[3,-4.5,7.5,-4.5],ab:[-8,-4,-8.5,-1],af:[-2,-6,1,-6.5]},
  back:{hip:[0,-2.6],sh:[-6,-2.8],hd:[-10,-3.6,3],lb:[4,-5,6.5,-1],lf:[4,-2.4,8.5,-1.4],ab:[-5,-1,-2,0],af:[-4,-3.4,0,-4]},
  // giving himself up: feet first, sitting back, one leg tucked under, the ball held in
  slide:{hip:[-1,-2.4],sh:[-4.4,-7.4],hd:[-4.6,-11.4,0],lb:[4,-4.6,1.5,-1],lf:[5,-2.8,11,-1.6],ab:[-7.4,-4.4,-8,-1],af:[-1.5,-5.4,1.5,-5]},
  // getting up on hands and knees
  crawl:{hip:[-3,-5],sh:[2.5,-6.6],hd:[6,-8.6,0],lb:[-2,-1,-6,-.4],lf:[-3,-1,-7,-.4],ab:[3.5,-3.5,4.5,0],af:[2.5,-3.5,3,0]},
  // defender wrapping up
  wrap:{hip:[-2.5,-5.5],sh:[2.5,-9],hd:[5,-12.4,0],lb:[-6,-4.2,-8.5,-.5],lf:[0,-3.4,-2.5,0],ab:[6.5,-9.5,10.5,-9],af:[6.5,-7.6,10,-6.6]},
  three:{hip:[-2.5,-7],sh:[2.8,-7.6],hd:[6,-9.8,0],lb:[-4,-3.6,-5.5,0],lf:[0,-3.8,-1.5,0],ab:[1,-5.6,0,-4.6],af:[4.4,-4,5,0]},
  // the line: set, punch, drive, and for the rusher a chop and a swim. The sleeve is a shade darker so the hands read in the pile
  set:{hip:[-1.6,-5.6],sh:[.4,-10.4],hd:[1.6,-14.2,0],lb:[-4,-3.2,-4.6,0],lf:[1.6,-3.2,2,0],ab:[2.4,-8,4.6,-10.4],af:[3,-7.4,5.6,-9.6]},
  punch:{hip:[-2,-5.6],sh:[1.4,-10],hd:[2.8,-13.8,0],lb:[-5,-3.4,-6.6,0],lf:[1.2,-3.2,1.4,0],ab:[5,-10.4,8.6,-11.4],af:[5,-8.6,8.8,-9.6]},
  drive:{hip:[-3,-5.4],sh:[1.8,-8.8],hd:[4,-12.4,0],lb:[-6,-4,-9,-.4],lf:[-.4,-2.8,-2,0],ab:[5,-8.4,8,-9.4],af:[5,-7,8,-8]},
  chop:{hip:[-1.6,-5.8],sh:[1,-10.6],hd:[2.4,-14.4,0],lb:[-4.6,-3.4,-6,0],lf:[1.6,-3.4,2.2,0],ab:[4.6,-9.4,7.6,-8],af:[4,-14.4,7.6,-16.4]},
  swim:{hip:[-1,-6.2],sh:[1.8,-11],hd:[2.2,-14.8,0],lb:[-4,-3.6,-6,0],lf:[2.2,-3.6,3.4,0],ab:[4.8,-8,7,-6],af:[3.4,-16.4,8,-18.4]}
};
const HANDS={dive0:[12.5,-12,-.2],dive1:[15,-7.6,0],dive2:[14.5,-2.6,0],face:[6.4,-2.4,0],fall:[0,-6.6,-.4],back:[-1.5,-4.6,.3],slide:[.8,-6,-.2],crawl:[4.6,-1,0],wrap:[3,-7,-.4]};
function helmet(put,h,tr,sk,q,cx,cy){const T=(c,a,b,w,g)=>{for(let i=0;i<w;i++)for(let j=0;j<g;j++){let u=a+i-4.5,v=b+j-3;for(let n=0;n<q;n++)[u,v]=[-v,u];put(c,Math.round(cx+u-.01),Math.round(cy+v-.01),1,1);}};
  T(h,1,0,7,6);T(h,0,1,9,4);T(tr,4,0,2,3);T(sk,6,3,2,2);T('#d8d8d8',8,3,2,1);T('#d8d8d8',8,5,2,1);T('#d8d8d8',9,3,1,3);}
// Men on their feet: one plain body that never bends, moved a pixel or two, with different legs and hands. Coordinates are the first version's 15 by 20 man.
const LEGS={0:[['p',4,13,3,4],['p',8,13,3,4],['s',4,17,2,1],['s',9,17,2,1],['k',4,18,3,2],['k',9,18,3,2]],
  1:[['p',3,13,4,3],['s',1,15,3,2],['k',0,16,3,2],['p',8,13,4,3],['s',11,15,2,2],['k',12,16,3,2]],
  2:[['p',5,13,5,3],['s',6,16,3,2],['k',6,18,4,2]],
  3:[['p',4,13,4,4],['s',3,16,2,2],['k',2,18,4,2],['p',7,13,4,2],['s',9,14,3,2],['k',11,14,2,3]],
  w:[['p',2,13,4,3],['p',9,13,4,3],['s',2,16,2,2],['s',11,16,2,2],['k',1,18,4,2],['k',11,18,4,2]],
  d:[['p',1,13,5,3],['p',7,13,4,4],['s',0,16,2,2],['s',8,17,2,1],['k',-2,18,4,2],['k',8,18,4,2]],
  h:[['p',1,12,5,3],['s',-1,11,2,3],['k',-3,10,2,3],['p',8,11,5,3],['s',12,11,3,2],['k',15,9,2,4]], // over a man: front leg out, back leg tucked
  k:[['p',4,13,3,4],['s',4,17,2,1],['k',4,18,3,2],['p',8,12,5,3],['s',12,10,3,2],['k',14,7,2,4]],
   n:[['p',2,16,4,3],['s',-1,18,3,1],['k',-3,17,2,3],['p',8,14,4,3],['s',10,17,2,1],['k',10,18,3,2]]};
const DOWNS=[['s',2,9,2,3],['s',11,9,2,3]];
// l legs, dx dy upper body, hx helmet, a hands in front, u behind, b ball in his hands: x, y
const UP={
  idle:{l:0,a:DOWNS,b:[10,9]},ready:{l:0,dy:1,a:DOWNS,b:[10,9]},hold:{l:0,a:[['s',10,8,3,2],['s',10,11,2,1]],b:[10,8]},
  jog0:{l:1,a:[['s',11,9,3,2],['s',1,8,2,2]],b:[10,8]},jog1:{l:2,a:DOWNS,b:[10,8]},jog2:{l:3,a:[['s',1,9,2,3],['s',10,10,2,2]],b:[10,8]},jog3:{l:2,a:DOWNS,b:[10,8]},
  cock:{l:0,u:[['j',0,5,4,3],['s',0,2,2,3]],a:[['s',11,8,3,2]],b:[-2,0]},whip:{l:1,a:[['j',11,3,2,4],['s',11,0,2,3],['s',2,9,2,3]]},thru:{l:1,dx:1,a:[['j',10,7,2,2],['s',12,8,3,2],['s',1,9,2,2]]},
  reach:{l:1,a:[['j',10,6,2,3],['s',12,6,3,2]],b:[13,4]},leap:{l:3,u:[['j',2,3,2,4],['s',2,0,2,3]],a:[['j',11,3,2,4],['s',11,0,2,3]],b:[9,-3]},yay:{l:0,u:[['j',2,3,2,4],['s',2,0,2,3]],a:[['j',11,3,2,4],['s',11,0,2,3]],b:[10,-3]},
  mesh:{l:0,a:[['s',10,9,5,2],['s',10,11,3,1]],b:[13,7]}, // the ball held out to the back
  kswing:{l:'k',dx:-1,a:[['s',12,9,3,2],['s',0,6,2,3]]},kjump:{l:3,u:[['j',2,3,2,4],['s',2,-1,2,4]],a:[['j',11,3,2,4],['s',11,-1,2,4]]}, // kicks: the leg swing, and the leap to block it
  hurdle:{l:'h',hx:1,a:[['s',10,9,3,2],['s',1,7,2,2]],b:[10,8]},
  hit:{l:1,dx:-2,hx:-1,a:[['s',12,8,2,2],['s',2,9,2,2]],b:[9,9]},knee:{l:'n',dy:3,a:DOWNS,b:[10,9]},juke:{l:'w',dy:1,a:[['s',0,9,3,2],['s',12,9,3,2]],b:[9,9]},
  // spinning off a hit: arms over the ball, on one foot halfway round
  spin0:{l:3,a:[['s',9,9,3,2]],b:[8,8]},spin1:{l:2,a:[['s',4,9,3,2],['s',8,9,3,2]],b:[5,8]}
};
['jog0','jog1','jog2','jog3'].forEach((k,i)=>{UP['run'+i]={...UP[k],hx:1};UP['aim'+i]={...UP[k],u:UP.cock.u,a:UP.cock.a,b:UP.cock.b};});
function poseArt(n,ball){const p=POSE[n],b=HANDS[n];return ball&&b?{...p,b}:{...p,b:null};}
function manArt(put,C,o,ball){const dx=o.dx||0,dy=o.dy||0,hx=dx+(o.hx||0),R_=(l,x,y)=>l.forEach(q=>put(C[q[0]],q[1]-7+x,q[2]-20+y,q[3],q[4]));
  R_(LEGS[o.l],0,0);if(o.u)R_(o.u,dx,dy);
  R_([['p',4,11,7,3]],Math.round(dx/2),dy);R_([['j',4,6,7,6],['j',3,6,9,3],['t',6,8,3,3],['t',3,8,1,1],['t',11,8,1,1]],dx,dy);
  R_([['h',4,0,7,6],['h',3,1,9,4],['t',7,0,2,3],['s',9,3,2,2]],hx,dy);[[11,3,2,1],[11,5,2,1],[12,3,1,3]].forEach(q=>put('#d8d8d8',q[0]-7+hx,q[1]-20+dy,q[2],q[3]));
  if(ball&&o.b){const x=o.b[0]-7+dx,y=o.b[1]-20+dy;put('#8f4a22',x,y+1,5,1);put('#9a5527',x+1,y,3,3);put('#fff',x+1,y+1,2,1);}
  if(o.a)R_(ball&&o.b&&o!==UP.spin0&&(o.a===DOWNS||o.a[0][1]===11&&o.l!==0||o.l===3)?[['s',10,o.b[1]+2,2,2]]:o.a,dx,dy);}
// Men who are low, flat or flying are drawn from the skeletons above, in the same flat colors.
function lowArt(put,C,o){const{h,j,p,tr,sk,dk,sl}=C;
  const limb=(x0,y0,x1,y1,w,col)=>{const m=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=m;i++)put(col,Math.round(x0+(x1-x0)*i/m-w/2),Math.round(y0+(y1-y0)*i/m-w/2),w,w);};
  const leg=g=>{const flat=Math.abs(g[3]-g[1])<Math.abs(g[2]-g[0])*.7;limb(g[2],g[3]-1.5,g[0],g[1],2,sk);limb(o.hip[0],o.hip[1]+.5,g[0],g[1],3,p);if(flat)put(dk,Math.round(g[2]-1),Math.round(g[3]-3),2,3);else put(dk,Math.round(g[2]-1),Math.round(g[3]-2),4,2);};
  const arm=g=>{const s=[o.sh[0],o.sh[1]+1];limb(g[0],g[1],g[2],g[3],2,sk);limb(s[0],s[1],g[0],g[1],3,sl);put(sk,Math.round(g[2]-1),Math.round(g[3]-1),3,2);};
  arm(o.ab);leg(o.lb);leg(o.lf);
  limb(o.hip[0],o.hip[1],o.hip[0]+(o.sh[0]-o.hip[0])*.2,o.hip[1]+(o.sh[1]-o.hip[1])*.2,5,p);
  limb(o.hip[0]+(o.sh[0]-o.hip[0])*.55,o.hip[1]+(o.sh[1]-o.hip[1])*.55,o.sh[0],o.sh[1]+1,7,j);put(j,Math.round(o.sh[0]-4),Math.round(o.sh[1]-1),9,4);
  const mx=o.hip[0]+(o.sh[0]-o.hip[0])*.68,my=o.hip[1]+(o.sh[1]-o.hip[1])*.68;put(tr,Math.round(mx-1),Math.round(my),3,3);
  helmet(put,h,tr,sk,o.hd[2],o.hd[0],o.hd[1]);
  const pig=()=>{const[bx,by,an]=o.b,ux=Math.cos(an),uy=Math.sin(an);limb(bx-ux*2,by-uy*2,bx+ux*2,by+uy*2,2,'#8a4a20');limb(bx-ux,by-uy,bx+ux,by+uy,3,'#9a5527');put('#fff',Math.round(bx-1),Math.round(by-1),2,1);};
  if(o.b)pig();arm(o.af);}
// the dark outline around a finished drawing
function inkOf(c){const w=c.width,h=c.height,q=document.createElement('canvas');q.width=w;q.height=h;const y=q.getContext('2d');[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>y.drawImage(c,d[0],d[1]));y.globalCompositeOperation='source-in';y.fillStyle='#14100c';y.fillRect(0,0,w,h);y.globalCompositeOperation='source-over';y.drawImage(c,0,0);return q;}
// h helmet, j jersey, p pants, tr trim, sk skin. Drawn once, then kept.
let SPN=0;
function poseSprite(h,j,p,tr,sk,n,ball){const key=h+j+p+tr+sk+n+(ball?'b':'');if(SPR[key])return SPR[key];if(++SPN>3000){for(const k in SPR)delete SPR[k];SPN=1;}
  const c=document.createElement('canvas');c.width=PW;c.height=PH;const x=c.getContext('2d'),dk='#1a1712';const put=(cl_,a,b,w,q)=>{x.fillStyle=cl_;x.fillRect(PX+a,PY+b,w,q);};
  if(UP[n])manArt(put,{h,j,p,t:tr,s:sk,k:dk},UP[n],ball);else lowArt(put,{h,j,p,tr,sk,dk,sl:/set|punch|drive|chop|swim/.test(n)?shade(j,.84):j},poseArt(n,ball));
  return SPR[key]=inkOf(c);}
// The officials face you: cap, striped shirt, white pants. arms: 'down', 'up' (good), 'out' and 'in' (no good, swept wide and crossed low).
function refSprite(sk,arms){const key='ref'+sk+arms;if(SPR[key])return SPR[key];const c=document.createElement('canvas');c.width=PW;c.height=PH;const x=c.getContext('2d'),B='#16130f',Wh='#f7f4ea',put=(a,l,t,w,h)=>{x.fillStyle=a;x.fillRect(PX+l,PY+t,w,h);};
  put(B,-5,-2,4,2);put(B,1,-2,4,2);put(Wh,-4,-9,3,7);put(Wh,1,-9,3,7);put(Wh,-4,-10,8,3);put(B,-5,-11,10,1);
  for(let i=0;i<5;i++)put(i%2?B:Wh,-5+i*2,-18,2,7);
  put(sk,-3,-23,6,5);put(B,-2,-21,1,1);put(B,1,-21,1,1);put(B,-3,-27,6,3);put(Wh,-3,-25,6,1);put(B,-4,-24,8,1);
  [-1,1].forEach(e=>{const at=(a,u,v,w,h)=>put(a,e>0?u:-u-w,v,w,h);
    if(arms==='up'){for(let i=0;i<5;i++)at(i%2?B:Wh,5,-18-i*2,3,2);at(sk,5,-31,3,5);}
    else if(arms==='out'){for(let i=0;i<4;i++)at(i%2?B:Wh,5+i*2,-18,2,3);at(sk,13,-18,4,3);}
    else if(arms==='in'){at(Wh,5,-18,2,3);at(B,4,-15,3,2);at(Wh,2,-13,3,2);at(sk,-3,-11-(e>0?1:0),5,2);}
    else{for(let i=0;i<3;i++)at(i%2?B:Wh,5,-18+i*2,2,2);at(sk,5,-12,2,3);}});
  return SPR[key]=inkOf(c);}
// The title, the kicks and the replay booth use the same men, cut to the old 20 by 24 frame. 0 standing, 1 to 3 running, 4 arms up.
function sprite(h,j,p,tr,sk,fr){const key='s'+h+j+p+tr+sk+fr;if(SPR[key])return SPR[key];const s=poseSprite(h,j,p,tr,sk,['idle','jog0','jog1','jog2','whip'][fr]||'idle');const c=document.createElement('canvas');c.width=20;c.height=24;c.getContext('2d').drawImage(s,10-PX,22-PY);return SPR[key]=c;}
// ---- drawing the men ----
// Reads the game and never changes it: what is happening to a man picks his pose. a.pz keeps what the drawing needs to remember between pictures.
const clockT=()=>L.t+(L.st==='dead'?L.dt||0:0);
const holds=a=>L.st!=='pre'&&L.st!=='air'&&(L.st==='dead'&&L.res.t==='int'?a===L.res.by:a===L.car&&!(L.st==='dead'&&['fum','inc'].includes(L.res.t)));
const lineMan=a=>a.p.pos==='OL'||a.p.pos==='DL';
function getUp(r){return r>.32?'dive2':r>.15?'crawl':'knee';}
// Two linemen locked up: every beat one of them punches, chops or drives, and the pair rocks with the shove.
function fightPose(a,q){const e=a.eng,o=a.side==='O'?a:e,z=o.pz=o.pz||{};if(z.sd==null)z.sd=Math.random()*9;const t=clockT()*2.3+z.sd,i=Math.floor(t),f=t-i,b=(i*7+Math.floor(z.sd*10))%4,toD=Math.sign(e.x-a.x)*(a===o?1:-1)||1;
  q.f=Math.sign(e.x-a.x)||q.f;const win=b%2?1:-1,hit=Math.sin(Math.min(1,f*2.2)*Math.PI);q.ox=toD*win*hit*.16-q.f*.3;q.oy=Math.sin(t*2.1+z.sd)*.05;
  if(a===o)q.n=b===2&&f<.3?'set':b%2&&f<.4?'punch':b===0&&f<.45?'chop':'drive';
  else q.n=a.mc>L.t+.15?'swim':b===1?(f<.45?'chop':'punch'):b===3&&f<.35?'chop':b===2&&f<.4?'punch':'drive';
  if(hit>.9&&L.st!=='dead'&&Math.random()<.05)L.parts.push({x:a.x-q.f*.7,y:a.y+.1,vx:-q.f*1.6,vy:-1,t:.22,c:M.wx.t==='snow'?'#eef4f4':'#6b5a34'});}
const slideW=e=>{const k=Math.min(1,e/L.res.sT);return 1-(1-k)*(1-k);}; // how much of his slide is behind him
function poseOf(a){const z=a.pz=a.pz||{},T=clockT(),dead=L.st==='dead',e=dead?L.dt||0:0,ball=holds(a)&&!L.bw,v0=Math.hypot(a.vx,a.vy);
  if(!z.f||Math.abs(a.vx)>1.2||a.dive>0)z.f=a.face;const q={n:'idle',ball,f:z.f,ox:0,oy:0,up:0,rot:0,flat:0};
  // --- in the air and on the ground ---
  const dv=a.dive>0?a.dive-e:0;
  if(a.dive>0&&!z.d){z.d=1;z.d0=a.dive;z.s=0;}
  if(z.d){if(Math.abs(a.dx)>.2)q.f=Math.sign(a.dx);q.rot=diveRot(a);}
  if(a.dive>0&&dv>0){const k=1-dv/z.d0;q.n=k<.28?'dive0':'dive1';q.up=Math.sin(Math.min(1,k*1.05)*Math.PI)*.5;q.flat=k>.28;if(e){const v=a===L.car?carV(a):leapV(a);q.ox=a.dx*v*e;q.oy=a.dy*v*e;}return q;}
  if(z.d&&!z.g){z.g=T;for(let i=0;i<7;i++)L.parts.push({x:a.x+(a.dx||0)*.8,y:a.y+.1,vx:(a.dx||0)*3+(Math.random()-.5)*4,vy:-Math.random()*3,t:.28,c:M.wx.t==='snow'?'#eef4f4':i%3?'#6fae5c':'#6b5a34'});}
  const ranIn=dead&&L.res.t==='lost'&&L.res.back!=null&&L.res.x<=0,scored=dead&&(L.res.t==='td'||ranIn)&&a===L.car,down=dead&&a===L.car&&!scored&&L.res.t!=='oob';
  if(z.d&&dead){const g=T-z.g,c=a.dive>0?a.dive*(a===L.car?carV(a):leapV(a)):0,sl=c+.75*(1-Math.exp(-g*7));q.ox=(a.dx||0)*sl;q.oy=(a.dy||0)*sl;if(a!==L.car||scored)q.rot*=Math.exp(-g*5);
    if(a===L.car&&!scored||g<.55){q.n='dive2';q.flat=1;return q;}if(g<.85){q.n=g<.7?'crawl':'knee';q.rot=0;return q;}q.rot=0;}
  else if(down&&L.res.slide){q.n='slide';q.flat=1;q.oy=L.res.sy*slideW(e); // onSpot() slides him along until the ball is on the spot
    if(e<L.res.sT*.8&&v0>3&&Math.random()<.5)L.parts.push({x:a.x+q.ox+q.f*.9,y:a.y+q.oy+.1,vx:q.f*2+(Math.random()-.5)*3,vy:-Math.random()*2.4,t:.28,c:M.wx.t==='snow'?'#eef4f4':Math.random()<.6?'#6fae5c':'#6b5a34'});return q;}
  else if(down&&(L.res.knee||L.res.fair)){const k=1-Math.exp(-e*6);q.ox=a.vx*.12*k;q.oy=a.vy*.12*k;q.f=1;q.n=e<.14?'reach':L.res.knee&&e>.26?'knee':e<.5&&v0>1?'jog'+Math.floor(e*9)%4:'hold';return q;} // nobody hit him: a knee in the end zone, or standing with a fair catch
  else if(down){const by=L.res.by,S=L.res.x-a.x,on=S>=1.3||S>=.9&&by&&(by.x-a.x)*q.f<0;q.ox=a.vx*.07*(1-Math.exp(-e*8));q.oy=a.vy*.07*(1-Math.exp(-e*8));if(on)q.n=e<.1?'hit':S>=2.1?'dive2':'face';else q.n=e<.1?'hit':e<.22?'fall':'back';q.flat=e>.2;return q;}
  else if(dead&&a===L.res.by&&['tackle','sack','fum'].includes(L.res.t)&&L.car){const c=L.car;q.f=Math.sign(c.x-a.x)||q.f;const w=1-Math.exp(-e*9);q.ox=(c.x-a.x)*.35*w;q.oy=(c.y-a.y)*.35*w;if(e<.2){q.n='wrap';return q;}if(e<.95){q.n=e<.6?'dive2':e<.78?'crawl':'knee';q.flat=e<.6;return q;}if(L.res.t==='sack'){q.n='yay';q.up=Math.abs(Math.sin(e*8))*.6;return q;}}
  const st=a.stun-e;
  if(st>.05){if(!z.s){z.s=st;z.sk=z.d?'prone':a.side==='O'?'back':'miss';}const el=z.s-st;if(z.sk==='back')q.n=el<.1?'hit':el<.2?'fall':st>.26?'back':'knee';else if(z.sk==='miss'&&el<.14)q.n='wrap';else q.n=getUp(st);q.flat=q.n==='dive2'||q.n==='back';if(!q.flat)q.rot=0;else q.rot*=.4;return q;}
  z.s=0;if(!dead){z.d=0;z.g=0;}q.rot=0;
  if(a.hur>0&&!dead){const k=1-a.hur/hurOf(a).t;q.n=k<.14||k>.86?'jog0':'hurdle';q.up=Math.sin(k*Math.PI)*1.15;return q;}
  // --- after the whistle everyone coasts to a stop ---
  let v=v0,an=a.an;if(dead){const k=1-Math.exp(-e*4.5);q.ox+=a.vx*.22*k;q.oy+=a.vy*.22*k;an+=v0*.22*k*2.1;v=v0*(1-k);
    const won=L.res.t==='td'?(L.car?L.car.side:'O'):L.res.t==='int'||ranIn?'D':'',star=L.res.t==='td'?L.car:L.res.by;
    if(won===a.side&&star&&e>.35&&(a===star||Math.hypot(a.x-star.x,a.y-star.y)<13)){q.n='yay';q.up=Math.abs(Math.sin(e*8+(a===star?0:a.an)))*(a===star?1.1:.6);return q;}}
  if(L.st==='pre'){q.n=v>.7?runName(an,v):lineMan(a)?'three':'ready';return q;}
  if(L.ret&&L.fc&&a===L.rt&&L.st==='punt'&&L.t-L.fc<.9){q.n=Math.sin(L.t*16)>0?'whip':'leap';return q;} // waving for a fair catch
  // --- contact ---
  if(L.grab&&!dead){const{c,d}=L.grab,sh_=Math.sin(L.t*31)*.05;if(a===d){q.f=Math.sign(c.x-a.x)||q.f;q.n='wrap';q.ox=(c.x-a.x)*.2+sh_;return q;}if(a===c){q.n='jog'+Math.floor(L.t*8)%4;q.rot=.2;q.ox=sh_;return q;}} // wrapped up, legs still driving
  if(a.eng&&!dead){fightPose(a,q);return q;}
  if(a.gth>L.t&&!dead){q.n='wrap';return q;} // about to dive
  if(a.side==='D'&&(a.imm>.98||a.brst>L.t+.85)&&!dead){q.n='swim';return q;}
  if(a.side==='O'&&a!==L.car&&a.cd>1.08&&a.slow>0&&!dead){q.n='hit';return q;}
  // --- passer ---
  if(a===L.qb&&a.anT){q.f=L.air&&L.air.tx<a.x-1?-1:1;q.n=L.air&&L.air.toss?'mesh':a.anT>.25?'whip':'thru';return q;}
  if(a===L.qb&&riding()){const r=L.rb,sell=L.play.sell&&L.t<giveAt(L.play)-.3;q.f=sell||r.x>a.x-.2?1:-1;q.n=sell?'cock':v>.9?runName(a.vx*q.f<0?-an:an,v):L.t>.2?'mesh':'hold';return q;} // turned to the back, the ball held out. On a draw he shows pass first
  if(a===L.qb&&mesh()&&(L.t>.25||L.play.sell)){q.f=1;q.n=L.play.sell&&!L.early&&L.t<rpoAt()-.12?'cock':'mesh';return q;}
  if(a===L.qb&&L.st==='qb'){if(a.vx<4)q.f=1;if(AIM&&AIM.on){q.f=AIM.tx<a.x-1?-1:1;q.n=v>.7?'aim'+runName(a.vx*q.f<0?-an:an,0).slice(3):'cock';return q;}q.n=v>.7?runName(a.vx<0&&q.f===1?-an:an,v):'hold';return q;}
  // --- ball in the air ---
  if(a.leap>0&&!dead){const k=1-a.leap/HIGH.t;q.n=a.lz>HIGH.reach?'leap':'reach';q.up=a.lz>HIGH.reach?Math.sin(Math.min(1,k)*Math.PI)*cl((a.lz-HIGH.reach)*1.3,.35,1.1):0;if(ball&&k>.75)q.n='hold';return q;} // going up for a ball thrown past him
  if(L.st==='air'&&L.air.jg===a){q.n='reach';q.rot=Math.sin(L.t*13)*.1;q.up=.12*Math.abs(Math.sin(L.t*9));return q;} // juggling it
  if(L.st==='air'){const g=L.air,left=g.T-g.t,d=Math.hypot(a.x-g.tx,a.y-g.ty);if(left<.3&&d<2.5&&(a===L.tgt||a.side==='D')){q.n=g.lob||a.ply?'leap':'reach';if(q.n==='leap')q.up=(1-left/.3)*.45;if(Math.abs(g.x0-a.x)>1&&v<3)q.f=Math.sign(g.x0-a.x);return q;}}
  if(ball&&L.caught===a){if(z.c==null)z.c=T;if(T-z.c<.13){q.n='reach';return q;}}
  if(a.stut>0&&!dead){q.n='jog'+Math.floor(an)%4;q.rot=-.1;if(Math.random()<.3)L.parts.push({x:a.x+q.f*.3,y:a.y+.1,vx:q.f*2.5+(Math.random()-.5)*2,vy:-Math.random()*2,t:.24,c:M.wx.t==='snow'?'#eef4f4':'#6b5a34'});return q;} // the stutter step: quick feet, leaning back
  if(a.ob&&a.juke>0){q.n='run'+Math.floor(L.t*14)%4;q.rot=a.dy*.35;return q;} // running out of bounds
  if(a.bit>L.t&&L.st==='qb'){q.n='juke';q.rot=-.12;return q;} // caught flat-footed by a double move
  if(a.spin>0&&!dead){const c=Math.cos((1-a.spin/SPIN.t)*Math.PI*2);q.n=Math.abs(c)>.6?'spin0':'spin1';q.sq=(c<0?-1:1)*Math.max(.62,Math.abs(c));q.rot=a.sd*.14;return q;} // once around
  if(a.juke>0||a.cut>L.t){q.n='juke';q.rot=(a.juke>0?a.dy:a.cy||0)*.3;return q;}
  const bp=a.side==='D'&&L.st==='qb'&&a.vx>0&&v<4.8&&a.p.pos!=='DL';if(bp)q.f=-1; // backpedal, eyes on the passer
  q.n=v>.7?runName(bp?-an:an,v):dead?'idle':lineMan(a)?'set':'ready';return q;}
function runName(an,v){return(v>6?'run':'jog')+(((Math.floor(an)%4)+4)%4);}
// The ball a man is carrying: its two ends and its height in the picture, in pixels from his feet.
const PXY=3.1/24, ballIn=n=>{const u=UP[n],h=HANDS[n];return u?u.b?[u.b[0]-7+(u.dx||0),u.b[0]-2+(u.dx||0),18.5-u.b[1]-(u.dy||0)]:null:h?[h[0]-3,h[0]+3,-h[1]]:null;};
// Keeps the picture and the call the same: a lean turns him about the ball, and once the play is over he comes to rest with the front of the ball exactly on the spot.
function onSpot(a,q){const b=ballIn(q.n);if(!b)return;const f=q.f*(q.sq||1),lean=f*b[2]*Math.sin(q.rot)*PXY;
  if(L.st==='dead'&&a===L.car&&['tackle','sack','oob','td'].includes(L.res.t)){const w=L.res.slide?slideW(L.dt||0):1-Math.exp(-(L.dt||0)*9),to=L.res.x-a.x-f*(f>0?b[1]:b[0])*Math.cos(q.rot)*PXY;
    if(L.res.t!=='td')q.ox=to*w;else if(q.ox<to+.2)q.ox+=(to+.2-q.ox)*w;}
  q.ox-=lean;}
function drawAgent(a){const s=cam.s,home=(a.user?M.home!==0:M.home===0),ti=a.user?G.me:M.opp,big=(lineMan(a)?1.13:1)*(!a.user&&foe('giant')&&lineMan(a)?1.45:1),h=s*3.1*big,u=h/24;
  const q=poseOf(a);if(q.ball)onSpot(a,q);const x=sx(a.x+q.ox),y=sy(a.y+q.oy);
  X.fillStyle='#0004';X.beginPath();X.ellipse(x,y+s*.15,s*(q.flat?1.35:.7)*big,s*.3,0,0,7);X.fill();
  const hot=M.hot[a.p.id];
  if((a===L.me||a===L.m2)&&!M.auto&&M.phase!=='coach'){X.strokeStyle=duo()?SEATC[a===L.me?seatOff():seatDef()]:'#fff';X.lineWidth=duo()?4.5:2.5;X.beginPath();X.ellipse(x,y+s*.15,s*1.05,s*.5,0,0,7);X.stroke();}
  if(isStar(a.p)||hot){X.strokeStyle=hot?'#ff6a2b':'#ffd84a';X.lineWidth=2;X.beginPath();X.ellipse(x,y+s*.15,s*.82,s*.38,0,0,7);X.stroke();if(hot&&R()<.25)L.parts.push({x:a.x+gs()*.3,y:a.y-1,vx:0,vy:-2.4,t:.4,c:pick(['#ff6a2b','#ffd84a'])});}
  if(a.spin>0&&L.st!=='dead'){const w=a.sd*dir(),k=(1-a.spin/SPIN.t)*Math.PI*2*w;X.strokeStyle='#ffffffcc';X.lineWidth=3;X.beginPath();X.ellipse(x,y-s*.5,s*1.15,s*.5,0,k-w*2.2,k,w<0);X.stroke();}
  const P_=pal(ti,home),im=poseSprite(P_[0],P_[1],P_[2],P_[3],SKIN[a.p.sk],q.n,q.ball);
  X.save();X.translate(x,y-q.up*s);X.scale(q.f*dir()*(q.sq||1),1);if(q.rot)X.rotate(q.rot);X.drawImage(im,-PX*u,-PY*u,PW*u,PH*u);X.restore();}
// ---- the ball ----
// One ball for passes and kicks, in the same chunky pixels as the men (Sam: not too realistic, not too pointed). l light, m middle, d dark, w stripe.
// roll turns it about its long axis: the laces slide over the side you see and away, so a spiral reads as a spiral.
const PIG=['....lllll....','..wlllllllw..','.mwmmmmmmmwm.','mmwmmmmmmmwmm','.mwmmmmmmmwm.','..wdddddddw..','....ddddd....'],PIGC={l:'#b06a38',m:'#96542a',d:'#74391a',w:'#f4f1e6'};
// Sam picked this one for every use. The outline grows with the ball, so it looks the same on the ground, in the air and on a big screen.
function leather(r,out,roll){const u=r*2/13,at=(i,j,w,h,o)=>X.fillRect((i-6.5)*u-o,(j-3.5)*u-o,w*u+o*2,h*u+o*2),each=f=>PIG.forEach((q,j)=>{for(let i=0;i<13;){const c=q[i];let n=i+1;while(n<13&&q[n]===c)n++;if(c!=='.')f(c,i,j,n-i);i=n;}});
  out=Math.max(out,r*.17);X.fillStyle='#14100c';each((c,i,j,n)=>at(i,j,n,1,out));each((c,i,j,n)=>{X.fillStyle=PIGC[c];at(i,j,n,1,.25);});
  if(Math.cos(roll)>-.1){const y=3+Math.round(Math.sin(roll)*2);X.fillStyle='#fff';at(4,y,5,1,0);if(Math.abs(y-3)<2)[4,6,8].forEach(i=>at(i,y-1,1,3,0));}}
function pigskin(x,y,r,an,spin){X.save();X.translate(x,y);X.rotate(an);leather(r*1.05,Math.max(1.3,r*.16),spin);X.restore();}
// Snap, handoff and toss: the ball travels between the two men instead of jumping.
function ballWatch(){if(L.st==='pre'||L.st==='air'||L.st==='dead'&&!L.bw){L.bc=null;if(L.st!=='dead')L.bw=null;return;}const c=L.car;if(!c){L.bw=null;return;}
  if(c!==L.bc){const f=L.bc;if(f)L.bw={x:f.x,y:f.y,z:.9,t:L.t,T:L.play.toss?.26:.12};else if(L.st==='qb'&&L.t<.15)L.bw={x:M.los-.7,y:CY,z:.4,t:L.t,T:Math.abs(c.x-M.los)>3?.24:.1};L.bc=c;}
  if(L.bw&&clockT()-L.bw.t>=L.bw.T)L.bw=null;}
function drawBall(){const b=L.ball,s=cam.s,LF=.85,r=s*.62;
  if(L.ret&&L.st!=='run'&&L.st!=='back'&&!(L.st==='dead'&&L.res.back!=null)){puntBallArt(b,s,r);return;}
  if(L.st==='pre'){pigskin(sx(b.x-.7),sy(b.y)-b.z*s*.5,r,0,-.6);return;}
  if(L.st==='air'){const g=L.air,dx=g.tx-g.x0,dy=g.ty-g.y0,k=cl(((b.x-g.x0)*dx+(b.y-g.y0)*dy)/(dx*dx+dy*dy||1),0,1),t=k*g.T;
    // leaves from the hand above the helmet and arrives at the hands, same path in between
    const lift=q=>g.toss||g.jg?0:.95*Math.max(0,1-q*4)+.6*Math.max(0,q*5-4),zAt=q=>(g.toss?.9+.1*q:g.jg?1.6:1.5-.5*q)+4*g.pk*q*(1-q)+lift(q),at=q=>[sx(g.x0+dx*q),sy(g.y0+dy*q)-zAt(q)*s*LF];
    const z=b.z+lift(k),x=sx(b.x),gy=sy(b.y),y=gy-z*s*LF,f=1/(1+z*.09);X.fillStyle='rgba(0,0,0,'+(.42*f+.06)+')';X.beginPath();X.ellipse(x,gy,s*.5*(.6+f*.4),s*.2*(.6+f*.4),0,0,7);X.fill();
    X.lineCap='round';for(let i=1;i<=7;i++){const q0=k-i*.055/g.T,q1=q0+.055/g.T;if(q0<0)break;const A=at(q0),B=at(q1);X.strokeStyle='rgba(255,255,255,'+(.34*(1-i/8))+')';X.lineWidth=s*.3*(1-i/9);X.beginPath();X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.stroke();}X.lineCap='butt';
    // the nose follows the path it flies on the screen: up, over the top, down
    const kk=cl(k,.04,.96),A=at(kk-.03),B=at(kk+.03);pigskin(x,y,r*(1+Math.min(.3,z*.022)),Math.atan2(B[1]-A[1],B[0]-A[0])+Math.sin(t*23)*(g.lob?.06:.025),t*(g.lob?17:23));return;}
  if(L.bw){const w=L.bw,c=L.car,k=cl((clockT()-w.t)/w.T,0,1),x=w.x+(c.x-w.x)*k,y=w.y+(c.y-w.y)*k,z=w.z+(1.1-w.z)*k+Math.sin(k*Math.PI)*(w.T>.2?.5:.1);pigskin(sx(x),sy(y)-z*s*LF,r,Math.atan2((c.y-w.y),(c.x-w.x)*dir()),k*9);return;}
  if(L.st!=='dead'||!['inc','fum'].includes(L.res.t))return;
  // loose: drops, bounces off its point and rolls out
  const e=L.dt||0,g=L.air,m=L.res.t==='inc'&&g?Math.hypot(g.tx-g.x0,g.ty-g.y0)||1:0,ux=m?(g.tx-g.x0)/m:-.5,uy=m?(g.ty-g.y0)/m:.6,z0=Math.max(.2,b.z),tf=Math.sqrt(z0/5),o=2.4*(1-Math.exp(-e*1.7)),n=e-tf,z=n<0?z0-5*e*e:Math.exp(-n*2.6)*Math.abs(Math.sin(n*8))*.95,x=sx(b.x+ux*o),y=sy(b.y+uy*o);
  X.fillStyle='#0005';X.beginPath();X.ellipse(x,y,s*.45,s*.18,0,0,7);X.fill();pigskin(x,y-z*s*LF-s*.12,r,11*(1-Math.exp(-e*1.5)),.4);}
// ---- the crowd ----
// Drawn in yards like the field, so it pans and zooms with it. Four pictures of the same fans: in each a different few are on their feet, and a second set where most of the stand is up.
const CRW=26,CRH=9.75,FAN=8; // one tile in yards, and one fan in pixels
function crowd(){const h=TEAMS[M.home===1?G.me:M.opp],fans=[];for(let r=0;r<8;r++)for(let i=0;i<32;i++)fans.push({x:i*FAN+(r%2)*4,y:r*12+2,c:pick([h.c1,h.c1,h.c2,'#e9e3d0','#6b5a48','#38506b']),s:pick(SKIN),p:Math.floor(Math.random()*4),q:Math.random()<.35});
  const art=(f,loud)=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#20281f';x.fillRect(0,0,256,96);
    fans.forEach(a=>{const up=loud?(a.p+f)%4<2:a.q&&a.p===f,y=a.y-(up?2:0);[a.x,a.x-256].forEach(X_=>{x.fillStyle=a.c;x.fillRect(X_,y+5,6,8);x.fillStyle=a.s;x.fillRect(X_+1,y,4,5);if(up){x.fillRect(X_-1,y-(loud?1:-3),1,6);x.fillRect(X_+6,y-(loud?1:-3),1,6);}});});return c;};
  CROWD=art(0,0);CROWD.set=[0,1].map(l=>[0,1,2,3].map(f=>art(f,l)));return CROWD;}
// Loud for a score, a pick, a sack or a long run by the home side. Both sides cheer on a neutral field.
function crowdLoud(){if(!L||L.st==='pre'||L.st==='qb'||L.st==='air')return 0;const d=L.st==='dead',t=d&&L.res.t,m=d?t==='int'||t==='sack'?L.res.by:t==='td'||L.res.x-M.los>14?L.car:null:L.car&&L.car.x-M.los>12?L.car:null;return m&&(M.home>1||m.user===(M.home===1))?1:0;}
function drawCrowd(top,bot){const C=CROWD||crowd(),s=cam.s,l=crowdLoud(),im=C.set[l][Math.floor(performance.now()/(l?130:420))%4],w=CRW*s,h=CRH*s,o=sx(0);let x=o-Math.ceil(o/w)*w;for(;x<W;x+=w){const a=Math.round(x),b=Math.round(x+w)-a;for(let y=top;y>0;y-=h)X.drawImage(im,a,y-h,b,h+.5);for(let y=bot;y<H;y+=h)X.drawImage(im,a,y,b,h+.5);}}
// ---- punts ----
// The ball hangs high over the field, so its shadow and the ring show where it is really going. The ring closes as it comes down.
function puntBallArt(b,s,r){if(L.st==='dead'&&['fair','td','tackle','oob','tb'].includes(L.res.t)&&L.car)return;const PF=.72,x=sx(b.x),gy=sy(b.y),y=gy-b.z*s*PF-s*.12,f=1/(1+b.z*.09);X.fillStyle='rgba(0,0,0,'+(.42*f+.1)+')';X.beginPath();X.ellipse(x,gy,s*.5*(.6+f*.4),s*.2*(.6+f*.4),0,0,7);X.fill();
  const g=L.fl;if(L.st==='punt'&&g.t>0&&g.at){const p=g.at(Math.max(0,g.t-.05)),q=g.at(Math.min(g.T,g.t+.05));X.lineCap='round';for(let i=1;i<=7;i++){const a=g.at(Math.max(0,g.t-i*.05)),c=g.at(Math.max(0,g.t-(i-1)*.05));X.strokeStyle='rgba(255,255,255,'+(.3*(1-i/8))+')';X.lineWidth=s*.3*(1-i/9);X.beginPath();X.moveTo(sx(a.x),sy(a.y)-a.z*s*PF);X.lineTo(sx(c.x),sy(c.y)-c.z*s*PF);X.stroke();}X.lineCap='butt';
    pigskin(x,Math.max(y,46),r*(1+Math.min(.7,b.z*.035)),Math.atan2(-(q.z-p.z)*PF+(q.y-p.y),(q.x-p.x)*dir()),g.t*21);return;}
  const o=L.ro;pigskin(x,y,r,o?o.t*9*(L.st==='dead'?0:1)+o.n*1.7:0,o?o.t*7:0);}
function drawPunt(){const g=L.fl,s=cam.s;if(L.st==='punt'){const lf=Math.max(0,g.T-Math.max(0,g.t)),x=sx(g.lx),y=sy(cl(g.ly,0,FW)),hot=lf<.6;X.strokeStyle=hot?'#ffd84a':'#ffffffcc';X.lineWidth=hot?5:3;X.beginPath();X.ellipse(x,y,s*(1.1+lf*1.5),s*(.6+lf*.8),0,0,7);X.stroke();X.fillStyle='#ffffff44';X.beginPath();X.ellipse(x,y,s*1.1,s*.6,0,0,7);X.fill();if(g.t>0)tag(g.oob?'Going out':lf.toFixed(1)+' s',x,y,s*-2,hot?'#ffd84a':'#fff',15,'O');
    const u=L.rt;if(u===L.me&&!M.auto&&!duo()){X.strokeStyle='#ffd84a';X.lineWidth=3;X.beginPath();X.ellipse(sx(u.x),sy(u.y)+s*.15,s*1.3,s*.65,0,0,7);X.stroke();label(lastN(u.p),sx(u.x),sy(u.y)-s*3.7,'#ffd84a',14);}}
  else if(L.st==='loose')tag(L.ro.muff||L.ko?'Loose ball!':L.ks===0?'Down it!':'',sx(L.ro.x),sy(L.ro.y),s*3.2,'#ffd84a',17,'O');}
