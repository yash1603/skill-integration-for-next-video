// ---------- the house at midnight: hall, porch, props ----------
function applyCam(ctx, cam, depth = 1) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const z = 1 + (cam.z - 1) * depth;
  ctx.translate(W / 2, H / 2); ctx.rotate((cam.r || 0) * depth); ctx.scale(z, z); ctx.translate(-(540 + (cam.x - 540) * depth), -(960 + (cam.y - 960) * depth));
}
const FLOOR = 1500;
function glowAt(ctx, x, y, r, col, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; circle(ctx, x, y, r); ctx.fillStyle = rgrad(ctx, x, y, r, col, 'rgba(0,0,0,0)'); ctx.fill(); ctx.restore(); }
function screen(ctx, fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); }
function tint(ctx, col, op = 'source-over') { screen(ctx, () => { ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function spot(ctx, x, y, r, a) { screen(ctx, () => { const g = ctx.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, 'rgba(4,4,14,0)'); g.addColorStop(1, `rgba(4,4,14,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }); }
function drawClock(ctx, x, y, r, t, hh = 0) {
  circle(ctx, x, y, r * 1.18); fillStroke(ctx, grad(ctx, x - r, y - r, x + r, y + r, '#8a5a30', '#3a2114'), r * .05, OUT);
  circle(ctx, x, y, r); fillStroke(ctx, rgrad(ctx, x, y, r * 1.1, '#fbeccb', '#d2b582'), r * .04, OUT);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - Math.PI / 2; line(ctx, x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82, x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93, r * (i % 3 ? .03 : .06), OUT); }
  const h = (a, l, w, c) => line(ctx, x - Math.sin(a) * l * .12, y + Math.cos(a) * l * .12, x + Math.sin(a) * l, y - Math.cos(a) * l, w, c);
  h(hh / 12 , r * .5, r * .075, OUT); h(hh, r * .74, r * .05, OUT); h(Math.floor(t) * TAU / 60 + backOut(clamp((t % 1) * 6)) * TAU / 60, r * .8, r * .018, '#c9302c'); circle(ctx, x, y, r * .06); ctx.fillStyle = OUT; ctx.fill();
}
function frame(ctx, x, y, w, h, kind) {
  rrect(ctx, x, y, w, h, 6); fillStroke(ctx, '#6b4526', 6, OUT); rrect(ctx, x + 16, y + 16, w - 32, h - 32, 2); fillStroke(ctx, grad(ctx, x, y, x, y + h, '#27424d', '#14262f'), 4, OUT);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(w / 330, w / 330);
  if (kind === 'skull') { ctx.globalAlpha = .55; drawSkull(ctx, 0, { glow: 0 }); }
  else { circle(ctx, 0, -30, 48); ctx.fillStyle = '#5f8189'; ctx.fill(); ellipse(ctx, 0, 90, 86, 70); ctx.fill(); ctx.fillStyle = '#e9dfc4'; circle(ctx, -17, -34, 9); ctx.fill(); circle(ctx, 17, -34, 9); ctx.fill(); }
  ctx.restore();
}
function wallpaper(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, '#0c2b38', '#1b5364', '#123c4a'); ctx.fillRect(-1500, -1200, 4200, 1200 + FLOOR);
  ctx.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -1500; x < 2700; x += 120) ctx.fillRect(x, -1200, 60, 2400);
  ctx.fillStyle = grad(ctx, 0, 1160, 0, FLOOR, '#16343e', '#0d2129'); ctx.fillRect(-1500, 1160, 4200, FLOOR - 1160);
  for (let x = -1490; x < 2700; x += 230) { rrect(ctx, x, 1210, 195, 235, 8); fillStroke(ctx, 'rgba(255,255,255,.03)', 6, '#091a21'); }
  line(ctx, -1500, 1160, 2700, 1160, 22, '#0a1c24'); line(ctx, -1500, 1153, 2700, 1153, 5, '#3c7484');
}
function woodFloor(ctx, a = '#6b452d', b = '#2a1a17') {
  ctx.fillStyle = grad(ctx, 0, FLOOR, 0, FLOOR + 500, a, b); ctx.fillRect(-1500, FLOOR, 4200, 1400);
  for (let i = -16; i <= 16; i++) line(ctx, 540 + i * 110, FLOOR, 540 + i * 330, FLOOR + 900, 5, 'rgba(15,5,8,.55)');
  line(ctx, -1500, FLOOR, 2700, FLOOR, 14, '#0a151b');
}
// door leaf, hinge on the right. Local: x..x+w, y..FLOOR. open 0..1
function doorLeaf(ctx, x, y, w, open, t) {
  const h = FLOOR - y, lw = w * (1 - open * .82), sk = open * 70, x0 = x + w - lw;
  const sh = () => path(ctx, [[x0, y - sk], [x + w, y], [x + w, FLOOR], [x0, FLOOR + sk]]);
  sh(); fillStroke(ctx, grad(ctx, x0, 0, x + w, 0, '#7a4327', '#4b2518'), 8, OUT); ctx.save(); sh(); ctx.clip();
  const k = lw / w; for (const [py, ph] of [[.06, .36], [.5, .42]]) for (const px of [.1, .55]) { rrect(ctx, x0 + px * lw, y + py * h, .35 * lw, ph * h, 8 * k); fillStroke(ctx, 'rgba(20,5,5,.25)', 7 * Math.max(.4, k), '#2c130d'); }
  ctx.restore();
  ellipse(ctx, x0 + 34 * k + 5, y + h * .5, 25 * Math.max(.5, k), 25); fillStroke(ctx, rgrad(ctx, x0 + 26 * k, y + h * .5 - 8, 34, '#ffe9a0', '#c08a30', '#6a4414'), 5, OUT);
}
// hall with the front door on the right. o.open, o.rattle
const DX = 620, DY = 500, DW = 400;
function hall(ctx, cam, t, o = {}) {
  applyCam(ctx, cam); wallpaper(ctx); woodFloor(ctx);
  frame(ctx, 60, 590, 230, 290, 'man'); if (!o.noClock) drawClock(ctx, 440, 640, 92, t); frame(ctx, -330, 650, 260, 320, 'skull'); frame(ctx, 1180, 620, 240, 300, 'man');
  const j = o.rattle || 0; rrect(ctx, DX - 42, DY - 48, DW + 84, FLOOR - DY + 48, 6); fillStroke(ctx, '#0e252e', 8, OUT);
  ctx.save(); ctx.beginPath(); ctx.rect(DX, DY, DW, FLOOR - DY); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, DY, 0, FLOOR, '#1c0716', '#7a1420', '#c5322a'); ctx.fillRect(DX, DY, DW, FLOOR); if (o.behind) o.behind(ctx); ctx.restore();
  const p = o.open || 0;
  if (p > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; path(ctx, [[DX, FLOOR], [DX + DW * p, FLOOR], [DX + DW * .4, FLOOR + 600], [DX - 900, FLOOR + 600]]); ctx.fillStyle = grad(ctx, 0, FLOOR, 0, FLOOR + 500, `rgba(230,60,40,${.5 * p})`, 'rgba(160,20,20,0)'); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(j * Math.sin(t * 90), 0); doorLeaf(ctx, DX, DY, DW, p, t); ctx.restore();
  if (p === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = grad(ctx, 0, FLOOR, 0, FLOOR + 90, 'rgba(255,70,40,.6)', 'rgba(255,40,20,0)'); ctx.fillRect(DX, FLOOR - 4, DW, 90); ctx.restore(); }
}
function bat(ctx, x, y, s, t) { const f = Math.sin(t * 16) * .7; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0d0710'; ctx.beginPath(); ctx.moveTo(0, 8); for (const d of [1, -1]) { ctx.lineTo(d * 20, -14 * f); ctx.quadraticCurveTo(d * 46, -40 * f, d * 66, -16 * f); ctx.quadraticCurveTo(d * 46, -8 * f + 4, d * 38, 8); ctx.quadraticCurveTo(d * 22, 0, 0, 14); ctx.moveTo(0, 8); } ctx.fill(); ellipse(ctx, 0, 4, 9, 13); ctx.fill(); ctx.restore(); }
function nightSky(ctx, cam, t) {
  applyCam(ctx, cam, .1); ctx.fillStyle = grad(ctx, 0, -200, 0, 1500, '#0b0a1e', '#2a1030', '#8a1b2b'); ctx.fillRect(-1500, -1200, 4200, 4200);
  const R = rng(5); for (let i = 0; i < 70; i++) { circle(ctx, R() * 1400 - 160, R() * 900 - 100, 1.5 + R() * 2.5); ctx.fillStyle = `rgba(255,240,220,${.3 + .5 * Math.abs(Math.sin(t * 2 + i))})`; ctx.fill(); }
  glowAt(ctx, 800, 420, 420, 'rgba(255,200,140,.5)'); circle(ctx, 800, 420, 140); ctx.fillStyle = rgrad(ctx, 770, 390, 190, '#fff3d0', '#f2cf90'); ctx.fill(); for (const [x, y, r] of [[760, 380, 24], [850, 450, 34], [790, 490, 16]]) { circle(ctx, x, y, r); ctx.fillStyle = 'rgba(160,110,70,.22)'; ctx.fill(); }
  for (let i = 0; i < 4; i++) bat(ctx, ((t * (70 + i * 22) + i * 330) % 1500) - 200, 330 + i * 110 + Math.sin(t * 3 + i) * 30, 1 - i * .12, t + i);
}
function tomb(ctx, x, y, s, txt) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-80, -140); ctx.arc(0, -140, 80, Math.PI, 0); ctx.lineTo(80, 0); ctx.closePath(); fillStroke(ctx, grad(ctx, -80, 0, 80, 0, '#6a5a70', '#38303f'), 7, OUT); text(ctx, txt || 'RIP', 0, -130, 48, '#1d1722'); ctx.restore(); }
function yard(ctx, cam, t, o = {}) {
  nightSky(ctx, cam, t); applyCam(ctx, cam, .6);
  ctx.fillStyle = '#170a18'; ctx.beginPath(); ctx.moveTo(-900, 1260); ctx.quadraticCurveTo(200, 1090, 700, 1200); ctx.quadraticCurveTo(1200, 1270, 2000, 1150); ctx.lineTo(2000, 2600); ctx.lineTo(-900, 2600); ctx.fill();
  for (const [x, d] of [[60, 1], [1040, -1]]) { ctx.strokeStyle = '#120813'; ctx.lineCap = 'round'; for (const [a, b, c, e, w] of [[0, 1300, 20, 760, 52], [14, 1000, 170, 800, 24], [90, 905, 110, 720, 14], [18, 860, -110, 690, 22], [20, 780, 90, 600, 20]]) line(ctx, x + a * d, b, x + c * d, e, w, '#120813'); }
  if (o.dead) o.dead(ctx); tomb(ctx, 170, 1330, 1.05); tomb(ctx, 905, 1320, .95, 'BRB'); 
  applyCam(ctx, cam); ctx.fillStyle = grad(ctx, 0, FLOOR - 90, 0, FLOOR + 500, '#3a1a26', '#140a14'); ctx.fillRect(-1500, FLOOR - 90, 4200, 1500);
  for (let i = 0; i < 6; i++) line(ctx, -1500, FLOOR - 90 + i * i * 22 + i * 30, 2700, FLOOR - 90 + i * i * 22 + i * 30, 6, 'rgba(0,0,0,.45)');
}
function fog(ctx, t, a = .22, y = 1500) { ctx.save(); for (let i = 0; i < 7; i++) { const x = ((i * 330 + t * (26 + i * 5)) % 2100) - 500; ellipse(ctx, x, y + (i % 3) * 55, 430, 105); ctx.fillStyle = rgrad(ctx, x, y + (i % 3) * 55, 430, `rgba(235,170,180,${a})`, 'rgba(200,120,140,0)'); ctx.fill(); } ctx.restore(); }
function pizzaDisc(ctx, x, y, rx, ry) {
  ellipse(ctx, x, y, rx, ry); fillStroke(ctx, grad(ctx, x, y - ry, x, y + ry, '#e2a352', '#b56d2a'), rx * .025, OUT); ellipse(ctx, x, y - ry * .03, rx * .86, ry * .84); ctx.fillStyle = '#c8381f'; ctx.fill(); ellipse(ctx, x, y - ry * .03, rx * .82, ry * .79); ctx.fillStyle = rgrad(ctx, x, y, rx * .85, '#ffe08a', '#f5bb4a'); ctx.fill();
  for (const [a, r] of [[.3, .55], [1.2, .6], [2.1, .52], [3, .62], [3.9, .55], [4.8, .6], [5.6, .58], [.9, .2], [3.5, .22]]) { const px = x + Math.cos(a) * r * rx, py = y + Math.sin(a) * r * ry; ellipse(ctx, px, py, rx * .135, ry * .135); fillStroke(ctx, '#bf2f22', rx * .014, '#701512'); ellipse(ctx, px - rx * .03, py - ry * .04, rx * .05, ry * .035); ctx.fillStyle = 'rgba(255,170,130,.55)'; ctx.fill(); }
}
// pizza box centred on (x,y), w wide; open 0..1 raises the lid; inside(ctx) drawn over the pizza
function pizzaBox(ctx, x, y, w, open = 0, inside) {
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 300, w / 300);
  const top = -52, back = 128;
  if (open > .02) { const ly = lerp(0, -235, open); path(ctx, [[-128, top - 20], [128, top - 20], [lerp(150, 140, open), top + ly + 20], [lerp(-150, -140, open), top + ly + 20]]); fillStroke(ctx, grad(ctx, 0, top + ly, 0, top, '#d6b184', '#9b774f'), 6, OUT); }
  path(ctx, [[-128, top - 20], [128, top - 20], [150, 10], [-150, 10]]); fillStroke(ctx, open > .02 ? '#6e4c30' : grad(ctx, 0, top, 0, 10, '#e9d3ac', '#c9a878'), 6, OUT);
  if (open > .02) { pizzaDisc(ctx, 0, -28, 122, 34); if (inside) inside(ctx); }
  else { ctx.save(); ctx.transform(1, 0, 0, .42, 0, -28); text(ctx, 'PIZZA', 0, 4, 78, '#c2302a'); ctx.restore(); }
  path(ctx, [[-150, 10], [150, 10], [146, 62], [-146, 62]]); fillStroke(ctx, grad(ctx, 0, 10, 0, 62, '#b8322b', '#701a1c'), 6, OUT); text(ctx, "BONES' PIZZA", 0, 37, 30, '#ffe7b8');
  ctx.restore();
}
function steam(ctx, x, y, t, s = 1, a = .35) { ctx.save(); ctx.lineCap = 'round'; for (let i = -1; i <= 1; i++) { const p = (t * .7 + i * .33 + 1) % 1; ctx.globalAlpha = a * Math.sin(p * Math.PI); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12 * s; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - p * 120 * s - k * 11 * s, xx = x + i * 65 * s + Math.sin(k * .7 + t * 4 + i) * 13 * s; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }
function shout(ctx, str, x, y, size, lt, rot = -.1, col = '#ffd23a') { if (lt < 0 || lt > .6) return; const k = backOut(clamp(lt / .12)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp((.6 - lt) / .12); burst(ctx, 0, 0, size * 2, 13, '#c5261f', 5, .68); text(ctx, str, 0, 4, size, col, OUT, size * .22); ctx.restore(); }
