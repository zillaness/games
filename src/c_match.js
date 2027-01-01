// ===================== ON-FIELD ENGINE (offense frame: x 0..100 toward the goal, y 0..FW) =====================
const FW=32, CY=16;
// route: [dx, dyInside] waypoints; last item 1 = settle there
const RT={go:[[45,0]],slant:[[2,0],[30,17]],out:[[8,0],[8,-9]],dig:[[10,0],[10,24]],curl:[[9,0],[7.5,.6],1],post:[[11,0],[42,11]],corner:[[11,0],[27,-9]],drag:[[2,0],[4,26]],flat:[[1.5,-7],[3,-12]],
 comeback:[[13,0],[11,-2.5],1],wheel:[[1,-6],[30,-9]],hitch:[[5,0],[4.4,.3],1],seam:[[45,1.5]],swing:[[-2,-7],[3,-11]],screen:[[-1.2,1.5],1],check:[[1,-4],[5.2,-4.8],[7,-3],1],
 sluggo:[[3,0],[7,3.2],[45,1.5]],double:[[8,0],[9,-3.2],[45,-3.5]],skinny:[[12,0],[45,5]],hail:[[50,0],1],ycross:[[5,.5],[11,9],[14,24]],ysit:[[6,1.2],[5.4,1.6],1],cross:[[7,0],[15,27]],glance:[[5.5,0],[24,11]],quick:[[1.2,0],[13,17]],block:null};
const HOT=['go','slant','out','dig','curl','post','corner','drag','hitch'];
// slot offsets from the ball: X/Z wide, S slot (or extra body), T tight end, R back
const FORM={
 Gun:{n:'Shotgun spread',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,-8],T:[-1,7.5],R:[-5,2.4],QB:[-5,0]},
 Trips:{n:'Trips',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,9.5],T:[-1,6],R:[-5,-2.4],QB:[-5,0]},
 Spread:{n:'Four wide, no tight end',s:'WR',t:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,-7.5],T:[-1.2,7.5],R:[-5,2.4],QB:[-5,0]},
 Ace:{n:'Ace, two tight ends',s:'TE',X:[-.6,-13],Z:[-.6,13],S:[-.5,-4.2],T:[-.5,4.2],R:[-6,0],QB:[-1.3,0]},
 Single:{n:'Singleback',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,-8],T:[-.4,3.8],R:[-6,0],QB:[-1.3,0]},
 IForm:{n:'I-formation',s:'RB',X:[-.6,-13],Z:[-.6,13],S:[-4,0],T:[-.4,3.8],R:[-6.6,0],QB:[-1.3,0]},
 Heavy:{n:'Heavy, two tight ends',s:'TE',X:[-.6,-13],Z:[-1,9],S:[-.4,-3.8],T:[-.4,3.8],R:[-6,0],QB:[-1.3,0]}};
const P=(f,n,x,z,s,t,r,o)=>({f,n,r:{X:x,Z:z,S:s,T:t,R:r},...o});
const RUN=(f,n,hole,o)=>({f,n,run:1,hole,r:{X:'block',Z:'block',S:'block',T:'block',R:'run'},...o});
// Run-pass option: hole for the handoff, q: the quick route that goes with it (see RPO below)
const OPT=(f,n,hole,q,x,z,s,t,o)=>({f,n,rpo:1,hole,q,k:'run',r:{X:x,Z:z,S:s,T:t,R:'block'},tag:'Run or pass',...o});
const PLAYS=[
 P('Gun','Four Verts','go','go','seam','seam','check',{tag:'Deep shot'}),P('Gun','Slants','slant','slant','slant','flat','swing',{tag:'Quick'}),P('Gun','Mesh','dig','post','drag','drag','swing',{tag:'Beats man'}),P('Gun','Curls','curl','curl','hitch','hitch','check',{tag:'Beats zone'}),RUN('Gun','HB Draw',.8,{delay:.2,sell:1,tag:'Beats blitz'}),
 P('Trips','Flood','post','go','corner','flat','check',{tag:'Beats Cover 3'}),P('Gun','Sluggo','sluggo','double','seam','hitch','check',{tag:'Double move'}),P('Gun','Post Wheel','post','dig','skinny','hitch','wheel',{tag:'Deep shot'}),P('Trips','Hail Mary','hail','hail','hail','hail','block',{hail:1,tag:'Last chance'}),
 P('Trips','Smash','dig','hitch','corner','seam','swing',{tag:'Beats Cover 2'}),P('Trips','Bubble Screen','slant','block','screen','block','check',{tag:'Beats blitz'}),P('Trips','Stick','slant','go','hitch','out','swing',{tag:'Quick'}),RUN('Gun','QB Power',2.6,{keep:1,tag:'QB run'}),RUN('Trips','Counter',-3,{delay:.05,wide:1.5,tag:'Misdirection'}),
 RUN('Single','Inside Zone',1,{tag:'Balanced'}),RUN('Single','Stretch',7.5,{tag:'Outside'}),P('Single','Dagger','dig','comeback','seam','drag','check',{tag:'Intermediate'}),P('Single','PA Post','post','cross','drag','flat','block',{pa:1,tag:'Play action'}),P('Single','Yankee','post','cross','block','block','check',{pa:1,tag:'Two deep, extra blockers'}),P('Single','Levels','dig','out','drag','curl','swing',{tag:'Beats zone'}),
 RUN('IForm','Power',3,{lead:1,tag:'Between tackles'}),RUN('IForm','Iso Dive',.3,{lead:1,tag:'Short yardage'}),RUN('IForm','Toss',10,{lead:1,toss:1,tag:'Outside'}),P('IForm','PA Deep Cross','cross','post','flat','corner','block',{pa:1,tag:'Play action'}),P('IForm','FB Flat','comeback','slant','flat','seam','block',{tag:'Safe'}),
 P('Spread','Spread Verts','go','go','seam','skinny','check',{tag:'Deep shot'}),P('Spread','Quick Outs','hitch','hitch','out','out','check',{tag:'Quick'}),P('Spread','Double China','corner','corner','hitch','hitch','check',{tag:'Beats Cover 2'}),RUN('Spread','Spread Draw',1.2,{delay:.2,sell:1,tag:'Light box'}),
 P('Ace','TE Seams','curl','comeback','seam','seam','check',{tag:'Tight ends first'}),P('Ace','TE Corner','go','dig','drag','corner','check',{tag:'Tight end deep'}),P('Ace','Y Cross','post','comeback','flat','ycross','block',{pa:1,tag:'Tight end off play action'}),P('Ace','TE Sit','slant','go','ysit','ysit','swing',{tag:'Tight ends, safe'}),RUN('Ace','Ace Zone',3.4,{tag:'Extra blockers'}),
 P('Single','Flea Flicker','go','post','drag','block','block',{pa:2,tag:'Trick play'}),OPT('Gun','Statue of Liberty',-7,'S','hitch','go','quick','drag',{sell:1,k:'trick',tag:'Trick play'}),
 OPT('Gun','RPO Slant',-1.5,'S','slant','hitch','quick','block'),OPT('Gun','RPO Stick',-1.5,'T','slant','go','drag','hitch'),OPT('Trips','RPO Bubble',1.5,'S','slant','block','screen','block'),OPT('Spread','RPO Glance',-1.5,'X','glance','hitch','hitch','out'),
 RUN('Heavy','Goal Line Dive',.6,{tag:'Short yardage'}),RUN('Heavy','Off Tackle',4.6,{tag:'Power'}),RUN('Heavy','QB Sneak',.2,{sneak:1,tag:'One yard'}),P('Heavy','PA Leak','go','drag','corner','flat','block',{pa:1,tag:'Play action'})];
// ---- simple play types, for the Simple play menu. Worked out from the play itself, so new plays sort themselves; put k:'long' (or run, short, trick) on a play to override ----
const PTYPE={run:'Run',short:'Short throw',long:'Long throw',trick:'Trick play'};
const deepRt=k=>{const r=RT[k];return!r||k==='slant'?0:Math.max(...r.map(w=>Array.isArray(w)?w[0]:0))>=20?1:k==='dig'||k==='comeback'?.5:0;};
const deepN=p=>Object.values(p.r).reduce((s,k)=>s+deepRt(k),0);
function ptype(p){return p.k||(p.tag==='Trick play'?'trick':p.run?'run':deepN(p)+(p.pa?1:0)>=2?'long':'short');}
function plain(p){if(p.rpo)return p.sell?'Fake a throw, then run. Or really throw it':'Hand off, or pull it and throw';if(p.run){const h=Math.abs(p.hole);return p.sneak?'QB dives for a yard':p.keep?'The QB runs it':p.tag==='Trick play'?'Fake a throw, then run':((p.delay?'Fake first, then ':'')+(h<2?'up the middle':h<6?'just off the middle':'around the outside')).replace(/^./,c=>c.toUpperCase());}
  const n=Object.values(p.r).filter(k=>deepRt(k)===1).length,v=Object.values(p.r);return p.hail?'Everyone to the end zone':p.n==='TE Sit'?'Tight end turns, open middle':p.pa===2?'Fake run, pitch back, go deep':p.pa?'Fake a run, then throw':v.includes('screen')?'Quick toss, blockers ahead':ptype(p)==='long'?(n>1?n+' players go deep':'Throw past the first down'):v.filter(k=>k==='drag'||k==='slant'||k==='cross').length>1?'Quick, over the middle':v.filter(k=>k==='curl'||k==='hitch').length>1?'They stop and turn':'Quick and safe';}
// which type fits the down, distance, field and clock
function suggType(){const tg=M.ltg-M.los,d=M.down,x=R(),t=cpuTempo();
  const k=M.pat?(x<.5?'run':'short'):t==='hurry'?(tg>12||M.clk<G.opt.ql*.1?'long':'short'):tg<=2?(d===2&&x<.2&&M.los<80?'long':'run'):t==='milk'?(d>=3&&tg>4?'short':'run'):d>=3?(tg<=9?'short':'long'):d===2?(tg<=6?(x<.55?'run':'short'):x<.2?'run':x<.75?'short':'long'):x<.48?'run':x<.78?'short':x<.94?'long':'trick';
  return M.los>85&&(k==='long'||k==='trick')?'short':k;}
function suggPlay(){if(lastShot())return PLAYS.find(p=>p.hail);const k=suggType(),tg=M.ltg-M.los,sc=OSCH[teamOf(M.pos).os].p;let l=PLAYS.filter(p=>ptype(p)===k&&!p.hail&&(tg<=2||!p.sneak&&p.n!=='Goal Line Dive'));if(tg<=2&&k==='run')l=l.filter(p=>p.f==='Heavy'||p.f==='IForm'&&!p.toss);const m=l.filter(p=>sc.includes(p.n));return pick(m.length&&R()<.55?m:l);}
// defense: zone = [depth, y offset]; 'M' man, 'B' blitz, 'Y' spy
const FRONT={'4-3':{DL:4,LB:3,CB:2,S:2},'3-4':{DL:3,LB:4,CB:2,S:2},Nickel:{DL:4,LB:2,CB:3,S:2},'Goal line':{DL:5,LB:3,CB:2,S:1}};
const D=(f,n,lb,cb,s,tag)=>({f,n,a:{LB:lb,CB:cb,S:s},tag});
const Z=(d,y)=>[d,y], M_='M', B_='B', Y_='Y';
const DPLAYS=[
 D('4-3','Cover 2',[Z(6,-6),Z(8,0),Z(6,6)],[Z(5,-12),Z(5,12)],[Z(17,-7.5),Z(17,7.5)],'Stops short outs'),D('4-3','Tampa 2',[Z(6,-7),Z(14,0),Z(6,7)],[Z(5,-12),Z(5,12)],[Z(18,-8.5),Z(18,8.5)],'Closes the seam'),D('4-3','Cover 3',[Z(6,-7),Z(6,0),Z(6,7)],[Z(16,-11),Z(16,11)],[Z(18,0),Z(4,0)],'Balanced'),D('4-3','Man Free',[M_,M_,Z(5,0)],[M_,M_],[Z(18,0),M_],'Tight coverage'),D('4-3','LB Fire',[B_,M_,B_],[M_,M_],[Z(17,0),M_],'Blitz 2'),
 D('4-3','Bear',[B_,M_,Z(4,0)],[M_,M_],[Z(16,0),B_],'Eight in the box'),D('3-4','Edge Blitz',[B_,Z(6,-5),Z(6,5),B_],[Z(15,-11),Z(15,11)],[Z(17,0),Z(7,0)],'Zone blitz'),D('3-4','Cover 2 Drop',[Z(5,-9),Z(7,-3),Z(7,3),Z(5,9)],[Z(8,-13),Z(8,13)],[Z(18,-7),Z(18,7)],'Floods the middle'),D('3-4','QB Spy',[B_,M_,Y_,M_],[M_,M_],[Z(17,0),M_],'Contains scrambles'),
 D('Nickel','Cover 4',[Z(6,-5),Z(6,5)],[Z(17,-12),Z(17,12),Z(7,0)],[Z(19,-4.5),Z(19,4.5)],'Stops deep balls'),D('Nickel','Man Press',[M_,Y_],[M_,M_,M_],[M_,Z(18,0)],'Tight coverage'),D('Nickel','Zero Blitz',[B_,B_],[M_,M_,M_],[M_,M_],'All out rush'),D('Nickel','Robber',[Z(6,-6),M_],[M_,M_,M_],[Z(18,0),Z(9,0)],'Baits inside throws'),
 D('Nickel','Prevent',[Z(11,-6),Z(11,6)],[Z(27,-11),Z(27,11),Z(18,0)],[Z(36,-5),Z(36,5)],'Guards the end zone'),
 D('Goal line','Run Stuff',[B_,B_,B_],[M_,M_],[Z(6,0)],'Stops the run'),D('Goal line','Contain',[Z(3,-6),B_,Z(3,6)],[M_,M_],[Z(8,0)],'Safe short yardage')];

// ---- schemes: a play from your scheme gets +4 to everyone running it ----
const OSCH={'West Coast':{d:'Short, timed throws that act like a run game',p:['Slants','Stick','Levels','Y Cross','FB Flat','Bubble Screen'],up:'Blitzes',dn:'Tampa 2'},
 'Air Coryell':{d:'Stretch it deep, then run through the gap',p:['Four Verts','Dagger','PA Post','Yankee','Flood','Power'],up:'Single-high safety',dn:'Two-High Shell'},
 'Air Raid':{d:'Spread out, throw often, few plays run perfectly',p:['Mesh','Four Verts','Quick Outs','Curls','Smash','Sluggo','HB Draw'],up:'Bear 46',dn:'Press Man'},
 'Wide Zone':{d:'Outside runs that set up play action',p:['Stretch','Inside Zone','Ace Zone','PA Deep Cross','Y Cross','PA Leak','Levels'],up:'Slow linebackers',dn:'Bear 46'},
 'Smashmouth':{d:'Lead blockers, downhill runs, big sets',p:['Power','Iso Dive','Off Tackle','Counter','PA Post','TE Corner'],up:'Light boxes',dn:'Bear 46'},
 'Spread Option':{d:'Quarterback is a runner, the field is wide',p:['QB Power','Bubble Screen','HB Draw','Slants','Flood','RPO Slant','RPO Bubble'],up:'Press Man',dn:'Zone Blitz'}};
const DSCH={'Tampa 2':{d:'Two deep safeties, middle linebacker runs the seam',p:['Tampa 2','Cover 2','Cover 3'],up:'Short outside throws',dn:'Deep sideline, seams'},
 'Cover 3 Press':{d:'One high safety, an extra man in the box',p:['Cover 3','Man Free','Robber'],up:'The run',dn:'Four verticals, floods'},
 'Two-High Shell':{d:'Keep everything in front, dare them to run',p:['Cover 4','Cover 2 Drop','QB Spy'],up:'Deep shots',dn:'Runs, underneath throws'},
 'Zone Blitz':{d:'Bring pressure from odd places, drop behind it',p:['Edge Blitz','Cover 2 Drop','Cover 3'],up:'Slow quarterbacks',dn:'Quick screens'},
 'Bear 46':{d:'Crowd the line and attack',p:['Bear','LB Fire','Run Stuff','Zero Blitz'],up:'The run, long dropbacks',dn:'Spread sets, deep shots'},
 'Press Man':{d:'Corners on islands, everyone else hunts',p:['Man Press','Man Free','Zero Blitz','Robber'],up:'Timing routes',dn:'Crossers and mesh'}};
const OS=Object.keys(OSCH),DS=Object.keys(DSCH);
const rel=k=>!!(G.run&&G.run.rel.includes(k)), foe=k=>!!(G.run&&TEAMS[M.opp].mod===k), arc=()=>G.opt.rules==='arcade';
let M=null,L=null; // match, live play
// What each difficulty does beyond ratings. Only applies while the user is on offense (first block) or defense (cpu ratings).
// lag/react: how late defenders are (s), hands: catch bonus, cont: contested penalty scale, int: interception scale, rush: pass rush scale, run: tackle scale near the line
const EASE=[{cpu:-8,lag:.17,react:.2,hands:.1,cont:.62,int:.34,rush:.6,quick:0,run:.8,slow:.2},{cpu:-3,lag:.08,react:.09,hands:.02,cont:.85,int:.5,rush:.85,quick:.02,run:.92,slow:.28},{cpu:3,lag:0,react:0,hands:.03,cont:.83,int:.42,rush:1.05,quick:.045,run:1,slow:.36}];
const NOEASE={cpu:0,lag:0,react:0,hands:.02,cont:.55,int:.38,rush:1.45,quick:.11,run:1,slow:.33};
// While the user defends. move: bonus on rush moves, hit: bonus on your tackles, spd: your man's speed, pick/swat: ball skills, read: how much slower the CPU quarterback reads, quick: chance a rusher wins at once
const DEASE=[{move:.1,hit:.16,spd:1.09,pick:.08,swat:.14,read:.3,quick:.17},{move:.03,hit:.11,spd:1.06,pick:.03,swat:.08,read:.12,quick:.14},{move:0,hit:.08,spd:1.05,pick:0,swat:.03,read:0,quick:.11}];
// ---- adaptive difficulty (opt.diff 3) ----
// One level for your offense and one for your defense: 0 Rookie, 1 Veteran, 2 All-star, up to 2.5. They move a little after each play you play yourself.
// Each play is judged against what your roster should manage, so a better team still wins more. Kept per device, across modes and saves.
const ADT={o:.45,d:.41,k:.034};let AD={o:.6,d:.6,n:0};
try{const x=JSON.parse(localStorage.getItem('sunday_dynasty_1_adapt'));if(x&&isFinite(x.o)&&isFinite(x.d))AD={o:cl(+x.o,0,2.5),d:cl(+x.d,0,2.5),n:+x.n||0};}catch(e){}
const saveAD=()=>{try{localStorage.setItem('sunday_dynasty_1_adapt',JSON.stringify(AD));}catch(e){}};
const lvl=side=>{const d=G.opt.diff==null?1:G.opt.diff;return d===3?AD[side]:d;};
const mixC={};function mix(T,v,id){if(v===Math.floor(v)&&T[v])return T[v];const key=id+v.toFixed(3);if(mixC[id]&&mixC[id].key===key)return mixC[id].o;const i=Math.min(T.length-2,Math.floor(v)),f=v-i,o={};for(const k in T[i])o[k]=T[i][k]+(T[i+1][k]-T[i][k])*f;mixC[id]={key,o};return o;}
function adapt(){if(G.opt.diff!==3||h2h()||M.auto||UI.coach||M.pat||!L||!L.res||L.ret||L.play.sneak||L.play.fake||L.res.slide)return;const r=L.res,g=r.t==='inc'||r.t==='int'?0:r.x-M.los,need=(M.ltg-M.los)*(M.down===1?.4:M.down===2?.6:1),to=r.t==='int'||r.t==='fum';
  let ok=to?-.35:g>=need||r.t==='td'?(g>=18?1.25:1):0;const me_=M.pos===0,side=me_?'o':'d',e=cl(me_?M.edge[0]:-M.edge[1],-15,15)*.006; // e: how much better the offense on the field is
  const diff=ok-((me_?ADT.o:ADT.d)+e);AD[side]=cl(AD[side]+(me_?1:-1)*diff*ADT.k*(AD.n<40?2.4:1),0,2.5);AD.n++;saveAD();}
const dz=()=>duo()?DEASE[1]:mix(DEASE,lvl('d'),'d'), mine=a=>(a===L.me||a===L.m2)&&a.side==='D'&&!M.auto;
// Rules for the play calling duel, where both sides are run by the computer and only the matchup of calls should decide it.
// bite: how hard each defense falls for a fake, chase: catching runners from behind, late: how much longer a fake takes to set up, front: tackling at the line for the run-stopping calls
const CALL={cpu:0,lag:-.05,react:-.06,hands:-.07,cont:1.15,int:.45,rush:1.55,quick:.11,run:1.03,slow:0,chase:1.13,late:0,front:1.3};
const runFront=()=>L.dp.f==='Goal line'||L.dp.n==='Bear', bite=()=>runFront()?1.9:['LB Fire','Edge Blitz','Cover 3','Man Free'].includes(L.dp.n)?.7:0;
// Live two players: nobody gets difficulty help. The other ten defenders are the computer's, so they are a shade slower than its best.
const DUO={cpu:0,lag:.06,react:.06,hands:.02,cont:.85,int:.5,rush:.95,quick:.03,run:.97,slow:0};
const ez=()=>call2()?CALL:duo()?DUO:G.opt.diff!=null&&M&&M.pos===0&&!M.auto?mix(EASE,lvl('o'),'o'):G.opt.diff!=null&&M&&M.pos===1&&!M.auto?cpuPass(cl(lvl('d')-1,0,1.5)):NOEASE;
// the computer's passing: its better ratings on All-star already help it, so tight throws get harder for it there
const CP=Object.assign({},NOEASE), cpuPass=k=>{CP.cont=.62+.5*k;CP.hands=.02-.09*k;return CP;};
const PASS={win:.5};
// Close to the goal line there is no deep field to guard, so everybody plays the run. from: where that starts, react: how much sooner they read it, tk: tackling, fall: how far a tackled runner falls forward
// see: how long they take to notice. spy, spyGoal: how many defenders leave their job to chase a passer who breaks out of the pocket
const GOAL={from:94,react:.42,tk:2.2,fall:.4,spy:1,spyGoal:2,see:.42};
const atGoal=()=>M.los>=GOAL.from&&!call2();
// the passer has left the pocket to run: steered outside the tackles, or up to the line. Sliding away from pressure on his own does not count
const loose=q=>L.st==='qb'&&!L.play.run&&!call2()&&L.t>.15&&(Math.abs(q.y-CY)>(!q.man_?9.5:atGoal()?3.6:5.5)||q.x>M.los-1&&q.vx>1.5);
// QB sneak: how fast he moves with bodies in front of him, how much a tackled sneak falls forward, and how well they bring him down in the pile
const SNK={mush:.28,fall:.42,tk:1.5,eng:.9,push:.75};
const inPile=a=>L.play.sneak&&a===L.car&&a.x<M.los+3&&L.ag.some(o=>o!==a&&!(o.side==='D'&&o.stun)&&o.x-a.x>-.2&&o.x-a.x<1.25&&Math.abs(o.y-a.y)<.95);
const topSpd={QB:5.5,RB:6.3,WR:6.5,TE:5.65,OL:4.3,DL:5.1,LB:5.8,CB:6.4,S:6.4,DB:6.4,K:5,P:5};
const spotOn=a=>a.p.pos==='DB'?a.role:a.p.pos; // where he plays on this snap: a DB is at corner or at safety
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function eff(a,k){const p=a.p,s=a.user?0:1,b=M.bn[s];return (a.kp&&a.kp[k]||p[k])*(.86+.14*p.en/100)+(a.user||M.auto||call2()||duo()?0:mix(EASE,lvl(a.side==='D'?'o':'d'),a.side==='D'?'o':'c').cpu)+(b[BG[p.pos]]||0)+(M.chem[p.id]||0)+M.clim[s]-(p.inj?3+3*(p.sev||1):(p.wk||0)*1.5)+(M.q>=4?b.clutch||0:0)+(M.hot[p.id]?(arc()?9:5):0)+(L&&L.fit&&L.fit[a.side]?4:0)-(!a.user&&rel('turf')?4:0)+(a.fe||0);}
// Chasing a runner downfield, defenders sprint too. top: how much faster by position, sec: how long it lasts
const CHASE={top:{CB:1.15,S:1.15,DB:1.15,LB:1.09,DL:1.03,P:1},sec:4.5};
// Strength of a ball carrier against a tackle, and of a blocker. Receivers use strength, not hands, for both.
const RCV={WR:1,TE:1}, hold=(a)=>RCV[a.p.pos]?eff(a,'pow')*1.2+eff(a,'iq')*.8:eff(a,'pow')+eff(a,'skl'), blk=a=>a.role==='OL'?eff(a,'pow')*.5+eff(a,'skl')*.5:eff(a,'pow')*.85+eff(a,'iq')*.15;
const stiff=a=>a.side==='O'&&a.p.pos!=='QB'?cl(.06+(eff(a,'pow')-68)*.0035,0,.2):0; // chance to throw off a tackler
// Flat out he has less balance than at a jog (Sam: tackles on sprinters failed too often). tk: added to the tackler's chance, arm: what is left of his stiff arm, back: the same against a man behind him, whom he cannot see
const BALN={tk:.04,arm:.6,back:.3};
// Catching: base chance, per point of hands, deep ball cost per yard past 12, reaching, diving, strength when contested
// Contested catches. base: penalty with a defender on him, near: per yard the defender is closer to the ball, front/lob: defender between passer and receiver on a bullet or a lob, crowd: each extra defender, pick: interception share of misses
const CON={base:.97,near:.3,front:.3,lob:.1,crowd:.09,pick:.17,lev:2,plev:3};
// rad, lay: how far from the ball he can still catch it, on his feet and diving
const CATCH={base:.83,hands:.0034,deep:.0105,reach:.16,dive:.24,str:.005,trk:1.1,rad:1.5,lay:1.85,open:.45};
function topV(a){return (L&&a===L.car&&L.caught?.95:1)*(a.fm||1)*(topSpd[a.p.pos]+eff(a,'spd')*(RCV[a.p.pos]?.036:.028)-(RCV[a.p.pos]?.56:0)+(has(a.p,'Burner')?.35:0)-(M.wx.t==='snow'?.35:0)+(a.user&&rel('boots')?.4:0));}

