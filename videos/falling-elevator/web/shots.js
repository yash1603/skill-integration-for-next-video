// ---------- falling elevator ----------
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const SHOTS = [];
const lin = x => x;
// office guy: blue shirt, red tie, three hairs
const GUY = { cols: ['#3d8fe0', '#3d8fe0'], hat: 'none', shadow: false, belt: true,
  propBehind: (c, k) => { if (k !== 'L') return;
    for (const [dx, a] of [[-.03, -.5], [0, 0], [.03, .5]]) { c.beginPath(); c.moveTo(dx, -.94); c.quadraticCurveTo(dx + a * .05, -1.0, dx + a * .12, -1.02); c.lineWidth = .016; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); }
    path(c, [[-.02, -.585], [.02, -.585], [.032, -.42], [0, -.38], [-.032, -.42]]); fillStroke(c, '#e0392f', .01); } };
const guy = (ctx, o) => drawStick(ctx, C(GUY, o));
const SCREAM = { eyes: 'wide', mouth: 'grin', browUp: 1, browAng: .36 };
const floatPose = (t) => ({ arms: { L: [2.2 + Math.sin(t * 17) * .35, .4], R: [2.2 + Math.cos(t * 19) * .35, .4] }, legs: { L: [.55 + Math.sin(t * 15) * .25, -.8], R: [.55 - Math.sin(t * 15) * .25, -.8] } });

function shaft(ctx, scroll, o = {}) {
  const rail = o.rail || 455, cx = o.cx || 540, gap = 620;
  ctx.fillStyle = o.col || '#51607f'; ctx.fillRect(-400, -500, 1900, 3000);
  const bh = 78, off = ((-scroll % (bh * 2)) + bh * 2) % (bh * 2);
  for (let y = -500 - bh * 2, r = 0; y < 2500; y += bh, r++) {
    const yy = y + off; line(ctx, -400, yy, 1500, yy, 5, 'rgba(25,30,60,.35)');
    for (let x = -400 + (r % 2) * 90; x < 1500; x += 180) line(ctx, x, yy, x, yy + bh, 5, 'rgba(25,30,60,.35)');
  }
  // floor slabs
  const o2 = ((-scroll % gap) + gap) % gap;
  for (let i = -1; i < 5; i++) { const y = -gap + i * gap + o2; rrect(ctx, -400, y, 1900, 54, 0); fillStroke(ctx, '#f0b64a', 7); ctx.fillStyle = 'rgba(60,20,20,.2)'; ctx.fillRect(-400, y + 32, 1900, 20); }
  for (const s of [-1, 1]) { rrect(ctx, cx + s * rail - 17, -500, 34, 3000, 0); fillStroke(ctx, '#aeb9cc', 6); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(cx + s * rail - 9, -500, 7, 3000); }
}
function speedLines(ctx, t, a = 1, n = 16) {
  ctx.save(); ctx.globalAlpha = a; const R = rng(21);
  for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : 0; const x = side ? 960 + R() * 130 : -10 + R() * 130; const L = 180 + R() * 260, v = 3200 + R() * 1500; const y = 2100 - ((t * v + R() * 2600) % 2700); line(ctx, x, y, x, y + L, 6 + R() * 6, 'rgba(255,255,255,.75)'); }
  ctx.restore();
}
// elevator car; origin = centre of its floor, interior 760 x 880
function car(ctx, x, y, k, o, inside) {
  const w = 760, h = 880, b = 30;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot || 0);
  rrect(ctx, -w / 2 - b, -h - b - 40, w + b * 2, h + b * 2 + 40, 22); fillStroke(ctx, '#7c879c', 11);
  rrect(ctx, -w / 2, -h, w, h, 8); fillStroke(ctx, '#f7dfae', 8);
  ctx.save(); rrect(ctx, -w / 2, -h, w, h, 8); ctx.clip();
  for (let i = -1; i <= 1; i++) { rrect(ctx, i * 245 - 105, -h + 130, 210, h - 330, 14); fillStroke(ctx, '#eec98a', 6, '#a8713a'); }
  ctx.fillStyle = '#b5633d'; ctx.fillRect(-w / 2, -110, w, 110); line(ctx, -w / 2, -110, w / 2, -110, 8);
  const g = ctx.createLinearGradient(0, -h, 0, -h + 500); g.addColorStop(0, `rgba(255,255,220,${o.dim ? .1 : .7})`); g.addColorStop(1, 'rgba(255,255,220,0)'); path(ctx, [[-130, -h], [130, -h], [330, -h + 520], [-330, -h + 520]]); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(70,20,50,.14)'; ctx.fillRect(w / 2 - 90, -h, 90, h);
  ctx.restore();
  line(ctx, -w / 2 + 14, -270, w / 2 - 14, -270, 20); line(ctx, -w / 2 + 14, -270, w / 2 - 14, -270, 10, '#d9dfe8');
  rrect(ctx, -130, -h, 260, 26, 10); fillStroke(ctx, o.dim ? '#a39a7c' : '#fffbd6', 7);
  if (inside) inside(ctx);
  if (o.num != null) { rrect(ctx, -95, -h - 60, 190, 76, 12); fillStroke(ctx, '#20202c', 8); text(ctx, String(o.num), 0, -h - 20, 60, '#ff5a45'); }
  rrect(ctx, -w / 2, -h, w, h, 8); fillStroke(ctx, null, 9);
  ctx.restore();
}
function cam0(t, lt, z0 = 1, z1 = .03, amp = 3, y = 960) { const hh = handheld(t, amp); return { x: 540 + hh[0], y: y + hh[1], z: z0 + lt * z1, r: Math.sin(t * .6) * .006 }; }
function impact(ctx, x, y, k, str, s = 1) { if (k < 0 || k > .6) return; const sc = s * backOut(clamp(k / .12)) * (1 - clamp((k - .42) / .18)); if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); burst(ctx, 0, 0, 210, 12, '#ffd23a', 7); burst(ctx, 0, 0, 125, 10, '#fff6c4', 9); text(ctx, str, 0, 0, 88, '#e0392f', INK, 16); ctx.restore(); }
function arrowDown(ctx, x, y, L, col, w = 44) { path(ctx, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + L - 70], [x + w, y + L - 70], [x, y + L], [x - w, y + L - 70], [x - w / 2, y + L - 70]]); fillStroke(ctx, col, 9); }
function sparks(ctx, x, y, t, dir, a = 1) { const R = rng(31 + Math.floor(t * 30)); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 + dir * R() * 1.3, r0 = 20 + R() * 40, r1 = r0 + 50 + R() * 130; line(ctx, x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, 9, i % 3 ? '#ffd23a' : '#ff8a2a'); } ctx.restore(); }
function meter(ctx, x, y, v, k = 1, col = '#ffe14d') { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rrect(ctx, -235, -90, 470, 180, 32); fillStroke(ctx, '#20202c', 11); text(ctx, String(v), -70, 4, 142, col); text(ctx, 'km/h', 135, 28, 56, '#fff'); ctx.restore(); }

