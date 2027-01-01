// ---------- MAX and BONES, drawn to match the reference pictures. Origin = between the feet, y up is negative. ----------
const OUT = '#170f1c';
function grad(ctx, x0, y0, x1, y1, ...c) { const g = ctx.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; }
function rgrad(ctx, x, y, r, ...c) { const g = ctx.createRadialGradient(x, y, 1, x, y, r); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; }
// two-bone arm: elbow for a hand at (tx,ty); bend = -1 | 1
function elbow(sx, sy, tx, ty, l1, l2, bend) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .995;
  if (d > m) { tx = sx + dx / d * m; ty = sy + dy / d * m; dx = tx - sx; dy = ty - sy; d = m; }
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) + bend * a;
  return [sx + Math.cos(b) * l1, sy + Math.sin(b) * l1, tx, ty];
}
function limb(ctx, pts, w, col, edge = 5) {
  const go = () => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2] * 1.0, pts[3], (pts[2] + pts[4]) / 2, (pts[3] + pts[5]) / 2); ctx.lineTo(pts[4], pts[5]); ctx.stroke(); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = OUT; ctx.lineWidth = w + edge * 2; go(); ctx.strokeStyle = col; ctx.lineWidth = w; go();
}
function hand(ctx, x, y, r, col, ang, glove) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  for (const [st, w] of [[OUT, r * .62 + 8], [col, r * .62]]) { ctx.strokeStyle = st; ctx.lineWidth = w; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(0, i * r * .5); ctx.lineTo(r * 1.35, i * r * .62); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, -r * .4); ctx.lineTo(r * .5, -r * 1.25); ctx.stroke(); }
  circle(ctx, 0, 0, r * .95); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
/* o: x y s flip | look[x,y] brow(-1 angry..1 scared) mouth(0..1) shape('talk'|'scream'|'smile') eye(scale) blink hair(0..1 standing up)
      tilt lean squash walk(phase) | L,R: hand targets | prop(ctx) drawn behind the hands | rim: light colour */
