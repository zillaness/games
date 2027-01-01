// ===================== LIVE KICKOFFS (Sam) =====================
// The same kicking view and the same live play as a punt, without the rush and with a lower, longer ball. L.ko marks the play, on top of L.ret, so most of it is c3_punt.js.
// What differs from a punt: no snap and nobody to block it, the ball is live once it is kicked (the kicking team can recover it), out of bounds gives them the 40, and a touchback comes out to the 25.
// M.phase 'ko' = a kickoff is due and M.ks says who kicks. With automatic kicking, simulated games and the call-only duel it is still one roll in kickoff().
// hang: how much longer than a kick at the posts the ball stays up. run: how fast the coverage goes while the ball is up. free, shed: how fast blocked men get loose, in the air and on the return. tk: tackle chance. seam: how often a real lane opens.
// jar: added chance that any tackle knocks it loose, everybody is at full speed.
// set, wall: how far in front of the catch the two rows of blockers turn around. kneel: how deep in the end zone the computer still brings it out. lo, hi, start: the angles you can kick at. up: length of the run-up in seconds.
const KO={from:35,tb:25,oob:40,hang:1.22,run:1.16,free:.9,shed:.25,tk:.55,seam:.22,pop:.05,jar:.016,set:25,wall:14,kneel:2,lo:28,hi:58,start:38,wide:.33,up:.5,leg:.07,rip:.1,sweet:32,band:3,cut:1.5};
// When you return it yourself, as on punts, you get a little more room.
const KOR={run:1.02,pop:.03,jar:.008,shed:.32,tk:.52,seam:.24,free:1};
const koLeg=p=>(24.9+(p.pow-70)*KO.leg+(has(p,'Big Leg')?1:0))*Math.sqrt(1+(M.std==='alt'?.09:0))*hurtLeg(p);
// how long it stays up: a better leg, more hang
const koT=(p,f)=>f.T/PUNT.hang*KO.hang*legHang(p);
// Hit flat and clean, near KO.sweet degrees, the ball jumps off the tee. It was a touchback from down there anyway. The point is the posts, 75 yards off: through them counts for nothing, and is funny (Sam).
const koRip=a=>1+KO.rip*Math.exp(-(((a-KO.sweet)/KO.band)**2));
const KOPOST=100-KO.from+10;
// Where a flight is when it gets to the posts, or null if it comes down before that.
function koPosts(pos){for(let t=.5;t<8;t+=.01){const q=pos(t);if(q.z<0)return null;if(q.x>=KOPOST)return q;}return null;}
const koThru=q=>!!q&&q.z>3.33&&Math.abs(q.y)<3.1;
// A kick that got to the posts, seen from behind. However it ends, it went out the back: a touchback. As in kickOver(), the ball changes hands here.
function koPostOver(k){const duo_=duo();if(duo_){swapSides();duoView();}if(M.ot&&!M.ko1)M.otp=(M.otp||0)+1;M.run=0;resetPC();M.pos=duo_?0:1;M.los=KO.tb;firstTen();checkQ();const tb='Ball at the '+KO.tb,g=k.res==='good';
  M.ban=g?["It's good! And worth nothing",(k.dk?k.why+'. ':'')+'Touchback, ball at the '+KO.tb]:['Touchback',(k.why||(k.res==='short'?'Just under the crossbar':'Just wide of the posts'))+'. '+tb];M.log.unshift(TEAMS[duo_?M.opp:G.me].a+': Kickoff, '+(g?'through the uprights for no points':'touchback'));if(g)ach('kothru');}
