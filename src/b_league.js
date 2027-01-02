// ===================== LEAGUE + GENERAL MANAGER LOGIC =====================
const R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)], cl=(v,a,b)=>v<a?a:v>b?b:v;
const gs=()=>{let s=0;for(let i=0;i<6;i++)s+=R();return (s-3)/0.707;};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const POS=['QB','RB','WR','TE','OL','DL','LB','CB','S','K','P'];
const ATT=['spd','pow','skl','iq','sta'];
const ATTN={spd:'Speed',pow:'Power',skl:'Skill',iq:'Football IQ',sta:'Stamina'};
const WT={QB:[.1,.25,.45,.2],RB:[.35,.25,.3,.1],WR:[.38,.12,.4,.1],TE:[.25,.3,.35,.1],OL:[.05,.5,.3,.15],DL:[.2,.45,.3,.05],LB:[.25,.3,.25,.2],CB:[.4,0,.4,.2],S:[.3,.1,.35,.25],DB:[.35,.05,.38,.22],K:[0,.5,.5,0],P:[0,.5,.5,0]};
const NEED={QB:2,RB:3,WR:5,TE:2,OL:7,DL:6,LB:4,CB:4,S:3,DB:7,K:1,P:1};
const START={QB:1,RB:1,WR:3,TE:1,OL:5,DL:4,LB:3,CB:3,S:2,DB:5,K:1,P:1};
const PM={QB:1.6,RB:.9,WR:1.1,TE:.85,OL:.9,DL:1.1,LB:.95,CB:1.05,S:.9,DB:1,K:.3,P:.2};
const CAP=185, CAPUP=5, MAXR=46, DEADLINE=8, WEEKS=12;
const TRAIT={
 QB:[['Cannon','Throws farther and faster'],['Ice Veins','Time slows more while aiming'],['Houdini','Slips out of sacks']],
 RB:[['Bulldozer','Runs through tackles'],['Ankle Breaker','Jukes almost never miss'],['Jet','Dash drains half as fast'],['Hurdler','Hurdles higher and faster, even over a man standing up'],['Spin Cycle','Spins shed more tackles and keep his speed']],
 WR:[['Sticky Hands','Wins contested catches'],['Burner','Extra top speed'],['Route Artist','Separates out of breaks'],['Hurdler','Hurdles higher and faster, even over a man standing up'],['Spin Cycle','Spins shed more tackles and keep his speed']],
 TE:[['Mismatch','Wins contested catches'],['Sixth Lineman','Blocks like a tackle'],['Hurdler','Hurdles higher and faster, even over a man standing up']],
 OL:[['Brick Wall','Rushers rarely shed him'],['Road Grader','Drives defenders back on runs']],
 DL:[['Wrecker','Sheds blocks fast'],['Swatter','Blocks low kicks and bats balls']],
 LB:[['Hunter','Rarely misses a tackle'],['Radar','Reads plays instantly']],
 CB:[['Island','Sticks tight in man coverage'],['Ballhawk','Turns breakups into picks']],
 S:[['Ballhawk','Turns breakups into picks'],['Enforcer','Big hits cause fumbles']],
 DB:[['Island','Sticks tight in man coverage'],['Ballhawk','Turns breakups into picks'],['Enforcer','Big hits cause fumbles']],
 K:[['Big Leg','Extra kick distance'],['Metronome','Kicks go where he aims']],P:[['Coffin Corner','Pins punts deep'],['Hang Time','Punts stay up longer'],['Backspin','Punts stop where they land'],['Knuckler','Punts are hard to catch']]};
// ---- fewer positions (Sam: two game options, merged unless you choose otherwise) ----
// G.opt.kp = 1: no P. Kickers also punt, and each has one ability, a kicking one or a punting one. In TRAIT.K the punting abilities come after the kicking ones.
// G.opt.db = 1: no CB or S, only DB. On the field they still play corner and safety: depth(t,'CB') and depth(t,'S') deal the DB list out, first 2 at corner, next 2 at safety, the fifth is the extra corner, then in turn. So the best four are always on the field.
// A save without these settings keeps its separate positions. POS and TRAIT.K follow the league that is open: call posMode() whenever G becomes another league.
const KT=TRAIT.K.length,oneK=()=>!!(G&&G.opt&&G.opt.kp),oneDB=()=>!!(G&&G.opt&&G.opt.db);
const posNow=k=>k==='P'&&oneK()?'K':(k==='CB'||k==='S')&&oneDB()?'DB':k;
function posMode(){TRAIT.K.length=KT;if(oneK())TRAIT.K.push(...TRAIT.P);POS.length=POS.indexOf('LB')+1;POS.push(...(oneDB()?['DB']:['CB','S']),...(oneK()?['K']:['K','P']));if(typeof SUB!=='undefined')['pos','sp','fa'].forEach(k=>{if(PM[SUB[k]]&&!POS.includes(SUB[k]))delete SUB[k];});}
const kickPick=(a,b)=>a<.5?Math.floor(b*KT):KT+Math.floor(b*TRAIT.P.length); // half kick, half punt. a and b run from 0 to 1
const everyone=()=>[...G.teams.flatMap(t=>t.ros),...G.fa,...G.cls,...((G.run&&G.run.pend)||[]).filter(w=>w.p).map(w=>w.p)];
// Change a league that is under way. Nobody is cut, and switching back undoes it: w0 remembers where a man came from.
// Draft kickers with no ability get one (kg), always the same one for the same man, so switching back and forth is no lottery.
function posSwitch(o,on){on=!!on;if(on===!!G.opt[o])return;const m=me(),was=(o==='kp'?['K','P']:on?['CB','S']:['DB']).flatMap(k=>m.dep[k]||[]),rnd=n=>Math.abs(Math.sin(n)*43758.5453)%1,all=everyone();
  if(o==='kp'){G.opt.kp=on?1:0;posMode();
    if(on){all.forEach(p=>{if(p.pos==='P'){p.pos='K';p.w0=1;if(p.tr>=0)p.tr+=KT;}});G.cls.forEach(p=>{if(p.pos==='K'&&!(p.tr>=0)){p.tr=kickPick(rnd(p.id*12.9898),rnd(p.id*78.233));p.kg=1;}});}
    else all.forEach(p=>{if(p.pos!=='K')return;if(p.kg)p.tr=-1;if(p.tr>=KT){p.pos='P';p.tr-=KT;}else if(p.w0&&!(p.tr>=0))p.pos='P';delete p.w0;delete p.kg;});
  }else{G.opt.db=on?1:0;posMode();
    // the same man is rated a point or so differently at another position, so his potential moves along with his rating
    const to=(p,k)=>{const x=p.tr>=0?TRAIT[p.pos][p.tr][0]:'',o0=p.ovr;p.pos=k;p.tr=TRAIT[k].findIndex(t=>t[0]===x);calc(p);p.pot=cl(p.pot+p.ovr-o0,p.ovr,99);if(p.ovr>=85)p.sb=1;};
    if(on)all.forEach(p=>{if(p.pos!=='CB'&&p.pos!=='S')return;const k=p.pos,q=p.pot,r=p.ovr;to(p,'DB');p.w0=[k,q-p.pot-(r-p.ovr)];});
    else{const back=(l,t)=>{l=l.filter(p=>p.pos==='DB');const left=[],n=k=>t.filter(p=>p.pos===k).length;l.forEach(p=>{const x=p.tr>=0?TRAIT.DB[p.tr][0]:'';if(p.w0){const d=p.w0[1];to(p,p.w0[0]);p.pot=cl(p.pot+d,p.ovr,99);}else if(x==='Island')to(p,'CB');else if(x==='Enforcer')to(p,'S');else left.push(p);delete p.w0;});
      left.sort((a,b)=>b.ovr-a.ovr).forEach(p=>to(p,n('CB')/NEED.CB<=n('S')/NEED.S?'CB':'S'));};
      G.teams.forEach(t=>back(t.ros,t.ros));[G.fa,G.cls,all].forEach(l=>back(l,l));}
  }
  G.teams.forEach(t=>{if(t!==m){if(!on)fillAI(t);autoDepth(t);}else{POS.forEach(k=>{if((o==='kp'?['K','P']:['DB','CB','S']).includes(k))t.dep[k]=was.filter(i=>(byId(t,i)||{}).pos===k);});if(on&&o==='db'){const cb=was.filter(i=>byId(t,i).w0[0]==='CB'),s=was.filter(i=>byId(t,i).w0[0]==='S');t.dep.DB=[...cb.slice(0,2),...s.slice(0,2),...cb.slice(2),...s.slice(2)];}Object.keys(t.dep).forEach(k=>{if(!POS.includes(k))delete t.dep[k];});syncDepth(t);}});}
