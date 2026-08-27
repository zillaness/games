MINIGAMES.push({
  id: 'num_memory',
  name: 'RECALL',
  faculty: 'memory',
  blurb: 'Hold the discs in your head. They will not wait.',
  create(api){
    const W = api.W, H = api.H, P = api.P, d = api.difficulty;
    const NAMES = ['YELLOW','BLUE','GREEN','RED','VIOLET','ORANGE'];
    const n = 3 + Math.round(2 * d);
    const SHOW = 2.25 - 1.4 * d;
    const BLANK = 0.34;

    // unique colours, unique numbers
    const ci = [0,1,2,3,4,5];
    for (let i = ci.length-1; i>0; i--){ const j = Math.floor(api.rng()*(i+1)); const t=ci[i]; ci[i]=ci[j]; ci[j]=t; }
    const nums = [];
    while (nums.length < n){ const v = 1 + Math.floor(api.rng()*9); if (nums.indexOf(v) < 0) nums.push(v); }
    const discs = [];
    for (let i=0;i<n;i++) discs.push({ ci: ci[i], num: nums[i], name: NAMES[ci[i]], col: P.swatch[ci[i]] });

    // ---- question -------------------------------------------------------
    const forms = ['lookup','sum2','which','highest'];
    const form = forms[Math.floor(api.rng() * (d < 0.3 ? 2 : forms.length))];
    let question = '', correct = null, kind = 'num', opts = [];

    function uniqPush(arr, v){ if (arr.indexOf(v) < 0 && v !== null && v !== undefined) arr.push(v); }

    if (form === 'lookup'){
      const a = discs[Math.floor(api.rng()*n)];
      question = 'What number sat on the ' + a.name + ' disc?';
      correct = a.num; kind = 'num';
      const pool = [correct];
      for (const x of discs) uniqPush(pool, x.num);
      while (pool.length < 4) uniqPush(pool, 1 + Math.floor(api.rng()*9));
      opts = pool.slice(0, 4);
    } else if (form === 'sum2'){
      let i = Math.floor(api.rng()*n), j = Math.floor(api.rng()*n);
      while (j === i) j = Math.floor(api.rng()*n);
      question = 'Sum of the ' + discs[i].name + ' and ' + discs[j].name + ' discs?';
      correct = discs[i].num + discs[j].num; kind = 'num';
      const pool = [correct];
      uniqPush(pool, correct + 1); uniqPush(pool, correct - 1);
      uniqPush(pool, correct + 2); uniqPush(pool, correct - 2);
      uniqPush(pool, correct + 3);
      opts = pool.filter(v => v > 0).slice(0, 4);
    } else if (form === 'which'){
      const a = discs[Math.floor(api.rng()*n)];
      question = 'Which colour carried the ' + a.num + '?';
      correct = a.ci; kind = 'col';
      const pool = [correct];
      for (const x of discs) uniqPush(pool, x.ci);
      while (pool.length < 4) uniqPush(pool, Math.floor(api.rng()*6));
      opts = pool.slice(0, 4);
    } else {
      let hi = discs[0];
      for (const x of discs) if (x.num > hi.num) hi = x;
      question = 'Highest number — which colour?';
      correct = hi.ci; kind = 'col';
      const pool = [correct];
      for (const x of discs) uniqPush(pool, x.ci);
      while (pool.length < 4) uniqPush(pool, Math.floor(api.rng()*6));
      opts = pool.slice(0, 4);
    }
    // shuffle the options so the answer is never in a fixed slot
    for (let i = opts.length-1; i>0; i--){ const j = Math.floor(api.rng()*(i+1)); const t=opts[i]; opts[i]=opts[j]; opts[j]=t; }

    // ---- layout ---------------------------------------------------------
    const RAD = n > 4 ? 40 : 46;
    const gap = 20;
    const totalW = n * RAD * 2 + (n-1) * gap;
    const x0 = (W - totalW) / 2 + RAD;
    const discY = 164;
    const OB = { w: 268, h: 66, gx: 22, gy: 18, x: (W - (268*2 + 22))/2, y: 236 };
    function optRect(i){
      return { x: OB.x + (i % 2) * (OB.w + OB.gx), y: OB.y + ((i/2)|0) * (OB.h + OB.gy), w: OB.w, h: OB.h };
    }

    let phase = 'show', t = 0, picked = -1, over = null, overT = 0;

    api.prompt('Memorise the discs.');

    return {
      update(dt){
        t += dt;
        if (phase === 'show' && t >= SHOW){ phase = 'blank'; t = 0; api.prompt('…'); }
        else if (phase === 'blank' && t >= BLANK){ phase = 'ask'; t = 0; api.prompt(question); api.beep('blip'); }
        if (over) overT += dt;
      },

      draw(ctx){
        ctx.textAlign = 'center';

        if (phase === 'show'){
          ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = P.dim;
          ctx.fillText('MEMORISE', W/2, 46);
          // shrinking window bar
          const f = Math.max(0, 1 - t / SHOW);
          ctx.fillStyle = '#0c1014'; ctx.fillRect(W/2 - 150, 60, 300, 6);
          ctx.fillStyle = f > 0.35 ? P.accent : P.bad;
          ctx.fillRect(W/2 - 150, 60, 300 * f, 6);
        }

        if (phase === 'show' || (over && phase === 'ask')){
          for (let i=0;i<n;i++){
            const x = x0 + i * (RAD*2 + gap);
            ctx.beginPath(); ctx.arc(x, discY, RAD, 0, Math.PI*2);
            ctx.fillStyle = discs[i].col; ctx.fill();
            ctx.strokeStyle = '#0b0e11'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#0b0e11'; ctx.font = '700 ' + (RAD - 8) + 'px ui-monospace,monospace';
            ctx.fillText(String(discs[i].num), x, discY + RAD/2 - 6);
            ctx.font = '9px ui-monospace,monospace'; ctx.fillStyle = P.dim;
            ctx.fillText(discs[i].name, x, discY + RAD + 20);
          }
        } else if (phase === 'blank'){
          ctx.fillStyle = P.line; ctx.font = '600 30px ui-monospace,monospace';
          ctx.fillText('· · ·', W/2, discY + 10);
        }

        if (phase === 'ask'){
          if (!over){
            ctx.fillStyle = P.ink; ctx.font = '600 19px system-ui,sans-serif';
            ctx.fillText(question, W/2, 120);
            ctx.fillStyle = P.dim; ctx.font = '11px ui-monospace,monospace';
            ctx.fillText('SELECT ONE', W/2, 152);
          }
          for (let i=0;i<opts.length;i++){
            const r = optRect(i);
            const isRight = opts[i] === correct;
            const chosen = picked === i;
            let bg = P.panel2, bd = P.line, fg = P.ink;
            if (over){
              if (isRight){ bg = '#14301f'; bd = P.good; fg = P.good; }
              else if (chosen){ bg = '#2c1417'; bd = P.bad; fg = P.bad; }
              else { bg = P.panel; bd = P.line; fg = P.dim; }
            }
            ctx.fillStyle = bg; ctx.strokeStyle = bd; ctx.lineWidth = chosen ? 2 : 1;
            ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
            if (kind === 'num'){
              ctx.fillStyle = fg; ctx.font = '700 26px ui-monospace,monospace';
              ctx.fillText(String(opts[i]), r.x + r.w/2, r.y + r.h/2 + 10);
            } else {
              ctx.fillStyle = P.swatch[opts[i]];
              ctx.beginPath(); ctx.rect(r.x + 22, r.y + r.h/2 - 15, 30, 30); ctx.fill();
              ctx.fillStyle = fg; ctx.font = '600 17px system-ui,sans-serif';
              ctx.textAlign = 'left';
              ctx.fillText(NAMES[opts[i]], r.x + 66, r.y + r.h/2 + 6);
              ctx.textAlign = 'center';
            }
          }
          if (over){
            ctx.fillStyle = over === 'win' ? P.good : P.bad;
            ctx.font = '700 15px ui-monospace,monospace';
            ctx.fillText(over === 'win' ? 'CORRECT' : 'INCORRECT — THE DISCS ARE SHOWN ABOVE', W/2, 400);
          }
        }
        ctx.textAlign = 'left';
      },

      pointer(type, x, y){
        if (type !== 'down' || phase !== 'ask' || over) return;
        for (let i=0;i<opts.length;i++){
          const r = optRect(i);
          if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h){
            picked = i;
            if (opts[i] === correct){ over = 'win'; api.beep('good'); api.solve(); }
            else { over = 'fail'; api.beep('bad'); api.fail(); }
            return;
          }
        }
      },

      debug(){ return { phase, over, correct, kind,
        opts: opts.slice(), rects: opts.map((_,i) => optRect(i)) }; }
    };
  }
});
