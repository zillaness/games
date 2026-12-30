// ===================== DRAFT CLASSES: STARS, BUSTS, HIDDEN GEMS, SCOUTING REPORTS =====================
// Sam: some rookies are stars on day one, modeled on the real draft by position; the first pick is sometimes wrong; late gems blossom once they play. harness/classes.js measures it.
const CEIL=.1; // how fast a player grows once he is at his potential
// per class: players, then how many of each kind: star now, ready to start, a year away, project. Stars are shares: the number of stars is drawn first (STARS).
const CLS={QB:[9,.12,.3,1.2,1.6],RB:[13,.45,2,1.1,1],WR:[22,.5,2.4,4,3],TE:[9,.08,.5,2,1.5],OL:[27,.35,3,5,4],DL:[27,.35,2,4,5],LB:[15,.3,1.5,2.5,2],CB:[17,.2,1,3.5,3],S:[12,.2,1.3,2,1.2],DB:[29,.4,2.3,5.5,4.2],K:[2,0,.3,.3,0],P:[1,0,.2,.2,0]};
const STARS=[0,.2,.2,.25,.2,.1,.05]; // odds of a class with 1, 2, 3... stars. With one or two they are close to 99 (Sam).
const ODD={hype:2.5,gem:4}; // per class: overhyped names, and men who might be hidden gems
// Hidden gems (Sam): an ordinary rating with a standout Football IQ, which only scouting shows. He has to play before anyone knows.
// iq: the range, sure and per: the odds that he is real, from the lowest IQ and for each point above it. start: odds per start that it is settled, most: the start by which it always is
const PROVE={iq:[84,97],sure:.1,per:.05,start:.3,most:8};
// iq: how much higher than usual the Football IQ of a prospect with real room to grow is, or lower when he has none, before luck
const SMART={up:13,down:-5,luck:6};
const LEARN={iq:85,age:25,start:.04,star:85}; // a drafted player this smart and this young can develop a special skill by starting: odds per start
// scouting reports. inj, gam: how many of the best prospects carry the warning. bad: how often a warned one falls apart as a rookie (inj: injuries, div: diva, gam: a gamble). good: how often a gamble pays off. frag: extra injury risk
const RPT={inj:.1,gam:.1,other:.08,bad:{inj:.4,div:.3,gam:.45},good:.45,drop:8,rise:4,frag:2};
const count=e=>{const n=Math.floor(e);return n+(R()<e-n?1:0);};
const shiftAll=(p,n)=>{ATT.slice(0,4).forEach(a=>p[a]=cl(p[a]+n,30,99));calc(p);};
// moves Speed, Power and Skill until the usual formula gives this rating
// a quarterback mostly in Skill (Sam)
function fitTo(p,o){const l=p.pos==='QB'?['skl','pow','skl','spd','skl']:['spd','pow','skl'];for(let i=0;i<900;i++){calc(p);const d=o-p.ovr;if(!d)break;const k=l[i%l.length];p[k]=cl(p[k]+Math.sign(d),30,99);}}
// k: 0 star now, 1 ready, 2 a year away, 3 project, 4 depth, 5 overhyped, 6 might be a gem. few: a class with one or two stars
function mkProspect(pos,k,few){let o,t,so=null,see; // o, t: what he is. so, see: what the public thinks he is and could be
  if(k===0){o=few?ri(95,98):ri(82,87);t=few?99:o+ri(1,6);if(few)so=o-ri(0,16);see=few?Math.max(so,ri(90,99)):t;}
  else if(k===1){o=ri(75,80);t=o+ri(0,R()<.25?9:4);see=o+ri(2,7);}
  else if(k===2){o=ri(67,73);see=o+ri(9,15);t=R()<.45?see+ri(-3,2):o+ri(1,5);}
  else if(k===3){o=ri(56,64);see=o+ri(18,28);t=R()<.2?see+ri(-4,3):o+ri(3,10);}
  else if(k===4){o=cl(Math.round(60+gs()*4),50,69);see=o+ri(3,10);t=o+ri(1,8);}
  else if(k===5){o=ri(65,72);t=o+ri(1,5);so=ri(80,87);see=so+ri(3,8);}
  else{o=ri(60,68);t=see=o+ri(4,10);}
  const p=mkP(pos,o,ri(21,23),cl(t,o,99));p.y={};p.col=ri(0,COLS.length-1);
  if(k===6){p.iq=ri(...PROVE.iq);fitTo(p,o);p.gem=R()<PROVE.sure+(p.iq-PROVE.iq[0])*PROVE.per?ri(80,90):1;}
  // warnings. A diva is simply star power 72 or more, so that warning is always true. fate: what the rookie year does to him
  const top=k<2&&!few,w=R(),inj=G.opt.inj!==0;let bad=0;
  if(w<(k<2?RPT.inj:RPT.other)&&inj){p.frag=1;if(top)bad=RPT.bad.inj;}
  else if(k>0&&k<4&&w>1-RPT.gam*(k===1?1:1.5)||k===0&&top&&w>1-RPT.gam){p.gam=k<2?[p.ovr-RPT.drop,Math.min(99,Math.max(p.pot,p.ovr+6))]:[p.ovr+2,cl(see,p.ovr+6,99)];p.fate=R()<(k<2?RPT.good:k===2?.45:.35)?'up':k<2&&R()>=RPT.bad.gam/(1-RPT.good)?'':'gam';if(k>1)p.pot=Math.round((p.gam[0]+p.gam[1])/2);}
  if(top&&!p.gam&&!bad&&diva(p))bad=RPT.bad.div;if(bad&&R()<bad)p.fate=p.frag?'inj':'div';
  // Football IQ points to what he can become (Sam). Only scouting shows it, and it is a strong hint, not a promise.
  if(k>0&&k<4){const up=p.gam?p.fate==='up':k===1?p.pot-p.ovr>=5:p.pot-p.ovr>=8;p.iq=cl(Math.round(o+(up?SMART.up:SMART.down)+gs()*SMART.luck),30,99);fitTo(p,o);}
  p.err=Math.round((so!=null?so-p.ovr:0)+gs()*[2,5,6,7,6,2,3][k]);p.perr=Math.round(see-p.pot+gs()*6);p.sc=0;return p;}
