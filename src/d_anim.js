
// ---- player poses ----
// Every pose is a small skeleton (feet at 0,0, facing right, up is negative) drawn in chunky pixels, so a new pose is a line of numbers.
// hip, sh: ends of the body. hd: helmet x, y, quarter turns. ab/af: back and front arm (elbow x,y, hand x,y). lb/lf: back and front leg (knee, foot). b: ball x, y, angle.
const PW=60,PH=48,PX=28,PY=40;
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(v*k);return'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';};
function legAt(hx,hy,t,b){const kx=hx+4.3*Math.sin(t),ky=hy+4.3*Math.cos(t);return[kx,ky,kx+4.3*Math.sin(t-b),ky+4.3*Math.cos(t-b)];}
// One stride has eight pictures. k = 0 jog, 1 sprint. The body leans in and the knees come up with speed.
function runPose(i,k,ball){const f=i/8*Math.PI*2,A=.6+k*.35,ln=.12+k*.2,leg=q=>{const c=Math.cos(q);return legAt(0,0,A*Math.sin(q)+.12,.25+(c>0?c*(1.1+k*.5):0));};
  const l=leg(f),r=leg(f+Math.PI),low=Math.max(l[3],r[3]),air=Math.abs(Math.cos(f))<.5?0:k*.8,hy=-low-air-.6;[l,r].forEach(g=>{g[1]+=hy;g[3]+=hy;});
  const sx_=5.4*Math.sin(ln),sy_=hy-5*Math.cos(ln),arm=q=>{const t=-Math.sin(q)*(.8+k*.3),ex=sx_+3*Math.sin(t),ey=sy_+1+3*Math.cos(t);return[ex,ey,ex+3*Math.sin(t+1.5),ey+3*Math.cos(t+1.5)];};
  const p={hip:[0,hy],sh:[sx_,sy_],hd:[sx_+1.2+k*.6,sy_-3.8,0],lb:r,lf:l,ab:arm(f+Math.PI),af:arm(f)};if(ball){p.af=[sx_-.5,sy_+3.5,sx_+3,sy_+4];p.b=[sx_+2.6,sy_+3.4,-.5];}return p;}
