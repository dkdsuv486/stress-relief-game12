// ===== 자세와 그림 =====
const INK = '#16110f', PAPER = '#fff6df';
// 각도(라디안): 0은 아래, +는 앞쪽. [상체, 머리, 앞팔 위/아래, 뒷팔 위/아래, 앞다리 위/아래, 뒷다리 위/아래]
const POSE = {
  idle:   [.14, .05, .7, 2.35, .35, 2.2, .5, -.1, -.25, -.7],
  guardW: [.05, 0, .2, 2.3, .5, 2.4, .5, 0, -.3, -.7],
  jab:    [.3, .1, 1.55, 1.6, .2, 2.3, .75, .05, -.45, -.75],
  cross:  [.5, .2, .3, 2.4, 1.6, 1.58, .85, .05, -.65, -.85],
  hookW:  [.1, 0, -.7, .9, .4, 2.4, .5, -.2, -.3, -.8],
  hook:   [.42, .25, 1.75, 1.35, .3, 2.5, .9, 0, -.6, -.8],
  crouch: [.55, .2, -.5, .8, .5, 2.2, 1.15, -.6, .2, -1.2],
  upper:  [-.28, -.3, 2.75, 3.05, -.3, 1.2, .3, .1, -.35, -.5],
  kickW:  [-.05, .1, .9, 2.3, -.4, 1.4, 1.5, -.3, -.1, -.35],
  kick:   [-.62, .4, .5, 2, -.9, .2, 1.68, 1.6, -.05, -.1],
  knee:   [.3, .1, .4, 2.6, -.8, .3, 1.75, .1, -.8, -1.3],
  swingW: [-.2, .1, -1.6, -2.3, -1.3, -2, .4, 0, -.4, -.7],
  swing:  [.45, .2, 1.8, 1.5, 1.5, 1.4, .9, .05, -.6, -.8],
  dash:   [.75, -.2, -.6, .4, -.9, .1, 1.2, .1, -.7, -1.4],
  hurt:   [-.42, -.5, .5, 1.1, -.3, .5, .35, .1, -.2, -.5],
  air:    [-.35, -.4, 1.9, 2.3, 1.5, 1.8, .9, .3, .5, -.3],
  windE:  [-.25, .2, -.9, .3, .5, 2.2, .3, -.1, -.45, -.8],
  slamW:  [-.4, -.3, 2.9, 3.3, 2.8, 3.2, .4, -.1, -.4, -.7],
  slam:   [.95, .2, 1, .7, .9, .6, 1.1, -.4, -.2, -1],
  roar:   [-.3, -.35, 2.2, 2.9, -2.1, -2.8, .6, .1, -.6, -.7],
  win:    [-.05, -.1, 2.9, 3.05, .2, .4, .2, 0, -.2, -.2],
};
const LEN = { torso: 46, neck: 21, ua: 25, fa: 25, th: 31, sh: 33 };
const LINKS = [['hd', 'nk', 21], ['nk', 'hp', 46], ['nk', 'eF', 25], ['eF', 'hF', 25], ['nk', 'eB', 25], ['eB', 'hB', 25], ['hp', 'kF', 31], ['kF', 'fF', 33], ['hp', 'kB', 31], ['kB', 'fB', 33]];

function skeleton(e) {               // 발밑 기준 관절 위치 (y는 위가 음수)
  const q = e.pose, s = e.sc, f = e.face, L = LEN, P = {};
  const v = (o, a, l) => ({ x: o.x + Math.sin(a) * l * s, y: o.y + Math.cos(a) * l * s });
  P.hp = { x: 0, y: 0 };
  P.nk = { x: Math.sin(q[0]) * L.torso * s, y: -Math.cos(q[0]) * L.torso * s };
  const h = q[0] * .5 + q[1]; P.hd = { x: P.nk.x + Math.sin(h) * L.neck * s, y: P.nk.y - Math.cos(h) * L.neck * s };
  P.eF = v(P.nk, q[2], L.ua); P.hF = v(P.eF, q[3], L.fa); P.eB = v(P.nk, q[4], L.ua); P.hB = v(P.eB, q[5], L.fa);
  P.kF = v(P.hp, q[6], L.th); P.fF = v(P.kF, q[7], L.sh); P.kB = v(P.hp, q[8], L.th); P.fB = v(P.kB, q[9], L.sh);
  const low = Math.max(P.fF.y, P.fB.y) + 5 * s, c = Math.cos(e.rot || 0), sn = Math.sin(e.rot || 0);
  for (const k in P) {
    const p = P[k]; let x = p.x * f, y = p.y;
    if (e.rot) { const X = x * c - y * sn; y = x * sn + y * c; x = X; }
    p.x = e.x + x; p.y = y - (e.rot ? 48 * s : low) - e.y;
  }
  return P;
}

