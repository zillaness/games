// Loads the simulation out of the newest built page, so the tests always check what ships.
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),pg=fs.readdirSync(dir).filter(f=>/^slot_racer_v.*\.html$/.test(f)).sort().pop();
const page=fs.readFileSync(path.join(dir,pg),'utf8'),src=page.slice(page.indexOf('/* ---------- SIMULATION'),page.indexOf('/* ---------- Settings and records'));
const S=new Function(src+';return {placeCar,gasOnly,makeRival,rivalDrive,draftOf,nextCorner,raceLine,CARS,makeTrack,newCar,stepCar,makeDriver,drive,contact,speedPlan,at,DT,headAt,posAt,wrapA,clamp,G,PEAK,WIN}')();
S.src=src;S.page=pg;module.exports=S;
S.lap=function(T,spec,drv,{laps=2,max=200}={}){const c=S.newCar(spec,T,T.len-20,T.line[0]);c.prog=-20;const times=[];let t=0,last=0,n=0,mb=0,vm=0,out=0;
 while(times.length<laps+1&&t<max){const[p,w]=drv(c,t);S.stepCar(c,p,w,S.DT);t+=S.DT;mb=Math.max(mb,Math.abs(c.beta));vm=Math.max(vm,c.vx);out=Math.max(out,Math.abs(c.d));if(c.prog>=n*T.len){times.push(t-last);last=t;n++;}}
 return{times:times.slice(1).map(x=>+x.toFixed(2)),beta:+(mb*57.3).toFixed(0),vmax:+(vm*2.237).toFixed(0),out:+out.toFixed(1),spins:c.spins,hits:c.hits,ev:c.ev.slice(0,8)}};
if(require.main===module){const T=S.makeTrack();console.log('len',T.len|0,T.corners.map(c=>c.name+' '+c.s+'-'+c.e+' R'+(1/c.kmax).toFixed(0)));
for(const c of S.CARS)for(const sk of [.7,.85,.95,1,1.05,1.12]){const D=S.makeDriver(T,c,sk);console.log(c.id,sk,JSON.stringify(S.lap(T,c,k=>S.drive(D,k))))}
for(const c of S.CARS)console.log('flat',c.id,JSON.stringify(S.lap(T,c,k=>[1,T.line[Math.round(k.s+k.vx*.25)%T.N]])))}