const FN='Marcus,Deion,Tyrell,Jalen,Cody,Brock,Malik,Andre,Xavier,Trey,Caleb,Dante,Isaiah,Jaxon,Kofi,Leo,Mateo,Nolan,Omar,Preston,Quincy,Rashad,Silas,Terrell,Uriah,Victor,Wes,Zane,Keanu,Darius,Emmett,Felix,Grady,Hector,Ivan,Jonah,Kendrick,Luca,Micah,Beau,Tomasi,Elijah,Ronan,Desmond'.split(',');
const LN='Abara,Banks,Calloway,Drummond,Ellery,Foster,Grimes,Hollis,Ibarra,Jennings,Kealoha,Lockett,Mercer,Nakamura,Okafor,Pruitt,Quarles,Rollins,Stokes,Tuiasosopo,Underhill,Vance,Whitlock,Yates,Zeller,Barlow,Crowder,Dawes,Easton,Fontaine,Gentry,Hargrove,Ives,Joyner,Kowalski,Langford,Maddox,Norwood,Osei,Pettway,Redd,Salazar,Thibodeaux,Vega,Winslow,Bright,Castellan,Dupree'.split(',');
const SKIN=['#5b3a24','#7a4d2c','#a8713f','#d9a06b','#f0c79a','#8d5a34'];
let G=null; // the save
let setup0=null; // options picked on the setup sheet
// 32 parody franchises, ordered conference > division. b = bonuses, st = stadium type
const T_=(c,n,a,c1,c2,pk,pd,b,sn,st)=>({c,n,a,c1,c2,pk,pd,b,sn,st});
const TEAMS=[
 T_('Buffalo','Stampedes','BUF','#3a55b8','#f1e9d8','Table Breakers','Runners and linemen hit harder',{RB:3,OL:1},'The Snowglobe','cold'),
 T_('Miami','Porpoises','MIA','#12a5a0','#ffb38a','Track Team','Receivers play faster',{REC:4},'Sunburn Stadium','heat'),
 T_('New England','Tea Partiers','NET','#5b6b8c','#e9d7b0','Film Room','Smarter linebackers and backs',{LB:2,DB:2},'Harbor Dump Field','cold'),
 T_('Jersey','Turbulence','JER','#2f7d57','#f3f3ea','Landing Gear','Fierce pass rush',{DL:4},'Turnpike Bowl','wind'),
 T_('Baltimore','Nevermores','BAL','#4a2f7a','#d6c8f0','Quoth the Defense','Linebackers run the show',{LB:4},'The Tell-Tale Dome-ish','open'),
 T_('Cincinnati','Housecats','CIN','#d9642a','#2b2320','Laser Pointer','Accurate passing game',{QB:3,REC:1},'The Litter Box','open'),
 T_('Cleveland','Beiges','CLE','#a58a63','#4a2f1c','Perfectly Adequate','The line holds up',{OL:4},'Lakefront Lot','wind'),
 T_('Pittsburgh','Ironworkers','PIT','#3b3d42','#f0b43a','Blast Furnace','Defense at every level',{DL:2,LB:2,DB:1},'Three Rivers-ish Field','cold'),
 T_('Houston','Wranglers','HOU','#8c2338','#e4e0d4','Rodeo Rush','Edge rushers off the leash',{DL:3,LB:1},'The Big Hat','dome'),
 T_('Indy','Ponies','IND','#3c6fb4','#f7f7f7','Climate Control','Crisp timing routes',{QB:2,REC:2},'Pit Stop Dome','dome'),
 T_('Jacksonville','Swamp Cats','JAX','#1c6f72','#d9b24c','Humidity Training','Players tire slower',{sta:.3},'The Bog','heat'),
 T_('Nashville','Colossals','NSH','#4a86c8','#c9303c','Heavy Hitmakers','Power running',{RB:4},'Honky Tonk Field','open'),
 T_('Denver','Mustangs','DEN','#d2571f','#24365f','Mile High Lungs','Players tire slower',{sta:.25,OL:1},'Thin Air Field','alt'),
 T_('Kansas City','Chefs','KCC','#c22a2a','#ffe08a','Secret Sauce','Deep, accurate passing',{QB:4},'The Smokehouse','loud'),
 T_('Las Vegas','Pillagers','LVP','#2b2b2e','#c5ccd3','House Edge','Big hits, more flags',{DL:2,DB:2,pen:.4},'The Air Conditioner','dome'),
 T_('Los Angeles','Jumper Cables','LAJ','#2a93d5','#ffe14a','Shock Start','Quick strike offense',{QB:2,REC:2},'Borrowed Stadium','dome'),
 T_('Dallas','Ranch Hands','DAL','#5a7298','#ffffff','Hype Machine','Stars develop faster',{dev:.25},'The Jumbo Screen','dome'),
 T_('New York','Larges','NYL','#2b459c','#e0574f','Big and Tall','Bigger lines on both sides',{OL:2,DL:2},'Turnpike Bowl','wind'),
 T_('Philly','Talons','PHI','#1d6b62','#cfd8d6','Sibling Shove','QB Sneak is almost unstoppable',{sneak:1,OL:2},'Cheesesteak Field','loud'),
 T_('Washington','Middle Managers','WAS','#7a2b2b','#f2c14e','Synergy','A little better at everything',{QB:1,RB:1,REC:1,OL:1,DL:1,LB:1,DB:1},'The Beltway','open'),
 T_('Chicago','Bruisers','CHI','#24345c','#e2703a','Monsters of the Hallway','Linebacker tradition',{LB:4},'The Windbreaker','wind'),
 T_('Detroit','Roar','DET','#3b8fd0','#d3dae0','Kneecap Tax','Gritty runs behind a mean line',{OL:3,RB:1},'The Garage','dome'),
 T_('Green Bay','Cheesemongers','GBC','#2c5a3f','#ffd23a','Aged to Perfection','Draft classes develop well',{dev:.2,QB:1},'The Icebox','cold'),
 T_('Minnesota','Longboats','MIN','#5b3a92','#f7d154','Shield Wall','Stingy secondary',{DB:4},'The Mead Hall','dome'),
 T_('Atlanta','Peregrines','ATL','#b0282f','#26262a','Stoop Dive','Fast skill players',{RB:2,REC:2},'The Oculus','dome'),
 T_('Carolina','Prowlers','CAR','#1b8ec4','#1f1f22','Keep Pouncing','Active defensive front',{DL:2,LB:2},'Uptown Den','open'),
 T_('New Orleans','Choirboys','NOC','#a48a52','#1e1c18','Sing-Along','Crowd noise and quick passes',{QB:2,REC:1},'The Gumbo Bowl','domeloud'),
 T_('Tampa Bay','Scallywags','TBS','#a8322a','#4d463e','Cannon Fire','Secondary hunts turnovers',{DB:3,DL:1},'The Poop Deck','heat'),
 T_('Arizona','Cardigans','ARI','#96263e','#f6efe2','Button Up','Disciplined, few flags',{pen:-.5,REC:1},'The Dry Heat','dome'),
 T_('Los Angeles','Headbutters','LAH','#2847b8','#ffd45a','Ram-ifications','Win-now passing game',{REC:3,QB:1},'Borrowed Stadium','dome'),
 T_('San Francisco','Prospectors','SFP','#a63a2c','#d8b878','Gold Rush','Zone running clinic',{RB:2,OL:2},'Fog Bank Field','wind'),
 T_('Seattle','Ospreys','SEA','#23406b','#86d94c','Decibel Defense','Boom in the secondary',{DB:3,LB:1},'The Kettle','rainloud')];
const CONF=['Founders','Frontier'],DIVN=['East','North','South','West'];
const STAD={cold:'Cold: snow is likely late in the year',heat:'Heat: visitors tire faster',wind:'Swirling wind on every kick',open:'Open air, mild wind',dome:'Dome: no wind, no weather',alt:'Altitude: kicks carry 9% farther and visitors tire faster',loud:'Loud: visitors jump offside and false start more',domeloud:'Loud dome: no wind, rattled visitors',rainloud:'Loud and rainy: slick ball, rattled visitors'};
// ---- coaches ----
const CTAL={HC:[['Developer','Training and XP +30%',{dev:.3}],['Iron Lungs','Players tire 25% slower',{sta:.25}],['Disciplinarian','Half as many penalties',{pen:-.5}],['Recruiter','+2 scouting reports a week',{scout:2}],['Cap Wizard','+$10M salary cap',{cap:10}],['Closer','Whole team +3 in the 4th quarter',{clutch:3}]],
 OC:[['Air Raid','QB +3',{QB:3}],['Ground and Pound','RB +3',{RB:3}],['Wall Builder','Offensive line +3',{OL:3}],['Route Lab','WR and TE +3',{REC:3}],['Sneaky','QB Sneak drives forward',{sneak:1}]],
 DC:[['Blitz Doctor','Defensive line +3',{DL:3}],['Swarm','Linebackers +3',{LB:3}],['No Fly Zone','Corners and safeties +3',{DB:3}],['Film Junkie','Defense reads plays faster',{read:.12}]],
 ST:[['Golden Toe','Kicks travel 6% farther',{leg:.06}],['Hang Time','Longer punts',{punt:6}],['Return Man','Better kick returns',{ret:7}],['Block Party','Better chance to block kicks',{blk:.35}],['Trick Plays','The defense takes longer to spot your fake kicks',{fake:.2}]]};
// Saves keep a coach's talents by their place in these lists, so new ones go at the end.
const CROLE={HC:'Head coach',OC:'Offense',DC:'Defense',ST:'Special teams'};
const STAFF=18;
function mkC(role,lv){lv=lv||cl(Math.round(1+Math.abs(gs())*1.3),1,4);const c={id:G.nid++,n:pick(FN)+' '+pick(LN),role,lv,xp:0,pts:0,tal:[]};c.sal=csal(c);while(c.tal.length<Math.min(lv,CTAL[role].length)){const k=ri(0,CTAL[role].length-1);if(!c.tal.includes(k))c.tal.push(k);}return c;}
const csal=c=>Math.round((.8+c.lv*1.15+(c.role==='HC'?.6:0))*10)/10;
const cpay=c=>c.sal||csal(c); // pay is locked for the whole deal; csal is what his level is worth today
const staffUsed=t=>Object.values(t.co).reduce((s,c)=>s+(c?cpay(c):0),0);
const staffOver=()=>Math.max(0,Math.round((staffUsed(me())-STAFF)*10)/10); // paid from cash over the season
// ---- coach contracts (Sam): not too often, winners and talent cost more, and paying the ask always keeps him ----
// len = seasons in a deal; win/title = how much success adds to the ask; low/lowWin = odds he takes half the raise, for most coaches and for the most successful
const COACH={len:8,win:.15,title:.05,titleMax:.1,low:.75,lowWin:.5};
const ROLES=['HC','OC','DC','ST'];
const newDeal=()=>({w:0,l:0,o:0});
const csucc=c=>{const d=c.deal||newDeal(),n=d.w+d.l;return(n?cl((d.w/n-.5)*.4,0,COACH.win):0)+Math.min(COACH.titleMax,d.o*COACH.title);};
const cask=c=>Math.max(cpay(c),Math.round(csal(c)*(1+csucc(c))*10)/10);
const clow=c=>Math.round((cpay(c)+cask(c))*5)/10;
const lowOdds=c=>COACH.low-(COACH.low-COACH.lowWin)*csucc(c)/(COACH.win+COACH.titleMax);
// no two of your coaches are ever up in the same offseason
function signC(t,c,pay){c.sal=pay;c.deal=newDeal();c.yrs=COACH.len;if(t.i===G.me)while(ROLES.some(k=>t.co[k]&&t.co[k]!==c&&t.co[k].yrs===c.yrs))c.yrs--;}
// new leagues and saves from before contracts: current pay, deals ending in turn. Safe to run again.
function coachDeals(){G.teams.forEach(t=>ROLES.forEach((k,i)=>{const c=t.co&&t.co[k];if(!c)return;if(!c.sal)c.sal=csal(c);if(!c.deal)c.deal=newDeal();if(!(c.yrs>0)&&!(G.cexp||[]).includes(k))c.yrs=t.i===G.me?1+i*COACH.len/ROLES.length:ri(1,COACH.len);}));(G.mkt||[]).forEach(c=>{if(!c.sal)c.sal=csal(c);});}
function coachYear(){G.cexp=[];G.teams.forEach(t=>ROLES.forEach(k=>{const c=t.co[k];if(!c)return;c.deal=c.deal||newDeal();c.deal.w+=t.w;c.deal.l+=t.l;if(G.champ===t.i)c.deal.o++;if(--c.yrs>0)return;if(t.i===G.me)G.cexp.push(k);else signC(t,c,cask(c));}));}
// how: 'pay' keeps him for sure, 'low' offers half the raise, 'go' lets him leave
function coachTalk(k,how){const t=me(),c=t.co[k];if(!c||!(G.cexp||[]).includes(k))return'';G.cexp=G.cexp.filter(x=>x!==k);if(how==='pay'||how==='low'&&R()<lowOdds(c)){signC(t,c,how==='pay'?cask(c):clow(c));news('Coach '+c.n+' signed a new deal at $'+c.sal.toFixed(1)+'M a season.');return c.n+' is staying.';}
  const to=G.teams.filter(x=>x!==t&&x.co[k]).sort((a,b)=>a.co[k].lv-b.co[k].lv)[0];c.pts=0;if(to){G.mkt.push(to.co[k]);to.co[k]=c;signC(to,c,cask(c));}const n=t.co[k]=mkC(k,1);signC(t,n,n.sal);
  news('Coach '+c.n+' left'+(to?' for '+tn(to.i):'')+'. Assistant '+n.n+' takes over ('+CROLE[k]+').');return(how==='low'?c.n+' turned it down and left':c.n+' is gone')+(to?' for '+TEAMS[to.i].c:'')+'.';}
