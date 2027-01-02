// ===================== KICKING (Sam) =====================
// Field goals, extra points and punts: touch to snap, the ball goes back to the holder, pull back to aim and let go to kick. No power meter: every kick is full power, only an injured kicker comes up short.
// The rush is real: each man in K.df has a spot and a reach, and a kick is blocked only when it meets one of them. Onside kicks: the ball hops around and you tap it before they fall on it.
// K.st: set (waiting for the touch), snap (ball on its way back), aim (ball down), swing (leg on its way), fly, and hop for the onside kick.
const KICK={xp:.9,hold:4,diff:[.7,0,-.35,0],snap:.45,swing:.14,wide:.62,arm:2.55,jump:1.1,cam:3.9,one:[.15,.28,.42,.28],two:[.02,.05,.12,.05]}; // hold = seconds from the snap until the first man gets there on Veteran
const HOP={win:1.35,r:[44,34,29,34],miss:.6,lead:.95,g:15,touch:.65,mouse:.7,pace:[1.15,.85],up:[5,4.5],fall:24}; // pace = speed of the loose ball on touch and on a PC (Sam: slightly faster and harder on touch, slightly slower on PC), up and fall = how high the loose ball hops and how fast it drops, touch = share of r a finger gets, win = seconds the ball stays loose, r = how close a tap must be in pixels, miss = how long a missed tap costs
const kicker=(t,pos)=>{const d=depth(t,pos);return d.find(avail)||d[0]||filler(pos);};
const hurtLeg=p=>p.inj&&p.it!=='Suspended'?(p.sev||1)<2?.95:.89:1;
// Field goals (Sam): with nobody rushing every healthy kicker can make 60. A weak leg only gets there on a narrow band of low angles, a strong one can kick it higher, over the rush.
const fgLeg=p=>(24.8+(p.pow-52)*.012+Math.max(0,p.pow-65)**1.5*.006+(has(p,'Big Leg')?1:0))*Math.sqrt(1+(M.bn[0].leg||0)+(M.std==='alt'?.09:0))*hurtLeg(p);
const kv=()=>K.kind==='ko'?koLeg(K.p)*koRip(K.ang):K.kind==='punt'?pooch(puntLeg(K.p,0),M.los):fgLeg(K.p);
// Low kicks are driven, high ones lose pace, so lowering the aim always buys distance until about 32 degrees (Sam: lowering the angle did not help enough). Without this 40 and 50 degrees go equally far.
const LOW={up:.011,dn:.004};
const drive=a=>1+(a<45?(45-Math.max(a,28))*LOW.up:(45-a)*LOW.dn);
// The wind blows one way over the stadium all game, but every kick is seen from behind the kicker. So it turns around between the two teams, and for both when they switch ends after each quarter (Sam).
// M.wx is the wind for side 0 (player 1 when two people play) in the first quarter. 1 = as it is, -1 = the other way. A flight keeps the sign it was kicked with, because the sides can swap while the ball is up.
const windDir=()=>(M.q%2?1:-1)*(h2h()&&M.who===2?-1:1);
// w: windDir() for side 0, the opposite for side 1, 0 for no wind.
function kpos(t,a,v,az,hook,w){v*=drive(a);const th=a*Math.PI/180,g=10.7;w=w==null?windDir():w;return{x:v*Math.cos(th)*t+.5*w*M.wx.x*.05*t*t,z:v*Math.sin(th)*t-.5*g*t*t,y:Math.tan(az+hook)*v*Math.cos(th)*t+.5*w*M.wx.y*.1*t*t};}
// How far the aim can go: up and down in degrees, sideways in radians.
const aimLim=()=>K.kind==='ko'?[KO.lo,KO.hi,KO.wide]:[12,75,K.kind==='punt'?.48:.35];
const kdiff=a=>a[G.opt.diff]==null?a[1]:a[G.opt.diff];
function startKick(kind){hideCtl();if(UI.prev){UI.prev=null;L=null;}UI.c2=null;if(M.run&&!liveClk()&&!runoff(UI.tempo||'normal')){route();return;}if(!G.opt.kick){if(kind==='fg')cpuKick(false);else if(kind==='xp')cpuKick(true);else if(kind==='punt')punt();else kickoff(0,.16);M.banShow=1;route();return;}
  const p=kicker(me(),kind==='punt'?'P':'K'),d=kind==='punt'||kind==='ko'?0:kind==='xp'?33:Math.round(117-M.los);K={kind,p,d,st:'set',ang:kind==='punt'?52:kind==='ko'?KO.start:40,az:0,t:0,s:0,df:[]};if(kind==='on')hopSet();else if(kind!=='ko')rushSet();M.phase='kick';$('hint').className='low';
  $('hint').textContent=kind==='on'?say('Touch to kick. Once the ball crosses the gold line, tap it to grab it.','Click to kick. Once the ball crosses the gold line, click it to grab it.'):kind==='ko'?(G.opt.push?'Slide':'Pull back')+say(' to aim, let go to kick. Lower goes farther, higher gives your men time.',' or WASD to aim. Let go or Space to kick. Lower goes farther, higher gives your men time.'):say('Touch to snap. ','Space or hold the mouse to snap. ')+(G.opt.push?'Slide':'Pull back')+say(' to aim, let go to kick.',' or WASD to aim. Let go or Space to kick.');}
// ---- the rush ----
// Snap and kick with no aiming should be good less often than NFL kickers are (Sam). So the longer the field goal, the more often a man shoots straight up the middle,
// into the starting line. He gets pushed off it after a moment: kick over him, or wait for the lane to open. Aiming should match or beat the NFL.
const GAPMAN={from:30,per:.006,max:.2,diff:[.6,1,1.3,1],stay:1.1,late:1.7};
const laneOdds=()=>K.kind==='fg'?cl((K.d-GAPMAN.from)*GAPMAN.per,0,GAPMAN.max)*kdiff(GAPMAN.diff):0;
// A kick hurried off right after the snap sprays: the kicker needs a moment to get set. sd = how far off line it can start (radians), gone t seconds after the ball is down.
const HURRY={sd:[.068,.08,.088,.08],t:1.3};
const hurried=()=>cl(1-(K.s-KICK.snap-KICK.swing)/HURRY.t,0,1);
function rushSet(){const avg=(t,q)=>{const l=depth(t,q).slice(0,4);return l.length?l.reduce((a,p)=>a+p.ovr,0)/l.length:60;},r=cl((avg(me(),'OL')-avg(teamOf(1),'DL'))*.025,-.5,.5);
  const T=KICK.hold+kdiff(KICK.diff)+r+(K.kind==='xp'?.5:K.kind==='punt'?.7:0),sw=teamOf(1).ros.some(x=>has(x,'Swatter')&&avail(x)),blk=M.bn[1].blk||0,loose=R()<kdiff(KICK.one)?pick([1,2,4,5]):-1,two=loose>0&&R()<kdiff(KICK.two)/kdiff(KICK.one)?pick([1,2,4,5]):loose,fast=R()<.5?0:6;K.T=T;const lane=R()<laneOdds();
  for(let i=0;i<7;i++){const y0=(i-3)*1.3;K.df.push({i,y0,x:8.8,y:y0,k:i%6===0?'edge':i===3&&lane?'lane':K.kind!=='xp'&&(i===loose||i===two)?'loose':'line',T:i===fast?T:T+.35+R()*.7,go:T*(.2+R()*.16)*(i===two&&two!==loose?1.5:1),ph:R()*6,j:0,j0:-9,arm:KICK.arm+blk*.8+(i===loose&&sw?.3:0)-(K.kind==='xp'?KICK.xp:0)});}if(lane){K.df[3].go=.26+R()*.08;K.df.forEach(d=>{if(d.k==='loose')d.i===loose?d.go*=GAPMAN.late:d.k='line';});}}
