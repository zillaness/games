/**
 * p51_playtest.mjs — autonomous bot-pilot playtest harness for P-51 Dogfight.
 *
 * Flies the game headlessly with a simple target-nearest AI and a greedy shop
 * policy, then reports how far the bot survives and how much punishment it takes
 * per wave. Used to answer "is the late game too easy / too hard?" with data
 * instead of guesswork.
 *
 * Usage:  node p51_playtest.mjs [file.html] [runSeconds] [runs]
 *   e.g.  node p51_playtest.mjs p51_dogfight_v4.0.html 60 3
 */
import pw from '/opt/node22/lib/node_modules/playwright/index.js';
import { createServer } from 'http';
import { readFileSync } from 'fs';
const { chromium } = pw;

const FILE = process.argv[2] || '/home/user/games/p51_dogfight_v4.6.html';
const RUN_SECONDS = Number(process.argv[3] || 70);
const RUNS = Number(process.argv[4] || 3);
const DIFFICULTY = process.argv[5] || null; // 'rookie' | 'veteran' | 'ace' (v4.6+)
const html = readFileSync(FILE.startsWith('/') ? FILE : '/home/user/games/' + FILE, 'utf8');

const server = createServer((_, res) => { res.writeHead(200, {'Content-Type':'text/html'}); res.end(html); });
await new Promise(r => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;

// Injected in-page: flight autopilot (aim nearest, throttle by range, dodge when
// a bullet is close) + greedy shop spend. Records per-wave telemetry on window.
const BOT_SRC = `
(function(){
  window.__log = [];
  let lastWave = 0, waveStartHp = 100, minHpThisWave = 100, damageThisWave = 0, prevHp = 100;
  window.__spendShop = function(){
    const s = game; if(!s) return;
    let guard = 40;
    while(guard-- > 0){
      const wCount = s.wingmen.filter(w=>w.alive).length;
      const before = s.gold;
      if(s.player.hp < 60 && s.gold >= 60) handleUpgrade('heal');
      else if(s.weaponLevel < 6 && s.gold >= 120) handleUpgrade('weapon');
      else if(wCount < 3 && s.gold >= (100 + s.wingmenPurchased*25)) handleUpgrade('wingman');
      else if(wCount > 0 && s.wingmenWeaponLevel < s.weaponLevel && s.gold >= 150) handleUpgrade('wingmanWeapons');
      else if(s.gold >= (100 + s.wingmenPurchased*25)) handleUpgrade('wingman'); // bank extra lives
      else break;
      if(s.gold === before) break;
    }
  };
  function frameTick(){
    const s = game;
    if(s && !document.getElementById('game').classList.contains('hidden')){
      const p = s.player;
      // per-wave telemetry
      if(s.wave !== lastWave){
        if(lastWave>0) window.__log.push({wave:lastWave, endHp:Math.max(0,Math.round(prevHp)), minHp:Math.round(minHpThisWave), dmg:Math.round(damageThisWave), wpn:s.weaponLevel, wings:s.wingmen.filter(w=>w.alive).length, reserve:s.wingmenReserve, score:s.score});
        lastWave = s.wave; waveStartHp = p.hp; minHpThisWave = p.hp; damageThisWave = 0; prevHp = p.hp;
      }
      if(p.hp < prevHp) damageThisWave += (prevHp - p.hp);
      prevHp = p.hp;
      if(p.hp < minHpThisWave) minHpThisWave = p.hp;

      const live = s.enemies.filter(e=>e.alive);
      if(live.length){
        let n=live[0], bd=1e9;
        for(const e of live){const d=Math.hypot(e.x-p.x,e.y-p.y); if(d<bd){bd=d;n=e;}}
        let ang = Math.atan2(n.y-p.y, n.x-p.x);
        // dodge: if an enemy bullet is near & closing, veer perpendicular
        let dodge=null, dbd=70;
        for(const b of s.enemyBullets){const d=Math.hypot(b.x-p.x,b.y-p.y); if(d<dbd){dbd=d; dodge=b;}}
        if(dodge){ ang += (Math.random()<.5?1:-1) * 1.1; }
        const mag = bd>220 ? 175 : bd<90 ? 150 : 120;
        mouse.x = W/2 + Math.cos(ang)*mag;
        mouse.y = H/2 + Math.sin(ang)*mag;
        mouse.fire = true;
      } else { mouse.fire=false; mouse.x=W/2; mouse.y=H/2; }
    }
    requestAnimationFrame(frameTick);
  }
  requestAnimationFrame(frameTick);
})();
`;

const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--use-gl=swiftshader'] });
const summaries = [];

for (let run=0; run<RUNS; run++){
  const page = await browser.newPage();
  const perr=[];
  page.on('pageerror', e=>perr.push(e.message));
  await page.goto(url, { waitUntil:'load' });
  await page.addScriptTag({ content: BOT_SRC });
  if (DIFFICULTY) { const sel = await page.$(`#diffsel button[data-diff=${DIFFICULTY}]`); if (sel) await sel.click(); }
  await page.click('#btn-start');

  const deadline = Date.now() + RUN_SECONDS*1000;
  let gameOver=false;
  while(Date.now() < deadline){
    const scr = await page.evaluate(()=>screen);
    if(scr==='shop'){ await page.evaluate(()=>window.__spendShop()); await page.click('#btn-continue'); }
    else if(scr==='gameover'){ gameOver=true; break; }
    await page.waitForTimeout(120);
  }
  const data = await page.evaluate(()=>({ log:window.__log, wave:game?game.wave:0, hp:game?Math.round(game.player.hp):0, score:game?game.score:0, wpn:game?game.weaponLevel:0, wings:game?game.wingmen.filter(w=>w.alive).length:0, reserve:game?game.wingmenReserve:0 }));
  summaries.push({ run:run+1, gameOver, reachedWave:data.wave, score:data.score, endHp:data.hp, wpn:data.wpn, wings:data.wings, reserve:data.reserve, log:data.log, errors:perr });
  await page.close();
}

await browser.close();
server.close();

// ── report ──
console.log(`\n=== P-51 PLAYTEST — ${FILE.split('/').pop()} — ${RUNS} runs × ${RUN_SECONDS}s${DIFFICULTY?` — ${DIFFICULTY.toUpperCase()}`:''} ===\n`);
for(const s of summaries){
  console.log(`RUN ${s.run}: ${s.gameOver?'💀 SHOT DOWN':'⏱ survived'} at wave ${s.reachedWave} | score ${s.score} | wpn L${s.wpn} | wings ${s.wings}(+${s.reserve}) | endHp ${s.endHp}%${s.errors.length?' | ERRORS:'+s.errors.join(';'):''}`);
  const rows = s.log.slice(-8);
  for(const r of rows) console.log(`      w${String(r.wave).padStart(2)}  end ${String(r.endHp).padStart(3)}%  low ${String(r.minHp).padStart(3)}%  dmg ${String(r.dmg).padStart(3)}  L${r.wpn} wings${r.wings}+${r.reserve}  score ${r.score}`);
}
const waves = summaries.map(s=>s.reachedWave);
const deaths = summaries.filter(s=>s.gameOver).length;
const allDmg = summaries.flatMap(s=>s.log.map(r=>r.dmg));
const avgWave = (waves.reduce((a,b)=>a+b,0)/waves.length).toFixed(1);
const avgDmg = allDmg.length ? (allDmg.reduce((a,b)=>a+b,0)/allDmg.length).toFixed(0) : 'n/a';
console.log(`\nSUMMARY: reached wave avg ${avgWave} (max ${Math.max(...waves)}) | deaths ${deaths}/${RUNS} | avg dmg taken/wave ${avgDmg} | total errors ${summaries.reduce((a,s)=>a+s.errors.length,0)}`);
console.log(`READ: dmg/wave near 0 = trivially easy; hull regularly dipping under ~40% = real pressure; deaths before ~wave 12 with greedy shop = probably too hard.\n`);
