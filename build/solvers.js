// Policies that play each minigame correctly, used by competent_play.js.
// Each is stringified and injected into the harness page, so every solver must
// be self-contained and may only touch window.__TT (see build/harness.html).
// They read module internals through the module's optional debug() hook, which
// exists for this purpose alone — the game shell never calls it.
module.exports = {

mirror_drag: function (T, d) {
  const AXIS = 320;
  let started = false, phase = 0, bars = null, committed = false;
  const SPEED = 13;                                 // px per frame ~ 780 px/s
  return function () {
    const g = T.debug(); if (!g || g.over) return;
    if (!started) { T.pointer('down', g.ax, g.ay); started = true;
      bars = g.bars.map((b, i) => i).sort((a, b2) => g.bars[b2].y - g.bars[a].y); }
    const B = g.bars;
    let tx = g.ax, ty = g.ay;

    const below = i => B[i].y + 9 + g.R + 8;
    const above = i => B[i].y - 9 - g.R - 8;

    if (phase < bars.length) {
      const bi = bars[phase], b = B[bi];
      if (!committed) {
        if (Math.abs(g.ax - AXIS) > 2) { tx = AXIS; ty = g.ay; }
        else if (Math.abs(g.ay - below(bi)) > 2) { tx = AXIS; ty = below(bi); }
        else {
          tx = AXIS; ty = below(bi);
          // commit only if the gap stays over the axis for the whole crossing
          const tCross = ((below(bi) - above(bi)) / SPEED) / 60 + 0.10;
          let ok = true;
          for (let s2 = 0; s2 <= 14; s2++) {
            const tt = g.clock + tCross * s2 / 14;
            const sn = Math.sin(tt * b.w + b.ph);
            const c = AXIS + sn * sn * sn * b.amp;
            if (Math.abs(AXIS - c) + g.R + 6 > b.gw) { ok = false; break; }
          }
          if (ok) committed = true;
        }
      }
      if (committed) {
        tx = AXIS; ty = above(bi);
        if (g.ay <= above(bi) + 1) { phase++; committed = false; }
      }
    } else {
      tx = g.sockX; ty = g.sockY;
    }

    const dx = tx - g.ax, dy = ty - g.ay, L = Math.hypot(dx, dy);
    if (L < 0.5) return;
    const k = Math.min(1, SPEED / L);
    T.pointer('move', g.ax + dx * k, g.ay + dy * k);
  };
},

num_memory: function (T) {
  return function () {
    const g = T.debug(); if (!g || g.over || g.phase !== 'ask') return;
    const i = g.opts.indexOf(g.correct);
    const r = g.rects[i];
    T.pointer('down', r.x + r.w/2, r.y + r.h/2);
  };
},

signal_count: function (T) {
  return function () {
    const g = T.debug(); if (!g || g.over || g.phase !== 'ask') return;
    const i = g.opts.indexOf(g.count);
    const r = g.rects[i];
    T.pointer('down', r.x + r.w/2, r.y + r.h/2);
  };
},

shape_memory: function (T) {
  let want = null;
  return function () {
    const g = T.debug(); if (!g || g.over || g.phase !== 'build') return;
    if (g.sel < 0) {
      // find the first empty cell and the palette token that belongs in it
      const ci = g.cells.findIndex(c => !c.filled);
      if (ci < 0) return;
      const pi = g.pal.findIndex(t => !t.used && t.shape === g.cells[ci].shape);
      if (pi < 0) return;
      want = ci;
      const r = g.pal[pi].r;
      T.pointer('down', r.x + r.w/2, r.y + r.h/2);
    } else {
      const r = g.cells[want].r;
      T.pointer('down', r.x + r.w/2, r.y + r.h/2);
    }
  };
},

dual_track: function (T) {
  let holding = false, k = 0;
  return function () {
    const g = T.debug(); if (!g || g.over) return;
    const S = g.slider;
    const target = Math.max(0, Math.min(1, 0.5 + (0.5 - g.needle) * 2.2));
    const hx = S.BX + S.BW * target, hy = S.SLY + S.SLH / 2;
    k++;
    // answer roughly three times a second: let go, tap, take hold again
    if (k % 20 === 0) {
      if (holding) { T.pointer('up', hx, hy); holding = false; }
      const r = g.answerRect;
      T.pointer('down', r.x + r.w/2, r.y + r.h/2);
      T.pointer('up', r.x + r.w/2, r.y + r.h/2);
      return;
    }
    if (!holding) { T.pointer('down', hx, hy); holding = true; }
    else T.pointer('move', hx, hy);
  };
},

path_trace: function (T) {
  let started = false, seg = 1, hx = 0, hy = 0;
  const SPEED = 7;
  return function () {
    const g = T.debug(); if (!g || g.over) return;
    if (!started) { T.pointer('down', g.START.x, g.START.y); hx = g.START.x; hy = g.START.y; started = true; return; }
    const tgt = g.pts[seg];
    const dx = tgt.x - hx, dy = tgt.y - hy, L = Math.hypot(dx, dy);
    if (L < 1.5) { if (seg < g.pts.length - 1) seg++; return; }

    // creep to a shutter, then step through only while it will stay open
    for (const gt of g.gates) {
      if (Math.abs(gt.y - hy) > 6) continue;              // shutter is on another row
      const dir = Math.sign(tgt.x - hx) || 1;
      const gap = (gt.x - hx) * dir;                      // >0: shutter still ahead of us
      if (gap < 0) continue;
      if (gap > 46) continue;                             // far enough to keep moving
      const tThrough = ((gap + 24) / SPEED) / 60 + 0.05;
      let clean = true;
      for (let s2 = 0; s2 <= 12; s2++) {
        const at = g.clock + tThrough * s2 / 12;
        const ph = ((at / g.CYCLE) + gt.ph) % 1;
        const sh = ph < 0.42 ? 1 : ph < 0.50 ? 1 - (ph - 0.42) / 0.08 : ph < 0.92 ? 0 : (ph - 0.92) / 0.08;
        if (sh > 0.10) { clean = false; break; }
      }
      if (!clean) {
        if (gap < 22) { hx -= dir * SPEED; T.pointer('move', hx, hy); }   // back off the closing shutter
        return;
      }
    }

    hx += dx / L * Math.min(SPEED, L);
    hy += dy / L * Math.min(SPEED, L);
    T.pointer('move', hx, hy);
  };
},
};