const jumpAt=(d,t)=>{const k=(t-d.j0)/.6;return k>0&&k<1?Math.sin(k*Math.PI)*KICK.jump:0;};
// Where a man is s seconds after the snap. No luck in here, so the aim can look ahead to when the ball gets to him.
function rushAt(d,s){if(d.k==='edge'){const u=cl(s/d.T,0,1.05),q=1-u,e=Math.sign(d.y0);return{u,x:q*q*8.8+2*q*u*5.4+u*u*1.1,y:e*(q*q*3.9+2*q*u*4.6+u*u*.25)};} // around the corner
  if(d.k==='loose'&&s>d.go){const u=Math.min(1,(s-d.go)/(K.T*.42));return{x:7.6-u*4.9,y:d.y0*(1-.75*u)+Math.sin(s*2.4+d.ph)*.75*u};} // through the middle, weaving
  if(d.k==='lane'&&s>d.go){const e=s-d.go,u=Math.min(1,e/.55);return{x:8.2-u*4-Math.min(.8,Math.max(0,e-1)*.3),y:e<GAPMAN.stay?0:1.45*Math.min(1,(e-GAPMAN.stay)/.5)*(d.ph<3?1:-1)};} // straight at the ball, then pushed off to one side
  return{x:8.3-Math.min(1.7,s*.42),y:d.y0+Math.sin(s*1.3+d.ph)*.28};}
function rushTick(dt){K.s+=dt;const s=K.s;K.df.forEach(d=>{Object.assign(d,rushAt(d,s));if(d.k!=='edge'&&K.st==='aim'&&s-d.j0>1.1&&R()<dt*(d.k==='loose'?1.1:.5))d.j0=s;d.j=jumpAt(d,s);});}
const reach=d=>d.arm+d.j;
// Who gets a hand on a kick along this line if it goes now? Everyone near the ball leaps at the kick, so this is what will happen, give or take a step.
function inWay(ang,az,v){v*=drive(ang);let best=null;const th=ang*Math.PI/180,c=v*Math.cos(th);K.df.forEach(d=>{let p=d,t=0;for(let i=0;i<3;i++){t=p.x/c;p=rushAt(d,Math.max(K.s,KICK.snap)+KICK.swing+t/1.15);}if(p.x<.3||Math.abs(Math.tan(az)*p.x-p.y)>KICK.wide+.05)return;const z=v*Math.sin(th)*t-5.35*t*t;if(z<d.arm+KICK.jump&&(!best||d.x<best.x))best=d;});return best;}
// The aim always starts straight and at a normal height, so snap and kick (Space twice) works on every kick (Sam).
// Keyboard aim: WASD or the arrows, slow at first for small corrections.
function kickKeys(dt){const x=(KEYS.ArrowRight||KEYS.KeyD?1:0)-(KEYS.ArrowLeft||KEYS.KeyA?1:0),y=(KEYS.ArrowUp||KEYS.KeyW?1:0)-(KEYS.ArrowDown||KEYS.KeyS?1:0);if(!x&&!y||K.id!=null||K.go){K.kh=0;return;}K.kh=Math.min(1,(K.kh||0)+dt*2.2);const k=.25+.75*K.kh,[lo,hi,mz]=aimLim();K.az=cl(K.az+x*k*.34*dt,-mz,mz);K.ang=cl(K.ang+y*k*30*dt,lo,hi);}
// Nobody rushes a kickoff, so there the first touch starts the aim.
function snapKick(){if(K.kind==='ko'){K.st='aim';K.t=0;K.s=0;return;}K.st='snap';K.t=0;K.s=0;sfx('snap');$('hint').textContent='';}
function strike(){if(!K)return;if(K.st==='snap'){K.go=1;return;}if(K.st!=='aim')return;K.st='swing';K.t=0;K.go=0;K.id=null;}
function boot(){K.v=kv();K.hook=gs()*.028*(1.35-K.p.skl/100)*(has(K.p,'Metronome')?.35:1)+(K.kind==='fg'?gs()*kdiff(HURRY.sd)*hurried():0);K.st='fly';K.t=0;K.b0={x:0,y:0,z:0};sfx('kick');K.df.forEach(d=>{if(Math.abs(d.y)<1.6)d.j0=K.s-.02;});}
function blocked(d,b){K.res='blk';K.by=d;K.end=1;K.bk=b;sfx('hit');shake=.25;K.hit=d.k!=='line'&&d.k!=='lane';}
function kickTick(dt){if(K.bonk)K.bonk.t+=dt;fakeBtn(canFake());if(K.kind==='on'){hopTick(dt);return;}if(K.st==='set')return;if((K.st==='snap'||K.st==='aim')&&!K.end)kickKeys(dt);K.t+=dt;rushTick(K.end?dt*.4:dt);
  if(K.st==='snap'){if(K.t>=KICK.snap*(K.kind==='punt'?1.5:1)){K.st='aim';K.t=0;if(K.fk){fakeKick();return;}if(K.go)strike();}return;}
  if(K.st==='aim'){if(!K.end&&K.df.some(d=>d.k==='edge'&&d.u>=1)){K.late=1;blocked(K.df.find(d=>d.u>=1),{x:.3,y:0,z:.4});}if(K.end&&(K.end-=dt)<=0)kickOver();return;}
  if(K.st==='swing'){if(K.t>=(K.kind==='ko'?KO.up:KICK.swing))boot();return;}
  if(K.dk){doinkTick(dt);return;}
  // once it clears the rush the camera follows it from the same angle, and time slows as the ball gets to the posts. A tap hurries it along.
  if(K.kind==='ko'&&!K.up&&K.up!==0&&K.b0.x>=10){const q=koPosts(t=>kpos(t,K.ang,K.v,K.az,K.hook));K.up=q&&q.z>.6&&Math.abs(q.y)<6.5?1:0;if(K.up){K.d=KOPOST;$('hint').textContent='';}} // it has the distance: stay behind the ball and watch
  if(K.kind==='ko'&&K.up===0&&K.fol==null&&K.t>=.75&&K.b0.x>=11){K.fol=koCam()?1:0;if(K.fol){K.far=1;K.d=KOPOST;K.t0=K.t;K.fl=flight(K.ang,K.v,K.az,K.hook,1);$('hint').textContent=say('Tap to cut to the field.','Space or click to cut to the field.');}}
  if(K.fol)K.side=(K.side||0)+(K.b0.y*.92-(K.side||0))*(1-Math.exp(-dt*6));
  if(K.kind!=='punt'&&(K.kind!=='ko'||K.up)&&!K.far&&!K.res&&K.b0.x>=11)K.far=1;if(K.far){K.fz=Math.min(1,(K.fz||0)+dt*1.1);K.cam=(K.cam||0)+(cl(K.b0.x-2-(K.fol?Math.max(0,K.b0.z-4)*.9:0),0,K.d-9)-(K.cam||0))*(1-Math.exp(-dt*5));const q=kpos(K.t,K.ang,K.v,K.az,K.hook),y=kpr(q.x,q.y,Math.max(0,q.z)).y-(K.pan||0);K.pan=(K.pan||0)+(Math.min(H*.8,Math.max(0,100-y))-(K.pan||0))*(1-Math.exp(-dt*12));}const slow=K.far&&!K.res&&K.b0.x>K.d-9?.42:1;K.t+=dt*((K.quick?2.4:1.15*slow)-1);const b=kpos(K.t,K.ang,K.v,K.az,K.hook),a=K.b0;
  if(!K.res&&b.x<11)for(const d of K.df)if(d.x>=a.x&&d.x<b.x){const k=(d.x-a.x)/(b.x-a.x||1),y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k;if(Math.abs(y-d.y)<KICK.wide&&z<d.arm+KICK.jump){blocked(d,{x:d.x,y,z});break;}}
  if(K.far&&K.res!=='good')refHit(a,b);K.b0=b;
  if(K.kind==='ko'&&K.fol===0||K.fol&&(1-K.t/K.fl.t)*K.fl.T/PUNT.hang*KO.hang<=KO.cut){koCut();return;}
  if(K.kind==='punt'&&!K.res&&b.x>=11&&K.t>=.75){const k=K;K=null;const f=flight(k.ang,k.v,k.az,k.hook,1);if(call2()){M.phase='call';puntDice(f);M.banShow=1;route();return;}if(duo()){swapSides();duoView();}puntLive({s:duo()?1:0,p:k.p,f,at:k.t/f.t*f.T*hangPlus(k.p),head:cl((k.s-.6)*5.2,3,14)});return;} // from here it is a live play
  if(!K.end){if(K.kind==='punt'||K.kind==='ko'&&!K.up){if(b.z<=0&&K.t>.3){K.b0.x=11;K.t=Math.max(K.t,.75);}}else if(b.x>=K.d&&!K.res){if(doink(a,b))return;K.res=b.z>=3.33&&Math.abs(b.y)<=3.1?'good':b.z<3.33?'short':'wide';K.end=1.3;kickCall();}else if(b.z<=0&&K.t>.3&&!K.res){K.res='short';K.end=.8;sfx('bad');}}
  if(koOops()&&!K.oops){K.oops=1;sfx('bad');}if(K.end&&(K.end-=dt)<=0)kickOver();}
