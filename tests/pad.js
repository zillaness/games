const S=require('./lap.js');
S.pad=R=>{const N=Math.round(2*Math.PI*R),T={N,ds:2*Math.PI*R/N,len:2*Math.PI*R,X:[],Y:[],H:[],K:[],W:30,WL:[],WR:[],line:[]};for(let i=0;i<N;i++){const a=i/N*2*Math.PI;T.X.push(R*Math.sin(a));T.Y.push(-R*Math.cos(a));T.H.push(S.wrapA(a));T.K.push(1/R);T.WL.push(99);T.WR.push(99);T.line.push(0)}return T};
// settle at a share of the corner limit, then do something with the pedal
S.padRun=(spec,share,act,{R=45,t=2.5}={})=>{const T=S.pad(R),c=S.newCar(spec,T,0,0),v0=Math.sqrt(spec.mu*9.81*R)*share;c.vx=v0;c.r=v0/R;let I=0;
 for(let i=0;i<4*240;i++){const e=v0-c.vx;I=S.clamp(I+e*S.DT*.4,0,.6);S.stepCar(c,S.clamp(e*.3+I,-.3,.8),0,S.DT)}
 const o={share,v0:+c.vx.toFixed(1),hold:+I.toFixed(2),d0:+c.d.toFixed(1),b0:+(c.beta*57.3).toFixed(0)};let mb=0,md=0,ts=null;for(let i=0;i<t*240;i++){S.stepCar(c,typeof act=='function'?act(c,i*S.DT):act,0,S.DT);if(c.mode!='drive'&&ts===null)ts=+(i*S.DT).toFixed(2);if(ts===null){mb=Math.max(mb,-c.beta);md=Math.min(md,c.d)}}
 o.beta=+(mb*57.3).toFixed(0);o.wide=+(-md).toFixed(1);o.spin=ts;o.v=+c.vx.toFixed(1);return o};
if(require.main===module)for(const c of S.CARS){for(const [n,a] of [['hold',null],['.5',.5],['.7',.7],['full',1],['lift',0],['brake.3',-.3],['brake1',-1]]){const r=S.padRun(c,.93,a===null?(k=>S.clamp((26-k.vx)*.3,0,.3)):a);console.log(c.id,n.padEnd(8),JSON.stringify(r))}}
