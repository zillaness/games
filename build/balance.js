// Measure how far a given quality of player gets, holding each task for a
// realistic length of time so the shared drain actually bites.
const path=require('path'); const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const HOLD = parseFloat(process.argv[2] || '3.0');      // seconds on task
const RATE = parseFloat(process.argv[3] || '1.0');      // fraction solved
const RUNS = parseInt(process.argv[4] || '3', 10);
(async()=>{
  const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1000,height:700}});
  await pg.goto('file://'+path.resolve('/home/user/games/teamtest_v1.0.html'));
  await pg.waitForFunction('window.__TEAMTEST');
  const rounds=[];
  for(let r=0;r<RUNS;r++){
    const res = await pg.evaluate(async ([hold,rate])=>{
      const T=window.__TEAMTEST,G=T.G;
      const sleep=ms=>new Promise(x=>setTimeout(x,ms));
      T.start('solo',1); T.begin();
      let guard=0;
      while(G.screen!=='over' && guard++<80){
        if(G.screen==='play'){
          await sleep(Math.min(hold, G.taskLimit-0.4)*1000);
          if(G.screen!=='play') continue;
          T.force(Math.random()<rate ? 'solved':'failed');
          while(G.screen==='play') await sleep(60);
        }
        if(G.screen==='debrief'){ T.begin(); await sleep(60); }
      }
      return { round:G.round, hp:T.hp(), dead:G.deadSlot, transferred:G.transferred };
    },[HOLD,RATE]);
    rounds.push(res.round);
    console.log('  run '+(r+1)+': round '+res.round+'  hp '+JSON.stringify(res.hp)+'  dead chair '+(res.dead+1));
  }
  const avg=(rounds.reduce((a,b)=>a+b,0)/rounds.length).toFixed(1);
  console.log('hold='+HOLD+'s solveRate='+RATE+'  ->  rounds '+rounds.join(', ')+'   avg '+avg);
  await b.close();
})();