function kickCall(){if(K.kind==='ko'){if(K.res==='good'){K.end=KOGAG.up+KOGAG.off;sfx('td');}else sfx('whistle');return;}if(K.res==='good'){sfx('whistle');if(K.d>=55)ach('fg55');}else sfx('bad');}
// A kickoff through the uprights: the officials put their arms up out of habit, then remember and wave it off. Seconds for each.
const KOGAG={up:1.1,off:1.6};
const koOops=()=>K.kind==='ko'&&K.res==='good'&&K.end<KOGAG.off;
// ---- doinks (Sam) ----
// The ball meets the iron when it gets to the posts within DOINK.w yards of an upright or the crossbar. Which side of the metal it hit decides most of it, luck the rest.
const DOINK={w:.27,dbl:.14};
function doink(a,b){const k=(K.d-a.x)/(b.x-a.x||1),y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k,s=Math.sign(y)||1,off=Math.abs(y)-3.1,up=Math.abs(off)<DOINK.w&&z>3.33&&z<11,bar=!up&&Math.abs(z-3.33)<DOINK.w&&off<0;if(!up&&!bar)return false;
  startDoink(up?'up':'bar',{x:K.d,y:up?s*3.1:y,z:bar?3.33:z},R()<(up?(off<0?.68:.14):(z>3.33?.7:.18)),up&&R()<DOINK.dbl);return true;}
function startDoink(kind,p,ok,dbl){const s=Math.sign(p.y)||1;K.dk={kind,ok,dbl,s,t:0,n:1,sh:1};K.p0=p;K.hold=.16;if(dbl){const T=.55;K.dv={x:0,y:(s*.6-p.y)/T,z:(3.33-p.z)/T+5.35*T};K.dk.T=T;}else doinkOff();clang();}
function clang(){shake=.25;if(!FAST&&G.opt.snd){tone(1180,.5,'square',.06,1120);tone(1770,.7,'triangle',.07,1700);}haptic('hit');}
function doinkOff(){const d=K.dk,s=d.s;d.T=9;K.dv=d.ok?{x:4.5,y:d.kind==='up'&&!d.dbl?-s*3:0,z:d.kind==='up'&&!d.dbl?.5:4}:{x:d.kind==='up'&&!d.dbl?2:-4.5,y:d.kind==='up'&&!d.dbl?s*4.5:s,z:d.kind==='up'&&!d.dbl?1:4.5};}
const doinkPos=(t=K.dk.t)=>{const p=K.p0,v=K.dv;return{x:p.x+v.x*t,y:p.y+v.y*t,z:p.z+v.z*t-5.35*t*t};};
function doinkTick(dt){const d=K.dk;d.sh*=Math.exp(-dt*3.2);K.pan=(K.pan||0)*Math.exp(-dt*2.5);if(K.hold>0){K.hold-=dt;return;}{const a=doinkPos();d.t+=dt*(K.quick?1.6:.8);if(!d.ok)refHit(a,doinkPos());}if(d.dbl&&d.n===1&&d.t>=d.T){K.p0=doinkPos();d.n=2;d.t=0;d.sh=1;K.hold=.16;doinkOff();clang();return;}
  if(!K.res&&d.T===9&&d.t>.55){K.res=d.ok?'good':'wide';K.end=1.3;K.why=(d.dbl?'Double doink':d.kind==='up'?'Doink off the upright':'Doink off the crossbar')+(d.ok?', and in':K.bonk?', and off the referee':'');kickCall();ach('doink');if(d.ok)ach('doinkin');if(d.dbl)ach('doink2');}
  if(koOops()&&!K.oops){K.oops=1;sfx('bad');}if(K.end&&(K.end-=dt)<=0)kickOver();}
