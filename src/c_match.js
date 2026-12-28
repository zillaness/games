// ===================== ON-FIELD ENGINE (offense frame: x 0..100 toward the goal, y 0..FW) =====================
const FW=32, CY=16;
// route: [dx, dyInside] waypoints; last item 1 = settle there
const RT={go:[[45,0]],slant:[[2,0],[30,17]],out:[[8,0],[8,-9]],dig:[[10,0],[10,24]],curl:[[9,0],[7.5,.6],1],post:[[11,0],[42,11]],corner:[[11,0],[27,-9]],drag:[[2,0],[4,26]],flat:[[1.5,-7],[3,-12]],
 comeback:[[13,0],[11,-2.5],1],wheel:[[1,-6],[30,-9]],hitch:[[5,0],[4.4,.3],1],seam:[[45,1.5]],swing:[[-2,-7],[3,-11]],screen:[[-1.2,1.5],1],check:[[3,.8],1],cross:[[7,0],[15,27]],block:null};
const HOT=['go','slant','out','dig','curl','post','corner','drag','hitch'];
// slot offsets from the ball: X/Z wide, S slot (or extra body), T tight end, R back
const FORM={
 Gun:{n:'Shotgun spread',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,-8],T:[-1,7.5],R:[-5,2.4],QB:[-5,0]},
 Trips:{n:'Trips',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,9.5],T:[-1,6],R:[-5,-2.4],QB:[-5,0]},
 Single:{n:'Singleback',s:'WR',X:[-.6,-13],Z:[-.6,13],S:[-1.2,-8],T:[-.4,3.8],R:[-6,0],QB:[-1.3,0]},
 IForm:{n:'I-formation',s:'RB',X:[-.6,-13],Z:[-.6,13],S:[-4,0],T:[-.4,3.8],R:[-6.6,0],QB:[-1.3,0]},
 Heavy:{n:'Heavy, two tight ends',s:'TE',X:[-.6,-13],Z:[-1,9],S:[-.4,-3.8],T:[-.4,3.8],R:[-6,0],QB:[-1.3,0]}};
const P=(f,n,x,z,s,t,r,o)=>({f,n,r:{X:x,Z:z,S:s,T:t,R:r},...o});
const RUN=(f,n,hole,o)=>({f,n,run:1,hole,r:{X:'block',Z:'block',S:'block',T:'block',R:'run'},...o});
const PLAYS=[
 P('Gun','Four Verts','go','go','seam','seam','check',{tag:'Deep shot'}),P('Gun','Slants','slant','slant','slant','flat','swing',{tag:'Quick'}),P('Gun','Mesh','dig','post','drag','drag','swing',{tag:'Beats man'}),P('Gun','Curls','curl','curl','hitch','hitch','check',{tag:'Beats zone'}),RUN('Gun','HB Draw',.8,{delay:.55,tag:'Beats blitz'}),
 P('Trips','Flood','post','go','corner','flat','check',{tag:'Beats Cover 3'}),P('Trips','Smash','dig','hitch','corner','seam','swing',{tag:'Beats Cover 2'}),P('Trips','Bubble Screen','slant','block','screen','block','check',{tag:'Beats blitz'}),P('Trips','Stick','slant','go','hitch','out','swing',{tag:'Quick'}),RUN('Gun','QB Power',2.6,{keep:1,tag:'QB run'}),RUN('Trips','Counter',-3,{delay:.35,tag:'Misdirection'}),
 RUN('Single','Inside Zone',1,{tag:'Balanced'}),RUN('Single','Stretch',7.5,{tag:'Outside'}),P('Single','Dagger','dig','comeback','seam','drag','check',{tag:'Intermediate'}),P('Single','PA Post','post','cross','drag','flat','block',{pa:1,tag:'Play action'}),P('Single','Levels','dig','out','drag','curl','swing',{tag:'Beats zone'}),
 RUN('IForm','Power',3,{lead:1,tag:'Between tackles'}),RUN('IForm','Iso Dive',.3,{lead:1,tag:'Short yardage'}),RUN('IForm','Toss',10,{lead:1,toss:1,tag:'Outside'}),P('IForm','PA Deep Cross','cross','post','flat','corner','block',{pa:1,tag:'Play action'}),P('IForm','FB Flat','comeback','slant','flat','seam','block',{tag:'Safe'}),
 P('Single','Flea Flicker','go','post','drag','block','block',{pa:2,tag:'Trick play'}),RUN('Gun','Statue of Liberty',-7,{delay:.9,tag:'Trick play'}),
 RUN('Heavy','Goal Line Dive',.6,{tag:'Short yardage'}),RUN('Heavy','Off Tackle',4.6,{tag:'Power'}),RUN('Heavy','QB Sneak',.2,{sneak:1,tag:'One yard'}),P('Heavy','PA Leak','go','drag','corner','flat','block',{pa:1,tag:'Play action'})];
// ---- simple play types, for the Simple play menu. Worked out from the play itself, so new plays sort themselves; put k:'long' (or run, short, trick) on a play to override ----
const PTYPE={run:'Run',short:'Short throw',long:'Long throw',trick:'Trick play'};
const deepRt=k=>{const r=RT[k];return!r||k==='slant'?0:Math.max(...r.map(w=>Array.isArray(w)?w[0]:0))>=20?1:k==='dig'||k==='comeback'?.5:0;};
const deepN=p=>Object.values(p.r).reduce((s,k)=>s+deepRt(k),0);
function ptype(p){return p.k||(p.tag==='Trick play'?'trick':p.run?'run':deepN(p)+(p.pa?1:0)>=2?'long':'short');}
function plain(p){if(p.run){const h=Math.abs(p.hole);return p.sneak?'QB dives for a yard':p.keep?'The QB runs it':p.tag==='Trick play'?'Fake a throw, then run':((p.delay?'Fake first, then ':'')+(h<2?'up the middle':h<6?'just off the middle':'around the outside')).replace(/^./,c=>c.toUpperCase());}
  const n=Object.values(p.r).filter(k=>deepRt(k)===1).length,v=Object.values(p.r);return p.pa===2?'Fake run, pitch back, go deep':p.pa?'Fake a run, then throw':v.includes('screen')?'Quick toss, blockers ahead':ptype(p)==='long'?(n>1?n+' players go deep':'Throw past the first down'):v.filter(k=>k==='drag'||k==='slant'||k==='cross').length>1?'Quick, over the middle':v.filter(k=>k==='curl'||k==='hitch').length>1?'They stop and turn':'Quick and safe';}
// which type fits the down, distance, field and clock
function suggType(){const tg=M.ltg-M.los,d=M.down,x=R(),t=cpuTempo();
  const k=M.pat?(x<.5?'run':'short'):t==='hurry'?(tg>12||M.clk<G.opt.ql*.1?'long':'short'):tg<=2?(d===2&&x<.2&&M.los<80?'long':'run'):t==='milk'?(d>=3&&tg>4?'short':'run'):d>=3?(tg<=9?'short':'long'):d===2?(tg<=6?(x<.55?'run':'short'):x<.2?'run':x<.75?'short':'long'):x<.48?'run':x<.78?'short':x<.94?'long':'trick';
  return M.los>85&&(k==='long'||k==='trick')?'short':k;}
function suggPlay(){const k=suggType(),tg=M.ltg-M.los,sc=OSCH[teamOf(M.pos).os].p;let l=PLAYS.filter(p=>ptype(p)===k&&(tg<=2||!p.sneak&&p.n!=='Goal Line Dive'));if(tg<=2&&k==='run')l=l.filter(p=>p.f==='Heavy'||p.f==='IForm'&&!p.toss);const m=l.filter(p=>sc.includes(p.n));return pick(m.length&&R()<.55?m:l);}
// defense: zone = [depth, y offset]; 'M' man, 'B' blitz, 'Y' spy
const FRONT={'4-3':{DL:4,LB:3,CB:2,S:2},'3-4':{DL:3,LB:4,CB:2,S:2},Nickel:{DL:4,LB:2,CB:3,S:2},'Goal line':{DL:5,LB:3,CB:2,S:1}};
const D=(f,n,lb,cb,s,tag)=>({f,n,a:{LB:lb,CB:cb,S:s},tag});
const Z=(d,y)=>[d,y], M_='M', B_='B', Y_='Y';
const DPLAYS=[
 D('4-3','Cover 2',[Z(6,-6),Z(8,0),Z(6,6)],[Z(5,-12),Z(5,12)],[Z(17,-7.5),Z(17,7.5)],'Stops short outs'),D('4-3','Tampa 2',[Z(6,-7),Z(14,0),Z(6,7)],[Z(5,-12),Z(5,12)],[Z(18,-8.5),Z(18,8.5)],'Closes the seam'),D('4-3','Cover 3',[Z(6,-7),Z(6,0),Z(6,7)],[Z(16,-11),Z(16,11)],[Z(18,0),Z(4,0)],'Balanced'),D('4-3','Man Free',[M_,M_,Z(5,0)],[M_,M_],[Z(18,0),M_],'Tight coverage'),D('4-3','LB Fire',[B_,M_,B_],[M_,M_],[Z(17,0),M_],'Blitz 2'),
 D('4-3','Bear',[B_,M_,Z(4,0)],[M_,M_],[Z(16,0),B_],'Eight in the box'),D('3-4','Edge Blitz',[B_,Z(6,-5),Z(6,5),B_],[Z(15,-11),Z(15,11)],[Z(17,0),Z(7,0)],'Zone blitz'),D('3-4','Cover 2 Drop',[Z(5,-9),Z(7,-3),Z(7,3),Z(5,9)],[Z(8,-13),Z(8,13)],[Z(18,-7),Z(18,7)],'Floods the middle'),D('3-4','QB Spy',[B_,M_,Y_,M_],[M_,M_],[Z(17,0),M_],'Contains scrambles'),
 D('Nickel','Cover 4',[Z(6,-5),Z(6,5)],[Z(17,-12),Z(17,12),Z(7,0)],[Z(19,-4.5),Z(19,4.5)],'Stops deep balls'),D('Nickel','Man Press',[M_,Y_],[M_,M_,M_],[M_,Z(18,0)],'Tight coverage'),D('Nickel','Zero Blitz',[B_,B_],[M_,M_,M_],[M_,M_],'All out rush'),D('Nickel','Robber',[Z(6,-6),M_],[M_,M_,M_],[Z(18,0),Z(9,0)],'Baits inside throws'),
 D('Goal line','Run Stuff',[B_,B_,B_],[M_,M_],[Z(6,0)],'Stops the run'),D('Goal line','Contain',[Z(3,-6),B_,Z(3,6)],[M_,M_],[Z(8,0)],'Safe short yardage')];

