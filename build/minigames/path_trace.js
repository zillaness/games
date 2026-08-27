MINIGAMES.push({
  id: 'path_trace',
  name: 'TRACE',
  faculty: 'spatial',
  blurb: 'Press the pad, follow the channel, never touch a wall.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;
    const HW = 27 - 13 * d;                     // corridor half-width
    const nRows = d > 0.55 ? 4 : 3;
    const nGates = d > 0.80 ? 2 : d > 0.45 ? 1 : 0;

    // A boustrophedon channel: rows joined by risers. Rows are spaced far
    // wider than the corridor, so the channel can never touch itself and
    // there is no shortcut to find.
    const top = 66, bot = H - 66;
    const rowY = [];
    for (let i=0;i<nRows;i++) rowY.push(bot - i * (bot - top) / (nRows - 1));
    const leftX = 64, rightX = W - 64;
    const pts = [];
    let goingRight = true;
    for (let i=0;i<nRows;i++){
      const y = rowY[i];
      const turn = i === nRows-1 ? (goingRight ? rightX : leftX)
        : (goingRight ? rightX - 40 - api.rng()*120 : leftX + 40 + api.rng()*120);
      if (i === 0) pts.push({ x: goingRight ? leftX : rightX, y });
      else pts.push({ x: pts[pts.length-1].x, y });
      pts.push({ x: turn, y });
      goingRight = !goingRight;
    }
    const START = pts[0], GOAL = pts[pts.length-1];

    // cumulative length, for the progress readout
    const segLen = [], cum = [0];
    for (let i=1;i<pts.length;i++){
      const L = Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y);
      segLen.push(L); cum.push(cum[i-1] + L);
    }
    const TOTAL = cum[cum.length-1];

    // shutters sit at a fixed point in a row and open and close on a beat
    const CYCLE = 2.5 - 0.75 * d;
    const gates = [];
    const rowsUsed = [];
    for (let g=0; g<nGates; g++){
      let ri = 1 + Math.floor(api.rng() * Math.max(1, nRows - 1));
      let guardR = 0;
      while (rowsUsed.indexOf(ri) >= 0 && guardR++ < 8) ri = 1 + Math.floor(api.rng() * Math.max(1, nRows - 1));
      rowsUsed.push(ri);
      const i0 = ri*2, i1 = ri*2 + 1;
      if (i1 >= pts.length) continue;
      const a = pts[i0], b = pts[i1];
      const f = 0.34 + api.rng() * 0.32;
      gates.push({ x: a.x + (b.x - a.x) * f, y: a.y, ph: api.rng() });
    }

    function distToPath(px, py){
      let best = 1e9, bestCum = 0;
      for (let i=1;i<pts.length;i++){
        const ax = pts[i-1].x, ay = pts[i-1].y, bx = pts[i].x, by = pts[i].y;
        const dx = bx-ax, dy = by-ay, L2 = dx*dx + dy*dy || 1;
        let t = ((px-ax)*dx + (py-ay)*dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + dx*t, qy = ay + dy*t;
        const dd = Math.hypot(px-qx, py-qy);
        if (dd < best){ best = dd; bestCum = cum[i-1] + Math.sqrt(L2)*t; }
      }
      return { d: best, along: bestCum };
    }
    // 0 = wide open, 1 = fully shut
    function shutter(g, at){
      const ph = ((at === undefined ? clock : at) / CYCLE + g.ph) % 1;
      if (ph < 0.42) return 1;
      if (ph < 0.50) return 1 - (ph - 0.42) / 0.08;
      if (ph < 0.92) return 0;
      return (ph - 0.92) / 0.08;
    }
    function inGate(px, py){
      for (const g of gates){
        if (shutter(g) > 0.15 && Math.abs(px - g.x) < 11 && Math.abs(py - g.y) < HW + 6) return g;
      }
      return null;
    }

    let clock = 0, tracing = false, over = null, overT = 0;
    let trail = [], last = null, breach = null, progress = 0;

    api.prompt('Press the green pad and drag to the goal. Do not lift, do not touch a wall.');

    function breachAt(x, y){
      breach = { x, y }; over = 'fail'; overT = 0; tracing = false;
      api.beep('bad'); api.fail();
    }

    return {
      update(dt){
        clock += dt;
        if (over){ overT += dt; return; }
        if (tracing && last){
          const g = inGate(last.x, last.y);
          if (g){ breachAt(last.x, last.y); return; }
        }
      },

      draw(ctx){
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const trace = ctx => {
          ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
          for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x, pts[i].y);
        };
        // wall, then the lit channel laid inside it — the edge is the boundary
        trace(ctx); ctx.strokeStyle = over === 'fail' ? P.bad : '#4a5866';
        ctx.lineWidth = HW*2 + 5; ctx.stroke();
        trace(ctx); ctx.strokeStyle = '#29333e'; ctx.lineWidth = HW*2; ctx.stroke();
        // centre guide
        ctx.save(); ctx.setLineDash([7, 10]);
        trace(ctx); ctx.strokeStyle = tracing ? P.blue : P.dim;
        ctx.lineWidth = 1.5; ctx.globalAlpha = 0.75; ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;

        // trail
        if (trail.length > 1){
          ctx.strokeStyle = P.blue; ctx.lineWidth = 4; ctx.globalAlpha = 0.75;
          ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y);
          for (let i=1;i<trail.length;i++) ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke(); ctx.globalAlpha = 1;
        }

        // shutters
        for (const g of gates){
          const a = shutter(g);
          const reach = (HW + 5) * a;
          const shut = a > 0.15;
          ctx.fillStyle = shut ? P.bad : P.good;
          ctx.globalAlpha = shut ? 0.95 : 0.5;
          ctx.fillRect(g.x - 9, g.y - HW - 5, 18, reach);
          ctx.fillRect(g.x - 9, g.y + HW + 5 - reach, 18, reach);
          ctx.globalAlpha = 0.22;
          ctx.fillRect(g.x - 13, g.y - HW - 6, 26, HW*2 + 12);
          ctx.globalAlpha = 1;
          // the rail the shutter runs on, so the beat is visible
          ctx.strokeStyle = shut ? P.bad : P.good; ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(g.x - 13, g.y - HW - 6); ctx.lineTo(g.x + 13, g.y - HW - 6);
          ctx.moveTo(g.x - 13, g.y + HW + 6); ctx.lineTo(g.x + 13, g.y + HW + 6);
          ctx.stroke(); ctx.globalAlpha = 1;
        }

        // pads
        ctx.fillStyle = tracing ? '#1c3a28' : '#173021';
        ctx.strokeStyle = P.good; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(START.x, START.y, HW + 9, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#33270a'; ctx.strokeStyle = P.accent;
        ctx.beginPath(); ctx.arc(GOAL.x, GOAL.y, HW + 9, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.font = '9px ui-monospace,monospace';
        ctx.fillStyle = P.good;   ctx.fillText('START', START.x, START.y - HW - 16);
        ctx.fillStyle = P.accent; ctx.fillText('GOAL',  GOAL.x,  GOAL.y  + HW + 24);

        // head
        if (tracing && last){
          ctx.fillStyle = P.ink;
          ctx.beginPath(); ctx.arc(last.x, last.y, 5, 0, Math.PI*2); ctx.fill();
        }

        // progress, hard against the bottom edge so it never fouls the channel
        ctx.fillStyle = '#0c1014'; ctx.fillRect(0, H - 5, W, 5);
        ctx.fillStyle = P.blue; ctx.fillRect(0, H - 5, W * Math.min(1, progress/TOTAL), 5);
        ctx.fillStyle = P.dim; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'left';
        ctx.fillText(Math.round(100*Math.min(1,progress/TOTAL)) + '% OF CHANNEL', 10, 18);

        if (breach){
          ctx.strokeStyle = P.bad; ctx.lineWidth = 2;
          const s = 13 + Math.sin(overT*22)*3;
          ctx.beginPath();
          ctx.moveTo(breach.x-s, breach.y-s); ctx.lineTo(breach.x+s, breach.y+s);
          ctx.moveTo(breach.x+s, breach.y-s); ctx.lineTo(breach.x-s, breach.y+s);
          ctx.stroke();
          ctx.textAlign = 'center'; ctx.fillStyle = P.bad; ctx.font = '700 15px ui-monospace,monospace';
          ctx.fillText('BREACH', W/2, 34);
        }
        if (over === 'win'){
          ctx.textAlign = 'center'; ctx.fillStyle = P.good; ctx.font = '700 15px ui-monospace,monospace';
          ctx.fillText('CHANNEL CLEARED', W/2, 34);
        }
        ctx.textAlign = 'left'; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      },

      pointer(type, x, y){
        if (over) return;
        if (type === 'down'){
          if (Math.hypot(x-START.x, y-START.y) <= HW + 14){
            tracing = true; last = { x, y }; trail = [{ x, y }]; progress = 0; api.beep('blip');
          }
          return;
        }
        if (type === 'up'){
          if (tracing){
            if (Math.hypot(x-GOAL.x, y-GOAL.y) <= HW + 12){ over = 'win'; overT = 0; api.beep('good'); api.solve(); }
            else breachAt(x, y);
          }
          return;
        }
        if (type !== 'move' || !tracing || !last) return;

        // walk the pointer delta so a fast swipe cannot skip over a wall
        const dx = x - last.x, dy = y - last.y, L = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(L / 5));
        for (let s=1; s<=steps; s++){
          const px = last.x + dx*s/steps, py = last.y + dy*s/steps;
          const g = inGate(px, py);
          if (g){ breachAt(px, py); return; }
          const r = distToPath(px, py);
          if (r.d > HW && Math.hypot(px-START.x, py-START.y) > HW + 10){ breachAt(px, py); return; }
          if (r.along > progress) progress = r.along;
          if (Math.hypot(px-GOAL.x, py-GOAL.y) <= HW + 8 && progress > TOTAL * 0.82){
            last = { x: px, y: py }; trail.push(last);
            over = 'win'; overT = 0; tracing = false; api.beep('good'); api.solve(); return;
          }
        }
        last = { x, y };
        trail.push(last);
        if (trail.length > 900) trail.shift();
      },

      debug(){ return { over, tracing, HW, TOTAL, progress,
        START, GOAL, pts: pts.map(p => ({x:p.x,y:p.y})),
        clock, CYCLE,
        gates: gates.map(g => ({ x: g.x, y: g.y, ph: g.ph, shut: shutter(g) })) }; },

      destroy(){ trail = null; }
    };
  }
});