// A low ball that misses can find one of the two officials under the posts (Sam). It drops in front of him and he goes down.
const REF={x:.8,y:5.3,r:.9,h:3.2};
function refHit(a,b){const X0=K.d+REF.x;if(K.bonk||a.x>=X0||b.x<X0)return;const k=(X0-a.x)/(b.x-a.x||1),y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k,e=Math.sign(y);if(z<.1||z>REF.h||Math.abs(Math.abs(y)-REF.y)>REF.r)return;
  K.bonk={e,t:0,x:X0-.1,y,z};shake=.2;sfx('hit');haptic('hit');ach('refhit');if(K.end)K.end=Math.max(K.end,1.9);K.why=(K.why?K.why+', and':'Right')+' off the referee';}
const bonkPos=()=>{const q=K.bonk,t=q.t;return{x:q.x-2.6*t,y:q.y+q.e*1.3*t,z:q.z+2.4*t-5.35*t*t};};
// A man who gets to the kicker can leave him with a minor injury. He stays in, with less leg.
function kickHurt(k){const p=k.p;if(!k.hit||!G.opt.inj||p.fill||p.inj||R()>.15*(1-.15*G.fac.med))return'';p.sev=1;p.it=pick(['Ankle sprain','Tight hamstring']);p.inj=ri(1,2);p.ph=1;p.sx=0;return lastN(p)+' is shaken up: '+p.it.toLowerCase()+', less leg on his kicks';}
function kickOver(){fakeBtn(false);const k=K;K=null;M.phase='call';const hurt=kickHurt(k);const w={blk:k.late?'Too slow, they got there first':'Blocked',short:'Short',wide:kpos(k.t,k.ang,k.v||20,k.az,k.hook||0).y>0?'Wide right':'Wide left',good:''}[k.res],w2=k.why||w,why=[w2,hurt].filter(Boolean).join('. ');
  if(k.kind==='ko')koPostOver(k);
  else if(k.kind==='punt'){M.clk=Math.max(0,M.clk-6);const x=M.los-8,o=M.pos;if(x>0){M.ban=['Punt blocked!',hurt];turn(cl(100-x,1,99));}else if(R()<.5){M.ban=['Blocked, safety!',['Out of the end zone',hurt].filter(Boolean).join('. ')];score(1-o,2);turnTo(1-o,ri(30,42));}else{M.ban=['Blocked, touchdown!',['They fall on it in the end zone',hurt].filter(Boolean).join('. ')];defTD(1-o);}}
  else{if(k.kind==='fg')M.clk=Math.max(0,M.clk-5);kickDone(k.res==='good',k.kind==='xp',k.d,why);}M.banShow=1;route();}
// ---- the onside kick ----
function hopSet(){K.b={x:0,y:0,z:.15};K.cam=0;K.cy=0;K.cd=0;K.r=kdiff(HOP.r);K.win=HOP.win+(K.p.skl-70)*.012;K.men=[];for(let i=0;i<5;i++){{const e=i%2?1:-1;K.men.push({me:1,x:-.6-(i%2)*.5,y:e*(2.2+Math.floor(i/2)*2.2),ox:.2+R()*1.6,oy:e*(1.7+Math.floor(i/2)*.9)});}K.men.push({me:0,x:11+(i%2)*1.6,y:(i-2)*2.8,ox:1+R()*1.4,oy:(i-2)*1.15});}}
function hopKick(){K.st='hop';K.t=0;const s=R()<.5?-1:1;K.v={x:12.5+R()*1.5,y:s*(1.5+R()*2.5),z:3.4};K.n=0;$('hint').textContent='';sfx('kick');}
function bounce(){const b=K.b,v=K.v;K.n++;b.z=.15;if(!K.live){v.z=4+R()*1.6;v.y+=(R()-.5)*3;return;}
  // an oval ball never comes off the turf the way it went in: a new direction every hop, drifting back toward the middle so it stays on the screen
  const m=3.4+R()*4.4,s=Math.abs(b.y)>3?-Math.sign(b.y):R()<.6?-Math.sign(v.y||1):Math.sign(v.y||1);v.y=s*m;v.x=(b.x>14?-1.2:.8)+(R()-.5)*5;v.z=HOP.up[0]+R()*HOP.up[1];noise&&!FAST&&G.opt.snd&&noise(.05,.25,300);}
function hopTick(dt){if(K.st!=='hop')return;K.cd=Math.max(0,K.cd-dt);if(!K.end)dt*=HOP.pace[PC?1:0];K.t+=dt;const b=K.b,v=K.v;
  if(!K.end){v.z-=(K.live?HOP.fall:HOP.g)*dt;b.x+=v.x*dt;b.y+=v.y*dt;b.z+=v.z*dt;if(K.live){const q=hopXY();if(q.x<44&&v.y<0||q.x>W-44&&v.y>0)v.y*=-.5;}if(b.z<=.15&&v.z<0)bounce();if(!K.live&&b.x>=10){K.live=1;K.lt=0;v.x*=.25;sfx('switch');}if(K.live){K.lt+=dt;if(K.lt>=K.win){K.res='lost';K.end=1;sfx('bad');}}}
  const u=K.live?cl(K.lt/K.win,0,1):0,run=1-Math.exp(-dt*2.6);K.men.forEach(m=>{const g=m.me?1.9-u*.6:2.2-u*1.9;const tx=K.res&&(K.res==='got')===!!m.me&&m.ox===K.men[m.me?0:1].ox?b.x:b.x+m.ox*g,ty=K.res&&tx===b.x?b.y:b.y+m.oy*g;m.vx=tx-m.x;m.vy=ty-m.y;m.x+=m.vx*run;m.y+=m.vy*run;});
  K.cam+=(Math.max(0,b.x-1.5)-K.cam)*(1-Math.exp(-dt*3));
  if(K.end&&(K.end-=dt)<=0){const ok=K.res==='got';K=null;$('hint').textContent='';M.phase='call';kickoff(0,ok?1.1:1e-9);if(ok)ach('onside');else M.ban=['Onside kick fails','They fell on it first'];M.banShow=1;route();}}