const diva=p=>p.cha>=DIVA.star;
function mkClass(){G.cls=[];let z=R(),n=1;while(n<STARS.length-1&&(z-=STARS[n])>0)n++;
  const of=k=>k==='K'&&oneK()?CLS.K.map((x,i)=>x+CLS.P[i]):CLS[k]||[8,.2,1,2,2],kinds=[],few=n<3;for(let i=0;i<n;i++)kinds.push([wpick(POS.map(k=>[k,of(k)[1]])),0]);
  POS.forEach(k=>{const[size,,...q]=of(k),good=Math.exp(gs()*.35)*.94;let left=size-kinds.filter(x=>x[0]===k&&!x[1]).length;q.forEach((e,i)=>{const m=Math.min(left,count(e*good));left-=m;for(let j=0;j<m;j++)kinds.push([k,i+1]);});while(left-->0)kinds.push([k,4]);});
  [['hype',5],['gem',6]].forEach(([w,i])=>{for(let j=count(ODD[w]);j--;){const l=kinds.filter(x=>x[1]===4&&x[0]!=='K'&&x[0]!=='P');if(l.length)pick(l)[1]=i;}});
  G.cls=kinds.map(([k,i])=>mkProspect(k,i,few)).sort((a,b)=>pval(b,1)-pval(a,1));}
// ---- the rookie year: after every game. px holds the teams that played ----
const canLearn=p=>!!p.dn&&p.tr<0&&p.iq>=LEARN.iq&&p.age<=LEARN.age&&p.pos!=='K'&&p.pos!=='P';
const learnSkill=p=>{p.tr=ri(0,TRAIT[p.pos].length-1);return TRAIT[p.pos][p.tr][0];};
function proveIt(px){G.teams.forEach(t=>{if(!px[t.i])return;t.ros.forEach(p=>{const learn=canLearn(p)||p.dn&&p.tr<0&&p.ovr>=LEARN.star;if(!p.gem&&!learn&&!p.gam&&!p.fate)return;const o=p.ovr,mine=t.i===G.me,who=(mine?'':tn(t.i)+' ')+p.pos+' '+p.n;
    const on=t.dep[p.pos].indexOf(p.id)<START[p.pos]&&(avail(p)||p.gm&&Object.keys(p.gm).length>0);
    if(p.gem){if(!on)return;p.gs=(p.gs||0)+1;if(R()>=PROVE.start&&p.gs<PROVE.most)return;const g=p.gem;delete p.gem;delete p.gs;
      if(g>1){fitTo(p,g);p.pot=Math.max(p.ovr,Math.min(99,g+ri(1,5)));const k=p.tr<0?learnSkill(p):'';news(who+' has arrived! He got his chance, it all clicked, and he went from '+o+' to '+p.ovr+(k?' with a special skill: '+k:'')+'.');}
      else if(mine)news(who+' got his chance, and '+o+' looks about right. He is still a smart player.');return;}
    if(learn&&on&&(p.ovr>=LEARN.star||R()<LEARN.start)){const k=learnSkill(p);if(mine)news(who+' developed a special skill: '+k+'.');}
    if(!p.gam&&!p.fate)return;
    if(G.phase!=='playoffs'&&(G.week<4||R()>.2&&G.week<WEEKS-1))return; // some week in the second half of his first season
    const f=p.fate,g=p.gam;delete p.fate;delete p.gam;
    if(f==='up'){const start=o>=75;if(start)shiftAll(p,RPT.rise);p.pot=Math.max(p.ovr,g[1]);if(mine||p.dn<=10)news(who+' was worth the gamble. '+(start?'He is up from '+o+' to '+p.ovr+', with potential ':'His potential is now ')+p.pot+'.');}
    else if(f){if(g&&o<75){p.pot=Math.max(p.ovr,Math.min(p.pot,o+ri(1,4)));if(mine)news('The gamble on '+who+' is not paying off. His potential is down to '+p.pot+'.');}
      else{shiftAll(p,-RPT.drop);p.pot=p.ovr+ri(0,3);p.sb=1;if(mine||p.dn<=10)news(who+(f==='inj'?' is not the same player. The old injury has slowed him':f==='div'?' keeps skipping practice, and it shows':' was a gamble that did not pay off')+': '+o+' to '+p.ovr+'.');}}});});}
