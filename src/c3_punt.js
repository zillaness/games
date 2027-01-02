// ===================== LIVE PUNTS AND RETURNS (Sam) =====================
// Once a punt is up it is a live play. The receiving team is the offense here, so x runs toward the end zone they attack and x = 0 is the goal line the punter is aiming at.
// L.st: punt (ball in the air), loose (bouncing, or fumbled), run (somebody is returning it), dead. L.ret marks the whole play, L.fl is the flight, L.ro the loose ball, L.rt the returner.
// hang: how much longer than a kick at the posts the ball stays up. halo: how close the coverage may stand to a man waiting for it. muff: chance to drop it.
// run: how fast the coverage goes while the ball is up. jam: chance a gunner is held up at the line. shed: how fast blocked men get free, free: how much faster than that while the ball is up. tk: tackle chance on a returner. seam: how often the blocks open a real lane. leg: yards a punt carries past a kick at the posts. close, near: when the computer's returner waves for a fair catch, in yards to the nearest free man.
// SKY: the computer's punter mixes it up (Sam). high: how often he hangs one up so his men get there, low: how often he outkicks them, up, down: by how many degrees.
const SKY={high:.3,low:.22,up:[8,13],down:[5,9]};
const PUNT={hang:1.36,halo:1.9,muff:.02,jam:.3,shed:.32,free:2.6,tk:.74,close:5.2,near:9,back:8,leg:4,head:5,run:1.2,seam:.14};
// When you return it yourself, the coverage gives you room: Sam found there was almost no chance for a return. ptk picks the number for this punt.
const RETN={run:.93,free:1.3,tk:.6,seam:.25,shed:.3,jam:.5};
// The hit at the catch (Sam): a coverage man close enough times his run to arrive with the ball. try: how often he goes for it. late, off: he means to get there this many seconds after the catch, give or take. Too soon is a flag, and only the computer's men misjudge it: yours that you don't steer play it safe.
// blind: how often a computer man runs through a fair catch anyway. near: how close he has to be, just before the catch.
// now: a hit within this many seconds of the catch finds him flat-footed. tk: then he goes down at least this often. win, pop, base: for this long after the catch a hit at full speed on a man who is not moving yet knocks it loose this often, and a soft one only as often as base. slick: less for each point of skill over 75. brave: how often the computer's returner skips a fair catch he should have taken.
const ATC={try:.75,late:.1,off:.15,blind:.12,near:5,now:.35,tk:.85,win:.8,pop:.5,base:.05,soft:2,hard:6.5,still:3,going:7,slick:.004,brave:.15};
const sinceCatch=()=>L.ret&&L.st==='run'&&L.ct!=null&&L.car===L.rt?L.t-L.ct:99;
const flatFoot=()=>sinceCatch()<ATC.now;
// Chance that this tackle knocks it loose because he has only just caught it (Sam): the harder the tackler is running at him, the likelier, as long as the returner has not got going upfield yet, and only within ATC.win seconds of the catch.
// soft, hard: tackler's speed toward him, yards a second, where it starts to matter and where it counts in full. still, going: the returner's own speed upfield where he starts to be safe and where he is.
const closing=(d,u)=>{const x=u.x-d.x,y=u.y-d.y,m=Math.hypot(x,y)||1;return d.dive>0?9:(d.vx*x+d.vy*y)/m;};
function popNow(u,d){const t=sinceCatch();if(t>ATC.win)return 0;const hi=cl(ATC.pop-(eff(u,'skl')-75)*ATC.slick,ATC.pop-.15,ATC.pop+.1),sp=cl((closing(d,u)-ATC.soft)/(ATC.hard-ATC.soft),0,1),up=1-cl((u.vx-ATC.still)/(ATC.going-ATC.still),0,1);return ATC.base+(hi-ATC.base)*sp*up;}
// how long he needs to get within reach of him, from the speed he has now
function reachIn(a,u){const m=topV(a)*PUNT.run,ac=accOf(a)*.02;let x=a.x-u.x,y=a.y-u.y,vx=a.vx,vy=a.vy,t=0,d;while((d=Math.hypot(x,y))>.88&&t<1){const ex=-x/d*m-vx,ey=-y/d*m-vy,e=Math.hypot(ex,ey),k=e>ac?ac/e:1;vx+=ex*k;vy+=ey*k;x+=vx*.02;y+=vy*.02;t+=.02;}return t;}
// One man a kick. L.tm: a = who, off = seconds after the catch he aims for, on = he is on his way in, blind = he never saw the wave
function timeHit(DF,left){const u=L.rt;if(L.st!=='punt'||L.away||L.fl.oob||left>.6)return;
  if(!L.tm){const a=DF.filter(d=>!mine(d)&&!d.eng&&!d.stun&&d!==L.pn).sort((p,q)=>dist(p,u)-dist(q,u))[0];if(!a||dist(a,u)>ATC.near)return;const safe=!flagsOn()||!M.auto&&(a.user||h2h()),e=ATC.late+gs()*ATC.off;L.tm={a,safe,go:R()<ATC.try,off:safe?Math.max(.05,e):e};}
  const k=L.tm,a=k.a;if(L.fc&&k.fc==null){k.fc=1;k.blind=!k.safe&&R()<ATC.blind;k.go=k.blind;if(k.blind)k.off=gs()*.1;else k.on=0;}
  if(!k.go||a.eng||a.stun)return;if(!k.on&&left+k.off<=reachIn(a,u))k.on=1;if(k.on){a.gx=u.x;a.gy=u.y;a.sp=PUNT.run;a.rd=0;}}
