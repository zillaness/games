// The PRD's drift save test: arrive at the hairpin too fast by X, then (A) keep driving tidily or (B) throw it into a slide
const S=require('./lap.js');const T=S.makeTrack(),h=T.corners[0];
function go(spec,over,how,hold=.55,a0=.3,trace,init=1,st=0){const D=S.makeDriver(T,spec,.93),c=S.newCar(spec,T,120,D.line[120]);c.vx=40;let t=0,out=0,mb=0,hot=0,ph=0,n=0;
 while(c.prog<405&&t<20){const s=c.prog,turn=s>h.s+2&&s<h.e-8;D.over=s<h.s+2?over:1;let[p,w]=S.drive(D,c);if(!hot&&s>=h.s+2)hot=c.vx;
  if(how=='drift'&&s>h.s+st&&s<h.e-6&&ph<3){const b=Math.abs(c.beta);if(ph==0){p=init;if(b>a0*.7)ph=1}else{p=S.clamp(hold+(a0-b)*2.2,0,1);if(c.vx<12.2&&s>h.apex-8)ph=3}w=4.5;D.pedal=p}
  S.stepCar(c,p,w,S.DT);t+=S.DT;mb=Math.max(mb,Math.abs(c.beta));if(s>h.s-10)out=Math.max(out,Math.abs(c.d)-T.W);if(trace&&n++%36==0)console.log(s|0,c.vx.toFixed(1),p.toFixed(2),'d',c.d.toFixed(1),'b',(c.beta*57).toFixed(0));if(c.mode!='drive')return{hot:+hot.toFixed(1),out:99}}
 return{hot:+hot.toFixed(1),t:+t.toFixed(2),out:+out.toFixed(1),b:+(mb*57.3).toFixed(0),ve:+c.vx.toFixed(1)}}
function bestDrift(spec,o){let b=null;for(const hold of [.3,.45,.6,.75])for(const a of [.3,.42,.55])for(const init of [-1,-.5,0,1])for(const st of [-10,-2,6]){const r=go(spec,o,'drift',hold,a,0,init,st);if(r.out<=.3&&(!b||r.t<b.t))b={...r,hold,a,init,st}}return b}
module.exports={go,bestDrift};
if(require.main===module)for(const c of S.CARS){if(process.argv[2]&&process.argv[2]!=c.id)continue;for(const o of [1,1.05,1.1,1.15,1.2,1.25,1.3,1.35]){const a=go(c,o,'tidy'),b=bestDrift(c,o);console.log(c.id,o,'tidy',JSON.stringify(a),' drift',JSON.stringify(b))}}