function newMatch(opp,home){
  const rc=R()<.5;M={opp,home,sc:[0,0],q:1,clk:G.opt.ql,pos:rc?0:1,first:rc?0:1,los:25,down:1,ltg:35,to:[3,3],run:0,phase:'coin',tempo:'normal',log:[],stats:[0,0,0,0],auto:false,feat:M&&M.feat||'LB',hot:{},mom:0,ch:2,chem:Object.assign(chem(me()),chem(G.teams[opp])),bn:[bonus(me()),bonus(G.teams[opp])]};
  const neutral=home===2;M.std=neutral?'dome':TEAMS[home?G.me:opp].st;M.hs=neutral?-1:home?0:1;const s=M.std,x=R();
  const wx=s.includes('dome')?'dome':s==='cold'?(G.week>5||G.phase==='playoffs'?(x<.55?'snow':'clear'):x<.2?'rain':'clear'):s==='rainloud'?(x<.65?'rain':'clear'):s==='heat'?(x<.15?'rain':'hot'):x<.15?'rain':'clear';
  const w=wx==='dome'?0:s==='wind'?ri(9,22):ri(1,13),th=R()*6.283;if(foe('wind')){M.wx={t:'clear',x:Math.cos(th)*28,y:Math.sin(th)*28,w:28};}else M.wx={t:wx,x:Math.cos(th)*w,y:Math.sin(th)*w,w};
  {const a=strength(me()),b=strength(G.teams[opp]);M.edge=[a.o-b.d,a.d-b.o];}[me(),G.teams[opp]].forEach(t=>{syncDepth(t);t.ros.forEach(p=>p.en=p.tired?62:100);});
  const cz=i=>{const k=TEAMS[i].st,w=M.wx.t;return w==='snow'?(k==='cold'||k==='alt'?2:k==='heat'||k.includes('dome')?-2:0):w==='hot'?(k==='heat'?2:k==='cold'?-2:0):w==='rain'?(k==='rainloud'?2:k.includes('dome')?-1:0):0;};M.clim=[cz(G.me),cz(opp)];
  if(foe('lead'))M.sc[1]=7;M.los=ri(20,32);firstTen();
}
function setCoin(userRecv){M.pos=userRecv?0:1;M.first=M.pos;}
const loudFor=s=>M.std.includes('loud')&&M.hs===1-s?1:0; // is side s a rattled visitor?
const drain=s=>(M.hs===1-s&&(M.std==='heat'||M.std==='alt')?1.22:1)*(1-(M.bn[s].sta||0))*(s===0?1-.05*G.fac.med:1);
const teamOf=s=>s===0?me():G.teams[M.opp];
// The ball is always spotted on a whole yard, so the gain shown, the distance shown and the first down call are the same numbers (Sam: "11 yards but no first down").
// Rounding never decides a first down, a touchdown or a safety: a ball short of the line goes to the yard before it.
function wholeYd(x){const y=Math.round(x)||0;return x<=0?Math.min(0,y):cl(x>=M.ltg-.05?Math.max(y,Math.ceil(M.ltg-.05)):Math.min(y,Math.ceil(M.ltg-.05)-1),1,99);}
function firstTen(){M.los=cl(Math.round(M.los),1,99);M.down=1;M.ltg=Math.min(100,M.los+10);}
const filler=pos=>{const p=mkP(pos,52,25);p.fill=1;return p;};
function lineup(s,pos,n,skip){const t=teamOf(s);let l=depth(t,pos).filter(avail);
  if(['RB','WR','TE','DL','LB','CB'].includes(pos)&&(s||G.opt.auto)){const fresh=l.filter(p=>p.en>=45),tired=l.filter(p=>p.en<45);l=[...fresh,...tired];}
  l=l.slice(skip||0,(skip||0)+n);while(l.length<n)l.push(filler(pos));return l;}

function setup(play,dp,flip,prev){ // prev: the same men line up again (audible)
  if(M.los%1||M.ltg%1){M.los=cl(Math.round(M.los),1,99);M.ltg=cl(Math.round(M.ltg),M.los+1,100);} // a game saved mid drive before v1.36.1
  const lu=prev?(s_,pos)=>prevMen(prev,pos,play,flip):lineup;
  const f=FORM[play.f],o=M.pos,d=1-o,fl=flip?-1:1,los=M.los;L={play,dp,fit:{O:OSCH[teamOf(o).os].p.includes(play.n),D:DSCH[teamOf(d).ds].p.includes(dp.n)},flip:fl,t:0,ag:[],st:'pre',ball:{x:los,y:CY,z:.4},car:null,me:null,time:1,parts:[],txt:[],know:o===0&&!M.auto&&!UI.called?readLv(play):0};
  const add=(p,side,role,x,y)=>{const a={p,side,role,x:los+x,y:cl(CY+y,1,FW-1),vx:0,vy:0,face:side==='O'?1:-1,user:(side==='O'?o:d)===0,an:R()*6,stun:0,cd:0,juke:0,jcd:0,dive:0,sta:100,hist:[]};L.ag.push(a);return a;};
  lu(o,'OL',5).forEach((p,i)=>{add(p,'O','OL',-.5-Math.abs(i-2)*.12,(i-2)*1.45).li=i-2;});
  const qb=add(lu(o,'QB',1)[0],'O','QB',...f.QB);
  const wr=lu(o,'WR',f.t==='WR'?4:3),rb=lu(o,'RB',2),te=lu(o,'TE',2);
  const S=f.s==='WR'?wr[2]:f.s==='RB'?rb[1]:te[1];
  [['X',wr[0]],['Z',wr[1]],['S',S],['T',f.t==='WR'?wr[3]:te[0]],['R',rb[0]]].forEach(([k,p])=>{const a=add(p,'O',k,f[k][0],f[k][1]*fl);a.rt=play.r[k];setRoute(a);});
  L.qb=qb;L.rec=L.ag.filter(a=>'XZSTR'.includes(a.role));L.rb=L.rec[4];
  // defense
  const fr=FRONT[dp.f];lu(d,'DL',fr.DL).forEach((p,i)=>{const y=i-(fr.DL-1)/2;add(p,'D','DL',1.1,y*(fr.DL>4?1.9:Math.abs(y)>1.2?2.6:2.3));});
  const lbs=lu(d,'LB',fr.LB).map((p,i)=>{const a=add(p,'D','LB',dp.a.LB[i]===B_?2.6:4.6,(i-(fr.LB-1)/2)*(fr.LB>3?4.2:4.6));a.as=dp.a.LB[i];return a;});
  // a flipped play puts X and Z on the other side, and each corner guards the side he lines up on (before v1.71 they crossed the field to guard the far one)
  const cbs=lu(d,'CB',fr.CB).map((p,i)=>{const w=[L.rec[0],L.rec[1],L.rec[2]][i];const a=add(p,'D','CB',dp.a.CB[i]===M_?3.2:6,w.y-CY);a.as=dp.a.CB[i];if(a.as===M_){a.man=w;}else if(i<2&&Array.isArray(a.as))a.as=[a.as[0],a.as[1]*fl];return a;});
  lu(d,'S',fr.S).forEach((p,i)=>{const as=dp.a.S[i];const a=add(p,'D','S',Array.isArray(as)?Math.max(6,as[0]*.75):7,Array.isArray(as)?as[1]*.8:(i?5:-5));a.as=as;});
  // leftover man assignments go to the nearest uncovered receiver
  const un=L.rec.filter(r=>!L.ag.some(a=>a.man===r));L.ag.filter(a=>a.as===M_&&!a.man).sort((a,b)=>Math.abs(a.y-CY)-Math.abs(b.y-CY)).forEach(a=>{un.sort((x,y)=>Math.hypot(x.y-a.y,(x.x-a.x)*.5)-Math.hypot(y.y-a.y,(y.x-a.x)*.5));const r=un.shift();if(r){a.man=r;if(['CB','S'].includes(spotOn(a))){a.y=cl(r.y,1,FW-1);}}else a.as=B_;});
  L.ag.forEach(a=>{if(a.x<-9)a.x=-9;if(a.side==='D'){a.x=Math.min(a.x,109);a.rd=.75+ez().react-eff(a,'iq')*.005-(has(a.p,'Radar')?.2:0)-(M.bn[d].read||0);if(Array.isArray(a.as))a.zn={x:Math.min(107,los+a.as[0]),y:cl(CY+a.as[1],1,FW-1)};}});
  vary(play);if(play.rpo)rpoSet();
  if(!M.auto){if(o===0)L.me=qb;else pickDef(M.feat);if(duo()){L.me=null;pickDef('LB');L.m2=L.me;L.me=qb;}}
}
// No two snaps are the same: where they line up, how they get off the ball, who has a good rep, how the rush and the coverage are played.
function vary(play){const los=M.los,D_=L.ag.filter(a=>a.side==='D'),dl=D_.filter(a=>a.p.pos==='DL'),sh=pick([-.8,-.4,0,0,.4,.8]),y=(a,k)=>{a.y=cl(a.y+gs()*k,1,FW-1);};
  L.ag.forEach(a=>{a.fe=gs()*3;a.fm=1+cl(gs(),-2,2)*.016;a.go=a.role==='QB'?0:a.side==='O'?R()*.07:a.p.pos==='DL'?R()*.16:R()*.22;});
  L.rec.forEach(a=>{if('XZ'.includes(a.role)&&play.f!=='Heavy'||'ST'.includes(a.role)&&a.p.pos==='WR'){a.y=cl(a.y+gs()*.7,1,FW-1);a.x-=R()*.5;}if(a.role!=='R'||play.run)setRoute(a);});
  dl.forEach(a=>{a.y+=sh+gs()*.16;a.x+=R()*.3;});
  D_.forEach(a=>{const k=spotOn(a);if(k==='LB'){y(a,.7);a.x+=gs()*.45;if(!play.sneak&&a.as!==B_&&R()<.2)a.x=los+2.3;else if(a.as===B_&&R()<.35)a.x=los+4.4;} // some blitzers hide, some who show it drop out
    else if(k==='CB'){if(a.as===M_){const z=R();a.x=los+(z<.35?1.7:z<.75?3.4:5.6)+gs()*.3;a.y=cl((a.man?a.man.y:a.y)+gs()*.45,1,FW-1);}else{a.x+=gs()*.7;y(a,.7);}if(Array.isArray(a.as)&&a.as[0]>20)a.x=los+13+gs();}
    else if(k==='S'){a.x+=gs()*1.4;y(a,1.3);if(a.man&&R()<.4)a.x=los+4+R()*2;}
    a.x=cl(a.x,los+1,109);a.lg=gs()*.07;a.lv=gs()*.5;if(a.zn){a.zn.x=cl(a.zn.x+gs()*(a.as[0]>13?1.5:.9),los+2,107);a.zn.y=cl(a.zn.y+gs()*.9,1,FW-1);}
    if(a.as===B_&&k!=='DL')a.bt=R()<.3?.35+R()*.6:0;});
  // rush lanes: the two outside men work around the corner, the inside men push the pocket, and sometimes they trade places
  const ru=D_.filter(a=>a.p.pos==='DL'||a.as===B_).sort((a,b)=>a.y-b.y),n=ru.length;ru.forEach((a,i)=>{const out=i===0||i===n-1;a.sd=i===0?-1:i===n-1?1:Math.sign(a.y-CY)||1;a.rk=out&&n>2?'edge':'in';a.tc=out&&R()<.4?1.1+R()*1.5:9;});
  if(!play.run&&n>=4&&R()<.24){const i=R()<.5?0:n-1,j=i?n-2:1;ru[i].rk='loop';ru[i].tc=.55+R()*.3;ru[j].rk='edge';}
  // the back looks for a blitzer first, then slips out
  const b=L.rb;b.sc=play.run||b.rt!=='check'?0:play.pa?.75+R()*.3:.35+R()*.55;b.fresh=1;
  if(play.sneak)L.sg=Math.exp(cl(gs(),-2,2)*.38);if(play.sneak&&n>2){ru[0].imm=ru[n-1].imm=1.2;} // the ends stay home, so bouncing it outside is no free yard
}
// Where a rusher is trying to go right now.
function rushTo(a,c){const lx=M.los,t=L.t;if(a.rk==='edge'&&t<a.tc&&a.x>lx-3.6&&c.x<lx-3){return{x:lx-4.4,y:CY+a.sd*4.7};}if(a.rk==='loop'&&t<a.tc+.55&&a.x>lx-2.5)return t<a.tc?{x:lx-.2,y:CY+a.sd*4}:{x:lx-2.6,y:CY+a.sd*.6};
  if(a.p.pos==='DL'&&a.rk==='in'&&a.x>c.x+3)return{x:c.x,y:c.y+(a.y-CY)*.35};return c;}
function pickDef(role){const c=L.ag.filter(a=>a.side==='D'&&spotOn(a)===role).sort((a,b)=>b.p.ovr-a.p.ovr)[0]||L.ag.find(a=>a.p.pos==='LB');if(c)L.me=c;}
function setRoute(a){const w=RT[a.rt];a.wi=0;a.stop=false;if(!w){a.wp=null;return;}const inn=a.y>CY?-1:a.y<CY?1:(L.flip||1);const pts=w.filter(q=>q!==1);a.stop=w.includes(1);a.wp=pts.map(q=>({x:Math.min(a.x+q[0]+(a.role==='R'?1:0),108.5),y:cl(a.y+q[1]*inn,1.2,FW-1.2)}));
  {const k=1+cl(gs(),-2,2)*.065;a.wp.forEach((w,i)=>{if(a.role!=='R')w.x=Math.min(a.x+(w.x-a.x)*(a.rt==='go'||a.rt==='hail'?1:k),108.5);w.y=cl(w.y+gs()*.45,1.2,FW-1.2);});}
  if(a.rt==='hail'){a.wp[0]={x:Math.min(107,M.los+50),y:CY+({X:-3.4,Z:3.4,S:1.1,T:-1.1}[a.role]||0)*(L.flip||1)};}else if('XZ'.includes(a.role)&&a.wp[0].x-a.x>4&&R()<.55)a.wp.unshift({x:a.x+1.8,y:cl(a.y+(R()<.5?-1:1)*(.7+R()*.5),1.2,FW-1.2)});
  if(a.role==='R'&&!['check','swing','flat','wheel','block'].includes(a.rt)){const s=Math.sign(a.y-CY)||(L.flip||1);a.wp.unshift({x:M.los-2.6,y:CY+s*5.6},{x:M.los+.8,y:CY+s*5.6});}a.sx=a.x;a.sy=a.y;a.wn=a.wp.length;a.st0=a.stop;a.hold=0;}
function predict(a,T){let x=a.x,y=a.y,left=Math.max(0,T-Math.max(0,(a.sc||0)-L.t))*topV(a)*.95,i=a.wi;if(!a.wp)return{x,y};while(left>0&&i<a.wp.length){const w=a.wp[i],d=Math.hypot(w.x-x,w.y-y);if(d>left){x+=(w.x-x)/d*left;y+=(w.y-y)/d*left;left=0;}else{x=w.x;y=w.y;left-=d;i++;}}return{x,y};}
function snap(){L.keep={s:M.stats.slice(),p:L.ag.map(a=>[a.p,JSON.stringify(a.p.st),a.p.gm&&JSON.stringify(a.p.gm)])};L.st='qb';L.car=L.qb;L.t=0;L.start=M.los;L.ag.forEach(a=>{if(a.side==='D')a.lk=R()<cl(TRACK.look+(eff(a,'iq')-70)*.008,.05,.6);let c=a.side==='O'?(a.role==='OL'?1.5:a.role==='QB'?2.2:a.role==='R'?4:3.4):(a.p.pos==='DL'?3.6:2.6);a.p.en=Math.max(0,a.p.en-c*(1.45-a.p.sta/110)*(M.tempo==='hurry'?1.4:1)*drain(a.user?0:1)*(arc()?.35:1));if(M.hot[a.p.id])M.hot[a.p.id]--;a.p.sn=(a.p.sn||0)+1;});
  [0,1].forEach(s=>teamOf(s).ros.forEach(p=>{if(!L.ag.some(a=>a.p===p))p.en=Math.min(100,p.en+5);}));sfx('snap');}

function armMax(q){return 30+eff(q,'pow')*.28+(has(q.p,'Cannon')?7:0)+(L&&L.play.hail&&q.side==='O'?7:0);}
function ballSpeed(q,lob,d){const v=(lob?13:19)+eff(q,'pow')*(lob?.05:.09)+(has(q.p,'Cannon')?3:0);return lob?v+Math.max(0,d-15)*.12:v;}
const missBy=(q,d)=>{const near=Math.min(...L.ag.filter(a=>a.side==='D').map(a=>dist(a,q))),mv=Math.hypot(q.vx,q.vy);return(.25+d*.034)*.71*Math.exp(-(eff(q,'skl')-74)*.03)*(near<2.2?1.6:1)*(mv>3?1.25:1);}; // how far a throw strays
// A quick toss to the back, or a receiver, while he is still behind the line (Sam: he should just catch it and run, not dive and have to get up). He never dives for it, and does not slow down to catch it.
// The ball drifts a little toward him on the way. pull: how many yards it may drift, rate: how fast (yards a second), v: how fast it flies in yards a second (Sam: these need to be faster, so the back can start running sooner). It is a flat underhand pitch, no arc (Sam); flat: up to this many yards, longer ones get a little height, past: how far beyond the line still counts, far: the longest such throw, free: if he was blocking he lets go, and that rusher needs this many seconds to get going again
// lead: how far in front of him a picked pitch goes, go: he is moving forward at least this fast once he has it (Sam: a forward shovel pass, he never runs backward for it, and he starts off faster)
const TOSS={lead:.8,go:5.5,v:36,flat:10,pull:2,rate:16,past:1.5,far:16,free:.4};
const tossT=d=>Math.max(.1,d/TOSS.v);
const isToss=(r,tx,d)=>!!r&&!r.stun&&r.x<M.los+.5&&tx<M.los+TOSS.past&&d<TOSS.far;
function letGoBlock(b){const e=b.eng;b.pb=0;if(e){e.eng=null;b.eng=null;b.cd=1;e.slow=Math.max(e.slow||0,TOSS.free);}}
function asToss(b,pull){const g=L.air;L.tgt=b;g.pl=pull;if(!g.toss){g.T=tossT(g.d);g.pk=.06+Math.max(0,g.d-TOSS.flat)*.05;g.lob=false;}g.toss=1;letGoBlock(b);}
// Click or tap a man behind the line and he gets the ball (Sam): he comes and takes a handoff when he is close, otherwise a quick underhand pitch goes to where he is running, no aiming. True if it did something.
// The back can always be picked. A receiver only if he is still behind the line when the ball gets there: a screen, or a man running behind the quarterback.
// near: how close is a handoff, reach: where he takes it, wait: how long he has to get there before it becomes a lob, pull: how far that lob may drift to him
// past: how far past the line the back still counts, late: how far if he was behind it when the button went down, sure: how often he catches a picked pitch, reach2: and how far from it he can be. Nobody bats it down or picks it off, but they can still be there to tackle him (Sam: clicking him was not forgiving enough)
const PICK={past:2.5,late:5,sure:.995,reach2:2.4,near:3,reach:1.3,wait:.7,pull:3};
function tossSpot(a){const q=L.qb;let x=a.x,y=a.y;for(let i=0;i<3;i++){const T=tossT(Math.hypot(x-q.x,y-q.y),true);x=a.x+Math.max(a.vx,0)*T*.9+TOSS.lead;y=cl(a.y+a.vy*T*.9,1,FW-1);}return{x,y};}
// Sam: a route that goes backward (a screen, a swing) is a click, a route that goes forward is a throw you aim.
const backRt=a=>a.rt&&a.rt!=='block'&&!!RT[a.rt]&&Array.isArray(RT[a.rt][0])&&RT[a.rt][0][0]<0;
function canPick(a){if(!a||a.stun||a.x>M.los+(a===L.rb?PICK.past:backRt(a)?TOSS.past:.5))return false;if(a===L.rb||backRt(a)||L.jm&&L.jm.a===a&&jetWay(a))return true;
  return a.x<M.los-1.5&&a.rt!=='block'&&!(a.wp&&predict(a,.6).x>M.los+TOSS.past)&&tossSpot(a).x<=M.los+TOSS.past;}
// any: he was in motion. late: he could be picked when the button went down
function tossTo(a,any,late){const q=L.qb;if(L.st!=='qb'||L.play.run||L.tk||!L.rec.includes(a)||a.stun||q.x>M.los||!any&&!canPick(a)&&!(late&&a.x<M.los+PICK.late))return false;const jet=any||L.jm&&L.jm.a===a?jetWay(a):0;
  if(jet){L.tk={a,t:L.t,jet};return true;}
  letGoBlock(a);if(!any&&dist(a,q)<PICK.near&&(a.x<q.x+.6||dist(a,q)<PICK.reach)&&!mesh()){L.tk={a,t:L.t};return true;}
  return lobTo(a);}
// The jet sweep (Sam: hand it to a man in motion). A receiver running across behind the line gets the ball as he goes past the quarterback, without slowing down.
// from: how far from the quarterback he is when the ball is snapped, lane: how far in front of or behind the quarterback he passes, wait: longest he has to get there, carry: after a normal snap he keeps running across this long, so there is time to pick him
const JET={from:3.4,lane:1.1,wait:1.7,carry:1};
const jetLane=()=>L.qb.x+(L.qb.x<M.los-3?JET.lane:-JET.lane);
const jetLeft=(a,s)=>(L.qb.y-a.y)*s; // yards until he passes the quarterback
// 1 or -1 if he is running across toward the quarterback, else 0
function jetWay(a){const s=Math.sign(a.vy);return a!==L.rb&&a.x<M.los+.2&&Math.abs(a.vy)>3&&Math.abs(a.vy)>Math.abs(a.vx)*1.2&&jetLeft(a,s)>-.6&&jetLeft(a,s)<9?s:0;}
// picked before the snap: whatever the play was, it is now a run for him
function jetPlay(){L.play={...L.play,run:0,pa:0,keep:0,sneak:0,toss:0,lead:0,delay:0,rpo:0,jet:1};}
function jetCarry(a){const s=Math.sign(a.vy);if(L.play.run||L.play.rpo||!jetWay(a)||a.rt==='block')return;L.jm={a,s};}
function lobTo(a){const w=tossSpot(a);L.tk=null;throwBall(a===L.rb&&a.x<M.los?Math.min(w.x,Math.max(a.x,M.los+.4)):w.x,w.y,true);asToss(a,PICK.pull);L.air.give=1;return true;}
// He is on his way to take it
function takeIt(){const k=L.tk,a=k.a,q=L.qb;if(L.st!=='qb'||a.stun){L.tk=null;return;}
  if(k.jet){if(jetLeft(a,k.jet)>.5){if(L.t-k.t>JET.wait){L.tk=null;lobTo(a);}return;}if(dist(a,q)>2.6){lobTo(a);return;}}
  else if(dist(a,q)>PICK.reach){if(L.t-k.t>PICK.wait)lobTo(a);return;}
  L.tk=null;L.gave=L.t;if(L.rp){L.rp=3;L.gv=L.t;}L.play={...L.play,run:1,jet:k.jet?1:0,hole:cl(a.y+(k.jet?k.jet*9:a.vy*.6)-CY,-10,10)*L.flip};L.st='run';L.car=a;L.hand=1;a.vx=Math.max(a.vx,k.jet?1:TOSS.go);if(L.me===q)L.me=a;}
