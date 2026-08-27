MINIGAMES.push({
  id: 'dual_track',
  name: 'DUAL',
  faculty: 'multitask',
  blurb: 'Hold the needle. Answer anyway. Both, at once.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;

    // ---- track A: the needle -------------------------------------------
    const BX = 56, BW = W - 112, BY = 66, BH = 52;
    const SLY = 140, SLH = 30;                    // slider handle lane
    const ZONE = 0.185 - 0.085 * d;               // half-width of the safe zone, 0..1
    const DRIFT = 0.30 + 0.42 * d;
    const PULL = 2.5;
    let needle = 0.5, nv = 0, handle = 0.5, grab = false;
    let wob = api.rng() * 6.283, wob2 = api.rng() * 6.283;

    // ---- track B: the questions ----------------------------------------
    const REQ = 3 + Math.round(2 * d);
    const CAD = 3.0 - 1.35 * d;                   // seconds a question stays up
    const QY = 210, QH = 176;
    let q = null, qT = 0, correct = 0, asked = 0;

    let stab = 100, over = null, overT = 0, clock = 0, flash = 0, flashCol = P.good;

    function makeQ(){
      const kind = api.rng() < 0.5 ? 'odd' : 'sum';
      if (kind === 'odd'){
        const shapes = ['▲','■','●','◆'];
        const base = shapes[Math.floor(api.rng()*4)];
        let other = shapes[Math.floor(api.rng()*4)];
        let g = 0; while (other === base && g++ < 12) other = shapes[Math.floor(api.rng()*4)];
        const n = 4, odd = Math.floor(api.rng()*n);
        const items = [];
        for (let i=0;i<n;i++) items.push(i === odd ? other : base);
        return { kind:'odd', items, answer: odd, label: 'TAP THE ODD ONE OUT' };
      }
      const a = 2 + Math.floor(api.rng()*9), b = 2 + Math.floor(api.rng()*9);
      const v = a + b;
      const opts = [v];
      while (opts.length < 3){
        const cand = v + (api.rng() < 0.5 ? 1 : -1) * (1 + Math.floor(api.rng()*3));
        if (cand > 0 && opts.indexOf(cand) < 0) opts.push(cand);
      }
      for (let i=opts.length-1;i>0;i--){ const j = Math.floor(api.rng()*(i+1)); const t=opts[i]; opts[i]=opts[j]; opts[j]=t; }
      return { kind:'sum', a, b, opts, answer: opts.indexOf(v), label: a + '  +  ' + b };
    }
    function nextQ(){ q = makeQ(); qT = CAD; asked++; }
    nextQ();

    function qRect(i){
      const n = q.kind === 'odd' ? 4 : 3;
      const w = q.kind === 'odd' ? 104 : 132, g = 22;
      const x0 = (W - (n*w + (n-1)*g))/2;
      return { x: x0 + i*(w+g), y: QY + 74, w, h: 72 };
    }
    function hurt(v, col){ stab = Math.max(0, stab - v); flash = 0.4; flashCol = col || P.bad; }

    api.prompt('Keep the needle centred. Answer every prompt. Neither waits for the other.');

    return {
      update(dt){
        if (over){ overT += dt; return; }
        clock += dt; if (flash > 0) flash -= dt;

        // needle: pulled toward the handle, shoved by its own wander
        wob += dt * (1.7 + 0.8*d); wob2 += dt * (0.83 + 0.5*d);
        const push = (Math.sin(wob) * 0.62 + Math.sin(wob2 * 1.7) * 0.38) * DRIFT;
        nv += (handle - needle) * PULL * dt + push * dt;
        nv *= Math.pow(0.06, dt);
        needle += nv * dt * 3.2;
        if (needle < 0){ needle = 0; nv = Math.abs(nv) * 0.3; }
        if (needle > 1){ needle = 1; nv = -Math.abs(nv) * 0.3; }

        const off = Math.abs(needle - 0.5);
        if (off > ZONE) hurt((16 + 16 * d) * dt, P.bad);

        qT -= dt;
        if (qT <= 0){ hurt(13 + 5*d); api.beep('bad'); nextQ(); }

        if (stab <= 0){ over = 'fail'; overT = 0; api.beep('bad'); api.fail(); return; }
        if (correct >= REQ){ over = 'win'; overT = 0; api.beep('good'); api.solve(); }
      },

      draw(ctx){
        ctx.textAlign = 'center';

        // ---- stability -------------------------------------------------
        ctx.fillStyle = P.dim; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'left';
        ctx.fillText('STABILITY', BX, 26);
        ctx.textAlign = 'right';
        ctx.fillStyle = P.dim;
        ctx.fillText('SOLVED ' + correct + ' / ' + REQ, BX + BW, 26);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0c1014'; ctx.fillRect(BX, 32, BW, 9);
        ctx.fillStyle = stab > 55 ? P.good : stab > 28 ? P.accent : P.bad;
        ctx.fillRect(BX, 32, BW * (stab/100), 9);
        if (flash > 0){
          ctx.globalAlpha = Math.max(0, flash) * 1.6;
          ctx.strokeStyle = flashCol; ctx.lineWidth = 2;
          ctx.strokeRect(BX-2, 30, BW+4, 13); ctx.globalAlpha = 1;
        }

        // ---- needle band -----------------------------------------------
        ctx.fillStyle = '#0f1419'; ctx.strokeStyle = P.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.fill(); ctx.stroke();
        const zx = BX + BW * (0.5 - ZONE), zw = BW * ZONE * 2;
        ctx.fillStyle = 'rgba(74,222,128,0.13)'; ctx.fillRect(zx, BY+1, zw, BH-2);
        ctx.strokeStyle = P.good; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.moveTo(zx, BY); ctx.lineTo(zx, BY+BH);
        ctx.moveTo(zx+zw, BY); ctx.lineTo(zx+zw, BY+BH); ctx.stroke(); ctx.globalAlpha = 1;
        for (let i=1;i<10;i++){
          ctx.strokeStyle = P.line; ctx.globalAlpha = 0.5;
          const gx = BX + BW*i/10;
          ctx.beginPath(); ctx.moveTo(gx, BY+BH-9); ctx.lineTo(gx, BY+BH); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const nx = BX + BW * needle;
        const inZone = Math.abs(needle - 0.5) <= ZONE;
        ctx.strokeStyle = inZone ? P.good : P.bad; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(nx, BY-6); ctx.lineTo(nx, BY+BH+6); ctx.stroke();
        ctx.fillStyle = inZone ? P.good : P.bad;
        ctx.beginPath(); ctx.moveTo(nx, BY-8); ctx.lineTo(nx-7, BY-18); ctx.lineTo(nx+7, BY-18); ctx.closePath(); ctx.fill();

        // ---- slider ----------------------------------------------------
        ctx.fillStyle = '#0c1014'; ctx.fillRect(BX, SLY + SLH/2 - 3, BW, 6);
        const hx = BX + BW * handle;
        ctx.fillStyle = grab ? P.accent : P.blue; ctx.strokeStyle = '#0b0e11'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.rect(hx - 26, SLY, 52, SLH); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0b0e11'; ctx.font = '600 11px ui-monospace,monospace';
        ctx.fillText('≡', hx, SLY + SLH/2 + 4);
        ctx.fillStyle = P.faint || P.dim; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'left';
        ctx.fillText('TRACK A — DRAG THE HANDLE, OR ← →', BX, SLY - 8); ctx.textAlign = 'center';

        // ---- question panel --------------------------------------------
        ctx.strokeStyle = P.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(BX, QY - 22); ctx.lineTo(BX+BW, QY - 22); ctx.stroke();
        ctx.fillStyle = P.faint || P.dim; ctx.font = '9px ui-monospace,monospace';
        ctx.textAlign = 'left'; ctx.fillText('TRACK B — THIS PROMPT EXPIRES', BX, QY - 10);
        ctx.textAlign = 'center';
        const f = Math.max(0, qT / CAD);
        ctx.fillStyle = '#0c1014'; ctx.fillRect(BX, QY - 4, BW, 5);
        ctx.fillStyle = f > 0.4 ? P.blue : f > 0.18 ? P.accent : P.bad;
        ctx.fillRect(BX, QY - 4, BW * f, 5);

        ctx.fillStyle = P.dim; ctx.font = '10px ui-monospace,monospace';
        ctx.fillText(q.kind === 'odd' ? q.label : 'WHAT IS THE SUM?', W/2, QY + 24);
        if (q.kind === 'sum'){
          ctx.fillStyle = P.ink; ctx.font = '700 30px ui-monospace,monospace';
          ctx.fillText(q.label, W/2, QY + 62);
        }
        const n = q.kind === 'odd' ? 4 : 3;
        for (let i=0;i<n;i++){
          const r = qRect(i);
          ctx.fillStyle = P.panel2; ctx.strokeStyle = P.line; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
          ctx.fillStyle = P.ink;
          if (q.kind === 'odd'){
            ctx.font = '30px system-ui,sans-serif';
            ctx.fillText(q.items[i], r.x + r.w/2, r.y + r.h/2 + 11);
          } else {
            ctx.font = '700 24px ui-monospace,monospace';
            ctx.fillText(String(q.opts[i]), r.x + r.w/2, r.y + r.h/2 + 9);
          }
        }

        if (over){
          ctx.fillStyle = over === 'win' ? P.good : P.bad;
          ctx.font = '700 16px ui-monospace,monospace';
          ctx.fillText(over === 'win' ? 'BOTH TRACKS HELD' : 'STABILITY LOST', W/2, H - 10);
        }
        ctx.textAlign = 'left';
      },

      pointer(type, x, y){
        if (over) return;
        if (type === 'down'){
          if (y >= SLY - 22 && y <= SLY + SLH + 22){
            grab = true; handle = Math.max(0, Math.min(1, (x - BX) / BW)); return;
          }
          const n = q.kind === 'odd' ? 4 : 3;
          for (let i=0;i<n;i++){
            const r = qRect(i);
            if (x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h){
              if (i === q.answer){ correct++; api.beep('good'); flash = 0.4; flashCol = P.good; }
              else { hurt(13 + 5*d); api.beep('bad'); }
              nextQ();
              return;
            }
          }
          return;
        }
        if (type === 'up'){ grab = false; return; }
        if (type === 'move' && grab) handle = Math.max(0, Math.min(1, (x - BX) / BW));
      },

      key(type, code){
        if (type !== 'down' || over) return;
        if (code === 'ArrowLeft')  handle = Math.max(0, handle - 0.05);
        if (code === 'ArrowRight') handle = Math.min(1, handle + 0.05);
      },

      debug(){
        const n = q.kind === 'odd' ? 4 : 3;
        return { needle, handle, ZONE, stab, correct, REQ, over, qT,
          answerRect: qRect(q.answer), slider: { BX, BW, SLY, SLH },
          rects: Array.from({length:n}, (_,i) => qRect(i)) };
      }
    };
  }
});