function drawMax(ctx, o) {
  const s = o.s || 1, m = clamp(o.mouth || 0), walk = o.walk;
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.shadow !== false) { ellipse(ctx, 0, 4, 120 * s, 20 * s); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill(); }
  ctx.translate(0, o.hop || 0); ctx.scale(s * (o.flip || 1), s * (o.squash || 1)); ctx.rotate(o.lean || 0);
  // legs + sneakers
  for (const d of [-1, 1]) {
    const ph = walk == null ? 0 : Math.sin(walk + (d > 0 ? Math.PI : 0)), lift = walk == null ? 0 : Math.max(0, Math.cos(walk + (d > 0 ? Math.PI : 0))) * 38;
    const fx = d * 42 + ph * 62, fy = -22 - lift;
    limb(ctx, [d * 30, -160, d * 36 + ph * 40 + 6, -95 - lift * .6, fx, fy - 18], 46, grad(ctx, 0, -160, 0, -20, '#6b5240', '#3c2d27'));
    ctx.save(); ctx.translate(fx + d * 8, fy); ctx.beginPath(); ctx.moveTo(-34, 20); ctx.quadraticCurveTo(-40, -22, -4, -22); ctx.quadraticCurveTo(38, -20, 42, 20); ctx.closePath(); fillStroke(ctx, '#f0e6da', 5, OUT);
    ctx.beginPath(); ctx.moveTo(-20, -18); ctx.quadraticCurveTo(6, -28, 16, -12); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fillStyle = '#c42b2b'; ctx.fill();
    line(ctx, -36, 20, 42, 20, 9, '#9c2f2a'); ctx.restore();
  }
  // hoodie
  const body = () => { ctx.beginPath(); ctx.moveTo(-50, -362); ctx.quadraticCurveTo(-76, -340, -80, -250); ctx.lineTo(-82, -160); ctx.quadraticCurveTo(0, -140, 82, -160); ctx.lineTo(80, -250); ctx.quadraticCurveTo(76, -340, 50, -362); ctx.closePath(); };
  body(); fillStroke(ctx, grad(ctx, -80, 0, 90, 0, '#a51f26', '#e23a32', '#c02a2a'), 6, OUT);
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#4c3530'; ctx.fillRect(-100, -172, 200, 40); ctx.fillStyle = grad(ctx, 0, -360, 0, -150, 'rgba(0,0,0,0)', 'rgba(40,0,20,.4)'); ctx.fillRect(-100, -370, 200, 230); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-26, -360); ctx.lineTo(26, -360); ctx.lineTo(2, -305); ctx.closePath(); ctx.fillStyle = '#d9c9b4'; ctx.fill();
  line(ctx, 2, -306, 2, -160, 5, '#5a1518'); line(ctx, 2, -290, 2, -262, 7, '#c9b27a');
  for (const d of [-1, 1]) { line(ctx, d * 26, -340, d * 24, -285, 5, '#efe0c4'); circle(ctx, d * 24, -280, 7); ctx.fillStyle = '#efe0c4'; ctx.fill(); ctx.beginPath(); ctx.moveTo(d * 62, -235); ctx.quadraticCurveTo(d * 44, -215, d * 40, -182); ctx.lineWidth = 5; ctx.strokeStyle = '#7c161c'; ctx.stroke(); }
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 70, -352); ctx.quadraticCurveTo(d * 60, -392, d * 14, -376); ctx.quadraticCurveTo(d * 34, -350, d * 4, -318); ctx.quadraticCurveTo(d * 56, -330, d * 70, -352); ctx.closePath(); fillStroke(ctx, '#cc2f2d', 5, OUT); }
  if (o.prop) o.prop(ctx);
  // arms
  const H = { L: o.L || [-98, -165], R: o.R || [98, -165] };
  for (const [k, d] of [['L', -1], ['R', 1]]) {
    const e = elbow(d * 62, -330, H[k][0], H[k][1], 92, 92, H[k][2] || (d > 0 ? -1 : 1) * 1), a = Math.atan2(e[3] - e[1], e[2] - e[0]);
    hand(ctx, e[2], e[3], 21, '#dc9466', a);
    const cx = e[2] - Math.cos(a) * 26, cy = e[3] - Math.sin(a) * 26;
    limb(ctx, [d * 62, -330, e[0], e[1], cx, cy], 50, grad(ctx, d * 62, -330, cx, cy, '#d8352f', '#b32529'));
    line(ctx, cx - Math.sin(a) * 20, cy + Math.cos(a) * 20, cx + Math.sin(a) * 20, cy - Math.cos(a) * 20, 15, '#4c3530');
  }
  // head
  ctx.translate(0, -375); ctx.rotate(o.tilt || 0);
  const lk = o.look || [0, 0], tx = lk[0] * 10;
  for (const d of [-1, 1]) { ellipse(ctx, d * 104 - tx * .6, -66, 27, 36, d * .2); fillStroke(ctx, '#cf8257', 5, OUT); ellipse(ctx, d * 106 - tx * .6, -64, 13, 21, d * .2); ctx.fillStyle = '#9c5137'; ctx.fill(); }
  const hr = o.hair || 0;
  const hp = [[-98, -50], [-132, -92], [-146, -160], [-122, -222], [-92, -218], [-86, -258], [-40, -282], [-10, -270], [18, -322], [32, -284], [66, -318], [62, -272], [104, -276], [84, -240], [138, -208], [106, -198], [130, -142], [100, -140], [98, -60]].map(([x, y]) => [x * (1 + hr * .12), y < -210 ? y - hr * 95 * (.6 + ((x * 7 + 900) % 5) / 8) : y]);
  const spikes = () => { ctx.beginPath(); ctx.moveTo(...hp[0]); for (let i = 1; i < hp.length; i++) { const a = hp[i - 1], b = hp[i]; ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (b[1] - a[1]) * .12, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .12, b[0], b[1]); } ctx.closePath(); };
  spikes(); fillStroke(ctx, grad(ctx, -120, -300, 110, -60, '#3d4258', '#1d1c2b', '#0f0e18'), 6, OUT);
  const jaw = m * (o.shape === 'scream' ? 34 : 9);
  const face = () => { ctx.beginPath(); ctx.moveTo(-96, -110); ctx.bezierCurveTo(-100, -205, 100, -205, 96, -110); ctx.bezierCurveTo(104, -30, 62, 22 + jaw, 0, 24 + jaw); ctx.bezierCurveTo(-62, 22 + jaw, -104, -30, -96, -110); ctx.closePath(); };
  face(); fillStroke(ctx, rgrad(ctx, 16 + tx, -60, 150, '#f4b27e', '#dc9060', '#a95a3c'), 6, OUT);
  ctx.save(); face(); ctx.clip();
  ctx.fillStyle = grad(ctx, -100, 0, -20, 0, 'rgba(20,20,60,.38)', 'rgba(20,20,60,0)'); ctx.fillRect(-120, -220, 120, 300);
  if (o.rim) { ctx.fillStyle = grad(ctx, 100, 0, 30, 0, o.rim, 'rgba(0,0,0,0)'); ctx.fillRect(20, -220, 120, 300); }
  for (const d of [-1, 1]) { ellipse(ctx, d * 58 + tx, -24, 26, 15); ctx.fillStyle = 'rgba(220,70,50,.28)'; ctx.fill(); }
  ctx.restore();
  // fringe
  ctx.beginPath(); ctx.moveTo(-104, -96); ctx.quadraticCurveTo(-112, -190, -40, -212); ctx.quadraticCurveTo(60, -222, 104, -150); ctx.lineTo(100, -96); ctx.quadraticCurveTo(92, -130, 78, -142); ctx.lineTo(70, -126); ctx.quadraticCurveTo(56, -150, 30, -154); ctx.lineTo(12, -134); ctx.quadraticCurveTo(4, -152, -16, -154); ctx.lineTo(-44, -130); ctx.quadraticCurveTo(-50, -144, -60, -144); ctx.quadraticCurveTo(-84, -130, -88, -96); ctx.closePath(); ctx.fillStyle = grad(ctx, -60, -220, 60, -110, '#34384d', '#151420'); ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(130,160,200,.35)'; ctx.lineWidth = 5; for (const [a, b, c, e] of [[-90, -190, -50, -246], [-20, -210, 6, -262], [40, -205, 66, -250], [80, -185, 106, -208]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 4, (b + e) / 2, c, e - hr * 50); ctx.stroke(); }
  // eyes
  const er = (o.eye || 1), bl = o.blink || 0;
  for (const d of [-1, 1]) {
    const ex = d * 42 + tx, ey = -74 + lk[1] * 4, rx = 30 * er, ry = 35 * er * (1 - bl * .94);
    ellipse(ctx, ex, ey, rx, ry); fillStroke(ctx, '#fffdf8', 5, OUT);
    ctx.save(); ellipse(ctx, ex, ey, rx, ry); ctx.clip(); const px = ex + lk[0] * 11, py = ey + lk[1] * 12, pr = o.pupil || 1;
    circle(ctx, px, py, 17 * pr); ctx.fillStyle = '#7a3d1d'; ctx.fill(); circle(ctx, px, py, 9.5 * pr); ctx.fillStyle = '#150a0a'; ctx.fill(); circle(ctx, px - 6 * pr, py - 7 * pr, 5 * pr); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.fillStyle = 'rgba(30,20,60,.16)'; ctx.fillRect(ex - 50, ey - ry, 100, ry * .45); ctx.restore();
    const b = o.brow == null ? .7 : o.brow; ctx.save(); ctx.translate(ex + d * 2, -124 - (er - 1) * 42 - Math.max(0, b) * 7); ctx.rotate(d * b * .32); ctx.beginPath(); ctx.moveTo(-28, 6); ctx.quadraticCurveTo(0, -14, 28, 5); ctx.lineWidth = 12; ctx.strokeStyle = '#191420'; ctx.stroke(); ctx.restore();
  }
  ellipse(ctx, 4 + tx * 1.5, -36, 14, 10); ctx.fillStyle = '#e98a5e'; ctx.fill(); ellipse(ctx, tx * 1.5, -40, 5, 3); ctx.fillStyle = 'rgba(255,235,210,.7)'; ctx.fill();
  // mouth
  const mx = tx * 1.2;
  if (o.shape === 'scream' && m > .05) {
    const h = 22 + m * 34, w = 30 + m * 10; rrect(ctx, mx - w, -18, w * 2, h * 1.35, [w * .7, w * .7, w * .9, w * .9]); fillStroke(ctx, '#4a0d18', 6, OUT);
    ctx.save(); rrect(ctx, mx - w, -18, w * 2, h * 1.35, [w * .7, w * .7, w * .9, w * .9]); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, -18, w * 2, 11); ellipse(ctx, mx, h * 1.35 - 18, w * .7, h * .42); ctx.fillStyle = '#e0616b'; ctx.fill(); ctx.restore();
  } else if (m > .12) {
    const h = 9 + m * 22, w = 25 - m * 3, sm = o.shape === 'smile' ? 8 : -3, mp = () => { ctx.beginPath(); ctx.moveTo(mx - w, -8 - sm); ctx.quadraticCurveTo(mx, -8 + sm, mx + w, -8 - sm); ctx.quadraticCurveTo(mx + w * .8, -6 + h, mx, -6 + h); ctx.quadraticCurveTo(mx - w * .8, -6 + h, mx - w, -8 - sm); ctx.closePath(); };
    mp(); fillStroke(ctx, '#4a0d18', 5, OUT); ctx.save(); mp(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, -20, w * 2, 17); ellipse(ctx, mx, h, w * .6, h * .4); ctx.fillStyle = '#e0616b'; ctx.fill(); ctx.restore();
  } else { ctx.beginPath(); const c = o.shape === 'smile' ? 14 : -9; ctx.moveTo(mx - 22, -2 - c / 3); ctx.quadraticCurveTo(mx, -2 + c, mx + 22, -2 - c / 3); ctx.lineWidth = 6; ctx.strokeStyle = '#4a1a1a'; ctx.stroke(); }
  if (o.drool) { ctx.beginPath(); ctx.moveTo(mx + 18, 2); ctx.quadraticCurveTo(mx + 26, 10 + o.drool * 26, mx + 18, 10 + o.drool * 34); ctx.quadraticCurveTo(mx + 11, 10 + o.drool * 26, mx + 18, 2); ctx.fillStyle = '#a9def5'; ctx.fill(); }
  ctx.restore();
}
// a skull centred on (0,0), about 170 wide. talk 0..1, glow = eye light
function drawSkull(ctx, talk, o = {}) {
  const j = talk * 30, lk = o.look || [0, 0];
  ctx.beginPath(); ctx.moveTo(-50, 42 + j); ctx.lineTo(-44, 84 + j); ctx.quadraticCurveTo(0, 108 + j, 44, 84 + j); ctx.lineTo(50, 42 + j); ctx.closePath(); fillStroke(ctx, grad(ctx, 0, 40, 0, 110 + j, '#a98d63', '#6d5238'), 5, OUT);
  ctx.beginPath(); ctx.ellipse(0, 54 + j * .5, 38, 10 + j * .55, 0, 0, TAU); ctx.fillStyle = '#1a0508'; ctx.fill();
  for (let i = -3; i <= 3; i++) { rrect(ctx, i * 11 - 5, 54 + j - Math.abs(i) * 1.5, 10, 17, 3); fillStroke(ctx, '#e6d3a8', 2.5, '#4b3524'); }
  const sk = () => { ctx.beginPath(); ctx.moveTo(-84, -25); ctx.bezierCurveTo(-90, -112, 90, -112, 84, -25); ctx.bezierCurveTo(84, 2, 74, 12, 68, 26); ctx.quadraticCurveTo(58, 46, 42, 46); ctx.lineTo(-42, 46); ctx.quadraticCurveTo(-58, 46, -68, 26); ctx.bezierCurveTo(-74, 12, -84, 2, -84, -25); ctx.closePath(); };
  sk(); fillStroke(ctx, rgrad(ctx, 10, -40, 130, '#f0dcb0', '#cdae7c', '#7c5c3e'), 5, OUT);
  ctx.beginPath(); ctx.moveTo(20, -88); ctx.lineTo(30, -70); ctx.lineTo(24, -60); ctx.lineTo(36, -48); ctx.lineWidth = 3.5; ctx.strokeStyle = '#6b4c33'; ctx.stroke();
  for (const d of [-1, 1]) {
    const a = o.brow == null ? .5 : o.brow; // >0 = evil slant
    ctx.beginPath(); ctx.moveTo(d * 12, -22 + a * 12); ctx.quadraticCurveTo(d * 30, -42 + a * 4, d * 66, -36 - a * 14); ctx.quadraticCurveTo(d * 74, 2, d * 44, 10); ctx.quadraticCurveTo(d * 14, 12, d * 12, -22 + a * 12); ctx.closePath(); ctx.fillStyle = '#16060a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#5b3d2a'; ctx.stroke();
    if (!o.blink) { const ex = d * 40 + lk[0] * 9, ey = -13 + lk[1] * 7, g = o.glow == null ? 1 : o.glow; ctx.save(); ctx.globalCompositeOperation = 'lighter'; circle(ctx, ex, ey, 30); ctx.fillStyle = rgrad(ctx, ex, ey, 30, `rgba(255,60,30,${.85 * g})`, 'rgba(255,20,10,0)'); ctx.fill(); ctx.restore(); circle(ctx, ex, ey, 8); ctx.fillStyle = '#ffd9a0'; ctx.fill(); }
    line(ctx, d * 52, 22, d * 72, 12, 4, '#8b6a47');
  }
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-18, 24, -11, 28); ctx.lineTo(0, 20); ctx.lineTo(11, 28); ctx.quadraticCurveTo(18, 24, 0, 2); ctx.closePath(); ctx.fillStyle = '#1b0a0c'; ctx.fill();
  for (let i = -3; i <= 3; i++) { rrect(ctx, i * 11.5 - 5.5, 36 - Math.abs(i), 11, 20, 3); fillStroke(ctx, '#f2e2ba', 2.5, '#4b3524'); }
}
/* BONES. o: x y s flip talk look brow tilt lean L R prop rim */
function drawBones(ctx, o) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * (o.flip || 1), s * (o.squash || 1)); ctx.rotate(o.lean || 0);
  const robe = () => { ctx.beginPath(); ctx.moveTo(-95, -665); ctx.quadraticCurveTo(-165, -640, -158, -500); ctx.quadraticCurveTo(-130, -300, -185, -14); for (let i = 0; i < 8; i++) { const x = -185 + i * 46.25; ctx.quadraticCurveTo(x + 23, (i % 2 ? 10 : -30) + Math.sin(t * 3 + i) * 7, x + 46.25, -14); } ctx.quadraticCurveTo(130, -300, 158, -500); ctx.quadraticCurveTo(165, -640, 95, -665); ctx.closePath(); };
  robe(); fillStroke(ctx, grad(ctx, -170, 0, 170, 0, '#47202f', '#171a26', '#10121b', '#20384a'), 6, OUT);
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const k of [-90, -30, 42, 100]) { ctx.beginPath(); ctx.moveTo(k * .6, -420); ctx.quadraticCurveTo(k * .8, -220, k * 1.2, -40); ctx.stroke(); }
  if (o.prop) o.prop(ctx);
  for (const [k, d] of [['L', -1], ['R', 1]]) {
    const H = o[k] || [d * 175, -300], e = elbow(d * 118, -595, H[0], H[1], 165, 155, H[2] || (d > 0 ? -1 : 1)), a = Math.atan2(e[3] - e[1], e[2] - e[0]);
    hand(ctx, e[2], e[3], 29, '#2f4250', a);
    limb(ctx, [d * 118, -595, e[0], e[1], e[2] - Math.cos(a) * 36, e[3] - Math.sin(a) * 36], 82, grad(ctx, d * 118, -600, e[2], e[3], d < 0 ? '#3c2230' : '#22384a', '#151824'), 6);
  }
  // head: horns, hood, skull
  ctx.translate(0, -650); ctx.rotate(o.tilt || 0);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 34, -285); ctx.quadraticCurveTo(d * 74, -330, d * 104, -395); ctx.quadraticCurveTo(d * 122, -300, d * 88, -240); ctx.closePath(); fillStroke(ctx, grad(ctx, d * 40, -280, d * 110, -390, '#1f2027', '#6b6f78'), 6, OUT); }
  ctx.beginPath(); ctx.moveTo(-138, 18); ctx.quadraticCurveTo(-176, -70, -132, -190); ctx.quadraticCurveTo(-90, -290, 0, -318); ctx.quadraticCurveTo(90, -290, 132, -190); ctx.quadraticCurveTo(176, -70, 138, 18); ctx.quadraticCurveTo(0, 74, -138, 18); ctx.closePath(); fillStroke(ctx, grad(ctx, -150, 0, 150, 0, '#5a2433', '#1d2230', '#161a26', '#27465a'), 6, OUT);
  line(ctx, 0, -312, 0, -222, 4, 'rgba(0,0,0,.55)');
  ctx.beginPath(); ctx.moveTo(0, -224); ctx.quadraticCurveTo(-112, -196, -116, -80); ctx.quadraticCurveTo(-112, 30, 0, 42); ctx.quadraticCurveTo(112, 30, 116, -80); ctx.quadraticCurveTo(112, -196, 0, -224); ctx.closePath(); fillStroke(ctx, '#07060b', 5, '#0b0910');
  ctx.save(); ctx.translate((o.look ? o.look[0] : 0) * 8, -92); drawSkull(ctx, o.talk || 0, o); ctx.restore();
  ctx.restore();
}
