MINIGAMES.push({
  id: 'shape_memory',
  name: 'PAIRING',
  faculty: 'memory',
  blurb: 'Put every shape back in the cell it came from.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;
    const SHAPES = ['circle','square','triangle','diamond','hexagon','cross','star','chevron'];
    const n = 4 + Math.round(2 * d);
    const SHOW = 2.45 - 1.45 * d;
    const decoys = d > 0.75 ? 2 : d > 0.40 ? 1 : 0;

    function shuffled(arr, rng){
      const a = arr.slice();
      for (let i=a.length-1;i>0;i--){ const j = Math.floor(rng()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; }
      return a;
    }
    const shapeBag = shuffled(SHAPES, api.rng);
    const colBag = shuffled([0,1,2,3,4,5], api.rng);

    const cells = [];
    for (let i=0;i<n;i++) cells.push({ shape: shapeBag[i], col: P.swatch[colBag[i % 6]], filled: null });

    // palette: the right shapes plus, higher up, shapes that were never there
    const tokens = [];
    for (let i=0;i<n;i++) tokens.push({ shape: shapeBag[i], col: cells[i].col, used: false });
    for (let i=0;i<decoys;i++) tokens.push({ shape: shapeBag[n+i], col: P.swatch[colBag[(n+i) % 6]], used: false, decoy: true });
    const pal = shuffled(tokens, api.rng);

    const CW = 84, CG = 12;
    const cellY = 78;
    const rowW = n*CW + (n-1)*CG;
    const cellX0 = (W - rowW)/2;
    const cellRect = i => ({ x: cellX0 + i*(CW+CG), y: cellY, w: CW, h: CW });

    const PW = 72, PG = 14;
    const palW = pal.length*PW + (pal.length-1)*PG;
    const palX0 = (W - palW)/2;
    const palY = 262;
    const palRect = i => ({ x: palX0 + i*(PW+PG), y: palY, w: PW, h: PW });

    let phase = 'show', t = 0, sel = -1, over = null, overT = 0, placed = 0;

    api.prompt('Memorise the row.');

    function drawShape(ctx, kind, cx, cy, r, col){
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath();
      switch(kind){
        case 'circle': ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill(); break;
        case 'square': ctx.rect(cx-r*0.88, cy-r*0.88, r*1.76, r*1.76); ctx.fill(); break;
        case 'triangle':
          ctx.moveTo(cx, cy-r); ctx.lineTo(cx+r*0.92, cy+r*0.72); ctx.lineTo(cx-r*0.92, cy+r*0.72);
          ctx.closePath(); ctx.fill(); break;
        case 'diamond':
          ctx.moveTo(cx, cy-r); ctx.lineTo(cx+r*0.82, cy); ctx.lineTo(cx, cy+r); ctx.lineTo(cx-r*0.82, cy);
          ctx.closePath(); ctx.fill(); break;
        case 'hexagon':
          for (let k=0;k<6;k++){ const a = Math.PI/6 + k*Math.PI/3;
            const px = cx + Math.cos(a)*r, py = cy + Math.sin(a)*r; k?ctx.lineTo(px,py):ctx.moveTo(px,py); }
          ctx.closePath(); ctx.fill(); break;
        case 'cross':
          { const s = r*0.40;
            ctx.rect(cx-s, cy-r, s*2, r*2); ctx.rect(cx-r, cy-s, r*2, s*2); ctx.fill(); }
          break;
        case 'star':
          for (let k=0;k<10;k++){ const a = -Math.PI/2 + k*Math.PI/5; const rr = k%2 ? r*0.46 : r;
            const px = cx + Math.cos(a)*rr, py = cy + Math.sin(a)*rr; k?ctx.lineTo(px,py):ctx.moveTo(px,py); }
          ctx.closePath(); ctx.fill(); break;
        case 'chevron':
          ctx.lineWidth = r*0.30; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.moveTo(cx-r*0.62, cy-r*0.06); ctx.lineTo(cx, cy-r*0.58); ctx.lineTo(cx+r*0.62, cy-r*0.06);
          ctx.moveTo(cx-r*0.62, cy+r*0.56); ctx.lineTo(cx, cy+r*0.04); ctx.lineTo(cx+r*0.62, cy+r*0.56);
          ctx.stroke(); ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; break;
      }
    }

    function evaluate(){
      for (let i=0;i<n;i++) if (!cells[i].filled || cells[i].filled.shape !== cells[i].shape){
        over = 'fail'; overT = 0; api.beep('bad'); api.fail(); return;
      }
      over = 'win'; overT = 0; api.beep('good'); api.solve();
    }

    return {
      update(dt){
        t += dt;
        if (phase === 'show' && t >= SHOW){
          phase = 'build'; t = 0;
          api.prompt('Return each shape to its cell.' + (decoys ? ' Not every shape belongs.' : ''));
          api.beep('blip');
        }
        if (over) overT += dt;
      },

      draw(ctx){
        ctx.textAlign = 'center';
        if (phase === 'show'){
          ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = P.dim;
          ctx.fillText('MEMORISE', W/2, 42);
          const f = Math.max(0, 1 - t/SHOW);
          ctx.fillStyle = '#0c1014'; ctx.fillRect(W/2-150, 54, 300, 6);
          ctx.fillStyle = f > 0.35 ? P.accent : P.bad; ctx.fillRect(W/2-150, 54, 300*f, 6);
        }

        for (let i=0;i<n;i++){
          const r = cellRect(i);
          const c = cells[i];
          const right = over && c.filled && c.filled.shape === c.shape;
          const wrong = over && (!c.filled || c.filled.shape !== c.shape);
          ctx.fillStyle = phase === 'show' ? P.panel2 : '#0f1419';
          ctx.strokeStyle = over ? (right ? P.good : P.bad) : P.line;
          ctx.lineWidth = over ? 2 : 1;
          ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
          ctx.fillStyle = P.faint || P.dim; ctx.font = '9px ui-monospace,monospace';
          ctx.fillText(String(i+1), r.x + r.w/2, r.y + r.h - 8);

          if (phase === 'show') drawShape(ctx, c.shape, r.x+r.w/2, r.y+r.h/2 - 4, 24, c.col);
          else if (c.filled) drawShape(ctx, c.filled.shape, r.x+r.w/2, r.y+r.h/2 - 4, 24, c.filled.col);
          else if (over && wrong){
            ctx.globalAlpha = 0.32;
            drawShape(ctx, c.shape, r.x+r.w/2, r.y+r.h/2 - 4, 24, c.col);
            ctx.globalAlpha = 1;
          }
        }

        if (phase === 'build'){
          ctx.fillStyle = P.dim; ctx.font = '10px ui-monospace,monospace';
          ctx.fillText(sel < 0 ? 'PICK A SHAPE, THEN A CELL' : 'NOW PICK ITS CELL', W/2, 232);
          for (let i=0;i<pal.length;i++){
            const r = palRect(i), tk = pal[i];
            if (tk.used) {
              ctx.strokeStyle = P.line; ctx.setLineDash([3,4]); ctx.lineWidth = 1;
              ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.stroke(); ctx.setLineDash([]);
              continue;
            }
            const on = sel === i;
            ctx.fillStyle = on ? P.panel2 : P.panel;
            ctx.strokeStyle = on ? P.accent : P.line; ctx.lineWidth = on ? 2 : 1;
            ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
            drawShape(ctx, tk.shape, r.x+r.w/2, r.y+r.h/2, 21, on ? P.ink : '#7d8894');
          }
          ctx.fillStyle = P.faint || P.dim; ctx.font = '10px ui-monospace,monospace';
          ctx.fillText('TAP A FILLED CELL TO TAKE THE SHAPE BACK', W/2, palY + PW + 26);
        }

        if (over){
          ctx.fillStyle = over === 'win' ? P.good : P.bad;
          ctx.font = '700 15px ui-monospace,monospace';
          ctx.fillText(over === 'win' ? 'ROW RESTORED' : 'INCORRECT — THE TRUE ROW IS GHOSTED ABOVE', W/2, 396);
        }
        ctx.textAlign = 'left';
      },

      pointer(type, x, y){
        if (type !== 'down' || phase !== 'build' || over) return;
        for (let i=0;i<pal.length;i++){
          const r = palRect(i);
          if (!pal[i].used && x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h){
            sel = sel === i ? -1 : i; api.beep('blip'); return;
          }
        }
        for (let i=0;i<n;i++){
          const r = cellRect(i);
          if (x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h){
            const c = cells[i];
            if (c.filled){                       // take it back
              c.filled.used = false; c.filled = null; placed--; sel = -1; api.beep('blip'); return;
            }
            if (sel >= 0){
              c.filled = pal[sel]; pal[sel].used = true; sel = -1; placed++; api.beep('blip');
              if (placed === n) evaluate();
            }
            return;
          }
        }
      },

      debug(){ return { phase, over, sel, placed,
        cells: cells.map((c,i) => ({ shape: c.shape, filled: c.filled ? c.filled.shape : null, r: cellRect(i) })),
        pal: pal.map((tk,i) => ({ shape: tk.shape, used: tk.used, r: palRect(i) })) }; }
    };
  }
});