// ---- what a scouting report says ----
const mineP=p=>me().ros.includes(p);
const known=p=>!!p.sc||mineP(p); // you only see through a man you scouted or have on your team
const stat1=(p,k)=>p.gem&&k==='iq'&&!known(p)?p.ovr:p[k]; // his stats, as far as you can tell
const potTx=p=>p.gam&&known(p)?p.gam[0]+' to '+p.gam[1]:p.pot;
const scoutSays=(p,l)=>l[p.id%l.length];
function kindOf(p){return p.gem?['gem','More than his rating']:p.gam?['gam','A gamble']:p.ovr>=82?['star','Star now']:p.ovr>=75?['ready','Ready to start']:p.pot-p.ovr>=7&&p.ovr>=66?['year','A year away']:p.pot-p.ovr>=12&&p.pot>=74?['proj','Project']:['depth','Depth'];}
function warnings(p){const l=[];
  if(p.gam)l.push(scoutSays(p,['High upside, but this could go either way.','Our scouts are split on him. He could be great or a letdown.','Boom or bust. Nobody here will promise you which.']));
  if(p.frag)l.push(scoutSays(p,['Missed most of a college season with a knee injury.','A shoulder that keeps coming back. He gets hurt more than most.','Two surgeries already. The doctors are nervous.']));
  if(diva(p))l.push(scoutSays(p,['Suspended two games in college for skipping meetings.','Fought with his coaches. Expect headlines.','Late to every interview, with his own camera crew.','Loves the spotlight more than the film room.']));return l;}
const goods=p=>p.gem?'He sees everything before it happens, but you have to see him play. It could all click, or not.':(p.err!=null?canLearn({...p,dn:1}):canLearn(p))?'Smart enough to develop a special skill if he starts.':'';
const reportHTML=p=>'<b class="gd">'+kindOf(p)[1]+'.</b>'+(goods(p)?' <span class="ok">'+goods(p)+'</span>':'')+warnings(p).map(w=>' <span class="bad">'+w+'</span>').join('');
// ---- play style fit: his stats against what your playbook and your own games ask for. It never changes his rating. ----
const FIT={'West Coast':{QB:{skl:1,iq:1},RB:{skl:1},WR:{skl:1},TE:{skl:1}},'Air Coryell':{QB:{pow:1},RB:{pow:1},WR:{spd:1},TE:{spd:1}},'Air Raid':{QB:{skl:1,iq:1},RB:{skl:1},WR:{skl:1},TE:{skl:1}},
  'Wide Zone':{QB:{skl:1},RB:{spd:1},WR:{skl:1},TE:{pow:1}},Smashmouth:{QB:{pow:1},RB:{pow:1},WR:{pow:1},TE:{pow:1}},'Spread Option':{QB:{spd:1},RB:{spd:1},WR:{spd:1},TE:{skl:1}},
  'Tampa 2':{LB:{spd:1,iq:1},CB:{iq:1},S:{iq:1}},'Cover 3 Press':{LB:{pow:1},CB:{spd:1},S:{iq:1}},'Two-High Shell':{LB:{iq:1},CB:{iq:1},S:{spd:1}},'Zone Blitz':{LB:{pow:1,spd:1},CB:{iq:1},S:{skl:1}},'Bear 46':{LB:{pow:1},CB:{spd:1},S:{skl:1}},'Press Man':{LB:{spd:1},CB:{skl:1,spd:1},S:{skl:1}}};