const stand={hip:[0,-8],sh:[0,-13],hd:[1,-16.8,0],lb:[-2,-4,-2.6,0],lf:[2,-4,2.4,0],ab:[-3,-9.5,-2.5,-7],af:[3,-9.5,4,-7.5]};
const POSE={
  idle:stand,
  hold:{...stand,ab:[-1,-9,3,-9.5],af:[3,-8.5,5,-9.5],b:[5,-10,-.9]},
  // passer: ball by the ear, whip over the top, follow through
  cock:{...stand,sh:[-1,-12.4],hd:[0,-16.2,0],lb:[-3,-3.5,-4,0],lf:[3,-3.8,4,0],ab:[-4.5,-14,-4.5,-18],af:[3,-12,6.5,-13],b:[-5,-19.5,-.5]},
  whip:{...stand,sh:[1.2,-12.2],hd:[2.4,-16,0],lb:[-3,-4,-5,-.5],lf:[3,-3.6,4.5,0],ab:[2.5,-17,6.5,-19.5],af:[2,-9,-.5,-8]},
  thru:{...stand,sh:[2.4,-11.6],hd:[4,-15.2,0],lb:[-3,-4.5,-6,-2],lf:[3.4,-3.6,4,0],ab:[6,-11.5,7.5,-7.5],af:[1,-8.5,-2,-8]},
  // hands up for the ball, then hauling it in
  reach:{...stand,sh:[1.4,-12.2],hd:[1.8,-16,0],lb:[-2.6,-3.6,-5,-.4],lf:[2.6,-4,4,0],ab:[5,-14.5,8.5,-15.5],af:[5.5,-13,9,-14]},
  leap:{...stand,hip:[0,-8],sh:[1,-13.4],hd:[1,-17,0],lb:[-2.5,-5,-5,-3],lf:[3,-5.5,2,-2.5],ab:[3.5,-18,6,-22],af:[4.5,-17,7.5,-21]},
  // the dive: push off, full stretch, on the turf. The helmet stays up, eyes on the marker.
  dive0:{hip:[-2,-7.5],sh:[3,-10.5],hd:[6.2,-13.4,0],lb:[-5,-4.5,-8.5,-1.5],lf:[1,-4.5,-2.5,-2],ab:[7,-11,11,-12],af:[7,-9.5,11.5,-11]},
  dive1:{hip:[-4,-5.5],sh:[2.5,-6.6],hd:[6,-9.2,0],lb:[-8,-6.6,-12,-7.6],lf:[-8,-4.4,-12.5,-4],ab:[8,-7.4,13.5,-8],af:[8,-5.6,13.5,-6.8]},
  dive2:{hip:[-4,-2.6],sh:[2.4,-3],hd:[6,-6,0],lb:[-8,-2.4,-11.5,-5.4],lf:[-8,-1.4,-12.5,-1],ab:[7.5,-3.4,12.5,-3],af:[7.5,-1.6,13,-1.6]},
  // tackled: knocked back, sat down, flat
  hit:{...stand,hip:[-1,-6.5],sh:[-3.2,-11],hd:[-3,-14.8,0],lb:[1.5,-4.5,3.5,-1],lf:[2.5,-5.5,6,-4],ab:[-5,-13,-2,-14.5],af:[0,-10,2,-12]},
  fall:{hip:[-1,-3],sh:[-5,-6.8],hd:[-6.6,-10.4,0],lb:[3,-5.5,6.5,-2.5],lf:[3,-4.5,7.5,-4.5],ab:[-8,-4,-8.5,-1],af:[-2,-6,1,-6.5]},
  back:{hip:[0,-2.6],sh:[-6,-2.8],hd:[-10,-3.6,3],lb:[4,-5,6.5,-1],lf:[4,-2.4,8.5,-1.4],ab:[-5,-1,-2,0],af:[-4,-3.4,0,-4]},
  // getting up: hands and knees, then one knee
  crawl:{hip:[-3,-5],sh:[2.5,-6.6],hd:[6,-8.6,0],lb:[-2,-1,-6,-.4],lf:[-3,-1,-7,-.4],ab:[3.5,-3.5,4.5,0],af:[2.5,-3.5,3,0]},
  knee:{hip:[-1,-5],sh:[1,-10],hd:[2.6,-13.8,0],lb:[-1,-1,-5,-.4],lf:[3.5,-4,3.5,0],ab:[-1,-7,1,-5.5],af:[4,-7.5,4,-4.5]},
  // defender wrapping up
  wrap:{hip:[-2.5,-5.5],sh:[2.5,-9],hd:[5,-12.4,0],lb:[-6,-4.2,-8.5,-.5],lf:[0,-3.4,-2.5,0],ab:[6.5,-9.5,10.5,-9],af:[6.5,-7.6,10,-6.6]},
  juke:{...stand,hip:[0,-6],sh:[1.4,-11],hd:[2.4,-14.8,0],lb:[-4,-3.6,-6.5,0],lf:[4,-3.8,6,-.4],ab:[-3,-9,-5,-10.5],af:[4.5,-9,6.5,-10.5]},
  // spinning off a hit: planted low, then turned with both arms over the ball
  spin0:{...stand,hip:[-1,-5.8],sh:[1.6,-10.4],hd:[2.8,-14.2,0],lb:[-4,-3.4,-6,0],lf:[2.4,-3.4,2,0],ab:[4,-10.4,5,-7.6],af:[4.6,-7.6,4,-8.4]},
  spin1:{...stand,hip:[0,-7],sh:[0,-12],hd:[.4,-15.8,0],lb:[-2.4,-4,-1,-1.6],lf:[1.6,-3.6,.6,0],ab:[-3.6,-9,1,-8],af:[3.6,-9,.4,-7.6]},
  yay:{...stand,ab:[-4,-15,-4.5,-20],af:[4,-15,4.5,-20]},
  // before the snap
  three:{hip:[-2.5,-7],sh:[2.8,-7.6],hd:[6,-9.8,0],lb:[-4,-3.6,-5.5,0],lf:[0,-3.8,-1.5,0],ab:[1,-5.6,0,-4.6],af:[4.4,-4,5,0]},
  ready:{...stand,hip:[-1,-6.4],sh:[1.4,-11],hd:[2.8,-14.8,0],lb:[-2.4,-3.4,-3,0],lf:[2,-3.6,1.6,0],ab:[-.5,-8,1,-6],af:[3.6,-8,3,-5.4]},
  // the line: set, punch, lock out, drive, and for the rusher a chop, a swim and a bull rush
  set:{...stand,hip:[-1.6,-5.6],sh:[.4,-10.4],hd:[1.6,-14.2,0],lb:[-4,-3.2,-4.6,0],lf:[1.6,-3.2,2,0],ab:[2.4,-8,4.6,-10.4],af:[3,-7.4,5.6,-9.6]},
  punch:{...stand,hip:[-2,-5.6],sh:[1.4,-10],hd:[2.8,-13.8,0],lb:[-5,-3.4,-6.6,0],lf:[1.2,-3.2,1.4,0],ab:[5,-10.4,8.6,-11.4],af:[5,-8.6,8.8,-9.6]},
  drive:{...stand,hip:[-3,-5.4],sh:[1.8,-8.8],hd:[4,-12.4,0],lb:[-6,-4,-9,-.4],lf:[-.4,-2.8,-2,0],ab:[5,-8.4,8,-9.4],af:[5,-7,8,-8]},
  chop:{...stand,hip:[-1.6,-5.8],sh:[1,-10.6],hd:[2.4,-14.4,0],lb:[-4.6,-3.4,-6,0],lf:[1.6,-3.4,2.2,0],ab:[4.6,-9.4,7.6,-8],af:[4,-14.4,7.6,-16.4]},
  swim:{...stand,hip:[-1,-6.2],sh:[1.8,-11],hd:[2.2,-14.8,0],lb:[-4,-3.6,-6,0],lf:[2.2,-3.6,3.4,0],ab:[4.8,-8,7,-6],af:[3.4,-16.4,8,-18.4]}
};
const HANDS={dive0:[12.5,-12,-.2],dive1:[15,-7.6,0],dive2:[14.5,-2.6,0],hit:[1,-10,-.5],fall:[0,-6.6,-.4],back:[-1.5,-4.6,.3],crawl:[4.6,-1,0],knee:[4,-6.5,-.4],juke:[3.4,-8.6,-.5],spin0:[3.6,-8.4,-.5],spin1:[1.4,-8.4,-.5],yay:[4.6,-21.5,-.5],reach:[9.4,-15,-.4],leap:[7.4,-22.4,-.6],ready:[4,-7,-.4],idle:[3.4,-8.6,-.5],wrap:[3,-7,-.4]};
function helmet(put,h,tr,sk,q,cx,cy){const T=(c,a,b,w,g)=>{for(let i=0;i<w;i++)for(let j=0;j<g;j++){let u=a+i-4.5,v=b+j-3;for(let n=0;n<q;n++)[u,v]=[-v,u];put(c,Math.round(cx+u-.01),Math.round(cy+v-.01),1,1);}};
  T(h,1,0,7,6);T(h,0,1,9,4);T(tr,4,0,2,3);T(sk,6,3,2,2);T('#d8d8d8',8,3,2,1);T('#d8d8d8',8,5,2,1);T('#d8d8d8',9,3,1,3);}
