import { readFileSync, writeFileSync } from 'fs';
const G='/home/user/games/assets/game';
const b64=(f,mime)=>`data:${mime};base64,${readFileSync(f).toString('base64')}`;
const png=f=>b64(`${G}/${f}`,'image/png');

// ── build the embedded asset source object ──
const ASSET_SRC = {
  title: b64(`${G}/title.jpg`,'image/jpeg'),
  player: png('player.png'),
  enemy: png('enemy.png'),
  boss_bomber: png('boss_bomber.png'),
  boss_ace: png('boss_ace.png'),
  clouds: [0,1,2,3].map(i=>png(`cloud_${i}.png`)),
  expl: [0,1,2,3,4,5,6].map(i=>png(`expl_${i}.png`)),
};
const ASSET_JSON = JSON.stringify(ASSET_SRC);

let h = readFileSync('/home/user/games/p51_dogfight_v4.7.html','utf8');
const reps = [];
const rep = (find, replace, label) => {
  const n = h.split(find).length - 1;
  if (n !== 1) throw new Error(`anchor "${label}" matched ${n} times (need 1)`);
  h = h.replace(find, replace); reps.push(label);
};

// R0: description + changelog
rep('v4.7 adds a second boss — the fast ACE INTERCEPTOR that alternates with the bomber — and a SHIELD powerup.',
    'v4.7 adds a second boss — the fast ACE INTERCEPTOR that alternates with the bomber — and a SHIELD powerup. v5.0 wires in cut-out PNG/JPG sprite art (silver P-51, camo bogeys, both bosses, a 7-frame explosion flipbook, cloud puffs) plus a painted sunset title backdrop — all base64-embedded, with the original canvas-path renderer kept as a live fallback.',
    'desc-v5');
rep('Stacked powerup HUD timers.',
`Stacked powerup HUD timers.
  v5.0 (2026-07-11): Art pass — optional generated sprite assets, base64-embedded so the file stays single-file and double-clickable. The player is now a detailed silver/orange P-51; normal bogeys are a camo fighter (recoloured per type — crimson aces, steel gunships — via a tint overlay); the HEAVY BOMBER and ACE INTERCEPTOR bosses use their own cut-out sprites; kills play a 7-frame explosion flipbook layered over the existing particle burst; parallax clouds are soft-alpha puffs; and the title screen sits over a painted sunset Mustang scene (Gemini sparkle + signature watermarks inpainted out). All art was cut from painted-checkerboard "fake transparency" into real alpha (border flood-fill for hard sprites, luminance/deviation keying for the soft VFX). Every sprite draw falls back to the v4.7 canvas paths if an image fails to decode, so the game still runs asset-free.
  v5.1 (2026-07-11): Fixes caught by in-game screenshot testing. (1) The sprite tint/flash overlay used a source-atop fill on the main canvas, which keys off the (opaque) sky and painted a solid coloured RECTANGLE around any tinted or hit sprite (glaring pink box around bosses under fire, and around every flashing bogey). Overlays now render on an off-screen scratch canvas that holds only the sprite, so they clip to the plane's own silhouette. (2) The flat 42%-alpha tint muddied the camo bogeys into a washed grey. Recolour now uses a MULTIPLY blend (re-masked to the silhouette) with punchier team colours — aces read as clear crimson, gunships as clean steel — and the red hit-flash is a separate brighter pop on top.
`,
    'changelog-v5');

// R1: CSS — title backdrop + z-index
rep('  .hidden{display:none!important}',
`  .hidden{display:none!important}
  #title-bg{position:fixed;inset:0;background-size:cover;background-position:center right;z-index:0;opacity:0;transition:opacity .5s ease;pointer-events:none}
  #title-bg.on{opacity:1}
  #title-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,24,.92) 0%,rgba(8,12,24,.66) 45%,rgba(8,12,24,.40) 100%)}`,
  'css-titlebg');
rep('  #screen-title{max-width:540px;padding:20px}',
    '  #screen-title{max-width:540px;padding:20px;position:relative;z-index:1}', 'css-title-z');

// R2: HTML — backdrop element
rep('<body>\n', '<body>\n<div id="title-bg"></div>\n', 'html-titlebg');