const ptk=k=>(k==='shed'&&L&&L.open?BRK.shed:1)*ptk0(k);
const ptk0=k=>L&&L.ko?(L.rt.user&&!M.auto&&k in KOR?KOR[k]:KO[k]):L&&L.rt&&L.rt.user&&!M.auto&&k in RETN&&!L.sky?RETN[k]:PUNT[k];
const RETPOS=['WR','RB','CB','S','DB'];
const retScore=p=>p.spd*.6+p.skl*.4;
// Who returns punts: the man picked on the Lineup screen, otherwise the best one who does not start.
function returner(t){const ok=t.ros.filter(p=>RETPOS.includes(p.pos)&&avail(p)),c=ok.find(p=>p.id===t.pr);if(c)return c;const l=ok.filter(p=>depth(t,p.pos).indexOf(p)>=START[p.pos]);return (l.length?l:ok).sort((a,b)=>retScore(b)-retScore(a))[0]||filler('WR');}
// The Returns tab on the Lineup screen, in the office and during a game.
function retTab(){const t=me(),now=returner(t),a=t.ros.filter(p=>RETPOS.includes(p.pos)).sort((a,b)=>retScore(b)-retScore(a)),l=a.filter((p,i)=>i<14||p.rk||p===now),st=p=>depth(t,p.pos).indexOf(p)<START[p.pos];
  return'<div class="row" style="margin-bottom:6px"><span class="sp dim">Who brings kicks back. Speed counts most, then skill.'+(G.opt.inj?' Older players get hurt more on returns, young ones hold up.':'')+(retLearn()?' A rookie learns a lot from them.':'')+'</span>'+(t.pr?btn('Let the coach pick','setpr','0','ghost'):'')+'</div>'+l.map(p=>prow(p,'<small class="dim" style="text-align:right;line-height:1.25">'+(st(p)?'Starter':'Backup')+', speed '+p.spd+', skill '+p.skl+'<br>'+retSays(p)+'</small>'+(p===now?'<b class="ok">Returns kicks</b>':avail(p)?btn('Pick','setpr',p.id):''),'none')).join('');}
