// ===== 석가유로: 스님 → 화난 스님 → 천수 각성 =====
Object.assign(POSE, {
  pray:  [.02, .05, .75, 2.55, .65, 2.5, .25, 0, -.2, -.3],
  wide:  [-.2, -.1, 1.9, 1.6, -1.9, -1.6, .5, 0, -.4, -.7],
  clap:  [.4, .1, 1.6, 1.62, 1.5, 1.6, .8, .05, -.6, -.9],
  headW: [-.5, -.6, -.6, .4, -.8, .2, .6, -.1, -.4, -.8],
  head:  [1.25, .35, -.9, -.6, -1.1, -.8, 1.1, .1, -.9, -1.3],
  lotus: [.03, 0, .7, 2.5, .6, 2.45, 1.5, -1.4, 1.25, -1.45],
});
const GOLD = ['#ffd23f', '#fff3b0', '#ff9a1f'];
Object.assign(ACT, {
  headbutt: { w: .5, a: .46, wp: 'headW', ap: 'head', ok: () => 1, start: () => Snd.play('whoosh'), tick: (e, dt) => { e.x += e.face * 960 * dt; if (Math.random() < dt * 50) bits(2, e.x, 8, e.z, -e.face, 220, 'dust', PAPER); touch(e, 78, { d: e.d * .68, kx: 540 }); if (e.x < 34 || e.x > W - 34) { thud(e.x, -100, e.z, e.face * 500); word('쿵!', e.x, 170, e.z, 1); e.hb = 9; dizzy(e, 1.3); } },
    end: e => { e.hb = (e.hb || 0) + 1; if (e.hb < Math.min(3, (e.lv || 1) + 1)) { e.st = 'wind'; e.t = e.tw = .3; e.z += clamp(G.p.z - e.z, -46, 46); e.face = Math.sign(G.p.x - e.x) || 1; } else e.hb = 0; } },
  palms:  { w: .6, a: .4, wp: 'wide', ap: 'clap', ok: ad => ad < 210, start: e => { const p = G.p, f = (p.x - e.x) * e.face; Snd.play('boom'); shake(15); word('합장!', e.x + e.face * 90, 150, e.z, 1); ring(e.x + e.face * 80, e.z, 170, '#ffd23f'); bits(16, e.x + e.face * 80, 90, e.z, e.face, 460, 'fire', GOLD); if (f > -20 && f < 178 && Math.abs(p.z - e.z) < 46) damage(p, { d: e.d * .85, kx: 540 }, e.face); volley(e, 'gust', null, e.z, .6, 560); } },
  beads:  { w: .5, a: .9, wp: 'swingW', ap: 'cross', ok: ad => ad > 110 && ad < 620, tick: (e, dt) => every(e, dt, .16, () => volley(e, 'bead', null, G.p.z + rnd(-56, 56), .5, 520)) },
  dive:   { w: .4, a: 1.25, wp: 'crouch', ap: 'head', ok: (ad, e) => !e.look.lv3, start: e => { e.armor = 2.4; e.mark = 0; Snd.play('whoosh'); word('박치기 낙하', e.x, 200, e.z, 1); }, tick: (e, dt) => { const u = 1.25 - e.t, p = G.p; if (u < .55) { e.y = Math.sin(u / .55 * 1.57) * 330; e.x += (p.x - e.x) * Math.min(1, dt * 7); e.z += (p.z - e.z) * Math.min(1, dt * 7); } else { if (!e.mark) { e.mark = 1; G.zones.push({ k: 'head', x: e.x, z: e.z, r: 92, t: .6, max: .6, d: e.d * .8 }); } e.rot = 2.2 * e.face; if (u > .9) e.y = Math.max(0, 330 * (1 - (u - .9) / .25)); } }, end: e => { e.y = 0; e.rot = 0; } },
  whirl:  { w: .5, a: 1.9, wp: 'swingW', ap: 'spin', ok: ad => ad < 480, tick: (e, dt) => { const p = G.p; e.face = Math.floor(e.t * 18) % 2 ? 1 : -1; e.x += Math.sign(p.x - e.x) * 370 * dt; e.z += clamp(p.z - e.z, -110 * dt, 110 * dt); every(e, dt, .13, () => { Snd.play('whoosh'); ring(e.x, e.z, 120, '#ff7a1f'); }); touch(e, 100, { d: e.d * .75, kx: 440 }); }, end: e => { Snd.play('boom'); shake(16); G.zones.push({ k: 'wave', gold: 1, x: e.x, z: e.z, r: 0, t: 3, max: 3, d: e.d * .6 }); } },
  hands:  { w: .7, a: 1.75, wp: 'wide', ap: 'pray', ok: () => 1, start: e => word('천수 강림', e.x, 260, e.z, 1), tick: (e, dt) => every(e, dt, .2, () => { const p = G.p; G.zones.push({ k: 'palm', x: clamp(p.x + rnd(-70, 70), 20, W - 20), z: clamp(p.z + rnd(-26, 26), 5, DEP), r: 82, t: .9, max: .9, d: e.d * .6 }); }) },
  thousand: { w: .75, a: 1.6, wp: 'wide', ap: 'clap', ok: ad => ad < 330, start: e => word('천수 연타', e.x, 260, e.z, 1), tick: (e, dt) => { const p = G.p, f = (p.x - e.x) * e.face; e.x += e.face * 120 * dt; every(e, dt, .07, () => { Snd.play('hit'); shake(6); bits(3, e.x + e.face * rnd(110, 250), rnd(30, 170), e.z, e.face, 360, 'fire', GOLD); }); if (f > -10 && f < 262 && Math.abs(p.z - e.z) < 46) damage(p, { d: e.d * .6, kx: 330 }, e.face); } },
  nirvana: { w: 4.6, a: .6, wp: 'lotus', ap: 'lotus', ok: () => 0, wind: (e, dt) => {
    const u = e.tw - e.t, at = (n, t, f) => { if (e.fk === n && u >= t) { e.fk++; f(); } }, bell = () => { if (Snd.ac && Snd.on) for (const f of [196, 293, 523]) Snd.tone(.35, 2.2, f, f * .985); };
    at(0, 0, () => { G.dark = 0; e.look.calm = 1; e.look.face = null; word('후우…', e.x, 150, e.z); }); at(1, 1, () => { bell(); word('화를 내려놓으니', e.x, 160, e.z); }); at(2, 2.2, () => { bell(); G.dark = 3; word('천 개의 손이 보이는구나', e.x, 190, e.z, 1); }); at(3, 3.4, () => bell());
    if (u > 1.4) { e.y = Math.min(70, (u - 1.4) * 34); every(e, dt, .035, () => { const a = rnd(0, 6.3); G.fx.push({ x: e.x + Math.cos(a) * 260, y: 120 + Math.sin(a) * 150, z: e.z, vx: -Math.cos(a) * 560, vy: -Math.sin(a) * 300 + 260, r: 6, life: .42, type: 'fire', col: pick(GOLD), a: 0, w: 0 }); }); } if (u > 3.2) shake((u - 3.2) * 12);
  }, start: e => { Object.assign(e.look, { lv3: 1, calm: 1, skin: '#f2c230', face: '#f2c230', body: '#d9481f', dark: '#9c2a10', legs: '#d9481f', shoe: '#f2c230' }); e.sc = 1.75; e.hp = e.max; e.cool = 0; G.white = .34; G.stop = .28; G.slow = .5; shake(36); Snd.play('boom'); Snd.play('metal'); Snd.fast = true; Snd.playing = true; G.banner = { a: '천수 석가유로', b: '해탈, 최종 형태', t: 1.7, boss: 1 };
    for (const [r, c] of [[540, '#ffd23f'], [400, '#fff'], [260, '#ff9a1f']]) ring(e.x, e.z, r, c); for (const s of [1, -1]) bits(50, e.x, 110, e.z, s, 900, 'fire', GOLD); G.zones.push({ k: 'wave', gold: 1, x: e.x, z: e.z, r: -120, t: 4, max: 4, d: e.d * .6 }); } },
});
function monkPose(e) { if (e.look.kind !== 'monk' || !e.look.lv3) return; e.fl = (e.fl || 0) + .05; e.y = 26 + Math.sin(e.fl) * 7; for (let i = 6; i < 10; i++) e.pose[i] = POSE.lotus[i]; }
function gore(e, n, x, y, z, dir, pow) { const k = e.look.kind; if (e.look.beast) bits(n * .8 | 0, x, y, z, dir, pow, 'chip', SLIME); else if (k === 'monk') bits(n * .7 | 0, x, y, z, dir, pow, 'fire', GOLD); else if (k === 'mecha') bits(n * .7 | 0, x, y, z, dir, pow, 'chip', ['#ffc22e', '#b9bcc4', '#ff7a1f']); else bleed(n, x, y, z, dir, pow); }
function ascend(e) { G.asc = { e, t: 0 }; Snd.playing = false; if (Snd.ac && Snd.on) for (const f of [196, 293, 392, 587]) Snd.tone(.4, 3, f, f * .99); word('성불', e.x, 240, e.z, 1); }
function drawAscend(dt) {
  const a = G.asc; if (!a) return; a.t += .016; const e = a.e, k = a.t / 2.6; if (k >= 1) { G.asc = null; return; }
  const y = FY + e.z; g.save(); g.globalAlpha = Math.sin(k * 3.14) * .8; const l = g.createLinearGradient(e.x - 110, 0, e.x + 110, 0); l.addColorStop(0, 'rgba(255,220,90,0)'); l.addColorStop(.5, '#fff6c8'); l.addColorStop(1, 'rgba(255,220,90,0)'); g.fillStyle = l; g.fillRect(e.x - 110, y - 900, 220, 910); g.globalAlpha = 1 - k; g.translate(0, y - k * 260); e.rot = 0; e.act = null; drawBody(g, skeleton(e), e, { time: a.t }); g.restore();
}