function bonus(t){const o={};const add=b=>{for(const k in b)o[k]=(o[k]||0)+b[k];};add(TEAMS[t.i].b);if(G.run&&t.i===G.me)G.run.rel.forEach(k=>REL[k][2]&&add(REL[k][2]));Object.values(t.co).forEach(c=>c&&c.tal.forEach(k=>add(CTAL[c.role][k][2])));return o;}
const BG={QB:'QB',RB:'RB',WR:'REC',TE:'REC',OL:'OL',DL:'DL',LB:'LB',CB:'DB',S:'DB',DB:'DB'};
function hire(c){const t=me(),old=t.co[c.role];if(staffUsed(t)-(old?cpay(old):0)+cpay(c)>STAFF&&!(old&&cpay(c)<=cpay(old)))return'Over the $'+STAFF+'M staff budget.';G.mkt.splice(G.mkt.indexOf(c),1);if(old){old.sal=cask(old);old.yrs=0;G.mkt.push(old);}G.cexp=(G.cexp||[]).filter(k=>k!==c.role);t.co[c.role]=c;signC(t,c,cpay(c));news('Hired '+c.n+' ('+CROLE[c.role]+').');return'';}
function coachXP(t,n){Object.values(t.co).forEach(c=>{if(!c||c.tal.length+c.pts>=CTAL[c.role].length||c.lv>=5)return;c.xp+=n;if(c.xp>=6+c.lv*4){c.xp=0;c.lv++;if(t.i===G.me){c.pts++;news('Coach '+c.n+' earned a talent point.');}else{const o=CTAL[c.role].map((_,i)=>i).filter(i=>!c.tal.includes(i));c.tal.push(pick(o));}}});}


function mkP(pos,ovr,age,pot){pos=posNow(pos);
  const p={id:G.nid++,n:pick(FN)+' '+pick(LN),pos,age,no:ri(1,99),sk:ri(0,5),xp:0,yrs:ri(1,4),inj:0,en:100,tr:-1,st:{},rk:0};
  ATT.forEach(a=>p[a]=cl(Math.round(ovr+gs()*6),30,99));
  for(let i=0;i<40;i++){calc(p);const d=ovr-p.ovr;if(!d)break;const k=pick(ATT.slice(0,4));p[k]=cl(p[k]+Math.sign(d)*2,30,99);}
  calc(p);p.pot=cl(Math.round(pot??p.ovr+Math.max(0,(27-age)*1.6+gs()*4)),p.ovr,99);
  if(p.ovr>=85||(p.pot>=90&&R()<.6)||(p.ovr>=78&&R()<.25))p.tr=ri(0,TRAIT[pos].length-1);
  if(p.tr<0&&p.pot>=74&&HTR.includes(pos)&&R()<(pos==='TE'?.25:.5))p.tr=trOf(pos,pos==='TE'||R()<.5?'Hurdler':'Spin Cycle'); // these two are less rare than the other abilities
  if(pos==='K'&&oneK())p.tr=kickPick(R(),R());
  p.cha=cl(Math.round(48+gs()*21),10,99);p.sal=ask(p);return p;
}
// Leagues from before the hurdle: once, about 3 in 10 good backs and receivers with no ability get it, on every team. The same men every time, so reloading is no lottery. G.hd marks a league that has it.
const HTR=['RB','WR','TE'],trOf=(pos,n)=>TRAIT[pos].findIndex(t=>t[0]===n);
// The same for Spin Cycle, 1 in 4 of the backs and receivers still without an ability. G.sa marks a league that has it.
function spinners(){if(!G||G.sa)return;G.sa=1;everyone().forEach(p=>{if((p.pos==='RB'||p.pos==='WR')&&!(p.tr>=0)&&p.ovr>=72&&Math.abs(Math.sin(p.id*78.233)*12543.123)%1<.25)p.tr=trOf(p.pos,'Spin Cycle');});}
function hurdlers(){if(!G||G.hd)return;G.hd=1;everyone().forEach(p=>{if(HTR.includes(p.pos)&&!(p.tr>=0)&&p.ovr>=72&&Math.abs(Math.sin(p.id*12.9898)*43758.5453)%1<.3)p.tr=TRAIT[p.pos].findIndex(t=>t[0]==='Hurdler');});}
function calc(p){const w=WT[p.pos];p.ovr=Math.round(p.spd*w[0]+p.pow*w[1]+p.skl*w[2]+p.iq*w[3]);}
function ask(p){return Math.max(.8,Math.round(Math.pow(Math.max(0,(p.ovr-55)/10),2.1)*1.5*PM[p.pos]*10)/10);}
const has=(p,t)=>p.tr>=0&&TRAIT[p.pos][p.tr]&&TRAIT[p.pos][p.tr][0]===t;
const isStar=p=>p.ovr>=85;
const me=()=>G.teams[G.me];
const capUsed=t=>t.ros.reduce((s,p)=>s+p.sal*(p.fr?.5:1),0); // franchise tags count half

const tn=i=>TEAMS[i].c+' '+TEAMS[i].n;
// The cap rises a little every offseason, for every team (Sam). CAP is where a league starts, CAPUP the yearly rise in $M. G.cap is the cap now; a save without it is still at CAP and starts rising at its next offseason, with nothing for years already played.
const capBase=()=>G&&G.cap||CAP;
const capOf=t=>capBase()+(bonus(t).cap||0)+(t.i===G.me?titleCap():0);
const yearN=()=>G.year;

