MINIGAMES.push({
  id: 'mirror_drag',
  name: 'MIRROR',
  faculty: 'spatial',
  blurb: 'Two bodies, one hand. Thread both through the gaps.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;
    const AXIS = W / 2;
    const R = 22 - 6 * d;                       // disc radius
    const nBars = d < 0.34 ? 1 : d < 0.70 ? 2 : 3;
    const GAPW = 96 - 34 * d;                   // gap half-width
    const TOL = 17;

    // discs start low and wide; sockets sit above the topmost bar
    const startY = H - 46;
    let ax = 108 + api.rng() * 40, ay = startY;   // the left disc is authoritative
    const sockX = 78 + api.rng() * 150;
    const sockY = 52;

    // Each bar's gap swings across the mirror axis. Because the discs are
    // mirror images, the only x where both can pass the same gap is the axis
    // itself — so the play is: bring them together, wait for the gap to cross,
    // slip through as one, spread out again.
    const rows = [H - 118, H - 214, H - 306];     // 302, 206, 114
    const bars = [];
    for (let i = 0; i < nBars; i++){
      bars.push({
        y: rows[i],
        amp: 150 + 40 * d,
        w: (1.45 + 0.95 * d) * (api.rng() < 0.5 ? -1 : 1),
        ph: api.rng() * Math.PI * 2,
        c: AXIS,
        gw: GAPW * (i === 0 ? 1.12 : 1)
      });
    }
    let clock = 0;

    let grabbed = 0;         // 0 none, 1 left disc, 2 right disc
    let over = null, overT = 0, breach = null, seatT = 0;
    let trailL = [], trailR = [];

    const mirrorX = x => W - x;
    const clampX = x => Math.max(R + 3, Math.min(W - R - 3, x));
    const clampY = y => Math.max(R + 3, Math.min(H - R - 3, y));

    // is a disc centre safe against every bar?
    function hit(x, y){
      for (let i = 0; i < bars.length; i++){
        const b = bars[i];
        if (Math.abs(y - b.y) < 9 + R){
          if (Math.abs(x - b.c) + R > b.gw) return b;
        }
      }
      return null;
    }

    function seated(){
      const dl = Math.hypot(ax - sockX, ay - sockY);
      return dl <= TOL;
    }

    function place(nx, ny){
      // walk toward the target so a fast flick cannot tunnel a bar
      nx = clampX(nx); ny = clampY(ny);
      const dx = nx - ax, dy = ny - ay;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 4));
      for (let s = 1; s <= steps; s++){
        const px = ax + dx * s / steps, py = ay + dy * s / steps;
        const b = hit(px, py) || hit(mirrorX(px), py);
        if (b){
          ax = px; ay = py;
          breach = { x: hit(px, py) ? px : mirrorX(px), y: py };
          if (!over){ over = 'fail'; overT = 0; api.beep('bad'); api.fail(); }
          return;
        }
      }
      ax = nx; ay = ny;
    }

    api.prompt('Drag either disc — the other mirrors it. Seat both, touch nothing.');

    return {
      update(dt){
        if (over){ overT += dt; return; }
        clock += dt;
        // cubed sine: the gap lingers near the axis and snaps out to the
        // flanks, so there is a real window rather than a knife edge
        for (const b of bars){
          const sN = Math.sin(clock * b.w + b.ph);
          b.c = AXIS + sN * sN * sN * b.amp;
        }
        // a bar can sweep into a stationary disc
        if (hit(ax, ay) || hit(mirrorX(ax), ay)){
          breach = { x: hit(ax, ay) ? ax : mirrorX(ax), y: ay };
          over = 'fail'; overT = 0; api.beep('bad'); api.fail(); return;
        }
        if (seated()){
          seatT += dt;
          if (seatT > 0.18){ over = 'win'; overT = 0; api.beep('good'); api.solve(); }
        } else seatT = 0;

        trailL.push({ x: ax, y: ay }); trailR.push({ x: mirrorX(ax), y: ay });
        if (trailL.length > 22){ trailL.shift(); trailR.shift(); }
      },

      draw(ctx){
        // mirror axis
        ctx.save();
        ctx.setLineDash([5, 7]); ctx.strokeStyle = P.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(AXIS, 0); ctx.lineTo(AXIS, H); ctx.stroke();
        ctx.restore();
        ctx.font = '9px ui-monospace,monospace'; ctx.fillStyle = P.faint || P.dim;
        ctx.textAlign = 'center'; ctx.fillText('MIRROR', AXIS, 14); ctx.textAlign = 'left';

        // bars
        for (const b of bars){
          const L = b.c - b.gw, Rr = b.c + b.gw;
          const slabs = [[0, Math.max(0, L)], [Math.min(W, Rr), Math.max(0, W - Math.min(W, Rr))]];
          for (const [sx, sw] of slabs){
            if (sw <= 0) continue;
            ctx.fillStyle = '#3b4450';
            ctx.fillRect(sx, b.y - 10, sw, 20);
            // hazard hatching so a wall never reads as background
            ctx.save();
            ctx.beginPath(); ctx.rect(sx, b.y - 10, sw, 20); ctx.clip();
            ctx.strokeStyle = 'rgba(239,68,68,0.55)'; ctx.lineWidth = 3;
            for (let hx = sx - 20; hx < sx + sw + 20; hx += 12){
              ctx.beginPath(); ctx.moveTo(hx, b.y + 10); ctx.lineTo(hx + 20, b.y - 10); ctx.stroke();
            }
            ctx.restore();
            ctx.strokeStyle = P.bad; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx, b.y - 10.5); ctx.lineTo(sx + sw, b.y - 10.5);
            ctx.moveTo(sx, b.y + 10.5); ctx.lineTo(sx + sw, b.y + 10.5);
            ctx.stroke();
          }
          // the opening
          ctx.strokeStyle = P.good; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(L, b.y - 16); ctx.lineTo(L, b.y + 16);
          ctx.moveTo(Rr, b.y - 16); ctx.lineTo(Rr, b.y + 16);
          ctx.stroke();
          ctx.globalAlpha = 0.10; ctx.fillStyle = P.good;
          ctx.fillRect(L, b.y - 16, Math.max(0, Rr - L), 32); ctx.globalAlpha = 1;
        }

        // sockets
        const socks = [[sockX, sockY], [mirrorX(sockX), sockY]];
        const near = seated();
        for (const [sx, sy] of socks){
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = near ? P.good : P.accent; ctx.lineWidth = near ? 2 : 1.5;
          ctx.beginPath(); ctx.arc(sx, sy, R + 8, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          if (near){
            ctx.globalAlpha = 0.20; ctx.fillStyle = P.good;
            ctx.beginPath(); ctx.arc(sx, sy, R + 14, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // trails
        for (let i = 0; i < trailL.length; i++){
          const a = (i / trailL.length) * 0.18;
          ctx.globalAlpha = a; ctx.fillStyle = P.blue;
          ctx.beginPath(); ctx.arc(trailL[i].x, trailL[i].y, R * 0.7, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(trailR[i].x, trailR[i].y, R * 0.7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;

        // discs
        const discs = [[ax, ay, P.blue, 'A'], [mirrorX(ax), ay, P.accent, 'B']];
        for (const [x, y, col, tag] of discs){
          ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.fillStyle = over === 'fail' ? P.bad : col; ctx.fill();
          ctx.strokeStyle = '#0b0e11'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#0b0e11'; ctx.font = '600 12px ui-monospace,monospace';
          ctx.textAlign = 'center'; ctx.fillText(tag, x, y + 4); ctx.textAlign = 'left';
        }

        if (breach){
          ctx.strokeStyle = P.bad; ctx.lineWidth = 2;
          const s = 12 + Math.sin(overT * 22) * 3;
          ctx.beginPath();
          ctx.moveTo(breach.x - s, breach.y - s); ctx.lineTo(breach.x + s, breach.y + s);
          ctx.moveTo(breach.x + s, breach.y - s); ctx.lineTo(breach.x - s, breach.y + s);
          ctx.stroke();
          ctx.fillStyle = P.bad; ctx.font = '700 15px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('CONTACT', W / 2, H / 2); ctx.textAlign = 'left';
        }
      },

      pointer(type, x, y){
        if (over) return;
        if (type === 'down'){
          const dl = Math.hypot(x - ax, y - ay);
          const dr = Math.hypot(x - mirrorX(ax), y - ay);
          if (dl <= R + 20 && dl <= dr) grabbed = 1;
          else if (dr <= R + 20) grabbed = 2;
          return;
        }
        if (type === 'up'){ grabbed = 0; return; }
        if (type === 'move' && grabbed){
          if (grabbed === 1) place(x, y);
          else place(mirrorX(x), y);
        }
      },

      // test-only introspection; the shell never calls this
      debug(){ return { ax, ay, R, sockX, sockY, W, H, over,
        clock,
        bars: bars.map(b => ({ y: b.y, c: b.c, gw: b.gw, amp: b.amp, w: b.w, ph: b.ph })) }; },

      destroy(){ trailL = null; trailR = null; }
    };
  }
});