function poseArt(n,ball){if(n.startsWith('aim')){const p=runPose(+n[3],0,false),[x,y]=p.sh;return{...p,ab:[x-3.5,y-1,x-3.5,y-5],af:[x+3,y+1,x+6.5,y],b:[x-4,y-6.5,-.5]};} // passer on the move, ball cocked
  const m=/^(jog|run)(\d)$/.exec(n);if(m)return runPose(+m[2],m[1]==='run'?1:0,ball);const p=POSE[n]||stand;if(!ball||p.b)return ball?p:{...p,b:null};const b=HANDS[n]||HANDS.idle,q={...p,b};if(n==='idle'||n==='juke')q.af=[2.5,-8.6,4,-8.4];return q;}
// h helmet, j jersey, p pants, tr trim, sk skin. Drawn once, then kept.
let SPN=0;
function poseSprite(h,j,p,tr,sk,n,ball){const key=h+j+p+tr+sk+n+(ball?'b':'');if(SPR[key])return SPR[key];if(++SPN>3000){for(const k in SPR)delete SPR[k];SPN=1;}
  const c=document.createElement('canvas');c.width=PW;c.height=PH;const x=c.getContext('2d'),o=poseArt(n,ball),dk='#1a1712';const put=(cl_,a,b,w,q)=>{x.fillStyle=cl_;x.fillRect(PX+a,PY+b,w,q);};
  const limb=(x0,y0,x1,y1,w,col)=>{const m=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=m;i++)put(col,Math.round(x0+(x1-x0)*i/m-w/2),Math.round(y0+(y1-y0)*i/m-w/2),w,w);};
  const leg=(g,k)=>{const flat=Math.abs(g[3]-g[1])<Math.abs(g[2]-g[0])*.7;limb(g[2],g[3]-1.5,g[0],g[1],2,k<1?shade(sk,k):sk);limb(o.hip[0],o.hip[1]+.5,g[0],g[1],3,k<1?shade(p,k):p);if(flat)put(dk,Math.round(g[2]-1),Math.round(g[3]-3),2,3);else put(dk,Math.round(g[2]-1),Math.round(g[3]-2),4,2);};
  const arm=(g,k)=>{const s=[o.sh[0],o.sh[1]+1];limb(g[0],g[1],g[2],g[3],2,k<1?shade(sk,k):sk);limb(s[0],s[1],g[0],g[1],3,shade(j,k<1?k:.84));put(k<1?shade(sk,k):sk,Math.round(g[2]-1),Math.round(g[3]-1),3,2);};
  arm(o.ab,.72);leg(o.lb,.76);leg(o.lf,1);
  limb(o.hip[0],o.hip[1],o.hip[0]+(o.sh[0]-o.hip[0])*.2,o.hip[1]+(o.sh[1]-o.hip[1])*.2,5,p);
  limb(o.hip[0]+(o.sh[0]-o.hip[0])*.55,o.hip[1]+(o.sh[1]-o.hip[1])*.55,o.sh[0],o.sh[1]+1,7,j);put(j,Math.round(o.sh[0]-4),Math.round(o.sh[1]-1),9,4);
  const mx=o.hip[0]+(o.sh[0]-o.hip[0])*.68,my=o.hip[1]+(o.sh[1]-o.hip[1])*.68;put(tr,Math.round(mx-1),Math.round(my),3,3);
  helmet(put,h,tr,sk,o.hd[2],o.hd[0],o.hd[1]);
  const pig=()=>{const[bx,by,an]=o.b,ux=Math.cos(an),uy=Math.sin(an);limb(bx-ux*2,by-uy*2,bx+ux*2,by+uy*2,2,'#8a4a20');limb(bx-ux,by-uy,bx+ux,by+uy,3,'#9a5527');put('#fff',Math.round(bx-1),Math.round(by-1),2,1);};
  const hi=n==='cock'||n.startsWith('aim');if(o.b&&!hi)pig();arm(o.af,1);if(hi&&o.b)pig();
  const q=document.createElement('canvas');q.width=PW;q.height=PH;const y=q.getContext('2d');[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>y.drawImage(c,d[0],d[1]));y.globalCompositeOperation='source-in';y.fillStyle='#14100c';y.fillRect(0,0,PW,PH);y.globalCompositeOperation='source-over';y.drawImage(c,0,0);return SPR[key]=q;}