// ---- schemes: a play from your scheme gets +4 to everyone running it ----
const OSCH={'West Coast':{d:'Short, timed throws that act like a run game',p:['Slants','Stick','Levels','FB Flat','Bubble Screen'],up:'Blitzes',dn:'Tampa 2'},
 'Air Coryell':{d:'Stretch it deep, then run through the gap',p:['Four Verts','Dagger','PA Post','Flood','Power'],up:'Single-high safety',dn:'Two-High Shell'},
 'Air Raid':{d:'Spread out, throw often, few plays run perfectly',p:['Mesh','Four Verts','Curls','Smash','HB Draw'],up:'Bear 46',dn:'Press Man'},
 'Wide Zone':{d:'Outside runs that set up play action',p:['Stretch','Inside Zone','PA Deep Cross','PA Leak','Levels'],up:'Slow linebackers',dn:'Bear 46'},
 'Smashmouth':{d:'Lead blockers, downhill runs, big sets',p:['Power','Iso Dive','Off Tackle','Counter','PA Post'],up:'Light boxes',dn:'Bear 46'},
 'Spread Option':{d:'Quarterback is a runner, the field is wide',p:['QB Power','Bubble Screen','HB Draw','Slants','Flood'],up:'Press Man',dn:'Zone Blitz'}};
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
const EASE=[{cpu:-8,lag:.17,react:.2,hands:.1,cont:.5,int:.3,rush:.6,quick:0,run:.8,slow:.2},{cpu:-3,lag:.08,react:.09,hands:.05,cont:.75,int:.55,rush:.85,quick:.02,run:.92,slow:.28},{cpu:3,lag:0,react:0,hands:.03,cont:.85,int:.42,rush:1.05,quick:.045,run:1,slow:.36}];
const NOEASE={cpu:0,lag:0,react:0,hands:.02,cont:.55,int:.5,rush:1.45,quick:.11,run:1,slow:.33};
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
function adapt(){if(G.opt.diff!==3||h2h()||M.auto||UI.coach||M.pat||!L||!L.res||L.play.sneak)return;const r=L.res,g=r.t==='inc'||r.t==='int'?0:r.x-M.los,need=(M.ltg-M.los)*(M.down===1?.4:M.down===2?.6:1),to=r.t==='int'||r.t==='fum';
  let ok=to?-.35:g>=need||r.t==='td'?(g>=18?1.25:1):0;const me_=M.pos===0,side=me_?'o':'d',e=cl(me_?M.edge[0]:-M.edge[1],-15,15)*.006; // e: how much better the offense on the field is
  const diff=ok-((me_?ADT.o:ADT.d)+e);AD[side]=cl(AD[side]+(me_?1:-1)*diff*ADT.k*(AD.n<40?2.4:1),0,2.5);AD.n++;saveAD();}
const dz=()=>mix(DEASE,lvl('d'),'d'), mine=a=>a===L.me&&a.side==='D'&&!M.auto;
// Rules for the play calling duel, where both sides are run by the computer and only the matchup of calls should decide it.
// bite: how hard each defense falls for a fake, chase: catching runners from behind, late: how much longer a fake takes to set up, front: tackling at the line for the run-stopping calls
const CALL={cpu:0,lag:-.05,react:-.06,hands:-.07,cont:1.15,int:.6,rush:1.55,quick:.11,run:1.03,slow:0,chase:1.13,late:0,front:1.3};
const runFront=()=>L.dp.f==='Goal line'||L.dp.n==='Bear', bite=()=>runFront()?1.9:['LB Fire','Edge Blitz','Cover 3','Man Free'].includes(L.dp.n)?.7:0;
const ez=()=>call2()?CALL:G.opt.diff!=null&&M&&M.pos===0&&!M.auto?mix(EASE,lvl('o'),'o'):G.opt.diff!=null&&M&&M.pos===1&&!M.auto?cpuPass(cl(lvl('d')-1,0,1.5)):NOEASE;
// the computer's passing: its better ratings on All-star already help it, so tight throws get harder for it there
const CP=Object.assign({},NOEASE), cpuPass=k=>{CP.cont=.62+.5*k;CP.hands=.02-.09*k;return CP;};
const topSpd={QB:5.5,RB:6.3,WR:6.5,TE:5.65,OL:4.3,DL:5.1,LB:5.8,CB:6.3,S:6.2,K:5,P:5};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function eff(a,k){const p=a.p,s=a.user?0:1,b=M.bn[s];return p[k]*(.86+.14*p.en/100)+(a.user||M.auto||call2()?0:mix(EASE,lvl(a.side==='D'?'o':'d'),a.side==='D'?'o':'c').cpu)+(b[BG[p.pos]]||0)+(M.chem[p.id]||0)+M.clim[s]-(p.inj?3+3*(p.sev||1):(p.wk||0)*1.5)+(M.q>=4?b.clutch||0:0)+(M.hot[p.id]?(arc()?9:5):0)+(L&&L.fit&&L.fit[a.side]?4:0)-(!a.user&&rel('turf')?4:0);}
// Strength of a ball carrier against a tackle, and of a blocker. Receivers use strength, not hands, for both.
const RCV={WR:1,TE:1}, hold=(a)=>RCV[a.p.pos]?eff(a,'pow')*1.2+eff(a,'iq')*.8:eff(a,'pow')+eff(a,'skl'), blk=a=>a.role==='OL'?eff(a,'pow')*.5+eff(a,'skl')*.5:eff(a,'pow')*.85+eff(a,'iq')*.15;
const stiff=a=>a.side==='O'&&a.p.pos!=='QB'?cl(.06+(eff(a,'pow')-68)*.0035,0,.2):0; // chance to throw off a tackler
// Catching: base chance, per point of hands, deep ball cost per yard past 12, reaching, diving, strength when contested
const CATCH={base:.755,hands:.0034,deep:.0105,reach:.16,dive:.24,str:.005,trk:1.1};
function topV(a){return (L&&a===L.car&&L.caught?.95:1)*(topSpd[a.p.pos]+eff(a,'spd')*(RCV[a.p.pos]?.036:.028)-(RCV[a.p.pos]?.56:0)+(has(a.p,'Burner')?.35:0)-(M.wx.t==='snow'?.35:0)+(a.user&&rel('boots')?.4:0));}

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
function firstTen(){M.down=1;M.ltg=Math.min(100,M.los+10);}
const filler=pos=>{const p=mkP(pos,52,25);p.fill=1;return p;};
function lineup(s,pos,n,skip){const t=teamOf(s);let l=depth(t,pos).filter(avail);
  if(['RB','WR','TE','DL','LB','CB'].includes(pos)&&(s||G.opt.auto)){const fresh=l.filter(p=>p.en>=45),tired=l.filter(p=>p.en<45);l=[...fresh,...tired];}
  l=l.slice(skip||0,(skip||0)+n);while(l.length<n)l.push(filler(pos));return l;}

