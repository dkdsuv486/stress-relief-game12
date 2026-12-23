// ===== 주인공별 필살기와 캐릭터 선택 화면 =====
let hero = 0;
function startUlt(p) {
  p.boomed = 0; p.y = 0; p.rot = 0;
  if (p.ult === 'giant') { p.t = 1.15; p.inv = 1.7; p.weapon = null; }
  if (p.ult === 'ball') { p.t = 1; p.inv = 1.3; }
  if (p.ult === 'clone') { p.t = 1; p.inv = 1.4; }
}
function giantOn(p) {
  p.boomed = 1; p.giant = GIANT.time; p.max += GIANT.hp; p.hp += GIANT.hp; p.base = p.look;
  p.look = { ...p.look, giant: 1, body: '#d8381f', dark: '#8f1a10', skin: '#e8492a', legs: '#26305c', sock: '#e8492a', shoe: '#8f1a10', hair: '#ff9a1f', glove: '#ff6a2a', wrap: null, tie: null, fat: 1.5 };
  G.white = .16; G.stop = .15; shake(32); Snd.play('boom'); word('크아아아!', p.x, 250, p.z, 1); ring(p.x, p.z, 380, '#ff5a1f'); ring(p.x, p.z, 230, '#ffc917');
  bits(26, p.x, 90, p.z, 1, 620, 'chip', ['#fffaf0', '#d6c7ab', '#e5261f']); bits(26, p.x, 90, p.z, -1, 620, 'chip', ['#fffaf0', '#d6c7ab']);
  for (const e of [...G.foes]) if (Math.abs(e.x - p.x) < 340) damage(e, { d: 45 * p.fist, kx: 620, ky: 520, stop: .12, word: '콰광', heavy: 1 }, Math.sign(e.x - p.x) || 1);
}
function giantOff(p) { p.giant = 0; p.max -= GIANT.hp; p.hp = Math.min(p.hp, p.max); p.look = p.base; p.rage = 0; p.inv = Math.max(p.inv, .8); bits(24, p.x, 100, p.z, 1, 260, 'dust', PAPER); bits(24, p.x, 100, p.z, -1, 260, 'dust', PAPER); word('푸슈우', p.x, 160, p.z); }
function stepGiant(p, dt) {
  const on = p.giant > 0, to = on ? GIANT.size : 1; if (p.ult !== 'giant') return; p.sc += (to - p.sc) * (1 - Math.exp(-11 * dt)); if (!on) return;
  p.giant -= dt; p.rage = Math.min(99, p.giant / GIANT.time * 100); if (Math.random() < dt * 26) bits(1, p.x + rnd(-40, 40), rnd(90, 220), p.z, rnd(-1, 1), 90, 'dust', pick(['#ffd9b0', '#ff8a1f']));
  const st = Math.sin(p.ph) > 0; if (p.st === 'idle' && Math.abs(p.vx) > 40 && st !== p.foot) { p.foot = st; shake(5); Snd.play('hit'); bits(5, p.x, 4, p.z, rnd(-1, 1), 200, 'dust', PAPER); }
  if (p.giant <= 0) giantOff(p);
}
function giantAura(p) { const y = -130, r = 190 + Math.sin(performance.now() * .012) * 14, v = g.createRadialGradient(p.x, y, 30, p.x, y, r); v.addColorStop(0, 'rgba(255,110,20,.75)'); v.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = v; g.beginPath(); g.arc(p.x, y, r, 0, 7); g.fill(); }
function ultStep(p, dt) {
  p.t -= dt;
  if (p.ult === 'giant') {
    if (p.t > .6) { shake(6); bits(2, p.x + rnd(-30, 30), 8, p.z, rnd(-1, 1), 300, 'fire', ['#ffc917', '#ff5a1f', '#e5261f']); return ['crouch', 16]; }
    if (!p.boomed) giantOn(p); if (p.t <= 0) p.st = 'idle'; return ['roar', 28];
  }
  if (p.ult === 'ball') {
    if (p.t > .42) { if (Math.random() < dt * 60) bits(2, p.x + p.face * 34, 14, p.z, -p.face, 220, 'fire', ['#ffc917', '#ff5a1f']); return ['kickW', 18]; }
    if (!p.boomed) { p.boomed = 1; G.white = .09; G.stop = .13; shake(24); Snd.play('boom'); Snd.play('heavy'); word('슈우웃!', p.x + p.face * 60, 130, p.z, 1); ring(p.x + p.face * 40, p.z, 190, '#ffc917'); G.ball = { x: p.x + p.face * 46, z: p.z, y: 44, vx: p.face * 1250, r: 40, n: 3, a: 0, ids: {} }; }
    if (p.t <= 0) p.st = 'idle'; return ['kick', 70];
  }
  if (p.t > .55) return ['guardW', 20]; // 안경을 벗어던지고 분신 둘을 부른다
  if (!p.boomed) {
    p.boomed = 1; p.cl = p.clT; p.look = { ...p.look, glasses: 0, awake: 1 }; G.white = .1; G.stop = .1; shake(18); Snd.play('dodge'); Snd.play('boom'); word('분신술!', p.x, 180, p.z, 1);
    G.fx.push({ x: p.x + p.face * 14, y: 122, z: p.z, vx: p.face * 330, vy: 420, r: 8, life: 1.3, type: 'glasses', col: '#fff', a: 0, w: 13 });
    G.clones = Array.from({ length: p.clN }, (_, i) => (i % 2 ? 1 : -1) * (1 + (i >> 1) * .7)).map(s => { const c = fighter({ x: clamp(p.x + s * 70, 30, W - 30), z: clamp(p.z + s * 24, 10, DEP), face: p.face, sc: p.sc, look: { ...p.look }, hits: {}, reach: p.reach, fist: p.fist * p.clDmg, leg: p.leg * p.clDmg, s, cd: 0 }); bits(18, c.x, 60, c.z, s, 260, 'dust', ['#c9b8ff', '#fff']); return c; });
  }
  if (p.t <= 0) p.st = 'idle'; return ['win', 45];
}
function stepUlt(dt) {
  const p = G.p, b = G.ball;
  if (b) {
    b.x += b.vx * dt; b.a += dt * 22 * Math.sign(b.vx); b.y = 40 + Math.abs(Math.sin(b.a * .35)) * 26; bits(1, b.x, b.y, b.z, -Math.sign(b.vx), 260, 'fire', ['#ffc917', '#ff5a1f', '#e5261f']);
    const L = Math.max(30, G.cam - VW / 2 + 40), R = Math.min(W - 30, G.cam + VW / 2 - 40), near = G.foes.reduce((a, e) => !a || Math.abs(e.x - b.x) < Math.abs(a.x - b.x) ? e : a, null); if (near) b.z += clamp(near.z - b.z, -190 * dt, 190 * dt);
    for (const e of [...G.foes]) if (!b.ids[e.id] && Math.abs(e.x - b.x) < b.r + 26 * e.sc && Math.abs(e.z - b.z) < 62) { b.ids[e.id] = 1; damage(e, { d: 70 * p.leg, kx: 900, ky: 430, stop: .07, word: '골', heavy: 1 }, Math.sign(b.vx)); applyElem(p, e, 46 * p.leg); }
    for (const o of G.props) if (o.hp > 0 && Math.abs(o.x - b.x) < b.r + 26 && Math.abs(o.z - b.z) < 60) hitProp(o, 99, Math.sign(b.vx));
    if (b.x < L && b.vx < 0 || b.x > R && b.vx > 0) { if (b.n-- <= 0) { G.ball = null; explode(b.x, b.z, 130, 24, 1); } else { b.vx *= -1; b.ids = {}; shake(13); Snd.play('heavy'); word('쾅!', b.x, 100, b.z, 1); } }
  }
}
function ballArt(x, y, r, a, hot) {
  g.save(); g.translate(x, y); if (hot) { const v = g.createRadialGradient(0, 0, r * .7, 0, 0, r * 2.1); v.addColorStop(0, 'rgba(255,120,20,.9)'); v.addColorStop(1, 'rgba(255,200,40,0)'); g.fillStyle = v; g.beginPath(); g.arc(0, 0, r * 2.1, 0, 7); g.fill(); }
  g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(0, 0, r - 2, 0, 7); g.clip(); g.fillStyle = INK; g.lineWidth = 3;
  const pent = (cx, cy, R, o) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + Math.cos(o + i * 1.2566) * R, cy + Math.sin(o + i * 1.2566) * R); g.closePath(); g.fill(); }; pent(0, 0, r * .36, -1.57);
  for (let i = 0; i < 5; i++) { const t = -1.57 + i * 1.2566; g.beginPath(); g.moveTo(Math.cos(t) * r * .36, Math.sin(t) * r * .36); g.lineTo(Math.cos(t) * r * .75, Math.sin(t) * r * .75); g.stroke(); pent(Math.cos(t) * r * .98, Math.sin(t) * r * .98, r * .34, t + 3.14); } g.restore(); g.restore();
}
function drawUlt() {
  const p = G.p, b = G.ball;
  if (p.st === 'rage' && p.ult === 'ball' && p.t > .42) { const k = (1 - p.t) / .58; ballArt(p.x + p.face * 38, FY + p.z - 20 - k * 8, 17 + k * 18, k * 14, 1); }
  if (b) { g.fillStyle = 'rgba(255,140,30,.35)'; const d = -Math.sign(b.vx), y = FY + b.z - b.y; g.beginPath(); g.moveTo(b.x, y - b.r); g.lineTo(b.x + d * 230, y); g.lineTo(b.x, y + b.r); g.fill(); ballArt(b.x, y, b.r, b.a, 1); }
}
function stepClones(dt) {
  const p = G.p; if (!(p.cl > 0)) return;
  p.cl -= dt; p.rage = Math.min(99, p.cl / p.clT * 100);
  for (const c of G.clones) {
    const e = G.foes.reduce((a, b) => !a || Math.abs(b.x - c.x) < Math.abs(a.x - c.x) ? b : a, null); c.cd -= dt;
    if (c.st === 'atk') {
      const m = c.atk; c.t += dt; if (c.t < m.w) blend(c, m.wind, 40, dt); else if (c.t < m.w + m.a) { blend(c, m.pose, 75, dt); c.x += c.face * m.step * dt; strike(c, m); } else { blend(c, m.pose, 20, dt); if (c.t > m.w + m.a + m.r) { c.st = 'idle'; c.atk = null; } }
    } else {
      const tx = e ? e.x + (Math.sign(c.x - e.x) || Math.sign(c.s)) * 62 : p.x + c.s * 75, tz = e ? e.z + c.s * 7 : p.z + c.s * 18, dx = tx - c.x, dz = tz - c.z;
      if (e && Math.abs(e.x - c.x) < 84 + 20 * e.sc && Math.abs(e.z - c.z) < 28) { c.face = Math.sign(e.x - c.x) || 1; if (c.cd <= 0) { const k = c.nx || 'jab'; c.atk = MOVES[k]; c.nx = MOVES[k].next || (Math.random() < .4 ? 'kick' : 'jab'); c.st = 'atk'; c.t = 0; c.hits = {}; c.cd = .06; Snd.play('whoosh'); } blend(c, 'idle', 15, dt); }
      else if (Math.hypot(dx, dz) > 12) { const l = Math.hypot(dx, dz); c.x += dx / l * 330 * dt; c.z += dz / l * 230 * dt; if (Math.abs(dx) > 5) c.face = Math.sign(dx); c.ph += dt * 14; run(c, dt, 1); } else blend(c, 'idle', 15, dt);
    }
    c.x = clamp(c.x, 26, W - 26); c.z = clamp(c.z, 10, DEP); if (Math.random() < dt * 14) bits(1, c.x, rnd(20, 120), c.z, 0, 60, 'dust', '#c9b8ff');
  }
  if (p.cl <= 0 || p.dead) { p.cl = 0; p.rage = 0; p.look = { ...p.look, glasses: 1, awake: 0 }; for (const c of G.clones) { bits(22, c.x, 60, c.z, 1, 220, 'dust', ['#c9b8ff', '#fff']); bits(22, c.x, 60, c.z, -1, 220, 'dust', ['#c9b8ff', '#fff']); } G.clones = []; }
}
function drawClone(c) { const v = g.createRadialGradient(c.x, -70, 10, c.x, -70, 95); v.addColorStop(0, 'rgba(143,124,240,.75)'); v.addColorStop(1, 'rgba(143,124,240,0)'); g.fillStyle = v; g.beginPath(); g.arc(c.x, -70, 95, 0, 7); g.fill(); g.globalAlpha = .78; if (c.st === 'atk' && c.t > c.atk.w && c.t < c.atk.w + c.atk.a + .07) swoosh(c); drawBody(g, skeleton(c), c, { time: G.time + c.s, yell: c.st === 'atk' }); g.globalAlpha = 1; }
function glassesArt(s) { g.strokeStyle = INK; g.lineWidth = 3; for (const x of [2, 14]) { g.fillStyle = 'rgba(200,225,255,.92)'; g.beginPath(); g.rect((x - 5.4) * s, -6 * s, 10.4 * s, 8.6 * s); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo((x - 3) * s, 1 * s); g.lineTo(x * s, -5 * s); g.lineTo((x + 2) * s, -5 * s); g.lineTo((x - 1) * s, 1 * s); g.fill(); } }
function heroHead(g, k, s) { // 주인공 머리 모양
  const r = 17 * s, P = (L, c) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y]) => g.lineTo(x * r, y * r)); g.closePath(); g.fill(); g.stroke(); }; g.lineWidth = 3;
  if (k.hero === 'hyechan') { P([[-1, -.45], [-1.35, -.95], [-.8, -.95], [-.85, -1.55], [-.25, -1.15], [.1, -1.8], [.45, -1.1], [1.05, -1.4], [.95, -.5]], k.hair); g.fillStyle = k.band; g.fillRect(-r, -r * .54, r * 2, r * .3); g.fillStyle = PAPER; g.save(); g.translate(-3 * s, 6 * s); g.rotate(-.5); g.fillRect(-5 * s, -2 * s, 10 * s, 4 * s); g.restore(); }
  if (k.hero === 'ganghee') { P([[-1.05, .35], [-1.4, -.1], [-1.2, -.6], [-1.3, -1.05], [-.6, -1.3], [.1, -1.5], [.9, -1.25], [1.3, -.75], [1.05, -.3], [.75, -.75], [.3, -.4], [-.1, -.75], [-.5, -.3], [-.65, .3]], k.hair); g.fillStyle = '#fff'; g.fillRect(-r * 1.12, -r * .98, r * 1.9, r * .2); }
  if (k.hero === 'sunwoo') { // 눈을 덮는 흰 앞머리, 틈으로 빛나는 붉은 눈
    P([[-.95, .75], [-1.35, .45], [-1.2, -.2], [-1.45, -.7], [-.95, -1.15], [-.6, -1.6], [.05, -1.45], [.6, -1.65], [1.15, -1.1], [1.4, -.45], [1.15, .5], [.95, -.05], [.72, .42], [.5, -.02], [.18, .5], [-.12, .05], [-.42, .62], [-.62, .1]], k.hair);
    g.strokeStyle = '#aab3c8'; g.lineWidth = 2.2; for (const [a, b, c, d] of [[-.35, -1, -.42, .1], [.1, -1.1, .2, .05], [.55, -1, .72, 0]]) { g.beginPath(); g.moveTo(a * r, b * r); g.quadraticCurveTo((a + c) / 2 * r + 4, (b + d) / 2 * r, c * r, d * r); g.stroke(); }
    if (k.glasses) { glassesArt(s); g.lineWidth = 3; g.beginPath(); g.moveTo(-4 * s, -3 * s); g.lineTo(-16 * s, -4 * s); g.stroke(); return; }
    g.fillStyle = 'rgba(255,30,60,.35)'; g.beginPath(); g.ellipse(r * .52, -r * .02, r * .42, r * .26, 0, 0, 7); g.fill(); g.fillStyle = '#ff1f3d'; g.beginPath(); g.moveTo(r * .3, -r * .12); g.lineTo(r * .82, -r * .02); g.lineTo(r * .42, r * .14); g.fill(); g.fillStyle = '#fff'; g.fillRect(r * .5, -r * .05, r * .1, r * .1);
  }
}
function buildHeroes() {
  $('heroes').replaceChildren(...HEROES.map((h, i) => {
    const b = document.createElement('button'), c = document.createElement('canvas'), d = document.createElement('div'), n = document.createElement('strong'), t = document.createElement('span'), u = document.createElement('span'), m = document.createElement('div');
    c.width = 360; c.height = 330; n.textContent = h.name; t.textContent = h.type; u.className = 'ult'; u.textContent = '필살기 ' + h.ultName + ': ' + h.ultText; m.className = 'meters';
    for (const [k, v] of Object.entries(h.show)) { const r = document.createElement('i'), l = document.createElement('em'), z = document.createElement('u'); l.textContent = k; z.style.setProperty('--v', v * 20 + '%'); r.append(l, z); m.append(r); }
    d.append(n, t, m, u); b.append(c, d); b.style.setProperty('--c', h.card); b.onclick = () => { hero = i; store.set('hero', i); begin(); };
    const x = c.getContext('2d'); x.translate(170, 308); const e = fighter({ x: 0, z: 0, sc: 1.75, face: 1, look: h.look, pose: [...POSE[h.pose]] }); drawBody(x, skeleton(e), e, { yell: 1, time: 1 });
    return b;
  })); show('hero');
}
