// ===== 업그레이드: 1반을 깨면 전용 강화, 그다음부터 체력과 스피드 =====
// 한 번 고른 것은 그 판이 끝날 때까지 계속 유지됩니다.
const ELEM = { bolt: { n: '번개', c: '#ffe14a', c2: '#fff' }, fire: { n: '불', c: '#ff5a1f', c2: '#ffc917' }, ice: { n: '얼음', c: '#7fe0ff', c2: '#fff' } };
const element = (part, limb) => [ // 혜찬은 주먹, 강희는 다리에 속성이 붙는다
  { n: '번개 ' + limb, t: `${part}에 번개가 깃든다. 때리면 벼락이 치고 주변 적에게 옮겨붙는다`, c: 'bolt', f: p => { p.elem = 'bolt'; } },
  { n: '불 ' + limb,   t: `${part}에 불이 붙는다. 맞은 적이 4초 동안 계속 불탄다`,           c: 'fire', f: p => { p.elem = 'fire'; } },
  { n: '얼음 ' + limb, t: `${part}이 얼어붙는다. 맞은 적이 느려지고, 계속 때리면 꽁꽁 언다`.replace('다리이', '다리가'), c: 'ice', f: p => { p.elem = 'ice'; } },
];
const CLONE_UP = [
  { n: '분신 +1',      t: '분신이 한 명 더 나온다',            c: 'clone', f: p => p.clN++ },
  { n: '분신 강화',     t: '분신의 공격력이 60% 세진다',        c: 'clone', f: p => p.clDmg *= 1.6 },
  { n: '분신 지속시간',  t: '분신이 6초 더 오래 싸운다',         c: 'clone', f: p => p.clT += 6 },
];
const FIRST = { 혜찬: element('주먹', '주먹'), 강희: element('다리', '다리'), 선우: CLONE_UP };
const FIRST_TITLE = { 혜찬: '주먹에 어떤 힘을 담을까?', 강희: '다리에 어떤 힘을 담을까?', 선우: '분신술을 어떻게 키울까?' };
const LIFE = [
  { n: '강철 체력', t: '최대 체력 60 증가, 체력 모두 회복', c: 'life', f: p => { p.max += 60; p.hp = p.max; } },
  { n: '맷집',     t: '받는 피해 20% 감소',              c: 'life', f: p => p.tough *= .8 },
  { n: '재생',     t: '1초마다 체력 1.5 회복',            c: 'life', f: p => p.regen += 1.5 },
  { n: '흡혈',     t: '준 피해의 2%만큼 체력 회복',        c: 'life', f: p => p.drain += .02 },
];
const SPEED = [
  { n: '질주',     t: '이동 속도 20% 증가',              c: 'speed', f: p => p.spd *= 1.2 },
  { n: '연타 본능', t: '공격 속도 22% 증가',              c: 'speed', f: p => p.aspd *= 1.22 },
  { n: '번개 회피', t: '회피를 훨씬 자주 쓰고, 회피하면 분노가 찬다', c: 'speed', f: p => { p.dashCd *= .6; p.dashRage += 6; } },
];
const CARD = { bolt: '#ffe14a', fire: '#ff8a4a', ice: '#a9ebff', clone: '#c3b6ff', life: '#ffb3a8', speed: '#a8f0c0' };
function offers(p) {
  if (!G.picks) return FIRST[p.name];
  const mix = a => [...a].sort(() => Math.random() - .5), L = mix(LIFE), S = mix(SPEED);
  return p.name === '선우' ? [mix(CLONE_UP)[0], L[0], S[0]] : [L[0], S[0], pick([L[1], S[1]])];
}