function setup(play,dp,flip,prev){ // prev: the same men line up again (audible)
  const lu=prev?(s_,pos)=>prevMen(prev,pos,play,flip):lineup;
  const f=FORM[play.f],o=M.pos,d=1-o,fl=flip?-1:1,los=M.los;L={play,dp,fit:{O:OSCH[teamOf(o).os].p.includes(play.n),D:DSCH[teamOf(d).ds].p.includes(dp.n)},flip:fl,t:0,ag:[],st:'pre',ball:{x:los,y:CY,z:.4},car:null,me:null,time:1,parts:[],txt:[]};
  const add=(p,side,role,x,y)=>{const a={p,side,role,x:los+x,y:cl(CY+y,1,FW-1),vx:0,vy:0,face:side==='O'?1:-1,user:(side==='O'?o:d)===0,an:R()*6,stun:0,cd:0,juke:0,jcd:0,dive:0,sta:100,hist:[]};L.ag.push(a);return a;};
  lu(o,'OL',5).forEach((p,i)=>add(p,'O','OL',-.5-Math.abs(i-2)*.12,(i-2)*1.45));
  const qb=add(lu(o,'QB',1)[0],'O','QB',...f.QB);
  const wr=lu(o,'WR',3),rb=lu(o,'RB',2),te=lu(o,'TE',2);
  const S=f.s==='WR'?wr[2]:f.s==='RB'?rb[1]:te[1];
  [['X',wr[0]],['Z',wr[1]],['S',S],['T',te[0]],['R',rb[0]]].forEach(([k,p])=>{const a=add(p,'O',k,f[k][0],f[k][1]*fl);a.rt=play.r[k];setRoute(a);});
  L.qb=qb;L.rec=L.ag.filter(a=>'XZSTR'.includes(a.role));L.rb=L.rec[4];
  // defense
  const fr=FRONT[dp.f];lu(d,'DL',fr.DL).forEach((p,i)=>add(p,'D','DL',1.1,(i-(fr.DL-1)/2)*(fr.DL>4?1.9:2.3)));
  const lbs=lu(d,'LB',fr.LB).map((p,i)=>{const a=add(p,'D','LB',dp.a.LB[i]===B_?2.6:4.6,(i-(fr.LB-1)/2)*(fr.LB>3?4.2:4.6));a.as=dp.a.LB[i];return a;});
  const cbs=lu(d,'CB',fr.CB).map((p,i)=>{const w=[L.rec[0],L.rec[1],L.rec[2]][i];const a=add(p,'D','CB',dp.a.CB[i]===M_?3.2:6,w.y-CY);a.as=dp.a.CB[i];if(a.as===M_){a.man=w;}return a;});
  lu(d,'S',fr.S).forEach((p,i)=>{const as=dp.a.S[i];const a=add(p,'D','S',Array.isArray(as)?Math.max(6,as[0]*.75):7,Array.isArray(as)?as[1]*.8:(i?5:-5));a.as=as;});
  // leftover man assignments go to the nearest uncovered receiver
  const un=L.rec.filter(r=>!L.ag.some(a=>a.man===r));L.ag.filter(a=>a.as===M_&&!a.man).sort((a,b)=>Math.abs(a.y-CY)-Math.abs(b.y-CY)).forEach(a=>{un.sort((x,y)=>Math.hypot(x.y-a.y,(x.x-a.x)*.5)-Math.hypot(y.y-a.y,(y.x-a.x)*.5));const r=un.shift();if(r){a.man=r;if(a.p.pos==='S'||a.p.pos==='CB'){a.y=cl(r.y,1,FW-1);}}else a.as=B_;});
  L.ag.forEach(a=>{if(a.x<-9)a.x=-9;if(a.side==='D'){a.x=Math.min(a.x,109);a.rd=.75+ez().react-eff(a,'iq')*.005-(has(a.p,'Radar')?.2:0)-(M.bn[d].read||0);if(Array.isArray(a.as))a.zn={x:Math.min(107,los+a.as[0]),y:cl(CY+a.as[1],1,FW-1)};}});
  if(!M.auto){if(o===0)L.me=qb;else pickDef(M.feat);}
}
function pickDef(role){const c=L.ag.filter(a=>a.side==='D'&&a.p.pos===role).sort((a,b)=>b.p.ovr-a.p.ovr)[0]||L.ag.find(a=>a.p.pos==='LB');if(c)L.me=c;}
function setRoute(a){const w=RT[a.rt];a.wi=0;a.stop=false;if(!w){a.wp=null;return;}const inn=a.y>CY?-1:a.y<CY?1:(L.flip||1);const pts=w.filter(q=>q!==1);a.stop=w.includes(1);a.wp=pts.map(q=>({x:Math.min(a.x+q[0]+(a.role==='R'?1:0),108.5),y:cl(a.y+q[1]*inn,1.2,FW-1.2)}));a.sx=a.x;a.sy=a.y;a.wn=a.wp.length;a.st0=a.stop;a.hold=0;}
function predict(a,T){let x=a.x,y=a.y,left=T*topV(a)*.95,i=a.wi;if(!a.wp)return{x,y};while(left>0&&i<a.wp.length){const w=a.wp[i],d=Math.hypot(w.x-x,w.y-y);if(d>left){x+=(w.x-x)/d*left;y+=(w.y-y)/d*left;left=0;}else{x=w.x;y=w.y;left-=d;i++;}}return{x,y};}
function snap(){L.keep={s:M.stats.slice(),p:L.ag.map(a=>[a.p,JSON.stringify(a.p.st),a.p.gm&&JSON.stringify(a.p.gm)])};L.st='qb';L.car=L.qb;L.t=0;L.start=M.los;L.ag.forEach(a=>{let c=a.side==='O'?(a.role==='OL'?1.5:a.role==='QB'?2.2:a.role==='R'?4:3.4):(a.p.pos==='DL'?3.6:2.6);a.p.en=Math.max(0,a.p.en-c*(1.45-a.p.sta/110)*(M.tempo==='hurry'?1.4:1)*drain(a.user?0:1)*(arc()?.35:1));if(M.hot[a.p.id])M.hot[a.p.id]--;});
  [0,1].forEach(s=>teamOf(s).ros.forEach(p=>{if(!L.ag.some(a=>a.p===p))p.en=Math.min(100,p.en+5);}));sfx('snap');}

function armMax(q){return 30+eff(q,'pow')*.28+(has(q.p,'Cannon')?7:0);}
function ballSpeed(q,lob,d){const v=(lob?13:19)+eff(q,'pow')*(lob?.05:.09)+(has(q.p,'Cannon')?3:0);return lob?v+Math.max(0,d-15)*.12:v;}
function throwBall(tx,ty,lob){const q=L.qb,dx=tx-q.x,dy=ty-q.y;let d=Math.hypot(dx,dy);const mx=armMax(q);if(d>mx){tx=q.x+dx/d*mx;ty=q.y+dy/d*mx;d=mx;}
  const near=Math.min(...L.ag.filter(a=>a.side==='D').map(a=>dist(a,q)));const mv=Math.hypot(q.vx,q.vy);
  const sig=(.25+d*.034)*.71*Math.exp(-(eff(q,'skl')-74)*.03)*(near<2.2?1.6:1)*(mv>3?1.25:1);tx+=gs()*sig;ty+=gs()*sig;const T=Math.max(.25,d/ballSpeed(q,lob,d));
  L.st='air';L.car=null;L.air={at:L.t,x0:q.x,y0:q.y,tx,ty,T,t:0,d,pk:lob?2+d*.2:.8+d*.055,lob,tip:{}};q.anT=.35;
  let best=null,bd=1e9;L.rec.forEach(a=>{const w=predict(a,T);const e=Math.min(Math.hypot(w.x-tx,w.y-ty),Math.max(0,Math.hypot(a.x-tx,a.y-ty)-T*topV(a)));if(e<bd){bd=e;best=a;}});L.tgt=bd<9?best:null;
  stat(q,'att',1);sfx('throw');}
function stat(a,k,n){if(!a||a.p.fill)return;a.p.st[k]=(a.p.st[k]||0)+n;a.p.gm=a.p.gm||{};a.p.gm[k]=(a.p.gm[k]||0)+n;}
function addTxt(a,s,c){L.txt.push({x:a.x,y:a.y-1.6,s,c:c||'#fff',t:.9});}