const hopXY=()=>kpr(K.b.x,K.b.y,K.b.z+.1);
function hopTap(p,mouse){if(!K.live){K.soon=K.t;K.mx=p;sfx('juke');return;}if(K.end||K.cd>0)return;const q=hopXY(),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<=K.r*(mouse?HOP.mouse:HOP.touch)){K.res='got';K.end=.9;K.b.z=.2;sfx('catch');}else{K.cd=HOP.miss;K.mx=p;sfx('juke');}}
// ---- touches ----
function kickDown(e,p){if(K.fol){koCut();return;}if(K.st==='fly'&&K.far){K.quick=1;return;}if(K.st==='set'){if(K.kind==='on'){hopKick();return;}snapKick();}if(K.st==='hop'){hopTap(p,e.pointerType==='mouse');return;}if((K.st==='snap'&&!K.go||K.st==='aim')&&K.id==null){K.id=e.pointerId;K.x0=p.x;K.y0=p.y;K.a0=K.ang;K.z0=K.az;K.mv=0;}}
function kickMove(p){if(K.st!=='snap'&&K.st!=='aim')return;const f=G.opt.push?-1:1,dx=p.x-K.x0,dy=p.y-K.y0;if(Math.hypot(dx,dy)>7)K.mv=1;if(!K.mv)return;{const[lo,hi,mz]=aimLim();K.ang=cl(K.a0+dy*f*.22,lo,hi);K.az=cl(K.z0-dx*.0011*f,-mz,mz);};}
function kickUp(e){K.id=null;if(e.type==='pointerup'&&K.mv)strike();K.mv=0;}
function kickKey(){if(K.fol){koCut();return;}if(K.st==='set')K.kind==='on'?hopKick():snapKick();else if(K.kind!=='on')strike();}
// ---- drawing ----
// Perspective: the camera is 9 yards behind the ball and 4 yards up. It runs after the ball, up to 18 yards short of the posts on a field goal.
function kpr(x,y,z){const f=duo()?W*.87:H*1.25,d=Math.max(1.2,x+9-(K.cam||0));return{x:W*(K.kind==='on'?.5:.42+.08*(K.fz||0))+(y-(K.side||0))*f/d,y:H*.4+(K.pan||0)+(KICK.cam+1.3*(K.fz||0)-z)*f/d*.9,s:f/d};}
function kman(ti,home,x,y,n,o){o=o||{};const q=kpr(x,y,o.z||0),g=kpr(x,y,0),p=pal(ti,home),im=poseSprite(p[0],p[1],p[2],p[3],SKIN[Math.abs(Math.round((o.id||0)*7+ti))%6],n,!!o.ball),k=q.s*(o.h||2.15)/21;
  X.fillStyle='#0004';X.beginPath();X.ellipse(g.x,g.y,q.s*.55,q.s*.16,0,0,7);X.fill();X.save();X.translate(q.x,q.y);X.scale(o.f||1,1);X.drawImage(im,-PX*k,-PY*k,PW*k,PH*k);X.restore();}
function kball(b,spin,min){const q=kpr(b.x,b.y,b.z),sh=kpr(b.x,b.y,0),r=Math.max(min||5,q.s*.3);if(!b.fan&&!(b.x>kback()+WALL.gap)){X.fillStyle='#0005';X.beginPath();X.ellipse(sh.x,sh.y,Math.max(3,sh.s*.27),Math.max(1.5,sh.s*.09),0,0,7);X.fill();}X.save();X.translate(q.x,q.y);X.rotate(spin);leather(r,1.4,-.2);X.restore();}
function kfield(){const hz=H*.4+(K.pan||0);if(duo()){if(M.who===1)X.setTransform(0,DPR,-DPR,0,H*DPR,0);else X.setTransform(0,-DPR,DPR,0,0,W*DPR);}else X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;X.fillStyle=M.wx.t==='dome'?'#3a3f4a':M.wx.t==='snow'?'#93a6b5':M.wx.t==='rain'?'#5b6b78':'#5aa7d6';X.fillRect(0,0,W,hz);const C=CROWD||crowd();
  if(shake>0){shake-=1/60;X.translate(gs()*3,gs()*3);}
  // The posts stand on the end line. Behind them there is only a short apron, the wall, and the fans right on top of it (Sam: no field behind the goal).
  const snow=M.wx.t==='snow',B=kback(),WL=B+WALL.gap,near=(K.cam||0)-7.5,band=(a,b,col)=>{a=Math.max(a,near);if(b<=a)return;const p=kpr(b,0,0),q=kpr(a,0,0);X.fillStyle=col;X.fillRect(0,p.y,W,q.y-p.y+1);},line=(x,col,w)=>{if(x<near)return;const p=kpr(x,0,0),h=Math.max(w>.1?2:1,p.s*w);X.fillStyle=col;X.fillRect(0,p.y,W,h);};
  const base=kpr(WL,0,0),top=kpr(WL,0,WALL.h),up=kpr(WL,0,WALL.h+CRH),yay=K.res==='good'&&!koOops(),im=C.set[yay&&M.home===1?1:0][Math.floor(performance.now()/(yay?130:420))%4],tw=CRW*base.s;for(let x=base.x-Math.ceil(base.x/tw)*tw;x<W;x+=tw){const a=Math.round(x);X.drawImage(im,a,up.y,Math.round(x+tw)-a,top.y-up.y+1);}X.fillStyle='#0a1f1559';X.fillRect(0,up.y,W,top.y-up.y+1);X.fillStyle='#14251b';X.fillRect(0,up.y-Math.max(2,base.s*.25),W,Math.max(2,base.s*.25));
  X.fillStyle=TEAMS[M.home===1?G.me:M.opp].c2;X.fillRect(0,top.y,W,base.y-top.y);X.fillStyle='#14251b';X.fillRect(0,top.y,W,Math.max(1.5,base.s*.12));
  X.fillStyle=snow?'#a7b8bd':'#27613a';X.fillRect(0,base.y,W,Math.max(0,H-base.y));const zg=B-10,ph=((zg%5)+5)%5;for(let i=Math.floor((zg-ph)/5)-1;i*5+ph+5>near&&i>-9;i--){const a=i*5+ph;band(a,a+5,snow?(i%2?'#cfdcdc':'#c2d1d2'):i%2?'#3a8a48':'#348042');line(a+5,'#f4f1e688',.08);}
  band(zg,B,TEAMS[M.opp].c1);line(zg,'#f4f1e6',.12);
  [-1,1].forEach(e=>{const quad=(y0,y1,col)=>{const n=Math.max(near,-7.5),p=[[n,y0],[B,y0],[B,y1],[n,y1]].map(q=>kpr(q[0],e*q[1],0));X.fillStyle=col;X.beginPath();p.forEach((q,k)=>k?X.lineTo(q.x,q.y):X.moveTo(q.x,q.y));X.fill();};quad(FW/2,400,snow?'#a7b8bd':'#27613a');quad(FW/2,FW/2+.8,'#f4f1e6');});line(B,'#f4f1e6',.14);}