// Kickoff camera (Sam, a setting): stay behind the ball on every kickoff, then cut to the field KO.cut seconds before it comes down. A touch or a key cuts right away. Not with two players face to face.
const koCam=()=>G.opt.kcam===1&&!duo();
// The ball is up and the play goes live. t0: how much of the flight had gone when the camera started to follow. Both teams run that part first, so the coverage is where it would have been.
function koCut(){const k=K,f=flight(k.ang,k.v,k.az,k.hook,1),g=t=>t/f.t*koT(k.p,f),d=duo();K=null;if(d){swapSides();duoView();}koRun({s:d?1:0,p:k.p,f,at:g(k.t0==null?k.t:k.t0),head:5.5});if(k.t0==null)return;
  const to=Math.min(g(k.t),L.fl.T-.3),me_=L.me,au=M.auto;L.me=null;M.auto=true;let n=0;while(L.st==='punt'&&L.fl.t<to&&n++<400)step(1/60,{jx:0,jy:0,dash:false});M.auto=au;
  const b={x:L.fl.lx,y:L.fl.ly};L.me=L.ag.filter(a=>a.side==='D'&&a!==L.pn&&!a.eng&&!a.stun).sort((p,q)=>dist(p,b)-dist(q,b))[0]||me_;cam={x:cl(Math.max(b.x+16,(b.x+L.ball.x)/2),22,84),y:CY,s:H/37};
  $('hint').textContent='';}