const FITW={spd:['fast','slow'],pow:['strong','not strong'],skl:['skilled','raw technique'],iq:['smart','slow to read plays']};
const FITQ={QB:{spd:['can run','slow feet'],pow:['big arm','weak arm'],skl:['accurate','not accurate'],iq:['reads defenses fast','slow reads']},RB:{skl:['shifty with good hands','not shifty']},WR:{skl:['sharp routes and good hands','loose routes']},TE:{pow:['strong blocker','weak blocker'],skl:['good hands','shaky hands']}};
const STY={games:4,keep:.85,deep:14,short:9.5,run:25,ground:.52,back:3}; // your own games: how many before they count, how fast old ones fade, and what counts as deep (yards a catch), a running quarterback (yards a game), run heavy (share of plays), and catches a game by backs
function styleGame(){if(G.run||!['dynasty','office'].includes(G.mode)||G.opt.off!=='play')return;const s=G.sty=G.sty||{n:0,w:0,att:0,cmp:0,py:0,car:0,qr:0,rc:0},g=(f,k)=>me().ros.reduce((a,p)=>a+(f(p)&&p.gm&&p.gm[k]||0),0),all=()=>true;
  const x={w:1,att:g(all,'att'),cmp:g(all,'cmp'),py:g(all,'py'),car:g(all,'car'),qr:g(p=>p.pos==='QB','ry'),rc:g(p=>p.pos==='RB','rec')};if(x.att+x.car<8)return;s.n++;for(const k in x)s[k]=Math.round((s[k]*STY.keep+x[k])*100)/100;}
function styleOf(){const s=G.sty;if(!s||s.n<STY.games)return[];const o=[],yc=s.py/Math.max(1,s.cmp);
  if(yc>=STY.deep)o.push(['you throw deep',{QB:'pow',WR:'spd'}]);else if(yc<=STY.short)o.push(['you throw short',{QB:'skl',WR:'skl',TE:'skl'}]);
  if(s.qr/s.w>=STY.run)o.push(['you run with your quarterback',{QB:'spd'}]);if(s.car/Math.max(1,s.car+s.att)>=STY.ground)o.push(['you run a lot',{RB:'pow',TE:'pow'}]);if(s.rc/s.w>=STY.back)o.push(['you throw to your backs',{RB:'skl'}]);return o;}
// how far above his own average he is where you need it, mostly from the playbook until your games say more. [score, text]
function fitOf(p){const m=me(),off=['QB','RB','WR','TE'].includes(p.pos),sch=off?m.os:m.ds,key=p.pos==='DB'?'CB':p.pos,w=FIT[sch]&&FIT[sch][key];if(!w)return null;
  const at={};ATT.slice(0,4).forEach(k=>at[k]=stat1(p,k));const avg=WT[p.pos].reduce((s,x,i)=>s+x*at[ATT[i]],0),W={};let own=null;const use=Object.keys(w).filter(k=>!(k==='iq'&&p.pos==='QB'&&G.opt.off==='play'));use.forEach(k=>W[k]=1/use.length); // you make the reads yourself, so his Football IQ does not count when you play offense
  if(off)styleOf().forEach(([t,g])=>{const k=g[p.pos];if(k){W[k]=(W[k]||0)+1;own=own||{};own[k]=t;}});
  const sum=Object.values(W).reduce((a,b)=>a+b,0),guess=known(p)?0:((p.id*7919)%13-6)*.7;let sc=0,best=null;for(const k in W){const d=(at[k]-avg)*W[k]/sum;sc+=d;if(!best||Math.abs(d)>Math.abs(best[1]))best=[k,d];}sc+=guess;
  const lv=sc>=6?'Great fit':sc>=2.5?'Good fit':sc<=-6?'Poor fit':sc<=-2.5?'Weak fit':'Fair fit';if(!known(p))return[sc,'Likely '+lv.toLowerCase()+' for '+sch];
  let b=best;for(const k in W){const d=(at[k]-avg)*W[k]/sum;if((sc>0)===(d>0)&&(!b||(b[1]>0)!==(sc>0)||Math.abs(d)>Math.abs(b[1])))b=[k,d];}
  const word=((FITQ[p.pos]||{})[b[0]]||FITW[b[0]])[b[1]>0?0:1],why=own&&own[b[0]];return[sc,lv+(lv==='Fair fit'?' for '+sch:': '+word+(why?', and '+why:' for '+sch))];}
const fitTx=p=>{const f=fitOf(p);return f?'<span class="'+(f[0]>=2.5?'ok':f[0]<=-2.5?'bad':'dim')+'">'+f[1]+'</span>':'';};
