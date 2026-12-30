// ===================== BEFORE THE SNAP: motion, shifts after an audible, false starts and offsides =====================
// setup() always computes the final spots. Here players start somewhere else and jog to them while M.phase is 'pre'.
// Motion by play name (before any flip). r: who moves, from: he lines up at this y and motions to his normal spot, to: he leaves his normal spot for this y. x: depth where he ends
const MOT={Flood:{r:'S',from:-8},'Bubble Screen':{r:'S',from:-7},Smash:{r:'S',from:-8},Counter:{r:'S',to:-6.5},Curls:{r:'S',to:4.4},'HB Draw':{r:'S',to:3.6},'QB Power':{r:'S',to:9.6},
 Stretch:{r:'S',to:6},'PA Post':{r:'S',to:6},Levels:{r:'Z',to:9},Power:{r:'T',from:-3.8},'FB Flat':{r:'S',to:-6,x:-3},'Off Tackle':{r:'S',to:5.6},'PA Leak':{r:'Z',to:5.6},'Ace Zone':{r:'S',to:6},'Spread Draw':{r:'S',to:4}};
const shifts=()=>!arc()&&!call2()&&!duo(), flagsOn=()=>!!(G.opt.flags||foe('refs')||rel('ref'));
// an audible cannot send in substitutes: the same eleven line up again
function prevMen(prev,pos,play,flip){const O=r=>{const a=prev.ag.find(a=>a.side==='O'&&a.role===r);return a&&a.p;},S=O('S');
  if(pos==='OL')return prev.ag.filter(a=>a.role==='OL').map(a=>a.p);if(pos==='QB')return[prev.qb.p];if(pos==='RB')return[O('R'),S];if(pos==='TE')return[O('T'),S];
  if(pos==='WR'){const x=prev.ag.find(a=>a.role==='X'),same=(x.y<CY)===(FORM[play.f].X[1]*(flip?-1:1)<0);return[...(same?[O('X'),O('Z')]:[O('Z'),O('X')]),S,O('T')];} // the outside receivers stay on their own side
  return prev.ag.filter(a=>a.side==='D'&&spotOn(a)===pos).map(a=>a.p);}
const sideOf=y=>y>CY+.05?1:y<CY-.05?-1:0;
// keep a route attached to a man who is moving: same shape, mirrored when he crosses the ball
function holdRoute(a){a.rl=a.wp?a.wp.map(w=>[w.x-a.x,w.y-a.y]):null;a.rs=sideOf(a.y)||1;}
function placeRoute(a){a.sx=a.x;a.sy=a.y;if(!a.rl||!a.wp)return;const m=(sideOf(a.y)||a.rs)*a.rs;a.wp=a.rl.map(([x,y])=>({x:Math.min(a.x+x,108.5),y:cl(a.y+y*m,1.2,FW-1.2)}));}
function preInit(){const p=L.pre={t:0,mo:null,quiet:0,n:M.audN||0};L.ag.forEach(a=>{a.hx=a.x;a.hy=a.y;a.dl=0;});L.rec.forEach(holdRoute);
  const m=MOT[L.play.n];if(m&&R()<PRE.odds){const a=L.rec.find(a=>a.role===m.r);if(a)p.mo={a,m,at:M.pos===1&&!UI.coach?.7+R()*2.4:.5+R()*.4,st:0};
    if(a&&m.from!=null){a.ex=a.hx;a.ey=a.hy;a.hy=a.y=cl(CY+m.from*L.flip,1.5,FW-1.5);placeRoute(a);L.ag.forEach(d=>{if(d.man===a){d.fy=d.hy-a.ey;if(Math.abs(d.fy)<2)d.hy=d.y=cl(a.y+d.fy,1,FW-1);}});}
    else if(a){a.ex=m.x!=null?M.los+m.x:a.hx;a.ey=cl(CY+m.to*L.flip,1.5,FW-1.5);}}
  if(flagsOn()){const x=presnap(p.n);
    if(x&&x.side==='O')p.jp={k:'fs',at:.6+R()*2.2,a:pick(L.ag.filter(a=>a.role==='OL'))};
    else if(x){const c=L.ag.filter(a=>a.side==='D'&&a.p.pos==='DL'&&a!==L.me);if(c.length)p.jp={k:'of',at:.6+R()*2.2,a:pick(c),hit:R()<.35};}}}