// The title, the kicks and the replay booth use the same men, cut to the old 20 by 24 frame. 0 standing, 1 to 3 running, 4 arms up.
function sprite(h,j,p,tr,sk,fr){const key='s'+h+j+p+tr+sk+fr;if(SPR[key])return SPR[key];const s=poseSprite(h,j,p,tr,sk,['idle','run1','run3','run6','yay'][fr]||'idle');const c=document.createElement('canvas');c.width=20;c.height=24;c.getContext('2d').drawImage(s,10-PX,22-PY);return SPR[key]=c;}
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
function poseOf(a){const z=a.pz=a.pz||{},T=clockT(),dead=L.st==='dead',e=dead?L.dt||0:0,ball=holds(a)&&!L.bw,v0=Math.hypot(a.vx,a.vy);
  if(!z.f||Math.abs(a.vx)>1.2||a.dive>0)z.f=a.face;const q={n:'idle',ball,f:z.f,ox:0,oy:0,up:0,rot:0,flat:0};
  // --- in the air and on the ground ---
  const dv=a.dive>0?a.dive-e:0;
  if(a.dive>0&&!z.d){z.d=1;z.d0=a.dive;z.s=0;}
  if(z.d){if(Math.abs(a.dx)>.2)q.f=Math.sign(a.dx);q.rot=cl(Math.atan2(a.dy||0,Math.max(.35,Math.abs(a.dx||0))),-.8,.8);}
  if(a.dive>0&&dv>0){const k=1-dv/z.d0;q.n=k<.28?'dive0':'dive1';q.up=Math.sin(Math.min(1,k*1.05)*Math.PI)*.5;q.flat=k>.28;if(e){q.ox=a.dx*10.5*e;q.oy=a.dy*10.5*e;}return q;}
  if(z.d&&!z.g){z.g=T;for(let i=0;i<7;i++)L.parts.push({x:a.x+(a.dx||0)*.8,y:a.y+.1,vx:(a.dx||0)*3+(Math.random()-.5)*4,vy:-Math.random()*3,t:.28,c:M.wx.t==='snow'?'#eef4f4':i%3?'#6fae5c':'#6b5a34'});}
  const scored=dead&&L.res.t==='td'&&a===L.car,down=dead&&a===L.car&&!scored&&L.res.t!=='oob';
  if(z.d&&dead){const g=T-z.g,c=a.dive>0?a.dive*10.5:0,sl=c+.75*(1-Math.exp(-g*7));q.ox=(a.dx||0)*sl;q.oy=(a.dy||0)*sl;q.rot*=Math.exp(-g*5);
    if(a===L.car&&!scored||g<.55){q.n='dive2';q.flat=1;return q;}if(g<.85){q.n=g<.7?'crawl':'knee';q.rot=0;return q;}q.rot=0;}
  else if(down){const by=L.res.by,behind=by&&(by.x-a.x)*q.f<0;q.ox=a.vx*.07*(1-Math.exp(-e*8));q.oy=a.vy*.07*(1-Math.exp(-e*8));if(behind){q.n=e<.09?'dive0':'dive2';}else q.n=e<.1?'hit':e<.22?'fall':'back';q.flat=e>.2;return q;}
  else if(dead&&a===L.res.by&&['tackle','sack','fum'].includes(L.res.t)&&L.car){const c=L.car;q.f=Math.sign(c.x-a.x)||q.f;const w=1-Math.exp(-e*9);q.ox=(c.x-a.x)*.35*w;q.oy=(c.y-a.y)*.35*w;if(e<.2){q.n='wrap';return q;}if(e<.95){q.n=e<.6?'dive2':e<.78?'crawl':'knee';q.flat=e<.6;return q;}if(L.res.t==='sack'){q.n='yay';q.up=Math.abs(Math.sin(e*8))*.6;return q;}}
  const st=a.stun-e;
  if(st>.05){if(!z.s){z.s=st;z.sk=z.d?'prone':a.side==='O'?'back':'miss';}const el=z.s-st;if(z.sk==='back')q.n=el<.1?'hit':el<.2?'fall':st>.26?'back':'knee';else if(z.sk==='miss'&&el<.14)q.n='wrap';else q.n=getUp(st);q.flat=q.n==='dive2'||q.n==='back';if(!q.flat)q.rot=0;else q.rot*=.4;return q;}
  z.s=0;if(!dead){z.d=0;z.g=0;}q.rot=0;
  // --- after the whistle everyone coasts to a stop ---
  let v=v0,an=a.an;if(dead){const k=1-Math.exp(-e*4.5);q.ox+=a.vx*.22*k;q.oy+=a.vy*.22*k;an+=v0*.22*k*2.1;v=v0*(1-k);
    const won=L.res.t==='td'?(L.car?L.car.side:'O'):L.res.t==='int'?'D':'',star=L.res.t==='td'?L.car:L.res.by;
    if(won===a.side&&star&&e>.35&&(a===star||Math.hypot(a.x-star.x,a.y-star.y)<13)){q.n='yay';q.up=Math.abs(Math.sin(e*8+(a===star?0:a.an)))*(a===star?1.1:.6);return q;}}
  if(L.st==='pre'){q.n=v>.7?runName(an,v):lineMan(a)?'three':'ready';return q;}
  // --- contact ---
  if(L.grab&&!dead){const{c,d}=L.grab,sh_=Math.sin(L.t*31)*.05;if(a===d){q.f=Math.sign(c.x-a.x)||q.f;q.n='wrap';q.ox=(c.x-a.x)*.2+sh_;return q;}if(a===c){q.n='jog'+Math.floor(L.t*11)%8;q.rot=.2;q.ox=sh_;return q;}} // wrapped up, legs still driving
  if(a.eng&&!dead){fightPose(a,q);return q;}
  if(a.side==='D'&&(a.imm>.98||a.brst>L.t+.85)&&!dead){q.n='swim';return q;}
  if(a.side==='O'&&a!==L.car&&a.cd>1.08&&a.slow>0&&!dead){q.n='hit';return q;}
  // --- passer ---
  if(a===L.qb&&a.anT){q.f=L.air&&L.air.tx<a.x-1?-1:1;q.n=a.anT>.25?'whip':'thru';return q;}
  if(a===L.qb&&L.st==='qb'){if(a.vx<4)q.f=1;if(AIM&&AIM.on){q.f=AIM.tx<a.x-1?-1:1;q.n=v>.7?'aim'+runName(a.vx*q.f<0?-an:an,0).slice(3):'cock';return q;}q.n=v>.7?runName(a.vx<0&&q.f===1?-an:an,v):'hold';return q;}
  // --- ball in the air ---
  if(L.st==='air'){const g=L.air,left=g.T-g.t,d=Math.hypot(a.x-g.tx,a.y-g.ty);if(left<.3&&d<2.5&&(a===L.tgt||a.side==='D')){q.n=g.lob||a.ply?'leap':'reach';if(q.n==='leap')q.up=(1-left/.3)*.45;if(Math.abs(g.x0-a.x)>1&&v<3)q.f=Math.sign(g.x0-a.x);return q;}}
  if(ball&&L.caught===a){if(z.c==null)z.c=T;if(T-z.c<.13){q.n='reach';return q;}}
  if(a.ob&&a.juke>0){q.n='run'+Math.floor(L.t*22)%8;q.rot=a.dy*.35;return q;} // running out of bounds
  if(a.bit>L.t&&L.st==='qb'){q.n='juke';q.rot=-.12;return q;} // caught flat-footed by a double move
  if(a.spin>0&&!dead){const c=Math.cos((1-a.spin/SPIN.t)*Math.PI*2);q.n=Math.abs(c)>.6?'spin0':'spin1';q.sq=(c<0?-1:1)*Math.max(.62,Math.abs(c));q.rot=a.sd*.14;return q;} // once around
  if(a.juke>0||a.cut>L.t){q.n='juke';q.rot=(a.juke>0?a.dy:a.cy||0)*.3;return q;}
  const bp=a.side==='D'&&L.st==='qb'&&a.vx>0&&v<4.8&&a.p.pos!=='DL';if(bp)q.f=-1; // backpedal, eyes on the passer
  q.n=v>.7?runName(bp?-an:an,v):dead?'idle':lineMan(a)?'set':'ready';return q;}
