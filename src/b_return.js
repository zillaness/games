// ---- WHO RETURNS KICKS IS A TRADEOFF (Sam): older players get hurt more on returns, young ones hold up, and a rookie learns a lot from them. ----
// risk: chance of an injury each time he is tackled on a return, by age, from 23 down to 33 up; every other tackle is .009. frag, nagging injuries and playing hurt still multiply it (hurtRisk).
// per, yd, td: XP for a return, for each yard and for a touchdown, before share. share: how much of it he gets: a rookie (or anyone 22 or younger, because a new league has no rookies), under 25, under 29, older. cap: the most a game can add, also before share. n, hit: returns in a usual game, and how many of those end in a tackle, for the numbers on the screen.
const RET={from:23,risk:[.004,.005,.006,.008,.011,.015,.02,.026,.032,.038,.045],max:.3,per:5,yd:.12,td:8,cap:34,share:[1,.45,.15,.05],n:4,hit:3.2};
const retRisk=p=>Math.min(RET.max,RET.risk[cl(p.age-RET.from,0,RET.risk.length-1)]*hurtRisk(p)*(me().ros.includes(p)?1-.15*G.fac.med:1));
const retShare=p=>RET.share[p.rk||p.age<=22?0:p.age<25?1:p.age<29?2:3];
const retXP=(p,n,y,td)=>Math.min(RET.cap,RET.per*n+RET.yd*Math.max(0,y)+RET.td*td)*retShare(p);
const retGm=p=>p.gm&&p.gm.kr?retXP(p,p.gm.kr,p.gm.kry||0,p.gm.krt||0):0;
const retLearn=()=>!G.run&&['dynasty','office'].includes(G.mode);
// Every return that was run back, played or rolled. hit: he was tackled. Returns what to say if he is hurt.
function retDone(p,yds,td,hit){if(!p||p.fill)return'';bump(p,'kr',1);bump(p,'kry',Math.max(0,Math.round(yds)));if(td)bump(p,'krt',1);
  if(!hit||!G.opt.inj||R()>=retRisk(p))return'';hurtP(p);return lastN(p)+' is hurt: '+p.it.toLowerCase()+', out '+p.inj+' wk';}
// The same without playing it, for side s of this game or for team t in a game between computer teams
function retRoll(t,yds){if(h2h())return;const p=returner(t),s=retDone(p,yds,0,R()<RET.hit/RET.n);if(s&&t===me()){news(p.pos+' '+p.n+' was hurt on a return: '+p.it.toLowerCase()+', out '+p.inj+' wk.');if(M&&!M.auto&&!M.note)M.note=s+'.';}}
// what the Returns tab says about him
function retSays(p){const o=[];if(G.opt.inj){const r=1-(1-retRisk(p))**RET.hit,n=Math.max(1,Math.round(r*100));o.push('<span class="'+(n>=8?'bad':n>=4?'gd':'ok')+'">'+n+'% injury risk a game</span>');}
  if(retLearn()){const x=perfNet(me(),p,retXP(p,RET.n,RET.n*20,0));o.push(x?'about +'+x+' XP a game':'no extra XP');}return o.join(', ');}