// ---- the kick ----
// Once in a while everything opens up for the computer's returner and he can go all the way (Sam: rare and beautiful touchdown returns). odds: how often for an average returner, star: more with each point above RACE.mid, seam: what is left of a tackler's chance, shed: how fast blocked men get loose, next to normal, hold: what is left of every tackle try. ko, punt: the same on his ordinary kickoff and punt returns, set so they average what they do in the NFL.
const BRK={odds:.03,star:.0015,seam:.1,shed:.2,hold:.12,ko:.48,punt:.66};
const retGrip=()=>L.open?BRK.hold:L.ko?BRK.ko:BRK.punt;
const openField=u=>(u!==L.me||M.auto)&&R()<cl(BRK.odds+(retScore(u.p)-RACE.mid)*BRK.star,.01,.08);
const puntLeg=(p,s)=>(18.6+p.pow*.08+(has(p,'Big Leg')?1:0))*Math.sqrt(1+(M.bn[s].leg||0)+(M.std==='alt'?.09:0))*hurtLeg(p);
// Close to the goal line he takes something off it, so a normal arc comes down near the goal line and a higher one shorter.
const pooch=(v,los)=>Math.min(v,Math.sqrt(10.7*Math.max(4,100-los+PUNT.back-PUNT.leg-6)));
// The whole flight from where he stands: lx yards downfield, ly to his right, T seconds up. A ball that crosses the sideline ends there.
function flight(ang,v,az,hook,w){const pos=t=>kpos(t,ang,v,az,hook,w);let t=.3;while(t<9&&pos(t).z>0){if(Math.abs(pos(t).y)>CY)break;t+=1/60;}const e=pos(t);return{pos,t,x:e.x,y:e.y,oob:Math.abs(e.y)>CY,T:t*PUNT.hang,ang,v};}
// A better leg keeps the ball up longer as well as kicking it farther, so a good kicker gets his men there and a poor one does not (Sam: invest in a good kicker and you get chances to recover a muff). hang: how much longer from an average leg (mid) to a top one (mid + per). aim: how many degrees higher the computer's top legs kick.
const LEG={mid:75,per:20,hang:.16,aim:5};
const legUp=p=>cl((p.pow-LEG.mid)/LEG.per,-1,1.1),legHang=p=>1+LEG.hang*legUp(p);
const hangPlus=p=>(has(p,'Hang Time')?1.12:1)*legHang(p);
// Muffs. high: added chance for each second it hangs past long. near: added chance with a free man on top of him, fading out at reach yards. fc: what is left of all that when he waved for a fair catch. v: how hard a muffed ball squirts away. slip: how often a man fails to hold on when he gets to it. klong, kv, kslip: the same on a kickoff, which comes in faster.
const MUFF={long:4.9,high:.05,near:.06,reach:7,fc:.7,v:1.7,slip:.45,klong:4.4,kv:3.2,kslip:.72};
const muffUp=(T,n)=>Math.max(0,T-(L.ko?MUFF.klong:MUFF.long))*MUFF.high+MUFF.near*cl(1-n/MUFF.reach,0,1);
// What the aim says before the kick: net spot and hang time.
function puntRead(){const f=flight(K.ang,K.v||kv(),K.az,0,1),x=100-(M.los+f.x-PUNT.back+PUNT.leg+(M.bn[0].punt||0));return{x,yd:Math.round(100-x-M.los),T:f.T*hangPlus(K.p),oob:f.oob};}
// ---- setting it up ----
// kick: who punts, from which side, the flight, how long the coverage has had, and how much of the flight has gone already
function puntLive(k){const s=k.s,r=1-s,los=100-M.los;M.pos=r;M.los=los;M.down=1;M.ltg=100;const sgn=-dirOf(r)||1,x0=los+PUNT.back,f=k.f,yd=f.x+PUNT.leg+(M.bn[s].punt||0),lx=x0-yd,ly=cl(CY+f.y*sgn,-.4,FW+.4),T=f.T*hangPlus(k.p),rp=returner(teamOf(r));
  L={ret:1,play:{f:'Punt',n:'Punt return',r:{},hole:0},dp:{f:'Nickel',n:'Punt cover',a:{LB:[],CB:[],S:[]}},fit:{},flip:1,t:0,ag:[],rec:[],st:'punt',ball:{x:x0,y:CY,z:1},car:null,me:null,time:1,parts:[],txt:[],start:los,kp:k.p,ks:s,
    fl:{t:k.at||0,T,lx,ly,x0,k:yd/f.x,sgn,f,oob:f.oob},sky:k.sky};
  const add=(p,side,role,x,y)=>{const a={p,side,role,x:cl(x,-9,109),y:cl(y,1,FW-1),vx:0,vy:0,face:side==='O'?1:-1,user:(side==='O'?r:s)===0,an:R()*6,stun:0,cd:0,juke:0,jcd:0,dive:0,sta:100,hist:[],fe:gs()*3,fm:1+cl(gs(),-2,2)*.016,rd:.4};L.ag.push(a);return a;};
  const men=(side,pos,n,skip)=>lineup(side,pos,n+2,skip).filter(p=>p!==rp).slice(0,n),head=k.head==null?PUNT.head:k.head;
  // the coverage: two gunners outside, seven men in lanes, the punter last
  const gun=men(s,'CB',2,1).map((p,i)=>{const a=add(p,'D','G',los-head,CY+(i?12.5:-12.5));a.ln=i?1:-1;return a;});
  [...men(s,'LB',4),...men(s,'S',3),...men(s,'CB',1,3)].forEach((p,i)=>{const a=add(p,'D','C',los-.8-head*.2,CY+(i-3.5)*1.7);a.ln=(i-3.5)/3.5*.8;});
  L.pn=add(k.p,'D','P',x0,CY);
  // the return team: a man on each gunner, a wall in the middle, and the returner deep
  men(r,'CB',2,1).forEach((p,i)=>{const g=gun[i],a=add(p,'O','J',g.x-1,g.y+(i?-.4:.4));a.rt='block';a.on=g;if(R()<(r===0&&!M.auto&&!k.sky?RETN.jam:PUNT.jam)){a.eng=g;g.eng=a;g.et=0;}else g.imm=.9;});
  [...men(r,'LB',3),...men(r,'S',2),...men(r,'TE',2),...men(r,'RB',1,1)].forEach((p,i)=>{const a=add(p,'O','B',los-2.4-head*.2-(i%2)*1.5,CY+(i-3.5)*1.9);a.rt='block';});
  const u=L.rt=add(rp,'O','PR',Math.max(cl(los-47,8,60),0),CY+cl((ly-CY)*.35,-6,6));L.qb={p:rp,x:lx,y:ly,vx:0,vy:0,side:'O',role:'QB'};
  if(M.ot)M.otp=(M.otp||0)+1;M.run=0;
  if(!M.auto){L.me=r===0?u:gun.filter(g=>!g.eng)[0]||gun[0];if(duo())L.m2=gun.filter(g=>!g.eng)[0]||gun[0];}
  M.phase='live';UI.coach=false;UI.lob=false;hideCtl();cam={x:cl(los-18,18,82),y:CY,s:H/36};ac=0;
  $('hint').textContent=r===0?say('Tap for a fair catch, or steer away and let it bounce.','Click for a fair catch, or steer away and let it bounce.'):'';padMode();}
// The computer's punter: height for hang time, toward a corner when he is close enough.
function cpuPuntLive(){const s=M.pos,p=kicker(teamOf(s),'P'),v=pooch(puntLeg(p,s),M.los),near=100-M.los<58,wild=(1.4-p.skl/100),side=R()<.5?-1:1,z=near?1:R(),sky=z<SKY.high,mix_=sky?SKY.up[0]+R()*(SKY.up[1]-SKY.up[0]):z<SKY.high+SKY.low?-SKY.down[0]-R()*(SKY.down[1]-SKY.down[0]):0;
  const ang=cl((near?56+R()*6:46+p.skl*.06)+mix_+legUp(p)*LEG.aim*(sky?.3:1)+gs()*3*wild,38,68),az=near&&(has(p,'Coffin Corner')||R()<.35)?side*(.2+R()*.12):side*R()*.16;puntLive({s,p,f:flight(ang,v,az,gs()*.03*wild,-1),at:-.7,head:3,sky});}