function tossPull(g,dt){const r=L.tgt,left=g.T-g.t;if(!r||r.stun||g.pl<=0)return;const dx=r.x+r.vx*left-g.tx,dy=r.y+r.vy*left-g.ty,d=Math.hypot(dx,dy);if(d<.3)return;const m=Math.min(d-.3,TOSS.rate*dt,g.pl);g.tx+=dx/d*m;g.ty+=dy/d*m;g.pl-=m;}
function throwBall(tx,ty,lob){if(L.rp)rpoThrow(tx);const q=L.qb,dx=tx-q.x,dy=ty-q.y;let d=Math.hypot(dx,dy);const mx=armMax(q);if(d>mx){tx=q.x+dx/d*mx;ty=q.y+dy/d*mx;d=mx;}
  const sig=missBy(q,d);tx+=gs()*sig;ty+=gs()*sig;const T=Math.max(.25,d/ballSpeed(q,lob,d));
  L.st='air';L.car=null;L.air={at:L.t,x0:q.x,y0:q.y,tx,ty,T,t:0,d,pk:lob?2+d*.2:.8+d*.055,lob,tip:{}};q.anT=.35;
  {const w=goesFor(tx,ty,T);L.tgt=w.short<9?w.a:null;}if(isToss(L.tgt,tx,d))asToss(L.tgt,TOSS.pull);
  stat(q,'att',1);sfx('throw');}
function stat(a,k,n){if(!a||a.p.fill)return;a.p.st[k]=(a.p.st[k]||0)+n;a.p.gm=a.p.gm||{};a.p.gm[k]=(a.p.gm[k]||0)+n;}
function addTxt(a,s,c){L.txt.push({x:a.x,y:a.y-1.6,o:a.side,s,c:c||'#fff',t:.9});}

// ---- per-frame update. inp = {jx,jy (offense-frame), dash} ----
function step(dt,inp){
  if(!L||L.st==='pre'||L.st==='dead')return;L.t+=dt;if(L.rp===1&&L.st==='qb'&&(L.t>=rpoAt()||L.early&&rpoReady()))rpoGive();const A=L.ag,q=L.qb,t=L.t,run=L.play.run;
  const O=A.filter(a=>a.side==='O'),DF=A.filter(a=>a.side==='D');
  if(M.clk>0&&!M.pat&&!(L.ko&&L.st==='punt'))M.clk=Math.max(0,M.clk-dt);
  // handoffs
  if(L.wantK&&t>=HAND.keep)rideKeep(L.wantK);if(L.tk)takeIt();
  if(L.st==='qb'&&run&&(hands(L.play)?giveNow(t):t>giveAt(L.play))){L.st='run';L.car=L.play.sneak||L.play.keep?q:L.rb;L.hand=1;L.gave=t;if(hands(L.play)&&deep(L.play))L.rb.vx=Math.max(L.rb.vx,HAND.burst);if(L.me===q)L.me=L.car;L.car.anT=0;}
  if(L.st==='qb'&&!run&&q.x>M.los+.3){L.st='run';L.scr=1;}
  const car=L.car,ball=L.st;const pub=run?t>(L.play.delay||0)*(atGoal()?.7:1)+(atGoal()?.15:.35):ball!=='qb'; // when the defense can read it
  A.forEach(a=>{a.sp=1;a.gx=a.x;a.gy=a.y;a.stun=Math.max(0,a.stun-dt);a.cd=Math.max(0,a.cd-dt);a.jcd=Math.max(0,a.jcd-dt);if(a.hcd>0)a.hcd-=dt;if(a.scd)a.scd=Math.max(0,a.scd-dt);if(a.nx)nextMove(a);a.imm=Math.max(0,(a.imm||0)-dt);if(a.leap>0)a.leap-=dt;if(a.anT)a.anT=Math.max(0,a.anT-dt);});
  // on an option the line blocks for the run. Once the ball is pulled out, the rushers notice and the blocks turn into a scramble
  const opt=!!L.rp&&ball==='qb',rblk=run||opt,phys=run||opt&&(L.rp===1||t-L.pt<RPO.turn);
  // ---- offense ----
  if(L.ret&&ball!=='run')puntAI(DF,O);else O.forEach(a=>{
    if(a===car&&ball==='run'){if(L.kept&&bootAI(a))return;carrierAI(a,DF,run);return;}
    if(L.kept&&a===L.rb&&t<L.kept+HAND.act){a.gx=a.x+3;a.gy=CY+L.play.hole*L.flip;return;} // the back carries on as if he had it
    if(opt&&a===L.rb&&!L.tk){rpoBack(a);return;}
    if(a===q){if(ball==='qb'){if(L.rp===1||L.tk){a.sp=.2;return;}const deep=run?0:(['Gun','Trips','Spread'].includes(L.play.f)?-7.2:-6.6);if(hands(L.play)){ridePass(a);}else if(run){a.gx=a.x+(L.play.keep?1:0);}else{a.gx=M.los+deep;a.gy=CY;a.sp=.75;
          const n=nearest(a,DF.filter(d=>!d.eng&&!d.stun));if(n&&dist(n,a)<3.2&&t>1){a.gy=a.y+(a.y>n.y?3:-3);a.gx=a.x+(n.x>a.x?-.5:1.8);a.sp=.95;}}}else a.sp=.2;return;}
    if(L.tk&&L.tk.jet){if(a!==L.tk.a){blockAI(a,DF,L.tk.a,true,'run');return;}a.gx=jetLane();a.gy=a.y+L.tk.jet*4;return;}
    if(L.jm&&a===L.jm.a&&ball==='qb'){if(t<JET.carry&&jetLeft(a,L.jm.s)>-1){placeRoute(a);a.wi=0;a.gx=jetLane();a.gy=a.y+L.jm.s*4;return;}L.jm=null;placeRoute(a);a.wi=0;}
    if(L.tk&&a===L.tk.a){const d=dist(a,q)||1;a.gx=Math.max(a.x,q.x+(a.x-q.x)/d*.6);a.gy=q.y+(a.y-q.y)/d*.6+q.vy*.2;a.sp=1;return;}
    if(ball==='air'&&L.air.toss&&L.air.tx<M.los+TOSS.past+.5&&a!==L.tgt){blockAI(a,DF,L.tgt,false,'run');return;} // a toss behind the line blocks like a run from the moment it is thrown (Sam)
    if(a.role==='OL'||a.rt==='block'||(ball==='run'&&a!==car)){blockAI(a,DF,car,rblk,ball);if(opt&&t<RPO.hold&&(a.role==='OL'||a.p.pos==='TE'))a.gx=Math.min(a.gx,M.los+RPO.cap);return;}
    if(ball==='air'&&L.air.toss&&a===L.tgt){const g=L.air,r=g.T-g.t;if(Math.hypot(a.x+a.vx*r-g.tx,a.y+a.vy*r-g.ty)<g.pl+1){a.gx=a.x+4;a.gy=a.y+cl(a.vy*.4+(g.ty-a.y)*.5,-3,3);return;}} // the ball comes to him, he just goes
    if(ball==='air'){if(a===L.tgt){const g=L.air;if(g.jg===a){a.gx=g.tx+a.vx*.3;a.gy=g.ty+a.vy*.3;a.sp=BOB.keep;return;}if(a.leap>0){a.gx=a.x+a.vx;a.gy=a.y+a.vy;a.sp=Math.min(TRACK.sprint,Math.hypot(a.vx,a.vy)/topV(a));return;} // up for it
      if(!g.up&&!a.lay&&!a.stun)g.hp=highSpot(a,g,g.t);const s=airEnd(g);a.gx=s.x;a.gy=s.y;const dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy),r=s.t-g.t,v=Math.hypot(a.vx,a.vy),tv=topV(a),slow=Math.max(0,tv-(d>.1?(a.vx*dx+a.vy*dy)/d:v))/accOf(a,1)*.5,need=d/Math.max(.05,r-slow)/tv,cap=trk(a);if(g.hp&&r<=HIGH.go){g.up=1;a.leap=HIGH.t;a.lz=g.hp.z;}a.sp=d<.4?.1:cl(need,.3,cap);if(d>=.4&&need>1){a.spr=1;a.sta=Math.max(0,a.sta-TRACK.drain*dt);}
      if(d<1.1&&v>tv*.55&&(dx*a.vx+dy*a.vy>-.35*v)){a.gx=a.x+a.vx;a.gy=a.y+a.vy;a.sp=Math.min(1,v/tv);} // run through the ball instead of braking on it
      else if(!g.dv&&!g.toss&&!g.jg&&!a.stun&&r<.26&&r>.03&&d>tv*r*cap+.75&&!g.hp&&d<10.5*r+HIGH.lunge&&g.tx<109.5&&g.ty>.3&&g.ty<FW-.3){g.dv=a;a.dx=dx/d;a.dy=dy/d;a.dive=r+.02;a.lay=1;}}else{const g=L.air;if(L.play.hail&&g.lob&&Math.hypot(a.x-g.tx,a.y-g.ty)<9){a.gx=g.tx+({X:-1.6,Z:1.4,S:-.4,T:1.6}[a.role]||0);a.gy=g.ty+({X:1,Z:-1.1,S:-1.7,T:1.3}[a.role]||0);a.sp=1;}else{routeAI(a);a.sp=.6;}}return;}
    if(a.role==='R'&&hands(L.play)&&rideBack(a,q))return;
    if(a.role==='R'&&run){a.gx=a.x+(t>(L.play.delay||0)?2:0);a.gy=a.y+Math.sign(L.play.hole*L.flip)*.6;a.sp=.5;return;}
    if(a.role==='R')backAI(a,DF);else routeAI(a);if(a.role==='R'&&L.play.pa&&t<.6){a.gx=M.los;a.gy=CY;}
  });
  // ---- defense ----
  if(ball==='qb'&&!run){if(loose(q)){L.lo=L.lo||t;if(!L.spy&&t-L.lo>(atGoal()?GOAL.see:.3)){const far=a=>dist(a,q)+(a.x<q.x?4:0)+(a.as===Y_?-9:0)+(a.man&&a.man.rt!=='block'&&!atGoal()?3:0);L.spy=DF.filter(a=>!a.eng&&!a.stun&&a.p.pos!=='DL'&&a.as!==B_&&dist(a,q)<16).sort((a,b)=>far(a)-far(b)).slice(0,atGoal()?GOAL.spyGoal:GOAL.spy);}}else if(L.lo&&Math.abs(q.y-CY)<2.5){L.lo=0;L.spy=null;}}
  if(!L.ret||ball==='run')DF.forEach(a=>{a.sp=.98;const react=L.play.sneak?a.rd*.4:a.rd*(atGoal()&&run?GOAL.react:1)+(run?(atGoal()?.08:.22)-onTo()*TEND.run:0)+(L.play.pa&&!run?.35*L.play.pa*(call2()?bite():1):0);
    if(ball==='air'&&L.air.jg===a){const g=L.air;a.gx=g.tx+a.vx*.3;a.gy=g.ty+a.vy*.3;a.sp=BOB.keep;return;} // juggling it
    if(ball==='air'&&blind(a)){const z=a.man;if(dist(a,z)<1.8&&L.air.T-L.air.t<.35){a.gx=z.x+(z.vx||0)*.12;a.gy=z.y+(z.vy||0)*.12;a.sp=TRACK.match;return;}} // back to the ball: he stays with his receiver, and plays the hands when they come up
    else if(ball==='air'){const g=L.air,d=Math.hypot(a.x-g.tx,a.y-g.ty);if(g.t>a.rd*.35&&(a.man===L.tgt||d<(g.T-g.t+.9)*topV(a))){a.gx=g.tx+(a.x-g.tx)*.06;a.gy=g.ty;a.sp=a.man&&a.man===L.tgt&&a.man.spr?TRACK.match:1.07;if(a.man&&a.man===L.tgt&&!mine(a)){const k=TRACK.under/(g.d||1);a.gx=g.tx+(g.x0-g.tx)*k;a.gy=g.ty+(g.y0-g.ty)*k;}if(d<.5)a.sp=.2;return;}}
    if(L.play.sneak&&a.imm>0&&car&&car.x<M.los+1&&Math.abs(car.y-CY)<2.2){a.gx=M.los+.4;a.gy=CY+(a.sd||1)*4.6;return;}
    if(ball==='qb'&&L.spy&&L.spy.includes(a)){pursue(a,q,1);return;}
    if(L.kept&&t<a.fl){pursue(a,L.rb,1);return;} // still after the back
    if(opt&&rpoDef(a,q))return;
    if(L.rp===3&&a.p.pos!=='DL'&&a.as!==B_&&!(a===L.key&&L.up)&&t<L.gv+a.rd*(L.fk?RPO.sold:RPO.late)){a.gx=a.x+a.vx*.2;a.gy=a.y+a.vy*.2;a.sp=.4;return;} // he was honoring the pass
    if(ball==='run'||(run&&pub&&t>react)||(ball==='qb'&&run&&a.as===B_)){pursue(a,car,run&&t<react+.4&&a.man&&spotOn(a)==='CB'?.6:1);return;}
    if(a.p.pos==='DL'||a.as===B_){const c=car||q;if(a.bt&&t<a.bt&&!run){a.gx=a.x;a.gy=a.y;return;}if(call2()&&L.play.pa&&!run&&ball==='qb'&&t<bite()*.7)a.sp=.12;if(run){a.gx=c.x;a.gy=c.y+(a.p.pos==='DL'&&Math.abs(a.x-c.x)>3?(a.y-CY)*.35:0);}else{const w=rushTo(a,c);a.gx=w.x;a.gy=w.y;}return;}
    if(a.as===Y_){a.gx=M.los+4;a.gy=q.y;a.sp=.8;return;}
    if(a.man){const r=a.man,h=r.hist,lag=cl(.52+(a.lg||0)+ez().lag-onTo()*TEND.lag-eff(a,'skl')*.0044-(has(a.p,'Island')?.07:0)+(has(r.p,'Route Artist')?.09:0),.03,.6);const i=Math.max(0,h.length-1-Math.round(lag*30));const s=h[i]||r;const lead=r.x>a.x+.5?.4:cl(2.6-(r.x-M.los)*.1,1,2.6);a.gx=s.x+(r.vx||0)*lag*.8+lead;a.sp=1.05;a.gy=s.y+(r.vy||0)*lag*.5+(CY-s.y)*.04+(a.lv||0);
      if(r.wi!==a.sw_){a.sw_=r.wi;if(r.wi>0&&L.t>.3&&R()<cl(SEP.win-onTo()*TEND.win+(eff(r,'skl')-eff(a,'skl'))*.012+(r.rt==='sluggo'||r.rt==='double'?.25:0)+(70-eff(a,'iq'))*.003+ez().lag,.08,.8)){a.bit=L.t+SEP.hold+R()*SEP.more;a.beat=a.bit+SEP.trail;}}if(a.beat>L.t)a.sp=SEP.sp;if(ball==='air'&&r.spr&&!(a.bit>L.t))a.sp=TRACK.match;if(a.bit>L.t){a.gx=a.x+(a.vx||0)*.2;a.gy=a.y+(a.vy||0)*.2;a.sp=.5;}return;} // a good break can freeze him for a moment
    if(a.zn){const deep=a.as[0]>13;let tx=a.zn.x,ty=a.zn.y,b=null,bd=deep?8.5:7;L.rec.forEach(r=>{if(r.x<M.los+(deep?4:0))return;const d=deep?Math.abs(r.y-ty)-(r.x-M.los)*.12:Math.hypot((r.x-tx)*.7,r.y-ty);if(d<bd){bd=d;b=r;}});if(deep&&L.t<1&&!(call2()&&L.dp.n==='Cover 4')&&onTo()<.5)tx=Math.min(tx,a.x+3);
      if(b){const zl=cl(SEP.zone+ez().lag-onTo()*TEND.zone-(eff(a,'iq')*.5+eff(a,'skl')*.5-70)*.005,.1,.8),h=b.hist[Math.max(0,b.hist.length-1-Math.round(zl*30))]||b;b={x:h.x,y:h.y,role:b.role};} // he reacts to where the receiver was a moment ago, so a sharp break opens a hole
      if(L.play.pa&&t<react&&a.p.pos==='LB'){tx=M.los+1.5;}else if(b){tx=deep?Math.max(L.t<1.2?a.x:tx-3,b.x+(call2()?L.dp.n==='Cover 4'?4.2:3:2.2+onTo()*TEND.top)):tx+(b.x-tx)*.7;ty+=(b.y-ty)*.8;if(!deep&&b.role==='R'&&b.x<M.los+4.6&&a.as[0]>=5){tx=Math.max(tx,M.los+5);ty=a.zn.y+(b.y-a.zn.y)*.4;}}a.gx=Math.min(tx,108.5);a.gy=ty;a.sp=1;}
  });
  if(ball!=='air'&&car)DF.forEach(a=>{if(ball==='run'&&!a.eng&&R()<dt*.3)a.cd=Math.min(a.cd,.1);});
  if(ball==='air'&&L.air.sw==null){L.air.sw=1;L.sw=0;autoSwitch();}else if(ball==='run'&&car.x>M.los-1)autoSwitch();
  L.sug=L.m2&&(ball==='air'||ball==='run')&&!L.ret?asDef(()=>betterMan())||null:M.pos===1&&!M.auto&&L.me&&(ball==='air'||ball==='run')?betterMan():null;
  // ---- user control ----
  const steer=(u,inp)=>{const mag=Math.hypot(inp.jx,inp.jy);if(L.ret&&u===L.rt&&ball==='punt'&&mag>.18)L.mvd=L.t;const canC=u!==q||ball==='run'||ball==='qb'&&!run&&L.rp!==1;
    // The joystick overrules the play. Left alone, your man does his job: the passer drops and slides away from pressure, the runner looks for space (carrierAI).
    const fresh=L.gr&&(!L.m2||u===L.m2)&&L.t<L.gr.t&&Math.hypot(inp.jx-L.gr.x,inp.jy-L.gr.y)<.35; // just switched: he plays his own way for a moment, so the old man's stick does not drag him off
    if(u.cut>L.t){u.gx=u.x+u.cx*4;u.gy=u.y+u.cy*4;u.sp=1.1;}
    else if(L.ko&&u===L.rt&&ball==='punt'); // under a kickoff he finds the ball himself, and the stick only says he is bringing it out
    else if(!fresh&&mag>.18&&canC&&!(u.side==='O'&&u!==car&&!L.ret)){u.gx=u.x+inp.jx/mag*4;u.gy=u.y+inp.jy/mag*4;u.sp=Math.min(1,mag*1.15);u.man_=1;if(u!==L.m2)L.ov={t:L.t,x:inp.jx/mag,y:inp.jy/mag,a:u};}
    else if(L.ov&&L.ov.a===u&&L.t-L.ov.t<.22&&canC&&u===car){u.gx=u.x+L.ov.x*4;u.gy=u.y+L.ov.y*4;u.sp=1;} // a brief lift of the thumb does not yank him back
    else if(u===q&&ball==='qb'&&!run&&L.rp!==1)pocket(u,DF);
    if(u===car&&L.hand===1&&(mag>.18||u.x>M.los+1))L.hand=2;
    u.dash=inp.dash&&u.sta>2&&(u===car&&ball==='run'||u.side==='D'||ball==='back');};
  if(inp&&!M.auto){if(L.m2)steer(L.m2,IN2);if(L.me)steer(L.me,inp);}
  // ---- blocking ----
  O.forEach(b=>{if(b===car||b.eng||b.cd>0||b.stun||L.rp===1&&b===L.rb||(ball==='air')&&b.role!=='OL'&&b.rt!=='block')return;if(b.role!=='OL'&&b.rt!=='block'&&!b.pb&&ball!=='run')return;
    const d=nearest(b,DF.filter(d=>!d.eng&&!d.imm&&!d.stun&&!d.dive&&!(opt&&d===L.key)));if(d&&dist(b,d)<1.15&&!(car&&dist(d,car)<1.1&&ball==='run'&&b.role!=='OL')){b.eng=d;d.eng=b;d.et=0;if((phys||ball==='run')&&!L.play.sneak){const z=R();if(z<.05){d.eng=b.eng=null;b.cd=.8;d.imm=.6;return;}if(z>.96){d.stun=.9;}}if(!run&&!opt&&d.qk==null)d.qk=R()<(M.pos===1&&!M.auto?dz().quick:ez().quick)*Math.exp((eff(d,'skl')-eff(b,'skl'))/18)*(has(d.p,'Wrecker')?2:1)*(has(b.p,'Brick Wall')?.3:1);}});
  DF.forEach(d=>{const b=d.eng;if(!b)return;d.et+=dt;if(b.stun||dist(b,d)>1.9){d.eng=b.eng=null;return;}
    const adv=(eff(d,'pow')*.5+eff(d,'skl')*.5)-blk(b)-(b.role==='OL'?6:b.p.pos==='TE'?(has(b.p,'Sixth Lineman')?6:-2):-8);
    let rate=(phys?.38*(opt?RPO.quiet:1):(opt?RPO.shed:1)*PASS.win*cl(.35+d.et*.5,.5,1.7))*Math.exp(adv/24);if(L.ret)rate=ptk('shed')*(L.seam||1)*(ball==='run'?1:ptk('free'))*Math.exp(adv/24);else if(!phys)rate*=ez().rush*(1+onTo()*TEND.rush)*(call2()&&L.play.pa?Math.max(.5,2.1-bite()):1);if(has(b.p,'Brick Wall'))rate*=.55;if(has(d.p,'Wrecker'))rate*=1.7;if(O.some(o=>o!==b&&o.role==='OL'&&!o.eng&&dist(o,d)<1.8))rate*=.45;const pp=!phys&&ball==='qb';
    const c=car||q;const ux=c.x-d.x,uy=c.y-d.y,ul=Math.hypot(ux,uy)||1;let psh=cl(.55+adv*.018,-.5,1.7);if(phys||ball==='run')psh=cl(-1.6+adv*.02-(L.play.sneak&&M.bn[M.pos].sneak?1.2:0)-(has(b.p,'Road Grader')?.7:0),-2.6,.5);
    if(L.ret&&ball!=='run')psh=ball==='back'?-1.2:cl(2.2+adv*.02,1,3.4);if(L.play.sneak&&ball==='run')psh=cl(-SNK.push+adv*.02-(M.bn[M.pos].sneak?.35:0),-1.1,.4);
    d.ex=ux/ul*psh;d.ey=uy/ul*psh*.6;
    if(pp){const w=rushTo(d,q),wx=w.x-d.x,wy=w.y-d.y,wl=Math.hypot(wx,wy)||1,arc_=w!==q&&d.rk!=='in',v=arc_?cl(2.7+adv*.03,1.7,3.6):cl((d.rk==='in'?.95:.8)+adv*.022,.15,1.9)*(ul<2.6?.55:1);d.ex=wx/wl*v;d.ey=wy/wl*v;}
    if(d.et>.35&&R()<rate*dt||d.qk&&d.et>.3){d.qk=false;shed(d);}});
  if(L.grab){const{c:g,d,s:k}=L.grab;d.gx=g.x-.25;d.gy=g.y+k*.8;d.sp=.8;d.dash=false;}
  // ---- movement ----
  A.forEach(a=>{let vx=0,vy=0;const m=topV(a)*(a.slow>0?.55:1);if(a.slow>0)a.slow-=dt;
    if(a.dive>0){a.dive-=dt;const k=(inPile(a)?.3:1)*(a===car?carV(a)*(a.gd?DIVE.wrap:1):leapV(a));vx=a.dx*k;vy=a.dy*k;a.vx=vx;a.vy=vy;if(a.dive<=0){if(a.lay){a.lay=0;a.stun=Math.max(a.stun,.75);}else if(a===car){const x=ballX(a,1)+BALL.slip+(a.gd||inPile(a)||a.dx<0?0:a.dx*carV(a)*DIVE.skid);finish(x>=100&&L.st==='run'?{t:'td',x:100}:{t:'tackle',x:Math.min(99.4,x)});return;}if(a.side==='D'||!a.stun){a.big=0;a.lv=0;a.stun=mine(a)?.5:.8;}}}
    else if(a.hur>0){a.hur-=dt;if(a.hur<=0)a.slow=a.htd?hurOf(a).tired:hurOf(a).land;}
    else if(a.spin>0){a.spin-=dt;a.vx=a.sv*(a.side==='O'?1:-1);a.vy=a.sd*SPIN.side;}
    else if(a.juke>0){a.juke-=dt;a.vx=a.dx*9.5+(a.jv||1.5)*(a.side==='O'?1:-1);a.vy=a.dy*9.5;}
    else{if(!a.stun&&L.t>=(a.go||0)){const dx=a.gx-a.x,dy=a.gy-a.y,d=Math.hypot(dx,dy);if(d>.12){let s=m*a.sp*Math.min(1,d/.7)*(mine(a)?dz().spd:a.run_===L.t?CHASE.top[a.p.pos]*(L.ret?RACE.top:1):1)*(L.ret&&a===car?1+cl((a.p.spd-RACE.mid)*RACE.spd,-.1,.05):1)*(a.brst>L.t?(mine(a)?1.25:1.16):1);if(L.grab&&a===L.grab.c)s*=.14;if(a.stut>0){a.stut-=dt;if(a.stut<=0)a.brst=L.t+STUT.burst;s*=STUT.sp;}if(a.frz>L.t)s*=.1;if(inPile(a))s*=SNK.mush*(L.sg||1)*(1+(eff(a,'pow')-70)*.012);if(a.dash){s*=1.2;a.sta-=dt*(has(a.p,'Jet')?22:42)*(a.user&&rel('boots')?.6:1);}vx=dx/d*s;vy=dy/d*s;}}
      if(!a.dash)a.sta=Math.min(100,a.sta+dt*7);
      if(a.eng){if(a.side==='D'){vx=a.ex;vy=a.ey;}else{const d=a.eng;if(!phys&&L.st==='qb'){const ux=q.x-d.x,uy=q.y-d.y,ul=Math.hypot(ux,uy)||1;vx=(d.x+ux/ul*.88-a.x)*6+d.vx;vy=(d.y+uy/ul*.88-a.y)*6+d.vy;const vv=Math.hypot(vx,vy);if(vv>6){vx*=6/vv;vy*=6/vv;}}else{vx=(d.x-a.x-(d.x>(car||q).x?.85:-.85))*6+d.vx;vy=(d.y-a.y)*5+d.vy;}}a.vx=vx;a.vy=vy;}
      else{const ac=accOf(a,L.st==='air'&&a===L.tgt)*dt,ex=vx-a.vx,ey=vy-a.vy,e=Math.hypot(ex,ey);const k=e>ac?ac/e:1;a.vx+=ex*k;a.vy+=ey*k;}}
    a.x+=a.vx*dt;a.y+=a.vy*dt;const s=Math.hypot(a.vx,a.vy);a.an+=(s*2.1+(a.stut>0?16:0))*dt;if(Math.abs(a.vx)>.6)a.face=Math.sign(a.vx);if(a!==car){a.y=cl(a.y,.2,FW-.2);a.x=cl(a.x,-9.8,109.8);}});
  if(L.st==='dead')return;
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<.6&&d2>1e-4&&!a.stun&&!b.stun&&!(a.slip||b.slip)){const d=Math.sqrt(d2),k=(.775-d)/2/d;if((a===car||b===car)&&a.side!==b.side)continue;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;}}
  L.ht=(L.ht||0)+dt;if(L.ht>.033){L.ht=0;L.rec.forEach(r=>{r.hist.push({x:r.x,y:r.y});if(r.hist.length>30)r.hist.shift();});}
  // ---- ball ----
  if(L.st==='air'){stepAir(dt,DF);return;}if(L.ret&&L.st!=='run'){puntBall(dt,DF,O);return;}if(L.ez&&L.car&&ballX(L.car)>.3)L.ez=0;
  if(!L.car)return;const c=L.car;L.ball.x=c.x+c.face*.35;L.ball.y=c.y;L.ball.z=.9;
  if(c.y<.1||c.y>FW-.1){finish({t:'oob',x:Math.min(99.4,ballX(c))});return;}
  if(ballX(c)>=100&&L.st==='run'){finish({t:'td',x:100});return;}
  if(c.x<-9.5){finish({t:'tackle',x:c.x});return;}
  if(L.grab){grabTick(dt,inp);if(L.st==='dead')return;}
  // ---- tackles ----
  for(const d of DF){const my=mine(d),r=d.dive>0?(my?1.75:1.35):my?1.1:.95;if(d.stun||d.cd>0||(L.grab&&L.grab.d===d)||c.ob&&c.juke>0&&R()<.9||c.gd&&R()<.93||(d.eng&&dist(d,c)>.8)||dist(d,c)>r)continue;if(c===L.me&&!M.auto&&!(c.spin>0)&&typeof hurry==='function')hurry(c);
    let p=(run&&c.x<M.los+4?.54:run?.74:.85)-(arc()?.07:0)+((eff(d,'pow')+eff(d,'skl'))-hold(c))/330;const fast=L.st==='run'&&c.dash&&c.sta>0&&!(run&&c.x<M.los+4),sf=d.eng||c.stun||c.dive>0||c.spin>0||c.hur>0?0:stiff(c)*(run&&c.x<M.los+4?1:d.x<c.x-.5?BALN.back:fast?BALN.arm:1);if(fast&&!d.eng)p+=BALN.tk;const nil=!d.eng&&idle(c);if(nil)p+=COMBO.idle;if(run&&c.x<M.los+4)p*=ez().run*(call2()&&runFront()?CALL.front:1);if(d.eng)p*=L.play.sneak&&run?SNK.eng:.45;if(L.ret)p*=ptk('tk')*(L.seam||1)*wall(c);if(L.play.sneak&&run&&c.x<M.los+3)p*=SNK.tk*(ez().run*.6+.4);if(atGoal()&&run&&c.x>GOAL.from-4&&!L.play.sneak)p*=GOAL.tk;if(c===q&&L.st==='qb')p+=.18-(has(q.p,'Houdini')?.3:0);if(has(c.p,'Bulldozer'))p-=.16;if(has(d.p,'Hunter'))p+=.13;if(d.dive>0)p+=my?.12:LUNGE.grip;if(d.frz>L.t)p*=STUT.flat;const sw=spinOn(c,d);if(sw)p*=spinK(c,sw);if(my)p+=dz().hit-(d.big?.1:0);if(c.juke>0||c.jm>L.t)p*=has(c.p,'Ankle Breaker')||(!c.user&&foe('juke'))||(c.user&&rel('cleats'))?fade(.1,c):fade(.32,c);
    if(you(c)){if(sw==='away'||sw==='square')p*=fade(COMBO.mv,c);else if(!sw&&(c.juke>0||c.jm>L.t))p*=fade(COMBO.mj,c);if(c.cbt!=null&&L.t-c.cbt<COMBO.free)p*=fade(COMBO.fk,c);}const gang=DF.some(o=>o!==d&&!o.stun&&dist(o,c)<1.5);if(gang)p+=.15;if(c.stun>0)p=1;p+=.055;if(L.ret&&!you(c)&&!c.stun)p*=retGrip();if(c.hur>0)p*=fade(hurK(c,d),c);const arm=R()<sf*(gang?.4:1)*(nil?COMBO.arm:1);
    if(!arm&&R()<p){if(sw==='into'||sw==='late')spinSay(c,sw);else if(c.rp&&L.t-c.mt<.7&&you(c))addTxt(c,'Same move again!','#ffb09a');burst(c.x,c.y,8,'#d9e6c8');const fum=R()<(.008+(M.wx.t==='rain'?.006:0)+(has(d.p,'Enforcer')?.03:0)+(d.big?.09:0)+(L.ret&&L.t-L.ct<PUNT.early?ptk('pop'):0)+(L.ko?ptk('jar'):0)+(sw==='into'?SPIN.fum:0)+(c.hur>0?HURD.fum:0))*(foe('butter')?5:1)*(!c.user&&rel('butter')?6:1);stat(d,'tk',1);sfx('hit');if(fum){if(L.ret){popOut(c,d);return;}finish({t:'fum',x:c.x,by:d});return;}const sk=isSack(c);if(sk)stat(d,'sk',1);if(d.big||my&&sk)addTxt(d,sk?'Sack!':'Big hit!','#ffd84a');const fwd=c.hur>0?BALL.dive:sk||c.vx<1?0:cl(BALL.fall+c.vx*.1+(eff(c,'pow')-eff(d,'pow'))*.035-(c.slow>0?.3:0),0,2.4)*(L.play.sneak&&c.x<M.los+3?SNK.fall:atGoal()&&!L.caught?GOAL.fall:1);const x=sk?c.x<=0&&ballX(c)>0?.3:c.x:spotOf(c,fwd);finish({t:x>=100&&!sk?'td':sk?'sack':'tackle',x,by:d});return;}
    const sg=sw==='away'||sw==='square';d.stun=sg?.85:.7;d.cd=sg?1.1:.9;const jk=c.juke>0||c.jm>L.t;if(!(c.juke>0)&&!sg&&!(c.hur>0))c.slow=arm&&!jk?.12:.28;addTxt(c,sg?'Spun free!':c.hur>0?'Hurdled!':jk?'Juked!':arm?'Stiff arm!':'Broken tackle!','#ffd84a');sfx('brk');stat(c,'bt',1);if(sg||jk||c.hur>0||c.spin>0)beat(c,d);}
  if(L.car===c)closeCalls(c,DF);
  if(L.t>14&&L.st==='qb'){finish({t:'sack',x:c.x});}
}
// ---- the handoff (Sam: never leave him standing there, and let me give it early, late, or keep it) ----
// Left alone it comes at giveAt(). L.early: give it as soon as the back can take it. L.wait: hold it out while true. rideKeep(): he pulls it back and runs.
// min: the soonest a back can take it, keep: the soonest he can keep it, max: how long past the normal moment you can wait, act: how long the back sells the fake, fool: how long defenders buy it (share of their reaction time), miss: chance a man never buys it, burst: speed a back beside him takes the ball at
const HAND={min:.3,keep:.35,max:.9,act:.8,fool:1,miss:.55,burst:4.4};
const hands=p=>!!p.run&&!p.rpo&&!p.fake&&!p.sneak&&!p.keep&&!p.toss; // a toss is in the air too soon to change your mind
const giveAt=p=>p.sneak?.05:(p.delay||0)+(p.toss?.35:.5);
const riding=()=>!!L&&L.st==='qb'&&hands(L.play);
function giveNow(t){const h=giveAt(L.play);return L.early?t>HAND.min:t>h+(L.wait?HAND.max:0);}
const deep=p=>['Gun','Trips','Spread'].includes(p.f);
const away=()=>-(Math.sign(L.play.hole*L.flip)||1); // the side the run is not going to
// the quarterback turns and steps to meet the back, on the side away from the hole so the lane stays open
function ridePass(q){if(deep(L.play)){q.gx=M.los-5.2;q.gy=CY;q.sp=.4;}else{const I=L.play.f==='IForm';q.gx=M.los-(I?4:3.1);q.gy=CY+away()*.9;q.sp=I?.95:.75;}}
// the back. Next to the quarterback he comes in for the ball, behind him he runs up as always and waits beside him if you hold it. False: nothing special to do
function rideBack(a,q){const p=L.play,h=giveAt(p),s=p.tag==='Trick play'?0:Math.sign(a.y-q.y)||1;
  if(deep(p)){a.gx=q.x+(s?.45:-.9);a.gy=q.y+s*(p.wide||.85);const d=Math.hypot(a.gx-a.x,a.gy-a.y);a.sp=cl(d/Math.max(.12,h-L.t)/topV(a)*1.25,.15,.8);return true;}
  if(a.x<q.x-.5)return false;a.gx=q.x+.4;a.gy=q.y-away()*.85;a.sp=.3;return true;}
