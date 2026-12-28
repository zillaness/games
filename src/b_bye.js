// ---- bye week (Sam): one week off for the whole league after week 6, and one pick for what to do with it. ----
// No game, no pay and no running costs. Everybody rests a week, then the pick adds to that. Computer teams heal if a starter is hurt and practice if not.
// All the numbers are here. G.bye is the last season whose bye is spent, G.bk what was picked.
const BYE={after:6,heal:2,train:3,cash:5};
const byeOn=()=>!!G&&(G.mode==='dynasty'||G.mode==='office')&&G.phase==='season'&&G.week===BYE.after&&G.bye!==G.year;
const BYEN={heal:'Healed up',train:'Practiced',cash:'Made money'};
const benched=p=>p.inj>0&&p.it==='Suspended'; // a suspension counts games, so a week off does not serve it
function restWeeks(p,n){if(benched(p))return;const ph=p.ph;p.ph=0;while(n--)healWeek(p);if(p.inj)p.ph=ph;}
const byeHurt=t=>t.ros.filter(p=>p.inj>0&&!benched(p));
function takeBye(k){if(!byeOn()||!BYEN[k])return false;G.bye=G.year;G.bk=k;
  G.teams.forEach(t=>{const mine=t.i===G.me,c=mine?k:byeHurt(t).some(p=>t.dep[p.pos].indexOf(p.id)<START[p.pos])?'heal':'train';
    t.ros.forEach(p=>{restWeeks(p,1+(c==='heal'?BYE.heal:0));if(c==='heal'&&!p.inj)p.wk=0;p.en=100;});
    if(!mine&&c==='train')t.ros.filter(p=>p.ovr<p.pot).sort((a,b)=>trainGain(b,t,0)*(b.pot-b.ovr)-trainGain(a,t,0)*(a.pot-a.ovr)).slice(0,BYE.train).forEach(p=>gainXP(p,trainGain(p,t,0)));});
  G.fa.forEach(p=>restWeeks(p,1));
  if(k==='train')G.train+=BYE.train;
  if(k==='cash'){G.cash=Math.round((G.cash+BYE.cash)*10)/10;G.led.unshift({w:'Bye week',gate:BYE.cash,merch:0,win:0,tax:0,up:0,n:BYE.cash});G.led.length=Math.min(G.led.length,16);}
  news('Bye week: '+(k==='heal'?'the team rested and healed up.':k==='train'?'extra practice, '+BYE.train+' more training sessions.':'fan events brought in $'+BYE.cash+'M.'));return true;}
function byePanel(){const m=me(),h=byeHurt(m),w=m.ros.filter(p=>p.wk&&!p.inj),g=myGame(),o=g&&(g[0]===G.me?g[1]:g[0]),wk=n=>n>0?'out '+n+'w':'ready';
  const hurt=h.sort((a,b)=>b.ovr-a.ovr).slice(0,3).map(p=>esc(p.n)+' '+p.pos+': '+wk(p.inj-1-BYE.heal)+(p.inj>1?' ('+wk(p.inj-1)+' otherwise)':'')).join('<br>')+(h.length>3?'<br>and '+(h.length-3)+' more':'');
  const card=(k,t,d,x)=>'<button data-a="bye" data-v="'+k+'" style="flex:1 1 200px;padding:10px;text-align:left;display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start"><b class="gd" style="font-size:18px">'+t+'</b><span style="font-weight:500">'+d+'</span><small class="dim" style="font-weight:500">'+x+'</small></button>';
  return'<div class="pan"><h2>Bye week</h2><p class="dim" style="margin:4px 0 8px">No game this week, and everyone gets a week of rest. Pick one thing to do with it.'+(o!=null?' Next up: '+tn(o)+'.':'')+'</p><div class="row" style="flex-wrap:wrap;align-items:stretch">'
   +card('heal','Heal up','Injuries heal '+BYE.heal+' extra weeks and nagging injuries clear',(hurt||'Nobody is hurt')+(w.length?'<br>'+w.length+' nagging injur'+(w.length===1?'y':'ies'):''))
   +card('train','Practice',BYE.train+' extra training sessions','You have '+G.train+' now. Use them before the next game')
   +card('cash','Make money','$'+BYE.cash+'M from fan events','You have '+v$(G.cash)+' now')+'</div></div>';}