// ---- per-frame update. inp = {jx,jy (offense-frame), dash} ----
function step(dt,inp){
  if(!L||L.st==='pre'||L.st==='dead')return;L.t+=dt;const A=L.ag,q=L.qb,t=L.t,run=L.play.run;
  const O=A.filter(a=>a.side==='O'),DF=A.filter(a=>a.side==='D');
  if(M.clk>0&&!M.pat)M.clk=Math.max(0,M.clk-dt);
  // handoffs
  if(L.st==='qb'&&run){const h=L.play.sneak?.05:(L.play.delay||0)+(L.play.toss?.35:.5);if(t>h){L.st='run';L.car=L.play.sneak||L.play.keep?q:L.rb;L.hand=1;if(L.me===q)L.me=L.car;L.car.anT=0;}}
  if(L.st==='qb'&&!run&&q.x>M.los+.3){L.st='run';L.scr=1;}
  const car=L.car,ball=L.st;const pub=run?t>(L.play.delay||0)+.35:ball!=='qb'; // when the defense can read it
  A.forEach(a=>{a.sp=1;a.gx=a.x;a.gy=a.y;a.stun=Math.max(0,a.stun-dt);a.cd=Math.max(0,a.cd-dt);a.jcd=Math.max(0,a.jcd-dt);a.imm=Math.max(0,(a.imm||0)-dt);if(a.anT)a.anT=Math.max(0,a.anT-dt);});
  // ---- offense ----
  O.forEach(a=>{
    if(a===car&&ball==='run'){carrierAI(a,DF,run);return;}
    if(a===q){if(ball==='qb'){const deep=run?0:(L.play.f==='Gun'||L.play.f==='Trips'?-7.2:-6.6);if(run){a.gx=a.x+(L.play.keep?1:0);}else{a.gx=M.los+deep;a.gy=CY;a.sp=.75;
          const n=nearest(a,DF.filter(d=>!d.eng&&!d.stun));if(n&&dist(n,a)<3.2&&t>1){a.gy=a.y+(a.y>n.y?3:-3);a.gx=a.x+(n.x>a.x?-.5:1.8);a.sp=.95;}}}else a.sp=.2;return;}
    if(a.role==='OL'||a.rt==='block'||(ball==='run'&&a!==car)){blockAI(a,DF,car,run,ball);return;}
    if(ball==='air'){if(a===L.tgt){const g=L.air;a.gx=g.tx;a.gy=g.ty;const dx=g.tx-a.x,dy=g.ty-a.y,d=Math.hypot(dx,dy),r=g.T-g.t,v=Math.hypot(a.vx,a.vy),tv=topV(a);a.sp=d<.4?.1:cl(d/Math.max(.05,r)/tv,.3,CATCH.trk);
      if(d<1.1&&v>tv*.55&&(dx*a.vx+dy*a.vy>-.35*v)){a.gx=a.x+a.vx;a.gy=a.y+a.vy;a.sp=Math.min(1,v/tv);} // run through the ball instead of braking on it
      else if(!g.dv&&!a.stun&&r<.26&&r>.03&&d>tv*r*CATCH.trk+.75&&d<10.5*r+1.1&&g.tx<109.5&&g.ty>.3&&g.ty<FW-.3){g.dv=a;a.dx=dx/d;a.dy=dy/d;a.dive=r+.02;a.lay=1;}}else{routeAI(a);a.sp=.6;}return;}
    if(a.role==='R'&&run){a.gx=a.x+(t>(L.play.delay||0)?2:0);a.gy=a.y+Math.sign(L.play.hole*L.flip)*.6;a.sp=.5;return;}
    routeAI(a);if(a.role==='R'&&L.play.pa&&t<.6){a.gx=M.los;a.gy=CY;}
  });
  // ---- defense ----
  DF.forEach(a=>{a.sp=.98;const react=a.rd+(run?.22:0)+(L.play.pa&&!run?.35*L.play.pa*(call2()?bite():1):0);
    if(ball==='air'){const g=L.air,d=Math.hypot(a.x-g.tx,a.y-g.ty);if(g.t>a.rd*.35&&(a.man===L.tgt||d<(g.T-g.t+.9)*topV(a))){a.gx=g.tx+(a.x-g.tx)*.06;a.gy=g.ty;a.sp=1.07;if(d<.5)a.sp=.2;return;}}
    if(ball==='run'||(run&&pub&&t>react)||(ball==='qb'&&run&&a.as===B_)){pursue(a,car,run&&t<react+.4&&a.man&&a.p.pos==='CB'?.6:1);return;}
    if(a.p.pos==='DL'||a.as===B_){const c=car||q;if(call2()&&L.play.pa&&!run&&ball==='qb'&&t<bite()*.7)a.sp=.12;a.gx=c.x;a.gy=c.y+(a.p.pos==='DL'&&Math.abs(a.x-c.x)>3?(a.y-CY)*.35:0);return;}
    if(a.as===Y_){a.gx=M.los+4;a.gy=q.y;a.sp=.8;return;}
    if(a.man){const r=a.man,h=r.hist,lag=cl(.52+ez().lag-eff(a,'skl')*.0044-(has(a.p,'Island')?.07:0)+(has(r.p,'Route Artist')?.09:0),.03,.6);const i=Math.max(0,h.length-1-Math.round(lag*30));const s=h[i]||r;const lead=r.x>a.x+.5?.4:cl(2.6-(r.x-M.los)*.1,1,2.6);a.gx=s.x+(r.vx||0)*lag*.8+lead;a.sp=1.05;a.gy=s.y+(r.vy||0)*lag*.5+(CY-s.y)*.04;return;}
    if(a.zn){const deep=a.as[0]>13;let tx=a.zn.x,ty=a.zn.y,b=null,bd=deep?8.5:7;L.rec.forEach(r=>{if(r.x<M.los+(deep?4:0))return;const d=deep?Math.abs(r.y-ty)-(r.x-M.los)*.12:Math.hypot((r.x-tx)*.7,r.y-ty);if(d<bd){bd=d;b=r;}});if(deep&&L.t<1&&!(call2()&&L.dp.n==='Cover 4'))tx=Math.min(tx,a.x+3);
      if(L.play.pa&&t<react&&a.p.pos==='LB'){tx=M.los+1.5;}else if(b){tx=deep?Math.max(L.t<1.2?a.x:tx-3,b.x+(call2()?L.dp.n==='Cover 4'?4.2:3:2.2)):tx+(b.x-tx)*.7;ty+=(b.y-ty)*.8;}a.gx=Math.min(tx,108.5);a.gy=ty;a.sp=1;}
  });
  if(ball!=='air'&&car)DF.forEach(a=>{if(ball==='run'&&!a.eng&&R()<dt*.3)a.cd=Math.min(a.cd,.1);});
  if(ball==='air'&&L.air.sw==null){L.air.sw=1;L.sw=0;autoSwitch();}else if(ball==='run'&&car.x>M.los-1)autoSwitch();
  L.sug=M.pos===1&&!M.auto&&L.me&&(ball==='air'||ball==='run')?betterMan():null;
  // ---- user control ----
  const u=L.me;if(u&&inp&&!M.auto){const mag=Math.hypot(inp.jx,inp.jy);const canC=u!==q||ball==='run'||ball==='qb'&&!run;
    // The joystick overrules the play. Left alone, your man does his job: the passer drops and slides away from pressure, the runner looks for space (carrierAI).
    const fresh=L.gr&&L.t<L.gr.t&&Math.hypot(inp.jx-L.gr.x,inp.jy-L.gr.y)<.35; // just switched: he plays his own way for a moment, so the old man's stick does not drag him off
    if(u.cut>L.t){u.gx=u.x+u.cx*4;u.gy=u.y+u.cy*4;u.sp=1.1;}
    else if(!fresh&&mag>.18&&canC&&!(u.side==='O'&&u!==car)){u.gx=u.x+inp.jx/mag*4;u.gy=u.y+inp.jy/mag*4;u.sp=Math.min(1,mag*1.15);u.man_=1;L.ov={t:L.t,x:inp.jx/mag,y:inp.jy/mag,a:u};}
    else if(L.ov&&L.ov.a===u&&L.t-L.ov.t<.22&&canC&&u===car){u.gx=u.x+L.ov.x*4;u.gy=u.y+L.ov.y*4;u.sp=1;} // a brief lift of the thumb does not yank him back
    else if(u===q&&ball==='qb'&&!run)pocket(u,DF);
    if(u===car&&L.hand===1&&(mag>.18||u.x>M.los+1))L.hand=2;
    u.dash=inp.dash&&u.sta>2&&(u===car&&ball==='run'||u.side==='D');}
  // ---- blocking ----
  O.forEach(b=>{if(b===car||b.eng||b.cd>0||b.stun||(ball==='air')&&b.role!=='OL'&&b.rt!=='block')return;if(b.role!=='OL'&&b.rt!=='block'&&ball!=='run')return;
    const d=nearest(b,DF.filter(d=>!d.eng&&!d.imm&&!d.stun&&!d.dive));if(d&&dist(b,d)<1.15&&!(car&&dist(d,car)<1.1&&ball==='run'&&b.role!=='OL')){b.eng=d;d.eng=b;d.et=0;if(!run&&d.qk==null)d.qk=R()<(M.pos===1&&!M.auto?dz().quick:ez().quick)*Math.exp((eff(d,'skl')-eff(b,'skl'))/18)*(has(d.p,'Wrecker')?2:1)*(has(b.p,'Brick Wall')?.3:1);}});
  DF.forEach(d=>{const b=d.eng;if(!b)return;d.et+=dt;if(b.stun||dist(b,d)>1.9){d.eng=b.eng=null;return;}
    const adv=(eff(d,'pow')*.5+eff(d,'skl')*.5)-blk(b)-(b.role==='OL'?6:b.role==='T'?(has(b.p,'Sixth Lineman')?6:-2):-8);
    let rate=(run?.38:.27)*Math.exp(adv/24);if(!run)rate*=ez().rush*(call2()&&L.play.pa?Math.max(.5,2.1-bite()):1);if(has(b.p,'Brick Wall'))rate*=.55;if(has(d.p,'Wrecker'))rate*=1.7;if(O.some(o=>o!==b&&o.role==='OL'&&!o.eng&&dist(o,d)<1.8))rate*=.45;
    const c=car||q;const ux=c.x-d.x,uy=c.y-d.y,ul=Math.hypot(ux,uy)||1;let psh=cl(.55+adv*.018,-.5,1.7);if(run||ball==='run')psh=cl(-1.6+adv*.02-(L.play.sneak&&M.bn[M.pos].sneak?1.2:0)-(has(b.p,'Road Grader')?.7:0),-2.6,.5);
    d.ex=ux/ul*psh;d.ey=uy/ul*psh*.6;
    if(d.et>.35&&R()<rate*dt||d.qk&&d.et>.3){d.qk=false;shed(d);}});
  // ---- movement ----
  A.forEach(a=>{let vx=0,vy=0;const m=topV(a)*(a.slow>0?.55:1);if(a.slow>0)a.slow-=dt;
    if(a.dive>0){a.dive-=dt;vx=a.dx*10.5;vy=a.dy*10.5;a.vx=vx;a.vy=vy;if(a.dive<=0){if(a.lay){a.lay=0;a.stun=Math.max(a.stun,.75);}else if(a===car){finish({t:'tackle',x:a.x});return;}if(a.side==='D'||!a.stun){a.big=0;a.stun=mine(a)?.5:.8;}}}
    else if(a.juke>0){a.juke-=dt;a.vx=a.dx*9.5+1.5*(a.side==='O'?1:-1);a.vy=a.dy*9.5;}
    else{if(!a.stun){const dx=a.gx-a.x,dy=a.gy-a.y,d=Math.hypot(dx,dy);if(d>.12){let s=m*a.sp*Math.min(1,d/.7)*(mine(a)?dz().spd:1)*(a.brst>L.t?1.16:1);if(a.dash){s*=1.2;a.sta-=dt*(has(a.p,'Jet')?22:42)*(a.user&&rel('boots')?.6:1);}vx=dx/d*s;vy=dy/d*s;}}
      if(!a.dash)a.sta=Math.min(100,a.sta+dt*7);
      if(a.eng){if(a.side==='D'){vx=a.ex;vy=a.ey;}else{const d=a.eng;vx=(d.x-a.x-(d.x>(car||q).x?.85:-.85))*6+d.vx;vy=(d.y-a.y)*5+d.vy;}a.vx=vx;a.vy=vy;}
      else{const ac=(17+eff(a,'spd')*.13+(a.side==='O'&&a.wp?5:0))*dt,ex=vx-a.vx,ey=vy-a.vy,e=Math.hypot(ex,ey);const k=e>ac?ac/e:1;a.vx+=ex*k;a.vy+=ey*k;}}
    a.x+=a.vx*dt;a.y+=a.vy*dt;const s=Math.hypot(a.vx,a.vy);a.an+=s*dt*2.1;if(Math.abs(a.vx)>.6)a.face=Math.sign(a.vx);if(a!==car){a.y=cl(a.y,.2,FW-.2);a.x=cl(a.x,-9.8,109.8);}});
  if(L.st==='dead')return;
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<.6&&d2>1e-4&&!a.stun&&!b.stun){const d=Math.sqrt(d2),k=(.775-d)/2/d;if((a===car||b===car)&&a.side!==b.side)continue;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;}}
  L.ht=(L.ht||0)+dt;if(L.ht>.033){L.ht=0;L.rec.forEach(r=>{r.hist.push({x:r.x,y:r.y});if(r.hist.length>30)r.hist.shift();});}
  // ---- ball ----
  if(L.st==='air'){stepAir(dt,DF);return;}
  if(!L.car)return;const c=L.car;L.ball.x=c.x+c.face*.35;L.ball.y=c.y;L.ball.z=.9;
  if(c.y<.1||c.y>FW-.1){finish({t:c===q&&c.x<M.los?'sack':'oob',x:c.x});return;}
  if(c.x>=100&&L.st==='run'){finish({t:'td',x:100});return;}
  if(c.x<-9.5){finish({t:'tackle',x:c.x});return;}
  // ---- tackles ----
  for(const d of DF){const my=mine(d),r=d.dive>0?(my?1.75:1.35):my?1.1:.95;if(d.stun||d.cd>0||(d.eng&&dist(d,c)>.8)||dist(d,c)>r)continue;
    let p=(run&&c.x<M.los+4?.54:run?.74:.85)-(arc()?.07:0)+((eff(d,'pow')+eff(d,'skl'))-hold(c))/330;const sf=d.eng||c.stun||c.dive>0?0:stiff(c);if(run&&c.x<M.los+4)p*=ez().run*(call2()&&runFront()?CALL.front:1);if(d.eng)p*=.45;if(c===q&&L.st==='qb')p+=.18-(has(q.p,'Houdini')?.3:0);if(has(c.p,'Bulldozer'))p-=.16;if(has(d.p,'Hunter'))p+=.13;if(d.dive>0)p+=.12;if(my)p+=dz().hit-(d.big?.1:0);if(c.juke>0||c.jm>L.t)p*=has(c.p,'Ankle Breaker')||(!c.user&&foe('juke'))||(c.user&&rel('cleats'))?.1:.32;
    const gang=DF.some(o=>o!==d&&!o.stun&&dist(o,c)<1.5);if(gang)p+=.15;if(c.stun>0)p=1;p+=.055;const arm=R()<sf*(gang?.4:1);
    if(!arm&&R()<p){burst(c.x,c.y,8,'#d9e6c8');const fum=R()<(.008+(M.wx.t==='rain'?.006:0)+(has(d.p,'Enforcer')?.03:0)+(d.big?.09:0))*(foe('butter')?5:1)*(!c.user&&rel('butter')?6:1);stat(d,'tk',1);sfx('hit');if(fum){finish({t:'fum',x:c.x,by:d});return;}const sk=c===q&&c.x<M.los&&!run;if(sk)stat(d,'sk',1);if(d.big||my&&sk)addTxt(d,sk?'Sack!':'Big hit!','#ffd84a');const fwd=sk||c.vx<1?0:cl(.7+c.vx*.1+(eff(c,'pow')-eff(d,'pow'))*.035-(c.slow>0?.3:0),0,2.4);finish({t:c.x+fwd>=100&&!sk?'td':sk?'sack':'tackle',x:Math.min(100,c.x+fwd),by:d});return;}
    d.stun=.7;d.cd=.9;const jk=c.juke>0||c.jm>L.t;if(!(c.juke>0))c.slow=arm&&!jk?.12:.28;addTxt(c,jk?'Juked!':arm?'Stiff arm!':'Broken tackle!','#ffd84a');sfx('brk');stat(c,'bt',1);}
  if(L.t>14&&L.st==='qb'){finish({t:'sack',x:c.x});}
}
// Puts you on the defender who can matter: at the throw, and when the runner has left your man behind.
function autoSwitch(){if(M.pos!==1||M.auto||!L.me||!G.opt.asw||L.sw>L.t)return;const n=betterMan();if(n){takeOver(n);L.sw=L.t+1.1;}}
// Every switch goes through here, so it always looks, sounds and feels the same.
function takeOver(n){const u=L.me;if(!n||n===u)return;L.me=n;L.swt=L.t;L.swf=u?{x:u.x,y:u.y}:null;L.sw=L.t+1.5;L.gr={t:L.t+.35,x:inp?inp.jx:0,y:inp?inp.jy:0};sfx('switch');}
// Tap: the free defender who can reach the play first, never the one you already have.
function tapMan(){const g=L.air,c=L.car,cost=a=>L.st==='air'?Math.hypot(a.x-g.tx,a.y-g.ty)-topV(a)*(g.T-g.t):c?dist(a,c)+(a.x<c.x-.5?5:0):0;return L.ag.filter(a=>a.side==='D'&&a!==L.me&&!a.eng&&!a.stun).sort((a,b)=>cost(a)-cost(b))[0];}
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
function shed(d){const b=d.eng;if(!b)return;d.eng=null;b.eng=null;b.cd=1.3;d.imm=1.2;b.slow=.5;}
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
    if(b){a.gx=b.x+(c.x-b.x)*.28;a.gy=b.y+(c.y-b.y)*.28;a.sp=1;}else if(a.role==='OL'){a.gx=M.los-2;a.gy=a.y;a.sp=.5;}else{a.gx=M.los-2.5;a.gy=CY+(a.y>CY?2.5:-2.5);}return;}
  const cand=DF.filter(d=>!d.eng&&!d.stun&&d.x>c.x-1.5);let b=null,bs=1e9;const hy=ball==='run'&&car&&car.x>M.los?car.y:CY+(L.play.hole||0)*L.flip;cand.forEach(d=>{if(L.ag.some(o=>o!==a&&o.bk===d&&o.side==='O'&&!o.eng&&dist(o,d)<dist(a,d)))return;const s=dist(a,d)+Math.abs(d.y-hy)*.35+(d.x<a.x-1?3:0);if(s<bs){bs=s;b=d;}});a.bk=b;
  if(b&&bs<16){a.gx=b.x;a.gy=b.y;a.sp=.95;}else{a.gx=a.x+3;a.gy=a.y+(hy-a.y)*.3;a.sp=.8;}}