// He keeps it. The nearer a man was to the back, the longer he takes to find the ball
function rideKeep(side){if(!riding()||L.t<HAND.keep)return false;const q=L.qb,s=side||away();L.st='run';L.car=q;L.kept=L.t;L.kd=s;L.hand=2;L.wait=0;if(!M.auto&&M.pos===0)L.me=q;
  L.ag.forEach(a=>{if(a.side!=='D')return;const spy=a.as===Y_,see=!spy&&R()<HAND.miss*((a.y-CY)*s>1&&a.x<M.los+7?1.4:.6);a.fl=spy||see?0:L.t+.12+a.rd*HAND.fool*(atGoal()?.5:1)*(.7+R()*.6);});
  sfx('juke');return true;}
// left alone he runs around the end, then looks for space like any runner
function bootAI(q){if(q.x>M.los+.5||L.t>L.kept+1.6||Math.abs(q.y-CY)>10)return false;const out=(q.y-CY)*L.kd;q.gx=q.x+(out>4?3:.8);q.gy=q.y+L.kd*(out>7?1:4);q.sp=1;return true;}
// Puts you on the defender who can matter: at the throw, and when the runner has left your man behind.
function autoSwitch(){if(M.pos!==1||M.auto||!L.me||!G.opt.asw||L.sw>L.t)return;const n=betterMan();if(n){takeOver(n);L.sw=L.t+1.1;}}
// Every switch goes through here, so it always looks, sounds and feels the same.
function takeOver(n){const u=L.me;if(!n||n===u)return;L.me=n;L.swt=L.t;L.swf=u?{x:u.x,y:u.y}:null;L.sw=L.t+1.5;L.gr={t:L.t+.35,x:inp?inp.jx:0,y:inp?inp.jy:0};sfx('switch');}
// Tap: the free defender who can reach the play first, never the one you already have.
function tapMan(){const g=L.air,c=L.car||(L.ret?L.qb:null),cost=a=>L.st==='air'?Math.hypot(a.x-g.tx,a.y-g.ty)-topV(a)*(g.T-g.t):c?dist(a,c)+(a.x<c.x-.5?5:0):0;return L.ag.filter(a=>a.side==='D'&&a!==L.me&&!a.eng&&!a.stun).sort((a,b)=>cost(a)-cost(b))[0];}
// Who is clearly better placed than your man right now, or null.
function betterMan(force){const u=L.me,D_=L.ag.filter(a=>a.side==='D'&&!a.eng&&!a.stun);let n=null;
  if(L.st==='air'){const g=L.air,left=g.T-g.t,need=a=>Math.hypot(a.x-g.tx,a.y-g.ty)-topV(a)*left*1.05;if(!force&&!u.eng&&need(u)<1.6)return null;n=D_.sort((a,b)=>need(a)-need(b))[0];if(n&&!u.eng&&need(n)>need(u)-1)return null;}
  else if(L.car){const c=L.car,cost=a=>dist(a,c)+(a.x<c.x-.5?5:0);if(!force&&(u.eng?dist(u,c)<5:cost(u)<9.5))return null;n=D_.sort((a,b)=>cost(a)-cost(b))[0];if(n&&cost(n)>cost(u)-3&&!u.eng)return null;}
  return n&&n!==u?n:null;}
// A swipe on defense is one control. The moment decides the move, and the swipe gives the direction.
function defMove(u){if(!u||u.stun||u.dive>0)return'';if(u.eng)return'shed';if(L.st==='air'){const g=L.air,left=g.T-g.t,d=Math.hypot(g.tx-u.x,g.ty-u.y);return left<.5&&d<4.5?left<.32&&d<2.4?'pick':'swat':bumpMan(u)?'bump':'cut';}return L.car&&dist(u,L.car)<5.5?'tackle':'cut';}
function bumpMan(u){return L.st==='air'&&!L.bump&&L.air.T-L.air.t>=.5?nearest(u,L.rec.filter(r=>!r.stun&&dist(r,u)<2.3)):null;}
// Contact before the ball arrives. It knocks him off his route and off the catch, and the earlier and harder it is the likelier the flag.
function bumpHit(u,r,held){const left=L.air.T-L.air.t,pw=cl(1+(eff(u,'pow')-eff(r,'pow'))*.015+(held?.2:0),.6,1.5);L.bump={r,by:u,x:r.x,pw};r.vx*=.35;r.vy*=.35;r.slow=Math.max(r.slow||0,.4*pw);u.vx*=.5;u.vy*=.5;u.cutcd=L.t+.7;
  if(G.opt.flags||foe('refs')||rel('ref'))L.bump.flag=R()<cl(((r===L.tgt?.28:.08)+Math.min(1,left-.5)*.35+(held?.12:0))*pm(1-M.pos),.03,.9);burst((u.x+r.x)/2,(u.y+r.y)/2,6,'#d9e6c8');addTxt(r,'Bumped!','#ffd84a');sfx('hit');}
function defSwipe(dx,dy,held){const u=L.me;let k=defMove(u);if(!k)return'';
  if(k==='bump'){const r=bumpMan(u),d=dist(u,r)||1;if(((r.x-u.x)*dx+(r.y-u.y)*dy)/d>.5){bumpHit(u,r,held);return k;}k='cut';} // only a swipe toward him is contact
  if(k==='shed')rushMove(u,eff(u,'skl')-eff(u.eng,'skl')>=eff(u,'pow')-eff(u.eng,'pow')?'swim':'bull');
  else if(k==='pick'||k==='swat')playBall(u,k);
  else if(k==='tackle'){doDive(u,dx,dy);if(!held)u.big=0;}
  else{if(u.cutcd>L.t||u.sta<8)return'';u.cx=dx;u.cy=dy;u.cut=L.t+.22;u.cutcd=L.t+.7;u.sta-=6;const v=topV(u);u.vx=dx*v;u.vy=dy*v;sfx('juke');}
  return k;}
function shed(d){const b=d.eng;if(!b)return;if(L.st==='qb'&&!L.play.run)d.brst=Math.max(d.brst||0,L.t+.7);d.eng=null;b.eng=null;b.cd=1.3;d.imm=1.2;b.slow=.5;}
const nearest=(a,l)=>{let b=null,bd=1e9;for(const o of l){const d=dist(a,o);if(d<bd){bd=d;b=o;}}return b;};
// Route finished: find grass. Looks at spots around him and picks the one farthest from every defender (and teammate), in bounds and in throwing range.
function getOpen(a){const q=L.qb,mx=armMax(q)-4,D_=L.ag.filter(d=>d.side==='D'),late=L.t>3.4||L.car===q&&Math.hypot(q.vx,q.vy)>3;let best=null,bs=-1e9;const v=Math.hypot(a.vx,a.vy)||1;
  for(let i=0;i<14;i++){const th=i/14*6.283+R()*.3,rr=3.5+R()*4,x=a.x+Math.cos(th)*rr,y=a.y+Math.sin(th)*rr;if(y<1.5||y>FW-1.5||x>108||x<M.los+1.5)continue;const dq=Math.hypot(x-q.x,y-q.y);if(dq>mx)continue;
    let op=9;D_.forEach(d=>{op=Math.min(op,Math.hypot(d.x+d.vx*.45-x,d.y+d.vy*.45-y));});let tm=9;L.rec.forEach(o=>{if(o!==a)tm=Math.min(tm,Math.hypot(o.x-x,o.y-y));});
    const s=Math.min(op,7)*1.2-Math.max(0,5-tm)*.7-(late?dq*.09:Math.abs(x-a.x)*.03)+(Math.cos(th)*a.vx+Math.sin(th)*a.vy)/v*.6+(x>=M.ltg?.5:0);if(s>bs){bs=s;best={x,y};}}
  a.wp.push(best||{x:cl(a.x+(q.x-a.x)*.2,M.los+1.5,108),y:cl(a.y+(CY-a.y)*.3,1.5,FW-1.5)});}
function routeAI(a){if(!a.wp){return;}const w=a.wp[a.wi];if(!w){a.hold=(a.hold||0)+1/60;if(a.hold>(a.stop?.55:.05)){a.hold=0;a.stop=false;getOpen(a);}return;}
  a.gx=w.x;a.gy=w.y;const d=Math.hypot(w.x-a.x,w.y-a.y);if(d<.8)a.wi++;if(d<1.2&&a.wi>=a.wp.length-1&&a.stop)a.sp=.8;}
function blockAI(a,DF,car,run,ball){if(a.eng)return;const c=car||L.qb;
  if(!run&&ball!=='run'){ // pass set: step between the nearest rusher and the QB
    if(ball==='air'){a.sp=.5;return;}
    const u=DF.filter(d=>!d.eng&&!d.stun&&(d.p.pos==='DL'||d.as===B_||d.x<M.los+.5)&&d.x>c.x-1);let b=null,bs=1e9;u.forEach(d=>{if(L.ag.some(o=>o!==a&&o.bk===d&&o.side==='O'&&dist(o,d)<dist(a,d)))return;const s=dist(a,d)+Math.abs(d.y-a.y)*.6;if(s<bs){bs=s;b=d;}});a.bk=b;
    if(a.role==='OL'){ // the cup: middle holds firm, tackles kick back and wide
      const i=a.li,ax=Math.abs(i),px=M.los-[1.7,2.1,3][ax]*cl(L.t/1.5,.15,1),py=c.y*.25+CY*.75+i*[0,1.8,2.05][ax];
      if(b&&dist(a,b)<3.4){a.gx=Math.min(M.los-.6,b.x+(c.x-b.x)*.16);a.gy=b.y+(c.y-b.y)*.16;a.sp=1;}else{a.gx=px;a.gy=py;a.sp=.85;const h=b?null:nearest(a,DF.filter(d=>d.eng&&d.eng!==a&&!d.stun&&dist(d,a)<3));if(h){a.gx=h.x+(c.x-h.x)*.3;a.gy=h.y+(a.y>h.y?.8:-.8);a.sp=.7;}}}
    else if(b){a.gx=b.x+(c.x-b.x)*.28;a.gy=b.y+(c.y-b.y)*.28;a.sp=1;}else{a.gx=M.los-2.5;a.gy=CY+(a.y>CY?2.5:-2.5);}return;}
  const cand=DF.filter(d=>!d.eng&&!d.stun&&d.x>c.x-1.5&&!(L.rp&&ball==='qb'&&d===L.key));let b=null,bs=1e9;const hy=ball==='run'&&car&&car.x>M.los?car.y:CY+(L.play.hole||0)*L.flip;cand.forEach(d=>{if(L.ag.some(o=>o!==a&&o.bk===d&&o.side==='O'&&!o.eng&&dist(o,d)<dist(a,d)))return;const s=dist(a,d)+Math.abs(d.y-hy)*.35+(d.x<a.x-1?3:0);if(s<bs){bs=s;b=d;}});a.bk=b;
  if(b&&bs<16){a.gx=b.x;a.gy=b.y;a.sp=.95;}else{a.gx=a.x+3;a.gy=a.y+(hy-a.y)*.3;a.sp=.8;}}
// The back on a pass: check for a free blitzer, slip out through a gap or around the edge, then sit where the quarterback can find him.
function backAI(a,DF){const q=L.qb;if(a.rt==='block'||!a.wp){return;}
  if(a.rt==='check'){
    if(a.pb){if(a.eng)return;const d=a.pbd;if(d&&!d.eng&&!d.stun&&d.x>q.x-1&&dist(d,q)<8&&L.t<(a.pbt||0)){a.gx=d.x+(q.x-d.x)*.3;a.gy=d.y+(q.y-d.y)*.3;a.sp=1;return;}a.pb=0;a.sc=Math.min(a.sc,L.t);}
    if(L.t<a.sc||a.fresh){const f=nearest(q,DF.filter(d=>!d.eng&&!d.stun&&d.p.pos!=='DL'&&d.as===B_&&d.x<M.los+3&&d.x>q.x-.5&&!L.ag.some(o=>o.role==='OL'&&!o.eng&&dist(o,d)<1.6)));
      if(f&&L.t>.25&&L.t<2&&!a.pbd){a.pb=1;a.pbd=f;a.pbt=L.t+1.5;return;}
      if(L.t<a.sc){a.gx=Math.max(q.x+1.2,M.los-4.6);a.gy=q.y+(a.y>q.y?1.9:-1.9);a.sp=.6;return;}
      a.fresh=0;a.slip=1; // pick the way out: a clear gap inside, otherwise around the end
      const gap=[-2.6,-.9,.9,2.6].map(g=>({y:CY+g,o:Math.min(...DF.filter(d=>d.x<M.los+3.5).map(d=>Math.abs(d.y-CY-g)+Math.max(0,d.x-M.los)*.2),9)})).sort((x,y)=>y.o-x.o)[0];
      if(gap.o>1.05&&R()<.6)a.wp=[{x:M.los+.6,y:gap.y},{x:M.los+3.2+R()*1.4,y:cl(gap.y+(gap.y>CY?1:-1)*(1+R()*2),1.5,FW-1.5)}];else{const s=a.y>CY?1:-1;a.wp=[{x:M.los-3.4,y:CY+s*6},{x:M.los+.4,y:CY+s*7},{x:M.los+2.6+R()*1.4,y:CY+s*(4.6+R()*2)}];}a.wi=0;}}
  if(a.x>M.los+1)a.slip=0;
  if(a.wp[a.wi]||!['check','swing','flat'].includes(a.rt)){routeAI(a);if(!a.wp[a.wi]||a.wi<a.wn)return;return;}
  // underneath outlet: a short window the quarterback can see, updated as the defense moves
  if(!(a.ot>L.t)){a.ot=L.t+.45;let bs=-1e9;const D_=DF.filter(d=>!d.eng);for(const X_ of [1.2,2.6,4.2])for(let i=-4;i<=4;i++){const x=M.los+X_,y=cl(a.y+i*1.7,2,FW-2);let op=9;D_.forEach(d=>{op=Math.min(op,Math.hypot(d.x+d.vx*.4-x,d.y+d.vy*.4-y));});const s=Math.min(op,5)*1.3-Math.abs(y-q.y)*.13-Math.hypot(x-a.x,y-a.y)*.16;if(s>bs){bs=s;a.os={x,y};}}}
  a.gx=a.os.x;a.gy=a.os.y;a.sp=dist(a,{x:a.gx,y:a.gy})<1?.45:.85;}
function pursue(a,c,k){if(!c)return;const go=L.st==='run'&&c.x>M.los+(L.caught?4:9)&&(a.chs||0)<(L.ret?RACE.sec:CHASE.sec),v=topV(a)*(go?CHASE.top[a.p.pos]:1),d=dist(a,c);if(go){a.chs=(a.chs||0)+1/60;a.run_=L.t;}const T=Math.min(2.2,d/(v+1));a.gx=c.x+c.vx*T*.85;a.gy=cl(c.y+c.vy*T*.75,.3,FW-.3);a.sp=k*(c.x>M.los+11?1.07:1)*(call2()&&c.x>M.los+(L.dp.n==='Zero Blitz'?1:6)?(L.dp.n==='Zero Blitz'?.86:CALL.chase):1);if(d>9&&spotOn(a)==='S'&&a.x>c.x)a.gx=Math.max(a.gx,c.x+4);
  if(a.eng||a.dive>0||a.stun||a.cd>0||a===L.me||a===L.m2||d>4||d<=.95)return;
  if(a.gth){if(L.t<a.gth)return;const late=L.t>a.gth+.1;a.gth=0;if(!late&&reachBy(a,c).d<LUNGE.late){lunge(a,c,LUNGE.set);return;}} // committed: he dives even if the runner has just left the ground
  if(L.st!=='run'||L.play.run&&c.x<M.los+3){if(d<2.4&&a.x<c.x-.8&&R()<.02&&d>1.2)lunge(a,c);return;} // near the line of scrimmage the run game stays as it was
  if(a.frz>L.t||c.dive>0||c.spin>0||c.juke>0||c.hur>0||a.x>c.x+LUNGE.ahead||passBy(a,c,a.vx,a.vy,LUNGE.look).d<.9)return; // he gets there on his feet, or a dive now would only be guessing
  const w=reachBy(a,c).d;if(R()<(w<LUNGE.sure?LUNGE.go:w<LUNGE.hope&&a.x<c.x-.4?LUNGE.last:0)){if(hurdles(c))a.gth=L.t+hurOf(c).tell;else lunge(a,c);}} // against a man who can hurdle he gathers himself first, so the runner can see the dive coming