// Rolled instead of played: automatic kicking or Kickoffs on Skip (yours), Returns on Skip (theirs), simulations and the call-only duel.
// Returns, punts and kickoffs both, are a setting of their own (Sam), so they still come up with Defense on Skip. Until it is picked it follows Kicking.
const kicksOn=()=>!!G.opt.kick&&G.opt.off!=='skip',retOn=()=>G.opt.ret==null?kicksOn():!!G.opt.ret;
const koLive=s=>!M.auto&&!call2()&&(s===0||h2h()?kicksOn()&&G.opt.ko!==0:retOn());
// Their drive was skipped and ended in a punt: M.phase 'pret' = it is about to be kicked to you.
const puntLiveTo=()=>!M.auto&&M.pos===1&&M.clk>0&&!h2h()&&retOn();
function pretDue(gain){M.los=cl(M.los+gain,3,62);M.down=4;M.ltg=Math.min(100,M.los+6);M.run=0;resetPC();M.phase='pret';M.ban=['They have to punt','From '+(M.los>50?'your ':'their ')+Math.round(M.los>50?100-M.los:M.los)];}
const koNow=()=>!!M&&(M.phase==='ko'||!!K&&K.kind==='ko'||!!L&&!!L.ko);
// s kicks off next. open: the start of a half or of overtime, not after a score.
function koDue(s,open){M.run=0;resetPC();M.ks=s;M.ko1=open?1:0;M.pos=s;M.los=KO.from;firstTen();M.phase='ko';}
// The kickoff that opens a half. In pass-the-phone games it stays a roll, because the other player has the phone.
function koOpen(){if(koLive(1-M.pos)&&(!h2h()||duo()))koDue(1-M.pos,1);}
// After a score. If the quarter ran out on the score, it ends first.
function koAfter(s){if(M.clk>0){koDue(s);return true;}if(M.ot)return false;const q=M.q;endQ();if(M.phase!=='final'&&(q===1||q===3))koDue(s);return true;}
// called by route()
function koGo(){hideCtl();if(duo()){duoClear();if(M.ks===1){swapSides();M.ks=0;}M.hand=M.who;}if(M.ks===0){M.pos=0;startKick('ko');}else cpuKoLive();}
// the roll, for games that are simulated from here on
function koDice(){const s=M.ks;M.pos=1-s;M.los=ri(18,34);retRoll(teamOf(M.pos),M.los);firstTen();M.phase='call';}
// The computer picks a side, allows for most of the wind, and misses by as much as its kicker is unreliable.
function cpuKoLive(){const s=1,p=kicker(teamOf(s),'K'),wild=1.4-p.skl/100,ang=cl(41+gs()*4*wild+legUp(p)*LEG.aim,31,54),v=koLeg(p)*koRip(ang),w=flight(ang,v,0,0,-1),az=(R()*2-1)*.1-Math.atan2(w.y,w.x)*.85+gs()*.06*wild;koRun({s,p,f:flight(ang,v,az,gs()*.025*wild,-1),at:-1,head:0});}
// What the aim says before the kick
function koRead(){const f=flight(K.ang,K.v||kv(),K.az,0,1);return{x:100-KO.from-f.x,yd:Math.round(f.x),T:koT(K.p,f),oob:f.oob};}
// The play. k: s = who kicks, p = the kicker, f = the flight, at = how much of it has gone, head = how far the coverage has run already
function koRun(k){const s=k.s,r=1-s,x0=100-KO.from;M.phase='live';M.pos=r;M.los=x0;M.down=1;M.ltg=100;M.run=0;const sgn=-dirOf(r)||1,f=k.f,lx=x0-f.x,ly=cl(CY+f.y*sgn,-.4,FW+.4),T=koT(k.p,f),rp=returner(teamOf(r));
  L={ret:1,ko:1,play:{f:'Punt',n:'Kickoff return',r:{},hole:0},dp:{f:'Nickel',n:'Kickoff cover',a:{LB:[],CB:[],S:[]}},fit:{},flip:1,t:0,ag:[],rec:[],st:'punt',ball:{x:x0,y:CY,z:.3},car:null,me:null,time:1,parts:[],txt:[],start:x0,kp:k.p,ks:s,fl:{t:k.at||0,T,lx,ly,x0,k:1,sgn,f,oob:f.oob,up:koThru(koPosts(f.pos))}};
  const add=(p,side,role,x,y)=>{const a={p,side,role,x:cl(x,-9,109),y:cl(y,1,FW-1),vx:0,vy:0,face:side==='O'?1:-1,user:(side==='O'?r:s)===0,an:R()*6,stun:0,cd:0,juke:0,jcd:0,dive:0,sta:100,hist:[],fe:gs()*3,fm:1+cl(gs(),-2,2)*.016,rd:.4};L.ag.push(a);return a;};
  const used=new Set([rp]),men=(side,pos,n,skip)=>{const l=lineup(side,pos,n+(skip||0)+2,skip).filter(p=>!used.has(p)).slice(0,n);l.forEach(p=>p.fill||used.add(p));return l;};
  // the coverage: ten men in a line across the field, each with his own lane, and the kicker behind them as the last man
  const cv_=[...men(s,'CB',2,1),...men(s,'S',3),...men(s,'LB',4),...men(s,'CB',1,3)],ord=[0,9,2,7,5,1,3,4,6,8].slice(0,cv_.length),C=cv_.map((p,i)=>{const q=(ord[i]-4.5)/4.5,a=add(p,'D','C',x0+1-(k.head||0)*(.93+R()*.14),CY+q*13.6);a.ln=q;return a;});
  L.pn=add(k.p,'D','P',x0+(k.head?0:5),CY-(k.head?0:1.5));
  // the return team: five up front, five behind them, each with a man to find, and the returner on the goal line
  const lanes=C.slice().sort((a,b)=>a.y-b.y),B=[...men(r,'LB',3),...men(r,'TE',2),...men(r,'S',2),...men(r,'RB',1,1),...men(r,'CB',2,2)];
  B.forEach((p,i)=>{const front=i<5,j=front?i*2:(i-5)*2+1,g=lanes[Math.min(j,lanes.length-1)],a=add(p,'O','B',front?x0-10.5:x0-26-(i%2)*4,g.y);a.rt='block';a.on=g;a.fr=front;});
  const u=L.rt=add(rp,'O','PR',2,CY);L.qb={p:rp,x:lx,y:ly,vx:0,vy:0,side:'O',role:'QB'};
  if(M.ot&&!M.ko1)M.otp=(M.otp||0)+1;
  if(!M.auto){const mid=C.filter(a=>Math.abs(a.ln)<.4).sort((a,b)=>topV(b)-topV(a))[0]||C[0];L.me=r===0?u:mid;if(duo())L.m2=mid;}
  UI.coach=false;UI.lob=false;hideCtl();cam={x:r===0?34:44,y:CY,s:H/37};ac=0;
  $('hint').textContent=r!==0?'':f.oob?'It might go out of bounds. Let it go and you start at the '+KO.oob+'.':lx<=-.5?say('It is coming down in the end zone. Do nothing for a touchback, or steer to bring it out.','It is coming down in the end zone. Do nothing for a touchback, or steer with WASD to bring it out.'):say('He catches it and runs. Steer to take over.','He catches it and runs. Steer with WASD to take over.');padMode();}