// ---- everyone but the ball ----
function puntAI(DF,O){coverAI(DF,O);timeHit(DF,L.fl.T-L.fl.t);}
function coverAI(DF,O){if(L.st==='back'){scoopAI(DF,O);return;}if(L.ko){koAI(DF,O);return;}const f=L.fl,g=L.ro,u=L.rt,air=L.st==='punt',left=f.T-f.t,b=air?{x:f.lx,y:f.ly}:g,scr=!air&&g.muff,due=air&&!f.oob&&!L.away;
  DF.forEach(a=>{a.sp=ptk('run');if(a===L.pn){a.gx=Math.max(b.x+15,a.x-20);a.gy=CY+(b.y-CY)*.4;a.sp=.7;if(f.t<.2)a.sp=0;return;}
    if(scr){a.gx=b.x+g.vx*.2;a.gy=b.y+g.vy*.2;return;}
    if(!air){const i=DF.filter(d=>!d.stun&&!d.eng).sort((p,q)=>dist(p,b)-dist(q,b)).indexOf(a);if(i>=0&&i<2){a.gx=b.x+g.vx*.35-(b.x<14?.8:0);a.gy=b.y+g.vy*.35;if(b.x<14)a.gx=Math.max(a.gx,.5);}else{a.gx=b.x+3;a.gy=b.y+a.ln*7;}return;}
    if(a.role==='G'){const d=dist(a,u);a.gx=b.x+1.3;a.gy=b.y+a.ln*1.2;if(due&&d<PUNT.halo&&left>.02){a.gx=a.x+(a.x-u.x);a.gy=a.y+(a.y-u.y);a.sp=.5;}else if(L.away&&dist(a,b)<2)a.sp=.4;}
    else{a.gx=b.x+4+Math.abs(a.ln)*2;a.gy=cl(b.y+a.ln*9,2,FW-2);if(due&&dist(a,u)<PUNT.halo+.6)a.sp=.15;}});
  O.forEach(a=>{if(a===u){retAI(u,DF,b,left,air,scr);return;}if(scr){a.gx=b.x+g.vx*.2;a.gy=b.y+g.vy*.2;a.sp=1;return;}
    if(!air&&dist(a,b)<4){a.gx=a.x+(a.x-b.x);a.gy=a.y+(a.y-b.y);a.sp=.8;return;} // stay away from a bouncing ball
    const t=a.on&&!a.on.eng&&!a.on.stun?a.on:nearest(a,DF.filter(d=>!d.eng&&!d.stun&&d!==L.pn&&d.x>b.x));if(t&&dist(a,t)<13){const k=Math.min(.6,dist(a,t)*.07);a.gx=t.x+(b.x-t.x)*k;a.gy=t.y+(b.y-t.y)*k;a.sp=1;}else{a.gx=b.x+9;a.gy=b.y+(a.y-b.y)*.6;a.sp=.95;}});}
// Going to the ball, and the computer's choice: let it go, wave, or run it back.
function retAI(u,DF,b,left,air,scr){const cpu=u!==L.me||M.auto;u.sp=1;
  if(air){const d=dist(u,b);
    if(cpu&&!L.think&&left<1.15){L.think=1;const iq=eff(u,'iq');L.brave=R()<cl(ATC.brave+(75-iq)*.006,.06,.4);const deep=b.x<10+(iq-70)*.05;if(L.fl.oob||deep&&R()<.9||d>topV(u)*left+1)L.away=1;}
    if(cpu&&!L.fc&&!L.brave&&!L.away&&left<.62&&left>.3){const n=Math.min(...DF.filter(a=>!a.eng&&!a.stun).map(a=>dist(a,b)-topV(a)*left*.5),99);if(n<PUNT.close&&R()<.25||n<PUNT.near-3&&b.x<14&&R()<.2)fairCatch();}
    if(L.away){u.gx=b.x+4;u.gy=b.y+(b.y>CY?-6:6);u.sp=.7;}else{u.gx=b.x;u.gy=b.y;if(d<.25)u.sp=.1;else if(d<topV(u)*left*.5)u.sp=.65;}return;}
  if(scr){u.gx=b.x+L.ro.vx*.2;u.gy=b.y+L.ro.vy*.2;return;}
  if(cpu){const n=Math.min(...DF.filter(a=>!a.stun).map(a=>dist(a,b)),99);if(n>7&&b.x>4){u.gx=b.x+L.ro.vx*.3;u.gy=b.y+L.ro.vy*.3;return;}}
  u.gx=u.x;u.gy=u.y;u.sp=.1;}