// How far away the posts are, from where the ball is kicked.
const WALL={gap:4.5,h:1.4};
const kback=()=>K.kind==='punt'?110-M.los+PUNT.back:K.kind==='ko'||K.kind==='on'?75:K.d;
// Where the ball goes once it is past the posts: off the wall, into the seats, or over the top and gone (null).
function pastPosts(b){const WL=K.d+WALL.gap;if(b.x<=WL)return b;const P=K.dk?doinkPos:t=>kpos(t,K.ang,K.v,K.az,K.hook);let t=K.dk?K.dk.t:K.t,c=b;while(t>0&&c.x>WL)c=P(t-=.02);const u=b.x-WL;
  if(c.z<WALL.h)return{x:WL-.2-Math.min(2.6,u*.3),y:c.y,z:.15+Math.abs(Math.sin(u*.7))*.8*Math.exp(-u*.16)};if(c.z<WALL.h+CRH)return{x:WL-.05,y:c.y,z:c.z,fan:1};return b.z<WALL.h+CRH?null:b;}
// The orange ribbon on top of each upright (Sam), blown by the real wind: it hangs in still air, streams sideways in a crosswind, and lifts but stays short when the wind is along the kick.
function ribbon(x,y,sc){const w=M.wx.w||0,n=7,u=Math.max(3.8,sc*.27),lift=Math.min(1.45,w*.125),side=w?M.wx.y/w*windDir():0,t=performance.now()/1000*(3+w*.5);let px=x,py=y;const l=[];for(let i=0;i<n;i++){const a=cl(lift+Math.sin(t-i*.9)*(w?.1+Math.min(.22,w*.02):.04),0,1.6);l.push([px,py]);px+=Math.sin(a)*side*u*1.05;py+=Math.max(.12,Math.cos(a))*u+(w?Math.sin(t*1.3-i)*u*.12:0);}
  X.fillStyle='#14251b';l.forEach(q=>X.fillRect(q[0]-u/2-1.2,q[1]-u/2-1.2,u+2.4,u+2.4));X.fillStyle='#ff6a1f';l.forEach(q=>X.fillRect(q[0]-u/2,q[1]-u/2,u+.4,u+.4));}
function drawKick(){if(K.kind==='on'){drawHop();return;}if(K.far){drawPosts();return;}kfield();const cx=W*.42,ko_=K.kind==='ko',punt_=ko_||K.kind==='punt',dst=kback(),v=K.v||kv(),fly=K.st==='fly',us=[G.me,M.home!==0],them=[M.opp,M.home===0];
  {const L1=kpr(dst,-3.1,0),R1=kpr(dst,3.1,0),z=kpr(dst,0,3.33),t=kpr(dst,0,11);X.fillStyle='#ffd84a';const w=Math.max(3,L1.s*.25);X.fillRect(L1.x-w/2,t.y,w,z.y-t.y);X.fillRect(R1.x-w/2,t.y,w,z.y-t.y);X.fillRect(L1.x-w/2,z.y-w/2,R1.x-L1.x+w,w);X.fillRect((L1.x+R1.x)/2-w/2,z.y,w,L1.y-z.y);ribbon(L1.x,t.y,t.s);ribbon(R1.x,t.y,t.s);}
  const aiming=K.st==='set'||K.st==='snap'||K.st==='aim',way=aiming&&!K.end?inWay(K.ang,K.az,v):null,col=way?'#ff6a2b':'#fff',men=[],set=K.st==='set';
  K.df.forEach(d=>{const c=Math.abs(d.y)<.2?1:-Math.sign(d.y),r=(Math.floor(K.s*8)+d.i*3)%4,run=d.k==='edge'||(d.k==='loose'||d.k==='lane')&&K.s>d.go,down=K.by===d;
    men.push([d.x,()=>{if(way===d&&!set){const g=kpr(d.x,d.y,0);X.strokeStyle=col;X.lineWidth=3;X.beginPath();X.ellipse(g.x,g.y,g.s*.8,g.s*.24,0,0,7);X.stroke();}kman(...them,d.x,d.y,set?'three':d.j>.05||down?'kjump':d.k==='edge'&&d.u>.88?'dive1':run?'jog'+r:'yay',{f:c,z:d.j*.75,id:d.i,h:2.3});}]);
    if(!((d.k==='loose'||d.k==='lane')&&K.s>d.go+.25)){const oy=d.y0*.96+(d.k==='edge'?0:(d.y-d.y0)*.5),ox=(d.k==='edge'?7.5-Math.min(1,K.s*.3):d.x-1.15);men.push([ox,()=>kman(...us,ox,oy,set?'three':K.s%.9<.3?'punch':'drive',{f:d.i<3?-1:1,id:d.i+9})]);}
    else{const g=Math.min(1,(K.s-d.go)*3);men.push([7,()=>kman(...us,7,d.y0+(d.y0<3?1:-1)*.5*g,'dive2',{f:d.i<3?-1:1,id:d.i+9})]);}});
  let b={x:0,y:0,z:.2},spin=1.57;if(set)b={x:6.8,y:0,z:.2};else if(K.st==='snap'){const u=cl(K.t/(KICK.snap*(punt_?1.5:1)),0,1),h=punt_?1.3:.7;b={x:6.8*(1-u),y:0,z:.2+(h-.2)*Math.min(1,u*2)-(punt_?0:Math.max(0,u-.8)*2.5)};spin=K.t*16;}else if(punt_&&!fly)b={x:0,y:0,z:ko_?.35:1.2};if(ko_&&set)b={x:0,y:0,z:.35};
  if(fly){b=kpos(K.t,K.ang,K.v,K.az,K.hook);spin=K.t*14;}if(K.res==='blk'){const e=1-K.end,q=K.bk;b={x:Math.max(.2,q.x-e*4),y:q.y+e*2.4,z:Math.max(.15,q.z+e*2-e*e*7)};spin=e*20;}b.z=Math.max(.15,b.z);
  const sw=K.st==='swing'?K.t/(ko_?KO.up:KICK.swing):0,after=fly;
  if(ko_)koMen(men,us,them,sw,after);else if(punt_)men.push([-.45,()=>kman(...us,-.45,-.1,after||sw>.4?'kswing':'idle',{id:20})]);
  else{men.push([.05,()=>kman(...us,.05,.95,set||K.st==='snap'&&K.t<KICK.snap*.7?'ready':'knee',{f:-1,id:21,h:2})]);const kx=after?-.25:-1.7+1.3*sw,ky=after?-.6:-2.3+1.7*sw;men.push([kx,()=>kman(...us,kx,ky,after?'kswing':sw?'jog'+Math.floor(sw*3):'idle',{id:20})]);}
  men.push([b.x-.02,()=>kball(b,spin,fly?4:7)]);men.sort((p,q)=>q[0]-p[0]).forEach(m=>m[1]());
  if(aiming&&!K.end){ // the start of the flight, without the wind. White is clear, orange is blocked by the man in the ring.
    X.globalAlpha=set?.45:1;const far=Math.min(20,Math.max(13,K.d*.45)),h=K.kind==='punt'?1:.2;for(let i=1;i<=15;i++){const x=far*i/15,v_=v*drive(K.ang),t=x/(v_*Math.cos(K.ang*Math.PI/180)),c=kpos(t,K.ang,v,K.az,0),q=kpr(x,Math.tan(K.az)*x,v_*Math.sin(K.ang*Math.PI/180)*t-5.35*t*t+h);X.fillStyle='#14251b';X.beginPath();X.arc(q.x,q.y,Math.max(3.6,6.4-i*.2),0,7);X.fill();X.fillStyle=col;X.beginPath();X.arc(q.x,q.y,Math.max(2.4,4.8-i*.18),0,7);X.fill();}X.globalAlpha=1;}
  // side view: how high it goes and whether it gets there
  {const pw=Math.min(250,W*.3),ph=112,px=W-pw-Math.max(12,10),py=44;X.fillStyle='#0a1f15e8';X.fillRect(px,py,pw,ph);const rng=ko_?88:punt_?75:Math.max(62,K.d+8),S=(pw-24)/rng,gx=px+12,gy=py+ph-14;X.fillStyle='#348042';X.fillRect(px,gy,pw,14);X.fillStyle='#ff6a2b';K.df.forEach(d=>X.fillRect(gx+d.x*S-1,gy-reach(d)*S*1.5,3,reach(d)*S*1.5));if(!punt_){X.fillStyle='#ffd84a';X.fillRect(gx+K.d*S,gy-11*S*1.3,3,7.7*S*1.3);X.fillRect(gx+K.d*S,gy-3.33*S*1.3,3,3.33*S*1.3);}else if(ko_){X.fillStyle='#ffd84a';X.fillRect(gx+KOPOST*S,gy-11*S*1.3,3,7.7*S*1.3);X.fillRect(gx+KOPOST*S,gy-3.33*S*1.3,3,3.33*S*1.3);}
    X.fillStyle='#fff';let zf=0;for(let t=0;t<8;t+=.02){const c=kpos(t,K.ang,v,0,0);if(c.x>=K.d){zf=c.z;break;}}for(let t=0;t<6;t+=.13){const c=kpos(t,K.ang,v,0,0);if(c.z<0)break;X.fillRect(gx+c.x*S-1.5,gy-c.z*S*1.3-1.5,3,3);}
    const msg=way&&!set?'He blocks that':K.kind==='fg'&&K.st==='aim'&&hurried()>.25?'Getting set':!punt_&&zf<3.6?'Not enough distance':punt_?(ko_?koRead():puntRead()).T.toFixed(1)+' s hang':'Good height';label(Math.round(K.ang)+'°  '+msg,px+pw/2,py+13,msg[0]==='G'||punt_&&!way?'#8fe388':'#ffb13a',14);}
  // wind
  {const x=70,y=80;X.fillStyle='#0a1f15e8';X.fillRect(x-56,y-36,112,84);if(M.wx.w){X.save();X.translate(x,y);X.rotate(Math.atan2(-M.wx.x*windDir(),M.wx.y*windDir()));X.fillStyle='#9fe3ff';X.fillRect(-22,-3,32,6);X.beginPath();X.moveTo(24,0);X.lineTo(8,-11);X.lineTo(8,11);X.fill();X.restore();}label(M.wx.w?'Wind '+Math.round(M.wx.w)+' mph':'No wind',x,y+34,'#fff',14);}
  {const r=punt_&&aiming?ko_?koRead():puntRead():null;if(r&&ko_)label(r.oob&&r.x>0?'Out of bounds: they get it at the '+KO.oob:r.x<=-10?'Through the end zone: touchback':r.x<=0?'Into the end zone':'Comes down near the '+Math.max(1,Math.round(r.x))+', '+r.yd+' yards',cx,78,r.oob||r.x<=-10?'#ff6a2b':r.x<=0?'#ffb13a':r.x<=8?'#8fe388':'#fff',16);else if(r&&!set)label(r.oob?(r.x<=0?'Out the back':'Out of bounds near the '+Math.round(cl(r.x>50?100-r.x:r.x,1,50))):r.x<=0?'Into the end zone':'Comes down near the '+Math.round(cl(r.x>50?100-r.x:r.x,1,50))+', '+r.yd+' yards',cx,78,r.x<=0?'#ffb13a':r.x<=12?'#8fe388':'#fff',16);}label(ko_?'Kickoff':punt_?'Punt':K.kind==='xp'?'Extra point':K.d+'-yard field goal',cx,54,'#fff',20);if(hurtLeg(K.p)<1)label(lastN(K.p)+' is hurt: less leg',cx,76,'#ffb13a',14);
  if(K.st==='aim'&&!K.end&&K.T-K.s<1.1)label('Kick it!',cx,H*.9,Math.floor(K.s*8)%2?'#ffd84a':'#ff6a2b',26);if(K.res==='blk')label(K.late?'Too slow!':'Blocked!',cx,H*.3,'#ff6a2b',30);
  weather();}