// ---------- 그림 ----------
function handArt(s, open, c, edge) { // 손바닥: 손가락이 위(-y)
  g.fillStyle = c; g.strokeStyle = edge; g.lineJoin = g.lineCap = 'round';
  for (const [x, l, a] of [[-10.5, 22, -.12], [-3.6, 27, -.03], [3.6, 26, .04], [10.5, 20, .14]]) { g.save(); g.translate(x * s, -10 * s); g.rotate(a); g.lineWidth = 11 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * s); g.stroke(); g.strokeStyle = c; g.lineWidth = 6.6 * s; g.stroke(); g.strokeStyle = edge; g.restore(); }
  g.lineWidth = 11 * s; g.beginPath(); g.moveTo(-12 * s, 6 * s); g.lineTo(-23 * s, -9 * s); g.stroke(); g.strokeStyle = c; g.lineWidth = 6.6 * s; g.stroke(); g.strokeStyle = edge;
  g.lineWidth = 4 * s; g.beginPath(); g.ellipse(0, 2 * s, 17 * s, 18 * s, 0, 0, 7); g.fill(); g.stroke(); if (open) { g.lineWidth = 2.4 * s; g.beginPath(); g.arc(0, 1 * s, 7 * s, 0, 7); g.stroke(); g.fillStyle = '#d9481f'; g.beginPath(); g.arc(0, 1 * s, 3.4 * s, 0, 7); g.fill(); }
}
function monkBack(P, e, o) { // 후광과 천 개의 손
  const s = e.sc, f = e.face, t = o.time || 0, C = { x: P.nk.x * .8 + P.hp.x * .2, y: P.nk.y * .8 + P.hp.y * .2 }, fl = o.flash, A = fl ? '#fff' : '#f2c230', D = fl ? '#fff' : '#c98a12', act = e.st === 'atk' && e.act, wd = e.st === 'wind';
  const v = g.createRadialGradient(C.x, C.y, 20, C.x, C.y, 175 * s); v.addColorStop(0, 'rgba(255,236,140,.85)'); v.addColorStop(1, 'rgba(255,190,40,0)'); g.fillStyle = v; g.beginPath(); g.arc(C.x, C.y, 175 * s, 0, 7); g.fill();
  g.save(); g.translate(C.x, C.y - 10 * s); g.rotate(t * .25); for (let i = 0; i < 24; i++) { g.rotate(6.2832 / 24); g.fillStyle = i % 2 ? '#ff9a1f' : '#fff3b0'; g.beginPath(); g.moveTo(-5 * s, -92 * s); g.lineTo(0, -(i % 2 ? 122 : 112) * s); g.lineTo(5 * s, -92 * s); g.fill(); } g.restore();
  g.strokeStyle = INK; g.lineWidth = 13 * s; g.beginPath(); g.arc(C.x, C.y - 10 * s, 88 * s, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8 * s; g.stroke(); g.strokeStyle = '#d9481f'; g.lineWidth = 2.5 * s; g.stroke();
  for (const [n, L, w, c, off] of [[13, 104, 9, D, 0], [12, 80, 10, A, .5]]) for (let i = 0; i < n; i++) {
    let a = -2.05 + 4.1 * (i + off) / (n - 1 + off * 2), l = L * (wd ? .88 : 1) + Math.sin(t * 3 + i) * 3, sq = 1; // 위쪽 0, 부채꼴
    if (act === 'thousand') { const u = (t * 9 + i * .37 + off) % 1; a = f * (1.57 + Math.sin(i * 2.3 + off) * .5); l = 60 + 105 * Math.sin(u * 3.14); } else if (act === 'hands') a *= .72; else a += Math.sin(t * 1.6 + i * .7) * .05;
    const dx = Math.sin(a), dy = -Math.cos(a), b = Math.sign(a || 1) * (act === 'thousand' ? 0 : 13), E = { x: C.x + (dx * l * .5 - dy * -b) * s, y: C.y + (dy * l * .5 + dx * -b * .4) * s }, H = { x: C.x + dx * l * s, y: C.y + dy * l * s };
    limb(g, C, E, H, (w + 5) * s, INK); limb(g, C, E, H, w * s, c); const m = { x: E.x * .35 + H.x * .65, y: E.y * .35 + H.y * .65 }; limb(g, m, { x: m.x + dx * 4 * s, y: m.y + dy * 4 * s }, null, (w + 2) * s, '#d9481f');
    g.save(); g.translate(H.x, H.y); g.rotate(a); handArt(.62 * s, 1, c, INK); g.restore();
  }
  // 연꽃
  const y = Math.max(P.fF.y, P.fB.y, P.hp.y) + 9 * s; g.strokeStyle = INK; g.lineWidth = 4; for (const [r, h, c, n] of [[62, 25, '#ff7fa0', 7], [48, 19, '#ffc2d0', 6]]) for (let i = 0; i < n; i++) { const x = P.hp.x + 8 * s * f + (i / (n - 1) - .5) * 2 * r * s, q = (i / (n - 1) - .5); g.fillStyle = c; g.beginPath(); g.moveTo(x - 13 * s, y + 9 * s); g.quadraticCurveTo(x - 13 * s + q * 20 * s, y - h * .5 * s, x + q * 26 * s, y - h * s * .8); g.quadraticCurveTo(x + 13 * s + q * 20 * s, y - h * .3 * s, x + 13 * s, y + 9 * s); g.quadraticCurveTo(x, y + 18 * s, x - 13 * s, y + 9 * s); g.fill(); g.stroke(); }
}
function monkChest(k, s) { // 가사와 염주
  g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = k.lv3 ? '#ffd23f' : '#b5541c'; g.beginPath(); g.moveTo(-15 * s, -22 * s); g.lineTo(-3 * s, -23 * s); g.lineTo(15 * s, 12 * s); g.lineTo(9 * s, 22 * s); g.lineTo(2 * s, 20 * s); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 8; i++) { const a = .3 + i / 7 * 2.55, p = { x: (2 + Math.cos(a) * 13) * s, y: (-17 + Math.sin(a) * 21) * s }; dot(g, p, 4.2 * s, INK); dot(g, p, 2.8 * s, k.lv3 ? '#3fae8a' : '#7a3b16'); }
}
function monkHead(k, s, t) {
  const r = 17 * s; g.strokeStyle = INK; g.lineWidth = 3; dot(g, { x: -5 * s, y: 3 * s }, 5 * s, INK); dot(g, { x: -5 * s, y: 3 * s }, 3.4 * s, k.face || k.skin);
  if (k.lv3) { // 나발, 백호, 긴 귀
    g.fillStyle = k.skin; g.beginPath(); g.ellipse(-5 * s, 11 * s, 3.6 * s, 8 * s, 0, 0, 7); g.fill(); g.stroke(); const N = '#26356e';
    for (const [x, y, q] of [[0, -23, 8], [-13, -4, 6], [-15, -11, 6], [-9, -16, 7], [0, -17, 7], [9, -15, 6], [14, -9, 5]]) { dot(g, { x: x * s, y: y * s }, q * s + 2, INK); dot(g, { x: x * s, y: y * s }, q * s, N); dot(g, { x: (x - 1) * s, y: (y - 1.5) * s }, q * .4 * s, '#4a5fae'); } dot(g, { x: 7 * s, y: -7 * s }, 2.8 * s, '#d9481f');
  } else for (const [x, y] of [[4, -13], [9, -12], [5, -9]]) dot(g, { x: x * s, y: y * s }, 1.5 * s, '#8f4a2a');
  if (k.calm) { g.lineWidth = 2.6 * s; g.strokeStyle = k.lv3 ? '#fff' : INK; if (k.lv3) { g.shadowColor = '#fff'; g.shadowBlur = 8; } for (const x of [3, 12]) { g.beginPath(); g.arc(x * s, -3 * s, 3.6 * s, .3, 2.84); g.stroke(); } g.shadowBlur = 0; g.strokeStyle = INK; g.lineWidth = 2 * s; for (const x of [3, 12]) { g.beginPath(); g.arc(x * s, -5 * s, 4.4 * s, 3.6, 5.8); g.stroke(); } }
  else { g.strokeStyle = '#8f100a'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(-9 * s, -13 * s); g.lineTo(-5 * s, -9 * s); g.lineTo(-8 * s, -5 * s); g.moveTo(-5 * s, -9 * s); g.lineTo(-1 * s, -11 * s); g.stroke(); for (const i of [0, 1]) { const u = (t * 1.6 + i * .5) % 1; dot(g, { x: (-12 - u * 16) * s, y: (-6 - u * 26) * s }, (3 + u * 6) * s, `rgba(255,255,255,${.75 * (1 - u)})`); } }
}
function monkShot(s) {
  if (s.k === 'bead') { for (let i = 0; i < 6; i++) { const a = s.r * .7 + i * 1.047; dot(g, { x: Math.cos(a) * 15, y: Math.sin(a) * 15 }, 9, s.mine ? '#e5261f' : INK); dot(g, { x: Math.cos(a) * 15, y: Math.sin(a) * 15 }, 6, i ? '#9a4d1e' : '#ffd23f'); } return 1; }
  if (s.k === 'gust') { g.rotate(Math.sign(s.vx) * 1.57); g.globalAlpha = .9; handArt(1.25, 0, '#ffe27a', s.mine ? '#e5261f' : '#b5541c'); return 1; }
}
function drawPalmZones() { for (const z of G.zones) if (z.k === 'palm' && z.t < .42) { const y = FY + z.z - z.t * 1300; g.save(); g.translate(z.x, y - 40); const l = g.createLinearGradient(0, -330, 0, 0); l.addColorStop(0, 'rgba(255,220,90,0)'); l.addColorStop(1, 'rgba(255,220,90,.8)'); g.fillStyle = l; g.fillRect(-34, -330, 68, 330); g.scale(1, -1); handArt(2.5, 1, '#f2c230', INK); g.restore(); } }