// Both teams move from where they stand to a new call. off: the offense changed it (the defense has to react), otherwise the defense did
function realign(op,dp,flip,off){const old=L,at=new Map(old.ag.map(a=>[a.p,a])),mine_=old.me&&old.me.p;setup(op,dp,flip,old);
  // each defender takes the nearest job at his position
  ['DL','LB','CB','S'].forEach(pos=>{const g=L.ag.filter(a=>a.side==='D'&&spotOn(a)===pos).sort((a,b)=>a.y-b.y),men=g.map(a=>a.p).sort((a,b)=>at.has(a)&&at.has(b)?at.get(a).y-at.get(b).y:0);
    const was=g.map(a=>[eff(a,'iq'),has(a.p,'Radar')?.2:0]);g.forEach((a,i)=>{a.p=men[i];a.rd+=(was[i][0]-eff(a,'iq'))*.005+was[i][1]-(has(a.p,'Radar')?.2:0);});});
  if(UI.coach)L.me=null;else if(M.pos===1){const u=L.ag.find(a=>a.p===mine_);if(u)L.me=u;}
  preInit();const n=M.audN||0,f=Math.pow(PRE.again,Math.max(0,n-1))/(1+PRE.learn*(M.aud||0));
  L.ag.forEach(a=>{const o=at.get(a.p);if(!o)return;a.x=o.x;a.y=o.y;a.an=o.an;a.dl=a.side==='O'?R()*.15:off?(cl(.5+(80-eff(a,'iq'))*.012,.25,1.1)+R()*.25+(M.pos===0?ez().react*1.5:0))*f:R()*.3;if(a.rl)placeRoute(a);});
  if(off&&R()<PRE.late*f){const c=L.ag.filter(a=>a.side==='D'&&Math.hypot(a.hx-a.x,a.hy-a.y)>2);if(c.length){const a=pick(c);a.dl+=1;a.lost=1;}}
  L.pre.quiet=PRE.set;L.pre.sh=1;}