function limb(g, a, b, c, w, col) {
  g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); if (c) g.lineTo(c.x, c.y); g.stroke();
}
function dot(g, p, r, col) { g.fillStyle = col; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); }

function drawBody(g, P, e, o = {}) {
  if (e.look.beast) return drawBeast(P, e, o);
  if (e.look.kind === 'mecha' && e.look.lv3) return drawDragon(P, e, o);
  if (e.look.kind === 'mecha') return drawMecha(g, P, e, o);
  if (e.look.kind === 'monk' && e.look.lv3) monkBack(P, e, o);
  if (e.look.calm) o = { ...o, yell: 0 };
  const s = e.sc, f = e.face, k = e.look, fl = o.flash, C = c => fl ? '#fff' : c, out = 6, fat = k.fat || 1;
  const shade = (a, b, w) => { if (fl) return; const d = w * .3; g.save(); g.globalAlpha *= .2; limb(g, { x: a.x - d * f, y: a.y + d * .4 }, { x: b.x - d * f, y: b.y + d * .4 }, null, w * .4, INK); g.restore(); };
  g.lineCap = g.lineJoin = 'round';
  const arm = (el, ha, dark) => {
    limb(g, P.nk, P[el], P[ha], 12 * s + out, INK); dot(g, P[ha], 9.5 * s + 3, INK);
    limb(g, P.nk, P[el], null, 13 * s, C(k.kind === 'king' ? k.skin : dark ? k.dark : k.body)); limb(g, P[el], P[ha], null, 10 * s, C(k.skin)); shade(P.nk, P[el], 13 * s); shade(P[el], P[ha], 10 * s);
    if (k.wrap && !fl) limb(g, { x: P[el].x * .45 + P[ha].x * .55, y: P[el].y * .45 + P[ha].y * .55 }, P[ha], null, 11 * s, k.wrap);
    dot(g, P[ha], 9.5 * s, C(o.fist && !dark ? '#ff5a1f' : k.glove || k.skin));
  };
  const leg = (kn, ft) => {
    const toe = { x: P[ft].x + 10 * s * f, y: P[ft].y };
    limb(g, P.hp, P[kn], P[ft], 14 * s + out, INK); limb(g, P[ft], toe, null, 9 * s + out, INK);
    limb(g, P.hp, P[kn], P[ft], 14 * s, C(k.legs)); if (k.sock && !fl) { limb(g, P[kn], P[ft], null, 12 * s, k.skin); limb(g, { x: (P[kn].x + P[ft].x) / 2, y: (P[kn].y + P[ft].y) / 2 }, P[ft], null, 14 * s, k.sock); } limb(g, P[ft], toe, null, 9 * s, C(k.shoe || INK)); shade(P.hp, P[kn], 14 * s); shade(P[kn], P[ft], 14 * s); if (k.shoe && !fl) limb(g, { x: P[ft].x - 2 * s, y: P[ft].y + 4 * s }, { x: toe.x, y: toe.y + 4 * s }, null, 3 * s, '#fff');
  };
  if (k.coat && !fl) { // 펄럭이는 긴 코트
    const t = (o.time || 0) * 7, w = Math.sin(t) * 6 * s, bk = -f * s, N = P.nk, U = P.hp; g.fillStyle = k.coat; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(N.x + bk * 12, N.y); g.lineTo(U.x + bk * 20, U.y); g.lineTo(U.x + bk * 48 + w, U.y + 36 * s); g.lineTo(U.x + bk * 33 + w, U.y + 34 * s); g.lineTo(U.x + bk * 28 + w * .6, U.y + 48 * s); g.lineTo(U.x + bk * 12, U.y + 34 * s); g.lineTo(U.x - bk * 8, U.y + 6 * s); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b3122a'; g.beginPath(); g.moveTo(U.x + bk * 15, U.y + 4 * s); g.lineTo(U.x + bk * 28 + w * .6, U.y + 42 * s); g.lineTo(U.x + bk * 12, U.y + 30 * s); g.closePath(); g.fill();
  }
  arm('eB', 'hB', 1); leg('kB', 'fB');
  if (o.behind) o.behind();
  leg('kF', 'fF');
  const chest = { x: P.nk.x * .85 + P.hp.x * .15, y: P.nk.y * .85 + P.hp.y * .15 };
  limb(g, chest, P.hp, null, 25 * s * fat + out, INK); limb(g, chest, P.hp, null, 25 * s * fat, C(k.bare ? k.skin : k.body));
  if (!fl) { // 등쪽 그림자, 벨트, 넥타이
    const bx = -7 * s * f * fat; limb(g, { x: chest.x + bx, y: chest.y }, { x: P.hp.x + bx, y: P.hp.y }, null, 9 * s, k.dark); if (k.kind) chestArt(g, P, e, k, s, f);
    if (k.tie) {
      const sw = Math.sin((o.time || 0) * 9 + e.x * .02) * 4 - (e.vx || 0) * .03;
      const t0 = { x: chest.x + 9 * s * f, y: chest.y - 2 }, t1 = { x: chest.x * .4 + P.hp.x * .6 + 11 * s * f + sw, y: chest.y * .4 + P.hp.y * .6 };
      limb(g, t0, t1, null, 6 * s, k.tie);
    }
  }
  // 머리
  const H = P.hd, r = 17 * s, dx = H.x - P.nk.x, dy = H.y - P.nk.y, an = Math.atan2(dx, -dy);
  g.save(); g.translate(H.x, H.y); g.rotate(an); g.scale(f, 1);
  if (k.band) { // 휘날리는 머리띠
    const t = (o.time || 0) * 10; g.lineWidth = 6; g.strokeStyle = INK;
    for (const [w, c] of [[10, INK], [5, k.band]]) { g.lineWidth = w; g.strokeStyle = c; for (const j of [0, 1]) { g.beginPath(); g.moveTo(-14, -5); g.quadraticCurveTo(-28, -12 + j * 8 + Math.sin(t + j) * 5, -42, -4 + j * 11 + Math.cos(t + j) * 7); g.stroke(); } }
  }
  dot(g, { x: 0, y: 0 }, r + 3, INK); dot(g, { x: 0, y: 0 }, r, C(k.face || k.skin));
  if (!fl) {
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
    g.fillStyle = k.kind === 'monk' ? 'rgba(0,0,0,0)' : k.hair; g.beginPath();
    if (k.horn) { g.rect(-r, -r, r * 2, r * .5); } else { g.moveTo(-r - 2, r * .5); g.lineTo(-r * .4, r * .1); g.lineTo(-r * .3, -r * .35); g.lineTo(r * .3, -r * .55); g.lineTo(r * .6, -r * .3); g.lineTo(r + 3, -r * .5); g.lineTo(r, -r * 1.3); g.lineTo(-r - 2, -r * 1.3); } g.fill();
    if (k.band) { g.fillStyle = k.band; g.fillRect(-r, -r * .52, r * 2, r * .32); }
    g.restore();
    if (k.robot) { // 메카 바이저
      g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = INK; g.fillRect(-4 * s, -7 * s, 22 * s, 9 * s); g.fillStyle = '#ff2a1f'; g.fillRect(((o.time || 0) * 26 % 14 - 2) * s, -5 * s, 7 * s, 5 * s);
      g.fillStyle = INK; for (let i = 0; i < 4; i++) g.fillRect((1 + i * 4) * s, 6 * s, 2 * s, 6 * s);
      g.beginPath(); g.moveTo(-3 * s, -16 * s); g.lineTo(-6 * s, -31 * s); g.stroke(); dot(g, { x: -6 * s, y: -32 * s }, 5 * s, INK); dot(g, { x: -6 * s, y: -32 * s }, 3 * s, '#ff2a1f');
    }
    const E = (x, w) => { // 성난 눈
      if (o.ko) { g.strokeStyle = INK; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x - 3 * s, -4 * s); g.lineTo(x + 3 * s, 2 * s); g.moveTo(x + 3 * s, -4 * s); g.lineTo(x - 3 * s, 2 * s); g.stroke(); return; }
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - w, -5 * s * (x > 5 * s ? 1 : .2)); g.lineTo(x + w, -5 * s * (x > 5 * s ? 1.1 : .2)); g.lineTo(x + w, 2.5 * s); g.lineTo(x - w, 2.5 * s); g.fill();
      g.fillStyle = INK; g.fillRect(x, -2 * s, 2.8 * s, 4 * s);
    };
    if (!k.robot && !k.calm) { E(2 * s, 3.6 * s); E(11 * s, 3.2 * s); }
    if (!o.ko && !k.robot && !k.calm) { g.strokeStyle = INK; g.lineWidth = 3.4 * s; g.beginPath(); g.moveTo(-3 * s, -7 * s); g.lineTo(6 * s, -2.5 * s); g.lineTo(15 * s, -7 * s); g.stroke(); }
    if (!k.robot) { g.fillStyle = INK; g.beginPath(); g.ellipse(7 * s, 9 * s, (o.yell || o.ko ? 5 : 6) * s, (o.yell || o.ko ? 4.5 : 1.8) * s, 0, 0, 7); g.fill(); }
    if (o.yell && !k.robot) { g.fillStyle = '#fff'; g.fillRect(3.5 * s, 5.5 * s, 7 * s, 2.2 * s); }
  }
  if (k.kind && !fl) headArt(g, k, s, o.time || 0, o);
  if (k.horn) for (const x of [-9, 8]) { g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo((x - 5) * s, -14 * s); g.lineTo((x + (x > 0 ? 9 : -7)) * s, -32 * s); g.lineTo((x + 5) * s, -14 * s); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
  if (o.held) { const a = Math.atan2(P.hF.y - P.eF.y, P.hF.x - P.eF.x); g.save(); g.translate(P.hF.x, P.hF.y); g.rotate(a); drawWeapon(g, o.held); g.restore(); }
  arm('eF', 'hF');
  if (k.kind === 'king' && !fl) tufts(P, e, s, f);
}