// ---- chemistry: seasons shared on any team, plus college teammates ----
const COLS=['Bigfoot State','Coastal Nap','Prairie Tech','St. Elsewhere','Lower Upstate','Nowhere A&M','Mount Doom Poly','Grits & Gravy','Pancake State','North Southern','Cactus Christian','Moose Lodge U'];
function past(p,ti){p.y={};p.col=ri(0,COLS.length-1);const n=Math.max(0,p.age-22),ten=ri(0,Math.min(n,5));let t=ti;for(let k=1;k<=Math.min(n,8);k++){if(k>ten&&(k===ten+1||R()<.3))t=ri(0,31);p.y[G.year-k]=t;}}
function shared(a,b){let n=0;if(a.y&&b.y)for(const k in a.y)if(b.y[k]===a.y[k])n++;if(a.col!=null&&a.col===b.col&&Math.abs(a.age-b.age)<=2)n+=1;return n;}
const starters=(t,pos)=>depth(t,pos).slice(0,START[pos]);
const UNIT=[['Passing game',t=>[starters(t,'QB'),[...starters(t,'WR'),...starters(t,'TE'),...starters(t,'RB')]]],['Offensive line',t=>[starters(t,'OL')]],['Front seven',t=>[[...starters(t,'DL'),...starters(t,'LB')]]],['Secondary',t=>[[...starters(t,'CB'),...starters(t,'S')]]]];
function duos(t){const out=[];UNIT.forEach(([n,f])=>{const g=f(t),A=g[0],B=g[1];const prs=[];if(B)A.forEach(a=>B.forEach(b=>prs.push([a,b])));else A.forEach((a,i)=>A.slice(i+1).forEach(b=>prs.push([a,b])));prs.forEach(([a,b])=>{const y=shared(a,b);if(y)out.push({u:n,a,b,y});});});return out.sort((x,y)=>y.y-x.y);}
function chem(t){const m={};duos(t).forEach(d=>[d.a,d.b].forEach(p=>(m[p.id]=m[p.id]||[]).push(d.y)));for(const k in m){m[k].sort((a,b)=>b-a);m[k]=Math.min(4,Math.round(((m[k][0]||0)+(m[k][1]||0))*.45));}return m;}
// ---- money: TV covers payroll up to the cap. Over it you pay a weekly luxury tax out of cash. ----
const FAC=[['train','Training center','Training gives 15% more XP per level, and an extra session every 2 levels'],['med','Medical wing','15% fewer injuries per level and players tire less'],['stad','Stadium upgrades','Home games earn 20% more per level'],['scout','Scouting office','One more scouting report a week per level']];
const facCost=k=>8+G.fac[k]*8;
const over=()=>Math.max(0,capUsed(me())-capOf(me()));
const taxFor=o=>Math.round((Math.min(o,15)*1.5+Math.max(0,o-15)*3)/WEEKS*10)/10;
const starPower=t=>t.ros.map(p=>p.cha*(.35+Math.max(0,p.ovr-62)/50)*(p.fr?1.5:1)).sort((a,b)=>b-a).slice(0,6).reduce((s,x)=>s+x,0);
const frOK=p=>me().ros.includes(p)&&(p.hg||Object.values(p.y||{}).filter(t=>t===G.me).length>=3);
// ---- divas (Sam): dearer to keep than a coach, unless you tag them, but they never refuse. star = star power that makes a diva, more = what he asks his own team on top ----
const DIVA={star:72,more:1.3};
const isDiva=p=>p.cha>=DIVA.star&&!p.fr;
const wasMine=p=>me().ros.includes(p)||p.left===G.year||!!p.y&&p.y[G.year]===G.me; // yours, or yours until a moment ago: cutting him first does not lower the price
function tagFr(p){if(p.fr){p.fr=0;return'';}const e=tagErr(p);if(!e)p.fr=1;return e;}
function tagErr(p){return!frOK(p)?'Needs 3 past seasons here, or to have been drafted by you.':me().ros.filter(x=>x.fr).length>=2?'You already have two franchise players.':'';}
function bornCheck(){const o=[];me().ros.forEach(p=>{if(p.ovr>=85&&!p.sb){p.sb=1;const b=Math.round((5+p.cha*.06)*10)/10;G.cash=Math.round((G.cash+b)*10)/10;G.hype=cl(G.hype+6,5,100);news('A star is born: '+p.pos+' '+p.n+' hit '+p.ovr+' in your building. Jersey sales bring in $'+b+'M.');o.push(p);ach('born');}});return o;}
// ---- drama: big personalities make money and headlines ----
// pos: only these positions say it. Add new ones at the end, saves store the index.
const DRAMA=[
 {t:'$ launched a hot sauce the night before the game and wants to skip film study.',a:['Let him sell it','+$2M, he plays tired this week',p=>{G.cash+=2;p.tired=1;}],b:['Film study, now','Fan hype -4',()=>{G.hype-=4;}]},
 {pos:['RB','WR','TE'],t:'$ told a podcast he should get the ball on every single play.',a:['Laugh it off','Fan hype +5, he loses 30 XP',p=>{G.hype+=5;p.xp=Math.max(0,p.xp-30);}],b:['Fine him','+$0.5M, star power -5',p=>{G.cash+=.5;p.cha=cl(p.cha-5,10,99);}]},
 {t:'$ wants a bigger locker, a bigger chair and a smoke machine.',a:['Buy the smoke machine','-$1.5M, fan hype +7',()=>{G.cash-=1.5;G.hype+=7;}],b:['No smoke machine','He sulks and plays tired this week',p=>{p.tired=1;}]},
 {t:'$ is feuding online with a rival mascot.',a:['Sell the rivalry','+$1.5M, star power +4',p=>{G.cash+=1.5;p.cha=cl(p.cha+4,10,99);}],b:['Take his phone','He gains 25 XP',p=>{p.xp+=25;}]},
 {t:'$ missed curfew. He was judging a dog show.',a:['Suspend him','Out this week, team gains 5 XP each',p=>{if(!p.inj){p.inj=1;p.it='Suspended';p.sev=0;}p.ph=0;me().ros.forEach(q=>q.xp+=5);}],b:['It was a good dog show','Fan hype +4, one fewer training session',()=>{G.hype+=4;G.train=Math.max(0,G.train-1);}]},
 {t:'$ dyed his hair in team colors and a sponsor noticed.',a:['Sign the sponsor','+$2.5M',()=>{G.cash+=2.5;}],b:['Share it with the fans','Fan hype +9',()=>{G.hype+=9;}]},
 {pos:['QB'],t:'$ wants to call his own plays. He has a napkin with some ideas.',a:['Hear him out','He gains 25 XP, fan hype -3',p=>{p.xp+=25;G.hype-=3;}],b:['Frame the napkin','Fan hype +5, he loses 20 XP',p=>{G.hype+=5;p.xp=Math.max(0,p.xp-20);}]},
 {pos:['DL','LB'],t:'$ promised a sack on live TV and has been rehearsing the dance.',a:['Sell the dance','+$1.5M, he plays tired this week',p=>{G.cash+=1.5;p.tired=1;}],b:['Practice tackling instead','He gains 25 XP, fan hype -3',p=>{p.xp+=25;G.hype-=3;}]},
 {pos:['CB','S','DB'],t:'$ says nobody can catch a ball on him and mailed the league a map of his territory.',a:['Print it on shirts','+$2M, he loses 20 XP',p=>{G.cash+=2;p.xp=Math.max(0,p.xp-20);}],b:['Show him the film','He gains 25 XP, star power -3',p=>{p.xp+=25;p.cha=cl(p.cha-3,10,99);}]},
 {pos:['OL'],t:'$ would like to catch one touchdown before he retires. He brought a petition.',a:['Tell the fans about it','Fan hype +8, he loses 20 XP',p=>{G.hype+=8;p.xp=Math.max(0,p.xp-20);}],b:['Block somebody','He gains 25 XP',p=>{p.xp+=25;}]},
 {pos:['K','P'],t:'$ wants to be introduced last, with fireworks, like the quarterback.',a:['Light the fireworks','-$1M, fan hype +7',()=>{G.cash-=1;G.hype+=7;}],b:['A sparkler, maybe','Star power +3',p=>{p.cha=cl(p.cha+3,10,99);}]}];
const dramaOK=(k,p)=>!!DRAMA[k]&&(!DRAMA[k].pos||DRAMA[k].pos.includes(p.pos));
function rollDrama(){G.drama=null;const l=me().ros.filter(p=>p.cha>=72&&!p.inj);if(!l.length||R()>Math.min(.55,.1+l.length*.05))return;const w=l.sort((a,b)=>b.cha*R()-a.cha*R())[0];const ks=DRAMA.map((_,k)=>k).filter(k=>dramaOK(k,w)&&k!==G.dk);G.dk=pick(ks.concat(ks.filter(k=>DRAMA[k].pos)));G.drama={id:w.id,k:G.dk};}
function settle(i){const d=G.drama,p=byId(me(),d.id);G.drama=null;if(p){const o=DRAMA[d.k][i?'b':'a'];o[2](p);G.hype=cl(G.hype,5,100);G.cash=Math.round(G.cash*10)/10;}}
const upkeep=()=>Math.round((2+.2*Object.values(G.fac).reduce((s,x)=>s+x,0)+(G.phase==='playoffs'?0:staffOver()/WEEKS))*10)/10;
// Winning it all (Sam): cash, a year of merchandise, full hype, and players who know what they are worth. The losing finalist gets a check too.
const TITLE={cash:20,runner:5,merch:1.5,ask:1.1,cap:5};
// extra cap from the moment you win until the next offseason starts. G.tm is the season after your last title.
const titleCap=()=>G.tm&&(G.tm===G.year+1||G.tm===G.year&&(G.phase==='season'||G.phase==='playoffs'))?TITLE.cap:0;
const champs=()=>G.champ===G.me&&G.phase!=='season'&&G.phase!=='playoffs';
const askTitle=p=>Math.round(ask(p)*(champs()&&p.y&&p.y[G.year]===G.me?TITLE.ask:1)*(isDiva(p)&&wasMine(p)?DIVA.more:1)*10)/10;
function titlePay(won){const c=won?TITLE.cash:TITLE.runner;G.cash=Math.round((G.cash+c)*10)/10;G.led.unshift({w:won?'Superb Owl champions':'Superb Owl finalist',gate:0,merch:0,win:c,tax:0,up:0,n:c});G.led.length=Math.min(G.led.length,16);if(won){G.hype=100;G.tm=G.year+1;}news(won?'Champions! A $'+c+'M title bonus, merchandise sells 50% more and the cap is $'+TITLE.cap+'M higher until the end of next season.':'Lost the Superb Owl, but reaching it pays $'+c+'M.');}
function income(home,won,po){const g=home?2*(1+.2*G.fac.stad):.6;return{gate:Math.round(g*(.5+G.hype/100)*10)/10,merch:Math.round(starPower(me())/260*(G.tm===G.year?TITLE.merch:1)*10)/10,win:won?po?5:1:0};}
function payWeek(home,won,po,mar){G.hype=cl(G.hype+(won?5:-5)+cl((mar||0)*.15,-2,3)+(starPower(me())-330)*.012,5,100);const i=income(home,won,po),t=po?0:taxFor(over()),c=upkeep();const n=Math.round((i.gate+i.merch+i.win-t-c)*10)/10;G.cash=Math.round((G.cash+n)*10)/10;G.led.unshift({w:po?'Playoffs':'Week '+(G.week+1),...i,tax:t,up:c,n});G.led.length=Math.min(G.led.length,16);if(G.cash<0)news('The books are in the red. No going over the cap until cash is positive.');}
const alum=p=>!!p.y&&!me().ros.includes(p)&&Object.values(p.y).includes(G.me)&&p.left!==G.year;
const askMe=p=>alum(p)?Math.max(.8,Math.round(ask(p)*8)/10):askTitle(p);
function autoDepth(t){t.dep={};POS.forEach(k=>t.dep[k]=t.ros.filter(p=>p.pos===k).sort((a,b)=>b.ovr-a.ovr).map(p=>p.id));}
function syncDepth(t){POS.forEach(k=>{const ids=t.ros.filter(p=>p.pos===k);t.dep[k]=(t.dep[k]||[]).filter(i=>ids.some(p=>p.id===i));
  ids.sort((a,b)=>b.ovr-a.ovr).forEach(p=>{if(!t.dep[k].includes(p.id)){let at=t.dep[k].findIndex(i=>byId(t,i).ovr<p.ovr);if(t===me()||at<0)at=t.dep[k].length;t.dep[k].splice(at,0,p.id);}});});}
const byId=(t,id)=>t.ros.find(p=>p.id===id);
const depth=(t,pos)=>{const k=posNow(pos),l=(t.dep[k]||[]).map(i=>byId(t,i)).filter(Boolean);return k===pos||k==='K'?l:l.filter((p,i)=>(pos==='CB')===(i<2||i===4||i>4&&i%2===1));};
// ---- injuries: sit, play hurt, or surgery ----
const HURT=[[],['Ankle sprain','Bruised ribs','Jammed finger','Tight hamstring'],['High ankle sprain','Shoulder separation','Hamstring tear','Knee sprain'],['Torn ligament','Broken foot','Torn labrum','Cracked collarbone'],['Career-threatening knee injury']];
const avail=p=>!p.inj||!!p.ph;
function hurtP(p,floor){const again=p.inj>0,z=R();let v=z<.6?1:z<.88?2:3;if(again)v=Math.min(4,Math.max(p.sev||1,floor||1)+1);p.sev=v;p.it=pick(HURT[v]);p.inj=v===1?ri(1,2):v===2?ri(3,5):v===3?ri(8,13):ri(18,24);p.ph=0;p.sx=0;
  if(v>=3&&again){ATT.slice(0,3).forEach(a=>p[a]=cl(p[a]-(v===4?4:2),30,99));calc(p);p.pot=Math.max(p.ovr,p.pot-(v===4?6:3));}return v;}