// is every man on offense set, apart from one in motion?
function offSet(){const p=L&&L.pre;return !p||!(p.quiet>0);}
function preStep(dt){const p=L&&L.pre;if(!p||L.st!=='pre')return;p.t+=dt;const mo=p.mo;let moving=false;
  if(mo&&offSet()){mo.w=(mo.w||0)+dt;if(!mo.st&&mo.w>mo.at){mo.st=1;const a=mo.a,D_=L.ag.filter(d=>d.side==='D');mo.lane=M.los-(L.play.f==='Gun'||L.play.f==='Trips'?2.3:3);
      const f=D_.find(d=>d.man===a);if(f){mo.f=f;f.dl=Math.max(f.dl,.3);}}}
  if(mo&&mo.st===1){const a=mo.a;const far=Math.abs(a.y-a.ey);a.hx=far>1.2?Math.min(a.ex,mo.lane):a.ex;a.hy=a.ey;if(mo.f){const f=mo.f;f.hy=cl(a.y+(f.fy&&Math.abs(f.fy)<2?f.fy:0),1,FW-1);if(!mo.seen&&Math.abs(a.y-f.y)>.1&&f.dl<=0&&far<Math.abs(a.ey-a.y)+9&&Math.hypot(f.vx,f.vy)>2){mo.seen=1;if(M.pos===0&&!UI.coach&&(G.mt||0)<10){G.mt=(G.mt||0)+1;addTxt(f,'He follows: man','#fff');}}}
    if(p.jq){const s=mo.s,q=L.qb;a.hx=jetLane();a.hy=q.y+s*3;if(jetLeft(a,s)<JET.from)p.jgo=1;}
    else if(far<.1&&Math.abs(a.x-a.ex)<.1)mo.st=2;}
  L.ag.forEach(a=>{const jp=p.jp;if(jp&&jp.on&&jp.a===a)return;if(a.dl>0){a.dl-=dt;a.vx=a.vy=0;return;}
    const dx=a.hx-a.x,dy=a.hy-a.y,d=Math.hypot(dx,dy);if(d<.06){if(d){a.x=a.hx;a.y=a.hy;if(a.side==='O'&&a.rl)placeRoute(a);}a.vx=a.vy=0;return;}
    const im=mo&&mo.a===a&&mo.st===1,v=Math.min(topV(a)*(im?.82:.95),Math.max(1.2,d*7));a.vx=dx/d*v;a.vy=dy/d*v;const s=Math.min(d,v*dt);a.x+=dx/d*s;a.y+=dy/d*s;a.an+=s*2.1;if(a.side==='O'&&a.rl)placeRoute(a);
    if(a.side==='O'&&!im)moving=true;});
  if(p.sh)p.quiet=moving||L.ag.some(a=>a.side==='O'&&a.dl>0)?PRE.set:Math.max(0,p.quiet-dt);
  L.ball.x=M.los;L.ball.y=CY;const jp=p.jp;if(jp&&(p.t>jp.at||jp.on)&&offSet()){
    if(!jp.on){jp.on=.001;jp.x=jp.a.x;addTxt(jp.a,jp.k==='fs'?'Flinched!':'Jumped!','#ffd84a');}jp.on+=dt;const a=jp.a;
    if(jp.k==='fs'){a.vx=2.4;a.vy=0;a.x+=a.vx*dt;a.an+=dt*5;if(jp.on>.3)return{side:'O',n:'False start',y:5};}
    else{const go=jp.on<.3;a.vx=go?-5.2:jp.on<.45?0:2.6;a.vy=0;a.x+=a.vx*dt;a.an+=Math.abs(a.vx)*dt*2.1;if(jp.hit&&jp.on>.33)return{side:'D',n:'Encroachment',y:5};if(!go&&a.x>=jp.x){a.x=jp.x;a.vx=0;p.jp=null;}else if(!go&&jp.on>.45&&jp.x-a.x<.05){a.x=jp.x;a.vx=0;p.jp=null;}}}
  return null;}
// what the ball being snapped right now means. Returns a dead ball foul, or marks a live one that is settled after the play
function snapFoul(){const p=L.pre;if(!p)return null;const jp=p.jp;
  if(jp&&jp.k==='fs')return{side:'O',n:'False start',y:5}; // he would have flinched before a longer count too
  if(jp&&jp.on||jp&&R()<.3){if(!jp.on){jp.a.x-=1.4;}L.fp={side:'D',n:'Offside',y:5};L.txt=[];addTxt(jp.a,'Offside, free play!','#ffd84a');}
  else if(!offSet()&&flagsOn()){L.fp={side:'O',n:'Illegal shift',y:5};addTxt(L.qb,'Not set: flag','#ff6a2b');}
  L.ag.forEach(a=>{if(a.side==='D'&&(a.dl>0||Math.hypot(a.hx-a.x,a.hy-a.y)>1))a.rd+=.2;if(a.wp&&a.side==='O')a.wi=0;});return null;}
// The computer's quarterback changes the play at the line. Your defense adjusts, and the ball comes out once his men are set.
function cpuAudible(){let l;for(let i=0;i<6;i++){l=cpuOff();if(!l.sneak&&l.n!==L.play.n)break;}if(l.sneak||l.n===L.play.n)return;UI.op=l;M.audN=(M.audN||0)+1;realign(l,UI.dp,L.flip>0?false:true,1);UI.auto=Math.max(UI.auto,1.7+R()*1.6);holdBy();$('hint').textContent='They changed the play. '+defJob();}
// Click or tap the man in motion (Sam): the ball is snapped as he gets near the quarterback and he takes it on the run. If he is already past, it is a quick toss.
function inMotion(){const p=L&&L.pre;return p&&p.mo&&p.mo.st===1&&M.pos===0&&!UI.coach&&!duo()?p.mo.a:null;}
function preJet(){const a=inMotion();if(!a)return false;const p=L.pre;if(p.jq)return true;p.jq=1;p.mo.s=Math.sign(p.mo.a.ey-a.y)||1;G.jt=(G.jt||0)+1;sfx('switch');return true;}
function preTick(dt){const f=preStep(dt);if(f){deadFlag(f);return;}if(!L||!L.pre)return;
  if(UI.ca&&(UI.ca-=dt)<=0){UI.ca=0;cpuAudible();}
  const s=$('pre').querySelector('[data-a="snap"]');if(s&&M.pos===0&&L.pre.sh){const o=offSet(),t=o?'Snap':flagsOn()?'Snap early':'Getting set';if(s.textContent!==t){s.textContent=t;s.className=o?'hot':'';}}
  if(L.pre.jgo){L.pre.jgo=0;doSnap();return;}
  if(L.pre.q&&offSet())doSnap();}