// The kickoff: your ten men spread along the line waiting for the kicker, theirs waiting ten yards off and deeper, the ball on a tee.
function koMen(men,us,them,sw,after){const run=after?K.t:0,j=i=>'jog'+(Math.floor((K.t||0)*8)+i*3)%4;for(let i=0;i<10;i++){const y=(i-4.5)*2.95,x=after?-1+run*7:-1;men.push([x,()=>kman(...us,x,y,after?j(i):'ready',{f:y<0?1:-1,id:i+9})]);}
  for(let i=0;i<5;i++)men.push([10+run*4,()=>kman(...them,10+run*4,(i-2)*5.6,after?j(i):'ready',{f:i<2?1:-1,id:i,h:2.2})]);for(let i=0;i<5;i++)men.push([26+run*4,()=>kman(...them,26+run*4,(i-2)*5+1.6,after?j(i):'ready',{f:i<2?1:-1,id:i+5,h:2.2})]);{const u=K.fol?cl((K.t-K.t0)/(K.fl.t-K.t0)*1.5,0,1):0,x=63+(K.fol?(cl(K.fl.x,40,72)-63)*u:0),y=K.fol?cl(K.fl.y,-24,24)*u:0;men.push([x,()=>kman(...them,x,y,u>0&&u<1?j(3):'ready',{id:3,h:2.2})]);}
  if(!after)men.push([.01,()=>{const q=kpr(0,0,0);X.fillStyle='#ff6a2b';X.fillRect(q.x-q.s*.12,q.y-q.s*.2,q.s*.24,q.s*.22);}]);
  const kx=after?.35:-2.6+2.2*sw,ky=after?-.5:-2.1+1.6*sw;men.push([kx,()=>kman(...us,kx,ky,sw>.82||after?'kswing':sw?j(0):'idle',{id:20})]);}