function pursue(a,c,k){if(!c)return;const v=topV(a),d=dist(a,c);const T=Math.min(1.6,d/(v+2));a.gx=c.x+c.vx*T*.85;a.gy=cl(c.y+c.vy*T*.75,.3,FW-.3);a.sp=k*(c.x>M.los+11?1.07:1)*(call2()&&c.x>M.los+(L.dp.n==='Zero Blitz'?1:6)?(L.dp.n==='Zero Blitz'?.86:CALL.chase):1);if(d>9&&a.p.pos==='S'&&a.x>c.x)a.gx=Math.max(a.gx,c.x+4);
  if(d<2.4&&!a.eng&&!a.dive&&a!==L.me&&a.x<c.x-.8&&R()<.02&&d>1.2){lunge(a,c);}}
function lunge(a,c){const dx=c.x+c.vx*.2-a.x,dy=c.y+c.vy*.2-a.y,d=Math.hypot(dx,dy)||1;a.dx=dx/d;a.dy=dy/d;a.dive=.24;}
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
  if(a!==L.me||M.auto){const n=nearest(a,DF.filter(d=>!d.stun&&!d.eng));if(n&&dist(n,a)<1.9&&a.jcd<=0&&R()<eff(a,'skl')*.0011)juke(a,a.y<n.y?-1:1);a.dash=a.sta>30&&n&&dist(n,a)<6&&a.x>M.los&&(a.dash||a.sta>60);}
}
function juke(a,dir){if(a.jcd>0||a.dive>0||a.stun||a.sta<8)return;a.juke=.2;a.jm=L.t+.34;a.jcd=.95;a.sta-=a.user&&rel('cleats')?4:12;a.dx=0;a.dy=dir;sfx('juke');}
function doDive(a,jx,jy){if(a.dive>0||a.stun)return;const m=Math.hypot(jx,jy);if(a.side==='O'){a.dx=m>.2?jx/m:1;a.dy=m>.2?jy/m:0;a.dive=.24;}else{const c=L.car;a.big=a.dash&&c&&L.st==='run'?1:0;if(c&&dist(a,c)<4.5)lunge(a,c);else{a.dx=m>.2?jx/m:a.face;a.dy=m>.2?jy/m:0;a.dive=.24;}}sfx('juke');}
function rushMove(d,kind){if(!d.eng||d.mc>L.t)return false;d.mc=L.t+.5;d.tr=(d.tr||0)+1;const b=d.eng;const k=kind==='swim'?eff(d,'skl')-eff(b,'skl'):eff(d,'pow')-eff(b,'pow');if(R()<cl(.27+dz().move+k*.011+Math.min(.24,(d.tr-1)*.12)+(has(d.p,'Wrecker')?.15:0)-(has(b.p,'Brick Wall')?.15:0),.08,.9)){shed(d);d.tr=0;d.brst=L.t+1.1;if(kind==='bull'){b.stun=.7;}addTxt(d,kind==='swim'?'Swim move!':'Bull rush!','#ffd84a');sfx('hit');return true;}addTxt(d,'Stuffed','#fff');return false;}