// ---------- 속성 효과 ----------
const SAFE_ACT = /fake|fall|awaken|nirvana|furious|mutate|enter|strip/;
function elemHurt(e, d, dir) { // 연타와 타격 정지 없이 피해만 준다
  if (e.dead || e.st === 'wind' && SAFE_ACT.test(e.act)) return; e.hp -= d; e.flash = Math.max(e.flash, .04);
  if (e.hp <= 0) { if (e.E.phase2 && (e.lv || 1) < (e.E.phases || 3)) phaseOut(e); else kill(e, { kx: 260, ky: 320 }, dir || 1); }
}
function applyElem(p, e, d) {
  const el = p.elem; if (!el || e.dead) return; const y = e.y + 90 * e.sc;
  if (el === 'bolt' && !(p.boltT > G.time)) {
    p.boltT = G.time + .2; Snd.play('metal'); G.white = Math.max(G.white, .025); G.bolts.push({ x1: e.x + rnd(-60, 60), y1: FY + e.z - 430, x2: e.x, y2: FY + e.z - y, t: .2, w: 1.5 }); bits(8, e.x, y, e.z, rnd(-1, 1), 420, 'spark', '#ffe14a');
    let from = e; const near = G.foes.filter(f => f !== e && Math.abs(f.x - e.x) < 330).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x)).slice(0, 3); elemHurt(e, d * .38, p.face);
    for (const f of near) { G.bolts.push({ x1: from.x, y1: FY + from.z - 80 * from.sc, x2: f.x, y2: FY + f.z - 80 * f.sc, t: .2, w: 1 }); bits(6, f.x, 80 * f.sc, f.z, rnd(-1, 1), 320, 'spark', '#ffe14a'); if (f.st === 'idle' && f.k !== 'boss') { f.st = 'hurt'; f.t = .4; f.vx = 0; } from = f; elemHurt(f, d * .6, p.face); }
  }
  if (el === 'fire') { if (!(e.burn > 0)) e.bt = .25; e.burn = 4; e.bd = Math.max((e.bd || 0) * .92, d * .42); bits(5, e.x, y, e.z, p.face, 260, 'fire', ['#ff5a1f', '#ffc917']); }
  if (el === 'ice') {
    e.chill = 2.6; e.ice = (e.ice || 0) + 1; bits(4, e.x, y, e.z, p.face, 260, 'chip', ['#7fe0ff', '#fff']); if (e.froze > 0) elemHurt(e, d * .5, p.face); else elemHurt(e, d * .16, p.face);
    const need = e.k === 'boss' ? 9 : 3; if (e.ice >= need && !(e.froze > 0) && !(e.iceT > G.time) && !e.dead && !(e.st === 'wind' && SAFE_ACT.test(e.act))) { e.ice = 0; e.froze = e.k === 'boss' ? .9 : 1.8; e.iceT = G.time + (e.k === 'boss' ? 5 : 1); word('꽁꽁!', e.x, y + 50, e.z, 1); Snd.play('break'); bits(16, e.x, y, e.z, rnd(-1, 1), 360, 'chip', ['#7fe0ff', '#fff']); }
  }
}
function elemTime(e, dt) { // 화상 피해와, 얼음으로 느려진 시간
  if (e.burn > 0) { e.burn -= dt; if (Math.random() < dt * 26) bits(1, e.x + rnd(-20, 20) * e.sc, rnd(20, 130) * e.sc + e.y, e.z + 1, rnd(-1, 1), 70, 'fire', ['#ff5a1f', '#ffc917']); if ((e.bt -= dt) <= 0) { e.bt = .3; elemHurt(e, e.bd * .3, Math.sign(e.x - G.p.x)); } }
  if (e.dead) return 0; if (e.st === 'wind' && SAFE_ACT.test(e.act)) { e.froze = 0; return dt; }
  if (e.froze > 0) { e.froze -= dt; return e.y > 0 ? dt : 0; } if (e.chill > 0) { e.chill -= dt; return dt * (e.k === 'boss' ? .74 : .5); } return dt;
}
function zig(x1, y1, x2, y2, n, amp) { g.beginPath(); g.moveTo(x1, y1); for (let i = 1; i < n; i++) { const u = i / n; g.lineTo(x1 + (x2 - x1) * u + rnd(-amp, amp), y1 + (y2 - y1) * u + rnd(-amp, amp)); } g.lineTo(x2, y2); }
function drawBolts() { g.lineJoin = 'round'; for (const b of G.bolts) { b.t -= .016; for (const [w, c] of [[15, INK], [10, '#ffc917'], [4, '#fff']]) { const s = Math.max(0, b.t / .2) * b.w; g.lineWidth = w * s; g.strokeStyle = c; zig(b.x1, b.y1, b.x2, b.y2, 7, 17); g.stroke(); } } G.bolts = G.bolts.filter(b => b.t > 0); }
function elemLimbs(P, p) { // 주먹이나 발에 깃든 속성
  const el = p.elem; if (!el) return; const E = ELEM[el], s = p.sc, T = G.time;
  for (const k of p.name === '강희' ? ['fF', 'fB'] : ['hF', 'hB']) {
    const o = P[k], r = 27 * s, v = g.createRadialGradient(o.x, o.y, 3, o.x, o.y, r); v.addColorStop(0, E.c); v.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = .75; g.fillStyle = v; g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round';
    if (el === 'fire') for (const [w, h, c] of [[11, 31, '#ff5a1f'], [6, 19, '#ffc917']]) { const q = Math.sin(T * 22 + o.x) * 4; g.fillStyle = c; g.beginPath(); g.moveTo(o.x - w * s, o.y - 2); g.quadraticCurveTo(o.x - w * s, o.y - h * .6 * s, o.x + q * s, o.y - h * s); g.quadraticCurveTo(o.x + w * s, o.y - h * .6 * s, o.x + w * s, o.y - 2); g.closePath(); g.fill(); if (w > 8) g.stroke(); }
    if (el === 'ice') for (let i = 0; i < 5; i++) { const a = -2.6 + i * .52, l = (17 + i % 2 * 7) * s; g.fillStyle = i % 2 ? '#fff' : '#7fe0ff'; g.beginPath(); g.moveTo(o.x + Math.cos(a - .28) * 8 * s, o.y + Math.sin(a - .28) * 8 * s); g.lineTo(o.x + Math.cos(a) * l, o.y + Math.sin(a) * l); g.lineTo(o.x + Math.cos(a + .28) * 8 * s, o.y + Math.sin(a + .28) * 8 * s); g.closePath(); g.fill(); g.stroke(); }
    if (el === 'bolt') for (let i = 0; i < 3; i++) { const a = rnd(0, 6.3), R = rnd(17, 29) * s; for (const [w, c] of [[5, INK], [2.8, i ? '#ffe14a' : '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(a + .4) * R * .55, o.y + Math.sin(a + .4) * R * .55); g.lineTo(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R); g.stroke(); } }
  }
}
function elemOn(e) { // 얼어붙은 적
  if (!(e.froze > 0) && !(e.chill > 0)) return; const w = 34 * e.sc * Math.sqrt(e.look.fat || 1), h = 150 * e.sc, y = -e.y;
  if (e.froze > 0) { g.globalAlpha = .62; g.fillStyle = '#a9ebff'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of [[-1, 0], [-1.25, -.35], [-.95, -.8], [-.35, -1.04], [.3, -.96], [1.02, -.84], [1.2, -.3], [.98, 0]]) g.lineTo(e.x + a * w, y + b * h); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .9; g.beginPath(); g.moveTo(e.x - w * .6, y - h * .7); g.lineTo(e.x - w * .2, y - h * .85); g.moveTo(e.x - w * .7, y - h * .5); g.lineTo(e.x - w * .1, y - h * .72); g.stroke(); g.globalAlpha = 1; }
  else { g.globalAlpha = .55; g.fillStyle = '#7fe0ff'; g.beginPath(); g.ellipse(e.x, 1 - e.y, w * 1.4, 8 * e.sc, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
}