function runName(an,v){return(v>6?'run':'jog')+(((Math.floor(an/Math.PI*4)%8)+8)%8);}
function drawAgent(a){const s=cam.s,home=(a.user?M.home!==0:M.home===0),ti=a.user?G.me:M.opp,big=(lineMan(a)?1.13:1)*(!a.user&&foe('giant')&&lineMan(a)?1.45:1),h=s*3.1*big,u=h/24;
  const q=poseOf(a),x=sx(a.x+q.ox),y=sy(a.y+q.oy);
  X.fillStyle='#0004';X.beginPath();X.ellipse(x,y+s*.15,s*(q.flat?1.35:.7)*big,s*.3,0,0,7);X.fill();
  const hot=M.hot[a.p.id];
  if(a===L.me&&!M.auto&&M.phase!=='coach'){X.strokeStyle='#fff';X.lineWidth=2.5;X.beginPath();X.ellipse(x,y+s*.15,s*1.05,s*.5,0,0,7);X.stroke();}
  if(isStar(a.p)||hot){X.strokeStyle=hot?'#ff6a2b':'#ffd84a';X.lineWidth=2;X.beginPath();X.ellipse(x,y+s*.15,s*.82,s*.38,0,0,7);X.stroke();if(hot&&R()<.25)L.parts.push({x:a.x+gs()*.3,y:a.y-1,vx:0,vy:-2.4,t:.4,c:pick(['#ff6a2b','#ffd84a'])});}
  if(a.spin>0&&L.st!=='dead'){const w=a.sd*dir(),k=(1-a.spin/SPIN.t)*Math.PI*2*w;X.strokeStyle='#ffffffcc';X.lineWidth=3;X.beginPath();X.ellipse(x,y-s*.5,s*1.15,s*.5,0,k-w*2.2,k,w<0);X.stroke();}
  const P_=pal(ti,home),im=poseSprite(P_[0],P_[1],P_[2],P_[3],SKIN[a.p.sk],q.n,q.ball);
  X.save();X.translate(x,y-q.up*s);X.scale(q.f*dir()*(q.sq||1),1);if(q.rot)X.rotate(q.rot);X.drawImage(im,-PX*u,-PY*u,PW*u,PH*u);X.restore();}