function drawWeapon(g, k) {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  const L = (x1, x2, w, c) => { g.strokeStyle = INK; g.lineWidth = w + 6; g.beginPath(); g.moveTo(x1, 0); g.lineTo(x2, 0); g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  if (k === 'bat') { L(-6, 30, 6, '#8a4a1c'); L(28, 66, 12, '#d98b3f'); }
  if (k === 'pan') { L(-4, 32, 6, '#7c2a12'); g.beginPath(); g.ellipse(52, 0, 22, 20, 0, 0, 7); g.fillStyle = '#4b4a52'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(52, 0, 14, 12, 0, 0, 7); g.fillStyle = '#77757f'; g.fill(); }
  if (k === 'keyboard') { g.fillStyle = PAPER; g.lineWidth = 4; g.beginPath(); g.rect(2, -13, 70, 26); g.fill(); g.stroke(); g.fillStyle = '#8d8278'; for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) g.fillRect(7 + i * 9, -8 + j * 9, 6, 6); }
}

function drawProp(g, p) {
  const B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); };
  g.save(); g.translate(p.x + (p.shake > 0 ? Math.sin(p.shake * 90) * 5 : 0), 0);
  g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round';
  if (p.k === 'vending') {
    B(-36, -132, 72, 130, '#e5261f'); g.fillStyle = '#9c130e'; g.fillRect(-33, -129, 9, 124); B(-20, -120, 34, 66, '#bfeaf0');
    ['#ffc917', '#45c4c0', '#f2604c', '#5b4bb5', '#ffc917', '#45c4c0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-15 + i % 3 * 10, -112 + (i / 3 | 0) * 30, 6, 16); });
    B(-20, -36, 34, 18, INK); g.fillStyle = PAPER; g.fillRect(21, -96, 8, 22);
  }
  if (p.k === 'printer') {
    B(-44, -46, 88, 8, '#b06b35'); g.fillStyle = '#7d451c'; g.fillRect(-38, -38, 9, 36); g.fillRect(29, -38, 9, 36);
    B(-20, -104, 42, 14, '#fff'); B(-32, -90, 64, 42, PAPER); g.fillStyle = '#cfc3a9'; g.fillRect(-29, -87, 9, 37); B(-18, -68, 36, 9, INK); g.fillStyle = '#e5261f'; g.fillRect(16, -83, 9, 7);
  }
  if (p.k === 'desk') { // 책상과 의자
    g.fillStyle = INK; g.fillRect(-46, -84, 7, 82); g.fillRect(-20, -40, 7, 38); B(-50, -88, 13, 36, '#d98b3f'); B(-46, -44, 34, 8, '#d98b3f');
    g.fillStyle = INK; g.fillRect(-6, -58, 7, 56); g.fillRect(42, -58, 7, 56); B(-6, -58, 54, 16, '#8397a6'); B(-14, -68, 70, 11, '#e9a95a'); B(2, -80, 30, 11, '#2456a6'); B(6, -89, 26, 9, '#e5261f');
  }
  if (p.k === 'barrel') {
    B(-24, -70, 48, 68, '#ff5a1f'); g.fillStyle = '#b93409'; g.fillRect(-21, -67, 10, 62); g.fillStyle = INK; g.fillRect(-24, -52, 48, 5); g.fillRect(-24, -24, 48, 5);
    g.fillStyle = '#ffc917'; g.beginPath(); g.moveTo(2, -47); g.lineTo(14, -27); g.lineTo(-10, -27); g.fill();
    if (p.hp < p.max) { g.fillStyle = Math.sin(p.x + performance.now() / 40) > 0 ? '#fff' : '#ffc917'; g.beginPath(); g.arc(0, -76, 9, 0, 7); g.fill(); }
  }
  g.restore();
}