function drawHop(){kfield();const us=[G.me,M.home!==0],them=[M.opp,M.home===0],b=K.b,men=[],set=K.st==='set',won=K.res==='got';
  const l=kpr(10,0,0);if(l.y<H*1.2){const w=Math.max(4,l.s*.2),c=K.live?'#8fe388':'#ffd84a';X.fillStyle='#0a1f15';X.fillRect(0,l.y-w/2-1.5,W,w+3);X.fillStyle=c;X.fillRect(0,l.y-w/2,W,w);[.09,.91].forEach(k=>label('10 yards',W*k,l.y-w/2-12,c,16));}
  K.men.forEach((m,i)=>{const mv=Math.hypot(m.vx||0,m.vy||0)>.35,on=K.res&&won===!!m.me&&i===(m.me?0:1),n=set?'ready':on?'dive2':mv?'jog'+(Math.floor(K.t*8)+i*3)%4:'ready';men.push([m.x+(on?.1:0),()=>kman(...(m.me?us:them),m.x,m.y,n,{f:m.y>b.y?-1:1,id:i})]);});
  if(set)men.push([-1.8,()=>kman(...us,-1.8,-1,'idle',{id:20})]);const ball=()=>{const q=hopXY();if(K.live&&!K.end){const u=1-K.lt/K.win,rr=K.r*(PC?.8:HOP.touch);X.strokeStyle='#0a1f15';X.lineWidth=8;X.beginPath();X.arc(q.x,q.y,rr,0,7);X.stroke();X.strokeStyle=u<.35?'#ff6a2b':'#ffd84a';X.lineWidth=5;X.beginPath();X.arc(q.x,q.y,rr,-1.57,-1.57+6.283*u);X.stroke();}kball(b,(K.t||0)*9+(K.n||0)*1.7,15);};
  men.sort((p,q)=>q[0]-p[0]).forEach(m=>m[1]());ball();
  if(!K.live&&K.soon!=null&&K.t-K.soon<.6)label('Too early',K.mx.x,K.mx.y-34,'#ff6a2b',20);else if(K.cd>0&&K.mx)label('Missed',K.mx.x,K.mx.y-34,'#ffb13a',16);
  label(K.res?won?'Got it!':'They got it':K.live?'Tap the ball!':set?'Onside kick':'Let it cross the gold line',W/2,54,K.res&&!won?'#ffb13a':K.live?'#ffd84a':'#fff',K.live||K.res?28:20);weather();}

// The same shot, following the ball to the posts. The ball is in front of the iron until it gets there, behind it after.
function drawPosts(){const d=K.d,us=[G.me,M.home!==0],them=[M.opp,M.home===0];kfield();
  const see=x=>x+9-K.cam>2.4;K.df.slice().sort((p,q)=>q.x-p.x).forEach(m=>{if(see(m.x))kman(...them,m.x,m.y,'yay',{id:m.i,h:2.3});});if(K.kind==='ko'){const mn=[];koMen(mn,us,them,1,true);mn.filter(m=>m[0]<40?see(m[0]):m[0]+9-K.cam>8).sort((p,q)=>q[0]-p[0]).forEach(m=>m[1]());}else if(see(6.4))for(let i=0;i<7;i++)kman(...us,6.4,(i-3)*1.3,'drive',{id:i+9});if(K.kind!=='ko'&&see(-.25))kman(...us,-.25,-.6,'kswing',{id:20});
  const b_=K.bonk?bonkPos():K.dk?doinkPos():kpos(K.t,K.ang,K.v,K.az,K.hook),b=K.bonk?b_:pastPosts(b_)||{gone:1,x:999,y:0,z:9},spin=b.fan?.6:K.bonk?K.bonk.t*9:K.dk?K.dk.t*24+K.dk.n:K.t*14;b.z=b.z<.15?.15+.9*Math.abs(Math.sin(b.z*.4))*Math.exp(b.z*.09):b.z; // it hops when it comes down
  const ball=()=>{if(!b.gone)kball(b,spin,17);},iron=()=>{const sh=K.dk?K.dk.sh*Math.sin(performance.now()/16)*(K.dk.kind==='up'?5:3):0,L1=kpr(d,-3.1,0),R1=kpr(d,3.1,0),z=kpr(d,0,3.33),t=kpr(d,0,11),w=Math.max(5,z.s*.26),hit=K.dk&&K.hold>0,bar=(c,g)=>{X.fillStyle=c;[L1,R1].forEach(q=>{for(let i=0;i<6;i++){const y0=t.y+(z.y-t.y)*i/6;X.fillRect(q.x-w/2-g+sh*(6-i)/6,y0-g,w+g*2,(z.y-t.y)/6+1+g*2);}});X.fillRect(Math.min(L1.x,R1.x)-w/2-g,z.y-w/2-g+sh*.3,Math.abs(R1.x-L1.x)+w+g*2,w+g*2);X.fillRect(z.x-w/2-g,z.y,w+g*2,L1.y-z.y+g);};bar('#14251b',2);bar(hit?'#fff':'#ffd84a',0);ribbon(L1.x+sh,t.y,t.s);ribbon(R1.x+sh,t.y,t.s);};
  // the officials under the posts make the call
  const refs=()=>[-1,1].forEach(e=>{const q=kpr(d+REF.x,e*REF.y,0),hit=K.bonk&&K.bonk.e===e,n=!K.res||hit?'down':K.res==='good'&&!koOops()?'up':performance.now()%560<330?'out':'in',im=refSprite(SKIN[e>0?1:4],n),k=q.s*3/27;X.save();X.translate(q.x,q.y);if(hit)X.rotate(e*1.45*ease(K.bonk.t/.35));X.drawImage(im,-PX*k,-PY*k,PW*k,PH*k);X.restore();});
  if(b.x>d+REF.x){ball();refs();iron();}else{refs();if(b.x<=d){iron();ball();}else{ball();iron();}} // whatever is farther away is drawn first
  if(K.dk&&K.dk.sh>.45){const q=kpr(K.p0.x,K.p0.y,K.p0.z),r_=(1-K.dk.sh)*70+14;X.strokeStyle='#fff3a0';X.lineWidth=4;for(let i=0;i<9;i++){const a=i*.698+.3;X.beginPath();X.moveTo(q.x+Math.cos(a)*r_*.6,q.y+Math.sin(a)*r_*.6);X.lineTo(q.x+Math.cos(a)*r_,q.y+Math.sin(a)*r_);X.stroke();}}
  const dk=K.dk;
  if(koOops())label('Wait. That was a kickoff.',W/2,H*.19,'#ffb13a',30);else if(K.res)label(K.res==='good'?'Good!':K.bonk?'Off the ref!':K.res==='short'?'Short':dk?'No good':kpos(K.t,K.ang,K.v,K.az,K.hook).y>0?'Wide right':'Wide left',W/2,H*.19,K.res==='good'?'#8fe388':'#ff6a2b',38);else if(dk)label(dk.n===2?'Double doink!':'Doink!',W/2,H*.19,'#ffd84a',40+dk.sh*14);
  weather();}