function deadFlag(f){UI.auto=0;UI.ca=0;$('pre').classList.add('hide');$('hint').textContent='';sfx('whistle');const o=M.pos;markOff(f);L=null;if(liveClk())M.run=0;resetPC();M.phase='dead';banner('Flag: '+f.n,(f.side==='O'?TEAMS[o?M.opp:G.me].n:TEAMS[o?G.me:M.opp].n)+', 5 yards',1.4,()=>{checkQ();route();});}
// field marks before the snap: who has not picked up the change, who is in motion
function drawPre(){const p=L.pre;if(!p)return;const mo=p.mo;if(mo&&mo.st===1){const a=mo.a;X.setLineDash([5,6]);X.strokeStyle='#ffffffaa';X.lineWidth=2.5;X.beginPath();X.moveTo(sx(a.x),sy(a.y));X.lineTo(sx(a.ex),sy(a.ey));X.stroke();X.setLineDash([]);if(inMotion()&&(p.jq||(G.jt||0)<6))label(p.jq?'Handoff':say('Tap him: hand it off','Click him: hand it off'),sx(a.x),sy(a.y)-cam.s*3.2,p.jq?'#ffd84a':'#fff',15);}
  if(p.sh&&M.pos===0)L.ag.forEach(a=>{if(a.side==='D'&&(a.dl>0||a.lost)&&Math.hypot(a.hx-a.x,a.hy-a.y)>1)label('?',sx(a.x),sy(a.y)-cam.s*3.5,a.lost?'#ffd84a':'#fff',a.lost?24:15);});}
// ---- audibles at the line, Rules: Pro ----
function audPanel(){(M.pos?defPanel:offPanel)();}
function atLine(){M.phase='pre';UI.lob=false;preBtns();$('pre').classList.remove('hide');UI.auto=M.pos===1?liveClk()&&M.lim?cl(M.lim-M.used,1.3,4.5):Math.max(1.3,UI.left||0):0;holdBy();}
// clockTick makes the computer snap once M.used reaches UI.by. A shift moves that along with it
function holdBy(){if(M.pos===1&&liveClk())UI.by=Math.max(M.used+UI.auto,M.run?PACE[M.ct||'normal']:0)+4;}
// the defense sees the change and may answer with another call from the same front
function answerCall(){return R()<.45?UI.dp:pick(DPLAYS.filter(p=>p.f===UI.dp.f));}
function audibleTo(op,dp){L=UI.prev;UI.prev=null;hideCtl();const fl=L.flip<0;if(M.pos===0){if(op===UI.op&&UI.flip===fl){atLine();return;}UI.op=op;UI.dp=answerCall();M.audN=(M.audN||0)+1;realign(op,UI.dp,UI.flip,1);M.aud=(M.aud||0)+1;}else{if(dp!==UI.dp){UI.dp=dp;realign(UI.op,dp,fl,0);}}
  atLine();$('hint').textContent=M.pos===0?UI.op.n+'. Snap when your men are set.':UI.dp.n+'. '+defJob();}
function keepCall(){if(!UI.prev)return;L=UI.prev;UI.prev=null;UI.flip=L.flip<0;hideCtl();atLine();}