function drawItem(g, it, t) {
  if (it.k === 'med') { g.save(); g.translate(it.x, -8 - it.y - Math.abs(Math.sin(t * 4)) * 7); drawMed(); g.restore(); return; }
  g.save(); g.translate(it.x, -14 - it.y - Math.abs(Math.sin(t * 4)) * 7);
  if (it.k === 'coffee') { g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = PAPER; g.beginPath(); g.moveTo(-13, -26); g.lineTo(13, -26); g.lineTo(9, 8); g.lineTo(-9, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8a4a1c'; g.fillRect(-11, -16, 22, 12); g.fillStyle = INK; g.fillRect(-15, -31, 30, 7); }
  else { g.translate(-20, 8); g.rotate(-.5); drawWeapon(g, it.k); }
  g.restore();
}

function burst(g, x, y, r, n, seed, fill) { // 만화 효과 별
  g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + seed, R = i % 2 ? r * .62 : r * (1 + .25 * Math.sin(seed * 9 + i * 5)); g.lineTo(x + Math.cos(a) * R * 1.25, y + Math.sin(a) * R); }
  g.closePath(); g.fillStyle = fill; g.fill();
}

// 배경은 한 번만 그려 두고 재사용
function buildBackdrop(T, W, FY, VH, sc, seed, sign) {
  let n = seed * 97 + 13; const R = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const mk = h => { const c = document.createElement('canvas'); c.width = W * sc; c.height = h * sc; const g = c.getContext('2d'); g.scale(sc, sc); return [c, g]; };
  const [far, g] = mk(FY);
  g.fillStyle = T.sky; g.fillRect(0, 0, W, FY);
  g.fillStyle = PAPER; g.beginPath(); g.arc(W * .32, FY * .34, 74, 0, 7); g.fill();
  g.fillStyle = T.far; for (let y = 0, j = 0; y < FY; y += 13, j++) { const r = Math.max(0, (y / FY - .15) * 6); for (let x = j % 2 * 6.5; x < W; x += 13) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  for (let x = -20; x < W;) { const w = 70 + R() * 90, h = FY * (.4 + R() * .42); g.fillStyle = T.far; g.fillRect(x, FY - h, w, h); g.fillRect(x + w * .3, FY - h - 16, w * .25, 16); g.fillStyle = T.sky; for (let yy = FY - h + 14; yy < FY - 90; yy += 22) for (let xx = x + 10; xx < x + w - 14; xx += 18) if (R() > .45) g.fillRect(xx, yy, 9, 12); x += w + 6 + R() * 20; }
  // 복도 벽: 창문은 뚫려서 바깥 하늘이 비친다
  const [near, q] = mk(VH), office = sign === '교무실'; q.lineJoin = 'round'; q.textAlign = 'center'; q.textBaseline = 'middle';
  const box = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); q.strokeStyle = INK; q.lineWidth = 5; q.strokeRect(x, y, w, h); };
  const text = (t, x, y, s, c, m) => { q.fillStyle = c; q.font = s + 'px "Black Han Sans","Noto Sans KR",sans-serif'; q.fillText(t, x, y, m); };
  q.fillStyle = T.near; q.fillRect(0, 0, W, FY); q.fillStyle = T.trim; q.fillRect(0, FY - 74, W, 74); q.fillRect(0, 0, W, 16); q.fillStyle = INK; q.fillRect(0, FY - 78, W, 5); q.fillRect(0, 16, W, 5);
  const top = Math.max(44, FY - 250), notes = ['급식표', '시간표', '공지', '동아리 모집', '분실물']; let k = 0;
  const pane = (x, w) => { const h = FY - 100 - top; q.clearRect(x, top, w, h); q.strokeStyle = INK; q.lineWidth = 6; q.strokeRect(x, top, w, h); q.lineWidth = 4; q.beginPath(); q.moveTo(x + w / 2, top); q.lineTo(x + w / 2, top + h); q.moveTo(x, top + h * .4); q.lineTo(x + w, top + h * .4); q.stroke(); q.fillStyle = 'rgba(255,255,255,.28)'; q.beginPath(); q.moveTo(x + w * .12, top + h - 4); q.lineTo(x + w * .3, top + 4); q.lineTo(x + w * .42, top + 4); q.lineTo(x + w * .24, top + h - 4); q.fill(); };
  const caf = sign === '급식실';
  if (caf) for (let x = 24; x < W; x += 640) { pane(x, 160); cafeteria(q, x, FY, box, text, T, k++); }
  else if (office) for (let x = 24; x < W; x += 700) {
    pane(x, 270);
    box(x + 300, FY - 236, 150, 88, '#2f5a43'); text('시험 D-1', x + 375, FY - 206, 29, '#fff', 130); text('탈출 금지', x + 375, FY - 172, 18, T.sky === '#a3160f' ? '#ffc917' : '#fff', 130);
    box(x + 300, FY - 118, 150, 116, '#5d4630'); for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) { q.fillStyle = ['#e5261f', PAPER, '#2456a6', '#ffc917', '#3f7d3a'][(i * 7 + j * 3 + k) % 5]; q.fillRect(x + 308 + i * 12.5, FY - 110 + j * 54, 10, 42); q.fillStyle = INK; q.fillRect(x + 311 + i * 12.5, FY - 80 + j * 54, 4, 5); } q.fillStyle = INK; q.fillRect(x + 300, FY - 66, 150, 5);
    box(x + 478, FY - 176, 116, 174, '#7a4a26'); box(x + 492, FY - 160, 88, 56, T.sky); q.fillStyle = INK; q.fillRect(x + 578, FY - 84, 8, 20); box(x + 466, FY - 222, 140, 36, '#e5261f'); text(sign, x + 536, FY - 203, 27, '#fff', 126);
    q.fillStyle = INK; q.beginPath(); q.arc(x + 648, FY - 190, 30, 0, 7); q.fill(); q.fillStyle = PAPER; q.beginPath(); q.arc(x + 648, FY - 190, 24, 0, 7); q.fill(); q.lineWidth = 4; q.beginPath(); q.moveTo(x + 648, FY - 206); q.lineTo(x + 648, FY - 190); q.lineTo(x + 660, FY - 182); q.stroke(); k++;
  } else for (let x = 24; x < W; x += 566) {
    pane(x, 170);
    box(x + 196, FY - 176, 104, 174, office ? '#7a4a26' : '#d98b3f'); box(x + 212, FY - 160, 72, 56, T.sky); q.fillStyle = INK; q.fillRect(x + 284, FY - 84, 8, 20); // 교실 문
    box(x + 186, FY - 218, 124, 34, office ? '#e5261f' : PAPER); text(sign, x + 248, FY - 200, 25, office ? '#fff' : INK, 110);
    box(x + 330, FY - 200, 96, 92, office ? '#3f6b4a' : '#b9793f'); text(notes[k % 5], x + 378, FY - 184, 17, '#fff', 84); // 게시판
    for (let j = 0; j < 6; j++) { q.fillStyle = [PAPER, T.sky, '#fff'][(j + k) % 3]; q.fillRect(x + 339 + j % 3 * 27, FY - 170 + (j / 3 | 0) * 29, 21, 23); }
    for (let j = 0; j < 3; j++) { box(x + 446 + j * 38, FY - 142, 38, 140, office ? '#77716c' : T.sky); q.fillStyle = INK; for (let l = 0; l < 3; l++) q.fillRect(x + 456 + j * 38, FY - 128 + l * 7, 18, 3); q.fillRect(x + 474 + j * 38, FY - 76, 5, 13); } // 사물함
    k++;
  }
  q.fillStyle = T.floor; q.fillRect(0, FY, W, VH - FY);
  q.fillStyle = T.line; q.fillRect(0, FY, W, 12); q.strokeStyle = T.line; q.lineWidth = 3;
  for (let y = FY + 12, d = 20, r = 0; y < VH; y += d, d *= 1.22, r++) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); for (let x = r % 2 * 90; x < W; x += 180) { q.moveTo(x + (x - W / 2) * (y - FY) * .0008, y); q.lineTo(x + (x - W / 2) * (y + d - FY) * .0008, y + d); } q.stroke(); }
  // 창에서 들어온 빛과 천장등
  const gap = caf ? 640 : office ? 700 : 566, ww = office ? 270 : 170;
  for (let x = 24; x < W; x += gap) { const l = q.createLinearGradient(0, FY, 0, FY + 190); l.addColorStop(0, office ? 'rgba(255,70,40,.5)' : 'rgba(255,248,214,.6)'); l.addColorStop(1, 'rgba(255,240,200,0)'); q.fillStyle = l; for (const o of [0, ww / 2 + 5]) { q.beginPath(); q.moveTo(x + o + 30, FY); q.lineTo(x + o + ww / 2 + 20, FY); q.lineTo(x + o + ww / 2 + 110, FY + 190); q.lineTo(x + o + 95, FY + 190); q.fill(); } box(x + ww + 60, 18, 130, 12, '#fff'); }
  const sh = q.createLinearGradient(0, FY, 0, FY + 26); sh.addColorStop(0, 'rgba(22,17,15,.4)'); sh.addColorStop(1, 'rgba(22,17,15,0)'); q.fillStyle = sh; q.fillRect(0, FY, W, 26);
  q.strokeStyle = INK; q.lineWidth = 5; q.beginPath(); q.moveTo(0, FY); q.lineTo(W, FY); q.stroke();
  return { far, near };
}
