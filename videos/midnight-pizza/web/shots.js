// ---------- shot list (seconds) ----------
const who = t => (LINES.find(l => t >= l.start - .05 && t <= l.end + .1) || {}).who;
const vAt = (A, t) => { const f = t * 30, i = Math.floor(f); return lerp(A[i] || 0, A[i + 1] || 0, f - i); };
const talkM = t => who(t) === 'max' ? vAt(VOICE, t) : 0, talkB = t => who(t) === 'bones' ? vAt(VOICE, t) : 0, scr = t => vAt(SCREAM, t);
const hh = (t, a = 4) => shake(t * .35, a, 1, 2);
const blinkAt = (t, k = 2.7) => { const p = (t + .9) % k; return p < .13 ? Math.sin(p / .13 * Math.PI) : 0; };
const KNOCKS = [4.5, 5.2, 5.9];
const kick = (t, list, d = .3) => list.reduce((m, k) => t >= k && t < k + d ? Math.max(m, 1 - (t - k) / d) : m, 0);
const flash = (ctx, a, col = '255,240,220') => { if (a > 0) tint(ctx, `rgba(${col},${a})`); };
const camOf = (t, x, y, z, a = 4, r = 0) => { const h = hh(t, a); return { x: x + h[0], y: y + h[1], z, r: r + Math.sin(t * .6) * .004 }; };
const miniSkull = (ctx, t, s = .36, y = -62, talk = 0) => { ctx.save(); ctx.translate(0, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 9) * .08); drawSkull(ctx, talk, { brow: -.2, look: [0, .1] }); ctx.beginPath(); ctx.moveTo(-88, -66); ctx.quadraticCurveTo(-80, -150, 0, -150); ctx.quadraticCurveTo(80, -150, 88, -66); ctx.closePath(); fillStroke(ctx, '#d0332c', 7, OUT); rrect(ctx, -104, -76, 208, 22, 10); fillStroke(ctx, '#8f1f20', 6, OUT); text(ctx, 'PIZZA', 0, -104, 40, '#fff'); ctx.restore(); };
function sparkle(ctx, x, y, r) { if (r < 1) return; ctx.beginPath(); ctx.moveTo(x, y - r); for (const [a, b] of [[r, 0], [0, r], [-r, 0], [0, -r]]) ctx.quadraticCurveTo(x, y, x + a, y + b); ctx.fillStyle = '#fff6d0'; ctx.fill(); }
const SHOTS = [];

