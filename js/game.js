// ===== 게임 본체 =====
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d');
const W = 1700, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT = '"Black Han Sans","Noto Sans KR",sans-serif';
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bk_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('bk_' + k, JSON.stringify(v)); } catch (e) {} } };
let VW, VH, FY, SC, back, theme = 0, blood = store.get('blood', true), names = [], G;
const keys = {}, stick = { x: 0, y: 0 };

function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), tall = h > w * 1.05;
  if (!w || !h) return;
  SC = tall ? w / 560 : h / 605; VW = w / SC; VH = h / SC; FY = tall ? VH * .46 : VH - 283;
  cv.width = w * d; cv.height = h * d; SC *= d; paint();
}
function paint() { back = buildBackdrop(THEMES[theme], W, FY, VH, Math.min(SC, 1.6), theme + 3, STAGES[theme].sign); }

// ---------- 생성 ----------
function fighter(o) {
  return Object.assign({ y: 0, vx: 0, vy: 0, vz: 0, face: 1, sc: 1, st: 'idle', t: 0, ph: 0, rot: 0, spin: 0, flash: 0, inv: 0, pose: [...POSE.idle], poise: 0 }, o);
}
function newGame(demo) {
  const H = HEROES[demo ? Math.random() * HEROES.length | 0 : hero];
  G = {
    demo, mode: 'play', time: 0, wave: 0, queue: [], foes: [], props: [], items: [], ball: null, bolts: [], picks: 0, clones: [], corpse: null, imp: null, zones: [], intro: null, shots: [], dolls: [], fx: [], words: [], splats: [], rings: [],
    stop: 0, slow: 0, shake: 0, zoom: 1, white: 0, combo: 0, comboT: 0, maxCombo: 0, score: 0, ko: 0, broke: 0, cam: W / 2, spawnT: 0, clear: 0, banner: null, taken: {},
    p: fighter({ hero: 1, x: W / 2, z: DEP / 2, hp: H.hp, max: H.hp, name: H.name, ult: H.ult, ultName: H.ultName, sc: H.name === '선우' ? 1.07 : 1, rage: 0, fist: H.fist, leg: H.leg, bowl: 1, boom: 0, leech: 0, elem: null, tough: 1, regen: 0, drain: 0, aspd: 1, dashRage: 0, clN: 2, clDmg: CLONE.dmg, clT: CLONE.time, anger: H.anger || 1, spd: H.spd, dashCd: .55, cd: 0, reach: 1, dur: 0, weapon: null, uses: 0, buf: null, bufT: 0,
      look: { ...H.look } }),
  };
  nextWave();
}
function nextWave() {
  const n = ++G.wave, R = ROUNDS[n - 1], st = STAGES[R.s], boss = R.bosses ? force || pick(R.bosses) : R.boss, q = G.queue = [];
  if (R.s !== theme) { theme = R.s; paint(); G.corpse = null; G.splats = []; G.props = []; }
  G.boss = boss; G.place = boss && !st.final ? st.n + ' 보스전' : st.n;
  const add = (k, c) => { while (c-- > 0) q.push(k); };
  add('grunt', 3 + Math.min(n, 9)); if (n > 1) add('runner', Math.min(1 + n / 2 | 0, 7)); if (n > 2) add('thrower', Math.min(n / 2 | 0, 5)); if (n > 3) add('tank', Math.min((n - 1) / 3 | 0, 5));
  if (boss) q.length = st.only ? 0 : Math.ceil(q.length * .4);
  q.sort(() => Math.random() - .5); if (!boss && n > 1) q.push(q.shift()); if (st.final) q.length = Math.min(q.length, 3);
  const D = st.final ? 'printer' : 'desk', kinds = ['vending', D, 'barrel', D, D]; G.props = G.props.filter(p => p.hp > 0);
  while (G.props.length < 6) {
    let x, tries = 0; do x = rnd(90, W - 90); while (tries++ < 30 && (Math.abs(x - G.p.x) < 130 || G.props.some(p => Math.abs(p.x - x) < 130)));
    const k = G.props.some(p => p.k === 'vending') ? pick(kinds.slice(1)) : 'vending', hp = { vending: 60, printer: 24, desk: 24, barrel: 18 }[k];
    G.props.push({ k, x, z: k === 'vending' ? 4 : rnd(20, DEP - 10), hp, max: hp, shake: 0, fuse: 0 });
  }
  G.spawnT = G.demo ? 0 : 1; G.clear = 0;
  G.zones = []; G.shots = []; Snd.boss = !!boss; Snd.fast = false; G.dark = 0;
  if (boss && !G.demo) saveCheck(boss);
  if (boss && R.cut) { spawn('boss'); const e = G.foes.at(-1), c = STAGES[R.s].boss; if (G.skipCut) G.intro = { t: 2.7, boss: e, tag: boss.tag, line: boss.line }; else { if (!G.corpse) makeCorpse(fighter({ sc: 1.55, look: { kind: c.kind, beast: 1 } }), G.p.x + 230, 60); e.x = clamp(G.corpse.x + (G.corpse.x > W / 2 ? -1 : 1) * 760, 20, W - 20); e.z = G.corpse.z; e.fk = 0; e.st = 'wind'; e.act = 'enter'; e.t = e.tw = ACT.enter.w; } }
  else if (boss) { spawn('boss'); if (!G.demo) G.intro = { t: 2.7, boss: G.foes.at(-1), tag: boss.tag, line: boss.line }; }
  else if (!G.demo) G.banner = { a: boss ? boss.name : st.n, b: boss ? (st.final ? '교무실 최종 보스' : st.n + ' 보스') : `${q.length}명이 몰려온다`, t: 1.7, boss };
  if (boss && !G.demo) Snd.play('boom');
}
function spawn(k) {
  const E = k === 'boss' ? { ...ENEMIES.boss, ...G.boss } : ENEMIES[k], n = G.wave - ROUNDS.slice(0, G.wave - 1).filter(r => STAGES[r.s].only).length, hp = Math.round(E.hp * (1 + (n - 1) * .13)), p = G.p;
  const half = VW / 2 + 60; let side = Math.random() < .5 ? -1 : 1, x = clamp(G.cam + side * half, 20, W - 20); if (Math.abs(x - p.x) < 240) x = clamp(G.cam - side * half, 20, W - 20);
  const shade = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * .68).toString(16).padStart(2, '0')).join('');
  G.foes.push(fighter({ k, E, x, z: rnd(8, DEP), hp, max: hp, sc: E.scale, poise: E.poise, d: E.d * (1 + (n - 1) * .07), cool: rnd(.3, 1.1), ph: rnd(0, 6), orbit: rnd(0, 6), name: k === 'boss' ? E.name : pick(names.length ? names : NAMES), id: Math.random(),
    look: { body: E.body, dark: shade(E.body), skin: E.skin, legs: E.legs, hair: k === 'runner' ? '#7a2fa0' : k === 'thrower' ? '#3f6b2a' : INK, robot: E.robot, band: E.robot ? '#e5261f' : null, kind: E.kind, fat: E.fat, horn: k === 'tank', card: E.card, calm: E.kind === 'monk', shoe: k === 'boss' ? E.shoe || '#fff' : null, tie: k === 'runner' || k === 'boss' ? null : '#ffb01f' } }));
}

// ---------- 효과 ----------
const shake = v => { if (!calm) G.shake = Math.max(G.shake, v); };
function word(t, x, y, z, big) { if (big && G.ball && !/슈/.test(t)) big = 0; G.words.push({ t, x, y, z, big, life: big ? .6 : .42, max: big ? .6 : .42, r: rnd(-.25, .25), s: rnd(0, 6), c: big ? pick(['#ffc917', '#ff5a1f']) : PAPER }); if (G.words.length > 14) G.words.shift(); const L = G.words.filter(w => w.big); if (L.length > 4) G.words.splice(G.words.indexOf(L[0]), 1); }
function bits(n, x, y, z, dir, pow, type, col) {
  if (G.fx.length > 340) n = Math.min(n, 3);
  while (n-- > 0) { const a = rnd(-1.25, .45), v = rnd(.25, 1) * pow; G.fx.push({ x, y, z: z + rnd(-6, 6), vx: Math.cos(a) * v * dir + rnd(-60, 60), vy: -Math.sin(a) * v + rnd(0, 120), r: rnd(2, 7), life: rnd(.5, 1.2), type, col: Array.isArray(col) ? pick(col) : col, a: rnd(0, 6), w: rnd(-14, 14) }); }
}
function bleed(n, x, y, z, dir, pow) { if (blood) bits(n, x, y, z, dir, pow, 'blood', ['#d4120c', '#a90b08', '#e5261f']); else bits(n, x, y, z, dir, pow, 'star', ['#ffc917', '#fff', '#ff5a1f']); }
function splat(x, z, r) { if (!blood) return; G.splats.push({ x, z, r, s: rnd(0, 9), c: pick(['#c4120c', '#a90b08']) }); if (G.splats.length > 170) G.splats.shift(); }
function ring(x, z, r, c) { G.rings.push({ x, z, r, c, t: 0 }); }