// the hook scene, shared by the first and last shot so the video loops
function fallScene(ctx, lt, t, z, num, man) {
  const sh = shake(t * 2.2, 9, 2); const cam = cam0(t, 0, z, 0, 3);
  applyCam(ctx, cam, 1); shaft(ctx, t * 3600);
  car(ctx, 540 + sh[0], 1235 + sh[1], 1, { num, rot: Math.sin(t * 9) * .008 }, man);
  speedLines(ctx, t, .8);
}

function coffee(c, x, y, rot, float, t) {
  c.save(); c.translate(x, y); c.rotate(rot); path(c, [[-34, -46], [34, -46], [25, 46], [-25, 46]]); fillStroke(c, '#fff', 7); rrect(c, -31, -16, 62, 30, 4); fillStroke(c, '#8b5a35', 5); rrect(c, -40, -60, 80, 18, 7); fillStroke(c, '#3f3a45', 6); c.restore();
  if (float > 0) for (let i = 0; i < 3; i++) { circle(c, x + 10 + i * 24 + Math.sin(t * 3 + i) * 6, y + 105 + Math.cos(t * 2 + i * 2) * 16, (14 - i * 3) * float); fillStroke(c, '#8b5a35', 5); }
}
// A hook
SHOTS.push({ start: 0, end: 3.74, tr: 'whip', draw(ctx, lt, t) {
  fallScene(ctx, lt, t, 1.0 + lt * .035, Math.max(1, 10 - Math.floor(lt * 3.4)), c => {
    const y = kf(lt, [[0, -170], [.9, -90], [1.8, -190], [2.7, -80], [3.7, -200]]);
    guy(c, C(floatPose(t), { x: 40 + Math.sin(t * 1.7) * 45, y, s: 620, lean: Math.sin(t * 2.3) * .16, headTilt: Math.sin(t * 5) * .08, face: SCREAM }));
    coffee(c, -285 + Math.sin(t * 2) * 10, -735 + Math.cos(t * 2.4) * 22 - 22, t * 1.2, 1, t);
    sweat(c, 215, -640 + Math.sin(t * 4) * 20, 34);
  });
} });
// B feather landing daydream
SHOTS.push({ start: 3.74, end: 5.92, tr: 'whip', draw(ctx, lt, t) {
  const cam = cam0(t, lt, 1, .04); const land = 1.35;
  applyCam(ctx, cam, .1); drawSky(ctx, '#ff9ecb', '#fff0c9'); drawSun(ctx, 850, 330, 85, t, .7);
  applyCam(ctx, cam, .3); drawCloud(ctx, 170, 420, 120, 1); drawCloud(ctx, 930, 640, 90, 2); drawCloud(ctx, 90, 900, 80, 3);
  applyCam(ctx, cam, 1);
  for (let i = 0; i < 7; i++) drawCloud(ctx, -40 + i * 200, 1560 + (i % 2) * 50, 210, i + 4);
  const sq = lt > land ? Math.exp(-(lt - land) * 5) * Math.cos((lt - land) * 16) * 40 : 0;
  ctx.beginPath(); ctx.moveTo(170, 1130 + sq * .4); ctx.quadraticCurveTo(540, 1080 + sq * 2.6, 910, 1130 + sq * .4); ctx.quadraticCurveTo(990, 1230, 910, 1330); ctx.quadraticCurveTo(540, 1380, 170, 1330); ctx.quadraticCurveTo(90, 1230, 170, 1130 + sq * .4); fillStroke(ctx, '#fff7fb', 11);
  ctx.beginPath(); ctx.moveTo(180, 1290); ctx.quadraticCurveTo(540, 1340, 900, 1290); ctx.lineWidth = 9; ctx.strokeStyle = '#f3a9c8'; ctx.stroke();
  const y = kf(lt, [[0, 720], [land, 1130]], lin) + (lt > land ? sq * 1.2 : 0), sway = (1 - clamp(lt / land)) * Math.sin(lt * 6);
  guy(ctx, { x: 540 + sway * 110, y, s: 600, lean: sway * .25, arms: { L: [1.7 + sway * .2, -.2], R: [1.7 - sway * .2, -.2] }, legs: { L: [.15, -.1], R: [.35, -.9 * (1 - clamp(lt / land))] }, face: { eyes: 'happy', mouth: 'smile', blush: 1 }, blush: true });
  for (let i = 0; i < 5; i++) { const fx = 150 + i * 195 + Math.sin(t * 2 + i) * 40, fy = 420 + ((i * 230 + lt * 170) % 760); ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 2.4 + i) * .7 + .6); ellipse(ctx, 0, 0, 17, 54); fillStroke(ctx, '#fff', 6); line(ctx, 0, -40, 0, 78, 5, '#9a8fa8'); ctx.restore(); }
  if (lt > land) for (let i = 0; i < 3; i++) { const a = clamp(1 - (lt - land) * 1.2); sparkle(ctx, 260 + i * 280, 700 - (i % 2) * 110, 55 * a, a); }
} });
// C same speed
SHOTS.push({ start: 5.92, end: 9.12, tr: 'cut', draw(ctx, lt, t) {
  const cam = cam0(t, lt, 1, .025); applyCam(ctx, cam, 1); shaft(ctx, t * 2600, { col: '#45557a' });
  const sh = shake(t * 2, 6, 2);
  car(ctx, 540 + sh[0], 1180 + sh[1], .78, {}, c => guy(c, C(floatPose(t), { x: 60, y: -120, s: 640, face: lt < 1 ? SCREAM : { eyes: 'wide', mouth: 'o', look: [-.9, .3], browUp: 1 } })));
  const L = 420 + Math.sin(t * 8) * 14;
  const a = backOut(clamp((lt - .35) / .25)), b = backOut(clamp((lt - 1.95) / .25));
  if (a > 0) { ctx.save(); ctx.translate(385, 640); ctx.scale(a, a); arrowDown(ctx, 0, 0, L, '#ffe14d'); ctx.restore(); ctx.save(); ctx.translate(385, 585); ctx.scale(a, a); text(ctx, 'YOU', 0, 0, 62, '#ffe14d', INK, 16); ctx.restore(); }
  if (b > 0) { ctx.save(); ctx.translate(930, 640); ctx.scale(b, b); arrowDown(ctx, 0, 0, L, '#ff5a45'); ctx.restore(); ctx.save(); ctx.translate(862, 585); ctx.scale(b, b); text(ctx, 'ELEVATOR', 0, 0, 56, '#ff7a65', INK, 16); ctx.restore(); }
  const e = backOut(clamp((lt - 2.35) / .22)); if (e > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(e, e); rrect(ctx, -300, -72, 600, 144, 34); fillStroke(ctx, '#fff', 11); text(ctx, 'SAME SPEED', 0, 6, 82, '#e0392f'); ctx.restore(); }
  speedLines(ctx, t, .6);
} });
// D ten floors -> 85
SHOTS.push({ start: 9.12, end: 13.28, tr: 'whip', draw(ctx, lt, t) {
  const hit = 2.3, k = lt - hit; const hk = k > 0 ? shake(t * 3, 45 * Math.max(0, 1 - k * 2), 3) : [0, 0];
  const cam = cam0(t, lt, 1, .02); cam.x += hk[0]; cam.y += hk[1]; applyCam(ctx, cam, 1);
  // building against the evening sky
  drawSky(ctx, '#33407f', '#ff9a6b', -200, 1500);
  const top = 440, fh = 81, base = top + fh * 10;
  ctx.fillStyle = '#3d7d53'; ctx.fillRect(-300, base, 1700, 900); line(ctx, -300, base, 1400, base, 10);
  rrect(ctx, 130, top - 30, 600, fh * 10 + 30, 6); fillStroke(ctx, '#d9775a', 11);
  for (let i = 0; i < 10; i++) { const y = top + i * fh; line(ctx, 130, y, 730, y, 6, 'rgba(50,20,40,.55)'); text(ctx, String(10 - i), 185, y + fh / 2 + 4, 44, '#fff', INK, 10); for (const wx of [245, 330]) { rrect(ctx, wx, y + 16, 54, 48, 6); fillStroke(ctx, (i * 3 + wx) % 4 ? '#ffe9a0' : '#5a6ea8', 5); } }
  rrect(ctx, 440, top - 10, 230, fh * 10 + 10, 4); fillStroke(ctx, '#2c3352', 9);
  const p = clamp(lt / hit), y = top + fh + (p * p) * fh * 9;  // constant acceleration
  car(ctx, 555, y - 6, .2, { rot: k > 0 ? .06 : Math.sin(t * 20) * .02 }, c => guy(c, C(k < 0 ? floatPose(t) : { arms: { L: [1.5, 0], R: [1.5, 0] }, legs: { L: [1.2, -.4], R: [1.2, -.4] } }, { x: 0, y: k < 0 ? -110 : 20, s: 740, t, face: k < 0 ? SCREAM : { eyes: 'spiral', mouth: 'o' } })));
  if (k < 0 && lt > .3) for (let i = 0; i < 4; i++) line(ctx, 490 + i * 43, y - 235, 490 + i * 43, y - 235 - 170 * p, 8, 'rgba(255,255,255,.75)');
  if (k > 0) { const a = clamp(1 - k * .75); puff(ctx, 420, base - 10, 95 + k * 40, t, '#e7dcc8', 3, a); puff(ctx, 690, base - 10, 95 + k * 40, t, '#e7dcc8', 6, a); }
  impact(ctx, 555, 940, k, 'CRASH!', 1.05);
  const pop = 1 + .22 * Math.max(0, 1 - Math.abs(lt - 2.4) * 5);
  meter(ctx, 540, 305, Math.round(85 * p), .92 * pop, k > -.1 ? '#ff5a45' : '#ffe14d');
} });
// E best jump: only 10 less, and the ceiling
SHOTS.push({ start: 13.28, end: 15.28, tr: 'whip', draw(ctx, lt, t) {
  const j = .4, hit = .68, k = lt - hit; const hk = k > 0 ? shake(t * 3, 30 * Math.max(0, 1 - k * 3), 3) : [0, 0];
  const cam = cam0(t, lt, 1, .04); cam.x += hk[0]; cam.y += hk[1]; applyCam(ctx, cam, 1); shaft(ctx, t * 3600);
  car(ctx, 540, 1235, .84, {}, c => {
    const y = kf(lt, [[0, -15], [j, -15], [hit, -262, easeOut], [hit + .5, -110], [2, -70]]);
    guy(c, { x: 0, y, s: 640, t, squash: lt < j ? 1 - .22 * ease(clamp(lt / .32)) : (k > 0 && k < .18 ? .88 : 1.03), arms: lt < j ? { L: [.7, -.3], R: [.7, -.3] } : { L: [2.4, .3], R: [2.4, .3] }, legs: lt < j ? { L: [.5, -1.0], R: [.5, -1.0] } : { L: [.2, -.2], R: [.2, -.2] }, face: k > 0 ? { eyes: k > .3 ? 'spiral' : 'x', mouth: 'teeth' } : { eyes: 'normal', look: [0, -.8], mouth: 'grin', browAng: -.35 } });
    impact(c, 170, -780, k, 'BONK!', .85);
    if (k > .25) for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; star5(c, Math.cos(a) * 170, -640 + Math.sin(a) * 40, 28, t * 3); }
  });
  const m = lt - 1.3; const v = m < 0 ? 85 : Math.max(75, 85 - Math.floor(m / .03));
  meter(ctx, 470, 310, v, .95 * (1 + .18 * Math.max(0, 1 - Math.abs(m - .25) * 5)), '#ff5a45');
  if (m > .1) { const a = backOut(clamp((m - .1) / .2)); ctx.save(); ctx.translate(840, 330 - m * 40); ctx.scale(a, a); text(ctx, '-10', 0, 0, 120, '#7dff8a', INK, 20); ctx.restore(); }
  speedLines(ctx, t, .7);
} });
// F can't see the ground
SHOTS.push({ start: 15.28, end: 18.0, tr: 'whip', draw(ctx, lt, t) {
  const cam = cam0(t, lt, 1.0, .02); applyCam(ctx, cam, 1); shaft(ctx, t * 3200, { col: '#3a4668' });
  const g = ctx.createLinearGradient(0, 1180, 0, 1700); g.addColorStop(0, 'rgba(8,6,16,0)'); g.addColorStop(1, 'rgba(8,6,16,.97)'); ctx.fillStyle = g; ctx.fillRect(-400, 1180, 1900, 1300);
  const hops = [1.32, 1.72, 2.12]; let hop = 0; for (const h of hops) if (lt > h && lt < h + .36) hop = Math.sin((lt - h) / .36 * Math.PI) * 150;
  const n = hops.filter(h => lt > h).length;
  const sh = shake(t * 2, 6, 2);
  car(ctx, 540 + sh[0], 1170 + sh[1], .95, {}, c => {
    guy(c, { x: 0, y: -15 - hop, s: 640, lean: hop ? (n % 2 ? .12 : -.12) : 0, headTilt: lt < 1.2 ? Math.sin(lt * 5) * .12 : 0,
      arms: hop ? { L: [2.3, .3], R: [2.3, .3] } : lt < 1.25 ? { L: { ik: [-.15, -.74], bend: -1 }, R: { ik: [.15, -.74], bend: -1 } } : { L: [1.1, .6], R: [1.1, .6] }, armLen: 1.05,
      legs: hop ? { L: [.5, -1], R: [.5, -1] } : { L: [.16, -.05], R: [.16, -.05] },
      face: { eyes: 'wide', look: [Math.sin(lt * 5) * .7, 1], mouth: hop ? 'teeth' : 'o', browAng: .3, browUp: .6 } });
    ['NOW?', 'NOW?', 'NOW?'].forEach((s, i) => { if (lt > hops[i]) { const a = backOut(clamp((lt - hops[i]) / .15)); c.save(); c.translate([-230, 235, -215][i], [-690, -600, -470][i]); c.rotate([-.12, .12, -.06][i]); c.scale(a, a); text(c, s, 0, 0, 74, '#ffe14d', INK, 17); c.restore(); } });
  });
  for (let i = 0; i < 3; i++) { const a = backOut(clamp((lt - .3 - i * .16) / .2)); if (a > 0) { ctx.save(); ctx.translate(270 + i * 270, 1580 + Math.sin(t * 4 + i) * 18); ctx.rotate(Math.sin(t * 3 + i) * .12); ctx.scale(a, a); text(ctx, '?', 0, 0, 210, '#fff', INK, 24); ctx.restore(); } }
} });
// G luckily: lobby
SHOTS.push({ start: 18.0, end: 20.08, tr: 'whip', draw(ctx, lt, t) {
  const cam = cam0(t, lt, 1, .05); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7fd0c2'; ctx.fillRect(-400, -400, 1900, 1700); for (let x = -380; x < 1500; x += 150) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x, -400, 75, 1700); }
  ctx.fillStyle = '#e9d3a8'; ctx.fillRect(-400, 1240, 1900, 1300); for (let i = -6; i < 8; i++) line(ctx, 540 + i * 150, 1240, 540 + i * 420, 2300, 5, 'rgba(110,70,40,.35)'); line(ctx, -400, 1240, 1500, 1240, 10);
  car(ctx, 540, 1240, .86, { num: 1 }, null);
  const op = ease(clamp(lt / .45)); ctx.save(); ctx.beginPath(); ctx.rect(213, 484, 654, 756); ctx.clip(); for (const s of [-1, 1]) { const x = s < 0 ? 213 - op * 290 : 540 + op * 290; rrect(ctx, x, 484, 327, 756, 4); fillStroke(ctx, '#c5cedb', 9); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 50, 490, 34, 745); } ctx.restore();
  // plant
  for (const a of [-.7, -.3, .1, .5, .9]) { ctx.save(); ctx.translate(985, 1130); ctx.rotate(a * .8); ellipse(ctx, 0, -120, 30, 125); fillStroke(ctx, '#3fa35b', 8); ctx.restore(); } path(ctx, [[915, 1120], [1055, 1120], [1030, 1270], [940, 1270]]); fillStroke(ctx, '#e0713a', 9);
  const w = ease(clamp((lt - .25) / .5)), wipe = Math.sin(clamp((lt - .8) / .8) * Math.PI);
  guy(ctx, { x: 540, y: lerp(1225, 1300, w), s: lerp(560, 720, w), shadow: true, bob: Math.sin(t * 5) * .006, armLen: 1.12, arms: { L: [.35, -.15], R: { ik: [lerp(.3, .21, clamp(wipe * 1.6)), lerp(-.33, -.83, clamp(wipe * 1.6))], bend: 1 } }, face: { eyes: lt > .75 ? 'happy' : 'normal', mouth: lt > .75 ? 'grin' : 'o' } });
  if (lt > 1.05) { const d = lt - 1.05; sweat(ctx, 730 + d * 170, 690 + d * d * 420, 36); sweat(ctx, 700 + d * 100, 660 + d * d * 520, 24); }
} });
// H cables
SHOTS.push({ start: 20.08, end: 25.76, tr: 'cut', draw(ctx, lt, t) {
  const snaps = [3.68, 3.95, 4.22, 4.49], n = snaps.filter(s => lt > s).length, last = n ? lt - snaps[n - 1] : 9;
  const dip = n ? Math.exp(-last * 7) * Math.sin(last * 26) * 26 : Math.sin(t * 2) * 5;
  const cam = cam0(t, lt, 1.0, .012); if (n) { const s = shake(t * 3, 14 * Math.exp(-last * 6), 3); cam.x += s[0]; cam.y += s[1]; } applyCam(ctx, cam, 1);
  shaft(ctx, 180, { col: '#51698c', rail: 390 });
  const fy = 1215 + dip, topY = fy - 950 * .56, xs = [340, 440, 540, 640, 740];
  // pulley beam
  const order = [0, 4, 1, 3];
  xs.forEach((x, i) => { const si = order.indexOf(i), st = si >= 0 ? snaps[si] : 99, q = lt - st;
    const show = 1; const glow = lt > 2.2 && lt < 3.4 ? Math.max(0, 1 - Math.abs(lt - 2.3 - i * .17) * 5) : 0;
    const cable = (x0, y0, x1, y1, bx = 0) => { for (const [w, col] of [[26 + glow * 12, INK], [15 + glow * 12, mix('#c3ccd8', '#ffe14d', glow)]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + bx, (y0 + y1) / 2, x1, y1); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); } };
    if (q < 0) cable(x, 250, x, lerp(250, topY, show));
    else { const dir = i < 2 ? -1 : 1, wob = Math.sin(q * 18) * Math.exp(-q * 2) * 60; cable(x, 250, x + dir * 40 + wob, 400 - Math.min(60, q * 200), wob); cable(x, topY, x + dir * (60 + 40 * clamp(q * 3)), topY - 60 + clamp(q * 4) * 40, -dir * 20); if (q < .3) { burst(ctx, x, 480, 75 * (1 - q * 2), 9, '#ffd23a', 4 + i); } }
    if (lt > 2.2 && lt < 3.62) { const a = backOut(clamp((lt - 2.3 - i * .17) / .15)); if (a > 0) { ctx.save(); ctx.translate(x, 385); ctx.scale(a, a); circle(ctx, 0, 0, 43); fillStroke(ctx, '#e0392f', 8); text(ctx, String(i + 1), 0, 4, 56); ctx.restore(); } }
  });
  rrect(ctx, 250, 215, 580, 72, 16); fillStroke(ctx, '#e8a13a', 11); for (const x of xs) { circle(ctx, x, 251, 21); fillStroke(ctx, '#7c879c', 7); }
  const calm = lt > 4.95;
  car(ctx, 540, fy, .56, { rot: n && !calm ? Math.sin(t * 14) * .015 : 0 }, c => {
    guy(c, { x: 0, y: -10, s: 760, squash: n && last < .12 ? .92 : 1, arms: calm ? { L: [.3, -.1], R: [1.5, 1.2] } : n ? POSE.handsUp.arms : lt > 2.2 ? { L: [.3, -.1], R: [2.7, .1] } : POSE.idle.arms, legs: POSE.idle.legs,
      face: calm ? { eyes: 'happy', mouth: 'grin' } : n ? { eyes: 'wide', mouth: 'teeth', look: [0, -1], browAng: .36, browUp: 1 } : { eyes: 'normal', look: [Math.sin(lt * 2) * .4, -.9], mouth: 'smile' } }); });
  if (calm) { const a = backOut(clamp((lt - 4.95) / .2)); ctx.save(); ctx.translate(770, 470); ctx.scale(a, a); circle(ctx, 0, 0, 78); fillStroke(ctx, '#3fbf62', 11); ctx.beginPath(); ctx.moveTo(-34, 2); ctx.lineTo(-8, 30); ctx.lineTo(38, -28); ctx.lineWidth = 19; ctx.strokeStyle = '#fff'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
} });
// brake shoe on a rail
function brake(ctx, x, y, side, close, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); for (const s of [-1, 1]) { rrect(ctx, s * lerp(62, 36, close) - 24, -85, 48, 170, 10); fillStroke(ctx, '#e0392f', 9); } rrect(ctx, -92, 62, 184, 46, 12); fillStroke(ctx, '#ffb02e', 9); ctx.restore(); }
// I brakes grab
const BRK = 1.2;
SHOTS.push({ start: 25.76, end: 28.16, tr: 'cut', draw(ctx, lt, t) {
  const snap = .4, grab = 1.35, stop = 1.95;
  const v = lt < snap ? 0 : lt < grab ? 1 : 1 - clamp((lt - grab) / (stop - grab));
  let pos = 0; if (lt > snap) pos += (Math.min(lt, grab) - snap) * 3000; if (lt > grab) { const q = Math.min(lt, stop) - grab, D = stop - grab; pos += 3000 * (q - q * q / (2 * D)); }
  const hk = shake(t * 3, v * 14 + (lt > grab && lt < stop ? 16 : 0), 3); const cam = cam0(t, lt, 1, .02); cam.x += hk[0]; cam.y += hk[1]; applyCam(ctx, cam, 1);
  shaft(ctx, 180 + pos, { col: '#51698c', rail: 420 });
  const cl = ease(clamp((lt - grab + .1) / .12)), fy = 1200;
  if (lt < snap) line(ctx, 540, -200, 540, 560, 24), line(ctx, 540, -200, 540, 560, 14, '#c3ccd8'); else { const q = lt - snap; const e = [540 + Math.sin(q * 16) * 90, 330 - clamp(q * 2) * 60]; ctx.beginPath(); ctx.moveTo(540, 520); ctx.quadraticCurveTo(540 - Math.sin(q * 14) * 80, 430, ...e); ctx.lineWidth = 24; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#c3ccd8'; ctx.stroke(); }
  car(ctx, 540, fy, .8, { rot: v * Math.sin(t * 12) * .01 }, c => {
    const y = lt < snap ? -10 : lt < grab ? kf(lt, [[snap, -10], [grab, -190]]) : kf(lt, [[grab, -190], [grab + .22, -10, easeIn]]); const sq = lt > grab + .2 ? kf(lt, [[grab + .22, .7], [grab + .5, 1, backOut]]) : 1;
    guy(c, C(lt > snap && lt < grab ? floatPose(t) : { arms: lt > stop ? { L: [.8, -.2], R: [.8, -.2] } : { L: [1.5, .2], R: [1.5, .2] }, legs: { L: [.25, -.1], R: [.25, -.1] } }, { x: 0, y, s: 660, squash: sq, face: lt > stop ? { eyes: 'wide', mouth: 'smirk', look: [0, 0] } : SCREAM })); });
  for (const s of [-1, 1]) { const bx = 540 + s * 420; if (lt > grab - .05 && lt < stop) sparks(ctx, bx, 860, t, 1, 1), sparks(ctx, bx, 860, t + .5, -1, 1); brake(ctx, bx, 880, s, cl); }
  impact(ctx, 540, 400, lt - snap, 'SNAP!', .95); impact(ctx, 540, 380, lt - grab, 'SCREECH!', .95);
  if (v > .3) speedLines(ctx, t, v * .7);
} });
// J brakes fall off
SHOTS.push({ start: 28.16, end: 30.0, tr: 'whip', draw(ctx, lt, t) {
  const f1 = .55, f2 = .95, go = 1.45; const drop = lt > go ? (lt - go) * (lt - go) * 9000 : 0;
  const cam = cam0(t, 0, kf(lt, [[0, 1.0], [1.4, 1.05]]), 0, 3, 930); applyCam(ctx, cam, 1);
  shaft(ctx, 180 + drop * 1.2, { col: '#51698c', rail: 420 });
  const tilt = lt > f1 && lt < f2 ? .025 * ease(clamp((lt - f1) * 5)) : lt >= f2 ? .025 * (1 - clamp((lt - f2) * 6)) : 0;
  car(ctx, 540, 1200, .8, { rot: -tilt }, c => guy(c, { x: 0, y: -10 - (lt > go ? Math.min(150, (lt - go) * 420) : 0), s: 660, arms: lt > go ? POSE.handsUp.arms : { L: [.25, -.05], R: [.25, -.05] }, legs: { L: [.12, -.04], R: [.12, -.04] }, face: lt < f1 ? { eyes: 'wide', mouth: 'smirk' } : lt < f2 + .15 ? { eyes: 'normal', look: [lt < f2 ? -1 : 1, .5], mouth: 'flat', browUp: .5 } : lt < go ? { eyes: 'half', mouth: 'flat', look: [0, 0], blink: lt > 1.2 && lt < 1.3 ? 1 : 0 } : SCREAM }));
  for (const [s, f] of [[-1, f1], [1, f2]]) { const q = Math.max(0, lt - f); brake(ctx, 540 + s * (420 + q * 70), 880 + q * q * 2600 - drop * .0, s, q > 0 ? 0 : 1, s * q * 3); if (q > 0 && q < .35) text(ctx, 'CLUNK', 540 + s * 290, 640, 74, '#ffe14d', INK, 17); }
} });
// K lie flat
SHOTS.push({ start: 30.0, end: 33.2, tr: 'cut', draw(ctx, lt, t) {
  const down = ease(clamp((lt - .55) / .5)), cover = ease(clamp((lt - 2.1) / .35)); const sh = shake(t * 2, 7, 2);
  const cam = cam0(t, lt, 1.02, .02); applyCam(ctx, cam, 1); shaft(ctx, t * 3600);
  car(ctx, 540 + sh[0], 1235 + sh[1], 1, { num: Math.max(1, 9 - Math.floor(lt * 2)) }, c => {
    c.save(); c.translate(lerp(0, 325, down), lerp(-20, -136, down)); c.rotate(-Math.PI / 2 * down);
    guy(c, { x: 0, y: 0, s: 680, armLen: 1.12, arms: cover > 0 ? { L: { ik: [lerp(-.3, -.12, cover), lerp(-.42, -.84, cover)], bend: 1 }, R: { ik: [lerp(.3, .13, cover), lerp(-.42, -.84, cover)], bend: 1 } } : { L: [.45, -.1], R: [.45, -.1] }, legs: { L: [.1, -.02], R: [.1, -.02] }, face: cover > .5 ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : { eyes: 'wide', mouth: down > .5 ? 'flat' : 'o', browUp: .6 } });
    if (cover > .3) for (const s of [-1, 1]) { const S = 680, hxx = s * lerp(.3, .07, cover) * S; for (let i = 0; i < 1; i++) { c.beginPath(); c.moveTo(s * .1 * S, -.535 * S); c.lineTo(s * .235 * S, -.68 * S); c.lineTo(hxx, -.79 * S); c.lineWidth = .028 * S; c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; c.stroke(); circle(c, hxx, -.79 * S, .034 * S); c.fillStyle = INK; c.fill(); } }
    c.restore();
    // force spread over the whole body
    const a = clamp((lt - 1.1) * 5) * clamp((2.2 - lt) * 6); if (a > 0) { c.save(); c.globalAlpha = a; for (let i = 0; i < 6; i++) { const x = -290 + i * 116, y = -330 - Math.abs(Math.sin(t * 6 + i)) * 16; arrowDown(c, x, y - 120, 118, '#7dff8a', 28); } text(c, 'IMPACT SPREADS OUT', 0, -545, 58, '#fff', INK, 16); c.restore(); }
  });
  speedLines(ctx, t, .8);
} });
// L unless... (ends on the first frame's pose: loop)
SHOTS.push({ start: 33.2, end: 35.24, tr: 'cut', draw(ctx, lt, t) {
  const up = ease(clamp((lt - .3) / .35)), j = 1.12, fl = clamp((lt - j) / .4); const P = floatPose(0);
  fallScene(ctx, lt, t, kf(lt, [[0, 1.08], [2.0, 1.0]]), lt > 1.6 ? 10 : 2, c => {
    coffee(c, -285, lerp(-50, -735, fl), 0, fl, 0);
    c.save(); c.translate(lerp(325, 0, up), lerp(-130, -20, up)); c.rotate(-Math.PI / 2 * (1 - up));
    const crouch = lt > .72 && lt < j ? ease(clamp((lt - .72) / .25)) : 0;
    guy(c, C(fl > 0 ? P : { arms: { L: [.45 + crouch * .5, -.2], R: [.45 + crouch * .5, -.2] }, legs: { L: [.15 + crouch * .4, -.05 - crouch], R: [.15 + crouch * .4, -.05 - crouch] } }, { x: 40 * fl, y: fl > 0 ? -170 * easeOut(fl) : 0, s: 620, squash: 1 - crouch * .2, face: fl > .5 ? SCREAM : fl > 0 ? { eyes: 'normal', mouth: 'grin' } : { eyes: 'normal', mouth: 'smirk', look: [0, up < 1 ? -.3 : 0], browOne: 1, browAng: .2 } })); c.restore();
  });
} });
// the first line was shortened: the hook ends CUT seconds earlier and everything after it moves up
const CUT = .95; SHOTS.forEach((s, i) => { if (i) s.start -= CUT; s.end -= CUT; });
