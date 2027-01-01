// What ships in v0.2: gas-only control. node gtests.js
const S=require('./lap.js');require('./pad.js');require('./gas.js');const T=S.makeTrack(),h=T.corners[0];let bad=0;
const ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n+'  '+(d||''));if(!c)bad++};const [M,F,A]=S.CARS;
// hairpin arrived at too fast: just let go, or let go and then catch it with gas. Best of a small search.
const hot=(spec,o,plan)=>{const D=S.makeDriver(T,spec,.93),au=S.makeDriver(T,spec,.9),c=S.newCar(spec,T,120,T.line[120]);c.vx=40;let t=0,out=0,mb=0,hv=0,ph=0;while(c.prog<405&&t<20){const s=c.prog;D.over=s<h.s+2?o:1;let g=S.drive(D,c)[0];g=g<-.03?null:Math.max(0,g);if(!hv&&s>=h.s+2)hv=c.vx;const b=Math.abs(c.beta);
 if(plan&&s>h.s+plan.st&&s<h.e-6&&ph<2){if(ph==0){g=plan.kick;if(b>plan.a*.7)ph=1}else{g=S.clamp(plan.hold+(plan.a-b)*2.2,0,1);if(c.vx<12.2&&s>h.apex-8)ph=2}}
 S.stepCar(c,S.gasOnly(c,g),S.placeCar(au,c,null,S.DT,false),S.DT);t+=S.DT;mb=Math.max(mb,b);if(s>h.s-10)out=Math.max(out,Math.abs(c.d)-T.W);if(c.mode!='drive')return{hv,out:99,t:99}}return{hv:+hv.toFixed(1),t:+t.toFixed(2),out:+out.toFixed(1),b:+(mb*57.3).toFixed(0)}};
const clean=hot(M,1);let lift=clean,save=null;for(let o=1;o<1.5;o+=.02){const l=hot(M,o);if(l.out<=.3&&l.hv>lift.hv)lift=l;for(const st of [-8,0,8])for(const kick of [1,.7])for(const a of [.3,.42,.55])for(const hold of [.3,.5,.7]){const r=hot(M,o,{st,kick,a,hold});if(r.out<=.3&&r.b>=14&&(!save||r.hv>save.hv))save=r}}
console.log('RWD hairpin: clean',JSON.stringify(clean),'| fastest entry just letting go',JSON.stringify(lift),'| fastest entry caught with gas',JSON.stringify(save));
ok('a drift save works with gas alone',save&&save.hv>clean.hv*1.08&&save.t>clean.t);
for(const c of S.CARS){const b=S.gasLap(c,.9),f=S.gasLap(c,.9,{flat:1});ok(c.id+': tidy gas-only laps, no spins or hits',!b.spins&&!b.hits,b.times[1]+' s');ok(c.id+': flat out is much slower',f.times[1]>b.times[1]*1.25,f.times[1]+' s');
 const p=l=>S.gasPass(c,{from:60,to:420,gap:9,late:l});ok(c.id+': letting go a little late passes',p(1.06).end>2&&p(1.12).end>2);ok(c.id+': letting go far too late loses out',p(1.3).end<-5)}
const ex=(c,e)=>S.gasPass(c,{from:700,to:T.len+230,gap:9,top:1,early:[e,1230],z:[0,1]}).end;ok('earliest clean full gas out of the sweeper: AWD, then FWD, then RWD',ex(A,900)>0&&ex(F,900)<0&&ex(F,940)>0&&ex(M,940)<0&&ex(M,960)>0);
console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