// ---- where the ball is ----
// The spot is the front of the ball, never the runner's feet (Sam). These are measured from the pictures in d_anim.js, in yards ahead of his feet, and harness/spot.py checks that they still match.
// hold: tucked while running, back: running the other way, dive: at full stretch, dback: diving backwards. slip: how far a diver slides on the turf. fall: how far a tackled runner falls forward, before speed and strength
const BALL={hold:1,back:-.4,dive:2.2,dback:-1.45,slip:.1,fall:.5};
// A runner's dive. He leaps from his running speed (Sam: it needs more distance). v: slowest leap, plus: how much faster than he was running, t: seconds in the air, skid: how far he slides on landing, in seconds of that speed, wrap: share of the slowest leap with a tackler hanging on him
const DIVE={v:9,plus:1,t:.3,skid:.07,wrap:.3},carV=a=>a.side==='O'&&!a.gd&&a.lv||DIVE.v;
// The slide. go: yards for each yard per second he was running, max: the farthest, in: how close a man has to be to stop him, min: what he gets anyway, falling forward
const SLIDE={go:.36,max:3.5,in:.9,min:.12};
// How far he gets, and how long it takes: slowing down evenly, and cut short by the first man in his way, who only has to touch him.
function slideTo(a){const v=Math.max(0,a.vx),D=Math.min(SLIDE.max,v*SLIDE.go),T=v>1?2*D/v:.2,low=cl(v*SLIDE.min,0,.9);let x=D;if(L.grab)x=low;else for(let t=0;t<T&&x===D;t+=.02){const p=D*(1-(1-t/T)**2),y=a.y+a.vy*p/v;if(L.ag.some(d=>d.side==='D'&&!d.stun&&!d.eng&&d.x>a.x+p-.2&&Math.hypot(d.x+d.vx*t-a.x-p,d.y+d.vy*t-y)<SLIDE.in))x=Math.max(low,p);}return{d:x,T:Math.max(.2,T*(D?1-Math.sqrt(Math.max(0,1-x/D)):1)),y:v>1?cl(a.y+a.vy*x/v,.6,FW-.6)-a.y:0};}
const diveRot=a=>cl(Math.atan2(a.dy||0,Math.max(.35,Math.abs(a.dx||0))),-.8,.8);
function ballX(a,flat){return a.x+(flat||a.dive>0?(a.dx<-.2?BALL.dback:BALL.dive)*Math.cos(diveRot(a)):a.face<0?BALL.back:BALL.hold);}
// Where a tackled runner is spotted: as far as he falls forward, and never behind where the ball already was
const spotOf=(a,fwd)=>Math.min(100,Math.max(a.x+(fwd||0),ballX(a)));
// A defender's diving tackle (Sam: men just behind a sprinter never tried, or dived and came up short). He leaps from his running speed, because a fixed speed could not gain on a sprinter, and he aims at where the runner will be.
// v: slowest leap, plus: how much faster than he was running, t: seconds in the air. sure: dives he should land (yards from the runner at the closest), hope: a last try that may fall short. go, last: chance per frame of trying each. look: how far ahead he checks that running will not do. ahead: men farther in front of the runner than this stay on their feet. off: how far off his aim can be (radians), grip: how much harder it is to bring him down at full stretch. After gathering himself he goes even if the runner pulled away a little (late) and aims better (set: share of off that is left)
const LUNGE={v:10.5,plus:3.2,t:.26,sure:1.1,hope:1.75,go:.1,last:.03,look:.3,ahead:.8,off:.15,grip:-.04,late:2.3,set:.5};
const leapV=a=>!a.lay&&a.lv||LUNGE.v;
// The closest two men come within T seconds if a moves at vx, vy and the runner keeps going
function passBy(a,c,vx,vy,T){const x=c.x-a.x,y=c.y-a.y,ux=c.vx-vx,uy=c.vy-vy,t=cl(-(x*ux+y*uy)/(ux*ux+uy*uy||1),0,T);return{t,d:Math.hypot(x+ux*t,y+uy*t)};}
function reachBy(a,c){const v=Math.max(LUNGE.v,Math.hypot(a.vx,a.vy)+LUNGE.plus);let b=null;for(let i=0;i<=6;i++){const T=LUNGE.t*i/6,dx=c.x+c.vx*T-a.x,dy=c.y+c.vy*T-a.y,m=Math.hypot(dx,dy)||1,p=passBy(a,c,dx/m*v,dy/m*v,LUNGE.t);if(!b||p.d<b.d-.01)b={d:p.d,dx:dx/m,dy:dy/m,v};}return b;}
function lunge(a,c,set){const b=reachBy(a,c);const e=mine(a)?0:gs()*LUNGE.off*(set||1),k=Math.cos(e),s=Math.sin(e);a.dx=b.dx*k-b.dy*s;a.dy=b.dx*s+b.dy*k;a.lv=b.v;a.dive=LUNGE.t;}
// Your quarterback in the pocket: step away from every free rusher at once, stay behind the line and between the tackles.
function pocket(a,DF){let fx=0,fy=0,n=0;DF.forEach(d=>{if(d.eng||d.stun||d.x>M.los+3)return;const e=dist(d,a);if(e>5.5)return;const w=(5.5-e)/Math.max(.6,e);fx+=(a.x-d.x)*w*.55;fy+=(a.y-d.y)*w;n++;});if(!n||L.t<.9)return;
  if(Math.abs(fy)<.6)fy=L.pk=L.pk||(a.y>CY?-1:1);const m=Math.hypot(fx,fy)||1;a.gx=cl(a.x+fx/m*3,M.los-11,M.los-1.6);a.gy=cl(a.y+fy/m*3,CY-9,CY+9);a.sp=1;}
function carrierAI(a,DF,run){
  if(run&&a.x<M.los+.6&&(a!==L.qb||L.play.keep)){a.gx=a.x+3.2;const hy=cl(CY+L.play.hole*L.flip,2,FW-2);a.gy=a.y+cl((hy-a.y),-1,1)*(Math.abs(hy-a.y)>3?4:2.4);if(Math.abs(hy-a.y)>3)a.gx=a.x+2.2;a.sp=1;
    if(L.me===a&&!M.auto)return;}
  let best=-1e9,bx=4,by=0;const my=a===L.me&&!M.auto&&M.pos===0;const vis=eff(a,'iq')*.01;for(let i=-4;i<=4;i++){const th=i*.33,ux=Math.cos(th),uy=Math.sin(th);let s=ux*3;const px=a.x+ux*3,py=a.y+uy*3;if(py<1||py>FW-1)s-=4;
    for(const d of DF){if(d.stun||(d.eng&&dist(d,a)>1.6))continue;if(my){ // your man checks the whole path, not only where it ends
      let q=9;for(const k of [1.3,2.8,4.5]){const T=k/7;q=Math.min(q,Math.hypot(d.x+d.vx*T*.6-a.x-ux*k,d.y+d.vy*T*.6-a.y-uy*k));}if(q<2.6)s-=(2.6-q)*1.5;continue;}const e=Math.hypot(d.x+d.vx*.25-px,d.y+d.vy*.25-py);if(e<4.5)s-=(4.5-e)*.8*(.6+vis);}
    if(run&&a.x<M.los+2)s-=Math.abs(i)*.25;if(my&&L.lane){if(L.lane===i)s+=.3;if(i*L.lane<0)s-=1.6;}if(s>best){best=s;bx=ux*4;by=uy*4;if(my)L.ln=i;}}if(my)L.lane=L.ln;
  if(!(run&&a.x<M.los+.6)||a===L.qb||R()<.3){a.gx=a.x+bx;a.gy=a.y+by;a.sp=1;}
  if((a!==L.me||M.auto)&&hurdles(a)&&a.x>M.los&&R()<hurOf(a).cpu*eff(a,'skl')/75&&!(a.hcd>0)&&lowMan(a)&&!reaches(a,1))hurdle(a);
  if((a!==L.me||M.auto)&&!(a.hur>0)){const n=nearest(a,DF.filter(d=>!d.stun&&!d.eng));if(n&&dist(n,a)<1.9&&a.jcd<=0&&!a.scd&&R()<eff(a,'skl')*.0011)(dist(n,a)<1.5&&R()<.3?spin:juke)(a,a.y<n.y?-1:1);a.dash=a.sta>30&&n&&dist(n,a)<6&&a.x>M.los&&(a.dash||a.sta>60);}
}
// A catch with a defender on him: he is wrapped up at once. One try to shake loose: a juke timed to the flash on the defender is a real chance, a push of the stick needs no timing but rarely works.
// A dive fights for a yard or two and almost always gets it. Doing nothing is a tackle. from/to: the flash, in seconds after the catch; juke: timed right, late: early or late, away: swiping away from him
const GRAB={t:.95,from:.3,to:.72,juke:.5,late:.08,away:.12,stick:.17,own:.13,none:.05,spin:.7,into:.05};
const grabHot=()=>{const g=L&&L.grab,e=g?GRAB.t-g.t:0;return!!g&&e>=GRAB.from&&e<=GRAB.to;};
function grab(c,d){L.grab={c,d,t:GRAB.t,x:null,y:0,s:Math.sign(d.y-c.y)||1};c.vx*=.3;c.vy*=.3;d.vx=c.vx;d.vy=c.vy;}
function wiggle(how,dir){const g=L.grab,c=g.c,d=g.d;L.grab=null;const e=GRAB.t-g.t,hot=e>=GRAB.from&&e<=GRAB.to,off=how==='spin'&&dir===-g.s,p=how==='spin'?(hot?off?GRAB.spin:GRAB.into:GRAB.late):how==='juke'?(e>=GRAB.from&&e<=GRAB.to?GRAB.juke+(dir*(c.y-d.y)>-.1?GRAB.away:0):GRAB.late):GRAB[how],trait=-AGAIN.hold*Math.min(3,again(c,how))+(has(c.p,'Ankle Breaker')?.15:0)+(how==='spin'&&hot&&off&&spinner(c)?SPINA.grab:0)+(has(c.p,'Bulldozer')?.1:0)-(has(d.p,'Hunter')?.12:0);
  if(R()<cl(p+(p===GRAB.late||p===GRAB.into?0:1)*((eff(c,'pow')+eff(c,'spd'))-(eff(d,'pow')+eff(d,'skl')))*.004+trait,.03,.75)){d.stun=.8;d.cd=1.1;c.slow=.1;c.juke=how==='juke'?.2:0;if(how==='spin'){c.spin=.3;c.sd=dir;c.sv=3;}c.jm=L.t+.3;c.vx=Math.max(c.vx,2.5);addTxt(c,how==='spin'?'Spun free!':'Broke free!','#ffd84a');sfx('brk');stat(c,'bt',1);did(c,how);beat(c,d);return true;}
  if(how==='spin'&&(!hot||!off))spinSay(c,!hot?e<GRAB.from?'late':'slow':'into');wrapUp(c,d,how==='spin'&&!off?SPIN.fum:0);return false;}
function wrapUp(c,d,x){burst(c.x,c.y,8,'#d9e6c8');stat(d,'tk',1);sfx('hit');const fum=R()<.008+(x||0)+(M.wx.t==='rain'?.006:0)+(has(d.p,'Enforcer')?.03:0);const to=fum?c.x:spotOf(c,.4);finish({t:fum?'fum':to>=100?'td':'tackle',x:to,by:d});}
function grabTick(dt,inp){const g=L.grab;if(!g)return;const c=g.c,d=g.d;if(L.car!==c||L.st!=='run'){L.grab=null;return;}g.t-=dt;const me_=c===L.me&&!M.auto&&!UI.coach;
  if(me_&&inp){if(g.x==null){g.x=inp.jx;g.y=inp.jy;}const m=Math.hypot(inp.jx,inp.jy),was=Math.hypot(g.x,g.y);if(m>.6&&g.x!=null&&(was<.3||(inp.jx*g.x+inp.jy*g.y)/(m*was)<.6)){wiggle('stick');return;}if(m<.2){g.x=g.y=0;}}
  if(g.t<=0)wiggle(me_?'none':'own');}
// The spin (Sam: the side you spin to matters, and used right it sheds a tackle). Away from the tackler and timed to the hit he slides off and the runner keeps his speed.
// Into him, or too early, it is worse than no move at all and the ball is loose. hit: how long after the start it still works. away, square, into, late: what is left of his chance to tackle.
const SPIN={t:.45,hit:.58,side:3.6,away:.16,square:.36,near:.6,into:1.12,late:1.1,fum:.025,cost:22,keep:.75};
// The same move over and over (Sam: no spamming one move; mixing them still chains). A spin right after a spin, a juke after a juke or a hurdle after a hurdle is a repeat; any other move in between, or win seconds without one, clears it.
// win: seconds, weak: share of the move's effect lost per repeat, cost: extra stamina per repeat, back: stamina back when a fresh move makes a man miss (a repeat gives none), link: the same when it follows a different move that also made one miss, wait: extra seconds before the same move again per repeat, hold: chance to break a hold lost per repeat
// Several defenders (Sam: moves should work less well against more than one): crowd: share lost for each free man beyond the first within near yards, most: at most this much
// Kick returns (Sam: a touchdown takes an athletic star and is rare for a bench player, but the 35 or so isn't rare). The hard part is the wall of tacklers; past it, it is a footrace that his own speed decides. The same all the way down the field.
// most: the most a slow man is held back at the tackle, mid: rating at which nothing changes, tk: tackle chance per point of speed and skill (retScore) below it, spd: share of speed per point of speed, sec: how long the coverage can sprint after him, top: and how much faster than on a normal play
const RACE={most:1.25,mid:82,tk:.02,spd:.005,sec:9,top:1.06};
const wall=c=>cl(1+(RACE.mid-retScore(c.p))*RACE.tk,.75,RACE.most);
const AGAIN={win:3,weak:.45,cost:7,back:14,link:28,wait:.35,hold:.12,crowd:.22,near:2.6,most:.6};
const again=(a,k)=>a.mk===k&&L.t-a.mt<AGAIN.win?(a.rp||0)+1:0; // which repeat this move would be now
const stale=a=>Math.min(1,(a.rp||0)*AGAIN.weak); // how much of the move he is in is used up
const ringed=a=>{let n=-1;for(const o of L.ag)if(o.side!==a.side&&!o.eng&&!o.stun&&dist(o,a)<AGAIN.near)n++;return cl(n*AGAIN.crowd,0,AGAIN.most);};
const dull=a=>1-(1-stale(a))*(1-ringed(a)),fade=(k,a)=>k+(1-k)*dull(a);
// Spin Cycle, the ability (Sam): the same spin, but it works for longer, sheds more tackles, keeps his speed and costs less. k: what is left of the chance to tackle on top of the above
const SPINA={hit:.72,k:.5,keep:.95,cost:14,grab:.12},spinner=c=>has(c.p,'Spin Cycle');
function spinOn(c,d){if(c.s0==null)return'';const e=L.t-c.s0;const w=spinner(c)?SPINA.hit:SPIN.hit;if(e>w+.1)return'';if(e>w)return'late';const y=c.sy.has(d)?c.sy.get(d):c.y-d.y;return Math.abs(y)<SPIN.near?'square':y*c.sd>0?'away':'into';}
function spinK(c,k){return k==='away'||k==='square'?fade(spinK0(c,k),c):spinK0(c,k);}
function spinK0(c,k){return SPIN[k]*(k==='away'||k==='square'?cl(1+(75-eff(c,'skl'))*.02,.55,1.6)*(spinner(c)?SPINA.k:!c.user&&foe('juke')?.5:1):1);}
// Tells the player why his spin failed
function spinSay(c,k){if(c===L.me&&!M.auto)addTxt(c,k==='into'?'Spun into him!':k==='slow'?'Spun too late!':'Spun too early!','#ffb09a');}
// Which move a cut to that side is (Sam: juke or spin by situation). Away from a man who holds him or is about to hit him: a spin. Across his face, or with room to fake: a juke. If that one still has to wait and the other doesn't, the other, so cuts chain by themselves.
// soon: how many seconds before the hit he starts to spin, near: or how close, side: a man almost straight ahead counts too, whichever side you pick
const CUT={soon:.42,near:1.9,side:-.35};
function cutMove(a,dir){if(!L)return'juke';const g=L.grab;if(g&&g.c===a)return dir===-g.s?'spin':'juke';let d=null,t=9;L.ag.forEach(o=>{if(o.side===a.side||o.stun>0||o.eng)return;const x=o.x-a.x,y=o.y-a.y,r=Math.hypot(x,y);if(r>7)return;const v=-(x*(o.vx-a.vx)+y*(o.vy-a.vy))/Math.max(.1,r),k=r<CUT.near?Math.max(0,(r-1)*.15):v>.5?(r-1)/v:9;if(k<t){t=k;d=o;}});
  const w=d&&t<CUT.soon&&(a.y-d.y)*dir>CUT.side?'spin':'juke',ready=k=>k==='spin'?!(a.scd>0)&&a.sta>=12:!(a.jcd>0)&&a.sta>=8,z=w==='spin'?'juke':'spin';if(w==='spin'&&again(a,'spin')&&ready(z))return z;return!ready(w)&&ready(z)?z:w;}
function cutBy(a,dir){const k=cutMove(a,dir);if(!(L.grab&&L.grab.c===a)&&!a.stun&&!(a.dive>0)&&(a.spin>0||a.juke>0||a.hur>0||waits(a,k)>0)&&queue(a,'cut',dir))return;(k==='spin'?spin:juke)(a,dir);}
// Combos (Sam: easy to chain, so you get away, but each one a close call). Only for the man you control.
// A move that makes a tackler miss, by contact or by a hair, takes away the wait for every other move, gives back some stamina and lets him keep his speed. The same move again still has a short wait. A swipe made too early is remembered and goes off as soon as it can.
// mem: seconds a swipe is remembered, grace: extra if it is still waiting for the move before it, win: seconds to add the next one, same: wait for the same move again, brst: seconds of extra speed, near: how close a tackler must have been to count, gone: how far past him, live: seconds after a move in which a miss counts for it, jk: share of his speed a juke keeps in a combo, mv, mj: what is left of the tackler's chance on top of what a well timed spin or a juke already takes, free, fk: seconds after a miss in which the next man's chance is cut to this share, slow, st: how slow the game runs for a moment at a close call, and how many real seconds
// Doing nothing (Sam: they should get you a bit more often): idle: added chance to tackle, arm: what is left of his stiff arm, after: seconds since his last move, from: yards past the line where it starts
const COMBO={mem:.5,grace:.15,win:1.6,same:.3,brst:.35,near:1.75,gone:.6,live:.8,jk:.85,mv:.4,mj:.7,free:.8,fk:.25,slow:.3,st:.3,idle:.07,arm:.7,after:.9,from:2};
const you=a=>a===L.me&&a===L.car&&a.side==='O'&&!M.auto&&L.st==='run';
const waits=(a,k)=>(k==='spin'?a.scd:k==='juke'?a.jcd:k==='hurdle'?a.hcd:0)||0;
function did(a,k){a.rp=k==='stutter'?0:again(a,k);a.mk=k;a.mt=L.t;L.ag.forEach(d=>{d.nr=9;});}
const idle=a=>you(a)&&a.x>M.los+COMBO.from&&!(L.t-(a.mt==null?-9:a.mt)<COMBO.after);
function beat(c,d){if(!you(c)||!c.mk||d&&L.t-(d.bt==null?-9:d.bt)<1.2)return;if(d)d.bt=L.t;
  c.cb=c.cbt!=null&&L.t-c.cbt<COMBO.win?c.cb+1:1;c.cbt=L.t;L.cbm=Math.max(L.cbm||0,c.cb);
  ['spin','juke','hurdle'].forEach(k=>{const w=k===c.mk?COMBO.same+(c.rp||0)*AGAIN.wait:0,q=k==='spin'?'scd':k==='juke'?'jcd':'hcd';c[q]=Math.min(c[q]||0,w);});c.stcd=Math.min(c.stcd||0,L.t+(c.mk==='stutter'?COMBO.same:0));
  c.sta=Math.min(100,c.sta+(c.rp?0:c.cb>1?AGAIN.link:AGAIN.back));c.slow=0;if(!stale(c))c.brst=Math.max(c.brst||0,L.t+(c.spin>0||c.hur>0?.3:0)+COMBO.brst);L.cls=COMBO.st;if(c.cb>1)addTxt(c,'Combo x'+c.cb+'!','#ffd84a');}
// a tackler who was right on him when he made his move, and is now past him or left behind, has missed
function closeCalls(c,DF){if(!you(c)||!c.mk||L.t-c.mt>COMBO.live+(c.mk==='stutter'?.4:0))return;for(const d of DF){if(d.eng||L.grab&&L.grab.d===d)continue;const r=dist(d,c);if(!(r>=d.nr))d.nr=r;if(d.nr<COMBO.near&&r>d.nr+COMBO.gone){d.nr=9;if(!(L.t-(d.bt==null?-9:d.bt)<1.2)&&!(c.cb>0&&L.t-c.cbt<COMBO.win))addTxt(c,'Close!','#fff');beat(c,d);}}}
// Chaining (Sam): a juke and a spin each have their own wait, so one runs into the other. Asked for during the first, the second starts as it ends. Only the newest move counts against a tackler.
function queue(a,k,dir){if(a!==L.me||M.auto)return false;a.nx={k,dir,t:L.t+COMBO.mem};return true;}
function nextMove(a){if(a!==L.car||L.st!=='run'||a.dive>0||a.stun||L.grab&&L.grab.c===a){a.nx=null;return;}if(a.spin>0||a.juke>0||a.hur>0)return;const m=a.nx;if(L.t>m.t+COMBO.grace||m.k!=='cut'&&waits(a,m.k)>0||m.k==='cut'&&Math.min(waits(a,'spin'),waits(a,'juke'))>0){if(L.t>m.t)a.nx=null;return;}a.nx=null;if(m.k==='cut'){cutBy(a,m.dir);return;}if(m.k==='hurdle'){hurdle(a);return;}if(m.k==='dive'){doDive(a,1,0,'dive');return;}(m.k==='spin'?spin:juke)(a,m.dir);}
function spin(a,dir){if(L.grab&&L.grab.c===a){a.scd=1.1;wiggle('spin',dir);return true;}if(a.scd>0||a.juke>0||a.spin>0||a.hur>0||a.dive>0||a.stun)return !(a.dive>0)&&!a.stun&&queue(a,'spin',dir);const n=again(a,'spin'),cost=(a.user&&rel('cleats')?6:spinner(a)?SPINA.cost:SPIN.cost)+n*AGAIN.cost;if(a.sta<Math.min(cost,12+n*AGAIN.cost)){if(a===L.me&&!M.auto)addTxt(a,'Too tired to spin','#ffb09a');return false;}
  did(a,'spin');a.spin=SPIN.t;a.sd=dir;a.s0=L.t;a.sv=Math.max(2.2,Math.abs(a.vx)*(spinner(a)?SPINA.keep:SPIN.keep));a.sy=new Map(L.ag.filter(d=>d.side!==a.side).map(d=>[d,a.y-d.y]));a.scd=1.1;a.jm=0;a.nx=null;a.sta=Math.max(0,a.sta-cost);sfx('juke');return true;}
function juke(a,dir){if(L.grab&&L.grab.c===a){a.dx=0;a.dy=dir;a.jcd=.95;wiggle('juke',dir);return;}if(a.jcd>0||a.hur>0||a.spin>0||a.dive>0||a.stun){if(!(a.dive>0)&&!a.stun)queue(a,'juke',dir);return;}if(a.sta<8)return;did(a,'juke');a.juke=.2;a.s0=null;a.nx=null;a.jv=Math.max(1.5,a.vx*(you(a)&&a.cbt!=null&&L.t-a.cbt<COMBO.win?COMBO.jk:.5));{const e=dir<0?a.y:FW-a.y;if(a.side==='O'&&e<3.4){a.juke=Math.max(.2,(e+.4)/9.5);a.ob=1;}} // near the sideline it carries him out and stops the clock
  a.jm=L.t+.34;a.jcd=.95;a.sta=Math.max(0,a.sta-(a.user&&rel('cleats')?4:12)-a.rp*AGAIN.cost);a.dx=0;a.dy=dir;sfx('juke');}