// R3: assets + sprite helpers, before drawPlane
rep('// ── DRAW PLANE ────────────────────────────────────────────────────────────────',
`// ── IMAGE ASSETS (v5.0): base64-embedded PNG/JPG sprites cut from generated art.
//    Every draw has a canvas-path fallback, so the game still runs if a decode fails. ──
const ASSET_SRC = ${ASSET_JSON};
function _img(src){ const i=new Image(); i.ok=false; i.onload=()=>{i.ok=true;}; i.src=src; return i; }
const IMG = {
  player:_img(ASSET_SRC.player), enemy:_img(ASSET_SRC.enemy),
  boss_bomber:_img(ASSET_SRC.boss_bomber), boss_ace:_img(ASSET_SRC.boss_ace),
  clouds:ASSET_SRC.clouds.map(_img), expl:ASSET_SRC.expl.map(_img),
};
const SPR = { player:52, enemy:46, bossBomber:196, bossAce:150, boomFrames:7, boomHold:5, boomW:130 };
// Punchier team colours for the sprite recolour than the dull path-renderer tints.
const SPR_TINT = { "#7A2A2A":"#E23A2E", "#5A6570":"#93A2B2" }; // ace -> red, gunship -> steel
// Off-screen scratch canvas so tint/flash overlays clip to the SPRITE's own alpha
// (source-atop on the MAIN canvas keys off the opaque sky and fills a rectangle).
// Tint uses MULTIPLY (natural recolour that keeps panel detail) re-masked to the
// sprite alpha; the hit-flash is a brighter source-atop pop on top.
const _tc=document.createElement("canvas"), _tx=_tc.getContext("2d");
function drawSprite(ctx,img,x,y,angle,w,flash,tint){
  const h=w*img.naturalHeight/img.naturalWidth;
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle+Math.PI/2);
  if(tint||flash>0){
    const iw=Math.max(2,Math.ceil(w)), ih=Math.max(2,Math.ceil(h));
    _tc.width=iw; _tc.height=ih;                 // resizing also clears the buffer
    _tx.globalCompositeOperation="source-over"; _tx.globalAlpha=1;
    _tx.drawImage(img,0,0,iw,ih);
    if(tint){
      _tx.globalCompositeOperation="multiply"; _tx.globalAlpha=0.85; _tx.fillStyle=tint; _tx.fillRect(0,0,iw,ih);
      _tx.globalCompositeOperation="destination-in"; _tx.globalAlpha=1; _tx.drawImage(img,0,0,iw,ih); // re-clip to silhouette
    }
    if(flash>0){ _tx.globalCompositeOperation="source-atop"; _tx.globalAlpha=0.6; _tx.fillStyle="#ff6a55"; _tx.fillRect(0,0,iw,ih); }
    _tx.globalCompositeOperation="source-over"; _tx.globalAlpha=1;
    if(flash>0){ctx.shadowBlur=16;ctx.shadowColor="#ff5544";}
    ctx.drawImage(_tc,-w/2,-h/2,w,h); ctx.shadowBlur=0;
  } else {
    ctx.drawImage(img,-w/2,-h/2,w,h);
  }
  ctx.restore();
}

// ── DRAW PLANE ────────────────────────────────────────────────────────────────`,
  'assets-block');

// R4: drawPlane — sprite-first with fallback (kind: player|enemy|wing)
rep('function drawPlane(ctx, x, y, angle, isPlayer, flash, tint, scale) {\n  ctx.save();',
`function drawPlane(ctx, x, y, angle, isPlayer, flash, tint, scale, kind) {
  { const _k=kind||(isPlayer?"player":"enemy"), _img=_k==="enemy"?IMG.enemy:IMG.player;
    if(_img.ok){ drawSprite(ctx,_img,x,y,angle,(_k==="enemy"?SPR.enemy:SPR.player)*(scale||1),flash,(tint?(SPR_TINT[tint]||tint):null)); return; } }
  ctx.save();`,
  'drawplane-sprite');

// R5/R6: bosses
rep('function drawBoss(ctx, x, y, angle, e) {\n  ctx.save();',
`function drawBoss(ctx, x, y, angle, e) {
  if(IMG.boss_bomber.ok){ drawSprite(ctx,IMG.boss_bomber,x,y,angle,SPR.bossBomber,e.flash>0?12:0); return; }
  ctx.save();`, 'drawboss-sprite');
rep('function drawInterceptor(ctx, x, y, angle, e) {\n  ctx.save();',
`function drawInterceptor(ctx, x, y, angle, e) {
  if(IMG.boss_ace.ok){ drawSprite(ctx,IMG.boss_ace,x,y,angle,SPR.bossAce,e.flash>0?12:0); return; }
  ctx.save();`, 'drawinterceptor-sprite');

// R7: clouds get a sprite index
rep('    par:0.15+Math.random()*0.45, op:0.35+Math.random()*0.4,',
    '    par:0.15+Math.random()*0.45, op:0.35+Math.random()*0.4, ci:(Math.random()*4)|0,', 'cloud-ci');