const hurtRisk=p=>(p.ph&&p.inj?6:1)*(1+.7*(p.wk||0))*(p.frag?RPT.frag:1);
function healWeek(p){if(!p.inj)return;if(p.ph&&R()<.6)return;p.inj--;if(p.inj<=0){p.inj=0;p.ph=0;if(p.sev>=2&&!p.sx)p.wk=Math.min(3,(p.wk||0)+1);p.sx=0;}}
// Offseason surgery (Sam): once the season ends, recovery counts from the last game, so the 16 offseason weeks cover it. One try per player per offseason (p.ops). Computer teams always use it.
const offNow=()=>['resign','fa','draft'].includes(G.phase);
const canOp=p=>offNow()&&p.ops!==G.year&&!p.sx&&(p.wk>0||p.inj>0);
function offSurgery(p){p.ops=G.year;p.ph=0;p.sx=p.inj?1:0;const late=p.inj?' He still misses the first '+(p.inj===1?'week':p.inj+' weeks')+' of next season.':' He is ready for the opener.';if(R()<.05){p.wk=Math.min(3,(p.wk||0)+1);return'Complications. The joint is worse than before, and he cannot have another operation until next offseason.'+late;}p.wk=0;return'Surgery went well and the old injuries are gone.'+late;}
function surgery(p){if(offNow())return offSurgery(p);const sev=p.inj?p.sev||1:1;if(R()<.05){p.inj=Math.max(p.inj,14);p.sx=1;p.ph=0;p.wk=(p.wk||0)+1;return'Complications. He is out for the season and the joint may never be right.';}p.sx=1;p.ph=0;p.wk=0;p.inj=sev>=3?Math.max(p.inj,16):ri(6,9);return sev>=3?'Surgery went well. He is done for this season and should be good as new for the next one.':'Surgery went well. Out '+p.inj+' weeks, then fully healed.';}
function strength(t){const g=(pos,n)=>{const l=depth(t,pos).filter(avail).slice(0,n);let s=0;l.forEach(p=>s+=p.ovr-(p.inj?3+3*(p.sev||1):0)-(p.tired?5:0));return l.length?s/l.length-(n-l.length)*4:50;};
  const b=bonus(t);const h=(...k)=>k.reduce((s,x)=>s+(b[x]||0),0)*.3;return{o:h('QB','RB','REC','OL')+g('QB',1)*.32+g('RB',1)*.1+g('WR',3)*.22+g('TE',1)*.08+g('OL',5)*.28,d:h('DL','LB','DB')+g('DL',4)*.32+g('LB',3)*.23+g('CB',3)*.25+g('S',2)*.2};}
const ovrT=t=>{const s=strength(t);return Math.round((s.o+s.d)/2);};

function newLeague(mi,mode){
  G={v:1,mode:mode||'dynasty',cash:12,hype:50,led:[],fac:{train:0,med:0,stad:0,scout:0},nid:1,me:mi,year:2027,week:0,phase:'season',teams:[],fa:[],picks:[],cls:[],news:[],train:3,scout:4,opt:Object.assign({ql:120,diff:1,snd:1,push:0,auto:1,rules:'pro',flags:1,inj:1,off:'play',dfn:'play',kick:1},setup0||{}),hist:[],tips:0,hd:1,sa:1};posMode();
  for(let i=0;i<32;i++){const t={i,ros:[],co:{},os:OS[(i*5+2)%6],ds:DS[(i*7+1)%6],dep:{},w:0,l:0,d:0,pf:0,pa:0};G.teams.push(t);const q=gs()*2;
    POS.forEach(pos=>{for(let k=0;k<NEED[pos];k++){const st=k<START[pos];const base=st?72+q+gs()*7.5:61+gs()*5;const age=ri(22,33);t.ros.push(mkP(pos,cl(Math.round(base),48,97),age));}});
    // one guaranteed star somewhere on the roster
    const sp=pick(POS.filter(k=>k!=='K'&&k!=='P'));if(!t.ros.some(isStar)){const o=t.ros.find(p=>p.pos===sp);t.ros[t.ros.indexOf(o)]=mkP(sp,ri(86,94),ri(23,29));}
    ['HC','OC','DC','ST'].forEach(k=>t.co[k]=mkC(k,i===mi?1:0));t.ros.forEach(p=>past(p,i));fitCap(t);autoDepth(t);}
  coachDeals();G.teams.forEach(t=>t.ros.forEach(p=>{if(p.ovr>=85)p.sb=1;}));mkMkt();for(let i=0;i<45;i++)G.fa.push(mkP(pick(POS),cl(Math.round(64+gs()*6),50,82),ri(23,34)));G.fa.forEach(p=>past(p,ri(0,31)));
  for(let y=0;y<2;y++)addPicks(G.year+y);
  mkClass();mkSched();news('You are the new GM of the '+tn(mi)+'.');
}
function mkMkt(){G.mkt=[];['HC','OC','DC','ST'].forEach(k=>{for(let i=0;i<4;i++)G.mkt.push(mkC(k));});}
function fitCap(t){let g=0;while(capUsed(t)>capBase()-4&&g++<200){const p=pick(t.ros);p.sal=Math.max(.8,Math.round(p.sal*.9*10)/10);}}
function addPicks(y){for(let r=1;r<=4;r++)for(let i=0;i<32;i++)G.picks.push({id:'k'+y+'-'+r+'-'+i,y,r,o:i,own:i});}
function mkSched(){const RR=[[[0,1],[2,3]],[[2,0],[3,1]],[[0,3],[1,2]]],Y=G.year;G.sched=[];
  const dv=(r,f)=>{const o=[];for(let d=0;d<8;d++)RR[r].forEach(([a,b])=>o.push(f?[d*4+b,d*4+a]:[d*4+a,d*4+b]));return o;};
  const PR=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]][Y%3];
  const cf=r=>{const o=[];[0,16].forEach(c=>PR.forEach(([a,b])=>{for(let i=0;i<4;i++){const x=c+a*4+i,y=c+b*4+(i+r)%4;o.push(r%2?[x,y]:[y,x]);}}));return o;};
  const ic=r=>{const o=[];for(let d=0;d<4;d++)for(let i=0;i<4;i++){const x=d*4+i,y=16+((d+Y)%4)*4+(i+r+Y)%4;o.push(r%2?[x,y]:[y,x]);}return o;};
  G.sched=[dv(0),cf(0),cf(1),dv(1),ic(0),dv(2),cf(2),cf(3),ic(1),dv(0,1),dv(1,1),dv(2,1)];}
const PORD=['Wild card','Divisional round','Conference title','The Superb Owl'];
// Seven per conference, and the 1 seed skips the first round (Sam). A bye is a bracket entry of a team against itself, already won.
const onBye=m=>m[0]===m[1],mkBye=i=>[i,i,[1,0]];
const weekTrain=()=>(G.mode==='office'?5:3)+(G.fac.train>>1);
function seeds(c){const st=standings(c),w=[];[0,1,2,3].forEach(d=>w.push(st.find(t=>(t.i>>2)%4===d)));w.sort((a,b)=>st.indexOf(a)-st.indexOf(b));return[...w,...st.filter(t=>!w.includes(t)).slice(0,3)].map(t=>t.i);}
function news(s){G.news.unshift({w:G.week,s});G.news.length=Math.min(G.news.length,30);}

// ---- values and trades ----
function pval(p,scout){let o=p.ovr,pt=p.pot;if(scout&&!p.sc){o+=p.err||0;pt+=p.perr||0;}
  const y=cl((28-p.age)/7,0,1);const eff=o+Math.max(0,pt-o)*.55*y-Math.max(0,p.age-29)*1.6;
  let v=Math.pow(Math.max(0,eff-54),2)*PM[p.pos];if(!scout){v+=(ask(p)-p.sal)*8*Math.min(p.yrs,3);if(p.inj)v*=.8;}return Math.max(1,Math.round(v));}
function rankOf(i){return standings().findIndex(t=>t.i===i);}
function standings(c){return G.teams.filter(t=>c==null||(t.i>>4)===c).sort((a,b)=>(b.w+b.d/2)-(a.w+a.d/2)||(b.pf-b.pa)-(a.pf-a.pa));}
function slotOf(k){if(G.order&&k.y===G.year)return(k.r-1)*32+G.order.indexOf(k.o)+1;const r=k.y===G.year?31-rankOf(k.o):16;return(k.r-1)*32+(G.week<3?Math.round((r+16)/2):r)+1;}
function kval(k){return Math.round(800*Math.exp(-.026*(slotOf(k)-1))*(k.y>G.year?.8:1));}
const kname=k=>k.y+' round '+k.r+(k.o!==k.own?' ('+TEAMS[k.o].a+')':'')+(G.order&&k.y===G.year?', #'+slotOf(k):'');
function needMul(t,pos,o){const d=t.ros.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr)[START[pos]-1];return !d||o>d.ovr+2?1.15:o<d.ovr-8?.75:.95;}
function bundle(vs){return vs.sort((a,b)=>b-a).reduce((s,v,i)=>s+v*Math.max(.35,1-.13*i),0);}
const pickLive=k=>k.y>G.year||(k.y===G.year&&(!G.order||slotOf(k)>(G.dp||0)));
function tradeEval(ti,give,get){const t=G.teams[ti];
  const inn=bundle(give.map(a=>a.pos?pval(a)*Math.min(1,needMul(t,a.pos,a.ovr)):kval(a))), out=get.reduce((s,a)=>s+(a.pos?pval(a)*(isStar(a)?1.15:1.03):kval(a)*1.03),0);
  let why='';const dS=(x,y)=>x.reduce((s,a)=>s+(a.pos?a.sal:0),0)-y.reduce((s,a)=>s+(a.pos?a.sal:0),0);
  if(G.cash<0&&capUsed(me())+dS(get,give)>capOf(me())&&dS(get,give)>0)why='Over the cap with no cash';
  const n=me().ros.length+get.filter(a=>a.pos).length-give.filter(a=>a.pos).length;if(n>MAXR&&n>me().ros.length)why='Your roster would pass '+MAXR+' players';
  if(G.phase==='season'&&G.week>=DEADLINE&&!why)why='The trade deadline has passed';if(G.phase==='playoffs')why='No trades during the playoffs';
  return{inn,out,why,ok:!why&&(give.length+get.length>0)&&inn>=out};}