function doll(e, vx, vy) {        // 쓰러진 몸을 관절 물리로 전환
  const P = skeleton(e), a = {};
  for (const k in P) { const hi = clamp(-P[k].y / 100, 0, 1.4); a[k] = { x: P[k].x, y: Math.min(P[k].y, -4), vx: vx * (.45 + hi * .75) + rnd(-90, 90), vy: -vy * (.5 + hi * .6) + rnd(-90, 90) }; }
  G.dolls.push({ P: a, z: e.z, e, life: 3.4, trail: .8, hitIds: {}, bowl: 1 }); if (G.dolls.length > 14) G.dolls.shift();
}
function stepDoll(d, dt) {
  d.life -= dt; d.trail -= dt; const s = d.e.sc;
  for (const k in d.P) {
    const p = d.P[k]; p.ox = p.x; p.oy = p.y; p.vy += 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = 0; i < 6; i++) {
    for (const [a, b, l] of LINKS) { const A = d.P[a], B = d.P[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, m = (L - l * s) / L / 2; A.x += dx * m; A.y += dy * m; B.x -= dx * m; B.y -= dy * m; }
    const H = d.P.hd, U = d.P.hp, dx = U.x - H.x, dy = U.y - H.y, L = Math.hypot(dx, dy) || 1; if (L < 58 * s) { const m = (L - 58 * s) / L / 2; H.x += dx * m; H.y += dy * m; U.x -= dx * m; U.y -= dy * m; }
    for (const k in d.P) { const p = d.P[k], f = k === 'hd' ? -17 * s : k === 'hp' || k === 'nk' ? -10 * s : -5 * s; if (p.y > f) p.y = f; p.x = clamp(p.x, 8, W - 8); }
  }
  for (const k in d.P) {
    const p = d.P[k], wall = p.x <= 8 || p.x >= W - 8, land = p.y >= (k === 'hd' ? -18 : -11) * s, iv = p.vy, ix = p.vx;
    p.vx = (p.x - p.ox) / dt; p.vy = (p.y - p.oy) / dt; const m = Math.hypot(p.vx, p.vy); if (m > 1700) { p.vx *= 1700 / m; p.vy *= 1700 / m; }
    if (land) { p.vx *= Math.exp(-7 * dt); if (iv > 260) p.vy = -iv * .32; }
    if (wall) { p.vx = -ix * .45; if (k === 'hp' && Math.abs(ix) > 450) { thud(p.x, p.y, d.z, ix); } }
  }
  const h = d.P.hp;
  if (d.trail > 0 && blood && Math.random() < dt * 38) bits(1, h.x, -h.y, d.z, 0, 60, 'blood', '#c4120c');
  if (d.bowl && Math.abs(h.vx) > 330) bowl(h.x, -h.y, d.z, h.vx, d.hitIds); else if (d.life < 2.7) d.bowl = 0;
}
function thud(x, y, z, vx) { shake(12); Snd.play('break'); word('쾅!', x, -y, z, 1); bleed(8, x, -y, z, -Math.sign(vx), 300); }
function bowl(x, y, z, vx, ids) { // 날아가는 몸이 다른 적을 친다
  for (const e of G.foes) if (!ids[e.id] && e.st !== 'air' && Math.abs(e.x - x) < 46 * e.sc && Math.abs(e.z - z) < 34 && y < 130) {
    ids[e.id] = 1; damage(e, { d: 16 * G.p.bowl, kx: Math.abs(vx) * .75, ky: 300, stop: .05, word: '우당탕', heavy: 1 }, Math.sign(vx));
  }
  for (const p of G.props) if (p.hp > 0 && !ids[p.x] && Math.abs(p.x - x) < 42 && Math.abs(p.z - z) < 36 && y < 120) { ids[p.x] = 1; hitProp(p, 40, Math.sign(vx)); }
}

// ---------- 타격 ----------
function damage(e, m, dir, src) {
  const p = G.p, hero = e.hero; if (e.dead) return;
  if (hero) {
    m = { ...m, d: m.d * e.tough };
    if (e.inv > 0) { if (e.st === 'dash' && !e.perfect) { e.perfect = 1; G.slow = .7; e.rage = Math.min(100, e.rage + 14 * p.anger); word('회피!', e.x, 120, e.z); Snd.play('dodge'); } return; }
    if (e.giant > 0) { if (!G.demo) e.hp -= m.d * (G.boss && G.boss.phase2 ? GIANT.bossGuard : GIANT.guard); e.flash = .06; e.inv = .4; shake(4); Snd.play('hit'); bleed(4, e.x, 130, e.z, dir, 200); if (e.hp > 0) return; m = { ...m, d: 0 }; }
    if (!G.demo) e.hp -= m.d; e.flash = .1; e.inv = .55; e.rage = Math.min(100, e.rage + m.d * 1.1 * p.anger); G.combo = 0; e.atk = null;
    G.stop = .07; shake(8); Snd.play('hurt'); bleed(9, e.x, 80, e.z, dir, 260); word('윽', e.x, 95, e.z);
    if (e.hp <= 0) { e.dead = 1; doll(e, dir * 620, 420); G.slow = 1.6; Snd.play('boom'); Snd.playing = false; setTimeout((G0 => () => { if (G === G0) gameOver(); })(G), 1900); return; }
    if (m.kx > 300) { e.st = 'air'; e.vx = dir * m.kx * .7; e.vy = 300; e.y = 1; e.rot = 0; e.spin = -dir * 5; e.inv = 1.2; } else { e.st = 'hurt'; e.t = .22; e.vx = dir * 170; }
    return;
  }
  if (e.st === 'wind' && /fake|nirvana|mutate|enter|strip/.test(e.act)) return;
  if (e.st === 'wind' && /awaken|fall|furious/.test(e.act)) { Snd.play('metal'); bits(4, e.x, 100, e.z, -dir, 300, 'spark', '#fff'); return; }
  G.combo++; G.comboT = 2.2; G.maxCombo = Math.max(G.maxCombo, G.combo);
  const mul = 1 + Math.min(G.combo, 60) * .01, dm = m.d * mul * rnd(.92, 1.08), hy = e.y + (m.kx > 700 ? 62 : 88) * e.sc;
  e.hp -= dm; if (p.drain && !p.dead) p.hp = Math.min(p.max, p.hp + dm * p.drain); e.flash = .075; p.rage = Math.min(100, p.rage + (m.heavy ? 3.4 : 2.1) * p.anger);
  G.stop = Math.max(G.stop, m.stop || .05); shake(m.heavy ? 11 : 4);
  Snd.play(m.weapon ? 'metal' : m.heavy ? 'heavy' : 'hit');
  gore(e, m.heavy ? 20 : 8, e.x - dir * 6, hy, e.z, dir, m.heavy ? 560 : 330); bits(m.heavy ? 6 : 3, e.x, hy, e.z, dir, 500, 'spark', '#fff');
  word(m.word + (m.heavy ? '!' : ''), e.x + rnd(-10, 22) * dir, hy + rnd(5, 40), e.z, m.heavy);
  e.face = -dir || 1;
  if (e.hp <= 0 && e.E.phase2 && (e.lv || 1) < (e.E.phases || 3)) return phaseOut(e);
  if (e.hp <= 0) return kill(e, m, dir);
  e.poise -= m.d * (m.heavy ? 1.5 : 1);
  if (e.poise > 0 || e.armor > 0) return;
  e.poise = e.E.poise; const big = e.k === 'boss' ? .35 : e.k === 'tank' ? .7 : 1;
  if (e.k !== 'boss' && (m.ky > 100 || e.st === 'air')) { e.st = 'air'; e.y = Math.max(e.y, 2); e.vx = dir * (m.kx || 60) * big; e.vy = Math.max(m.ky, 270) * (big < 1 ? .85 : 1); e.spin = dir * rnd(4, 8) * (m.kx > 300 ? 1.5 : .6); e.ids = { [e.id]: 1 }; }
  else { if (e.k === 'boss') { e.armor = 3.2; e.aim = 0; } e.st = 'hurt'; e.t = e.k === 'boss' ? .6 : .34; e.vx = dir * m.kx * 2.2 * big; }
}
function kill(e, m, dir) {
  const p = G.p; e.dead = 1; G.ko++; G.score += Math.round(e.E.pts * (1 + G.combo * .1));
  if (e.look.beast) popGlutton(e, dir); else if (e.look.kind === 'king') implode(e, dir); else if (e.look.kind === 'monk') ascend(e); else doll(e, dir * Math.max(m.kx || 0, 300) * 1.15, Math.max(m.ky || 0, 240) * 1.05);
  gore(e, e.k === 'boss' ? 70 : 24, e.x, e.y + 80 * e.sc, e.z, dir, 640); if (!/monk|mecha/.test(e.look.kind)) splat(e.x + dir * 30, e.z, rnd(16, 28) * e.sc);
  if (p.leech) p.hp = Math.min(p.max, p.hp + p.leech);
  if (p.boom && !m.boom) setTimeout(((G0, x, z) => () => { if (G === G0) explode(x, z, 95 + p.boom * 25, 16 + p.boom * 14, 1); })(G, e.x, e.z), 130);
  if (Math.random() < .07) G.items.push({ k: 'coffee', x: e.x, z: e.z, y: 60, t: 0 });
  G.foes = G.foes.filter(f => f !== e);
  if (e.look.kind === 'mecha') { const G0 = G; for (let i = 0; i < 7; i++) setTimeout(() => { if (G === G0) explode(clamp(e.x + rnd(-150, 150), 0, W), clamp(e.z + rnd(-40, 40), 5, DEP), 120, 10, 1); }, i * 210); }
  if (e.k === 'boss' && !STAGES[theme].final) { p.hp = p.max; word('체력 완전 회복!', p.x, 170, p.z, 1); Snd.play('pick'); bits(26, p.x, 60, p.z, 1, 260, 'fire', ['#7dffa0', '#fff']); bits(26, p.x, 60, p.z, -1, 260, 'fire', ['#7dffa0', '#fff']); }
  if (e.k === 'boss') { G.zones = []; G.shots = []; G.white = .25; G.slow = 1.4; shake(26); G.items.push({ k: 'coffee', x: e.x, z: e.z, y: 60, t: 0 }); for (const f of [...G.foes]) damage(f, { d: 999, kx: 500, ky: 500, word: '펑', heavy: 1, boom: 1 }, Math.sign(f.x - e.x) || 1); }
  else if (!G.foes.length && !G.queue.length) { G.slow = 1.1; G.stop = .2; shake(18); G.focus = 1; }
}
function explode(x, z, r, d, soft) {
  Snd.play('boom'); shake(soft ? 10 : 22); ring(x, z, r, '#ff5a1f'); word('펑!', x, 70, z, 1); bits(soft ? 14 : 34, x, 40, z, 1, 620, 'fire', ['#ffc917', '#ff5a1f', '#fff']); bits(soft ? 8 : 20, x, 40, z, -1, 620, 'fire', ['#ffc917', '#ff5a1f', INK]);
  for (const e of [...G.foes]) if (Math.hypot(e.x - x, (e.z - z) * 1.6) < r) damage(e, { d, kx: 560, ky: 520, stop: .03, word: '펑', heavy: 1, boom: 1 }, Math.sign(e.x - x) || 1);
  if (!soft) { for (const p of G.props) if (p.hp > 0 && Math.abs(p.x - x) < r) hitProp(p, 50, Math.sign(p.x - x) || 1); if (Math.hypot(G.p.x - x, (G.p.z - z) * 1.6) < r * .6) damage(G.p, { d: 12, kx: 420 }, Math.sign(G.p.x - x) || 1); }
  for (const q of G.dolls) if (Math.abs(q.P.hp.x - x) < r) for (const k in q.P) { q.P[k].vx += Math.sign(q.P.hp.x - x) * 500; q.P[k].vy -= 600; }
}
function hitProp(p, d, dir) {
  if (p.hp <= 0 || p.fuse > 0) return; p.hp -= d; p.shake = .2; Snd.play('hit'); shake(4); bits(4, p.x, 60, p.z, dir, 300, 'chip', '#fff');
  if (p.hp > 0) return; G.broke++; G.score += 50;
  if (p.k === 'barrel') { p.fuse = .14; p.hp = .01; return; }
  smash(p, dir);
}
function smash(p, dir) {
  p.hp = 0; Snd.play('break'); shake(11); G.stop = Math.max(G.stop, .07); word('와장창', p.x, 90, p.z, 1);
  bits(26, p.x, 60, p.z, dir, 560, 'chip', p.k === 'vending' ? ['#e5261f', '#bfeaf0', '#ffc917', INK] : [PAPER, '#b06b35', '#cfc3a9', INK]); if (p.k !== 'vending') bits(12, p.x, 80, p.z, dir, 380, 'paper', '#fff');
  G.items.push({ k: p.k === 'vending' ? 'coffee' : pick(['bat', 'pan', 'keyboard', 'bat']), x: clamp(p.x + dir * 30, 30, W - 30), z: clamp(p.z, 12, DEP), y: 80, t: 0 });
}
function strike(p, m) {           // 플레이어 공격 판정
  const kick = m.pose === 'kick' || m.pose === 'knee', B = p.giant > 0, R = m.reach * p.reach * (B ? GIANT.reach : 1), hit = { ...m, heavy: m.heavy || B, stop: m.stop + (B ? .03 : 0), kx: 0, d: (B ? GIANT.dmg : 1) * m.d * (kick ? p.leg : p.fist), ky: B ? Math.max(m.ky, 240) : m.ky }; hit.kx = m.kx * (kick ? Math.sqrt(p.leg) : 1) + (B ? 330 : 0); let any = 0;
  for (const e of [...G.foes]) { const dx = (e.x - p.x) * p.face; if (!p.hits[e.id] && dx > -26 && dx < R + 14 * (e.sc - 1) * 3 && Math.abs(e.z - p.z) < (B ? 62 : 36) && e.y < (B ? 300 : 175)) { p.hits[e.id] = 1; any = 1; damage(e, hit, p.face); if (p.hero && p.elem && kick === (p.name === '강희')) applyElem(p, e, hit.d); } }
  for (const o of G.props) { const dx = (o.x - p.x) * p.face; if (o.hp > 0 && !p.hits[o.x] && dx > -20 && dx < R + 14 && Math.abs(o.z - p.z) < 40) { p.hits[o.x] = 1; any = 1; hitProp(o, hit.d, p.face); } }
  for (const s of G.shots) { const dx = (s.x - p.x) * p.face; if (!s.mine && dx > -20 && dx < R + 40 && Math.abs(s.z - p.z) < 40) { s.mine = 1; s.vx = p.face * 900; s.life = 2; any = 1; word('반사!', s.x, 90, s.z, 1); Snd.play('heavy'); G.stop = .08; } }
  if (m.heavy) for (const q of G.dolls) { const h = q.P.hp, dx = (h.x - p.x) * p.face; if (!p.hits[q.e.id] && dx > -30 && dx < R && Math.abs(q.z - p.z) < 40 && q.life < 3.1) { p.hits[q.e.id] = 1; q.life = Math.max(q.life, 1.8); q.bowl = 1; q.hitIds = {}; any = 1; for (const k in q.P) { q.P[k].vx = p.face * m.kx * rnd(.7, 1.1); q.P[k].vy = -Math.max(300, m.ky) * rnd(.8, 1.2); } bleed(8, h.x, -h.y, q.z, p.face, 400); Snd.play('hit'); } }
  if (any && B && GIANT.splash && !p.wUsed) { // 거인 주먹 충격파
    p.wUsed = 1; const x = p.x + p.face * R * .7; Snd.play('boom'); shake(16); ring(x, p.z, 230, '#ff5a1f'); ring(x, p.z, 140, '#ffc917'); bits(12, x, 10, p.z, 1, 520, 'fire', ['#ff5a1f', '#ffc917']); bits(12, x, 10, p.z, -1, 520, 'fire', ['#ff5a1f', '#ffc917']);
    for (const e of [...G.foes]) if (!p.hits[e.id] && Math.abs(e.x - x) < 240) { p.hits[e.id] = 1; damage(e, { d: hit.d * GIANT.splash, kx: 420, ky: 420, stop: .02, word: '쾅', heavy: 1 }, Math.sign(e.x - p.x) || 1); }
  }
  if (any && m.weapon && !p.wUsed) { p.wUsed = 1; if (--p.uses <= 0) { bits(10, p.x + p.face * 80, 80, p.z, p.face, 400, 'chip', ['#b06b35', '#4b4a52', PAPER]); p.weapon = null; Snd.play('break'); } }
}
function rageBlast() {
  const p = G.p; p.rage = 0; p.st = 'rage'; p.t = .75; p.inv = 1.2; p.boomed = 0; p.atk = null; startUlt(p); G.slow = .35; G.banner = { a: p.ultName, b: '', t: .8, rage: 1 }; Snd.play('boom');
}

// ---------- 플레이어 ----------
function press(k) { if (!G || G.mode !== 'play' || G.demo) return; if (G.intro) { if (G.intro.t < 2) G.intro.t = Math.min(G.intro.t, .16); return; } G.p.buf = k; G.p.bufT = .24; }
function autopilot(p) {          // 제목 화면 시연
  const e = G.foes.reduce((a, b) => !a || Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a, null); if (!e) return [Math.sign(W / 2 - p.x) * (Math.abs(W / 2 - p.x) > 20), 0];
  const dx = e.x - p.x, dz = e.z - p.z;
  if (Math.abs(dx) < 80 && Math.abs(dz) < 26) { if (!p.atk) p.face = Math.sign(dx) || 1; if (p.rage >= 100) { p.buf = 'rage'; } else p.buf = Math.random() < .12 ? 'kick' : 'punch'; p.bufT = .1; return [0, 0]; }
  return [Math.abs(dx) > 65 ? Math.sign(dx) : 0, Math.abs(dz) > 12 ? Math.sign(dz) : 0];
}
function startMove(p, k) { p.atk = MOVES[k]; p.st = 'atk'; p.t = 0; p.hits = {}; p.wUsed = 0; p.stepped = 0; }
function stepHero(p, dt) {
  if (p.dead) return;
  if (p.regen) p.hp = Math.min(p.max, p.hp + p.regen * dt);
  stepGiant(p, dt);
  let mx = 0, mz = 0;
  if (G.demo) [mx, mz] = autopilot(p);
  else { mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + stick.x; mz = (keys.down ? 1 : 0) - (keys.up ? 1 : 0) + stick.y; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } }
  p.inv -= dt; p.cd -= dt; p.bufT -= dt; if (p.bufT < 0) p.buf = null;
  const free = p.st === 'idle', rec = p.st === 'atk' && p.t > p.atk.w + p.atk.a, B = p.buf;
  if (B === 'rage' && p.rage >= 100 && p.st !== 'air' && p.st !== 'rage') { p.buf = null; rageBlast(); }
  else if (B === 'dash' && p.cd <= 0 && (free || p.st === 'atk')) { p.buf = null; p.st = 'dash'; p.t = .24; p.inv = .3; p.perfect = 0; p.cd = p.dashCd; p.rage = Math.min(100, p.rage + (p.giant > 0 || p.cl > 0 ? 0 : p.dashRage)); p.atk = null; const l = Math.hypot(mx, mz) || 1; p.vx = (mx || mz ? mx / l : p.face) * 760; p.vz = mz / l * 520; if (mx) p.face = Math.sign(mx); Snd.play('whoosh'); bits(6, p.x, 5, p.z, -p.face, 160, 'dust', PAPER); }
  else if ((B === 'punch' || B === 'kick') && p.st === 'dash') { p.buf = null; startMove(p, 'knee'); }
  else if ((B === 'punch' || B === 'kick') && (free || rec)) {
    p.buf = null; if (mx) p.face = Math.sign(mx);
    if (B === 'kick') startMove(p, 'kick'); else if (p.weapon) startMove(p, 'swing'); else startMove(p, (rec || G.time - p.last < .3) && p.chain ? p.chain : 'jab');
  }
  let want = 'idle', rate = 15;
  if (p.st === 'idle') {
    p.x += mx * PLAYER.speed * p.spd * dt; p.z += mz * PLAYER.speed * .78 * p.spd * dt; if (Math.abs(mx) > .15) p.face = Math.sign(mx);
    const v = Math.hypot(mx, mz); p.vx = mx * 200; if (v > .1) { p.ph += dt * 13 * p.spd; want = null; run(p, dt, 1); }
  } else if (p.st === 'atk') {
    const m = p.atk; p.t += dt * p.aspd;
    if (p.t < m.w) { want = m.wind; rate = 40; }
    else if (p.t < m.w + m.a) { if (!p.stepped) { p.stepped = 1; Snd.play('whoosh'); } want = m.pose; rate = 75; p.x += p.face * m.step * dt; strike(p, m); }
    else { want = m.pose; rate = 20; if (p.t > m.w + m.a + m.r * .5) want = 'idle'; if (p.t > m.w + m.a + m.r) { p.st = 'idle'; p.atk = null; } }
    p.chain = m.next; p.last = G.time;
  } else if (p.st === 'dash') { p.t -= dt; p.x += p.vx * dt; p.z += p.vz * dt; want = 'dash'; rate = 40; if (p.t <= 0) p.st = 'idle'; }
  else if (p.st === 'hurt') { p.t -= dt; p.x += p.vx * dt; want = 'hurt'; rate = 40; if (p.t <= 0) p.st = 'idle'; }
  else if (p.st === 'air') { fly(p, dt); want = 'air'; }
  else if (p.st === 'down') { p.t -= dt; want = 'air'; if (p.t <= 0) { p.st = 'idle'; p.rot = 0; } }
  else if (p.st === 'rage' && p.ult) [want, rate] = ultStep(p, dt);
  if (want === 'idle' && G.wave === ROUNDS.length && !G.foes.length && !G.queue.length) want = 'win';
  if (want) blend(p, want, rate, dt);
  p.x = clamp(p.x, 26, W - 26); p.z = clamp(p.z, 10, DEP);
  for (const o of G.props) if (o.hp > 0 && p.st !== 'dash' && Math.abs(o.z - p.z) < 13 && Math.abs(o.x - p.x) < 44) p.x = o.x + (Math.sign(p.x - o.x) || 1) * 44;
  for (const i of G.items) if (!i.got && i.t > .35 && Math.abs(i.x - p.x) < 44 && Math.abs(i.z - p.z) < 34) { i.got = 1; Snd.play('pick'); if (i.k === 'med') { p.hp = Math.min(p.max, p.hp + 45); word('회복 45', p.x, 120, p.z, 1); bits(16, p.x, 60, p.z, rnd(-1, 1), 240, 'fire', ['#7dffa0', '#fff']); } else if (i.k === 'coffee') { p.hp = Math.min(p.max, p.hp + 35); word('회복 35', p.x, 120, p.z); } else { p.weapon = i.k; p.uses = 12 + p.dur; word({ bat: '방망이', pan: '프라이팬', keyboard: '키보드' }[i.k], p.x, 120, p.z, 1); } }
}
function blend(e, name, rate, dt) { const q = POSE[name], k = 1 - Math.exp(-rate * dt); for (let i = 0; i < 10; i++) e.pose[i] += (q[i] - e.pose[i]) * k; if (name === 'idle') { e.ph += dt * 5; e.pose[0] += Math.sin(e.ph) * .004; e.pose[2] += Math.sin(e.ph) * .012; } }
function run(e, dt, hero) {
  const s = Math.sin(e.ph), c = Math.cos(e.ph), a = hero ? .95 : .62, k = 1 - Math.exp(-22 * dt), arm = hero && !G.p.weapon;
  const q = [hero ? .36 : .2, 0, arm ? -s * .9 : .7, arm ? -s * .9 + 1.5 : 2.2, arm ? s * .9 : .4, arm ? s * .9 + 1.5 : 2.1, s * a, s * a - .25 - Math.max(0, c) * 1.2, -s * a, -s * a - .25 - Math.max(0, -c) * 1.2];
  for (let i = 0; i < 10; i++) e.pose[i] += (q[i] - e.pose[i]) * k;
}
function fly(e, dt) {
  e.vy -= 1750 * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.rot += e.spin * dt; if (!e.rot) e.rot = .001;
  if ((e.x < 24 || e.x > W - 24) && Math.abs(e.vx) > 200) { thud(e.x, -e.y - 50, e.z, e.vx); e.x = clamp(e.x, 25, W - 25); e.vx *= -.5; e.spin *= -1; if (!e.hero) { e.hp -= 12; if (e.hp <= 0) return kill(e, { kx: 300, ky: 300 }, Math.sign(e.vx)); } }
  if (!e.hero && Math.abs(e.vx) > 300) bowl(e.x, e.y, e.z, e.vx, e.ids || (e.ids = {}));
  if (e.y <= 0) { e.y = 0; bits(5, e.x, 4, e.z, rnd(-1, 1), 180, 'dust', PAPER); if (e.vy < -430) { e.vy *= -.35; e.y = 1; e.vx *= .6; shake(5); Snd.play('hit'); } else { e.st = 'down'; e.t = e.hero ? .25 : rnd(.35, .6); e.rot = Math.sign(e.rot || 1) * 1.5; e.vx = 0; } }
}