// R8: drawCloud — sprite-first with fallback
rep(`  if (sx<-c.w*2||sx>W+c.w*2||sy<-c.h*2||sy>H+c.h*2) return;
  ctx.globalAlpha=c.op; ctx.fillStyle="#fff";`,
`  if (sx<-c.w*3||sx>W+c.w*3||sy<-c.h*3||sy>H+c.h*3) return;
  { const img=IMG.clouds[c.ci||0];
    if(img&&img.ok){ const w=c.w*2.4, h=w*img.naturalHeight/img.naturalWidth;
      ctx.globalAlpha=c.op*0.92; ctx.drawImage(img,sx-w/2,sy-h/2,w,h); ctx.globalAlpha=1; return; } }
  ctx.globalAlpha=c.op; ctx.fillStyle="#fff";`,
  'drawcloud-sprite');

// R9: wingmen use the player sprite, slot-tinted (kind='wing')
rep(' drawPlane(ctx,wx(w),wy(w),w.angle,false,w.flash,slotInfo.tint);',
    ' drawPlane(ctx,wx(w),wy(w),w.angle,false,w.flash,slotInfo.tint,1,"wing");', 'wingmen-kind');

// R10: boom spawns a sprite flipbook
rep('  sfxExplosion(big);\n  if (big) { addShake(6); addRing(x, y, true); }',
`  sfxExplosion(big);
  if (big) { addShake(6); addRing(x, y, true); if (game && game.booms) game.booms.push({x,y,t:0}); }`,
  'boom-flipbook');

// R11: initState state
rep('    pickups:[], bossDown:0,', '    pickups:[], bossDown:0, booms:[],', 'state-booms');

// R12: update booms
rep('  s.particles=s.particles.filter(pt=>pt.life>0);',
`  s.particles=s.particles.filter(pt=>pt.life>0);
  if(s.booms){ s.booms.forEach(bm=>bm.t++); s.booms=s.booms.filter(bm=>bm.t<SPR.boomFrames*SPR.boomHold); }`,
  'update-booms');

// R13: draw boom flipbook after particles
rep(`  s.particles.forEach(pt=>{
    const a=pt.life/pt.maxLife; ctx.globalAlpha=a; ctx.fillStyle=pt.color;
    if(!pt.smoke){ctx.shadowBlur=6;ctx.shadowColor=pt.color;}
    ctx.beginPath(); ctx.arc(wx(pt),wy(pt),pt.r*(pt.smoke?1:a)+.5,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0; ctx.globalAlpha=1;
  });`,
`  s.particles.forEach(pt=>{
    const a=pt.life/pt.maxLife; ctx.globalAlpha=a; ctx.fillStyle=pt.color;
    if(!pt.smoke){ctx.shadowBlur=6;ctx.shadowColor=pt.color;}
    ctx.beginPath(); ctx.arc(wx(pt),wy(pt),pt.r*(pt.smoke?1:a)+.5,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0; ctx.globalAlpha=1;
  });
  // ── SPRITE EXPLOSIONS (v5.0): flipbook layered over the particle burst ──
  if(s.booms) s.booms.forEach(bm=>{
    const fi=Math.min(SPR.boomFrames-1,(bm.t/SPR.boomHold)|0), img=IMG.expl[fi];
    if(img&&img.ok){ const w=SPR.boomW, h=w*img.naturalHeight/img.naturalWidth, tot=SPR.boomFrames*SPR.boomHold;
      ctx.globalAlpha=bm.t>tot-6?Math.max(0,(tot-bm.t)/6):1;
      ctx.drawImage(img,wx(bm)-w/2,wy(bm)-h/2,w,h); ctx.globalAlpha=1; }
  });`,
  'draw-booms');

// R14: showScreen toggles the title backdrop
rep(`function showScreen(name) {
  screen = name;
  for (const k in SCREENS) el(SCREENS[k]).classList.add("hidden");
  el(SCREENS[name]).classList.remove("hidden");
}`,
`function showScreen(name) {
  screen = name;
  for (const k in SCREENS) el(SCREENS[k]).classList.add("hidden");
  el(SCREENS[name]).classList.remove("hidden");
  const _tb=el("title-bg"); if(_tb) _tb.classList.toggle("on", name==="title");
}`,
  'showscreen-toggle');

// R15: set the backdrop image at boot
rep('el("title-best").textContent = highScore;\ninitDiffSelector();',
`el("title-bg").style.backgroundImage = "url("+ASSET_SRC.title+")";
el("title-best").textContent = highScore;
initDiffSelector();`,
  'boot-titlebg');

writeFileSync('/home/user/games/p51_dogfight_v5.1.html', h);
console.log('injected:', reps.join(', '));
console.log('wrote p51_dogfight_v5.1.html —', (h.length/1024/1024).toFixed(2), 'MB');