function fairCatch(){if(!L||!L.ret||L.st!=='punt'||L.fc||L.away)return false;L.fc=L.t||.01;addTxt(L.rt,'Fair catch','#fff');sfx('switch');return true;}
// You waved by accident (Sam): the same tap takes it back, up to FCU.last seconds before the catch. FCU.gap: a double tap is not a take-back. No trick to it: the coverage gives him no more room for a wave, and a man who pulled up for it comes again.
const FCU={gap:.25,last:.3};
function waveTap(){if(!L||!L.ret||L.st!=='punt')return false;const left=L.fl.T-L.fl.t;if(!L.fc){if(L.nofc!=null&&L.t-L.nofc<FCU.gap||!fairCatch())return false;if(left>FCU.last+FCU.gap)$('hint').textContent=say('Tap again to take it back.','Click again to take it back.');return true;}
  if(L.t-L.fc<FCU.gap||left<FCU.last)return false;L.fc=0;L.nofc=L.t;if(L.tm&&L.tm.fc){L.tm.fc=null;L.tm.blind=false;L.tm.go=true;}addTxt(L.rt,'Running it back','#fff');sfx('switch');$('hint').textContent=say('Tap for a fair catch.','Click for a fair catch.');return true;}
// He hit the returner before he had the ball, or after he waved for a fair catch.
function kciHit(h){addTxt(h,L.fc?'He waved for it!':'Too early!','#ff6a2b');sfx('hit');shake=.15;finish({t:'kci',x:L.rt.x,by:h,fc:L.fc?1:0});}
// ---- the ball ----
function puntBall(dt,DF,O){if(L.st==='back'){scoopRun(dt,O);return;}const b=L.ball,u=L.rt;
  if(L.st==='punt'){const f=L.fl;f.t+=dt;if(f.t<0){b.x=f.x0;b.y=CY;b.z=L.ko?.3:1.1;return;}if(!f.go){f.go=1;if(f.t<.2)sfx('kick');}
    const at=q=>{const p=f.f.pos(q/f.T*f.f.t);return{x:f.x0-p.x*f.k,y:CY+p.y*f.sgn,z:Math.max(0,p.z)};},k=Math.min(f.t,f.T),p=at(k);b.x=p.x;b.y=p.y;b.z=p.z+(L.ko?.3:1.1)*(1-k/f.T);f.at=at;const left=f.T-f.t,d=Math.hypot(u.x-f.lx,u.y-f.ly);
    // the catch is protected
    if(left>0&&left<1.1&&d<1.3&&!L.away){const h=DF.find(a=>mine(a)?dist(a,u)<.88||a.dive>0&&dist(a,u)<1.3:!!L.tm&&L.tm.a===a&&L.tm.on&&!L.tm.safe&&dist(a,u)<.88);if(h&&!L.kci){L.kci=1;if(flagsOn()){kciHit(h);return;}h.stun=.8;}}
    if(left>0)return;
    if(f.oob){finish({t:'kob',x:f.lx});return;}
    const cz=u===L.me&&!M.auto?1.5:1.2;
    if(d<cz&&!L.away&&f.lx>-9.5){const near=Math.min(99,...DF.filter(a=>!a.eng&&!a.stun).map(a=>dist(a,u))),bad=PUNT.muff+(M.wx.t==='rain'?.02:M.wx.t==='snow'?.012:0)+(has(L.kp,'Knuckler')?.045:0)+muffUp(f.T,near)+Math.max(0,75-eff(u,'skl'))*.0008+(d>.9?.03:0);
      if(R()<bad*(L.fc?MUFF.fc:1)){popOut(u,null,1);return;}
      sfx('catch');b.x=u.x;b.y=u.y;b.z=1;if(L.ko&&!L.fc&&koKnee()){L.car=u;finish({t:'tb',x:0,knee:1});return;}if(L.fc){const h=flagsOn()&&DF.find(a=>!a.stun&&!a.eng&&(mine(a)?a.dive>0&&dist(a,u)<1.4:!!L.tm&&L.tm.a===a&&L.tm.on&&L.tm.blind&&dist(a,u)<1.6));if(h){kciHit(h);return;}L.car=u;finish({t:'fair',x:ballX(u),fair:1});return;}
      L.st='run';L.car=u;L.ct=L.t;L.hand=2;L.ez=f.lx<=0;M.los=u.x;u.vx*=.5;u.vy*=.5;u.sta=100;L.start=ballX(u);L.open=openField(u);L.seam=L.open?BRK.seam:R()<ptk('seam')?.4:1;if(L.ko)$('hint').textContent='';DF.forEach(a=>{a.rd=.1;});return;}
    // it hits the grass. The steeper it comes down the sooner it stops, and a football goes where it likes.
    if(f.lx<=0){finish({t:'tb',x:0});return;}
    const th=f.f.ang*Math.PI/180,v=f.f.v*drive(f.f.ang)*Math.cos(th)*f.k/(L.ko?KO.hang:PUNT.hang),bs=has(L.kp,'Backspin'),q=bs?-.12+R()*.2:cl(.15+R()*.6+(50-f.f.ang)*.012,-.05,.95);L.st='loose';L.ro={x:f.lx,y:f.ly,z:.1,vx:-v*q,vy:gs()*1.6,vz:3.2+R()*2.6,t:0,n:0};L.qb.x=f.lx;L.qb.y=f.ly;sfx('hit');return;}
  // ---- on the ground ----
  const g=L.ro;g.t+=dt;g.vz-=14*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;if(g.z<=0){g.z=0;if(g.vz<-1.4){g.n++;g.vz=-g.vz*(.42+R()*.2);g.vx=g.vx*(.55+R()*.4)+gs()*.5;g.vy=g.vy*.6+gs()*.9;}else{g.vz=0;const k=Math.exp(-dt*1.5);g.vx*=k;g.vy*=k;}}
  b.x=g.x;b.y=g.y;b.z=g.z+.15;L.qb.x=g.x;L.qb.y=g.y;const sp=Math.hypot(g.vx,g.vy);
  if(g.y<0||g.y>FW){finish(g.muff?{t:'kept',x:g.x,out:1}:{t:'kob',x:g.x});return;}
  if(g.x<=0&&!g.muff){finish({t:'tb',x:0});return;}if(g.x<-9.8){finish(g.muff?{t:'kept',x:g.x,out:1}:{t:'tb',x:0});return;}
  const can=a=>!a.stun&&!a.eng&&g.z<1.6&&Math.hypot(a.x-g.x,a.y-g.y)<(a===L.me||a===L.m2?1.15:.95)+(a.dive>0?.5:0);
  if(g.muff){if(g.t<.35)return;const l=L.ag.filter(a=>can(a)&&!(a.miss>L.t)).sort((p,q)=>Math.hypot(p.x-g.x,p.y-g.y)-Math.hypot(q.x-g.x,q.y-g.y));for(const a of l){if(R()<(L.muffed==='m'?L.ko?MUFF.kslip:MUFF.slip:.35)){a.miss=L.t+.4;g.vx+=gs()*2.5;g.vy+=gs()*2.5;continue;}a.x=g.x;a.y=g.y;if(a.side==='D'&&L.muffed==='f'&&g.x>BALL.hold&&R()<SCOOP.odds&&!O.some(o=>!o.stun&&!o.eng&&dist(o,a)<SCOOP.fall)){scoop(a,O);return;}L.car=a;finish({t:a.side==='D'?'lost':'kept',x:g.x,by:a});return;}return;}
  if(L.ko?can(u)&&g.t>.15:u===L.me&&!M.auto?can(u)&&g.t>.15&&inp&&Math.hypot(inp.jx,inp.jy)>.18:can(u)&&Math.min(...DF.map(a=>dist(a,u)))>5){L.st='run';L.car=u;L.ct=L.t;L.hand=2;M.los=u.x;sfx('catch');L.start=ballX(u);L.seam=1;return;}
  const d=DF.filter(a=>can(a)&&a!==L.pn).find(a=>mine(a)||sp<3||g.x<10||g.vx>.5||dist(a,u)<6&&g.t>.6);if(d){L.car=null;finish({t:L.ko?'lost':'down',x:Math.max(g.x,.6),by:d});return;}
  if(sp<.45&&g.vz===0&&!L.ko||g.t>7)finish({t:'down',x:Math.max(g.x,.6)});}
