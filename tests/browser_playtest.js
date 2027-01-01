// Plays the built page in a phone-sized browser: corners, a spin, laps, two races, upright phone. Screenshots go to the temp folder.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const u='file://'+require('path').join(__dirname,'..','slot_racer_v0.1.html')+'';await p.goto(u);await p.waitForTimeout(800);
// a scripted driver works the same inputs a thumb does
const go=async(car,mode,skill)=>p.evaluate(([car,mode,skill])=>{const g=slotRacer;document.querySelector(`[data-car=${car}]`).click();document.querySelector(`[data-v=${mode}]`).click();document.querySelector('#go').click();
 g.D=null;window.adv=(n)=>{for(let i=0;i<n&&g.state==='run';i+=8){if(!g.D)g.D=g.makeDriver(g.T,g.me.c,skill);let q;for(let k=0;k<8;k++)q=g.drive(g.D,g.me);g.inp.pid=99;g.inp.pedal=window.force??q[0];g.inp.want=window.forceW??Math.max(-5.5,Math.min(5.5,q[1]));g.skip(8)}return [g.state,g.me.mode,g.me.s|0,g.me.vx|0,+g.me.d.toFixed(1),(g.me.beta*57)|0]}},[car,mode,skill]);
const snap=async n=>{await p.waitForTimeout(160);await p.screenshot({path:require('path').join(require('os').tmpdir(),n)})};
await go('muscle','trial',.85);let st;const until=async(f,max=400)=>{for(let i=0;i<max;i++){st=await p.evaluate(()=>adv(24));if(f(st))break}return st};
console.log(await until(s=>s[2]>215&&s[2]<400));await snap('a1.png');console.log(await until(s=>s[2]>292&&s[2]<500));await snap('a2.png');
await p.evaluate(()=>window.force=.8);console.log('power',await until(s=>Math.abs(s[5])>24||s[1]!='drive'));await snap('a3.png');await p.evaluate(()=>window.force=1);console.log(await until(s=>s[1]=='recover'));await p.evaluate(()=>window.force=0);await snap('a4.png');await p.evaluate(()=>{window.force=undefined;slotRacer.D=null});
console.log(await until(s=>s[2]>425&&s[2]<600&&s[1]=='drive'));await snap('a5.png');console.log(await until(s=>s[2]>830));await snap('a6.png');
for(let i=0;i<3;i++)await until(s=>s[2]<50),await until(s=>s[2]>500);console.log('laps',await p.evaluate(()=>slotRacer.laps()),await p.evaluate(()=>localStorage.getItem('slotracer.v1').length));
await p.click('#pauseB');await snap('a7.png');await p.click('text=Menu');
for(const [c,k] of [['hatch',.85],['rally',.5]]){await p.click('[data-k=level][data-v=medium]').catch(()=>{});await go(c,'race',k);console.log('race',c,await until(s=>s[0]=='done',4000),await p.textContent('#dlg'));await snap(c=='hatch'?'a8.png':'a9.png');await p.click('text=Menu')}
// held upright with rotation locked
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);await snap('p1.png');await p.tap('#go');const cdp=await cx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:760,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y:760,id:1}]});console.log('portrait pedal, thumb toward the top of the sideways phone',await p.evaluate(()=>[slotRacer.state,slotRacer.inp.pedal]));await snap('p2.png');
await b.close()})()
