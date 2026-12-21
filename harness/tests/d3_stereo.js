// 3D demo v0.1 (run with d3.py): stereo geometry measured in rendered pixels. Coloured markers at known depths: both eyes see
// them, no vertical disparity, zero at convergence, crossed nearer and uncrossed farther, within the 1.9% cap, matching the
// spec formula, eye swap, depth 0 flat; then the whole scene (halves the same at depth 0, different with depth on).
window.__gate = false; await new Promise(r => setTimeout(r, 80));
startGame(); D3.test.hold(true); D3.S.stereo = true; D3.S.swap = false; D3.S.depth = 0.019; D3.S.convK = 1; D3.test.cam(0);
const eye = D3.test.eye, conv = D3.test.conv;
const tg = [car.x + Math.cos(car.th) * 2, 0.9, car.y + Math.sin(car.th) * 2];
let f = [tg[0] - eye[0], tg[1] - eye[1], tg[2] - eye[2]]; const fl = Math.hypot(...f); f = f.map(v => v / fl);
let r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
// markers at chosen depths along the view axis, some off-axis; each its own colour
const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]];
const spec = [['conv', conv, 0, 0], ['near_half', conv / 2, -0.25, 0.12], ['very_near', 0.7, 0.3, -0.2], ['far_3x', conv * 3, 0.2, 0.15], ['far_800m', 800, -0.3, 0.5], ['conv_off', conv, 0.42, -0.25], ['mid', conv * 1.5, -0.4, -0.2]];
const marks = spec.map(([name, d, ox, oy], i) => { const sx = ox * d / 1.5, sy = oy * d / (1.5 * 16 / 9); const p = [0, 1, 2].map(k => eye[k] + f[k] * d + r[k] * sx + u[k] * sy); return { name, d, x: p[0], h: p[1], y: p[2], r: 0.012 * d, c: cols[i] }; });
const cv2 = document.createElement('canvas'), g2 = cv2.getContext('2d', { willReadFrequently: true });
const grab = () => { D3.test.draw(); const c = D3.test.canvas; cv2.width = c.width; cv2.height = c.height; g2.drawImage(c, 0, 0); return g2.getImageData(0, 0, c.width, c.height); };
const cent = (im, col, x0, x1) => { let sx = 0, sy = 0, n = 0; const d = im.data, w = im.width; for (let y = 0; y < im.height; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; let ok = true; for (let k = 0; k < 3; k++) if (col[k] ? d[i + k] < 200 : d[i + k] > 60) ok = false; if (ok) { sx += x + 0.5; sy += y + 0.5; n++; } } return n ? { x: sx / n - x0, y: sy / n, n } : null; };
D3.dbg.markers = marks; D3.dbg.only = true;
const run = () => { const im = grab(), half = im.width / 2; return marks.map(m => { const L = cent(im, m.c, 0, half), R = cent(im, m.c, half, im.width), pl = D3.proj(m.x, m.h, m.y, D3.S.swap ? 1 : -1), pr = D3.proj(m.x, m.h, m.y, D3.S.swap ? -1 : 1); const px = p => ({ x: (p.x * 0.5 + 0.5) * half, y: (0.5 - p.y * 0.5) * im.height }); return { name: m.name, d: +m.d.toFixed(2), L, R, disp: L && R ? R.x - L.x : null, dy: L && R ? R.y - L.y : null, predL: px(pl), predR: px(pr) }; }); };
const A = run();
const out = { size: [D3.test.canvas.width, D3.test.canvas.height], conv, checks: {}, rows: A.map(a => ({ name: a.name, d: a.d, disp_px_per_eye: a.disp == null ? null : +a.disp.toFixed(2), dy: a.dy == null ? null : +a.dy.toFixed(2), errL: a.L ? +Math.hypot(a.L.x - a.predL.x, a.L.y - a.predL.y).toFixed(2) : null, errR: a.R ? +Math.hypot(a.R.x - a.predR.x, a.R.y - a.predR.y).toFixed(2) : null })) };
const by = n => A.find(a => a.name === n), cap = 0.019 * 960;
out.checks.all_markers_seen_in_both_eyes = A.every(a => a.L && a.R);
out.checks.vertical_disparity_under_half_px = A.every(a => Math.abs(a.dy) < 0.5);
out.checks.zero_at_convergence = Math.abs(by('conv').disp) < 0.5 && Math.abs(by('conv_off').disp) < 0.5;
out.checks.near_is_crossed = by('near_half').disp < -1 && by('very_near').disp < -1;
out.checks.far_is_uncrossed = by('far_3x').disp > 1 && by('far_800m').disp > 1 && by('mid').disp > 0.5;
out.checks.within_cap = A.every(a => Math.abs(a.disp) <= cap + 0.5);
out.max_disp_pct_of_width = +(Math.max(...A.map(a => Math.abs(a.disp))) / 960 * 100).toFixed(3);
out.checks.matches_formula_within_0p6px = A.every(a => Math.hypot(a.L.x - a.predL.x, a.L.y - a.predL.y) < 0.6 && Math.hypot(a.R.x - a.predR.x, a.R.y - a.predR.y) < 0.6);
D3.S.swap = true; const B = run(); D3.S.swap = false;
out.checks.swap_exchanges_eyes = A.every((a, i) => Math.abs(a.disp + B[i].disp) < 0.3);
D3.S.depth = 0; const C = run(); D3.S.depth = 0.019;
out.checks.depth_zero_is_flat = C.every(a => Math.abs(a.disp) < 0.3);
// the whole scene: with depth 0 the two halves are the same picture; with depth on they differ
D3.dbg.markers = null; D3.dbg.only = false;
for (let i = 0; i < 30; i++) grab();              // let every ground tile bake
const diff = im => { const d = im.data, w = im.width, half = w / 2; let s = 0, mx = 0, n = 0, n8 = 0; const where = []; for (let y = 0; y < im.height; y++) for (let x = 0; x < half; x++) { const i = (y * w + x) * 4, j = (y * w + x + half) * 4; const e = Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]); s += e; if (e > mx) mx = e; if (e) { n++; if (e > 8) { n8++; if (where.length < 12) where.push([x, y, e]); } } } return { mean: +(s / (im.height * half)).toFixed(4), max: mx, px_differing: n, px_differing_over_8: n8, of: im.height * half, where }; };
D3.S.depth = 0; out.scene_depth0 = diff(grab()); D3.S.depth = 0.019; out.scene_depth_on = diff(grab());
out.checks.halves_same_at_depth0 = out.scene_depth0.px_differing_over_8 / out.scene_depth0.of < 0.0005; out.checks.halves_differ_with_depth = out.scene_depth_on.mean > 1;
D3.S.stereo = false; const im = grab(); out.mono_size = [im.width, im.height]; D3.S.stereo = true;
out.pass = Object.values(out.checks).every(Boolean);
return out;