// Dropped, or knocked out of his hands. First man on it keeps it, and the kicking team can't run with it.
function popOut(u,by,muff){L.st='loose';L.car=null;L.muffed=muff?'m':'f';const mv=muff?L.ko?MUFF.kv:MUFF.v:1;L.ro={x:u.x,y:u.y,z:1,vx:gs()*2.2*mv+(by?Math.sign(u.x-by.x)*2:0),vy:gs()*2.6*mv,vz:2.5+R()*2,t:0,n:0,muff:1};u.miss=L.t+.55;if(by){u.stun=.7;by.stun=Math.max(by.stun,.35);stat(by,'ff',1);}L.ag.filter(a=>Math.hypot(a.x-u.x,a.y-u.y)<9).forEach(a=>{if(a.eng){a.eng.eng=null;a.eng=null;}});addTxt(u,muff?'Muffed!':'Fumble!','#ff6a2b');sfx('bad');shake=.18;}
// The kicking team picks up a fumble and runs it back. A muff can't be advanced: the returner never had it. L.st is 'back', L.car the man with the ball, heading for 0.
// odds: how often he picks it up instead of falling on it. fall: an opponent this close and he always falls on it. reach, you: how near a tackler must be, and your own man. tk: chance a try brings him down. miss: how long a tackler is out of it after missing.
const SCOOP={odds:.75,fall:1.7,reach:.95,you:1.25,tk:.62,miss:.7};
function scoop(a,O){L.st='back';L.car=a;L.bk={x:a.x,t:0};a.stun=0;a.dive=0;a.sta=Math.max(a.sta,60);L.ov=null;if(a.eng){a.eng.eng=null;a.eng=null;}O.forEach(o=>{o.bt=L.t+.25;});
  const near=O.filter(o=>!o.stun).sort((p,q)=>dist(p,a)-dist(q,a))[0]||L.rt;if(!M.auto){if(duo()){L.me=near;L.m2=a;}else L.me=M.pos===1?a:near;$('hint').textContent=M.pos===1||duo()?'Run it back!':'Chase him down!';}
  addTxt(a,'Scooped up!','#ffd84a');sfx('catch');}