function stepAir(dt,DF){const g=L.air;g.t+=dt;const k=Math.min(1,g.t/g.T);L.ball.x=g.x0+(g.tx-g.x0)*k;L.ball.y=g.y0+(g.ty-g.y0)*k;L.ball.z=1.5+(1-1.5)*k+4*g.pk*k*(1-k);
  if(L.ball.z<2.3&&k<.88&&k>.03)for(const d of DF){if(g.tip[d.p.id]||d.stun||Math.hypot(d.x-L.ball.x,d.y-L.ball.y)>.75)continue;g.tip[d.p.id]=1;const c=k<.25?.1+(has(d.p,'Swatter')?.2:0):.2+eff(d,'skl')*.0025;if(d.eng&&R()>.35)continue;if(R()<c*(ez().cont*.5+.5)){if(k>.25&&R()<(.3+(has(d.p,'Ballhawk')?.25:0))*ez().int){finish({t:'int',x:d.x,by:d});return;}addTxt(d,'Batted!');stat(d,'pd',1);finish({t:'inc',x:g.tx});return;}}
  if(k<1)return;
  const out=g.tx>110||g.ty<0||g.ty>FW||g.tx<-10;const rs=L.rec.filter(r=>!r.stun&&Math.hypot(r.x-g.tx,r.y-g.ty)<(r.lay?1.7:1.35));const r=nearest({x:g.tx,y:g.ty},rs);const ds=DF.filter(d=>!d.stun&&!d.eng);const d=nearest({x:g.tx,y:g.ty},ds);const dd=d?Math.hypot(d.x-g.tx,d.y-g.ty):9;
  if(out){finish({t:'inc',x:g.tx});return;}
  if(ballSkill(r))return;
  if(r){const dr=Math.hypot(r.x-g.tx,r.y-g.ty),lay=r.lay,v=Math.hypot(r.vx,r.vy)/topV(r),up=r.vx>-1.5;
    let p=CATCH.base+ez().hands+eff(r,'skl')*CATCH.hands-Math.max(0,g.d-12)*CATCH.deep-(lay?CATCH.dive-(eff(r,'skl')-70)*.006:Math.max(0,dr-.5)*CATCH.reach)-(M.wx.t==='rain'?.05:M.wx.t==='snow'?.07:0);const cont=dd<1.7;const st=has(r.p,'Sticky Hands')||has(r.p,'Mismatch');
    if(cont)p-=(.52-dd*.12)*ez().cont*(1+(eff(d,'skl')-eff(r,'skl'))*.02)*(st?.55:1)-(eff(r,'pow')-eff(d,'pow'))*CATCH.str;
    if(L.bump&&L.bump.r===r)p-=.16*L.bump.pw;
    if(R()<Math.min(.985,p)){const how=lay?'dive':v>.72&&up?'stride':'stop';L.st='run';L.car=r;L.hand=2;L.cont=cont;L.caught=r;L.how=how;L.cx=r.x;
      if(lay){r.lay=0;r.dive=0;r.stun=.75;r.vx*=.3;r.vy*=.3;}else r.slow=how==='stride'?0:.5; // led perfectly he never breaks stride, a dive puts him on the ground until he gets up
      stat(L.qb,'cmp',1);stat(r,'rec',1);r.wp=null;r.imm=0;if(d&&cont)d.cd=.12;if(L.me===L.qb)L.me=r;sfx('catch');addTxt(r,lay?'Diving catch!':cont?'Contested catch!':how==='stride'?'In stride!':'Caught',lay||cont?'#ffd84a':how==='stride'?'#8fe388':'#fff');return;}
    if(cont&&R()<(.2+(has(d.p,'Ballhawk')?.15:0)+(g.lob?.06:0))*ez().int){finish({t:'int',x:d.x,by:d});return;}
    if(cont)stat(d,'pd',1);finish({t:'inc',x:g.tx,drop:!cont,broke:cont});return;}
  if(dd<1.5&&R()<(.5+(has(d.p,'Ballhawk')?.2:0))*ez().int){finish({t:'int',x:d.x,by:d});return;}
  finish({t:'inc',x:g.tx});}
// Pick or swat: press as the ring closes on the ball. A pick is the gamble, a swat is the safe play. Miss a pick and he runs free.
function playBall(u,kind){const g=L.air;if(!g||u.ply||u.stun||u.eng)return;const left=g.T-g.t,dx=g.tx-u.x,dy=g.ty-u.y,d=Math.hypot(dx,dy);if(left>=.5){if(g.t>.3&&!(u.wt>L.t)){u.wt=L.t+.4;addTxt(u,'Wait for it','#fff');}return;}u.ply={kind,left,ok:true};if(d>.3){u.dx=dx/d;u.dy=dy/d;u.dive=Math.min(.24,Math.max(.08,d/10.5));}addTxt(u,kind==='pick'?'Going for it!':'Swat!','#fff');sfx('juke');}
function ballSkill(r){const u=L.me;if(!u||!mine(u)||!u.ply)return false;const g=L.air,d=Math.hypot(u.x-g.tx,u.y-g.ty),y=u.ply;if(!y.ok||d>2.1){if(r){u.stun=Math.max(u.stun,.7);u.burn=1;}return false;}
  const sk=(eff(u,'skl')-(r?eff(r,'skl'):60))*.006,tm=y.left<.28?.08:0,near=cl((1.2-d)*.14,-.12,.14),bh=has(u.p,'Ballhawk')?.15:0;
  if(y.kind==='pick'){if(R()<cl((r?.17:.55)+dz().pick+sk+tm+near+bh,.08,.92)){finish({t:'int',x:u.x,by:u});return true;}if(r){u.stun=.7;u.burn=1;}return false;}
  if(R()<cl(.56+dz().swat+sk+tm+near,.2,.95)){addTxt(u,'Swatted!','#ffd84a');stat(u,'pd',1);finish({t:'inc',x:g.tx,broke:!!r});return true;}return false;}
function burst(x,y,n,c){for(let i=0;i<n;i++)L.parts.push({x,y,vx:gs()*3,vy:gs()*3,t:.5,c});}

// ---- result of a play ----
function finish(r){if(L.st==='dead')return;const c=L.car;L.st='dead';L.res=r;L.dt=0;const g=Math.round(r.x-M.los);const o=M.pos,nm=a=>a?a.p.n.split(' ').slice(1).join(' '):'';let b='',s='';
  const yd=n=>(n>0?'+':'')+n+' yards';
  if(r.t==='td'||r.t==='tackle'||r.t==='oob'||r.t==='sack'||r.t==='fum'){
    const G_=r.t==='td'?100-M.los:g;
    if(L.caught){stat(L.qb,'py',G_);stat(c,'recy',G_);if(r.t==='td'){stat(L.qb,'ptd',1);stat(c,'rctd',1);}M.stats[o*2]+=G_;}
    else if(r.t!=='sack'&&c){stat(c,'car',1);stat(c,'ry',G_);if(r.t==='td')stat(c,'rtd',1);M.stats[o*2+1]+=G_;}
    if(r.t==='sack')M.stats[o*2]+=g;}
  let clockStops=true;
  if(r.t==='td'){b='Touchdown!';s=nm(c)+', '+(100-Math.round(M.los))+' yards';sfx('td');}
  else if(r.t==='int'){b='Intercepted';s=nm(r.by);stat(L.qb,'int',1);stat(r.by,'di',1);sfx('bad');}
  else if(r.t==='fum'){b='Fumble!';s=nm(r.by)+' forces it and the defense recovers';stat(r.by,'ff',1);sfx('bad');}
  else if(r.t==='inc'){b=r.drop?'Dropped':r.broke?'Broken up':'Incomplete';sfx('whistle');}
  else if(r.t==='sack'){b='Sack';s=(r.by?nm(r.by)+', ':'')+yd(g);clockStops=false;sfx('whistle');}
  else{b=yd(g);s=nm(c)+(r.t==='oob'?', out of bounds':'');clockStops=r.t==='oob';sfx('whistle');}
  if(['td','int','sack'].includes(r.t)||(r.t!=='inc'&&g>=15)){const h=r.t==='td'||g>=15?c:r.by;if(h&&!h.p.fill)M.hot[h.p.id]=6;const os=r.t==='td'||g>=15?o:1-o;M.mom=cl(M.mom+(os?-1:1),-4,4);}
  const po=pm(o),pd=pm(1-o),z=R();
  if(L.fp&&!(L.bump&&L.bump.flag&&L.fp.side==='D'))L.flag=L.fp; // seen before the snap: offside or an illegal shift
  else if(L.bump&&L.bump.flag)L.flag={side:'D',n:'Pass interference',x:cl(L.bump.x,M.los+1,99),spot:1};
  else if((G.opt.flags||foe('refs')||rel('ref'))&&r.t!=='int'&&r.t!=='fum'){if(r.t==='inc'&&r.broke&&R()<.1*pd)L.flag={side:'D',n:'Pass interference',x:cl(r.x,M.los+1,99),spot:1};
    else if(z<.03*po)L.flag={side:'O',n:'Holding',y:10};else if(z<.03*po+.012*pd)L.flag={side:'D',n:'Defensive holding',y:5,auto:1};else if(z>1-.012*pd&&(r.t==='tackle'||r.t==='sack'))L.flag={side:'D',n:'Facemask',y:15,post:1};}
  // close calls the user may challenge: only ones that went against the user
  if(G.opt.flags&&!L.flag&&!M.pat){let k='';if(o===0&&r.t==='inc'&&r.broke&&R()<.4)k='catch';else if(o===0&&r.t==='fum')k='fumble';else if(o===1&&L.caught&&L.cont&&r.t!=='fum'&&R()<.45)k='drop';if(k){const good=R()<.45;L.rev={k,gap:(good?1:-1)*(1+R()*7),good};}}
  if(L.flag)s=(s?s+'. ':'')+'Flag: '+L.flag.n+' on the '+(L.flag.side==='O'?'offense':'defense');
  // injuries
  if(c&&['tackle','sack','fum'].includes(r.t)&&!c.p.fill&&G.opt.inj&&R()<.009*hurtRisk(c.p)*(o===0?1-.15*G.fac.med:1)){hurtP(c.p);s+='. '+nm(c)+' is hurt: '+c.p.it.toLowerCase()+', out '+c.p.inj+' wk';}
  if(r.by&&!r.by.p.fill&&G.opt.inj&&R()<.003*hurtRisk(r.by.p)*(r.by.user?1-.15*G.fac.med:1)){hurtP(r.by.p);s+='. '+nm(r.by)+' is shaken up: '+r.by.p.it.toLowerCase();}
  M.stop=clockStops;M.ban=[b,s];M.log.unshift((o?TEAMS[M.opp].a:TEAMS[G.me].a)+': '+L.play.n+', '+b+(s?' ('+s+')':''));}