// The slide (Sam): he gives himself up. The play is over as he goes down: no hit, no fumble, no injury, and in bounds the clock keeps running. The ball is spotted where he stops, up to a few yards on (see SLIDE).
// Just short of the goal line it leaves him down instead of scoring. Off on two point tries, where it could only throw the try away.
function slide(a){if(!L||L.st!=='run'||L.car!==a||a.side!=='O'||M.pat||a.hur>0||a.dive>0||a.spin>0||a.juke>0||a.stun)return false;const g=L.grab,s=slideTo(a);L.grab=null;if(g)stat(g.d,'tk',1);sfx('juke');finish({t:'tackle',x:Math.min(99.4,ballX(a)+s.d),slide:1,sT:s.T,sy:s.y});return true;}
// The stutter step (Sam): one control, and the situation picks. With a tackler about to hit him, or hanging on him, he slides. Otherwise he chops his feet for a moment, and men coming at him may freeze.
// t: seconds, sp: share of his speed meanwhile, burst: seconds of extra speed after it, cost: stamina, wait: seconds from one to the next. far, near: how far away a man has to be to buy it. fool, skl: his chance to, and how much a point of skill between them changes it, again: what is left of it each time a man has seen it. frz: seconds he stands still, flat: his chance to tackle meanwhile. soon, hit: about to be hit means this close within so many seconds. gl: yards from the goal line where a team that is ahead or level in the 4th quarter always slides
const STUT={t:.24,sp:.5,burst:.9,cost:8,wait:.9,far:8.5,near:1.6,fool:.5,skl:.007,again:.45,frz:.6,flat:.5,soon:.28,hit:1.15,gl:6};
const closeTo=a=>!!L.grab&&L.grab.c===a||L.ag.some(d=>d.side==='D'&&!d.stun&&!d.eng&&(dist(d,a)<1.5||(d.dive>0||d.gth>L.t)&&dist(d,a)<4||passBy(d,a,d.vx,d.vy,STUT.soon).d<STUT.hit));
function backMove(a){if(M.pat)return'stutter';return closeTo(a)||a.x>100-STUT.gl&&M.q>=4&&!M.ot&&M.sc[M.pos]>=M.sc[1-M.pos]?'slide':'stutter';}
function stutter(a){if(!L||L.st!=='run'||L.car!==a||a.stut>0||a.stcd>L.t||a.hur>0||a.dive>0||a.spin>0||a.juke>0||a.stun||L.grab&&L.grab.c===a||a.sta<STUT.cost)return false;
  did(a,'stutter');a.stut=STUT.t;a.stcd=L.t+STUT.wait;a.sta-=STUT.cost;sfx('juke');
  L.ag.forEach(d=>{if(d.side===a.side||d.stun||d.eng||d.dive>0||mine(d)||d.x<a.x-.5)return;const r=dist(d,a);if(r<STUT.near||r>STUT.far)return;const p=cl(STUT.fool+(eff(a,'skl')-eff(d,'skl'))*STUT.skl,.15,.8)*STUT.again**(d.seen||0);d.seen=(d.seen||0)+1;if(R()<p){d.frz=L.t+STUT.frz;d.gth=0;addTxt(d,'Froze!','#ffd84a');}});return true;}
// Dive or hurdle (Sam: situational). One control, and wouldDo() picks. He hurdles: he leaps, lands on his feet and keeps running. That works best over a tackler who dives at him or gathers himself to, from any side (lowMan, the gold ring).
// He dives only when it pays (Sam, v1.61: it dived when he wanted a hurdle): it would reach the goal line, or the first down marker with a tackler near.
// Nobody going low, or the dive would reach the goal line or the first down marker, and he dives. The guide shows which one it would be. Anyone who carries the ball but linemen and kickers, so a running quarterback can too.
// He can also ask for one of them (Sam): force = 'hurdle' or 'dive', from a swipe forward and up, or forward and down. A leap he asked for never turns into a dive, and a dive asked for in the air starts as he lands.
// A man with the Hurdler ability gets more time, clears more, keeps his speed, and also leaps over a man standing in front of him.
// In the air he can't steer. A juke or spin asked for there starts as he lands, and a leap asked for during one of them follows it. Hit in the air he stretches the ball out, like a dive.
// tell: how long a chaser gathers himself before he dives, so the runner can see it coming, t: seconds in the air, up: how long after the start he is high enough, v: slowest leap, see, ahead: how near a man going low, or for a Hurdler one standing in front, has to be, wait: seconds from one leap to the next, cost: stamina, land: seconds he is slowed on landing, tired: the same without the stamina for it. low, front: what is left of the chance to tackle for a man who dives, or stands in front; one on his feet behind him keeps all of it. fum: extra fumbles when hit in the air. cpu: chance per frame that a computer runner leaps when he could
const HURD={v:5.5,see:4,ahead:3.2,fum:.02,
  reg:{tell:.2,t:.4,up:.04,wait:1.6,cost:28,land:.24,tired:.6,low:.3,front:1,cpu:.012},
  pro:{tell:.28,t:.44,up:.01,wait:1.2,cost:16,land:.08,tired:.4,low:.08,front:.5,cpu:.035}};
const NOHUR=['OL','DL','K','P'];
const hurOf=a=>has(a.p,'Hurdler')?HURD.pro:HURD.reg,hurdles=a=>!!L&&L.car===a&&L.st==='run'&&a.side==='O'&&!NOHUR.includes(a.p.pos);
const goesLow=(d,a)=>!d.stun&&(d.dive>0||d.gth>L.t)&&dist(d,a)<HURD.see;
// the man he would leap over right now, or nothing
const lowMan=a=>hurdles(a)?L.ag.find(d=>d.side!==a.side&&!d.eng&&(goesLow(d,a)||has(a.p,'Hurdler')&&!d.stun&&d.x>a.x+.8&&dist(d,a)<HURD.ahead&&Math.abs(d.y-a.y)<1.8)):null;
// would a dive now get the ball to the goal line, or to a first down he doesn't have yet?
const reaches=(a,dx)=>{const x=a.x+dx*(Math.max(DIVE.v,Math.hypot(a.vx,a.vy)+DIVE.plus)*(DIVE.t+DIVE.skid)+BALL.dive);return dx>0&&(x>=100||!M.pat&&!L.ret&&ballX(a)<M.ltg&&x>=M.ltg);};
const pays=(a,dx)=>reaches(a,dx)&&(M.ltg>=100||!(ballX(a)<M.ltg)||L.ag.some(d=>d.side!==a.side&&!d.stun&&dist(d,a)<HURD.see));
const wouldDo=(a,dx)=>hurdles(a)&&!(L.grab&&L.grab.c===a)&&!pays(a,dx==null?1:dx)?'hurdle':'dive';
const hurK=(c,d)=>{const h=hurOf(c);return c.hur>h.t-h.up?1:d.dive>0?h.low:d.x>c.x+.2?h.front:1;};
function hurdle(a,dx,dy){if(a.hur>0||a.stun||a.dive>0||a.spin>0||a.juke>0||L.grab&&L.grab.c===a)return false;const h=hurOf(a),v=Math.hypot(a.vx,a.vy),k=Math.max(v,HURD.v);if(v>2&&a.vx>.5){dx=a.vx/v;dy=a.vy/v;}else if(dx==null){dx=1;dy=0;}
  did(a,'hurdle');a.vx=dx*k;a.vy=dy*k;a.hur=h.t;a.hcd=h.wait;const x=h.cost+a.rp*AGAIN.cost;a.htd=a.sta<x;a.jm=0;a.s0=null;a.nx=null;a.sta=Math.max(0,a.sta-x);a.slow=0;sfx('juke');return true;}
function doDive(a,jx,jy,force){if(L.grab&&L.grab.c===a){const d=L.grab.d;L.grab=null;d.cd=.6;const m=Math.hypot(jx,jy)>.2&&jx>.3?Math.hypot(jx,jy):0;a.dx=m?jx/m:1;a.dy=m?jy/m:0;a.dive=.13+R()*.07;a.gd=1;sfx('juke');return;}if(a.dive>0||a.stun)return;if(a.hur>0){if(force==='dive')queue(a,'dive',0);return;}const m=Math.hypot(jx,jy);const what=a.side==='O'?force||wouldDo(a,m>.2?jx/m:1):'dive';if(what==='dive'&&!force&&a.hcd>hurOf(a).wait-hurOf(a).t-.3)return;if(what==='hurdle'&&(!hurdles(a)||a.hcd>0)){if(!hurdles(a))addTxt(a,'He can\'t hurdle','#ffb09a');else if(queue(a,'hurdle',0)&&a.hcd>COMBO.mem&&a.hcd<hurOf(a).wait-hurOf(a).t-.3)addTxt(a,'Too soon to hurdle','#ffb09a');return;}if(what==='hurdle'){if(a.spin>0||a.juke>0)queue(a,'hurdle',0);else hurdle(a,m>.2?jx/m:1,m>.2?jy/m:0);return;}if(a.side==='O'){a.dx=m>.2?jx/m:1;a.dy=m>.2?jy/m:0;a.lv=Math.max(DIVE.v,Math.hypot(a.vx,a.vy)+DIVE.plus);a.dive=DIVE.t;}else{const c=L.car;a.big=a.dash&&c&&L.st==='run'?1:0;if(c&&dist(a,c)<4.5)lunge(a,c);else{a.dx=m>.2?jx/m:a.face;a.dy=m>.2?jy/m:0;a.lv=0;a.dive=.24;}}sfx('juke');}
function rushMove(d,kind){if(!d.eng||d.mc>L.t)return false;d.mc=L.t+.5;d.tr=(d.tr||0)+1;const b=d.eng;const k=kind==='swim'?eff(d,'skl')-eff(b,'skl'):eff(d,'pow')-eff(b,'pow');if(R()<cl(.36+dz().move+k*.011+Math.min(.24,(d.tr-1)*.12)+(has(d.p,'Wrecker')?.15:0)-(has(b.p,'Brick Wall')?.15:0),.08,.9)){shed(d);d.tr=0;d.brst=L.t+1.1;if(kind==='bull'){b.stun=.7;}addTxt(d,kind==='swim'?'Swim move!':'Bull rush!','#ffd84a');sfx('hit');return true;}addTxt(d,'Stuffed','#fff');return false;}

// LANE: a defender near the flight of the ball. r: how close, hi/lo: how high he reaches when he is watching or not, see/back: chance he gets a hand on it
// The ball in the air. sprint, drain: a receiver can sprint to run one down, and it costs him stamina he would like to have after the catch.
// under: how far in front of the ball a man defender who does see it steps, to beat the receiver to it
// match: how fast a man defender runs when his receiver takes off for the ball
// look: chance a man defender gets his head around to find the ball; the rest play the receiver and never see it. pick, cont: how much a defender who can't see it is worth
const TRACK={sprint:1.18,drain:42,look:.24,pick:.2,cont:.9,match:1.16,under:.6,cut:1.2};
// cut: how much harder than usual he plants and turns when the ball is up and it is his to get (Sam: break off the route for a ball thrown where it's open)
const accOf=(a,go)=>(17+eff(a,'spd')*.13+(a.side==='O'&&a.wp?5:0))*(go?TRACK.cut:1);
// Who goes for a ball thrown to this spot: the man who can get there, counting the way he is running now. If several can, the one it is thrown nearest to. short: how far he would miss it by
function goesFor(tx,ty,T){let b=null,bs=1e9,short=9;L.rec.forEach(a=>{if(a.stun||a.eng)return;const w=predict(a,T),sh=shortOf(a,tx,ty,T-Math.max(0,(a.go||0)-L.t)),s=Math.max(0,sh)+Math.hypot(w.x-tx,w.y-ty)*.12+(a.rt==='block'?1.5:0);if(s<bs){bs=s;b=a;short=sh;}});return{a:b,short};}
const trk=a=>a.sta>4?TRACK.sprint:CATCH.trk;
// A ball thrown past him (Sam: he should sprint for it, and jump up and get it if it is low enough as it goes over). If he cannot run under it where it comes down, he looks for the last spot on its way where he can get a hand to it.
// reach: higher than this he leaves the ground for it, jump: how high an average man catches with a jump, per: more for each point of hands and strength, lo, hi: limits, r: how far to the side he can be, from: how much of the flight must be over first, short: how far short of the landing spot he must be to try it
// cost: harder than a normal catch, up: and how much harder at full stretch, hands: made up by each point of hands over 70, go: when he takes off, t: how long he is up, slow: and how long he takes to get going after it. lunge: he dives for a ball this far out of reach, even if he will probably miss
const HIGH={reach:1.65,jump:2.85,per:.007,lo:2.6,hi:3.25,r:1.1,from:.5,short:.5,cost:.15,up:.25,hands:.008,go:.2,t:.44,slow:.3,lunge:2.6};
const jumpZ=a=>cl(HIGH.jump+((eff(a,'skl')+eff(a,'pow'))/2-70)*HIGH.per+(has(a.p,'Mismatch')?.15:0),HIGH.lo,HIGH.hi);
const airZ=(g,k)=>1.5-.5*k+4*g.pk*k*(1-k); // how high the ball is, k of the way there
// yards he is short of a spot if he sprints there for t seconds, from the way he is running now
function shortOf(a,x,y,t){const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy)||.01,v=(a.vx*dx+a.vy*dy)/d,ac=accOf(a,1),vm=topV(a)*trk(a);t=Math.max(0,t-Math.abs(a.vx*dy-a.vy*dx)/d/ac*.5);const t1=Math.max(0,(vm-v)/ac);return d-(t<t1?v*t+ac*t*t/2:v*t1+ac*t1*t1/2+vm*(t-t1));}
function highSpot(a,g,now){if(g.toss||g.give||g.tp||shortOf(a,g.tx,g.ty,g.T-now)<HIGH.short)return null;const top=jumpZ(a);
  for(let k=.97;k>=HIGH.from;k-=.03){const t=k*g.T-now;if(t<HIGH.go*.6)break;const z=airZ(g,k);if(z>top)continue;const x=g.x0+(g.tx-g.x0)*k,y=g.y0+(g.ty-g.y0)*k;if(y<.4||y>FW-.4||x>109.6)continue;if(shortOf(a,x,y,t)<HIGH.r*.6)return{k,x,y,z,t:k*g.T};}return null;}
const highCost=(r,z)=>HIGH.cost+HIGH.up*cl((z-HIGH.reach)/1.2,0,1)-(eff(r,'skl')-70)*HIGH.hands;
// where and when the ball can first be caught: the landing spot, or up in the air
const airEnd=g=>g.hp||{x:g.tx,y:g.ty,t:g.T};
const blind=d=>!!d.man&&!d.lk&&!mine(d)&&!has(d.p,'Ballhawk');
const LANE={r:.85,hi:2.7,lo:2.2,see:.5,back:.35,int:.42};
// Tips and bobbles (Sam: a tip is most often incomplete, sometimes the receiver brings it in, and a pick is the rarest but can happen).
// A bobble: the man who got his hands on the ball, receiver or defender, juggles it, and can still bring it in with nobody else around (Sam). Every time it comes down he holds it or not. If not, it may pop up again, to him or to someone close by,
// so the more players there are around it, the better the chance that one of them comes down with it (Sam).
// cont, drop: chance that a contested miss, or a plain drop, becomes a receiver's bobble. made, clean: chance that a contested, or an easy, catch does too, so bobbles don't simply add catches
// dmade: the same for a pick, dbat: a defender who sees the ball and bats it, dcont: one who breaks up a catch, dfree: one alone under a bad throw, dpick: you, when you go for a pick and miss, swat: a ball you swat stays up for anyone
// T: seconds between touches, hi: how high it pops, keep: how much of his speed he keeps, max: most touches. hold, dhold: chance to hold on at each touch for a receiver and a defender, hands: for each point of hands over 70, near: less with an opponent on him, wet: less in rain or snow
// again: chance a touch that fails keeps it alive, more: more for each other man close by, r: how close, oth: how likely it goes to each of them instead of back to him
// bat, air: chance a ball batted on its way, or knocked up at the catch, stays alive for anyone, hail: the same on a Hail Mary, fly: seconds it stays up, loose: what is left of the usual chance that a defender picks it
const BOB={cont:.16,drop:.2,made:.09,clean:.015,dmade:.12,dbat:.09,dcont:.03,dfree:.08,dpick:.12,swat:.2,T:.42,hi:.95,keep:.8,max:4,hold:.3,dhold:.34,hands:.008,near:.05,wet:.06,again:.2,more:.16,r:2.6,oth:.8,bat:.25,air:.08,hail:.4,fly:.78,loose:.55};
function tipUp(x,y,ch){const g=L.air;if(g.tp||R()>=ch)return false;let tx=x+gs()*1.1,ty=y+gs()*1.1;const a=L.tgt;
  if(a&&!a.stun){const wx=a.x+a.vx*BOB.fly*.7,wy=a.y+a.vy*BOB.fly*.7;if(Math.hypot(wx-x,wy-y)<7){const k=.4+R()*.7;tx+=(wx-x)*k;ty+=(wy-y)*k;}} // it usually keeps going toward the man it was meant for
  if(ty<.5||ty>FW-.5||tx>109.5)return false;
  L.air={at:g.at,x0:x,y0:y,tx,ty,T:BOB.fly,t:0,d:g.d,pk:.9,lob:true,tip:g.tip,sw:g.sw,tp:1};L.tgt=nearest({x:tx,y:ty},L.rec.filter(r=>!r.stun))||L.tgt;addTxt({x:tx,y:ty},'Tipped!','#ffd84a');sfx('brk');return true;}
const freeMan=a=>!a.stun&&!a.eng&&!(a.dive>0);
// a: whose hands it pops up from next. He may be someone else than the man who touched it last
function bobble(a){const g=L.air,n=(g.n||0)+1,T=BOB.T*(.85+R()*.3),last=g.jg;if(n===1)[L.me,L.m2].forEach(u=>{if(u&&u.side==='D')u.ply=null;}); // you get a new chance to go for it
  L.air={at:g.at,x0:L.ball.x,y0:L.ball.y,tx:Math.min(109,a.x+a.vx*T*BOB.keep+gs()*.25),ty:cl(a.y+a.vy*T*BOB.keep+gs()*.25,.6,FW-.6),T,t:0,d:g.d,pk:BOB.hi*(.75+R()*.5),lob:true,tip:g.tip,sw:g.sw,tp:1,jg:a,n};
  if(a.side==='O')L.tgt=a;a.leap=0;a.spr=0;addTxt({x:a.x,y:a.y-1.7,side:a.side},n===1?'Bobbled!':a===last?'Still alive!':'Popped loose!','#ffd84a');sfx('brk');return true;}
function stepBob(DF){const g=L.air,a=g.jg,k=Math.min(1,g.t/g.T),off=a.side==='O';L.ball.x=g.x0+(g.tx-g.x0)*k;L.ball.y=g.y0+(g.ty-g.y0)*k;L.ball.z=1.6+4*g.pk*k*(1-k);if(k<1)return;
  const u=L.m2||L.me;if(a!==u&&ballSkill(off?a:null))return;
  const at=o=>Math.hypot(o.x-g.tx,o.y-g.ty),D_=DF.filter(freeMan),d=nearest({x:g.tx,y:g.ty},D_),on=!!d&&at(d)<1.6,wet=M.wx.t==='rain'||M.wx.t==='snow'?BOB.wet:0,sk=(eff(a,'skl')-70)*BOB.hands-wet;
  const ok=!a.stun&&at(a)<1.7&&a.y>0&&a.y<FW&&a.x<110&&a.x>-10; // he has to be there, and in bounds
  if(ok&&off&&R()<cl(BOB.hold+ez().hands+sk+(has(a.p,'Sticky Hands')?.1:0)-(on?BOB.near:0),.08,.9)){took(a,d,on,'bobble',0,0);a.slow=.35;addTxt(a,'Bobbled it, got it!','#ffd84a');return;}
  if(ok&&!off&&R()<cl((BOB.dhold+sk+(has(a.p,'Ballhawk')?.15:0))*(mine(a)?1:ez().int)-(L.rec.some(r=>!r.stun&&at(r)<1.6)?BOB.near:0),.05,.85)){addTxt(a,'Bobbled it, picked it!','#ffd84a');finish({t:'int',x:a.x,by:a});return;}
  const near=L.rec.concat(D_).filter(o=>o!==a&&!o.stun&&!(o.dive>0)&&at(o)<BOB.r&&o.y>0&&o.y<FW&&o.x<110);
  if(ok&&g.n<BOB.max&&R()<BOB.again+near.length*BOB.more){bobble(near.length&&R()<1-1/(1+near.length*BOB.oth)?pick(near):a);return;}
  if(on)stat(d,'pd',1);finish({t:'inc',x:g.tx,drop:off&&!on,broke:on});}
// The catch is made: he has the ball and the run begins.
function took(r,d,cont,how,lay,toss){L.st='run';L.car=r;L.hand=2;L.cont=cont;L.caught=r;L.how=how;L.cx=r.x;if(toss)r.vx=Math.max(r.vx,TOSS.go);stat(L.qb,'cmp',1);stat(r,'rec',1);r.wp=null;r.imm=0;if(d&&cont){if(lay)d.cd=.12;else{grab(r,d);if(r.user&&!M.auto)G.gb=(G.gb||0)+1;}}if(L.me===L.qb)L.me=r;sfx('catch');}
// Everything that decides a catch, in one place, so the aiming display and the real throw agree.
// dd, dr: how far the defender and the receiver are from the ball. fr: how much closer to the passer the defender stands than the receiver. pk: chance a miss is picked off
// open: with nobody near him, a ball he has to jump or reach for costs him only this much of the usual (Sam: led in front of him, it should not bounce off the back of his head)
function catchOdds(r,d,dd,dr,fr,crowd,g,lay,hz){const ez_=d&&dd<1.7?1:CATCH.open;let p=(hz?-Math.max(0,highCost(r,hz))*ez_:0)+CATCH.base+ez().hands+eff(r,'skl')*CATCH.hands-Math.max(0,g.d-12)*CATCH.deep-(lay?CATCH.dive-(eff(r,'skl')-70)*.006:Math.max(0,dr-.5)*CATCH.reach*ez_)-(M.wx.t==='rain'?.05:M.wx.t==='snow'?.07:0)-(g.tp?.2:0);
  const cont=!!d&&dd<1.7;if(L.bump&&L.bump.r===r)p-=.16*L.bump.pw;if(!cont)return{p,pk:0,cont,lev:0};
  const st=has(r.p,'Sticky Hands')||has(r.p,'Mismatch'),lev=cl((dr-dd)*CON.near+cl(fr,-1.2,1.2)*(g.lob?CON.lob:CON.front),-.5,.6); // above zero when the defender has the better spot: closer to the ball, or between it and the receiver
  p-=((CON.base-dd*.1)*(1+lev*CON.lev)+crowd*CON.crowd*(L.play.hail?.3:1))*(L.play.hail?.55:1)*ez().cont*(1+onTo()*TEND.cont)*(1+(eff(d,'skl')-eff(r,'skl'))*.02)*(st?.55:1)*(blind(d)?TRACK.cont:1)-(eff(r,'pow')-eff(d,'pow'))*CATCH.str;
  return{p,pk:Math.max(.02,(CON.pick+(has(d.p,'Ballhawk')?.15:0)+(g.lob?.05:0))*(1+lev*CON.plev)+crowd*.05)*ez().int*(blind(d)?TRACK.pick:1)*(dd<1||dr>1?1+onTo()*TEND.pick:1),cont,lev};}