function scoopAI(DF,O){const c=L.car;c.imm=.5;c.sp=1;c.gx=c.x-5;const t=O.filter(o=>!o.stun&&!o.eng&&o.x<c.x+1&&dist(o,c)<8).sort((p,q)=>dist(p,c)-dist(q,c))[0];c.gy=cl(c.y+(t?(c.y>=t.y?4:-4):0),1.5,FW-1.5);
  O.forEach(o=>{o.cd=.3;const d=dist(o,c),k=Math.min(1.5,d/9);o.sp=1;o.gx=c.x+c.vx*k;o.gy=cl(c.y+c.vy*k,.5,FW-.5);});
  DF.forEach(a=>{if(a===c||a.eng)return;const o=nearest(a,O.filter(o=>!o.eng&&!o.stun&&o!==L.me));a.sp=1;if(o&&dist(a,o)<9){a.gx=o.x+(c.x-o.x)*.15;a.gy=o.y+(c.y-o.y)*.15;if(dist(a,o)<1.1&&!a.stun&&R()<.05){a.eng=o;o.eng=a;a.et=0;}}else{a.gx=c.x-3;a.gy=c.y+a.ln*5;}});}
function scoopRun(dt,O){const c=L.car,b=L.ball,x=c.x-BALL.hold;L.bk.t+=dt;b.x=L.qb.x=c.x+c.face*.35;b.y=L.qb.y=c.y;b.z=.9;const end=x_=>finish({t:'lost',x:x_,by:c,back:Math.round(L.bk.x-Math.max(0,x_))});
  if(x<=0){end(0);return;}if(c.y<.1||c.y>FW-.1||L.bk.t>14||c.x>109){end(cl(x,.6,99));return;}
  for(const o of O){if(o.stun||o.eng||o.bt>L.t||dist(o,c)>(o===L.me&&!M.auto?SCOOP.you:SCOOP.reach))continue;if(R()<SCOOP.tk+(eff(o,'skl')-eff(c,'pow'))*.004){stat(o,'tk',1);sfx('hit');c.vx*=.4;c.vy*=.4;end(Math.max(.6,x));return;}o.stun=SCOOP.miss;o.bt=L.t+1;addTxt(c,'Broke it!','#fff');}}
// ---- how it ends ----
// In his own end zone it is a safety only if he put the ball there: he had it in the field and ran or fumbled it back in. A muff never counts as having it. L.ez: he caught it in the end zone and hasn't brought it out.
const ownSafety=r=>r.x<=0&&!L.ez&&(r.t==='kept'?L.muffed==='f':['tackle','oob'].includes(r.t));
function puntOver(r){const f=L.fl,u=L.rt,nm=lastN(u.p),at=x=>x<=50?'the '+Math.max(1,Math.round(x)):'the '+Math.round(100-x),ky=x=>Math.max(0,Math.round(f.x0-PUNT.back-x)),ran=Math.round(r.x-L.start),TB=L.ko?KO.tb:20,pn=x=>L.ko?'':', '+ky(x)+'-yard punt';let b='',s='';
  if(r.t==='td'){b='Return touchdown!';s=nm+', '+Math.round(100-L.start)+' yards';sfx('td');}
  else if(r.t==='fair'&&r.x<=0){b='Touchback';s='Fair catch in the end zone, ball at the '+TB;r.t='tb';sfx('whistle');}
  else if(r.t==='fair'){b='Fair catch';s=nm+' at '+at(r.x)+pn(r.x);sfx('whistle');}
  else if(r.t==='tb'&&L.ko&&L.fl.up&&!L.car){b="It's good! And worth nothing";s='Through the uprights. Touchback, ball at the '+TB;sfx('whistle');}
  else if(r.t==='tb'){b='Touchback';s=(r.knee?nm+' takes a knee, ball':'Ball')+' at the '+TB;sfx('whistle');}
  else if(L.ko&&r.t==='down'){b='Dead ball at '+at(r.x);sfx('whistle');}
  else if(L.ko&&r.t==='kob'&&r.x>0){b='Kicked out of bounds';s='Ball at the '+KO.oob;sfx('whistle');}
  else if(r.t==='down'){b=r.x<=5.4?'Pinned at '+at(r.x)+'!':'Downed at '+at(r.x);s=ky(r.x)+'-yard punt'+(r.by&&r.by.user&&r.by===L.me?', and you got to it':'');sfx('whistle');}
  else if(r.t==='kob'){b=r.x<=12&&r.x>0?'Coffin corner!':'Out of bounds';if(r.x<=0){b='Touchback';s='Out the back';r.t='tb';}else s='At '+at(r.x)+', '+ky(r.x)+'-yard punt';sfx('whistle');}
  else if(r.t==='kci'){b=r.fc?'Flag! Hit on a fair catch':'Flag! Hit too early';s=(r.by?lastN(r.by.p)+', ':'')+(r.fc?'fair catch':'kick catch')+' interference, 15 yards';}
  else if(r.t==='lost'){b=(L.muffed==='m'?'Muffed':L.muffed?'Fumble':'Loose ball')+', kicking team ball!';s=(r.by?lastN(r.by.p):'')+(r.back>0?' runs it back '+r.back+' yards':' recovers');if(r.x<=0){b=(L.muffed==='m'?'Muffed':L.muffed?'Fumble':'Loose ball')+', touchdown!';s+=r.back>0?'':' in the end zone';}sfx(r.by&&r.by.user?'td':'bad');}
  else if(r.t==='kept'&&ownSafety(r)){b='Safety';r.saf=1;s=nm+' fumbled it back into the end zone';sfx('whistle');}
  else if(r.t==='kept'&&r.x<=0){b='Touchback';s=(L.muffed==='m'?'A muff':'A fumble')+(r.out?', but it went out of the end zone':', but recovered in the end zone');r.t='tb';sfx('whistle');}
  else if(r.t==='kept'){b=L.muffed==='m'?'Muffed, but they keep it':'Loose ball, but they keep it';if(M.pos===0)b=b.replace('they keep','you keep');s='At '+at(r.x);sfx('whistle');}
  else{b=(ran>0?'+':'')+ran+'-yard return';s=nm+(r.slide?' slides down':r.t==='oob'?', out of bounds':'')+' at '+at(cl(r.x,1,99))+pn(L.start);if(r.x<=0){if(!ownSafety(r)){b='Touchback';s='Ball at the '+TB;r.t='tb';}else{b='Safety';r.saf=1;s=nm+' is caught in the end zone';}}sfx('whistle');}
  if(L.car&&L.car===u&&['td','tackle','oob'].includes(r.t)){const h=retDone(u.p,r.t==='td'?100-L.start:ran,r.t==='td',r.t==='tackle'&&!r.slide);if(h)s+='. '+h;}
  const big=r.t==='td'||r.t==='lost'||ran>=20&&r.t!=='tb';if(big){const os=r.t==='lost'?1-M.pos:M.pos;M.mom=cl(M.mom+(os?-1:1),-4,4);}
  M.stop=true;M.ban=[b,s];M.log.unshift(TEAMS[M.pos?G.me:M.opp].a+(L.ko?': Kickoff, ':': Punt, ')+b+(s?' ('+s+')':''));}