// moves the game on after a dead play. returns nothing; sets M.phase
const pm=i=>(1+(M.bn[i].pen||0))*(i===0&&foe('refs')?3:1)*(i===1&&rel('ref')?4:1);
// odds: how often a play with motion uses it. set: how long the offense must stand still after a shift. fs, jump: chance per snap that a lineman flinches or a defender jumps.
// late: chance one defender is slow to react to an audible, learn: how much each audible in the same down or game sharpens the defense, cpu: how often the computer's quarterback audibles
const PRE={odds:.65,set:.45,fs:.018,jump:.032,late:.4,again:.55,learn:.22,cpu:.1};
// who twitches on this snap, if anyone. n: audibles already called on this down, each makes the line likelier to flinch
function presnap(n){if(!G.opt.flags&&!foe('refs')&&!rel('ref'))return null;const o=M.pos,l=R(),fs=PRE.fs*pm(o)+loudFor(o)*.03+(n||0)*.02,of=PRE.jump*pm(1-o)+loudFor(1-o)*.012;
  if(l<fs)return{side:'O',n:'False start',y:5};if(l<fs+of)return{side:'D',n:'Offside',y:5};return null;}
function markOff(f){const x=M.los;if(f.side==='O')M.los=x-Math.min(f.y,x/2);else M.los=x+Math.min(f.y,(100-x)/2);if(M.pat)return;if(f.auto||M.los>=M.ltg-.05)firstTen();}
function applyFlag(){const r=L.res,f=L.flag;if(!f.post&&L.keep){M.stats=L.keep.s;L.keep.p.forEach(([p,s,g])=>{p.st=JSON.parse(s);if(g)p.gm=JSON.parse(g);else delete p.gm;});}L=null;M.run=0;if(f.spot){M.los=f.x;if(!M.pat)firstTen();}else if(f.post){M.los=r.x+Math.min(15,(100-r.x)/2);if(!M.pat)firstTen();}else markOff(f);M.ban=[f.n,'on the '+(f.side==='O'?'offense':'defense')];checkQ();}
function cpuFlag(f){const r=L.res;if((r.t==='int'||r.t==='fum')&&!f.spot)return f.side==='D';const g=r.t==='inc'?0:r.x-M.los,first=r.x>=M.ltg&&r.t!=='inc';if(f.side==='D')return r.t!=='td'&&(f.spot&&(['inc','int','fum'].includes(r.t)||r.x<f.x)||f.post||!first&&g<f.y+3||f.auto&&!first);return r.t==='td'||first||g>2||(M.down<3&&r.t!=='sack');}
function overturn(){const r=L.res,k=L.rev.k;if(k==='catch'){L.caught=L.tgt;stat(L.qb,'cmp',1);const x=cl(L.air.tx,-9,110);if(L.tgt){stat(L.tgt,'rec',1);stat(L.tgt,'recy',Math.round(x-M.los));stat(L.qb,'py',Math.round(x-M.los));M.stats[M.pos*2]+=Math.round(x-M.los);if(x>=100){stat(L.qb,'ptd',1);stat(L.tgt,'rctd',1);}}L.res=x>=100?{t:'td',x:100}:{t:'tackle',x};}else if(k==='fumble')L.res={t:'tackle',x:r.x};else{const y=Math.round(r.x-M.los),c=L.caught;stat(L.qb,'cmp',-1);stat(c,'rec',-1);stat(c,'recy',-y);stat(L.qb,'py',-y);M.stats[M.pos*2]-=y;if(r.t==='td'){stat(L.qb,'ptd',-1);stat(c,'rctd',-1);}L.res={t:'inc',x:r.x};}M.stop=L.res.t!=='tackle';L.rev=null;}
function advance(){if(L.flag){const f=L.flag;if(f.dec==null){if((f.side==='O'?1-M.pos:M.pos)===0&&!M.auto||call2()){M.phase='flag';return;}f.dec=cpuFlag(f);}if(f.dec){applyFlag();return;}}
  const r=L.res,o=M.pos;L=null;const pt=M.pat;M.run=M.stop?0:1;
  if(pt){M.pat=0;if(r.t==='td')M.sc[o]+=2;M.ban=null;kickoff(o);return;}
  if(r.t==='td'){score(o,o===0&&rel('coupon')?8:6);if(otWon(o)){M.run=0;M.phase='final';return;}M.pat=1;M.phase='pat';M.run=0;return;}
  if(r.t==='int'||r.t==='fum'){let x=100-r.x;if(r.t==='int')x+=ri(0,14);if(x<=0)x=20;turn(cl(x,1,99));return;}
  const nx=r.t==='inc'?M.los:cl(r.x,-9,99.4);
  if(nx<=0){score(1-o,2);M.ban=['Safety',''];turnTo(1-o,ri(30,42));return;}
  M.los=nx;if(M.los>=M.ltg-.05)firstTen();else if(++M.down>(M.pos===0&&rel('fifth')?5:4)){turn(100-M.los);return;}
  checkQ();}
function turn(x){M.run=0;turnTo(1-M.pos,x);}
function turnTo(s,x){if(M.ot)M.otp=(M.otp||0)+1;M.pos=s;M.los=cl(x,1,99);firstTen();checkQ();}
function score(s,n){M.sc[s]+=n;}
// Two players, one phone: both only play offense, so the player holding the phone is always side 0.
const h2h=()=>!!G&&G.mode==='h2h';
// Play calling duel: both players only pick plays. Side 0 is whoever is choosing, then the offense once the play runs. Neither side gets difficulty help.
const call2=()=>h2h()&&!!G.opt.call;
function swapSides(){const f=(a,i,j)=>{const t=a[i];a[i]=a[j];a[j]=t;};const m=G.me;G.me=M.opp;M.opp=m;f(M.sc,0,1);f(M.to,0,1);f(M.bn,0,1);f(M.clim,0,1);f(M.edge,0,1);f(M.stats,0,2);f(M.stats,1,3);M.first=1-M.first;M.pos=1-M.pos;if(M.home<2)M.home=1-M.home;if(M.hs>=0)M.hs=1-M.hs;M.mom=-M.mom;const c=M.ch;M.ch=M.ch2==null?2:M.ch2;M.ch2=c;M.who=3-M.who;const d=G.opt.diff;G.opt.diff=G.opt.diff2;G.opt.diff2=d;}
// Overtime is next score wins, except head to head, where each player gets a turn first.
const otWon=o=>M.ot&&M.sc[0]!==M.sc[1]&&(!h2h()||(M.otp||0)>=2||(M.otp||0)===1&&o!=null&&M.sc[o]>M.sc[1-o]);
function kickoff(o,onside){M.run=0;if(o===0&&onside===undefined&&!M.auto&&M.clk>0&&(M.q>=4||M.sc[1]-M.sc[0]>=8)&&!otWon(o)){M.phase='kchoice';return;}if(o===1&&M.q===4&&M.sc[1]<M.sc[0]&&M.clk<G.opt.ql*.35&&!onside)onside=.14;M.phase='call';if(otWon(o)){M.phase='final';return;}if(onside&&R()<onside){M.ban=['Onside recovered!',''];turnTo(o,ri(46,54));return;}turnTo(1-o,onside?ri(54,62):R()<.02?ri(55,80):ri(18,34)+(M.bn[1-o].ret||0));}
function checkQ(){if(M.phase==='final')return;M.phase='call';if(M.pat)return;if(otWon()){M.phase='final';return;}if(M.clk>0)return;endQ();}
function endQ(){M.run=0;if(h2h()&&M.ot&&M.sc[0]!==M.sc[1]&&!otWon()){M.clk=G.opt.ql;M.phase='call';return;}M.q++;M.clk=G.opt.ql;if(M.q===3){M.pos=1-M.first;M.los=ri(20,32);firstTen();M.to=[3,3];M.half=1;[0,1].forEach(s=>teamOf(s).ros.forEach(p=>p.en=Math.min(100,p.en+35)));M.note='Halftime';}
  else if(M.q>4){if(M.sc[0]===M.sc[1]){M.ot=1;M.pos=ri(0,1);M.los=ri(22,32);firstTen();M.note='Overtime, next score wins';}else{M.phase='final';return;}}else M.note='End of quarter '+(M.q-1);M.phase='call';}