// ---- everyone but the ball, until somebody has it ----
function koAI(DF,O){const f=L.fl,g=L.ro,u=L.rt,air=L.st==='punt',b=air?{x:f.lx,y:f.ly}:g,left=f.T-f.t,go=f.t>=0;
  DF.forEach(a=>{a.sp=KO.run;if(a===L.pn){if(!go){a.gx=f.x0+.4;a.gy=CY;a.sp=f.t<-.8?0:.75;return;}a.gx=Math.max(b.x+24,a.x-20);a.gy=CY+(b.y-CY)*.4;a.sp=.65;return;}
    if(!go){a.gx=a.x;a.gy=a.y;a.sp=0;return;}
    if(!air){const i=DF.filter(d=>!d.stun&&!d.eng&&d!==L.pn).sort((p,q)=>dist(p,b)-dist(q,b)).indexOf(a);if(i<3){a.gx=b.x+g.vx*.3;a.gy=b.y+g.vy*.3;return;}}
    a.gx=b.x+3;a.gy=cl(b.y+a.ln*cl((a.x-b.x)*.42,3,13),1.5,FW-1.5);});
  O.forEach(a=>{if(a===u){koRetAI(u,b,left,air);return;}if(!go){a.sp=0;return;}
    if(!air&&g.muff&&dist(a,b)<12){a.gx=b.x+g.vx*.2;a.gy=b.y+g.vy*.2;return;}
    // drop back in front of the catch, then turn and take the man in his lane
    const bx=Math.max(b.x,2)+(a.fr?KO.set:KO.wall),t=a.on&&!a.on.eng&&!a.on.stun?a.on:nearest(a,DF.filter(d=>!d.eng&&!d.stun&&d!==L.pn&&d.x>b.x));
    const drop=a.fr&&a.x>bx+5;if(drop)a.cd=.12;if(!drop&&t&&dist(a,t)<9&&t.x>b.x){const k=Math.min(.45,dist(a,t)*.06);a.gx=t.x+(b.x-t.x)*k;a.gy=t.y+(b.y-t.y)*k;a.sp=1;}
    else{a.gx=bx;a.gy=t?b.y+(t.y-b.y)*.8:a.y;a.sp=a.x>bx+1?drop?1.1:.95:.6;}});}
function koRetAI(u,b,left,air){const cpu=u!==L.me||M.auto;u.sp=1;
  if(air){const d=dist(u,b);if(cpu&&!L.think&&left<1.3){L.think=1;if(L.fl.oob||b.x<-KO.kneel&&R()<.85||b.x<-.5&&R()<.35)L.knee=1;if(L.fl.oob||b.x<-9)L.away=1;}
    if(L.away||L.fl.oob&&cpu){u.gx=b.x+3;u.gy=b.y+(b.y>CY?-5:5);u.sp=.7;}else{u.gx=b.x;u.gy=b.y;if(d<.25)u.sp=.1;else if(d<topV(u)*left*.5)u.sp=.65;}return;}
  u.gx=b.x+L.ro.vx*.3;u.gy=b.y+L.ro.vy*.3;} // a live ball: go and get it
// In the end zone he takes a knee unless somebody is steering him out.
const koKnee=()=>L.fl.lx<=-.5&&(L.rt===L.me&&!M.auto?!(L.mvd!=null&&L.t-L.mvd<.25):!!L.knee);