function puntNext(){const r=L.res,o=M.pos,ko=L.ko,TB=ko?KO.tb:20,spot=x=>{resetPC();M.pos=o;M.los=cl(x,1,99);firstTen();checkQ();};L=null;M.run=0;
  const six=s=>{M.pos=s;score(s,s===0&&rel('coupon')?8:6);if(otWon(s)){M.phase='final';return;}M.pat=1;M.phase='pat';};
  if(r.t==='td'){six(o);return;}
  if(r.t==='lost'){if(r.x<=0){six(1-o);return;}turnTo(1-o,100-r.x);return;}
  if(r.t==='tb'){spot(TB);return;}if(ko&&r.t==='kob'&&r.x>0){spot(Math.max(KO.oob,r.x));return;}if(r.t==='kci'){const x=r.x<=0?TB:r.x;spot(x+Math.min(15,(100-x)/2));return;}
  if(r.saf){score(1-o,2);turnTo(1-o,ri(30,42));return;}if(r.x<=0){spot(TB);return;}
  spot(r.x);}
// ---- without playing it out ----
// The same outcomes by dice, set to match the live play: for simulated kicks, computer games and the call-only duel. harness/punts_balance.py compares the two.
const DICE={fair:.12,oob:.05,down:.05,muff:.012,td:.006};
// f0: a punt kicked by hand in the play calling duel, where nobody steers the coverage.
function puntDice(f0){const s=M.pos,p=kicker(teamOf(s),'P'),v=pooch(puntLeg(p,s),M.los),f=f0||flight(cl(52+gs()*4,42,64),v,0,0,0),yd=f.x-PUNT.back+PUNT.leg+(M.bn[s].punt||0)+(f0?0:gs()*4*(1.4-p.skl/100));let x=100-M.los-yd,z=R(),r=1-s,ret=0;M.clk=Math.max(0,M.clk-9);
  if(x<8&&!f.oob&&R()<.4+(has(p,'Coffin Corner')?-.25:0)-p.skl*.002)x=0;if(x<=0){M.ban=['Touchback',''];turn(20);return;}
  if(!f.oob&&R()<Math.max(.003,DICE.muff*(1+legUp(p)))+(has(p,'Knuckler')?.025:0)&&x>8){M.ban=['Muffed punt!','Recovered by the kicking team'];if(M.ot)M.otp=(M.otp||0)+2;M.run=0;resetPC();M.los=cl(100-x,1,99);firstTen();checkQ();return;}
  if(f.oob);else if((z-=DICE.oob)<0||(z-=DICE.down)<0)x=Math.max(1,x-(z<-DICE.down?0:R()*5));else if((z-=DICE.fair*hangPlus(p))>=0){ret=Math.max(0,10+gs()*7+(M.bn[r].ret||0)*.5+(retScore(returner(teamOf(r)))-75)*.12);if(R()<.05)ret+=ri(10,30);if(ret>=1)retRoll(teamOf(r),ret);}
  M.ban=['Punt',Math.round(100-M.los-x)+' yards'+(ret>=1?', '+Math.round(ret)+' back':'')];turn(cl(x+ret,1,85));}
