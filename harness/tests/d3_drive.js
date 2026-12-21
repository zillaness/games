// 3D demo v0.1 (run with d3.py): a scripted drift with the frame loop stopped; saves four side-by-side frames to d3_out/.
window.__gate = false; await new Promise(r => setTimeout(r, 80));
startGame(); D3.test.hold(true);
const img = {}; let t = 0;
const frame = (thr, steer, hb, brake) => { input.throttle = thr; input.steer = steer; input.handbrake = !!hb; input.brake = brake || 0; for (let i = 0; i < 4; i++) simStep(STEP); updateFX(1 / 60); drawSkids(); updatePopups(1 / 60); D3.test.cam(1 / 60); t += 1 / 60; };
const snap = name => { const ok = D3.test.draw(); img[name] = D3.test.canvas.toDataURL('image/jpeg', 0.9); return ok; };
D3.test.cam(0); const ok = snap('a_start');
for (let i = 0; i < 150; i++) frame(1, 0);            // 2.5 s flat out
snap('b_straight');
for (let i = 0; i < 24; i++) frame(0.2, 1, true);    // handbrake flick right
for (let i = 0; i < 40; i++) frame(1, 0.6);
snap('c_drift');
for (let i = 0; i < 50; i++) frame(1, -0.3);
snap('d_drift2');
return { ok, t, car: { x: car.x, y: car.y, sp: car.speed, beta: car.beta }, score, chain, conv: D3.test.conv, dCar: D3.test.dCar, smoke: smoke.length, img };
