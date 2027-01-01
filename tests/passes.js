// Dive bomb at the hairpin and better-exit pass onto the main straight, timed well and badly, against a Medium rival
const S=require('./lap.js');const T=S.makeTrack();
function race(spec,{from,to,gap,atk}){const d=S.makeRival(T,spec,'medium',()=>.5),b=S.makeDriver(T,spec,.72);const L=S.newCar(spec,T,from,T.line[from]),A=S.newCar(spec,T,S.clamp(0,0,0)+((from-gap)+T.len)%T.len,T.line[((from-gap)+T.N)%T.N]);
 L.prog=from;A.prog=from-gap;const v=Math.min(40,d.plan.v[from]);L.vx=A.vx=v;let ahead=null,con=0,t=0,log={};
 while(L.prog<to&&t<60){A.draft=S.draftOf(A,L);const rl=S.rivalDrive(d,L,A,S.DT);const ra=atk(A,L,b,log);S.stepCar(L,...rl,S.DT);S.stepCar(A,...ra,S.DT);if(S.contact(A,L))con+=S.DT;t+=S.DT;const g=A.prog-L.prog;if(g>1&&ahead===null)ahead=A.prog|0}
 return{passedAt:ahead,end:+(A.prog-L.prog).toFixed(1),touch:+con.toFixed(2),spins:A.spins,hits:A.hits}}
const H=T.corners[0],top=.92;
const dive=(late,start)=>(A,L,b)=>{const s=A.prog%T.len,inn=s>start&&s<H.apex+6;b.over=s>start-40&&s<H.s+6?late:1;const r=S.drive(b,A);r[0]=Math.min(r[0],top);if(inn)r[1]=4.6;else if(s<=start){const g=L.prog-A.prog;if(g<6.5&&A.vx>L.vx)r[0]=Math.min(r[0],0)}return r};
// exit pass through the sweeper: early power, then pull out of the draft
const exit=(slow,pw,full=945)=>(A,L,b)=>{const s=A.prog<T.len?A.prog:A.prog-T.len,g=L.prog-A.prog;b.over=s>700&&s<860?slow:1;const r=S.drive(b,A);if(s>pw||s<400)r[0]=Math.max(r[0],s>full||s<200?1:r[0]);r[0]=Math.min(r[0],1);if((s<200)&&g<14&&g>-5)r[1]=L.d>0?L.d-2.8:L.d+2.8;else if(g<6&&g>0&&Math.abs(A.d-L.d)<2)r[0]=Math.min(r[0],0);return r};
module.exports={race,dive,exit,T};
if(require.main===module)for(const c of S.CARS){for(const [n,o] of [['dive good',{from:60,to:290,gap:9,atk:dive(1.12,215)}],['dive to exit',{from:60,to:420,gap:9,atk:dive(1.12,215)}],['dive too late/fast',{from:60,to:420,gap:9,atk:dive(1.3,215)}],['dive too far back',{from:60,to:420,gap:30,atk:dive(1.12,215)}],['exit good',{from:700,to:T.len+230,gap:9,atk:exit(.96,900,c.df?945:985)}],['exit no patience',{from:700,to:T.len+230,gap:9,atk:exit(1.12,2000)}]])console.log(c.id.padEnd(7),n.padEnd(20),JSON.stringify(race(c,o)))}