function doTrade(ti,give,get){[...give,...get].forEach(a=>{if(a.pos){a.fr=0;a.hg=0;if(a.ovr>=85)a.sb=1;}});const t=G.teams[ti],m=me();
  give.forEach(a=>{if(a.pos){m.ros.splice(m.ros.indexOf(a),1);t.ros.push(a);}else a.own=ti;});
  get.forEach(a=>{if(a.pos){t.ros.splice(t.ros.indexOf(a),1);m.ros.push(a);}else a.own=G.me;});
  give.forEach(a=>{if(a.pos&&!(a.yrs>0)){a.yrs=ri(2,4);a.sal=ask(a);}});if(G.exp)G.exp=G.exp.filter(id=>byId(m,id)); // his deal was up: the new team signs him
  syncDepth(m);fillAI(t);autoDepth(t);
  const nm=a=>a.pos?a.n:kname(a);news('Trade with '+TEAMS[ti].c+': sent '+(give.map(nm).join(', ')||'nothing')+', got '+(get.map(nm).join(', ')||'nothing')+'.');}
function findOffers(a){const v=a.pos?pval(a):kval(a),out=[];
  for(const t of G.teams){if(t.i===G.me)continue;const want=v*(a.pos?Math.min(1,needMul(t,a.pos,a.ovr)):1)*.99;
    const pool=[...t.ros.filter(p=>!isStar(p)||v>900).map(x=>[x,pval(x)*1.03]),...G.picks.filter(k=>k.own===t.i&&pickLive(k)).map(x=>[x,kval(x)*1.03])].filter(x=>x[1]<=want&&x[1]>want*.12);
    const A=pool.filter(x=>x[1]>want*.5).sort(()=>R()-.5)[0]||pool.sort((x,y)=>y[1]-x[1])[0];if(!A)continue;
    const get=[A[0]];const rest=pool.filter(x=>x[0]!==A[0]).sort((x,y)=>y[1]-x[1]);for(const r of rest){if(get.length>2)break;if(tradeEval(t.i,[a],[...get,r[0]]).inn>=tradeEval(t.i,[a],[...get,r[0]]).out)get.push(r[0]);}
    const e=tradeEval(t.i,[a],get);if(e.ok)out.push({ti:t.i,give:[a],get,s:e.out});}
  return out.sort((x,y)=>y.s-x.s).slice(0,4);}

// ---- value for a player you can't afford (Sam): draft picks and nothing else, so his whole salary leaves ----
// Each team's best offer of up to 4 picks at the usual trade prices. tradeEval() has the final word.
const SELL={max:4,pool:10,show:4,tidy:.03}; // most picks in an offer, picks looked at per team, offers shown, how much a team would rather send fewer picks
function pickOffers(p){const out=[],v=pval(p);if(!me().ros.includes(p))return out;
  for(const t of G.teams){if(t.i===G.me)continue;const most=v*Math.min(1,needMul(t,p.pos,p.ovr))/1.03,K=G.picks.filter(k=>k.own===t.i&&pickLive(k)).map(k=>[k,kval(k)]).filter(x=>x[1]<=most&&x[1]>v*.04).sort((a,b)=>b[1]-a[1]).slice(0,SELL.pool);let best=null;
    const go=(i,l,s)=>{if(l.length){const c=s*(1-SELL.tidy*(l.length-1));if(!best||c>best.c)best={c,s,l};}if(l.length<SELL.max)for(let j=i;j<K.length;j++)if(s+K[j][1]<=most)go(j+1,[...l,K[j][0]],s+K[j][1]);};go(0,[],0);
    if(best&&tradeEval(t.i,[p],best.l).ok)out.push({ti:t.i,give:[p],get:best.l,s:best.s,c:best.c});}
  return out.sort((a,b)=>b.c-a.c).slice(0,SELL.show);}

// ---- roster upkeep ----
function fillAI(t){POS.forEach(pos=>{let n=t.ros.filter(p=>p.pos===pos).length;while(n<NEED[pos]){const c=G.fa.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr)[0];let p;if(c){G.fa.splice(G.fa.indexOf(c),1);p=c;p.sal=Math.max(.8,p.sal*.6);p.yrs=1;}else{p=mkP(pos,ri(54,62),ri(22,26));p.sal=.8;p.yrs=1;}t.ros.push(p);n++;}});
  while(t.ros.length>MAXR-2){const ex=t.ros.filter(p=>t.ros.filter(q=>q.pos===p.pos).length>NEED[p.pos]).sort((a,b)=>pval(a)-pval(b))[0];if(!ex)break;t.ros.splice(t.ros.indexOf(ex),1);G.fa.push(ex);}
  fitCap(t);}
function sign(p,yrs){const m=me();if(m.ros.length>=MAXR)return'Roster is full ('+MAXR+'). Release someone first.';if(G.cash<0&&capUsed(m)+askMe(p)>capOf(m)&&askMe(p)>.8)return'Over the cap with no cash. Get cash positive or shed salary.';
  const al=alum(p);if(p.ovr>=85)p.sb=1;G.fa.splice(G.fa.indexOf(p),1);p.sal=askMe(p);p.yrs=yrs||2;m.ros.push(p);syncDepth(m);if(al)ach('reunion');news((al?'Reunion: ':'Signed ')+p.pos+' '+p.n+(al?' is back at age '+p.age:'')+'.');return'';}
function release(p){p.fr=p.hg=0;p.left=G.year;const m=me();m.ros.splice(m.ros.indexOf(p),1);G.fa.unshift(p);syncDepth(m);news('Released '+p.pos+' '+p.n+'.');}
// Mentoring (Sam): a young backup learns each week from the best veteran or star at his position. Quarterbacks gain the most from a year on the bench.
function mentor(t,p){if(p.age>26||p.ovr>=p.pot||t.dep[p.pos].indexOf(p.id)<START[p.pos])return null;let b=null;t.ros.forEach(q=>{if(q.pos===p.pos&&q!==p&&q.ovr>=p.ovr+3&&(q.age>=p.age+3||isStar(q)&&q.age>p.age)&&(!b||q.ovr>b.ovr))b=q;});return b;}
const learnXP=(t,p,m)=>(6+Math.max(0,m.ovr-68)*.45+Math.min(5,(m.age-p.age)*.5))*(p.pos==='QB'?1.7:1)*(p.age<25?1:.75);
function gainXP(p,x,focus){if(p.ovr>=p.pot)x*=CEIL;p.xp+=x;let up=0;while(p.xp>=100){p.xp-=100;up++;const k=focus||(p.pos==='QB'&&p.dn&&p.iq>=LEARN.iq&&R()<.5?'skl':pick(ATT));p[k]=cl(p[k]+3,30,99);const j=pick(ATT.slice(0,4));p[j]=cl(p[j]+1,30,99);calc(p);p.pot=Math.max(p.pot,p.ovr);}return up;}
const trainGain=(p,t=me(),lv=G.fac.train)=>Math.round((p.age<=23?70:p.age<=26?48:p.age<=29?30:16)*(p.rk?1.35:1)*(1+(bonus(t).dev||0)+.15*lv));

// ---- records and achievements ----
const RECN={py:'passing yards',ptd:'passing touchdowns',ry:'rushing yards',recy:'receiving yards',sk:'sacks',tk:'tackles',di:'interceptions'};
function record(kind,p,st,yr){G.rec=G.rec||{game:{},season:{}};for(const k in RECN)if(st[k]>0&&st[k]>((G.rec[kind][k]||[0])[0]))G.rec[kind][k]=[Math.round(st[k]),p.n,yr,p.id];}
const ACH=[['win1','First of Many','Win a game'],['pass300','Air Traffic','300 passing yards in a game'],['rush150','Ground Control','150 rushing yards by one player in a game'],['sack3','Quarterback Allergy','3 sacks by one player in a game'],['shut','Donut Shop','Win without giving up a point'],['come','Never in Doubt','Win after trailing by 14'],['fg55','From the Parking Lot','Kick a field goal of 55 or more yards'],['doink','Doink','Hit the upright or the crossbar'],['refhit','Not in the Rulebook','Hit a referee with a kick'],['doinkin','Off the Iron and In','Make a kick off the upright or the crossbar'],['doink2','Double Doink','Hit the upright and the crossbar on one kick'],['kothru','Worth Nothing','Put a kickoff through the uprights'],['onside','Surprise!','Recover an onside kick'],['over','Eagle Eye','Win a challenge'],['born','Homegrown','Develop your own player to 85'],['perf','Undefeated','Finish a regular season 12-0'],['owl','Superb Owl','Win the Superb Owl'],['owl3','Dynasty','Win three Superb Owls with one team'],['reunion','Getting the Band Back Together','Re-sign a former player'],['hurt','He Played on One Leg','Win a playoff game with a starter playing hurt'],['tax','Money Is a Construct','Go $30M over the cap'],['gaunt','Weirdest Road Trip','Beat the Gauntlet'],['snow','Snow Angels','Win a game in the snow']];
let got={};try{got=JSON.parse(localStorage.getItem('sunday_dynasty_1_ach'))||{};}catch(e){}
function ach(k){if(got[k]||G&&G.mode==='h2h')return;got[k]=new Date().getFullYear();try{localStorage.setItem('sunday_dynasty_1_ach',JSON.stringify(got));}catch(e){}const a=ACH.find(x=>x[0]===k);if(typeof toast==='function')setTimeout(()=>toast('Achievement: '+a[1]),900);}
// ---- stats for drives nobody played ----
function bump(p,k,n){if(!p||p.fill||!n)return;p.st[k]=(p.st[k]||0)+n;p.gm=p.gm||{};p.gm[k]=(p.gm[k]||0)+n;}
function wpick(l){let s=0;l.forEach(x=>s+=x[1]);let r=R()*s;for(const x of l)if((r-=x[1])<=0)return x[0];return l[0]&&l[0][0];}
function driveStats(o,d,yds,td,to){const up=(t,k)=>depth(t,k).filter(avail),qb=up(o,'QB')[0],w=p=>Math.pow(Math.max(1,p.ovr-45),1.6);
  const rec=[...up(o,'WR').slice(0,3).map(p=>[p,w(p)*1.3]),...up(o,'TE').slice(0,2).map((p,i)=>[p,w(p)*(i?.25:.8)]),...up(o,'RB').slice(0,1).map(p=>[p,w(p)*.45])],run=[...up(o,'RB').slice(0,2).map((p,i)=>[p,w(p)*(i?.35:1)]),...(qb?[[qb,w(qb)*.12]]:[])];
  const air=Math.round(Math.max(0,yds)*cl(.76+gs()*.15,.35,1)),gr=Math.round(yds-air);let left=air,c=0;while(left>0&&c<7){const y=Math.min(left,ri(4,19)),p=wpick(rec);bump(p,'rec',1);bump(p,'recy',y);left-=y;c++;var last=p;}
  if(qb){bump(qb,'cmp',c);bump(qb,'att',c+ri(1,3));bump(qb,'py',air-left);}const rb=wpick(run);bump(rb,'car',Math.max(1,Math.round(Math.abs(gr)/4)+ri(0,1)));bump(rb,'ry',gr);
  if(td){if(R()<.66&&last){bump(qb,'ptd',1);bump(last,'rctd',1);}else bump(rb,'rtd',1);}
  const df=[...up(d,'LB').slice(0,3).map(p=>[p,w(p)*1.5]),...up(d,'S').slice(0,2).map(p=>[p,w(p)]),...up(d,'CB').slice(0,3).map(p=>[p,w(p)*.6]),...up(d,'DL').slice(0,4).map(p=>[p,w(p)*.6])];for(let i=ri(2,5);i--;)bump(wpick(df),'tk',1);
  if(!td&&R()<.2)bump(wpick([...up(d,'DL').slice(0,4).map(p=>[p,w(p)*2]),...up(d,'LB').slice(0,3).map(p=>[p,w(p)*.6])]),'sk',1);
  if(to&&R()<.65){bump(qb,'int',1);bump(wpick([...up(d,'CB').slice(0,3),...up(d,'S').slice(0,2)].map(p=>[p,w(p)])),'di',1);}}