const inLane=(d,see,e)=>(1+onTo()*TEND.bat)*(see?LANE.see:LANE.back)*(1-e/LANE.r*.4)*(.7+eff(d,'skl')*.004)*(ez().cont*.4+.6);
const watching=d=>!blind(d);
const laneInt=d=>(LANE.int+(has(d.p,'Ballhawk')?.25:0))*ez().int/(1+onTo()*TEND.bat); // on a play they know, the extra hands in the way knock it down, they don't pick it
// What a throw to this spot is up against: runs everyone forward the way they really play the ball, and allows for how far this passer strays. Used by the aiming display.
function readThrow(tx,ty,lob){const q=L.qb,d=Math.hypot(tx-q.x,ty-q.y)||1,T=Math.max(.25,d/ballSpeed(q,lob,d)),pk=lob?2+d*.2:.8+d*.055;const who=goesFor(tx,ty,T),r=who.a,rm=who.short;
  const o={r:rm<4?r:null,rm,d,T,out:tx>110||ty<0||ty>FW,p:0,i:0,cont:0,by:null};if(!o.r||o.out)return o;
  const hp=highSpot(r,{x0:q.x,y0:q.y,tx,ty,T,pk,toss:isToss(r,tx,d)},0),far=hp?CATCH.rad:CATCH.lay+.2; // he may go up and get it on the way
  const dt=1/15,N=Math.ceil(T/dt),E_=hp?Math.min(N,Math.round(hp.t/dt)):N,run=(a,gx,gy,sp,t0)=>{let x=a.x,y=a.y,vx=a.vx,vy=a.vy,X=gx;const P=[[x,y]],ac=(a===r?accOf(a,1):17+eff(a,'spd')*.13)*dt;for(let i=0;i<N;i++){const h=Math.min(dt,T-i*dt),ux=vx,uy=vy;if(gx.length){const w=gx[Math.max(0,i-3)];X=w[0];gy=w[1];}if(i*dt>=t0){const dx=X-x,dy=gy-y,e=Math.hypot(dx,dy)||1,v=sp*Math.min(1,e/.7),ex=dx/e*v-vx,ey=dy/e*v-vy,m=Math.hypot(ex,ey),k=m>ac?ac/m:1;vx+=ex*k;vy+=ey*k;}x+=(vx+ux)/2*h;y+=(vy+uy)/2*h;P.push([x,y]);}return P;};
  const RP=run(r,hp?hp.x:tx,hp?hp.y:ty,topV(r)*trk(r),0),rp=RP[E_],D_=L.ag.filter(a=>a.side==='D'&&!a.stun&&!a.eng).map(a=>{const e=Math.hypot(a.x-tx,a.y-ty),v=topV(a),go=a.man===r||e<(T+.6)*v;return{a,P:blind(a)&&a.man===r?run(a,RP,0,v*1.1,0):go&&!blind(a)?run(a,tx,ty,v*1.07,a.rd*.35):run(a,a.gx==null?a.x:a.gx,a.gy==null?a.y:a.gy,v*.9,0),see:watching(a)};}),sg=missBy(q,d)*.9;
  let safe=1,ln=0;const g={d,lob},pull=isToss(o.r,tx,d)?Math.min(TOSS.pull,TOSS.rate*T):0;D_.forEach(z=>{let b=0;for(let i=1;i<=N;i++){const k=Math.min(1,i*dt/T);if(k<.25||k>(hp?hp.k:.96))continue;const h=1.5+4*pk*k*(1-k);if(h>(z.see?LANE.hi:LANE.lo))continue;const e=Math.hypot(z.P[i][0]-q.x-(tx-q.x)*k,z.P[i][1]-q.y-(ty-q.y)*k);if(e<LANE.r+.25)b=Math.max(b,inLane(z.a,z.see,Math.min(e,LANE.r))*(e<LANE.r?1:.5));}if(b){o.i+=safe*b*(z.see?laneInt(z.a):0);safe*=1-b;if(b>ln){ln=b;o.by=z.a;}}});
  const S=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];let p=0,pi=0,c=0,fr_=0;S.forEach(([sx_,sy_])=>{const X=(hp?hp.x:tx)+sx_*sg,Y=(hp?hp.y:ty)+sy_*sg,dr=Math.max(0,Math.hypot(rp[0]-X,rp[1]-Y)-.1-pull);let b=null,dd=9,cr=0;D_.forEach(z=>{const e=Math.max(.15,Math.hypot(z.P[E_][0]-X,z.P[E_][1]-Y)-.2);if(e<2)cr++;if(e<dd){dd=e;b=z;}});if(b&&dd<2)cr--;
    if(dr>(hp?HIGH.r:CATCH.rad)){fr_++;if(dr<far)p+=.35;if(dd<1.5)pi+=.5*ez().int*(1+onTo()*TEND.pick);return;}const fr=b?((b.P[E_][0]-rp[0])*(q.x-tx)+(b.P[E_][1]-rp[1])*(q.y-ty))/d:0,u=catchOdds(r,b&&b.a,dd,dr,fr,Math.max(0,cr),g,!hp&&!pull&&dr>1,hp&&hp.z);const w=cl(u.p,0,.985);p+=w;pi+=(1-w)*u.pk;if(u.cont){c++;if(!ln)o.by=b.a;}});
  o.p=safe*p/5;o.i+=safe*pi/5;o.cont=c/5;o.lane=ln;o.far=fr_>2;o.c=catchPct(o.p,T);return o;}
// How often a throw like this is really caught. The forecast above is too sure of itself, because players keep reacting while the ball is up, so good throws come down a bit and bad ones go up.
// PCT: start, how much the forecast counts, what each extra second in the air costs, for Rookie, Veteran, All-star. Fitted to 45,000 test throws; 'node harness/plays.js 300 - read' checks it
const PCT=[{a:.39,b:.48,t:.06},{a:.24,b:.54,t:.155},{a:.2,b:.58,t:.16}];
function catchPct(p,T){const k=mix(PCT,cl(lvl('o'),0,2),'pct');return cl(k.a+k.b*p-k.t*(T-1),.05,.95);}
// The same in words, with the chance of a catch to the nearest 5%. The words come from that chance, so they mean the same on every difficulty. k: open, tight, jump, risk, none
function verdict(o,lob){if(o.out)return{k:'none',t:'Out of bounds',c:'#ffffff'};if(!o.r)return{k:'none',t:'Nobody there',c:'#ffffff'};
  const n=Math.round(o.c*20)*5,s=' '+n+'%';
  if(o.i>READ.risk)return{k:'risk',n,t:'Pick risk, catch'+s,c:'#ff5a4a'};if(n>=READ.open)return{k:'open',n,t:'Open'+s,c:'#8fe388'};if(n>=READ.tight)return{k:'tight',n,t:'Tight window'+s,c:'#ffd84a'};return{k:'jump',n,t:(o.far?'Long reach':lob?'Jump ball':'Covered')+s,c:'#ff9a4a'};}
// Getting open. win: chance an even matchup is beaten at a break in the route. hold, more: how long he is frozen. trail, sp: how long, and how much, he runs behind after that. zone: how late a zone defender reacts
const SEP={win:.36,hold:.26,more:.3,trail:1,sp:.98,zone:.17};
const READ={risk:.13,open:65,tight:50};
function stepAir(dt,DF){const g=L.air;g.t+=dt;if(g.jg){stepBob(DF);return;}if(g.toss)tossPull(g,dt);const k=Math.min(1,g.t/g.T);L.ball.x=g.x0+(g.tx-g.x0)*k;L.ball.y=g.y0+(g.ty-g.y0)*k;const z0=g.toss?.9:1.5;L.ball.z=z0+(1-z0)*k+4*g.pk*k*(1-k);
  if(k>.03&&k<.97&&!g.give)for(const d of DF){if(g.tip[d.p.id]||d.stun)continue;const e=Math.hypot(d.x-L.ball.x,d.y-L.ball.y),see=watching(d);
    if(e>(d.eng?.6:LANE.r)||L.ball.z>(k<.25?2.3:see?LANE.hi:LANE.lo))continue;g.tip[d.p.id]=1;if(d.eng&&R()>.35)continue;
    const c=k<.25?(.1+(has(d.p,'Swatter')?.2:0))*(ez().cont*.4+.6):inLane(d,see,e);if(R()>=c)continue;
    const it=k>.25&&see&&R()<laneInt(d);if(k>.25&&see&&!d.eng&&!d.stun&&!(d.dive>0)&&R()<(it?BOB.dmade:BOB.dbat)){if(!it)stat(d,'pd',1);bobble(d);return;}
    if(it){finish({t:'int',x:d.x,by:d});return;}addTxt(d,see?'Batted!':'Hit his back!');stat(d,'pd',1);if(!tipUp(L.ball.x,L.ball.y,k>.25?BOB.bat:.12))finish({t:'inc',x:g.tx,broke:k>.25});return;}
  const hi=k<1&&g.up&&g.hp&&g.t>=g.hp.t?g.hp:null;if(hi)g.hp=null;
  if(k<1&&!(hi&&!L.tgt.stun&&Math.hypot(L.tgt.x-L.ball.x,L.tgt.y-L.ball.y)<HIGH.r))return;if(hi){g.tx=L.ball.x;g.ty=L.ball.y;} // he gets a hand to it on the way
  const out=g.tx>110||g.ty<0||g.ty>FW||g.tx<-10;const rs=L.rec.filter(r=>!r.stun&&Math.hypot(r.x-g.tx,r.y-g.ty)<(r.lay?CATCH.lay:CATCH.rad)),gv=g.give&&Math.hypot(L.tgt.x-g.tx,L.tgt.y-g.ty)<PICK.reach2;const r=gv?L.tgt:nearest({x:g.tx,y:g.ty},rs);const ds=DF.filter(d=>!d.stun&&!d.eng);const d=nearest({x:g.tx,y:g.ty},ds);const dd=d?Math.hypot(d.x-g.tx,d.y-g.ty):9;
  if(out){finish({t:'inc',x:g.tx});return;}
  if(ballSkill(r))return;
  if(r){const dr=Math.hypot(r.x-g.tx,r.y-g.ty),lay=r.lay,v=Math.hypot(r.vx,r.vy)/topV(r),up=r.vx>-1.5;
    const crowd=ds.filter(o=>o!==d&&Math.hypot(o.x-g.tx,o.y-g.ty)<2).length,fr=d?((d.x-r.x)*(g.x0-g.tx)+(d.y-r.y)*(g.y0-g.ty))/(g.d||1):0,{p,pk,cont,lev}=catchOdds(r,d,dd,dr,fr,crowd,g,lay,hi&&hi.z);
    const made=R()<(gv?PICK.sure:Math.min(.985,p)),picked=!made&&cont&&R()<pk*(g.tp?BOB.loose:1);if(!picked&&!lay&&!gv&&!g.toss&&R()<(made?cont?BOB.made:BOB.clean:cont?BOB.cont:BOB.drop)){bobble(r);return;}
    if(made){const how=lay?'dive':hi&&hi.z>HIGH.reach?'high':v>.72&&up?'stride':'stop';took(r,d,cont,how,lay,g.toss&&r===L.tgt);
      if(lay){r.lay=0;r.dive=0;r.stun=.75;r.vx*=.3;r.vy*=.3;}else r.slow=how==='stride'||g.toss&&r===L.tgt?0:how==='high'?HIGH.slow:.5; // led perfectly he never breaks stride, a dive puts him on the ground until he gets up
      addTxt(r,lay?'Diving catch!':how==='high'?'Went up and got it!':g.tp?'Off the tip!':cont?(g.lob&&g.d>18?'High-pointed it!':lev<-.12?'Threaded it!':'Contested catch!'):how==='stride'&&g.d>22?'Over the shoulder!':how==='stride'?'In stride!':'Caught',lay||cont||how==='high'?'#ffd84a':how==='stride'?'#8fe388':'#fff');return;}
    if(picked||cont&&R()<BOB.dcont&&freeMan(d)){if((!picked||R()<BOB.dmade)&&freeMan(d)){bobble(d);return;}finish({t:'int',x:d.x,by:d});return;}
    if(cont)stat(d,'pd',1);if(cont&&tipUp(g.tx,g.ty,L.play.hail?BOB.hail:BOB.air))return;finish({t:'inc',x:g.tx,drop:!cont,broke:cont});return;}
  if(dd<1.5&&!(d.dive>0)&&R()<BOB.dfree){bobble(d);return;}
  if(dd<1.5&&R()<(.5+(has(d.p,'Ballhawk')?.2:0))*ez().int*(1+onTo()*TEND.pick)*(g.tp?BOB.loose:1)){finish({t:'int',x:d.x,by:d});return;}
  finish({t:'inc',x:g.tx});}
// Pick or swat: press as the ring closes on the ball. A pick is the gamble, a swat is the safe play. Miss a pick and he runs free.
function playBall(u,kind){const g=L.air;if(!g||u.ply||u.stun||u.eng)return;const s=airEnd(g),left=s.t-g.t,dx=s.x-u.x,dy=s.y-u.y,d=Math.hypot(dx,dy);if(left>=.5){if(g.t>.3&&!(u.wt>L.t)){u.wt=L.t+.4;addTxt(u,'Wait for it','#fff');}return;}u.ply={kind,left,ok:true};if(d>.3){u.dx=dx/d;u.dy=dy/d;u.dive=Math.min(.24,Math.max(.08,d/10.5));}addTxt(u,kind==='pick'?'Going for it!':'Swat!','#fff');sfx('juke');}
function ballSkill(r){const u=L.m2||L.me;if(!u||!mine(u)||!u.ply)return false;const g=L.air,d=Math.hypot(u.x-g.tx,u.y-g.ty),y=u.ply;if(!y.ok||d>2.1){if(r){u.stun=Math.max(u.stun,.7);u.burn=1;}return false;}
  const sk=(eff(u,'skl')-(r?eff(r,'skl'):60))*.006,tm=y.left<.28?.08:0,near=cl((1.2-d)*.14,-.12,.14),bh=has(u.p,'Ballhawk')?.15:0;
  if(y.kind==='pick'){if(R()<cl((r?.17:.55)+dz().pick+sk+tm+near+bh,.08,.92)){finish({t:'int',x:u.x,by:u});return true;}if(!g.jg&&R()<BOB.dpick){u.dive=0;bobble(u);return true;}if(r){u.stun=.7;u.burn=1;}return false;}
  if(R()<cl(.56+dz().swat+sk+tm+near,.2,.95)){addTxt(u,'Swatted!','#ffd84a');stat(u,'pd',1);if(!g.jg&&tipUp(g.tx,g.ty,BOB.swat)){u.ply=null;return true;}finish({t:'inc',x:g.tx,broke:!!r});return true;}return false;}
function burst(x,y,n,c){for(let i=0;i<n;i++)L.parts.push({x,y,vx:gs()*3,vy:gs()*3,t:.5,c});}

// ---- result of a play ----
// A sack is only the quarterback tackled behind the line while he is back to pass (Sam). Not one: running out of bounds, a run, a hit while he is handing it over (the option ride, a back on his way to take it), or once he has crossed the line and come back.
const isSack=c=>c===L.qb&&c.x<M.los&&L.st==='qb'&&!L.play.run&&L.rp!==1&&!L.tk;
function finish(r){if(L.st==='dead')return;const c=L.car;if(L.st==='back'&&r.t!=='lost')r={t:'lost',x:cl(c.x-BALL.hold,.6,99),by:c,back:Math.round(L.bk.x-c.x+BALL.hold)};L.st='dead';L.res=r;L.dt=0;if(L.ret){puntOver(r);return;}if(['tackle','oob','sack'].includes(r.t))r.x=wholeYd(r.x);const g=Math.round(r.x-M.los);const o=M.pos,nm=a=>a?lastN(a.p):'';let b='',s='';
  const yd=n=>(n>0?'+':'')+n+' yards';
  if(r.t==='td'||r.t==='tackle'||r.t==='oob'||r.t==='sack'||r.t==='fum'){
    const G_=r.t==='td'?100-M.los:g;
    if(L.caught){stat(L.qb,'py',G_);stat(c,'recy',G_);if(r.t==='td'){stat(L.qb,'ptd',1);stat(c,'rctd',1);}M.stats[o*2]+=G_;}
    else if(r.t!=='sack'&&c){stat(c,'car',1);stat(c,'ry',G_);if(r.t==='td')stat(c,'rtd',1);M.stats[o*2+1]+=G_;}
    if(r.t==='sack')M.stats[o*2]+=g;}
  let clockStops=true;
  if(r.t==='td'){b='Touchdown!';s=nm(c)+', '+(100-Math.round(M.los))+' yards';sfx('td');}
  else if(r.t==='int'){b='Intercepted';s=nm(r.by);stat(L.qb,'int',1);stat(r.by,'di',1);sfx('bad');}
  else if(r.t==='fum'){b='Fumble!';s=nm(r.by)+' forces it and the defense recovers';if(r.x<=0&&ballX(c)<=0&&!M.pat){r.dtd=1;b='Fumble, touchdown!';s=nm(r.by)+' forces it and the defense falls on it in the end zone';}stat(r.by,'ff',1);sfx('bad');}
  else if(r.t==='inc'){b=r.drop?'Dropped':r.broke?'Broken up':'Incomplete';sfx('whistle');}
  else if(r.t==='sack'){b='Sack';s=(r.by?nm(r.by)+', ':'')+yd(g);clockStops=false;sfx('whistle');}
  else{b=yd(g);s=nm(c)+(r.t==='oob'?', out of bounds':r.slide?r.x>=94?' stops short of the goal line':' slides down':g<0&&r.by?', tackled for a loss':'');clockStops=r.t==='oob';sfx('whistle');}
  if(['td','int','sack'].includes(r.t)||(r.t!=='inc'&&g>=15)){const h=r.t==='td'||g>=15?c:r.by;if(h&&!h.p.fill)M.hot[h.p.id]=6;const os=r.t==='td'||g>=15?o:1-o;M.mom=cl(M.mom+(os?-1:1),-4,4);}
  const po=pm(o),pd=pm(1-o),z=R();
  if(L.fp&&!(L.bump&&L.bump.flag&&L.fp.side==='D'))L.flag=L.fp; // seen before the snap: offside or an illegal shift
  else if(L.bump&&L.bump.flag)L.flag={side:'D',n:'Pass interference',x:cl(L.bump.x,M.los+1,99),spot:1};
  else if((G.opt.flags||foe('refs')||rel('ref'))&&r.t!=='int'&&r.t!=='fum'){if(r.t==='inc'&&r.broke&&R()<.1*pd)L.flag={side:'D',n:'Pass interference',x:cl(r.x,M.los+1,99),spot:1};
    else if(z<.03*po)L.flag={side:'O',n:'Holding',y:10};else if(z<.03*po+.012*pd)L.flag={side:'D',n:'Defensive holding',y:5,auto:1};else if(z>1-.012*pd&&(r.t==='tackle'&&!r.slide||r.t==='sack'))L.flag={side:'D',n:'Facemask',y:15,post:1};}
  // close calls the user may challenge: only ones that went against the user
  if(G.opt.flags&&!L.flag&&!M.pat){let k='';if(o===0&&r.t==='inc'&&r.broke&&R()<.4)k='catch';else if(o===0&&r.t==='fum')k='fumble';else if(o===1&&L.caught&&L.cont&&r.t!=='fum'&&R()<.45)k='drop';if(k){const good=R()<.45;L.rev={k,gap:(good?1:-1)*(1+R()*7),good};}}
  if(L.flag)s=(s?s+'. ':'')+'Flag: '+L.flag.n+' on the '+(L.flag.side==='O'?'offense':'defense');
  // injuries
  if(c&&!r.slide&&['tackle','sack','fum'].includes(r.t)&&!c.p.fill&&G.opt.inj&&R()<.009*hurtRisk(c.p)*(o===0?1-.15*G.fac.med:1)){hurtP(c.p);s+='. '+nm(c)+' is hurt: '+c.p.it.toLowerCase()+', out '+c.p.inj+' wk';}
  if(r.by&&!r.by.p.fill&&G.opt.inj&&R()<.003*hurtRisk(r.by.p)*(r.by.user?1-.15*G.fac.med:1)){hurtP(r.by.p);s+='. '+nm(r.by)+' is shaken up: '+r.by.p.it.toLowerCase();}
  if(!L.flag&&!M.pat&&(r.t==='tackle'||r.t==='oob')&&r.x>=M.ltg)s=s.replace(nm(c),nm(c)+', first down');
  M.stop=clockStops;M.ban=[b,s];M.log.unshift((o?TEAMS[M.opp].a:TEAMS[G.me].a)+': '+L.play.n+', '+b+(s?' ('+s+')':''));}
// moves the game on after a dead play. returns nothing; sets M.phase
const pm=i=>(1+(M.bn[i].pen||0))*(i===0&&foe('refs')?3:1)*(i===1&&rel('ref')?4:1);
// odds: how often a play with motion uses it. set: how long the offense must stand still after a shift. fs, jump: chance per snap that a lineman flinches or a defender jumps.
// late: chance one defender is slow to react to an audible, learn: how much each audible in the same down or game sharpens the defense, cpu: how often the computer's quarterback audibles
const PRE={odds:.65,set:.45,fs:.018,jump:.032,late:.4,again:.55,learn:.22,cpu:.1};
// who twitches on this snap, if anyone. n: audibles already called on this down, each makes the line likelier to flinch
function presnap(n){if(!G.opt.flags&&!foe('refs')&&!rel('ref'))return null;const o=M.pos,l=R(),fs=PRE.fs*pm(o)+loudFor(o)*.03+(n||0)*.02,of=PRE.jump*pm(1-o)+loudFor(1-o)*.012;
  if(l<fs)return{side:'O',n:'False start',y:5};if(l<fs+of)return{side:'D',n:'Offside',y:5};return null;}
function markOff(f){const x=M.los;if(f.side==='O')M.los=Math.max(1,Math.round(x-Math.min(f.y,x/2)));else M.los=Math.min(99,Math.round(x+Math.min(f.y,(100-x)/2)));if(M.pat)return;if(f.auto||M.los>=M.ltg-.05)firstTen();}
function applyFlag(){const r=L.res,f=L.flag;if(!f.post&&L.keep){M.stats=L.keep.s;L.keep.p.forEach(([p,s,g])=>{p.st=JSON.parse(s);if(g)p.gm=JSON.parse(g);else delete p.gm;});}L=null;M.run=0;resetPC();if(f.spot){M.los=Math.round(f.x);if(!M.pat)firstTen();}else if(f.post){M.los=Math.round(r.x+Math.min(15,(100-r.x)/2));if(!M.pat)firstTen();}else markOff(f);M.ban=[f.n,'on the '+(f.side==='O'?'offense':'defense')];checkQ();}
function cpuFlag(f){const r=L.res;if((r.t==='int'||r.t==='fum')&&!f.spot)return f.side==='D';const g=r.t==='inc'?0:r.x-M.los,first=r.x>=M.ltg&&r.t!=='inc';if(f.side==='D')return r.t!=='td'&&(f.spot&&(['inc','int','fum'].includes(r.t)||r.x<f.x)||f.post||!first&&g<f.y+3||f.auto&&!first);if(r.x<=0&&['tackle','oob','sack'].includes(r.t))return false; /* a safety beats ten yards */return r.t==='td'||first||g>2||(M.down<3&&r.t!=='sack');}
function overturn(){const r=L.res,k=L.rev.k;if(k==='catch'){L.caught=L.tgt;stat(L.qb,'cmp',1);const x=cl(L.air.tx,-9,110);if(L.tgt){stat(L.tgt,'rec',1);stat(L.tgt,'recy',Math.round(x-M.los));stat(L.qb,'py',Math.round(x-M.los));M.stats[M.pos*2]+=Math.round(x-M.los);if(x>=100){stat(L.qb,'ptd',1);stat(L.tgt,'rctd',1);}}L.res=x>=100?{t:'td',x:100}:{t:'tackle',x:wholeYd(x)};}else if(k==='fumble')L.res={t:'tackle',x:wholeYd(L.car?Math.min(99.4,spotOf(L.car)):r.x)};else{const y=Math.round(r.x-M.los),c=L.caught;stat(L.qb,'cmp',-1);stat(c,'rec',-1);stat(c,'recy',-y);stat(L.qb,'py',-y);M.stats[M.pos*2]-=y;if(r.t==='td'){stat(L.qb,'ptd',-1);stat(c,'rctd',-1);}L.res={t:'inc',x:r.x};}M.stop=L.res.t!=='tackle';L.rev=null;}
function advance(){if(L.ret){puntNext();return;}if(L.flag){const f=L.flag;if(f.dec==null){if((f.side==='O'?1-M.pos:M.pos)===0&&!M.auto||call2()){M.phase='flag';return;}f.dec=cpuFlag(f);}if(f.dec){applyFlag();return;}}
  const r=L.res,o=M.pos;if(o===0&&!L.play.fake)sawPlay(L.play);L=null;const pt=M.pat;M.run=M.stop?0:1;
  if(pt){M.pat=0;if(r.t==='td')M.sc[o]+=2;M.ban=null;kickoff(o);return;}
  if(r.t==='td'){score(o,o===0&&rel('coupon')?8:6);if(otWon(o)){M.run=0;M.phase='final';return;}M.pat=1;M.phase='pat';M.run=0;return;}
  if(r.t==='int'||r.t==='fum'){const x0=100-r.x,bk=r.t==='int'?ri(0,14):0;let x=x0+bk;
    if(r.dtd||r.t==='int'&&x>=100){defTD(1-o);if(r.t==='int'){const n=Math.round(100-x0);M.ban=['Pick six!',nmOf(r.by)+(n>0?' takes it back '+n+' yards':' picks it off in the end zone'),1];}return;}
    if(x<=0)x=20;turn(cl(x,1,99));return;}
  const nx=r.t==='inc'?M.los:cl(r.x,-9,99.4);
  if(nx<=0){score(1-o,2);M.ban=['Safety',''];turnTo(1-o,ri(30,42));return;}
  M.los=nx;if(M.los>=M.ltg-.05)firstTen();else if(++M.down>(M.pos===0&&rel('fifth')?5:4)){turn(100-M.los);return;}
  checkQ();}