// ---------- 적 ----------
function stepFoe(e, dt) {
  const p = G.p, E = e.E, dx = p.x - e.x, dz = p.z - e.z, ad = Math.abs(dx), near = ad < E.reach * .9 && Math.abs(dz) < 24; let want = 'idle', rate = 13;
  e.cool -= dt; e.armor = (e.armor || 0) - dt; e.dz = (e.dz || 0) - dt;
  if (e.k === 'boss' && !E.phase2 && !e.mad && e.hp < e.max * .5) goFurious(e);
  if (e.st === 'idle') {
    if (Math.abs(dx) > 4) e.face = Math.sign(dx);
    const busy = G.foes.filter(f => f.st === 'wind' || f.st === 'atk').length, lim = G.demo ? 1 : Math.min(1 + G.wave / 3 | 0, 3) + 1;
    let tx, tz = p.z;
    e.orbit += dt * .7;
    if (e.k === 'thrower') { tx = p.x - Math.sign(dx || 1) * 300; tz = p.z + Math.sin(e.orbit) * 14; }
    else if (busy < lim || near || e.k === 'boss') tx = p.x - Math.sign(dx || 1) * (E.reach - 20); else { tx = p.x - Math.sign(dx || 1) * (165 + Math.sin(e.orbit) * 45); tz = clamp(p.z + Math.sin(e.orbit * 1.7 + e.id * 6) * 70, 10, DEP); }
    tx = clamp(tx, 30, W - 30);
    const mx = tx - e.x, mz = tz - e.z, l = Math.hypot(mx, mz);
    if (l > 9) { const v = E.speed * Math.min(1, l / 30); e.x += mx / l * v * dt; e.z += mz / l * v * .7 * dt; e.ph += dt * v / 15 / e.sc; want = null; run(e, dt); }
    if (e.cool <= 0 && !p.dead) {
      let a = null;
      if (e.k === 'boss') { a = pick(E.moves.filter(m => m !== e.act && (ACT[m] ? ACT[m].ok(ad, e) : m === 'slam' ? ad < 190 : m === 'charge' ? ad > 170 : near))) || (near ? 'punch' : null); }
      else if (e.k === 'thrower') a = ad < 440 && ad > 90 && Math.abs(dz) < 26 && busy < lim + 1 ? 'throw' : near && ad < 70 ? 'punch' : null;
      else if (near && busy < lim) a = 'punch';
      if (a) { e.st = 'wind'; e.act = a; e.t = e.tw = (ACT[a] ? ACT[a].w : E.wind * (a === 'slam' ? 1.25 : 1)) * (e.lv === 3 ? .64 : e.p2 ? .76 : 1); e.tk = 0; e.done = 0; Snd.play('warn'); }
    }
  } else if (ACT[e.act] && (e.st === 'wind' || e.st === 'atk')) [want, rate] = bossAct(e, dt);
  else if (e.st === 'wind') { e.t -= dt; want = e.act === 'slam' ? 'slamW' : e.act === 'charge' ? 'crouch' : 'windE'; rate = 16; if (e.t > .15 && Math.abs(dx) > 4) e.face = Math.sign(dx); if (e.t <= 0) { e.st = 'atk'; e.t = e.act === 'charge' ? .85 : .2; } }
  else if (e.st === 'atk') {
    e.t -= dt; rate = 60; want = { punch: 'cross', slam: 'slam', charge: 'dash', throw: 'cross' }[e.act];
    if (e.act === 'punch') { e.x += e.face * 130 * dt; if (!e.done && (p.x - e.x) * e.face > -15 && (p.x - e.x) * e.face < E.reach + 8 && Math.abs(dz) < 26 && p.y < 60) { e.done = 1; damage(p, { d: e.d, kx: e.k === 'tank' || e.k === 'boss' ? 480 : 100 }, e.face); } }
    if (e.act === 'throw' && !e.done) { e.done = 1; Snd.play('whoosh'); for (const o of e.k === 'boss' ? [-44, 0, 44] : [0]) G.shots.push({ x: e.x + e.face * 30, z: clamp(e.z + o, 4, DEP), y: 82, vx: e.face * 430, d: e.k === 'boss' ? e.d * .6 : e.d, life: 2.4, r: o });  }
    if (e.act === 'slam' && !e.done) { e.done = 1; Snd.play('boom'); shake(18); ring(e.x, e.z, 210, INK); bits(24, e.x, 8, e.z, 1, 460, 'dust', PAPER); bits(24, e.x, 8, e.z, -1, 460, 'dust', PAPER); if (Math.hypot(dx, dz * 1.4) < 210) damage(p, { d: e.d, kx: 520 }, Math.sign(dx) || 1); }
    if (e.act === 'charge') { e.x += e.face * 690 * dt; if (Math.random() < dt * 40) bits(2, e.x, 5, e.z, -e.face, 200, 'dust', PAPER); if (!e.done && ad < 62 && Math.abs(dz) < 40) { const was = p.inv; damage(p, { d: e.d, kx: 620 }, e.face); if (was <= 0) e.done = 1; } if (e.x < 40 || e.x > W - 40) { e.st = 'hurt'; e.t = 1; e.vx = -e.face * 150; thud(e.x, -90, e.z, e.face * 500); } }
    if (e.t <= 0 && e.st === 'atk') { e.st = 'rec'; e.t = .32; }
  } else if (e.st === 'rec') { e.t -= dt; if (e.t <= 0) { e.st = 'idle'; e.cool = rnd(.7, 1.7) * (e.lv === 3 ? .1 : e.mad ? .12 : e.E.phases === 2 && e.p2 ? .36 : e.p2 ? .22 : e.k === 'boss' ? .3 : Math.max(.55, 1 - G.wave * .03)); } }
  else if (e.st === 'hurt') { e.t -= dt; e.x += e.vx * dt; e.vx *= Math.exp(-9 * dt); want = 'hurt'; rate = 45; if (e.t <= 0) { e.st = 'idle'; e.cool = Math.max(e.cool, .25); } }
  else if (e.st === 'air') { fly(e, dt); want = 'air'; if (e.dead) return; }
  else if (e.st === 'down') { e.t -= dt; want = 'air'; if (e.t <= 0) { e.st = 'idle'; e.rot = 0; e.pose = [...POSE.crouch]; e.cool = .4; } }
  if (e.look.lv3 && e.look.kind === 'monk' && (!want || want === 'idle')) want = 'lotus';
  if (want) blend(e, want, rate, dt); monkPose(e);
  if (e.st === 'idle') for (const f of G.foes) if (f !== e && f.st === 'idle') { const ax = e.x - f.x, az = (e.z - f.z) * 1.5, l = Math.hypot(ax, az); if (l < 52 && l > .1) { e.x += ax / l * 70 * dt; e.z += az / l * 50 * dt; } }
  e.x = clamp(e.x, 20, W - 20); e.z = clamp(e.z, 8, DEP);
}