function gameStats(o,d,pts){const td=Math.floor(pts/7),fg=Math.round((pts-td*7)/3);bump(depth(o,'K').filter(avail)[0],'fg',fg);for(let i=0;i<Math.max(7,td+fg);i++)i<td?driveStats(o,d,ri(50,78),1):i<td+fg?driveStats(o,d,ri(28,52),0):driveStats(o,d,ri(1,24),0,R()<.25);for(let i=ri(2,4);i--;)retRoll(o,ri(6,32));}
// ---- week advance ----
function simScore(a,b){const A=strength(a),B=strength(b);const f=(o,d)=>{let e=17+(o-d)*.66+gs()*7.5;e=Math.max(0,e);const td=Math.floor(e/7.6),fg=Math.round((e-td*7.6)/3.2);return td*7+fg*3;};let x=f(A.o,B.d)+(R()<.55?0:0),y=f(B.o,A.d);if(x===y)R()<.5?x+=3:y+=3;return[x,y];}
function apply(a,b,s){const x=G.teams[a],y=G.teams[b];x.pf+=s[0];x.pa+=s[1];y.pf+=s[1];y.pa+=s[0];if(s[0]>s[1]){x.w++;y.l++;}else if(s[0]<s[1]){y.w++;x.l++;}else{x.d++;y.d++;}}
function myGame(){const l=G.phase==='playoffs'?G.br:G.phase==='season'?G.sched[G.week]:null;return l&&l.find(g=>(g[0]===G.me||g[1]===G.me)&&!g[2]);}
function finishWeek(s,simmed){const bd=G.teams.map(t=>1+(bonus(t).dev||0)); // s=[user,opp] or null when not playing
  const g=myGame();const po=G.phase==='playoffs';const L=po?G.br:G.sched[G.week],PX={},off=po?L.filter(onBye).map(m=>m[0]):[];if(s)hofGame(s,po);
  L.forEach(m=>{if(m[2])return;let r;if(m===g)r=m[0]===G.me?s:[s[1],s[0]];else{const a=G.teams[m[0]],b=G.teams[m[1]];[a,b].forEach(t=>t.ros.forEach(p=>delete p.gm));r=simScore(a,b);gameStats(a,b,r[0]);gameStats(b,a,r[1]);}m[2]=r;coachXP(G.teams[r[0]>r[1]?m[0]:m[1]],po?3:1.5);if(!po)apply(m[0],m[1],r);const x=G.teams[m[0]],y=G.teams[m[1]];PX[m[0]]=perfXP(x,y,r[0],r[1]);PX[m[1]]=perfXP(y,x,r[1],r[0]);});
  proveIt(PX);
  if(g){const o=g[0]===G.me?g[1]:g[0];news((s[0]>s[1]?'Beat ':'Lost to ')+tn(o)+' '+s[0]+'-'+s[1]+'.');}
  if(s)me().ros.forEach(p=>p.tired=0);
  if(s)payWeek(g[0]===G.me,s[0]>s[1],po,s[0]-s[1]);
  G.teams.forEach(t=>t.ros.forEach(p=>{if(t.i===G.me&&s&&p.ph&&p.inj&&G.opt.inj&&R()<.1*(1-.15*G.fac.med)){const o=p.it;hurtP(p);news(p.pos+' '+p.n+' made it worse: '+o.toLowerCase()+' became '+p.it.toLowerCase()+', out '+p.inj+' weeks.');}else if(off.includes(t.i))restWeeks(p,1);else healWeek(p);p.en=100;const bx=(PX[t.i]||{})[p.id]||0;if(t.i===G.me)p.xl=perfNet(t,p,bx);else delete p.xl;const st=t.dep[p.pos].indexOf(p.id)<START[p.pos];const mt=st?null:mentor(t,p),o0=p.ovr;const up=gainXP(p,((st?PERF.base:PERF.bench)*ageXP(p)+bx+(mt?learnXP(t,p,mt):0))*bd[t.i],mt&&R()<.7?pick(['iq','skl']):undefined);if(up&&mt&&t.i===G.me)news(p.pos+' '+p.n+' is learning behind '+mt.n+(p.ovr>o0?' and is up to '+p.ovr:'')+'.');
    if(G.opt.inj&&(t.i!==G.me||simmed)&&!off.includes(t.i)&&!p.inj&&R()<.012*(1+.7*(p.wk||0))*(p.frag?RPT.frag:1)*(t.i===G.me?1-.15*G.fac.med:1)){hurtP(p);if(t.i===G.me)news(p.pos+' '+p.n+' is hurt: '+p.it.toLowerCase()+', out '+p.inj+' wk.');}}));
  G.teams.forEach(t=>t.ros.forEach(p=>delete p.sn));G.fa.forEach(healWeek);bornCheck();if(s&&!po)rollDrama();else G.drama=null;
  off.forEach(i=>{if(i!==G.me)byeGive(G.teams[i],byePick(G.teams[i]));});
  G.train=weekTrain();G.scout=Math.min(12,G.scout+4+G.fac.scout+(bonus(me()).scout||0));
  G.tell=0;if(!po){G.week++;if(over()>=30)ach('tax');if(G.week>=WEEKS){if(me().w===WEEKS)ach('perf');G.phase='playoffs';G.rd=0;G.br=[];[0,1].forEach(c=>{const q=seeds(c);G.br.push(mkBye(q[0]));[[3,4],[1,6],[2,5]].forEach(([a,b])=>G.br.push([q[a],q[b]]));});news('The playoffs are set.'+(poBye()?' You are the 1 seed and skip the Wild card round.':''));}}
  else{const W=L.map(m=>m[2][0]>m[2][1]?m[0]:m[1]);G.out=G.out||{};L.forEach(m=>{if(!onBye(m))G.out[m[2][0]>m[2][1]?m[1]:m[0]]=G.rd;});G.rd++;if(W.length===1){G.champ=W[0];if(W[0]===G.me){ach('owl');if(G.hist.filter(h=>h.c===G.me).length>=2)ach('owl3');}G.hist.unshift({y:G.year,c:W[0],w:me().w,l:me().l});news(tn(W[0])+' win the Superb Owl!');if(L[0].slice(0,2).includes(G.me))titlePay(W[0]===G.me);startOff();}else{G.br=[];for(let i=0;i<W.length;i+=2)G.br.push([W[i],W[i+1]]);}}
}
function startOff(){hofSeason();G.phase='resign';G.cap=capBase()+CAPUP;coachYear();const out=i=>G.out&&G.out[i]!=null?G.out[i]+1:0,st=standings().map(t=>t.i).reverse().sort((a,b)=>out(a)-out(b));G.out=null;const ch=G.champ;st.splice(st.indexOf(ch),1);st.push(ch);G.order=st;G.exp=[];G.dp=0;G.fa.forEach(p=>{p.age++;p.inj=Math.max(0,p.inj-16);p.ph=0;});
  G.teams.forEach(t=>{t.ros.slice().forEach(p=>{(p.y=p.y||{})[G.year]=t.i;p.age++;p.rk=0;p.ph=0;{const w=p.inj;p.inj=Math.max(0,w-16);if(w&&!p.inj){if(p.sev>=2&&!p.sx)p.wk=Math.min(3,(p.wk||0)+1);p.sx=0;}if(p.wk&&!p.inj&&R()<.4)p.wk--;}p.yrs--;
      const d=p.age>=30?-(p.age-29)*.8*R()-(p.pos==='QB'||p.pos==='K'||p.pos==='P'?-1.2:0):p.age<=26&&p.ovr<p.pot?R()*1.5:0;const n=Math.round(d);if(n)ATT.slice(0,4).forEach(k=>p[k]=cl(p[k]+n,30,99));calc(p);if(n>0)p.pot=Math.max(p.pot,p.ovr);
      if(p.age>=36||(p.age>=33&&p.ovr<66)){t.ros.splice(t.ros.indexOf(p),1);if(t.i===G.me)news(p.pos+' '+p.n+' retired.');return;}
      if(p.yrs<=0){if(t.i===G.me)G.exp.push(p.id);else if(R()<(alum(p)?.2:.55)){p.yrs=ri(2,4);p.sal=ask(p);}else{t.ros.splice(t.ros.indexOf(p),1);G.fa.push(p);}}});syncDepth(t);if(t.i!==G.me)t.ros.forEach(p=>{if(canOp(p))offSurgery(p);});});hofSweep();}
function resign(p){const c=askTitle(p);if(G.cash<0&&capUsed(me())-p.sal+c>capOf(me()))return'Over the cap with no cash.';p.sal=c;p.yrs=3;G.exp.splice(G.exp.indexOf(p.id),1);news('Re-signed '+p.pos+' '+p.n+'.');return'';}
function toFA(){const m=me();(G.cexp||[]).slice().forEach(k=>coachTalk(k,'pay'));G.exp.forEach(id=>{const p=byId(m,id);if(p){p.fr=p.hg=0;p.left=G.year;m.ros.splice(m.ros.indexOf(p),1);G.fa.push(p);}});G.exp=[];syncDepth(m);G.fa=G.fa.filter(p=>p.age<36).sort((a,b)=>b.ovr-a.ovr).slice(0,150);G.phase='fa';hofSweep();G.fa.filter(alum).slice(0,4).forEach(p=>{if(p.y[G.year]!==G.me)news('Former '+TEAMS[G.me].n+' '+p.pos+' '+p.n+' is a free agent at '+p.age+' and would take a discount to return.');});}
function toDraft(){ // AI signs the best leftovers first
  G.teams.forEach(t=>{if(t.i===G.me)return;for(let k=0;k<3;k++){const c=G.fa.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,25).find(p=>needMul(t,p.pos,p.ovr)>1.1&&capUsed(t)+ask(p)<capBase());if(c){G.fa.splice(G.fa.indexOf(c),1);c.sal=ask(c);c.yrs=ri(1,3);t.ros.push(c);}}});
  G.phase='draft';G.dp=0;G.log=[];}
