MINIGAMES.push({
  id: 'signal_count',
  name: 'SIGNAL',
  faculty: 'focus',
  blurb: 'One target in the stream. Count it and nothing else.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;
    const SH = ['triangle','square','circle','diamond'];
    const SHN = { triangle:'TRIANGLE', square:'SQUARE', circle:'CIRCLE', diamond:'DIAMOND' };
    const CN = ['YELLOW','BLUE','GREEN','RED'];

    const PREP = 1.05;
    const L = 10 + Math.round(10 * d);
    const BEAT = 0.60 - 0.34 * d;
    const conj = d > 0.60;

    const t1 = { s: Math.floor(api.rng()*4), c: Math.floor(api.rng()*4) };
    let t2 = null;
    if (conj){
      t2 = { s: Math.floor(api.rng()*4), c: Math.floor(api.rng()*4) };
      let guard = 0;
      while (t2.s === t1.s && t2.c === t1.c && guard++ < 20){
        t2 = { s: Math.floor(api.rng()*4), c: Math.floor(api.rng()*4) };
      }
    }
    const isTarget = it => (it.s === t1.s && it.c === t1.c) || (t2 && it.s === t2.s && it.c === t2.c);

    // build the stream: targets, near-misses, and plain noise
    const stream = [];
    for (let i=0;i<L;i++){
      const r = api.rng();
      if (r < 0.30){
        const tt = (t2 && api.rng() < 0.5) ? t2 : t1;
        stream.push({ s: tt.s, c: tt.c });
      } else if (r < 0.66){
        // near miss: one attribute of a target changed
        const tt = (t2 && api.rng() < 0.5) ? t2 : t1;
        if (api.rng() < 0.5) stream.push({ s: tt.s, c: (tt.c + 1 + Math.floor(api.rng()*3)) % 4 });
        else stream.push({ s: (tt.s + 1 + Math.floor(api.rng()*3)) % 4, c: tt.c });
      } else {
        stream.push({ s: Math.floor(api.rng()*4), c: Math.floor(api.rng()*4) });
      }
    }
    let count = stream.filter(isTarget).length;
    // guarantee something worth counting
    let guard = 0;
    while (count < 2 && guard++ < 40){
      const i = Math.floor(api.rng()*L);
      if (!isTarget(stream[i])){ stream[i] = { s: t1.s, c: t1.c }; count++; }
    }

    const opts = [count];
    const near = [count+1, count-1, count+2, count-2, count+3];
    for (const v of near){ if (opts.length < 4 && v >= 0 && opts.indexOf(v) < 0) opts.push(v); }
    while (opts.length < 4){ const v = Math.floor(api.rng()*(L+1)); if (opts.indexOf(v) < 0) opts.push(v); }
    for (let i=opts.length-1;i>0;i--){ const j = Math.floor(api.rng()*(i+1)); const t=opts[i]; opts[i]=opts[j]; opts[j]=t; }

    const OB = { w: 132, h: 76, g: 18 };
    const obX0 = (W - (OB.w*4 + OB.g*3))/2;
    const optRect = i => ({ x: obX0 + i*(OB.w+OB.g), y: 268, w: OB.w, h: OB.h });

    const ruleText = conj
      ? 'COUNT ' + CN[t1.c] + ' ' + SHN[SH[t1.s]] + 'S  +  ' + CN[t2.c] + ' ' + SHN[SH[t2.s]] + 'S'
      : 'COUNT ' + CN[t1.c] + ' ' + SHN[SH[t1.s]] + 'S';

    let phase = 'prep', t = 0, idx = 0, tally = 0, picked = -1, over = null, overT = 0, popT = 0;

    api.prompt(ruleText);

    function drawGlyph(ctx, it, cx, cy, r){
      ctx.fillStyle = P.swatch[it.c];
      ctx.beginPath();
      switch (SH[it.s]){
        case 'triangle': ctx.moveTo(cx, cy-r); ctx.lineTo(cx+r*0.92, cy+r*0.72); ctx.lineTo(cx-r*0.92, cy+r*0.72); ctx.closePath(); break;
        case 'square':   ctx.rect(cx-r*0.86, cy-r*0.86, r*1.72, r*1.72); break;
        case 'circle':   ctx.arc(cx, cy, r, 0, Math.PI*2); break;
        case 'diamond':  ctx.moveTo(cx, cy-r); ctx.lineTo(cx+r*0.82, cy); ctx.lineTo(cx, cy+r); ctx.lineTo(cx-r*0.82, cy); ctx.closePath(); break;
      }
      ctx.fill();
    }

    return {
      update(dt){
        t += dt; if (popT > 0) popT -= dt;
        if (phase === 'prep' && t >= PREP){ phase = 'run'; t = 0; idx = 0; api.beep('blip'); }
        else if (phase === 'run'){
          const want = Math.floor(t / BEAT);
          if (want !== idx){ idx = want; if (idx < L) api.beep('tick'); }
          if (idx >= L){ phase = 'ask'; t = 0; api.prompt('How many went past?'); api.beep('blip'); }
        }
        if (over) overT += dt;
      },

      draw(ctx){
        ctx.textAlign = 'center';
        // the rule stays on screen — this is a vigilance task, not a memory one
        ctx.font = '11px ui-monospace,monospace'; ctx.fillStyle = P.accent;
        ctx.fillText(ruleText, W/2, 32);
        ctx.strokeStyle = P.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(60, 46); ctx.lineTo(W-60, 46); ctx.stroke();

        if (phase === 'prep'){
          ctx.fillStyle = P.dim; ctx.font = '13px system-ui,sans-serif';
          ctx.fillText('These are the targets.', W/2, 150);
          const xs = t2 ? [W/2 - 70, W/2 + 70] : [W/2];
          const tg = t2 ? [t1, t2] : [t1];
          for (let i=0;i<tg.length;i++) drawGlyph(ctx, tg[i], xs[i], 214, 34);
          ctx.fillStyle = P.dim; ctx.font = '11px ui-monospace,monospace';
          ctx.fillText('STARTING IN ' + Math.max(0, PREP - t).toFixed(1) + 's', W/2, 300);
        }

        if (phase === 'run'){
          const it = stream[Math.min(idx, L-1)];
          const local = t - idx * BEAT;
          const vis = local < BEAT * 0.74;
          if (idx < L && vis) drawGlyph(ctx, it, W/2, 176, 46);

          // progress ticker
          const bw = Math.min(430, L * 20), bx = (W - bw)/2;
          ctx.fillStyle = '#0c1014'; ctx.fillRect(bx, 276, bw, 7);
          ctx.fillStyle = P.blue; ctx.fillRect(bx, 276, bw * Math.min(1, idx / L), 7);
          ctx.fillStyle = P.dim; ctx.font = '10px ui-monospace,monospace';
          ctx.fillText((Math.min(idx, L)) + ' / ' + L, W/2, 300);

          // optional tally
          ctx.fillStyle = P.panel2; ctx.strokeStyle = popT > 0 ? P.accent : P.line; ctx.lineWidth = popT > 0 ? 2 : 1;
          ctx.beginPath(); ctx.rect(W/2 - 76, 322, 152, 60); ctx.fill(); ctx.stroke();
          ctx.fillStyle = P.dim; ctx.font = '9px ui-monospace,monospace';
          ctx.fillText('YOUR TALLY — TAP TO ADD', W/2, 340);
          ctx.fillStyle = P.ink; ctx.font = '700 24px ui-monospace,monospace';
          ctx.fillText(String(tally), W/2, 372);
        }

        if (phase === 'ask'){
          if (!over){
            ctx.fillStyle = P.ink; ctx.font = '600 20px system-ui,sans-serif';
            ctx.fillText('How many went past?', W/2, 176);
            ctx.fillStyle = P.dim; ctx.font = '11px ui-monospace,monospace';
            ctx.fillText('YOUR TALLY READ ' + tally, W/2, 210);
          }
          for (let i=0;i<4;i++){
            const r = optRect(i), right = opts[i] === count, chosen = picked === i;
            let bg = P.panel2, bd = P.line, fg = P.ink;
            if (over){
              if (right){ bg = '#14301f'; bd = P.good; fg = P.good; }
              else if (chosen){ bg = '#2c1417'; bd = P.bad; fg = P.bad; }
              else { bg = P.panel; bd = P.line; fg = P.dim; }
            }
            ctx.fillStyle = bg; ctx.strokeStyle = bd; ctx.lineWidth = chosen ? 2 : 1;
            ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
            ctx.fillStyle = fg; ctx.font = '700 28px ui-monospace,monospace';
            ctx.fillText(String(opts[i]), r.x + r.w/2, r.y + r.h/2 + 11);
          }
          if (over){
            ctx.fillStyle = over === 'win' ? P.good : P.bad;
            ctx.font = '700 15px ui-monospace,monospace';
            ctx.fillText(over === 'win' ? 'CORRECT — ' + count + ' TARGETS' : 'INCORRECT — THERE WERE ' + count, W/2, 396);
          }
        }
        ctx.textAlign = 'left';
      },

      pointer(type, x, y){
        if (type !== 'down' || over) return;
        if (phase === 'run'){ tally++; popT = 0.16; api.beep('blip'); return; }
        if (phase !== 'ask') return;
        for (let i=0;i<4;i++){
          const r = optRect(i);
          if (x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h){
            picked = i;
            if (opts[i] === count){ over = 'win'; api.beep('good'); api.solve(); }
            else { over = 'fail'; api.beep('bad'); api.fail(); }
            return;
          }
        }
      },

      debug(){ return { phase, over, count, opts: opts.slice(),
        rects: opts.map((_,i) => optRect(i)) }; }
    };
  }
});