// The defense scores on a turnover: six, then its own try.
const nmOf=a=>a?lastN(a.p):'';
function defTD(s){M.run=0;resetPC();M.pos=s;score(s,s===0&&rel('coupon')?8:6);if(otWon(s)){M.phase='final';return;}M.pat=1;M.phase='pat';}
function turn(x){M.run=0;turnTo(1-M.pos,x);}
function turnTo(s,x){M.run=0;resetPC();if(M.ot)M.otp=(M.otp||0)+1;M.pos=s;M.los=cl(x,1,99);firstTen();checkQ();}
function score(s,n){M.sc[s]+=n;}
// Two players, one phone: both only play offense, so the player holding the phone is always side 0.
const h2h=()=>!!G&&G.mode==='h2h';
// Play calling duel: both players only pick plays. Side 0 is whoever is choosing, then the offense once the play runs. Neither side gets difficulty help.
const call2=()=>h2h()&&G.opt.call===1;
// Live two players on one tablet, f_duo.js: one on offense, one on defense, on the same field.
const duo=()=>h2h()&&G.opt.call===2;
function swapSides(){const f=(a,i,j)=>{const t=a[i];a[i]=a[j];a[j]=t;};const m=G.me;G.me=M.opp;M.opp=m;f(M.sc,0,1);f(M.to,0,1);f(M.bn,0,1);f(M.clim,0,1);f(M.edge,0,1);f(M.stats,0,2);f(M.stats,1,3);{const x=M.seen;M.seen=M.seen2;M.seen2=x;}M.first=1-M.first;M.pos=1-M.pos;if(M.home<2)M.home=1-M.home;if(M.hs>=0)M.hs=1-M.hs;M.mom=-M.mom;const c=M.ch;M.ch=M.ch2==null?2:M.ch2;M.ch2=c;M.who=3-M.who;const d=G.opt.diff;G.opt.diff=G.opt.diff2;G.opt.diff2=d;}
// Overtime is next score wins, except head to head, where each player gets a turn first.
const otWon=o=>M.ot&&M.sc[0]!==M.sc[1]&&(!h2h()||(M.otp||0)>=2||(M.otp||0)===1&&o!=null&&M.sc[o]>M.sc[1-o]);
function kickoff(o,onside){M.run=0;if(o===0&&onside===undefined&&!M.auto&&M.clk>0&&(M.q>=4||M.sc[1]-M.sc[0]>=8)&&!otWon(o)){M.phase='kchoice';return;}if(o===1&&M.q===4&&M.sc[1]<M.sc[0]&&M.clk<G.opt.ql*.35&&!onside)onside=.14;M.phase='call';if(otWon(o)){M.phase='final';return;}if(!onside&&koLive(o)&&koAfter(o))return;if(onside&&R()<onside){M.ban=['Onside recovered!',''];turnTo(o,ri(46,54));return;}const y=onside?ri(54,62):R()<.02?ri(55,80):ri(18,34)+(M.bn[1-o].ret||0);if(!onside)retRoll(teamOf(1-o),y);turnTo(1-o,y);}
function checkQ(){if(M.phase==='final')return;M.phase='call';if(M.pat)return;if(otWon()){M.phase='final';return;}if(M.clk>0)return;endQ();}
function endQ(){M.run=0;resetPC();if(h2h()&&M.ot&&M.sc[0]!==M.sc[1]&&!otWon()){M.clk=G.opt.ql;M.phase='call';return;}M.q++;M.clk=G.opt.ql;if(M.q===3){M.pos=1-M.first;M.los=ri(20,32);firstTen();M.to=[3,3];M.half=1;[0,1].forEach(s=>teamOf(s).ros.forEach(p=>p.en=Math.min(100,p.en+35)));M.note='Halftime';M.phase='call';koOpen();if(M.phase==='ko')return;}
  else if(M.q>4){if(M.sc[0]===M.sc[1]){M.ot=1;M.pos=ri(0,1);M.los=ri(22,32);firstTen();M.note='Overtime, next score wins';M.phase='call';koOpen();if(M.phase==='ko')return;}else{M.phase='final';return;}}else M.note='End of quarter '+(M.q-1);M.phase='call';}
const RUNOFF={hurry:6,normal:16,milk:30};
// what is left to run off before the next snap, in game clock seconds
const huddle=tempo=>liveClk()?Math.max(0,PACE[tempo]-(M.used||0))*clkRate():RUNOFF[tempo]*G.opt.ql/150*(arc()?.35:1);
// ---- Pro rules (Sam): the game clock keeps running after a tackle in bounds, and there is a play clock. clockTick in f_play.js runs both. ----
// M.used = seconds since the ball was ready, M.lim = when the play has to start. PACE = when a team at that tempo snaps. RUSH = how long a hurrying offense gives you to pick a defense.
const PCLOCK=25,RUSH=9,PACE={hurry:5,normal:13,milk:24};
const liveClk=()=>!!G&&!!M&&!arc()&&!call2()&&!duo(),clkRate=()=>Math.min(1,G.opt.ql/120);
function resetPC(){M.used=0;M.lim=0;}
function runoff(tempo){M.tempo=tempo;if(!M.run)return true;const s=huddle(tempo);M.run=0;M.clk-=s;if(M.clk<=0){M.clk=0;endQ();return false;}return true;}
// ---- CPU brains ----
// time for one throw to the end zone
const lastShot=()=>!M.pat&&(M.q===2||M.q>=4)&&M.clk>0&&M.clk<8&&M.los<78&&M.los>=45&&(M.q===2?M.los<64:M.sc[M.pos]<M.sc[1-M.pos]&&(M.sc[1-M.pos]-M.sc[M.pos]>3||M.los<63));
// an option is no answer to a long third down or a clock that is running out
const rpoOk=()=>M.ltg-M.los<=(M.down>=3?5:12)&&M.los<96&&cpuTempo()!=='hurry';
function cpuOff(){if(lastShot())return PLAYS.find(p=>p.hail);const x=cpuOff0(),sc=OSCH[teamOf(M.pos).os].p;if(M.ltg-M.los>2&&M.los<92&&R()<.55){const l=PLAYS.filter(p=>sc.includes(p.n)&&!!p.run===!!x.run&&(!p.rpo||rpoOk()));if(l.length)return pick(l);}return x;}
function cpuOff0(){const tg=M.ltg-M.los,d=M.down,late=M.q===4&&M.sc[M.pos]<M.sc[1-M.pos]&&M.clk<60;let pr=.44;if(d===1)pr=.5;if(d>=2&&tg<=3)pr=.62;if(d>=3&&tg>4)pr=.12;if(late)pr=.05;if(M.los>95)pr=.6;const run=R()<pr;
  let l=PLAYS.filter(p=>!!p.run===run&&!p.hail&&(!p.rpo||rpoOk()));if(run){if(tg>2)l=l.filter(p=>!p.sneak&&p.tag!=='Trick play'&&p.n!=='Goal Line Dive');else if(R()<.5)l=l.filter(p=>p.f==='Heavy'||p.f==='IForm');}else{if(tg>12)l=l.filter(p=>!['Quick','Safe','Beats blitz'].includes(p.tag));if(M.los>88)l=l.filter(p=>p.n!=='Four Verts');}return pick(l);}
function cpuTempo(){const s=M.pos,df=M.sc[s]-M.sc[1-s],late=(M.q===4||M.q===2)&&M.clk<G.opt.ql*.45;return late&&(df<0||M.q===2)?'hurry':M.q===4&&df>0&&M.clk<G.opt.ql*.6?'milk':'normal';}
// What they call against a play they expect, picked from what holds each kind of play down in harness/spam.js (PROBE with ALLD=1). A name listed twice comes up twice as often.
// Before v1.71 several of these were wrong: Tampa 2 and Cover 2 Drop against four deep, where nobody covers the two outside men, and Zero Blitz against Mesh gave up 20 yards a play or more
const ANTI={deep:['Cover 4','Cover 4','Cover 4','Cover 4','Cover 4','Man Free'],quick:['LB Fire','LB Fire','Man Press','Cover 4'],cross:['Tampa 2','Cover 3','Cover 2 Drop'],stops:['Tampa 2','Cover 2','Cover 2 Drop'],high:['Cover 4','Cover 4','Robber','Edge Blitz'],fake:['LB Fire','Man Free','Cover 4'],screen:['Man Press','Cover 2','Cover 3'],opt:['LB Fire','Bear','Cover 4'],inside:['Bear','LB Fire','Edge Blitz'],wide:['Cover 3','Edge Blitz','Bear']};
const antiOf=p=>ANTI[p.rpo?'opt':p.run?(Math.abs(p.hole)>6?'wide':'inside'):isDeep(p)?'deep':p.pa?'fake':Object.values(p.r).includes('screen')?'screen':p.tag==='Beats man'?'cross':/^Beats Cover/.test(p.tag)?'high':['Quick','Safe','Tight ends, safe'].includes(p.tag)?'quick':'stops'];
function cpuDef(){if(lastShot()&&R()<.85)return DPLAYS.find(p=>p.n==='Prevent');
  // call the same thing again and again and they start to expect it
  const hot=M.pos===0&&!M.auto&&!call2()&&M.ltg-M.los>2&&M.los<96?hotPlay():{k:0};if(hot.k&&R()<.25+hot.k*(TEND.call-.25)){const n=pick(antiOf(hot.p));return DPLAYS.find(d=>d.n===n);}
 const x=cpuDef0(),sc=DSCH[teamOf(1-M.pos).ds].p;if(M.ltg-M.los>2&&M.los<96&&R()<.5)return pick(DPLAYS.filter(p=>sc.includes(p.n)&&p.f!=='Goal line'));return x;}
function cpuDef0(){const tg=M.ltg-M.los,d=M.down;let l=DPLAYS.filter(p=>p.f!=='Goal line'&&p.n!=='Prevent');if(tg<=2||M.los>96)l=DPLAYS.filter(p=>p.f==='Goal line'||p.f==='4-3');else if(d>=3&&tg>6)l=l.filter(p=>p.f==='Nickel'||p.n==='Edge Blitz');if(tg>15)l=l.filter(p=>p.n!=='Zero Blitz');return pick(l);}
function fourth(s){const fg=100-M.los+17,tg=M.ltg-M.los,df=M.sc[s]-M.sc[1-s],late=M.q>=4&&M.clk<70;if(late&&df<0&&(df<-3||fg>58))return'go';if(fg<=54)return tg<1.2&&R()<.3&&!late?'go':'fg';if(tg<1.6&&M.los>48&&R()<.5)return'go';return'punt';}
function punt(){puntDice();}
function fgP(dst,p){return cl(1.12-Math.pow(dst/68,3)*1.05+(p.pow+p.skl-140)*.004,.02,.98);}
function cpuKick(pat){const s=M.pos,k=kicker(teamOf(s),'K'),dst=pat?33:Math.round(100-M.los+17),ok=R()>=(M.bn[1-s].blk||0)*.15&&R()<fgP(dst*(1-(M.bn[s].leg||0)-(M.std==='alt'?.08:0)-(has(k,'Big Leg')?.05:0))/hurtLeg(k)**2,k);if(!pat)M.clk=Math.max(0,M.clk-5);kickDone(ok,pat,dst);return ok;}
function kickDone(ok,pat,dst,why){const s=M.pos;if(ok&&!pat)bump(kicker(teamOf(s),'K'),'fg',1);if(pat){M.pat=0;if(ok)score(s,1);M.ban=[ok?'Extra point good':'Extra point missed',why||''];M.phase='call';kickoff(s);}
  else{M.ban=[ok?dst+'-yard field goal good':'No good from '+dst,why||''];if(ok){score(s,3);kickoff(s);}else turn(Math.max(20,100-M.los+7));}}
function cpuPat(){const s=M.pos,df=M.sc[s]-M.sc[1-s];if(M.q>=4&&(df===-2||df===-5||df===1)){M.pat=1;twoPt();return;}cpuKick(true);}
function twoPt(){resetPC();M.los=98;M.down=4;M.ltg=100;M.phase='call';}
// ---- run-pass option (Sam): the quarterback holds the ball out to the back for about a second. Do nothing and it is a handoff, tap and he hands it off right away, start aiming and he pulls it out to throw the quick route. ----
// One linebacker, the key, is left unblocked on purpose. He runs up at the back (throw it) or drops into the throwing lane (hand it off). The line blocks for the run either way.
// quick: the same on Statue of Liberty, sold: how long they fall for its fake (share of their reaction time)
// give: when the back takes it. see, more: when the key makes up his mind. crash: how often he runs up, learn: how much he leans against what you have been doing in this game
// quiet: how rarely blocks break while the ball is held out, late: how long the others take to see it is a run (share of their reaction time), under: how far in front of the route the key sits, step: how far up the others come
// turn: how soon the rushers react to a pull, shed: how much faster they come free after that. hold, cap: until when the linemen stay near the line, and how far out. far: past this it is a flag when the ball is thrown
const RPO={give:1.05,quick:.5,sold:.25,see:.2,more:.14,crash:.5,learn:.08,turn:.3,shed:2.6,quiet:.45,late:.55,hold:1.45,cap:1.8,far:2.8,slow:.5,under:1.2,step:3.2};
// L.rp: 1 the ball is held out, 2 pulled, 3 handed off
// Statue of Liberty is a run first (Sam): he only shows pass for a moment, the back has it almost as fast as on any run, and nobody runs up at him because they all believe the throw
const rpoAt=()=>L.play.sell?RPO.quick:RPO.give;
const mesh=()=>!!L&&L.st==='qb'&&L.rp===1;
function rpoSet(){const p=L.play,r=L.rec.find(a=>a.role===p.q),s=Math.sign(r.y-CY)||1,l=L.ag.filter(a=>a.side==='D'&&a.p.pos==='LB');L.rp=1;if(p.sell){L.key=null;L.up=false;return;}L.key=l.sort((a,b)=>Math.abs(a.y-CY-s*3.2)-Math.abs(b.y-CY-s*3.2))[0]||null;
  const k=L.key;if(!k)return;L.up=k.as===B_||R()<cl(RPO.crash+(M.ro||0)*RPO.learn+(L.dp.f==='Goal line'?.15:0),.15,.85);L.kt=RPO.see+R()*RPO.more+cl((eff(k,'iq')-72)*.003,-.05,.08);if(k.as!==B_)k.x=Math.max(k.x,M.los+4);}
function rpoPull(){if(!mesh())return;L.rp=2;L.pt=L.t;rpoNote(-1);sfx('juke');}
// a tap gives it early (Sam), as soon as the back is there to take it
const rpoReady=()=>L.t>HAND.min&&(L.t>.5||dist(L.rb,L.qb)<1.3);
function rpoGive(){L.rp=3;L.fk=L.play.sell;L.gv=L.t;L.play={...L.play,run:1};L.st='run';L.car=L.rb;L.rb.vx=Math.max(L.rb.vx,L.early?TOSS.go:3.4);L.hand=1;if(L.me===L.qb)L.me=L.rb;rpoNote(1);}
const rpoNote=n=>{if(M.pos===0&&!h2h())M.ro=cl((M.ro||0)+n,-3,3);};
// linemen past the line when the ball goes downfield
const tooFar=()=>L.ag.some(a=>a.role==='OL'&&a.x>M.los+RPO.far);
function rpoThrow(tx){rpoPull();if(!L.fp&&(G.opt.flags||foe('refs')||rel('ref'))&&tx>M.los+.5&&tooFar()){L.fp={side:'O',n:'Ineligible man downfield',y:5};addTxt(L.qb,'Linemen downfield: flag','#ff6a2b');}}
// the back: up beside the quarterback, hands over the ball, riding it forward. After a pull he carries on with the fake
function rpoBack(a){const q=L.qb,s=-Math.sign(L.play.hole*L.flip)||1;if(L.rp===2){a.gx=a.x+3;a.gy=CY+L.play.hole*L.flip;a.sp=.8;return;}
  if(L.play.sell){a.gx=q.x-.6;a.gy=q.y+s*.7;a.sp=1;return;}const k=cl((L.t-.5)/(RPO.give-.5),0,1);a.gx=q.x+(L.play.sell?-.8:.35+k*.75);a.gy=q.y+s*(.85-k*.3);a.sp=L.t<.5?L.early?1:.75:.45;}
function rpoDef(a,q){if(L.play.sell&&L.rp===1)return false;const t=L.t,m=L.rp===1,late=!m&&t-L.pt<.2,hy=CY+L.play.hole*L.flip;
  if(a===L.key){if(t<L.kt){a.sp=.2;return true;}
    if(L.up){if(m){a.gx=L.rb.x+.8;a.gy=L.rb.y;a.sp=1;}else pursue(a,q,1.1);return true;}
    const r=L.rec.find(z=>z.role===L.play.q),w=predict(r,Math.max(.35,RPO.give+.4-t)),d=Math.max(1,w.x-q.x);if(w.x<M.los+2){a.gx=M.los+3.4;a.gy=w.y+(CY-w.y)*.08;}else{a.gx=Math.max(M.los+3.6,w.x-RPO.under);a.gy=q.y+(w.y-q.y)*cl((a.gx-q.x)/d,0,1);}a.sp=1.05;return true;}
  if(a.p.pos==='DL'||a.as===B_){if(!m&&!late)return false;if(a.bt&&t<a.bt)return false;a.gx=q.x+1;a.gy=q.y+(a.p.pos==='DL'&&a.x-q.x>3?(a.y-CY)*.35:0);return true;}
  if(a.p.pos==='LB'&&(m||late)&&!(a.man&&a.man!==L.rb)&&t>.3){a.gx=M.los+RPO.step;a.gy=a.y+(hy-a.y)*.25;a.sp=.6;return true;}
  return false;}
// The computer's quarterback makes the same read, off where the key really is, so you can fool him when you play that linebacker
function rpoAI(){const q=L.qb,t=L.t,k=L.key,iq=eff(q,'iq');if(L.rp===1){if(L.qd==null)L.qd=(L.play.sell?.25:.6)+R()*.16+cl((80-iq)*.005,0,.15)+(M.pos===1&&!M.auto?dz().read*.4:0);if(L.qc||t<L.qd)return;L.qc=1;let up=!!k&&(k.x<M.los+2||k.vx<-3);if(R()<cl(.06+(80-iq)*.006,.03,.25))up=!up;if(up)rpoPull();return;}
  if(t<L.pt+.12||t<(L.qt2||0))return;L.qt2=t+.1;const near_=L.ag.some(d=>d.side==='D'&&!d.eng&&!d.stun&&dist(d,q)<1.9);let b=null,bs=-9;
  L.rec.forEach(r=>{if(r.rt==='block')return;let T=.4,w;for(let i=0;i<3;i++){w=predict(r,T);T=Math.max(.25,Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,10));}const o=readThrow(w.x,w.y,false),s=o.p-o.i*1.5+(r.role===L.play.q?.08:0)+gs()*.04;if(s>bs){bs=s;b=w;}});
  if(b&&(bs>.62||bs>.3&&(near_||t>1.6)))throwBall(b.x,b.y,false);else if(near_||t>2)if(R()<.4)throwBall(M.los+10,q.y>CY?FW+3:-3,false);}
const NEED0=4.5;
// QB decision for CPU and autoplay
function qbAI(dt){const q=L.qb;if(L.st!=='qb'||L.play.run)return;if(L.rp){rpoAI();return;}L.qt=(L.qt||0)-dt;if(L.qt>0||L.t<1.25+(call2()&&L.play.pa?CALL.late:0))return;L.qt=.14;
  if(L.play.hail){const w=L.rec.filter(r=>r.rt==='hail'),near_=L.ag.some(d=>d.side==='D'&&!d.eng&&!d.stun&&dist(d,q)<2);if(L.t>2.6||near_&&L.t>1){const mx=armMax(q)-1,c={x:Math.min(107,M.los+50),y:CY},e=Math.hypot(c.x-q.x,c.y-q.y),k=Math.min(1,mx/e);if(w.length)throwBall(q.x+(c.x-q.x)*k,q.y+(c.y-q.y)*k,true);}return;}
  const DF=L.ag.filter(a=>a.side==='D');const pr=Math.min(...DF.filter(d=>!d.eng&&!d.stun).map(d=>dist(d,q)),9);const iq=eff(q,'iq');let best=null,bs=-9;
  // reads: he works through his receivers one at a time, faster with a better football IQ
  if(!L.reads)L.reads=L.rec.filter(r=>r.wp&&r.rt!=='block').sort((a,b)=>(a.role==='R')-(b.role==='R')||R()-.5);const seen=1+Math.floor((L.t-1.05)/(.78-iq*.0045+(M.pos===1&&!M.auto?dz().read:0)));
  L.reads.slice(0,seen).forEach(r=>{let T=.5,w;for(let i=0;i<3;i++){w=predict(r,T);T=Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,10);}const d=Math.hypot(w.x-q.x,w.y-q.y);if(d>armMax(q)-2||w.x>108.5)return;const lob=d>24;if(lob){T=d/ballSpeed(q,true,d);w=predict(r,T);}
    let op=9;DF.forEach(e=>{const ed=Math.max(0,Math.hypot(e.x+e.vx*T*.85-w.x,e.y+e.vy*T*.85-w.y)-(e.stun||e.eng?0:Math.max(0,T-.45)*2));op=Math.min(op,ed);if(!lob){const ux=w.x-q.x,uy=w.y-q.y,k=((e.x-q.x)*ux+(e.y-q.y)*uy)/(d*d);if(k>.2&&k<.9){const o=Math.hypot(q.x+ux*k-e.x,q.y+uy*k-e.y);if(o<1.1)op-=1.6;}}});
    const s=Math.min(op,5)+Math.min(w.x-M.los,18)*.045-(w.x<M.los?1:0)+(w.x>=M.ltg?.6:0)+gs()*(1.1-iq*.009);if(s>bs){bs=s;best={w,lob};}});
  const need=NEED0-Math.max(0,L.t-1.2)*.55-(pr<1.8?.8:0);if(best&&bs>need)throwBall(best.w.x,best.w.y,best.lob);else if(L.t>4.2||pr<1.2){if(R()<.22&&best)throwBall(best.w.x,best.w.y,best.lob);else if(pr<1.2&&R()<.12)throwBall(Math.min(M.los+14,109),q.y>CY?FW+3:-3,true);}}
// ---- reading a play you keep calling (Sam: spamming a play should be punished a bit) ----
// Each call warms up that play, and every deep pass warms up the others some. It cools off as you call something else. What they do about it, from Sam: cover it better, bat more balls down,
// and a higher pick risk, but only on throws that are badly placed or closely contested. A good throw to an open man carries no extra pick risk.
// keep: how much of the memory is left a play later, kin: how much another deep pass counts, from, full: the heat where they start to catch on and where they know it cold
// call: how often they call a defense that answers it, lag, zone: how much sooner men and zones react (seconds), win: fewer beaten breaks, top: yards deeper the deep men stay over the route, bat: more balls batted, cont: a hand in there more often on a contested catch, pick: more picks when contested, rush: a harder rush, run: sooner on a run, say, cold: when the play card warns you, and when it says they know it, log: how many plays they remember
const TEND={keep:.8,kin:.6,from:1.3,full:3.2,call:.75,lag:.14,zone:.12,win:.18,top:1.2,bat:.8,cont:.1,pick:.5,rush:.35,run:.18,say:.3,cold:.7,log:12};
const isDeep=p=>!p.run&&!p.hail&&!p.rpo&&ptype(p)==='long';
function sawPlay(p){(M.seen=M.seen||[]).push(p.n);if(M.seen.length>TEND.log)M.seen.shift();}
// how well they know this play by now, 0 to 1
function readLv(p){if(!M||!M.seen||p.sneak||p.hail||call2()||duo())return 0;let h=0,w=1;for(let i=M.seen.length-1;i>=0;i--){w*=TEND.keep;const n=M.seen[i];if(n===p.n)h+=w;else if(isDeep(p)){const o=PLAYS.find(q=>q.n===n);if(o&&isDeep(o))h+=w*TEND.kin;}}return cl((h-TEND.from)/(TEND.full-TEND.from),0,1);}
// what the play card says about it, if anything
const readSay=p=>{const k=readLv(p);return k>=TEND.cold?'They know this':k>=TEND.say?'Catching on':'';};
// the play they expect most
function hotPlay(){let b=null,k=0;[...new Set(M.seen||[])].forEach(n=>{const p=PLAYS.find(q=>q.n===n),v=p?readLv(p):0;if(v>k){k=v;b=p;}});return{p:b,k};}
const onTo=()=>L&&L.know||0;
// fast sim of one possession, used by the Sim buttons
function simDrive(){if(M.pat){const s=M.pos,ok=R()<.48;if(ok)score(s,2);M.pat=0;M.ban=['Two-point try '+(ok?'good':'fails'),''];kickoff(s);return;}const s=M.pos,o_=teamOf(s),d_=teamOf(1-s),go=Math.round(100-M.los),pl=M.plan||[0,0],a=strength(teamOf(s)).o+(s?0:pl[0]),b=strength(teamOf(1-s)).d+(s?pl[1]:0);const e=cl(.36+(a-b+(s?(lvl('d')-1)*6:0))*.019+(M.los-25)*.0055,.05,.93);const r=R();M.pat=0;M.run=0;const use=ri(25,75)*G.opt.ql/150;const left=M.clk;M.clk=Math.max(0,M.clk-use);
  if(left<use*.35&&M.los<60){M.ban=['Clock runs out',''];M.clk=0;checkQ();return;}
  if(r<e*.62){driveStats(o_,d_,go,1);score(s,7);M.ban=['Touchdown drive',tn(s?M.opp:G.me)];kickoff(s);}else if(r<e){driveStats(o_,d_,Math.max(3,go-ri(8,34)),0);bump(depth(o_,'K')[0],'fg',1);score(s,3);M.ban=['Field goal drive',tn(s?M.opp:G.me)];kickoff(s);}
  else{const to=R()<.25;driveStats(o_,d_,Math.min(go-1,ri(1,26)),0,to);if(!to&&puntLiveTo()){pretDue(ri(8,30));return;}M.ban=[to?'Turnover':'Punt','drive stalls'];turn(to?ri(25,60):cl(100-(M.los+ri(8,30)+38),8,45));}}