// ---- the ball ----
// Pointed ends, two stripes, and laces that roll round the side you can see, so a spiral reads as a spiral.
function pigskin(x,y,r,an,spin){const b=r*.56,path=k=>{X.beginPath();X.moveTo(-r*k,0);X.quadraticCurveTo(0,-b*2*k,r*k,0);X.quadraticCurveTo(0,b*2*k,-r*k,0);};
  X.save();X.translate(x,y);X.rotate(an);X.fillStyle='#14100c';path(1.24);X.fill();X.fillStyle='#8f4a22';path(1);X.fill();X.save();path(1);X.clip();X.fillStyle='#b8703c';X.fillRect(-r,-b*.62,r*2,b*.4);
  const c=Math.cos(spin),y1=Math.sin(spin)*b*.8,w=Math.max(1,r*.13);X.fillStyle='#f4f1e6';X.fillRect(-r*.66,-b,w*1.2,b*2);X.fillRect(r*.66-w*1.2,-b,w*1.2,b*2);
  if(c>-.15){X.fillRect(-r*.34,y1-w*.5,r*.68,w);for(let i=-1;i<2;i++)X.fillRect(i*r*.24-w*.4,y1-w*1.3,w*.8,w*2.6);}else{X.fillStyle='#5f2d12';X.fillRect(-r*.6,-y1-w*.4,r*1.2,w*.8);}X.restore();X.restore();}