// 1. the hook: MAX hears the door (0-2.6)
SHOTS.push({ start: 0, end: 2.6, tr: 'whip', draw(ctx, lt, t) {
  const k = kick(t, [0, .22], .3), cam = camOf(t, 470 + lt * 14, 1050, 1.5 + lt * .07 + k * .02, 4 + k * 16);
  hall(ctx, cam, t, { rattle: k * 5, noClock: true });
  const m = talkM(t);
  drawMax(ctx, { x: 400, y: 1560, s: 1.02, hop: -Math.sin(clamp(lt / .35) * Math.PI) * 46, look: [lt < 1.7 ? .9 : .2, 0], mouth: m, eye: 1.08 + m * .08, pupil: .85, blink: blinkAt(t, 1.9), brow: 1, hair: kf(lt, [[0, .7], [.7, .1]]), tilt: -.04 + Math.sin(t * 7) * .02, rim: 'rgba(255,90,50,.45)', L: [-70, -230 - m * 20], R: [112 + m * 16, -300 - m * 40, 1] });
  spot(ctx, 560, 900, 1300, .7);
  const a = clamp(lt / .01) * clamp((2.5 - lt) / .2); screen(ctx, () => { ctx.globalAlpha = a; text(ctx, 'NEVER OPEN THE DOOR', 540, 285, 72, '#ffd23a', OUT, 20); text(ctx, 'AT MIDNIGHT', 540, 378, 92, '#ff4b36', OUT, 22); });
} });
// 2. the clock strikes midnight (2.6-4)
SHOTS.push({ start: 2.6, end: 4, tr: 'cut', draw(ctx, lt, t) {
  const b = kick(t, [2.9, 3.5], .35), cam = camOf(t, 540, 900, 1.02 + lt * .08, 3 + b * 10);
  applyCam(ctx, cam); wallpaper(ctx); woodFloor(ctx); glowAt(ctx, 540, 860, 760, 'rgba(255,170,90,.35)');
  ctx.save(); ctx.translate(540, 1190); ctx.rotate(Math.sin(t * 4.5) * .16); line(ctx, 0, 0, 0, 330, 14, '#a9782f'); circle(ctx, 0, 350, 62); fillStroke(ctx, rgrad(ctx, -15, 335, 75, '#ffe7a0', '#c08a30', '#6a4414'), 7, OUT); ctx.restore();
  drawClock(ctx, 540, 850, 340, t, (1 - clamp(lt / .3)) * -.1); spot(ctx, 540, 860, 1150, .8);
} });
// 3. three knocks (4-6.7)
SHOTS.push({ start: 4, end: 6.7, tr: 'whip', draw(ctx, lt, t) {
  const k = kick(t, KNOCKS, .28), cam = camOf(t, 810, 960 - lt * 8, 1.5 + lt * .05 + k * .05, 4 + k * 26, k * .012);
  hall(ctx, cam, t, { rattle: k * 14 }); glowAt(ctx, 820, 1500, 500, 'rgba(255,60,30,.35)', .6 + k * .4);
  for (const kt of KNOCKS) for (let i = 0; i < 9; i++) { const d = t - kt; if (d < 0 || d > .7) continue; circle(ctx, 640 + i * 46 + Math.sin(i * 5) * 20, 455 + d * d * 900 + (i % 3) * 20, 4 + i % 4); ctx.fillStyle = `rgba(220,200,170,${.8 * (1 - d / .7)})`; ctx.fill(); }
  spot(ctx, 540, 900, 1200, .65);
  screen(ctx, () => KNOCKS.forEach((kt, i) => shout(ctx, 'KNOCK!', [350, 730, 540][i], [560, 760, 1010][i], 88 + i * 16, t - kt, [-.14, .12, -.05][i])));
} });
// 4. MAX peeks out of the window, seen from outside (6.7-9)
SHOTS.push({ start: 6.7, end: 9, tr: 'whip', draw(ctx, lt, t) {
  const cam = camOf(t, 540, 930, 1.02 + lt * .09), o = ease(clamp((lt - .35) / .6)), up = backOut(clamp((lt - .25) / .5));
  applyCam(ctx, cam); ctx.fillStyle = grad(ctx, 0, 0, 0, 1900, '#1d1424', '#3a1824', '#220f1a'); ctx.fillRect(-500, -500, 2200, 3200);
  for (let r = 0; r < 24; r++) { line(ctx, -200, r * 92, 1300, r * 92, 6, 'rgba(0,0,0,.45)'); line(ctx, -200, r * 92 + 8, 1300, r * 92 + 8, 3, 'rgba(255,120,100,.06)'); }
  const X = 170, Y = 420, Wd = 740, Hh = 900; rrect(ctx, X - 50, Y - 50, Wd + 100, Hh + 100, 10); fillStroke(ctx, '#3d2620', 10, OUT);
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, Wd, Hh); ctx.clip(); ctx.fillStyle = rgrad(ctx, 540, 850, 700, '#3f8c98', '#143d4a'); ctx.fillRect(X, Y, Wd, Hh);
  const sc = lt > 1.25 ? 1 : 0; drawMax(ctx, { x: 540, y: 2010 - up * 190 + (lt > 1.25 ? -Math.sin(clamp((lt - 1.25) / .25) * Math.PI) * 24 : 0), s: 1.62, look: [lt < .9 ? -.9 : lt < 1.25 ? .9 : 0, sc ? .3 : 0], eye: 1 + sc * .22, pupil: sc ? .6 : 1, mouth: sc * .6, brow: 1, hair: sc * .6, blink: lt < 1.2 ? blinkAt(lt, 1.6) : 0, shadow: false, rim: 'rgba(255,70,50,.5)', L: [-120, -250], R: [120, -250] });
  for (const d of [-1, 1]) { const w = lerp(385, 130, o), x = d < 0 ? X : X + Wd - w; ctx.fillStyle = grad(ctx, x, 0, x + w, 0, '#7f2030', '#b63a42', '#6c1828', '#a8323c', '#5b1222'); ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x + w, Y); ctx.quadraticCurveTo(x + w + (d < 0 ? 18 : 0), Y + 500, x + w, Y + Hh); ctx.lineTo(x, Y + Hh); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  ctx.fillStyle = 'rgba(200,230,255,.07)'; path(ctx, [[X + 60, Y], [X + 290, Y], [X - 20, Y + Hh], [X - 250, Y + Hh]]); ctx.fill(); ctx.restore();
  line(ctx, 540, Y, 540, Y + 210, 20, '#3d2620'); line(ctx, X, Y + 210, X + Wd, Y + 210, 20, '#3d2620'); rrect(ctx, X - 85, Y + Hh + 20, Wd + 170, 56, 8); fillStroke(ctx, '#553429', 9, OUT);
  spot(ctx, 540, 860, 1250, .7); flash(ctx, kick(t, [7.95], .25) * .5, '200,215,255');
} });
// 5. BONES on the porch (9-12.25)
const holdBox = (open, inside, y = -350, w = 330) => c => { pizzaBox(c, 0, y, w, open, inside); };
SHOTS.push({ start: 9, end: 12.25, tr: 'cut', draw(ctx, lt, t) {
  const b = talkB(t), cam = camOf(t, 540, 1010 - lt * 10, 1.04 + lt * .07); yard(ctx, cam, t); glowAt(ctx, 540, 900, 800, 'rgba(255,50,40,.25)');
  const wave = lt < 2 ? Math.sin(t * 13) * 40 : 0, kn = lt > 1.9 ? Math.abs(Math.sin((lt - 1.9) * 9)) : 0;
  drawBones(ctx, { x: 540, y: 1600, s: 1.06, t, talk: b, tilt: Math.sin(t * 3.2) * .06, lean: Math.sin(t * 1.7) * .015, brow: .25, L: [-130, -345, 1], R: lt < 1.9 ? [262 + wave, -800, 1] : [225 + kn * 30, -690 - kn * 20, 1], prop: c => pizzaBox(c, -30, -350, 300) });
  fog(ctx, t); spot(ctx, 540, 850, 1350, .55);
} });
// 6. "I've got pizza!" (12.25-15)
SHOTS.push({ start: 12.25, end: 15, tr: 'whip', draw(ctx, lt, t) {
  const b = talkB(t), cam = camOf(t, 540, 985 + lt * 12, 1.36 + lt * .05); yard(ctx, cam, t); glowAt(ctx, 540, 900, 800, 'rgba(255,50,40,.25)');
  const o = backOut(clamp((lt - .55) / .4)), push = ease(clamp((lt - .1) / .5));
  drawBones(ctx, { x: 540, y: 1610, s: 1.06, t, talk: b, tilt: Math.sin(t * 4) * .05 + .03, brow: -.1, look: [0, lt > 1.9 ? .8 : 0], L: [-168, -405 - push * 20, 1], R: [168, -405 - push * 20, -1], prop: c => pizzaBox(c, 0, -415 - push * 20, 350, clamp(o)) });
  // open pizza, held forward
  applyCam(ctx, cam); if (o > 0) { ctx.save(); ctx.translate(540, 1150); ctx.scale(1, clamp(o)); ctx.translate(-540, -1150); glowAt(ctx, 540, 1110, 330, 'rgba(255,190,80,.5)'); ctx.restore(); }
  steam(ctx, 540, 1090, t, .9, .4 * clamp(o)); sparkle(ctx, 345, 1060, 44 * kf(lt, [[.9, 0], [1.1, 1], [1.5, 0]]), 1); sparkle(ctx, 745, 1090, 34 * kf(lt, [[1.1, 0], [1.35, 1], [1.8, 0]]), 1);
  fog(ctx, t, .16, 1560); spot(ctx, 540, 800, 1350, .5);
} });
// 7. "Wait... YOU'RE DEAD!" (15-18.2)
SHOTS.push({ start: 15, end: 18.2, tr: 'whip', draw(ctx, lt, t) {
  const sh = lt > 1.65, m = talkM(t), z = kf(lt, [[0, 1.5], [1.6, 1.62], [1.85, 2.15, backOut], [3.2, 2.25]]), cam = camOf(t, 440, kf(lt, [[1.6, 1005], [1.85, 1075]]), z, sh ? 9 : 4, sh ? .03 : 0);
  hall(ctx, cam, t, {});
  drawMax(ctx, { x: 440, y: 1560, s: 1.02, look: [sh ? 0 : Math.sin(lt * 4) * .6, sh ? 0 : -.55], mouth: sh ? Math.max(m, .35) : m * .8, shape: sh ? 'scream' : 'talk', eye: sh ? 1.28 : 1, pupil: sh ? .5 : 1, brow: sh ? 1.1 : -.25, hair: sh ? 1 : 0, blink: sh ? 0 : blinkAt(t, 1.2), tilt: sh ? 0 : .1, rim: 'rgba(255,90,50,.45)', L: sh ? [-118, -395, -1] : [-88, -175], R: sh ? [118, -395, 1] : [30, -338, -1] });
  spot(ctx, 540, 860, 1250, .7); flash(ctx, kick(t, [16.68], .2) * .55, '255,70,50');
} });
// 8. cutaway: MAX inside, BONES outside (18.2-21.8)
SHOTS.push({ start: 18.2, end: 21.8, tr: 'whip', draw(ctx, lt, t) {
  const cam = camOf(t, 540, 1120, 1.12 + lt * .02), m = talkM(t);
  ctx.save(); applyCam(ctx, cam); ctx.beginPath(); ctx.rect(545, -900, 1800, 4200); ctx.clip(); yard(ctx, { ...cam, x: cam.x - 120 }, t); applyCam(ctx, cam); glowAt(ctx, 800, 900, 600, 'rgba(255,50,40,.25)');
  const sg = lt > 2, sh = sg ? Math.sin(clamp((lt - 2) / .9) * Math.PI) : 0;
  drawBones(ctx, { x: 800, y: 1590, s: .8, t, talk: 0, tilt: sg ? -.16 * clamp((lt - 2) * 4) : Math.sin(t * 2) * .03, look: [-.9, .25], brow: -.1, L: [-195, -400 - sh * 60, 1], R: [60 + sh * 100, -380 - sh * 90, -1], prop: c => pizzaBox(c, -75, -400 - sh * 20, 280) }); fog(ctx, t, .15); ctx.restore();
  ctx.save(); applyCam(ctx, cam); ctx.beginPath(); ctx.rect(-1500, -900, 2045, 4200); ctx.clip(); wallpaper(ctx); woodFloor(ctx); drawClock(ctx, 250, 590, 84, t);
  drawMax(ctx, { x: 285, y: 1590, s: .98, look: [1, -.1], mouth: m, eye: 1.05, brow: .2 + m, tilt: .05 + Math.sin(t * 8) * .03 * (m > .1), blink: blinkAt(t, 2.2), rim: 'rgba(255,90,50,.5)', L: [-105 - m * 20, -250 - m * 90, -1], R: [130 + m * 20, -270 - m * 90, 1] }); ctx.restore();
  applyCam(ctx, cam); ctx.fillStyle = grad(ctx, 518, 0, 572, 0, '#7a4327', '#3f2016'); ctx.fillRect(518, -900, 54, 900 + FLOOR + 90); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.strokeRect(518, -900, 54, 900 + FLOOR + 90); for (const d of [-1, 1]) { circle(ctx, 545 + d * 42, 1030, 19); fillStroke(ctx, '#d9a440', 6, OUT); }
  spot(ctx, 540, 900, 1400, .5);
} });
// 9. "Because even dead people get hungry!" (21.8-25) + the graveyard agrees (25-28.2)
SHOTS.push({ start: 21.8, end: 25, tr: 'cut', draw(ctx, lt, t) {
  const b = talkB(t), cam = camOf(t, 540, 800, 1.55 + lt * .08); yard(ctx, cam, t); glowAt(ctx, 540, 700, 800, 'rgba(255,50,40,.28)');
  drawBones(ctx, { x: 540, y: 1610, s: 1.1, t, talk: b, tilt: Math.sin(t * 5) * .055, brow: lt > 1.9 ? -.3 : .1, look: [Math.sin(t * 2) * .3, 0], L: [-60, -430 + Math.sin(t * 9) * 10, 1], R: [210 + b * 30, -560 - b * 50, 1] });
  spot(ctx, 540, 820, 1300, .55);
} });
SHOTS.push({ start: 25, end: 28.2, tr: 'whip', draw(ctx, lt, t) {
  const cam = camOf(t, 540, 1080, 1.06 + lt * .03, 4 + kick(t, [25.15], .7) * 9);
  const rise = i => backOut(clamp((lt - .5 - i * .22) / .4));
  yard(ctx, cam, t, { dead: c => { [[165, 1075, .85], [905, 1085, .8], [345, 1185, .6], [735, 1185, .6]].forEach(([x, y, s], i) => { const r = rise(i); if (r <= 0) return; const bob = Math.sin(t * 9 + i * 1.7) * 12; c.save(); c.translate(x, y + 170 - r * 210 + bob); c.scale(s, s); line(c, 110, 190, 118, -70, 18, '#d8bd8c'); for (const k of [-16, 0, 16]) line(c, 118 + k, -70, 118 + k, -140, 7, '#c8d0d8'); line(c, 100, -72, 136, -72, 9, '#c8d0d8'); line(c, 0, 90, 0, 560, 30, '#b99b6c'); drawSkull(c, Math.abs(Math.sin(t * 10 + i)) * .8, { brow: -.3, glow: .8 }); c.restore(); }); } });
  const look = lt > 1.5 ? [lt > 2.2 ? .9 : -.9, .1] : [0, .9];
  drawBones(ctx, { x: 540, y: 1660, s: .8, t, look, brow: -.3, tilt: lt > 1.5 ? (lt > 2.2 ? .1 : -.1) : .05, L: [-62, -400 + Math.sin(t * 30) * 6 * (lt < 1), 1], R: [62, -400 - Math.sin(t * 30) * 6 * (lt < 1), -1] });
  fog(ctx, t, .2, 1560); spot(ctx, 540, 950, 1400, .45); screen(ctx, () => shout(ctx, 'GRUMBLE!', 540, 560, 84, lt - .15, -.06));
} });
// 10. "Okay... give me that pizza!" (28.2-30.6)
SHOTS.push({ start: 28.2, end: 30.6, tr: 'cut', draw(ctx, lt, t) {
  const m = talkM(t), cam = camOf(t, 440, 1010, 1.72 + lt * .1); hall(ctx, cam, t, {});
  drawMax(ctx, { x: 440, y: 1560, s: 1.02, look: [.7, 0], mouth: m, shape: 'smile', brow: lt < .8 ? .6 : -.1, eye: 1.02, pupil: 1.35, drool: clamp((lt - 1) * .9), tilt: Math.sin(t * 6) * .04, rim: 'rgba(255,90,50,.45)', L: [-40, -235, 1], R: lt > .7 ? [140, -330 + Math.sin(t * 22) * 7, 1] : [98, -165] });
  spot(ctx, 540, 860, 1250, .6);
} });
// 11. the door opens, the box changes hands (30.6-35)
SHOTS.push({ start: 30.6, end: 35, tr: 'whip', draw(ctx, lt, t) {
  const open = kf(lt, [[.15, 0], [1.5, 1]]), give = ease(clamp((lt - 1.8) / .7)), take = ease(clamp((lt - 2.9) / .6)), cam = camOf(t, 540 + 20 * open, 1090, 1.08 + lt * .03);
  const bx = lerp(lerp(790, 560, give), 300, take), by = lerp(1215, 1378, take), bon = [810, 1520, .86];
  hall(ctx, cam, t, { open, behind: c => { if (give > 0) return; glowAt(c, 820, 800, 500, 'rgba(255,90,50,.5)'); circle(c, 930, 600, 60); c.fillStyle = '#ffe9bd'; c.fill(); drawBones(c, { x: bon[0], y: bon[1], s: bon[2], t, L: [-120, -360, 1], R: [120, -360, -1], look: [-.7, .1], brow: .2 }); } });
  // BONES again, unclipped, once the door is open and he leans in
  const toB = (x, y) => [(x - bon[0]) / bon[2], (y - bon[1]) / bon[2]];
  if (give > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-1500, -900, 1500 + DX + DW - 70, 4200); ctx.clip(); const rel = 1 - take; drawBones(ctx, { x: bon[0], y: bon[1], s: bon[2], t, look: [-.8, .3], brow: take > .9 ? .5 : .1, tilt: -.05 * give, L: [...toB(lerp(bx + 10, 700, take), by + 10), 1], R: [...toB(lerp(bx + 120, 850, take), by + 20), -1] }); ctx.restore(); }
  const T = (x, y) => [(x - 300) / .98, (y - 1610) / .98], grab = ease(clamp((lt - 2.5) / .45));
  drawMax(ctx, { x: 300, y: 1610, s: .98, hop: take > .95 ? -Math.abs(Math.sin((lt - 3.5) * 9)) * 26 : 0, look: [take > .9 ? .3 : 1, take > .9 ? .8 : -.1], mouth: take > .9 ? .5 : .15 + open * .2, shape: take > .5 ? 'smile' : 'talk', brow: .8 - take * .6, eye: 1.08, pupil: take > .9 ? 1.3 : 1, blink: blinkAt(t, 2.1), rim: `rgba(255,70,40,${.3 + open * .35})`,
    prop: c => { if (give > 0) { const p = T(bx, by); pizzaBox(c, p[0], p[1], 265); } },
    L: [...[lerp(-98, T(bx, by)[0] - 125, take), lerp(-165, T(bx, by)[1] + 10, take)], -1], R: [lerp(98, lerp(T(bx, by)[0] - 110, T(bx, by)[0] + 125, take), grab), lerp(-165, T(bx, by)[1] + 10, grab), 1] });
  if (give <= 0 && open > .4) { /* box still in BONES' hands inside the doorway */ ctx.save(); ctx.beginPath(); ctx.rect(DX, DY, DW - DW * open * .18 - 10, 2000); ctx.clip(); pizzaBox(ctx, 790, 1215, 250); ctx.restore(); }
  spot(ctx, 540, 950, 1400, .5);
} });
// 12. "Finally! Pepperoni!" (35-38)
SHOTS.push({ start: 35, end: 38, tr: 'cut', draw(ctx, lt, t) {
  const m = talkM(t), cam = camOf(t, 505, 1150, 1.42 + lt * .07); hall(ctx, cam, t, { open: 1, behind: c => { drawBones(c, { x: 830, y: 1520, s: .86, t, look: [-.8, .2], brow: lt > 1.6 ? .9 : .4, tilt: -.06, talk: 0 }); } });
  const sn = lt > .9 && lt < 1.7, by = -232 - (sn ? 40 : 0) * Math.sin((lt - .9) / .8 * Math.PI);
  drawMax(ctx, { x: 400, y: 1580, s: 1.02, hop: lt < .8 ? -Math.abs(Math.sin(lt * 8)) * 26 : 0, look: [0, sn ? .9 : .5], mouth: Math.max(m, .2), shape: 'smile', eye: 1.05, pupil: 1.45, brow: .5, blink: sn ? .85 : 0, tilt: Math.sin(t * 5) * .05, rim: 'rgba(255,80,40,.55)', prop: c => pizzaBox(c, 0, by, 285), L: [-138, by + 12, -1], R: [138, by + 12, 1] });
  applyCam(ctx, cam); steam(ctx, 400, 1290, t, .6, .3); spot(ctx, 540, 880, 1280, .55);
} });
// 13. the lid lifts: a tiny skull (38-39.55)
const BOXCU = (ctx, t, open, pop, talk, z = 1) => { const cam = camOf(t, 540, 960, z, 5); applyCam(ctx, cam); woodFloorTop(ctx); glowAt(ctx, 540, 900, 900, 'rgba(255,90,40,.35)', open); pizzaBox(ctx, 540, 1010, 900, open, c => { if (pop > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-200, -400, 400, 378); ctx.clip(); miniSkull(c, t, .62, lerp(60, -78, pop), talk); ctx.restore(); } }); };
function woodFloorTop(ctx) { ctx.fillStyle = grad(ctx, 0, 0, 0, 1920, '#10303c', '#1a3038', '#3a221d'); ctx.fillRect(-500, -500, 2200, 3000); for (let i = 0; i < 9; i++) line(ctx, -500, 1180 + i * 105, 1700, 1180 + i * 105, 7, 'rgba(0,0,0,.35)'); }
SHOTS.push({ start: 38, end: 39.55, tr: 'cut', draw(ctx, lt, t) {
  const o = kf(lt, [[.1, 0], [1.05, 1]]), p = backOut(clamp((lt - 1.05) / .22)); BOXCU(ctx, t, o, lt > 1.05 ? p : 0, 0, 1 + lt * .06 + (lt > 1.05 ? .1 : 0));
  steam(ctx, 540, 880, t, 2, .45 * o); spot(ctx, 540, 900, 1250, .65); flash(ctx, kick(t, [39.05], .18) * .7, '255,80,50');
} });
// 14. MAX screams (39.55-41.3), skull looks up (41.3-42.2)
SHOTS.push({ start: 39.55, end: 41.3, tr: 'cut', draw(ctx, lt, t) {
  const v = scr(t), cam = camOf(t * 3, 440, 985, 2.0 + lt * .2, 16 * v + 4, Math.sin(t * 40) * .008 * v); hall(ctx, cam, t, { open: 1, noClock: true });
  drawMax(ctx, { x: 440, y: 1560, s: 1.02, look: [0, .4], mouth: .5 + v * .6, shape: 'scream', eye: 1.35, pupil: .42, brow: 1.2, hair: 1 + Math.sin(t * 50) * .1, rim: 'rgba(255,70,40,.6)', L: [-112, -392, -1], R: [112, -392, 1] });
  spot(ctx, 540, 860, 1250, .55); tint(ctx, 'rgba(255,30,20,.14)');
  screen(ctx, () => { ctx.save(); ctx.translate(540 + Math.sin(t * 60) * 7, 330); ctx.rotate(-.04); text(ctx, 'AAAAHHH!', 0, 0, 150, '#ffd23a', OUT, 34); ctx.restore(); });
} });
SHOTS.push({ start: 41.3, end: 42.2, tr: 'whip', draw(ctx, lt, t) { BOXCU(ctx, t, 1, 1, lt > .25 ? Math.abs(Math.sin(t * 17)) * .8 : 0, 1.16); steam(ctx, 540, 880, t, 2, .3); spot(ctx, 540, 880, 1200, .6); } });
// 15. "Surprise! That's your delivery driver!" (42.2-45.7)
SHOTS.push({ start: 42.2, end: 45.7, tr: 'cut', draw(ctx, lt, t) {
  const b = talkB(t), pop = backOut(clamp(lt / .3)), cam = camOf(t, 540, 860, 1.4 + lt * .05); yard(ctx, cam, t); glowAt(ctx, 540, 760, 850, 'rgba(255,60,40,.35)');
  const sy = lerp(0, 1, backOut(clamp((lt - 1.1) / .35)));
  drawBones(ctx, { x: 500, y: 1610 + (1 - pop) * 300, s: 1.06, t, talk: b, brow: .7, tilt: Math.sin(t * 6) * .06, look: lt > 1.3 ? [.7, .1] : [0, 0], L: lt < 1.2 ? [-250, -760, -1] : [-180, -420, 1], R: lt < 1.2 ? [250, -760, 1] : [215, -560 + Math.sin(t * 8) * 8, 1] });
  if (sy > 0) { applyCam(ctx, cam); ctx.save(); ctx.translate(500 + 232, 1610 - 640 + Math.sin(t * 8) * 8); ctx.scale(sy, sy); miniSkull(ctx, t, .62, 0, Math.abs(Math.sin(t * 12)) * .6); ctx.restore(); }
  // confetti
  applyCam(ctx, cam); const R = rng(9); for (let i = 0; i < 60; i++) { const vx = (R() - .5) * 1100, vy = -900 - R() * 800, c = ['#ffd23a', '#ff5a3c', '#6fd0e0', '#fff'][i % 4], rr = R() * 9; const x = 540 + vx * lt * .8, y = 1200 + vy * lt + 720 * lt * lt; ctx.save(); ctx.translate(x, y); ctx.rotate(rr + t * 7); ctx.fillStyle = c; ctx.fillRect(-9, -5, 18, 10 * Math.abs(Math.sin(t * 9 + i))); ctx.restore(); }
  spot(ctx, 540, 820, 1350, .4);
} });
// 16. MAX bolts (45.7-48)
SHOTS.push({ start: 45.7, end: 48, tr: 'whip', draw(ctx, lt, t) {
  const v = scr(t), run = lt > .85, x = run ? 400 - Math.pow(lt - .85, 2) * 1500 : 400, cam = camOf(t * 2, 540, 1100, 1.1, 6 + v * 12);
  hall(ctx, cam, t, { open: 1, behind: c => drawBones(c, { x: 810, y: 1520, s: .86, t, talk: Math.abs(Math.sin(t * 14)) * .7, look: [-.8, .1], brow: .3, tilt: Math.sin(t * 14) * .06, L: [-120, -380, 1], R: [120, -380, -1] }) });
  const by = 1300 - 900 * lt + 1250 * lt * lt; if (by < 1640) { ctx.save(); ctx.translate(560 + lt * 90, by); ctx.rotate(lt * 2.4); pizzaBox(ctx, 0, 0, 250, .9); ctx.restore(); ctx.save(); ctx.translate(610 - lt * 60, by - 190 + lt * 60); ctx.rotate(-lt * 5); miniSkull(ctx, t, .42, 0, .6); ctx.restore(); }
  drawMax(ctx, { x, y: 1610, s: .98, flip: run ? -1 : 1, hop: run ? 0 : -Math.abs(Math.sin(lt * 13)) * 70, walk: run ? t * 30 : t * 34, lean: run ? .2 : 0, look: run ? [-.6, 0] : [.6, 0], mouth: .5 + v * .6, shape: 'scream', eye: 1.3, pupil: .45, brow: 1.2, hair: 1, rim: 'rgba(255,70,40,.5)', L: [-120, -430 + Math.sin(t * 38) * 40, -1], R: [120, -430 - Math.sin(t * 38) * 40, 1] });
  if (run) for (let i = 0; i < 4; i++) puff(ctx, 400 - i * 60, 1590, 60 + (lt - .85) * 70, t, '#c9b49a', 3 + i, clamp(1 - (lt - .85 - i * .08) / .8) * .9);
  spot(ctx, 540, 950, 1400, .45);
} });
// 17. end screen (48-50.6)
SHOTS.push({ start: 48, end: 50.6, tr: 'cut', draw(ctx, lt, t) {
  const cam = camOf(t, 540, 960, 1 + lt * .02); yard(ctx, cam, t); glowAt(ctx, 540, 1000, 800, 'rgba(255,50,40,.3)');
  drawBones(ctx, { x: 540, y: 1850, s: 1.0, t, brow: .3, tilt: Math.sin(t * 4) * .07, talk: lt > .9 && lt < 1.9 ? Math.abs(Math.sin(t * 13)) * .7 : 0, L: [-172, -440, 1], R: [172, -440, -1], prop: c => { pizzaBox(c, 0, -445, 330, 0); miniSkull(c, t, .42, -560 + 20, Math.abs(Math.sin(t * 9)) * .5); } });
  fog(ctx, t, .2, 1700); spot(ctx, 540, 950, 1500, .45);
  const k = backOut(clamp(lt / .3)); screen(ctx, () => { ctx.translate(540, 400); ctx.scale(k, k); text(ctx, 'Would YOU order', 0, -62, 96, '#fff', OUT, 26); text(ctx, 'pizza from Bones?', 0, 58, 96, '#ffd23a', OUT, 26); });
} });
