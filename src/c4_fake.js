// ---- fake kicks (Sam) ----
// After the snap on a field goal, extra point or punt you can keep the ball: the holder (your punter, or the backup quarterback when one kicker does it all) stands up, or the punter pulls it down, and it is a live play. He can run or throw.
// Everyone starts from where the rush has got to, so an early fake catches them flat and a late one is a scramble. A fake on an extra point is a try for two.
// arm: whoever holds throws with this, punter, kicker or backup quarterback, so one kicker for everything is no advantage on a fake (Sam). Better than a kicker, just below a typical backup quarterback (about 60). cold: how long the men in coverage take to see it. slip: a man going for the block flies past for a moment.
const FAKE={arm:{pow:57,skl:58,iq:55,spd:62},cold:[.3,.5],slip:.4,spot:7.4};
// The special teams coach drills them (Sam): every level above 1 takes whoever holds, and the punter, a quarter of the way from arm to DRILL, which throws like a good backup quarterback. His Trick Plays talent adds seconds to cold (fake in CTAL).
const DRILL={pow:66,skl:70,iq:66};
const stLv=t=>t.co&&t.co.ST?cl(t.co.ST.lv,1,5):1;
function fakeArm(t){const o=Object.assign({},FAKE.arm);for(const k in DRILL)o[k]+=(DRILL[k]-o[k])*(stLv(t)-1)/4;return o;}
const FAKES={fg:P('Heavy','Fake field goal','corner','seam','drag','flat','block',{fake:1}),xp:P('Heavy','Fake extra point','corner','post','drag','flat','block',{fake:1}),punt:P('Heavy','Fake punt','corner','seam','drag','flat','block',{fake:1})};
const FAKE_D=D('4-3','Kick block',[B_,B_,B_],[M_,M_],[Z(15,0),M_],'Everyone rushes');
const canFake=()=>!!K&&!!FAKES[K.kind]&&(K.st==='aim'||K.st==='snap')&&!K.end&&!K.go&&!call2();
function fakeBtn(on){if(duo()){duoFake(on);return;}const e=$('pre');if(on===!!e.dataset.fake)return;if(on){e.dataset.fake=1;e.className='';e.innerHTML=btn('Keep it','fake');}else{delete e.dataset.fake;e.className='hide';e.innerHTML='';}}
// With one kicker for everything he can't hold for himself, so the backup quarterback does.
const holder=t=>oneK()?depth(t,'QB').filter(avail)[1]||filler('QB'):kicker(t,'P');
function fakeKick(){if(!canFake())return;if(K.st==='snap'){K.fk=1;return;}
  const k=K,q=k.kind==='punt'?k.p:holder(me()),s=-dir();K=null;fakeBtn(false);if(k.kind==='xp'){M.pat=1;twoPt();}
  UI.coach=false;UI.lob=false;setup(FAKES[k.kind],FAKE_D,false);const los=M.los,x0=los-FAKE.spot,h=L.qb,at=(a,x,y)=>{a.x=cl(x,-9,109);a.y=cl(CY+y,1,FW-1);};
  h.p=q;h.kp=fakeArm(me());at(h,x0,k.kind==='punt'?0:.6);L.me=h;
  L.rec.forEach(a=>{const w={X:[-1,-6.4],Z:[-1,6.4],S:[-.6,-5],T:[-.6,5],R:[-FAKE.spot-1,-2]}[a.role];at(a,los+w[0],w[1]);if(a.role==='R'&&k.kind!=='punt'){a.p=k.p;a.kp=fakeArm(me());}setRoute(a);});
  // the seven who are coming, where the rush had them, and the men still blocked
  const ru=L.ag.filter(a=>a.side==='D'&&'DL LB'.includes(a.p.pos)).sort((a,b)=>a.y-b.y),df=k.df.slice().sort((a,b)=>a.y*s-b.y*s),ol=L.ag.filter(a=>a.role==='OL');
  ru.forEach((a,i)=>{const d=df[i];at(a,x0+d.x,d.y*s);a.as=B_;a.bt=0;a.fm=Math.min(a.fm,1);if(d.k==='line'){const o=ol.filter(o=>!o.eng).sort((p,q)=>dist(p,a)-dist(q,a))[0];if(o&&dist(o,a)<2.6){a.eng=o;o.eng=a;a.et=0;}}else a.stun=FAKE.slip;});
  L.ag.forEach(a=>{if(a.side!=='D'||ru.includes(a))return;const c=FAKE.cold[0]+R()*FAKE.cold[1]+(M.bn[0].fake||0);a.rd+=c;a.x=los+(spotOn(a)==='CB'?2.5:7+R()*3);if(a.man)a.y=cl(a.man.y+(CY-a.man.y)*.4,1,FW-1);a.bit=c;a.beat=c+.4;});
  snap();L.ball.x=h.x;L.ball.y=h.y;M.phase='live';addTxt(h,k.kind==='punt'?'He keeps it!':"It's a fake!",'#ffd84a');cam={x:cl(los+4,18,82),y:CY,s:H/36};ac=0;$('hint').textContent='';padMode();}