// Snap, handoff and toss: the ball travels between the two men instead of jumping.
function ballWatch(){if(L.st==='pre'||L.st==='air'||L.st==='dead'&&!L.bw){L.bc=null;if(L.st!=='dead')L.bw=null;return;}const c=L.car;if(!c){L.bw=null;return;}
  if(c!==L.bc){const f=L.bc;if(f)L.bw={x:f.x,y:f.y,z:.9,t:L.t,T:L.play.toss?.26:.12};else if(L.st==='qb'&&L.t<.15)L.bw={x:M.los,y:CY,z:.4,t:L.t,T:Math.abs(c.x-M.los)>3?.24:.1};L.bc=c;}
  if(L.bw&&clockT()-L.bw.t>=L.bw.T)L.bw=null;}
function drawBall(){const b=L.ball,s=cam.s,r=s*.62;
  if(L.st==='pre'){pigskin(sx(b.x),sy(b.y)-b.z*s*.5,r,0,-.6);return;}
  if(L.st==='air'){const g=L.air,dx=g.tx-g.x0,dy=g.ty-g.y0,k=cl(((b.x-g.x0)*dx+(b.y-g.y0)*dy)/(dx*dx+dy*dy||1),0,1),t=k*g.T;
    // leaves from the hand above the helmet and arrives at the hands, same path in between
    const lift=q=>.95*Math.max(0,1-q*4)+.6*Math.max(0,q*5-4),zAt=q=>1.5-.5*q+4*g.pk*q*(1-q)+lift(q),at=q=>[sx(g.x0+dx*q),sy(g.y0+dy*q)-zAt(q)*s*.85];
    const z=b.z+lift(k),x=sx(b.x),gy=sy(b.y),y=gy-z*s*.85,f=1/(1+z*.09);X.fillStyle='rgba(0,0,0,'+(.42*f+.06)+')';X.beginPath();X.ellipse(x,gy,s*.5*(.6+f*.4),s*.2*(.6+f*.4),0,0,7);X.fill();
    X.lineCap='round';for(let i=1;i<=7;i++){const q0=k-i*.055/g.T,q1=q0+.055/g.T;if(q0<0)break;const A=at(q0),B=at(q1);X.strokeStyle='rgba(255,255,255,'+(.34*(1-i/8))+')';X.lineWidth=s*.3*(1-i/9);X.beginPath();X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.stroke();}X.lineCap='butt';
    // the nose follows the path it flies on the screen: up, over the top, down
    const kk=cl(k,.04,.96),A=at(kk-.03),B=at(kk+.03);pigskin(x,y,r*(1+Math.min(.3,z*.022)),Math.atan2(B[1]-A[1],B[0]-A[0])+Math.sin(t*23)*(g.lob?.06:.025),t*(g.lob?17:23));return;}
  if(L.bw){const w=L.bw,c=L.car,k=cl((clockT()-w.t)/w.T,0,1),x=w.x+(c.x-w.x)*k,y=w.y+(c.y-w.y)*k,z=w.z+(1.1-w.z)*k+Math.sin(k*Math.PI)*(w.T>.2?.5:.1);pigskin(sx(x),sy(y)-z*s*.85,r,Math.atan2((c.y-w.y),(c.x-w.x)*dir()),k*9);return;}
  if(L.st!=='dead'||!['inc','fum'].includes(L.res.t))return;
  // loose: drops, bounces off its point and rolls out
  const e=L.dt||0,g=L.air,m=L.res.t==='inc'&&g?Math.hypot(g.tx-g.x0,g.ty-g.y0)||1:0,ux=m?(g.tx-g.x0)/m:-.5,uy=m?(g.ty-g.y0)/m:.6,z0=Math.max(.2,b.z),tf=Math.sqrt(z0/5),o=2.4*(1-Math.exp(-e*1.7)),n=e-tf,z=n<0?z0-5*e*e:Math.exp(-n*2.6)*Math.abs(Math.sin(n*8))*.95,x=sx(b.x+ux*o),y=sy(b.y+uy*o);
  X.fillStyle='#0005';X.beginPath();X.ellipse(x,y,s*.45,s*.18,0,0,7);X.fill();pigskin(x,y-z*s*.85-s*.12,r,11*(1-Math.exp(-e*1.5)),.4);}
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