// ---------- 진행 ----------
function update(raw) {
  if (G.intro) { if ((G.intro.t -= raw) <= 0) G.intro = null; return; }
  G.shake *= Math.exp(-9 * raw); G.white -= raw; for (const e of [G.p, ...G.foes]) e.flash -= raw;
  for (const w of G.words) w.life -= raw; G.words = G.words.filter(w => w.life > 0);
  if (G.banner && (G.banner.t -= raw) <= 0) G.banner = null;
  if (G.stop > 0) { G.stop -= raw; return; }
  let dt = raw; if (G.slow > 0) { G.slow -= raw; dt *= .28; }
  G.time += dt; Snd.heat = Math.min(1, G.combo / 25);
  if (!G.p.dead && (G.comboT -= dt) < 0) G.combo = 0;
  stepHero(G.p, dt); for (const e of [...G.foes]) if (!e.dead) { const d = elemTime(e, dt); if (d) stepFoe(e, d); }
  for (const d of G.dolls) stepDoll(d, dt); G.dolls = G.dolls.filter(d => d.life > 0);
  for (const o of G.props) { o.shake -= dt; if (o.fuse > 0 && (o.fuse -= dt) <= 0) { o.hp = 0; explode(o.x, o.z, 210, 60); } } G.props = G.props.filter(o => o.hp > 0);
  for (const i of G.items) { i.t += dt; i.y = Math.max(0, i.y - 260 * dt); } G.items = G.items.filter(i => !i.got && i.t < 25);
  stepZones(dt); stepHoles(dt); stepUlt(dt); stepClones(dt); dropMeds(dt);
  for (const s of G.shots) {
    s.x += s.vx * dt; s.life -= dt; if (s.vz) { s.z += s.vz * dt; if (s.z < 6 && s.vz < 0 || s.z > DEP && s.vz > 0) s.vz *= -1; } if (s.bn > 0 && !s.mine && Math.abs(s.x - G.cam) > VW / 2 - 16 && (s.x - G.cam) * s.vx > 0) { s.bn--; s.vx *= -1; Snd.play('hit'); } s.r += dt * 14;
    if (!s.mine) { if (Math.abs(s.x - G.p.x) < 24 && Math.abs(s.z - G.p.z) < 24 && !G.p.dead) { const safe = G.p.inv > 0; damage(G.p, { d: s.d, kx: 90 }, Math.sign(s.vx)); if (!safe) s.life = 0; } }
    else for (const e of [...G.foes]) if (s.life > 0 && Math.abs(s.x - e.x) < 30 && Math.abs(s.z - e.z) < 44) { s.life = 0; damage(e, { d: 45, kx: 600, ky: 330, stop: .1, word: '되돌려!', heavy: 1 }, Math.sign(s.vx)); }
  } G.shots = G.shots.filter(s => s.life > 0);
  for (const f of G.fx) { f.life -= dt; f.vy -= (f.type === 'paper' ? 220 : f.type === 'dust' ? 90 : 1300) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; if (f.type === 'paper' || f.type === 'dust') { f.vx *= Math.exp(-2.5 * dt); if (f.type === 'paper') f.vy = Math.max(f.vy, -70); } if (f.y < 0) { if (f.type === 'blood') { if (Math.random() < .45) splat(f.x, f.z + rnd(-9, 14), f.r * rnd(.8, 1.7)); f.life = 0; } else { f.y = 0; f.vy *= -.4; f.vx *= .6; } } } G.fx = G.fx.filter(f => f.life > 0);
  for (const r of G.rings) r.t += dt * 2.6; G.rings = G.rings.filter(r => r.t < 1);
  const cap = VW < 700 ? 5 : 7;
  if (G.queue.length && (G.spawnT -= dt) <= 0 && G.foes.length < Math.min(cap, 3 + G.wave)) { spawn(G.queue.shift()); G.spawnT = rnd(.25, .8); }
  if (!G.queue.length && !G.foes.length && !G.p.dead) { G.clear += raw; if (G.clear > 1.9) { G.focus = 0; if (G.demo) { G.wave = pickDemo(); nextWave(); } else if (G.wave >= ROUNDS.length) gameOver(); else if (ROUNDS[G.wave].cut) nextWave(); else if (G.boss) showPick(); else { G.p.hp = Math.min(G.p.max, G.p.hp + 40); nextWave(); } } }
  const tx = clamp(G.p.x + G.p.face * (G.demo ? 0 : 46), VW / 2, Math.max(VW / 2, W - VW / 2)); G.cam += (tx - G.cam) * (1 - Math.exp(-6 * dt)); if (VW >= W) G.cam = W / 2;
  G.zoom += ((G.slow > .1 && !calm ? 1.14 : 1) - G.zoom) * (1 - Math.exp(-9 * raw));
}
const pickDemo = () => pick([0, 2, 6, 8]);