const curPick=()=>{const n=G.dp;if(n>=128)return null;const r=Math.floor(n/32)+1,o=G.order[n%32];return G.picks.find(k=>k.y===G.year&&k.r===r&&k.o===o);};
function draftP(p){const k=curPick(),t=G.teams[k.own];G.cls.splice(G.cls.indexOf(p),1);p.yrs=4;p.rk=1;delete p.kg;p.sal=Math.max(.8,Math.round(60*Math.exp(-.03*G.dp))/10);p.dn=G.dp+1;if(p.ovr>=85)p.sb=1;delete p.err;delete p.perr;t.ros.push(p);if(k.own===G.me){p.hg=1;syncDepth(t);}G.log.unshift({n:G.dp+1,t:k.own,p:p.n,pos:p.pos});if(k.own===G.me)news('Drafted '+p.pos+' '+p.n+' at #'+(G.dp+1)+'.');G.dp++;}
function aiDraft(){const k=curPick(),t=G.teams[k.own];const c=G.cls.slice(0,22).map(p=>[p,(pval(p,1)+20)*needMul(t,p.pos,p.ovr+6)*(.85+R()*.3)]).sort((a,b)=>b[1]-a[1])[0][0];draftP(c);}
function newSeason(){G.cls.forEach(p=>{delete p.err;delete p.perr;if(R()<.4)G.fa.push(p);});G.picks=G.picks.filter(k=>k.y>G.year);G.year++;addPicks(G.year+1);G.order=null;G.week=0;G.phase='season';G.train=8+(G.fac.train>>1);G.scout=4+G.fac.scout+(bonus(me()).scout||0);
  G.teams.forEach(t=>{t.w=t.l=t.d=t.pf=t.pa=0;t.ros.forEach(p=>{const s=p.st;for(const k in s)if(s[k]&&(t.i===G.me||RECN[k])){p.car=p.car||{};p.car[k]=Math.round((p.car[k]||0)+s[k]);}p.st={};delete p.gm;p.en=100;});if(t.i!==G.me){fillAI(t);autoDepth(t);}else{POS.forEach(pos=>{while(t.ros.filter(p=>p.pos===pos).length<START[pos]){const p=mkP(pos,ri(54,60),23);p.sal=.8;p.yrs=1;t.ros.push(p);news('Signed camp body '+p.pos+' '+p.n+' to fill a hole.');}});while(t.ros.length>MAXR){const x=t.ros.filter(p=>!p.fr&&t.ros.filter(q=>q.pos===p.pos).length>START[p.pos]).sort((a,b)=>pval(a)-pval(b))[0];t.ros.splice(t.ros.indexOf(x),1);x.left=G.year;G.fa.push(x);news('Cut '+x.pos+' '+x.n+' to reach the '+MAXR+'-man limit.');}syncDepth(t);}});
  G.fa=G.fa.sort((a,b)=>b.ovr-a.ovr).slice(0,70);hofSweep();mkMkt();mkClass();mkSched();news('Training camp: 8 sessions available before week 1.');}
const KEY='sunday_dynasty_1_'; // the game's first name: keep it, or everyone loses their saves
const clean=v=>typeof v==='string'?v.replace(/[<>"`&]/g,''):Array.isArray(v)?v.map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>/^[\w -]{1,40}$/.test(k)&&k!=='__proto__').map(([k,x])=>[k,clean(x)])):v;
async function pack(txt){const st=new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip')),b=new Uint8Array(await new Response(st).arrayBuffer());let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return'SD1.'+btoa(o);}
async function gunz(code){const b=Uint8Array.from(atob(code.slice(4)),c=>c.charCodeAt(0));return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}
async function unpack(code){code=code.replace(/\s+/g,'');if(!code.startsWith('SD1.'))throw Error('not a save code');const g=clean(JSON.parse(await gunz(code)));
  if(g.v!==1||!['dynasty','office','run'].includes(g.mode)||!Array.isArray(g.teams)||g.teams.length<32||!g.teams[g.me]||!g.teams.every(t=>Array.isArray(t.ros)&&t.ros.every(p=>PM[p.pos]&&isFinite(p.id)&&isFinite(p.ovr)))||!OSCH[g.teams[g.me].os]||!DSCH[g.teams[g.me].ds])throw Error('save is damaged');return g;}
// ===================== GAUNTLET (roguelike run) =====================
const FOES=[['Office Park','Interns','INT','#7d8a94','#ffffff','Unpaid','Just happy to be here','',{},-7],['Night Shift','Bakers','BKR','#c98a3c','#fff3d8','Buttered Field','The ball is slick: fumbles are 5 times as likely, both ways','butter',{RB:2},-4],['HOA','Enforcers','HOA','#4d6b57','#efe6c9','Bylaws','You get flagged 3 times as often','refs',{DB:3},-3],
 ['Retired','Magicians','MAG','#4b2a7b','#ffd84a','Misdirection','Their jukes nearly always work','juke',{REC:3,RB:3},-1],['Goblin','Accountants','GOB','#3f7a35','#f2e06a','Creative Bookkeeping','They start the game up 7-0','lead',{QB:2},0],['Windmill','Cult','WND','#b9b2a0','#b03a2a','Eternal Gale','28 mph wind on every kick','wind',{DL:3,OL:3},1],
 ['Mascot','Union','MSC','#d8588a','#fff06a','Oversized','Giant linemen on both sides','giant',{OL:7,DL:7},2],['The','Superb Owls','OWL','#3a3f52','#e8e2c8','Hoot','All seeing: they read every play instantly','owl',{QB:4,DB:4,read:.2},4]];
FOES.forEach(f=>TEAMS.push(Object.assign(T_(f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[8],'Neutral ground','open'),{mod:f[7],lv:f[9]})));
const REL={gloves:['Stickum Jar','Receivers +6',{REC:6}],boots:['Rocket Boots','Your team runs faster and dash lasts longer'],sled:['Haunted Blocking Sled','Offensive line +6',{OL:6}],whistle:['Blitz Whistle','Defensive line +6',{DL:6}],glass:['Cracked Hourglass','Time nearly stops while you aim'],
 magnet:['Magnet Football','Throws bend toward your receivers'],ball:['Crystal Ball','See the defensive call before the snap'],fifth:['Fifth Down Card','You get five downs'],coupon:['Touchdown Coupon','Your touchdowns are worth 8'],ref:['Bribed Referee','Opponents get flagged 4 times as often'],
 butter:['Butter Launcher','Opponents fumble 6 times as often'],cleats:['Spring Cleats','Jukes cost less and rarely fail'],tee:['Giant Kicking Tee','Kicks carry 15% farther',{leg:.15}],cola:['Bottomless Sports Drink','Players tire half as fast',{sta:.5}],turf:['Sticky Turf','Opponents -4 to everything'],net:['Fishing Net','Corners and safeties +6',{DB:6}],book:['Stolen Playbook','Quarterback +6',{QB:6}],drum:['War Drum','Linebackers and backs +5',{LB:5,RB:5}]};
const META=[['heart','Extra heart','Start each run with one more loss to spare',6],['scout','Better scouts','Your starting roster is 3 points better',8],['pack','Bigger bag','Choose from 4 rewards, not 3',10]];
let meta={f:0,own:[]};try{meta=JSON.parse(localStorage.getItem(KEY+'meta'))||meta;}catch(e){}
const saveMeta=()=>{try{localStorage.setItem(KEY+'meta',JSON.stringify(meta));}catch(e){}};
function mkTeam(i,lv){const t={i,ros:[],co:{},dep:{},os:pick(OS),ds:pick(DS),w:0,l:0,d:0,pf:0,pa:0};POS.forEach(p=>{for(let k=0;k<NEED[p];k++)t.ros.push(mkP(p,cl(Math.round((k<START[p]?72:62)+lv+gs()*5),45,97),ri(22,32)));});autoDepth(t);return t;}
function newRun(mi){newLeague(mi,'run');G.run={n:0,hp:3+(meta.own.includes('heart')?1:0),rel:[],won:0};G.opt.ql=Math.min(G.opt.ql,90);G.teams=G.teams.slice(0,32);G.teams[mi]=mkTeam(mi,meta.own.includes('scout')?0:-3);G.fa=[];G.cls=[];G.picks=[];for(let i=0;i<8;i++)G.teams[32+i]=mkTeam(32+i,TEAMS[32+i].lv);G.teams.forEach((t,i)=>{if(i<32&&i!==mi)t.ros=[];});}
function rewards(first){const out=[],n=meta.own.includes('pack')?4:3,used={};
  if(first){const ps=POS.filter(k=>!['OL','K','P'].includes(k)).sort(()=>R()-.5).slice(0,n);return ps.map(pos=>{const p=mkP(pos,ri(90,95),25);if(p.tr<0)p.tr=0;return{k:'p',p};});}
  const rs=Object.keys(REL).filter(k=>!G.run.rel.includes(k)).sort(()=>R()-.5);out.push({k:'r',r:rs[0]});if(rs[1])out.push({k:'r',r:rs[1]});
  const pos=pick(POS.filter(k=>k!=='K'&&k!=='P')),p=mkP(pos,cl(80+G.run.n*2+ri(0,5),80,97),25);out.push({k:'p',p});if(n>3)out.push({k:'r',r:rs[2]});if(R()<.35)out[1]={k:'t'};if(G.run.hp<3&&R()<.4)out[0]={k:'h'};return out;}
function takeReward(w){const m=me();if(w.k==='r')G.run.rel.push(w.r);else if(w.k==='h')G.run.hp++;else if(w.k==='t')m.ros.forEach(p=>{ATT.forEach(a=>p[a]=cl(p[a]+2,30,99));calc(p);});else{const l=depth(m,w.p.pos),low=l[l.length-1];if(low)m.ros.splice(m.ros.indexOf(low),1);m.ros.push(w.p);autoDepth(m);}}