const RUNOFF={hurry:6,normal:16,milk:30};
function runoff(tempo){M.tempo=tempo;if(!M.run)return true;M.run=0;const s=RUNOFF[tempo]*G.opt.ql/150*(arc()?.35:1);M.clk-=s;if(M.clk<=0){M.clk=0;endQ();return false;}return true;}
// ---- CPU brains ----
function cpuOff(){const x=cpuOff0(),sc=OSCH[teamOf(M.pos).os].p;if(M.ltg-M.los>2&&M.los<92&&R()<.55){const l=PLAYS.filter(p=>sc.includes(p.n)&&!!p.run===!!x.run);if(l.length)return pick(l);}return x;}
function cpuOff0(){const tg=M.ltg-M.los,d=M.down,late=M.q===4&&M.sc[M.pos]<M.sc[1-M.pos]&&M.clk<60;let pr=.44;if(d===1)pr=.5;if(d>=2&&tg<=3)pr=.62;if(d>=3&&tg>4)pr=.12;if(late)pr=.05;if(M.los>95)pr=.6;const run=R()<pr;
  let l=PLAYS.filter(p=>!!p.run===run);if(run){if(tg>2)l=l.filter(p=>!p.sneak&&p.tag!=='Trick play'&&p.n!=='Goal Line Dive');else if(R()<.5)l=l.filter(p=>p.f==='Heavy'||p.f==='IForm');}else{if(tg>12)l=l.filter(p=>!['Quick','Safe','Beats blitz'].includes(p.tag));if(M.los>88)l=l.filter(p=>p.n!=='Four Verts');}return pick(l);}
function cpuTempo(){const s=M.pos,df=M.sc[s]-M.sc[1-s],late=(M.q===4||M.q===2)&&M.clk<G.opt.ql*.45;return late&&(df<0||M.q===2)?'hurry':M.q===4&&df>0&&M.clk<G.opt.ql*.6?'milk':'normal';}
function cpuDef(){const x=cpuDef0(),sc=DSCH[teamOf(1-M.pos).ds].p;if(M.ltg-M.los>2&&M.los<96&&R()<.5)return pick(DPLAYS.filter(p=>sc.includes(p.n)&&p.f!=='Goal line'));return x;}
function cpuDef0(){const tg=M.ltg-M.los,d=M.down;let l=DPLAYS.filter(p=>p.f!=='Goal line');if(tg<=2||M.los>96)l=DPLAYS.filter(p=>p.f==='Goal line'||p.f==='4-3');else if(d>=3&&tg>6)l=DPLAYS.filter(p=>p.f==='Nickel'||p.n==='Edge Blitz');if(tg>15)l=l.filter(p=>p.n!=='Zero Blitz');return pick(l);}
function fourth(s){const fg=100-M.los+17,tg=M.ltg-M.los,df=M.sc[s]-M.sc[1-s],late=M.q>=4&&M.clk<70;if(late&&df<0&&(df<-3||fg>58))return'go';if(fg<=54)return tg<1.2&&R()<.3&&!late?'go':'fg';if(tg<1.6&&M.los>48&&R()<.5)return'go';return'punt';}
function punt(){const s=M.pos,t=teamOf(s),p=depth(t,'P')[0]||filler('P');let y=36+p.pow*.13+gs()*5-ri(0,7);y+=M.bn[s].punt||0;if(M.std==='alt')y*=1.08;let x=M.los+y;if(x>=100)x=has(p,'Coffin Corner')||R()<p.skl*.004?ri(90,97):80;M.ban=['Punt',Math.round(x-M.los)+' yards'];M.clk=Math.max(0,M.clk-6);turn(100-x);}
function fgP(dst,p){return cl(1.12-Math.pow(dst/68,3)*1.05+(p.pow+p.skl-140)*.004,.02,.98);}
function cpuKick(pat){const s=M.pos,k=depth(teamOf(s),'K')[0]||filler('K'),dst=pat?33:Math.round(100-M.los+17),ok=R()>=(M.bn[1-s].blk||0)*.15&&R()<fgP(dst*(1-(M.bn[s].leg||0)-(M.std==='alt'?.08:0)-(has(k,'Big Leg')?.05:0)),k);if(!pat)M.clk=Math.max(0,M.clk-5);kickDone(ok,pat,dst);return ok;}
function kickDone(ok,pat,dst,why){const s=M.pos;if(pat){M.pat=0;if(ok)score(s,1);M.ban=[ok?'Extra point good':'Extra point missed',why||''];M.phase='call';kickoff(s);}
  else{M.ban=[ok?dst+'-yard field goal good':'No good from '+dst,why||''];if(ok){score(s,3);kickoff(s);}else turn(Math.max(20,100-M.los+7));}}
function cpuPat(){const s=M.pos,df=M.sc[s]-M.sc[1-s];if(M.q>=4&&(df===-2||df===-5||df===1)){M.pat=1;twoPt();return;}cpuKick(true);}
function twoPt(){M.los=98;M.down=4;M.ltg=100;M.phase='call';}
const NEED0=4.5;
// QB decision for CPU and autoplay
function qbAI(dt){const q=L.qb;if(L.st!=='qb'||L.play.run)return;L.qt=(L.qt||0)-dt;if(L.qt>0||L.t<1.25+(call2()&&L.play.pa?CALL.late:0))return;L.qt=.14;
  const DF=L.ag.filter(a=>a.side==='D');const pr=Math.min(...DF.filter(d=>!d.eng&&!d.stun).map(d=>dist(d,q)),9);const iq=eff(q,'iq');let best=null,bs=-9;
  // reads: he works through his receivers one at a time, faster with a better football IQ
  if(!L.reads)L.reads=L.rec.filter(r=>r.wp&&r.rt!=='block').sort((a,b)=>(a.role==='R')-(b.role==='R')||R()-.5);const seen=1+Math.floor((L.t-1.05)/(.78-iq*.0045+(M.pos===1&&!M.auto?dz().read:0)));
  L.reads.slice(0,seen).forEach(r=>{let T=.5,w;for(let i=0;i<3;i++){w=predict(r,T);T=Math.hypot(w.x-q.x,w.y-q.y)/ballSpeed(q,false,10);}const d=Math.hypot(w.x-q.x,w.y-q.y);if(d>armMax(q)-2||w.x>108.5)return;const lob=d>24;if(lob){T=d/ballSpeed(q,true,d);w=predict(r,T);}
    let op=9;DF.forEach(e=>{const ed=Math.max(0,Math.hypot(e.x+e.vx*T*.85-w.x,e.y+e.vy*T*.85-w.y)-(e.stun||e.eng?0:Math.max(0,T-.45)*2));op=Math.min(op,ed);if(!lob){const ux=w.x-q.x,uy=w.y-q.y,k=((e.x-q.x)*ux+(e.y-q.y)*uy)/(d*d);if(k>.2&&k<.9){const o=Math.hypot(q.x+ux*k-e.x,q.y+uy*k-e.y);if(o<1.1)op-=1.6;}}});
    const s=Math.min(op,5)+Math.min(w.x-M.los,18)*.045-(w.x<M.los?1:0)+(w.x>=M.ltg?.6:0)+gs()*(1.1-iq*.009);if(s>bs){bs=s;best={w,lob};}});
  const need=NEED0-Math.max(0,L.t-1.2)*.55-(pr<1.8?.8:0);if(best&&bs>need)throwBall(best.w.x,best.w.y,best.lob);else if(L.t>4.2||pr<1.2){if(R()<.22&&best)throwBall(best.w.x,best.w.y,best.lob);else if(pr<1.2&&R()<.12)throwBall(Math.min(M.los+14,109),q.y>CY?FW+3:-3,true);}}
// fast sim of one possession, used by the Sim buttons
function simDrive(){if(M.pat){const s=M.pos,ok=R()<.48;if(ok)score(s,2);M.pat=0;M.ban=['Two-point try '+(ok?'good':'fails'),''];kickoff(s);return;}const s=M.pos,o_=teamOf(s),d_=teamOf(1-s),go=Math.round(100-M.los),pl=M.plan||[0,0],a=strength(teamOf(s)).o+(s?0:pl[0]),b=strength(teamOf(1-s)).d+(s?pl[1]:0);const e=cl(.36+(a-b+(s?(lvl('d')-1)*6:0))*.019+(M.los-25)*.0055,.05,.93);const r=R();M.pat=0;M.run=0;const use=ri(25,75)*G.opt.ql/150;const left=M.clk;M.clk=Math.max(0,M.clk-use);
  if(left<use*.35&&M.los<60){M.ban=['Clock runs out',''];M.clk=0;checkQ();return;}
  if(r<e*.62){driveStats(o_,d_,go,1);score(s,7);M.ban=['Touchdown drive',tn(s?M.opp:G.me)];kickoff(s);}else if(r<e){driveStats(o_,d_,Math.max(3,go-ri(8,34)),0);score(s,3);M.ban=['Field goal drive',tn(s?M.opp:G.me)];kickoff(s);}
  else{const to=R()<.25;driveStats(o_,d_,Math.min(go-1,ri(1,26)),0,to);M.ban=[to?'Turnover':'Punt','drive stalls'];turn(to?ri(25,60):cl(100-(M.los+ri(8,30)+38),8,45));}}