// ---------- 그리기 ----------
function render() {
  if (G.intro) return drawIntro();
  const p = G.p, sh = G.shake, ox = Math.sin(performance.now() * .09) * sh, oy = Math.cos(performance.now() * .113) * sh * .7;
  g.setTransform(SC, 0, 0, SC, 0, 0); g.fillStyle = THEMES[theme].floor; g.fillRect(0, 0, VW, VH);
  const demoOff = G.demo && VW > 800 ? VW * .2 : 0, cy = FY + 10;
  g.translate(VW / 2 + ox, cy + oy); g.scale(G.zoom, G.zoom); g.translate(-VW / 2, -cy);
  const cx = G.cam - VW / 2 - demoOff, t = G.time;
  g.save(); g.translate(-clamp(cx, 0, Math.max(0, W - VW)) * .45, 0); g.drawImage(back.far, -20, 0, W, FY); g.restore();
  g.translate(-cx, 0); if (cx < 0) g.drawImage(back.near, -W + 2, 0, W, VH); g.drawImage(back.near, 0, 0, W, VH);
  if (G.dark) { g.fillStyle = G.dark === 5 ? 'rgba(18,6,48,.6)' : G.dark === 4 ? 'rgba(28,48,6,.55)' : G.dark === 3 ? 'rgba(74,34,0,.56)' : G.dark === 2 ? 'rgba(120,0,0,.36)' : 'rgba(24,0,40,.62)'; g.fillRect(Math.min(0, cx) - 50, -300, W + 100, VH + 600); }
  for (const s of G.splats) { g.fillStyle = s.c; const y = FY + s.z; g.beginPath(); g.ellipse(s.x, y, s.r * 1.5, s.r * .55, 0, 0, 7); if (s.r > 9) for (let i = 0; i < 5; i++) { const a = s.s + i * 1.3, R = s.r * (1.5 + (i * s.s % .7)); g.moveTo(s.x + Math.cos(a) * R + 4, y + Math.sin(a) * R * .4); g.ellipse(s.x + Math.cos(a) * R, y + Math.sin(a) * R * .4, s.r * .28, s.r * .13, 0, 0, 7); } g.fill(); }
  for (const r of G.rings) { g.strokeStyle = r.c; g.lineWidth = 26 * (1 - r.t); g.beginPath(); g.ellipse(r.x, FY + r.z, r.r * Math.sqrt(r.t), r.r * .32 * Math.sqrt(r.t), 0, 0, 7); g.stroke(); }
  for (const e of G.foes) if (e.st === 'wind' && (e.act === 'slam' || e.act === 'charge')) { const k = 1 - e.t / e.tw; g.globalAlpha = .35; g.fillStyle = '#e5261f'; g.beginPath(); if (e.act === 'slam') g.ellipse(e.x, FY + e.z, 210 * k, 68 * k, 0, 0, 7); else g.rect(e.x, FY + e.z - 20, e.face * 580 * k, 40); g.fill(); g.globalAlpha = 1; }
  drawZones();
  const L = [];
  const shadow = (x, y, z, s) => { g.fillStyle = 'rgba(22,17,15,.38)'; g.beginPath(); g.ellipse(x + 8, FY + z + 2, Math.max(6, 34 * s - y * .06), Math.max(2, 9 * s - y * .015), 0, 0, 7); g.fill(); };
  for (const o of G.props) { shadow(o.x, 0, o.z, 1.3); L.push([o.z, () => drawProp(g, o)]); }
  for (const i of G.items) { shadow(i.x, 0, i.z, .6); L.push([i.z, () => { if (i.t < 21 || i.t * 8 % 2 < 1) drawItem(g, i, i.t); }]); }
  if (G.corpse) L.push([G.corpse.z - 1, drawCorpse]);
  for (const c of G.clones) { shadow(c.x, 0, c.z, 1); L.push([c.z, () => drawClone(c)]); }
  for (const d of G.dolls) { shadow(d.P.hp.x, -d.P.hp.y, d.z, d.e.sc); L.push([d.z - 2, () => { g.globalAlpha = Math.min(1, d.life * 2.5); drawBody(g, d.P, d.e, { ko: 1, time: t }); g.globalAlpha = 1; }]); }
  for (const e of G.foes) { shadow(e.x, e.y, e.z, e.sc); L.push([e.z, () => {
    if (e.look.mad) madAura(e);
    const P = skeleton(e); drawBody(g, P, e, { flash: e.flash > 0, yell: e.st === 'wind' || e.st === 'atk' || e.k === 'boss', ko: e.st === 'air' || e.st === 'down', time: t + e.id * 9 });
    const y = P.hd.y - 34 * e.sc - (e.look.horn ? 12 : 0);
    if (e.k !== 'boss') { g.font = '19px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText(e.name, P.hd.x, y); g.fillStyle = PAPER; g.fillText(e.name, P.hd.x, y); if (e.hp < e.max) { g.fillStyle = INK; g.fillRect(P.hd.x - 27, y + 11, 54, 8); g.fillStyle = '#ffc917'; g.fillRect(P.hd.x - 25, y + 13, 50 * Math.max(0, e.hp / e.max), 4); } }
    elemOn(e);
    if (e.dz > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; burst(g, P.hd.x + Math.cos(a) * 34 * e.sc, P.hd.y - 26 * e.sc + Math.sin(a) * 9, 9, 5, a, '#ffc917'); }
    if (e.st === 'wind' && !/fake|fall|awaken|nirvana|furious|mutate|enter|strip/.test(e.act)) { const k = e.t / e.tw; burst(g, P.hd.x + e.face * 34, y - 14, 17 + 8 * k, 8, 1, INK); burst(g, P.hd.x + e.face * 34, y - 14, 13 + 8 * k, 8, 1, '#e5261f'); g.font = '26px ' + FONT; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', P.hd.x + e.face * 34, y - 13); }
  }]); }
  if (!p.dead) { shadow(p.x, p.y, p.z, p.sc); L.push([p.z + .5, () => {
    if (p.st === 'dash') { g.globalAlpha = .3; for (const k of [1, 2]) drawBody(g, skeleton({ ...p, x: p.x - p.vx * .035 * k }), p, { time: t }); g.globalAlpha = 1; }
    if (p.st === 'atk' && p.t > p.atk.w && p.t < p.atk.w + p.atk.a + .07) swoosh(p);
    if (p.giant > 0) giantAura(p);
    drawBody(g, skeleton(p), p, { flash: p.flash > 0, yell: p.st === 'atk' && p.atk.heavy || p.st === 'rage', fist: p.rage >= 100, held: p.weapon, time: t }); elemLimbs(skeleton(p), p);
  }]); }
  for (const s of G.shots) { shadow(s.x, 60, s.z, .6); L.push([s.z, () => drawShot(s)]); }
  L.sort((a, b) => a[0] - b[0]); for (const [z, f] of L) { g.save(); g.translate(0, FY + z); f(); g.restore(); }
  drawAbove();
  for (const f of G.fx) {
    const y = FY + f.z - f.y; g.fillStyle = f.col;
    if (f.type === 'blood') { const l = Math.hypot(f.vx, f.vy) * .018; g.beginPath(); g.ellipse(f.x, y, f.r * .7 + l, f.r * .7, Math.atan2(-f.vy, f.vx), 0, 7); g.fill(); }
    else if (f.type === 'spark') { g.strokeStyle = f.col; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x, y); g.lineTo(f.x - f.vx * .06, y + f.vy * .06); g.stroke(); f.life -= .02; }
    else if (f.type === 'chip' || f.type === 'paper') { const r = f.type === 'paper' ? 9 : f.r; g.save(); g.translate(f.x, y); g.rotate(f.a); g.fillRect(-r, -r * .7, r * 2, r * 1.4); g.lineWidth = 2; g.strokeStyle = INK; g.strokeRect(-r, -r * .7, r * 2, r * 1.4); g.restore(); }
    else if (f.type === 'glasses') { g.save(); g.translate(f.x, y); g.rotate(f.a); g.translate(-8, 0); glassesArt(1.1); g.restore(); }
    else if (f.type === 'star') burst(g, f.x, y, f.r * 1.3, 5, f.a, f.col);
    else { g.beginPath(); g.arc(f.x, y, f.r * (f.type === 'fire' ? 2.4 * f.life : 1.4 * f.life + .5), 0, 7); g.fill(); }
  }
  for (const w of G.words) { const k = w.life / w.max, s = (w.big ? 46 : 27) * (1 + Math.max(0, k - .75) * 3) * Math.min(1, k * 4), wd = w.t.length > 2 ? 1.25 : 1; g.save(); g.translate(w.x, FY + w.z - w.y - (1 - k) * 16); g.rotate(w.r); if (w.big) { burst(g, 0, 0, s * 1.12 * wd + 5, 11, w.s, INK); burst(g, 0, 0, s * 1.12 * wd, 11, w.s, w.c); } g.font = s + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK; g.strokeText(w.t, 0, 0); g.fillStyle = w.big ? '#fff' : w.c; g.fillText(w.t, 0, 0); g.restore(); }
  g.setTransform(SC, 0, 0, SC, 0, 0);
  { const v = g.createRadialGradient(VW / 2, VH * .48, VH * .42, VW / 2, VH * .48, Math.max(VW, VH) * .72); v.addColorStop(0, 'rgba(22,17,15,0)'); v.addColorStop(1, STAGES[theme].final ? 'rgba(60,0,0,.6)' : 'rgba(22,17,15,.36)'); g.fillStyle = v; g.fillRect(0, 0, VW, VH); }
  if (G.white > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(calm ? .3 : .85, G.white * 5)})`; g.fillRect(0, 0, VW, VH); }
  if (!G.demo) hud(p);
}
function swoosh(p) {
  const m = p.atk, k = clamp((p.t - m.w) / (m.a + .07), 0, 1), R = m.reach * p.reach * (p.giant > 0 ? GIANT.reach : 1), f = p.face; g.save(); g.translate(p.x, -82 * p.sc); g.scale(f, 1); g.globalAlpha = (1 - k) * .9;
  g.fillStyle = p.elem && (m.pose === 'kick' || m.pose === 'knee') === (p.name === '강희') ? ELEM[p.elem].c : m.heavy ? '#ffc917' : '#fff'; g.beginPath();
  if (m.pose === 'upper') { g.arc(8, 10, R * .82, 1, -1.35, true); g.arc(-6, 0, R * .62, -1.35, 1); }
  else if (m.pose === 'swing' || m.pose === 'hook') { g.ellipse(0, 6, R, R * .5, 0, -1.9, .7); g.ellipse(-8, 0, R * .78, R * .28, 0, .7, -1.9, true); }
  else { const y = m.pose === 'kick' ? 6 : m.pose === 'knee' ? 34 : -6; g.moveTo(R + 12, y); g.lineTo(R * .1, y - (m.heavy ? 26 : 13)); g.lineTo(R * .35, y); g.lineTo(R * .1, y + (m.heavy ? 26 : 13)); }
  g.fill(); g.restore();
}
function label(t, x, y, s, col, al = 'left') { g.font = s + 'px ' + FONT; g.textAlign = al; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = s * .24 + 2; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
function bar(x, y, w, h, k, col, bg = '#5a4c42') { const s = h * .45, q = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + s - a, y - a); g.lineTo(x + s + b + a, y - a); g.lineTo(x + b + a, y + h + a); g.lineTo(x - a, y + h + a); g.fill(); }; q(5, w, INK); q(0, w, bg); if (k > 0) q(0, w * Math.min(1, k), col); }
function hud(p) {
  const tall = VW < 700, w = tall ? 230 : 300, x = 20, y = tall ? 94 : 22; p.shown = p.shown === undefined ? p.hp : p.shown + (p.hp - p.shown) * .07;
  bar(x, y, w, 24, p.shown / p.max, '#fff'); if (p.hp > 0) { g.fillStyle = p.hp < p.max * .3 ? '#ff5a1f' : '#e5261f'; const s = 10.8, k = w * p.hp / p.max; g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + s + k, y); g.lineTo(x + k, y + 24); g.lineTo(x, y + 24); g.fill(); }
  label(p.name + ' ' + Math.max(0, Math.ceil(p.hp)), x + 16, y + 20, 19, '#fff');
  const full = p.rage >= 100, blink = full && G.time * 6 % 2 < 1; bar(x, y + 36, w * .72, 13, p.rage / 100, blink ? '#fff' : '#ffc917'); label(p.giant > 0 ? '변신 중' : p.cl > 0 ? '분신 중' : full ? p.ultName + ' 준비!' : '분노', x + w * .72 + 16, y + 50, 17, full ? '#ffc917' : PAPER);
  if (p.weapon) label({ bat: '방망이', pan: '프라이팬', keyboard: '키보드' }[p.weapon] + ' ' + p.uses, x + 2, y + (p.elem ? 102 : 76), 19, PAPER); if (p.elem) label(ELEM[p.elem].n + (p.name === '강희' ? ' 다리' : ' 주먹'), x + 2, y + 76, 19, ELEM[p.elem].c);
  const left = G.queue.length + G.foes.length;
  if (tall) { label(G.score.toLocaleString(), VW - 20, y + 24, 28, '#ffc917', 'right'); label(`${G.place} · 남은 적 ${left}`, VW - 20, y + 50, 16, PAPER, 'right'); }
  else { label(G.score.toLocaleString(), VW / 2, 46, 34, '#ffc917', 'center'); label(`${G.place} · 남은 적 ${left}`, VW / 2, 70, 17, PAPER, 'center'); }
  if (G.combo > 2) { const k = clamp(G.comboT / 2.2, 0, 1), s = Math.min(76, 44 + G.combo * .6) * (1 + (G.stop > 0 ? .14 : 0)), cy = tall ? y + 130 : 150; g.save(); g.translate(VW - 24, cy); g.rotate(-.07); label(G.combo, -62, 0, s, G.combo > 29 ? '#ff5a1f' : G.combo > 14 ? '#ffc917' : '#fff', 'right'); label('연타', 0, 0, 27, PAPER, 'right'); bar(-140, 14, 132, 7, k, '#ffc917'); g.restore(); }
  const b = G.foes.find(e => e.k === 'boss'); if (b) { const bw = Math.min(520, VW - 60), bx = (VW - bw) / 2, by = tall ? y + 170 : VH - 34; bar(bx, by, bw, 16, b.hp / b.max, b.lv === 3 ? '#ff3df0' : b.lv === 2 ? '#ff7a1f' : '#e5261f'); if (b.E.phase2) for (let i = 0, N = b.E.phases || 3; i < N; i++) { const on = i >= (b.lv || 1) - 1 && !(/fake|nirvana|mutate|enter|strip/.test(b.act) && b.st === 'wind'); burst(g, bx + bw - 14 - (2 - i) * 28, by - 15, 11, 4, .78, INK); burst(g, bx + bw - 14 - (2 - i) * 28, by - 15, 7, 4, .78, on ? ['#e5261f', '#ff7a1f', '#ff3df0'][i] : '#5a4c42'); } label(b.name, bx + 6, by - 9, 25, '#ffc917'); }
  if (G.banner) { const B = G.banner, T = B.rage ? .8 : 1.7, k = T - B.t, sl = Math.max(0, 1 - k * 6) * VW - Math.max(0, 1 - B.t * 6) * VW, y0 = B.rage ? FY * .5 : FY * .62; g.save(); g.translate(VW / 2 + sl, y0); g.rotate(-.05); if (B.rage) g.scale(.62, .62); g.fillStyle = INK; g.fillRect(-VW * 1.5, -58, VW * 3, 116); g.fillStyle = B.boss || B.rage ? '#e5261f' : '#ffc917'; g.fillRect(-VW * 1.5, -50, VW * 3, 100); label(B.a, 0, B.b ? 8 : 20, 58, '#fff', 'center'); if (B.b) label(B.b, 0, 38, 23, PAPER, 'center'); g.restore(); }
  if (G.wave === 1 && G.time < 9 && G.time > 1.8 && !matchMedia('(pointer:coarse)').matches) label('J 연타로 주먹,  K 로 날려버리기,  Space 회피', VW / 2, VH - 22, 21, PAPER, 'center');
  $('touch').querySelector('.b4').classList.toggle('on', full);
}

// ---------- 최종 보스 재도전 ----------
let check = null, force = null; // 재도전 지점
function saveCheck(boss) { const p = G.p, k = {}; for (const n of ['fist', 'leg', 'bowl', 'boom', 'leech', 'anger', 'spd', 'dashCd', 'reach', 'dur', 'max', 'elem', 'tough', 'regen', 'drain', 'aspd', 'dashRage', 'clN', 'clDmg', 'clT']) k[n] = p[n]; if (p.giant > 0) k.max -= GIANT.hp; check = { boss, wave: G.wave, p: k, g: { picks: G.picks, score: G.score, ko: G.ko, broke: G.broke, maxCombo: G.maxCombo } }; }
function retryBoss() { const c = check; Snd.playing = true; theme = ROUNDS[c.wave - 1].s; paint(); newGame(0); Object.assign(G.p, c.p, { hp: c.p.max, rage: 60 }); Object.assign(G, c.g, { foes: [], props: [], skipCut: 1, wave: c.wave - 1 }); show(null); document.activeElement?.blur(); force = c.boss; nextWave(); force = null; }

// ---------- 화면 전환 ----------
const show = id => { for (const k of ['title', 'hero', 'pick', 'pause', 'over']) $(k).hidden = k !== id; const on = !id; $('bPause').hidden = !on; $('touch').hidden = !on || !touchy; };
let touchy = matchMedia('(pointer:coarse)').matches;
function toTitle() { Snd.playing = false; theme = 0; paint(); newGame(1); G.wave = 1; const b = store.get('best', 0); $('best').textContent = b ? `최고 점수 ${b.toLocaleString()}` : ''; show('title'); }
function begin() {
  names = $('stress').value.split(/[,，、\n]/).map(s => s.trim().slice(0, 10)).filter(Boolean).slice(0, 8); store.set('names', $('stress').value);
  Snd.init(); Snd.playing = true; theme = 0; paint(); newGame(0); show(null); document.activeElement?.blur();
}
function showPick() {
  if (G.mode !== 'play') return; G.mode = 'pick'; const L = offers(G.p); $('pick').querySelector('h2').textContent = G.picks ? '한 단계 더 세지기' : FIRST_TITLE[G.p.name]; G.offer = L; G.pickAt = performance.now();
  $('cards').replaceChildren(...L.map((u, i) => { const b = document.createElement('button'), s = document.createElement('span'), k = document.createElement('kbd'); b.textContent = u.n; s.textContent = u.t; k.textContent = `${i + 1}번 키`; b.append(s, k); b.style.setProperty('--k', CARD[u.c]); if (touchy) k.remove(); b.onclick = () => choose(i); return b; })); show('pick');
}
function choose(i) { if (G.mode !== 'pick' || !G.offer[i] || performance.now() - G.pickAt < 350) return; G.offer[i].f(G.p); G.picks++; G.p.hp = Math.min(G.p.max, G.p.hp + 15); Snd.play('pick'); G.mode = 'play'; show(null); nextWave(); }
function pause(on) { if (!G || G.demo || (G.mode !== 'play' && G.mode !== 'pause') || G.p.dead) return; on = on ?? G.mode === 'play'; G.mode = on ? 'pause' : 'play'; Snd.playing = !on; clearKeys(); show(on ? 'pause' : null); }
function gameOver() {
  const win = !G.p.dead; if (win && G.wave < ROUNDS.length || G.mode !== 'play') return; G.mode = 'over'; Snd.playing = false; const old = store.get('best', 0), best = G.score > old; if (best) store.set('best', G.score); $('overT').textContent = win ? `교무실 격파! ${G.p.name} 승리` : best && old ? '최고 기록!' : '쓰러졌다';
  $('stats').replaceChildren(...[['점수', G.score], ['최고 점수', Math.max(old, G.score)], ['도착한 곳', G.place], ['쓰러뜨린 적', G.ko], ['최대 연타', G.maxCombo], ['부순 물건', G.broke]].map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b.toLocaleString(); d.append(t, v); return d; })); if (check) $('retry').textContent = check.boss.name + ' 재도전'; $('retry').hidden = win || !G.boss; $('again').classList.toggle('go', $('retry').hidden); show('over');
}
const clearKeys = () => { for (const k in keys) keys[k] = false; stick.x = stick.y = 0; };

// ---------- 입력 ----------
const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', KeyJ: 'punch', KeyZ: 'punch', KeyK: 'kick', KeyX: 'kick', Space: 'dash', KeyL: 'dash', KeyI: 'rage', KeyC: 'rage' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') return pause();
  if (!$('hero').hidden && /^(Digit|Numpad)[123]$/.test(e.code)) return $('heroes').children[+e.code.slice(-1) - 1].click();
  if (G.mode === 'pick' && /^(Digit|Numpad)[123]$/.test(e.code)) return choose(+e.code.slice(-1) - 1);
  const k = MAP[e.code]; if (!k || G.demo || G.mode !== 'play') return; e.preventDefault(); if (!e.repeat) { keys[k] = true; press(k); }
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });
cv.addEventListener('pointerdown', () => { if (G.intro) press(''); });
addEventListener('blur', () => { clearKeys(); pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touchy) { touchy = true; if (G.mode === 'play' && !G.demo) show(null); } });
{ const s = $('stick'), kn = s.querySelector('i'); let id = null, ox, oy;
  s.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; s.setPointerCapture(id); ox = e.clientX; oy = e.clientY; });
  s.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = (e.clientX - ox) / 46, y = (e.clientY - oy) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = Math.abs(x) < .18 ? 0 : x; stick.y = Math.abs(y) < .18 ? 0 : y; kn.style.setProperty('--x', x * 34 + 'px'); kn.style.setProperty('--y', y * 34 + 'px'); });
  const up = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; kn.style.setProperty('--x', '0px'); kn.style.setProperty('--y', '0px'); }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
  for (const b of document.querySelectorAll('#touch button')) b.addEventListener('pointerdown', e => { e.preventDefault(); press(b.dataset.k); }); }
$('form').onsubmit = e => { e.preventDefault(); Snd.init(); buildHeroes(); };
$('again').onclick = begin; $('retry').onclick = retryBoss; $('home').onclick = $('quit').onclick = toTitle; $('resume').onclick = () => pause(false); $('bPause').onclick = () => pause(true);
const tog = () => { $('bBlood').textContent = blood ? '피 켜짐' : '피 꺼짐'; $('bBlood').ariaPressed = blood; $('bSnd').textContent = Snd.on ? '소리 켜짐' : '소리 꺼짐'; $('bSnd').ariaPressed = Snd.on; };
$('bBlood').onclick = e => { blood = !blood; if (!blood) G.splats = []; store.set('blood', blood); tog(); e.target.blur(); };
$('bSnd').onclick = e => { Snd.on = !Snd.on; store.set('snd', Snd.on); tog(); e.target.blur(); };

// ---------- 시작 ----------
$('back').onclick = () => show('title');
Snd.on = store.get('snd', true); $('stress').value = store.get('names', ''); tog(); resize(); toTitle();
addEventListener('resize', resize);
document.fonts?.load('24px "Black Han Sans"', '빡침격파노래방').then(paint).catch(() => {});
let last = 0;
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; if (G.mode === 'play') update(dt); render(); }
requestAnimationFrame(loop);
