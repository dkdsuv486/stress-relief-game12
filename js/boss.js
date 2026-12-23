// ===== 보스 전용 기술과 장비 그림 =====
// w 준비 시간, a 지속 시간, wp/ap 자세, ok 사용 조건, start 시작할 때 한 번, tick 매 프레임
const volley = (e, kind, texts, z, d = .6, v = 470) => { Snd.play('whoosh'); G.shots.push({ k: kind, txt: texts && pick(texts), x: e.x + e.face * 40, z: clamp(z, 4, DEP), y: 84, vx: e.face * v, d: e.d * d, life: 2.4, r: 0 }); };
const every = (e, dt, gap, f) => { e.tk = (e.tk || 0) - dt; if (e.tk <= 0) { e.tk = gap; f(); } };
const touch = (e, r, m) => { const p = G.p, dx = p.x - e.x; if (!e.done && Math.abs(dx) < r && Math.abs(p.z - e.z) < 38 && p.inv <= 0 && !p.dead) { e.done = 1; damage(p, m, Math.sign(dx) || e.face); } else if (Math.abs(dx) < r && Math.abs(p.z - e.z) < 38 && p.st === 'dash') damage(p, m, 1); };
// 바닥을 가로지르는 레이저 네 줄
const LANES = Array.from({ length: 4 }, (_, i) => DEP * (i + .5) / 4);
const ACT = {
  // 코딩천재
  code:   { w: .6, a: .85, wp: 'guardW', ap: 'cross', ok: ad => ad > 90 && ad < 620, tick: (e, dt) => every(e, dt, .15, () => volley(e, 'code', ['{ }', '404', '</>', 'Error', 'null', 'while'], G.p.z + rnd(-62, 62))) },
  summon: { w: .9, a: .4, wp: 'roar', ap: 'slam', ok: () => G.foes.length < 5, start: e => { word('버그 발생!', e.x, 190, e.z, 1); for (const o of [-80, 80]) { spawn('runner'); const b = G.foes.at(-1); b.x = clamp(e.x + o, 30, W - 30); b.z = clamp(e.z + o * .3, 10, DEP); b.name = '버그'; b.hp = b.max = b.max * .6; bits(12, b.x, 30, b.z, 1, 260, 'chip', ['#39e07a', INK]); } } },
  // 먹방천재
  food:   { w: .65, a: .5, wp: 'slamW', ap: 'cross', ok: ad => ad > 110 && ad < 560, start: e => { for (const o of [-46, 0, 46]) volley(e, 'food', null, G.p.z + o, .7, 400); } },
  eat:    { w: .4, a: 1.7, wp: 'guardW', ap: 'guardW', ok: (ad, e) => e.hp < e.max * .7 && ad > 110, start: e => { e.armor = 0; e.poise = 1; word('냠냠', e.x, 190, e.z, 1); }, tick: (e, dt) => { e.hp = Math.min(e.max, e.hp + e.max * .055 * dt); every(e, dt, .3, () => { bits(4, e.x + e.face * 20, 125, e.z, e.face, 140, 'chip', ['#e9a95a', '#8a4a1c']); word('+', e.x + rnd(-30, 30), 170, e.z); }); } },
  // 말빨천재
  talk:   { w: .55, a: 1, wp: 'guardW', ap: 'cross', ok: ad => ad > 90 && ad < 620, tick: (e, dt) => every(e, dt, .24, () => volley(e, 'talk', ['아니 근데', '내 말은', '팩트는', '인정?', '들어 봐', '그게 아니라'], G.p.z + rnd(-48, 48), .6, 400)) },
  brag:   { w: .4, a: 1.6, wp: 'win', ap: 'win', ok: (ad, e) => e.hp < e.max * .7 && ad > 110, start: e => { e.armor = 0; e.poise = 1; word('역시 나야!', e.x, 190, e.z, 1); }, tick: (e, dt) => { e.hp = Math.min(e.max, e.hp + e.max * .055 * dt); every(e, dt, .3, () => word('+', e.x + rnd(-30, 30), 170, e.z)); } },
  shout:  { w: .8, a: .4, wp: 'roar', ap: 'slam', ok: ad => ad < 420, start: e => { word('내 말 들어!', e.x, 190, e.z, 1); Snd.play('boom'); shake(14); G.zones.push({ k: 'wave', x: e.x, z: e.z, r: 0, t: 3, max: 3, d: e.d * .6 }); } },
  // 게임천재
  blink:  { w: .34, a: .42, wp: 'crouch', ap: 'hook', ok: ad => ad > 90, start: e => { const p = G.p; bits(16, e.x, 60, e.z, 1, 300, 'chip', ['#ff3fa4', '#35e0ff']); word('점멸!', e.x, 150, e.z); e.x = clamp(p.x - p.face * 78, 30, W - 30); e.z = p.z; e.face = p.face; bits(16, e.x, 60, e.z, -1, 300, 'chip', ['#ff3fa4', '#35e0ff']); Snd.play('dodge'); }, tick: e => { if (e.t < .2) touch(e, 108, { d: e.d * .8, kx: 340 }); } },
  pixel:  { w: .45, a: .75, wp: 'guardW', ap: 'jab', ok: ad => ad > 100 && ad < 620, tick: (e, dt) => every(e, dt, .2, () => volley(e, 'pixel', null, G.p.z, .5, 620)) },
  // 바보
  spin:   { w: .6, a: 1.7, wp: 'swingW', ap: 'spin', ok: ad => ad < 420, tick: (e, dt) => { const p = G.p; e.face = Math.floor(e.t * 14) % 2 ? 1 : -1; e.x += Math.sign(p.x - e.x) * 300 * dt; e.z += Math.sign(p.z - e.z) * 90 * dt; every(e, dt, .22, () => Snd.play('whoosh')); touch(e, 92, { d: e.d * .7, kx: 420 }); }, end: e => { word('어질어질', e.x, 190, e.z, 1); dizzy(e, 1.7); } },
  trip:   { w: .55, a: .75, wp: 'crouch', ap: 'dash', ok: ad => ad > 140, tick: (e, dt) => { e.x += e.face * 760 * dt; if (Math.random() < dt * 40) bits(2, e.x, 5, e.z, -e.face, 200, 'dust', PAPER); touch(e, 66, { d: e.d, kx: 560 }); }, end: e => { word('꽈당!', e.x, 120, e.z, 1); shake(14); Snd.play('break'); dizzy(e, 1.8); } },
  // 메카혜찬
  laser:  { w: 1, a: .8, wp: 'roar', ap: 'beam', ok: ad => ad > 70, wind: (e, dt) => { if (e.t > .34) { e.face = Math.sign(G.p.x - e.x) || 1; e.z += clamp(G.p.z - e.z, -170 * dt, 170 * dt); } every(e, dt, .1, () => bits(2, e.x + e.face * 20, 110, e.z, 1, 120, 'fire', '#ff5a1f')); }, start: () => { Snd.play('boom'); G.white = .08; }, tick: (e, dt) => { shake(9); const p = G.p, f = (p.x - e.x) * e.face; every(e, dt, .05, () => bits(2, e.x + e.face * rnd(80, 700), 20, e.z, e.face, 260, 'fire', ['#ffc917', '#ff5a1f'])); if (f > 10 && Math.abs(p.z - e.z) < 25) damage(p, { d: e.d * .9, kx: 460 }, e.face); } },
  rockets:{ w: .7, a: 1.1, wp: 'slamW', ap: 'slamW', ok: () => 1, start: e => { word('미사일 발사', e.x, 230, e.z, 1); }, tick: (e, dt) => every(e, dt, e.p2 ? .11 : .19, () => { const p = G.p; Snd.play('whoosh'); bits(3, e.x - e.face * 30, 150, e.z, 1, 200, 'dust', PAPER); G.zones.push({ k: 'bomb', x: clamp(p.x + rnd(-90, 90), 20, W - 20), z: clamp(p.z + rnd(-34, 34), 5, DEP), r: 72, t: .95, max: .95, d: e.d * .6 }); }) },
  rush:   { w: .4, a: 1.65, wp: 'crouch', ap: 'dash', ok: ad => ad > 60, tick: (e, dt) => { const c = 1.65 - e.t, i = c / .55 | 0, u = c % .55, p = G.p; if (e.ri !== i) { e.ri = i; e.done = 0; } if (u < .26) { e.face = Math.sign(p.x - e.x) || 1; e.z += clamp(p.z - e.z, -260 * dt, 260 * dt); e.aim = 1; } else { if (e.aim) Snd.play('heavy'); e.aim = 0; e.x += e.face * 1250 * dt; every(e, dt, .03, () => bits(2, e.x, 30, e.z, -e.face, 260, 'fire', ['#ff5a1f', '#ffc917'])); touch(e, 78, { d: e.d * .75, kx: 480 }); } }, end: e => { e.aim = 0; e.ri = -1; } },
  quake:  { w: .8, a: .45, wp: 'slamW', ap: 'slam', ok: ad => ad < 460, start: e => { Snd.play('boom'); shake(22); for (let i = 0; i < (e.p2 ? 3 : 1); i++) G.zones.push({ k: 'wave', x: e.x, z: e.z, r: -i * 190, t: 3, max: 3, d: e.d * .7 }); } },
  lanes:  { w: .55, a: 1.9, wp: 'roar', ap: 'roar', ok: () => 1, start: e => word(e.look.kind === 'monk' ? '천수 광명' : '격자 레이저', e.x, 240, e.z, 1), tick: (e, dt) => every(e, dt, .85, () => { const safe = Math.random() * 4 | 0; Snd.play('warn'); LANES.forEach((z, i) => { if (i !== safe) G.zones.push({ k: 'lane', gold: e.look.kind === 'monk', x: 0, z, t: 1.15, max: 1.15, d: e.d * .7 }); }); }) },
  flash:  { w: .35, a: 2, wp: 'crouch', ap: 'hook', ok: () => 1, tick: (e, dt) => { const c = 2 - e.t, i = c / .5 | 0, u = c % .5, p = G.p; if (e.ri !== i) { e.ri = i; e.done = 0; bits(14, e.x, 90, e.z, 1, 340, 'fire', ['#ff3df0', '#fff']); const s = i % 2 ? -1 : 1; e.x = clamp(p.x + s * 95, 30, W - 30); e.z = p.z; e.face = -s; Snd.play('dodge'); bits(14, e.x, 90, e.z, -1, 340, 'fire', ['#ff3df0', '#fff']); } e.aim = u < .3 ? 2 : 0; if (u >= .3) touch(e, 132, { d: e.d * .6, kx: 200 }); }, end: e => { e.aim = 0; e.ri = -1; } },
  walls:  { w: .8, a: .9, wp: 'slamW', ap: 'slam', ok: () => 1, start: e => { word('플라스마 장벽', e.x, 250, e.z, 1); Snd.play('boom'); shake(16); [0, .9, 1.8].forEach((w, i) => G.zones.push({ k: 'wall', dir: i % 2 ? -1 : 1, wait: w, z: 0, t: 7, max: 7, d: e.d * .8 })); } },
  meteor: { w: 1, a: 3.2, wp: 'roar', ap: 'roar', ok: (ad, e) => !(e.met > G.time), start: e => { e.met = G.time + 16; G.banner = { a: '메테오', b: '', t: .8, rage: 1 }; Snd.play('boom'); }, tick: (e, dt) => { shake(3); every(e, dt, .085, () => { const p = G.p, on = Math.random() < .3; G.zones.push({ k: 'bomb', art: 'rock', x: clamp(on ? p.x : G.cam + rnd(-VW / 2, VW / 2), 20, W - 20), z: on ? p.z : rnd(5, DEP), r: 66, t: 1.05, max: 1.05, d: e.d * .55 }); }); } },
  // 페이즈 전환: 1→2는 무릎 꿇고 폭주, 2→3은 죽은 척하다 각성
  fall:   { w: 1.1, a: .1, wp: 'crouch', ap: 'crouch', ok: () => 0, wind: (e, dt) => { every(e, dt, .1, () => { shake(6); bits(5, e.x + rnd(-40, 40), rnd(60, 170), e.z, rnd(-1, 1), 330, 'spark', '#ffe27a'); }); }, start: e => { e.st = 'wind'; e.act = 'awaken'; e.t = e.tw = ACT.awaken.w; e.look.hot = 1; G.dark = 2; G.banner = { a: e.E.rage ? e.E.rage[0] : '분노 폭주', b: '2페이즈', t: 1.7, boss: 1 }; if (e.look.kind === 'monk') { e.look.face = '#e5261f'; e.look.calm = 0; e.look.body = '#d9742a'; e.look.dark = '#97460f'; } e.d *= e.E.angry || 1; word(e.E.rage ? e.E.rage[1] : '크아아악!', e.x, 250, e.z, 1); Snd.play('boom'); } },
  awaken: { w: 1.7, a: .3, wp: 'roar', ap: 'roar', ok: () => 0, wind: (e, dt) => { shake(10); e.hp = e.max * clamp(1 - e.t / e.tw, .02, 1); every(e, dt, .05, () => bits(4, e.x + rnd(-60, 60), 10, e.z, rnd(-1, 1), 420, 'fire', ['#ff5a1f', '#e5261f', '#ffc917'])); }, start: e => { e.hp = e.max; G.white = .2; shake(30); Snd.play('boom'); G.zones.push({ k: 'wave', x: e.x, z: e.z, r: 0, t: 3, max: 3, d: e.d * .5 }); e.cool = 0; } },
  fake:   { w: 6.2, a: .7, wp: 'hurt', ap: 'roar', ok: () => 0, wind: (e, dt) => {
    const u = e.tw - e.t, at = (n, t, f) => { if (e.fk === n && u >= t) { e.fk++; f(); } };
    if (u < 2) every(e, dt, .13, () => { const x = e.x + rnd(-70, 70), y = rnd(30, 200); Snd.play(Math.random() < .5 ? 'break' : 'hit'); shake(9); bits(7, x, y, e.z, rnd(-1, 1), 380, 'fire', ['#ffc917', '#ff5a1f', '#fff']); bits(4, x, y, e.z, rnd(-1, 1), 420, 'chip', ['#e8281e', '#2b2d3a', '#ffc22e']); });
    at(0, 0, () => { G.slow = 1; G.white = .2; word('지지직…', e.x, 240, e.z, 1); });
    at(1, 1.1, () => word('이럴… 리가…', e.x, 230, e.z));
    at(2, 2, () => { e.rot = -1.5 * e.face; e.wpo = 'air'; e.look.off = 1; G.dark = 0; shake(28); Snd.play('boom'); bits(40, e.x, 20, e.z, 1, 520, 'dust', PAPER); bits(40, e.x, 20, e.z, -1, 520, 'dust', PAPER); });
    at(3, 2.5, () => { G.banner = { a: '메카혜찬 격파!', b: '교무실에 평화가 찾아왔다', t: 1.7 }; Snd.play('pick'); });
    at(4, 4.4, () => { word('…', e.x, 120, e.z); Snd.tone && Snd.ac && Snd.on && Snd.tone(1, .3, 60, 34); shake(5); });
    at(5, 4.9, () => { G.dark = 1; e.look.off = 0; Snd.play('warn'); if (Snd.ac && Snd.on) Snd.tone(1, .3, 64, 34); shake(8); word('"누가 끝이래?"', e.x, 140, e.z, 1); });
    if (u > 5.2) { shake(7 + (u - 5.2) * 12); e.y = Math.min(70, (u - 5.2) * 90); e.rot *= Math.exp(-5 * dt); if (Math.abs(e.rot) < .02) e.rot = .001; e.wpo = 'hurt'; every(e, dt, .03, () => { const a = rnd(0, 6.3); G.fx.push({ x: e.x + Math.cos(a) * 230, y: 110 + Math.sin(a) * 130, z: e.z, vx: -Math.cos(a) * 520, vy: -Math.sin(a) * 260 + 260, r: 6, life: .4, type: 'fire', col: pick(['#ff3df0', '#ffc9fb']), a: 0, w: 0 }); }); }
  }, start: e => { // 빵!
    e.rot = 0; e.y = 0; e.wpo = null; e.look.lv3 = 1; e.E.moves = [...e.E.moves3]; e.sc = 1.62; e.hp = e.max; e.cool = 0; e.met = 0; G.white = .34; G.stop = .28; G.slow = .5; shake(40); Snd.play('boom'); Snd.play('heavy'); Snd.fast = true; Snd.playing = true; G.banner = { a: '메카 드래곤', b: '메카혜찬 최종 형태', t: 1.7, boss: 1 };
    for (const [r, c] of [[520, '#ff3df0'], [390, '#fff'], [250, '#ffc9fb']]) ring(e.x, e.z, r, c); for (const s of [1, -1]) { bits(46, e.x, 110, e.z, s, 900, 'fire', ['#ff3df0', '#ffc9fb', '#fff']); bits(20, e.x, 110, e.z, s, 800, 'chip', ['#e8281e', '#2b2d3a', '#ffc22e']); }
    G.zones.push({ k: 'wave', x: e.x, z: e.z, r: -120, t: 4, max: 4, d: e.d * .6 }); } },
};
POSE.beam = [.1, 0, 1.75, 1.6, 1.5, 1.58, .8, .1, -.7, -.95];
POSE.spin = [.05, 0, 1.6, 1.6, -1.6, -1.6, .5, .1, -.5, -.6];
function dizzy(e, t) { e.st = 'hurt'; e.t = t; e.vx = 0; e.armor = 0; e.dz = t; }
function phaseOut(e) {
  e.lv = (e.lv || 1) + 1; e.p2 = 1; e.max = Math.round(e.max * e.E['hp' + e.lv] / (e.lv === 3 ? e.E.hp2 : 1)); e.hp = 0; e.E.speed *= 1.15; e.E.moves = [...e.E.moves, ...e.E['moves' + e.lv]];
  e.rot = 0; e.y = 0; e.aim = 0; e.ri = -1; e.tk = 0; e.fk = 0; e.dz = 0; G.zones = []; G.shots = []; G.ball = null; G.stop = .22; G.white = .12; shake(24); Snd.play('boom');
  e.st = 'wind'; e.act = e.lv === 3 ? e.E.trans3 || 'fake' : e.E.trans2 || 'fall'; e.t = e.tw = ACT[e.act].w; e.poise = e.E.poise; if (e.lv === 3) { G.queue = []; Snd.playing = false; for (const f of [...G.foes]) if (f !== e) damage(f, { d: 999, kx: 400, ky: 400, word: '펑', heavy: 1, boom: 1 }, Math.sign(f.x - e.x) || 1); } else G.slow = .5;
  for (const o of e.lv === 3 ? [-70, 70] : [70]) G.items.push({ k: 'coffee', x: clamp(G.p.x + o, 30, W - 30), z: clamp(G.p.z, 12, DEP), y: 120, t: 0 });
}
function bossAct(e, dt) {
  const A = ACT[e.act]; e.t -= dt;
  if (e.st === 'wind') { if (A.wind) A.wind(e, dt); else if (e.t > .15) e.face = Math.sign(G.p.x - e.x) || e.face; if (e.t <= 0) { e.st = 'atk'; e.t = A.a; e.tk = 0; e.done = 0; if (A.start) A.start(e); } return [e.wpo || A.wp, 16]; }
  if (A.tick) A.tick(e, dt); e.x = clamp(e.x, 24, W - 24); e.z = clamp(e.z, 8, DEP);
  if (e.t <= 0 && e.st === 'atk') { e.st = 'rec'; e.t = e.p2 ? .22 : .42; if (A.end) A.end(e); }
  return [A.ap, 50];
}
function stepZones(dt) {
  const p = G.p;
  for (const z of G.zones) {
    z.t -= dt;
    if (/bomb|palm|head|drop/.test(z.k) && z.t <= 0) { Snd.play('boom'); shake(9); bits(12, z.x, 20, z.z, 1, 420, 'fire', ['#ffc917', '#ff5a1f']); bits(8, z.x, 20, z.z, -1, 420, 'fire', ['#e5261f', INK]); ring(z.x, z.z, z.r * 1.5, '#ff5a1f'); if (Math.hypot(p.x - z.x, (p.z - z.z) * 2) < z.r) damage(p, { d: z.d, kx: 330 }, Math.sign(p.x - z.x) || 1); }
    if (z.k === 'lane' && z.t < .35) { if (!z.on) { z.on = 1; Snd.play('heavy'); shake(8); } if (Math.abs(p.z - z.z) < 23) damage(p, { d: z.d, kx: 120 }, -p.face); }
    if (z.k === 'wall') { if ((z.wait -= dt) > 0) continue; if (z.x === undefined) { z.x = G.cam - z.dir * (VW / 2 + 30); Snd.play('whoosh'); } z.x += z.dir * 440 * dt; if (Math.abs(p.x - z.x) < 22) damage(p, { d: z.d, kx: 340 }, z.dir); if (Math.abs(z.x - G.cam) > VW / 2 + 90) z.t = 0; }
    if (z.k === 'wave') { z.r += 430 * dt; if (z.r > 620) z.t = 0; if (z.r > 0 && Math.abs(Math.hypot(p.x - z.x, (p.z - z.z) * 2) - z.r) < 24) damage(p, { d: z.d, kx: 330 }, Math.sign(p.x - z.x) || 1); }
  }
  G.zones = G.zones.filter(z => z.t > 0);
}
function drawZones() {
  for (const e of G.foes) { // 레이저, 돌진 예고선
    const y = FY + e.z, L = e.act === 'laser' && e.st === 'wind', R = e.act === 'rush' && e.st === 'atk' && e.aim === 1, F = e.act === 'flash' && e.st === 'atk' && e.aim === 2, T = /trip|headbutt|tongue|breath/.test(e.act) && e.st === 'wind';
    if (L || R || T || F) { const k = L ? 1 - e.t / e.tw : 1, len = L ? W : F ? 132 : R ? 390 : 570, x = e.face > 0 ? e.x : e.x - len; g.globalAlpha = .2 + .25 * k; g.fillStyle = '#ff2a1f'; g.fillRect(x, y - 24, len, 48); g.globalAlpha = 1; g.fillRect(x, y - 24, len, 3); g.fillRect(x, y + 21, len, 3); g.fillRect(x, y - 24 * k, len, 2); g.fillRect(x, y + 24 * k, len, 2); }
  }
  for (const z of G.zones) {
    const y = FY + z.z;
    if (/bomb|palm|head|drop/.test(z.k)) { const k = 1 - z.t / z.max; g.fillStyle = 'rgba(229,38,31,.35)'; g.beginPath(); g.ellipse(z.x, y, z.r * k, z.r * .5 * k, 0, 0, 7); g.fill(); g.strokeStyle = '#ff2a1f'; g.lineWidth = 4; g.beginPath(); g.ellipse(z.x, y, z.r, z.r * .5, 0, 0, 7); g.stroke(); }
    if (z.k === 'lane') { const k = 1 - (z.t - .35) / .8; if (z.t > .35) { g.fillStyle = `rgba(255,42,31,${.15 + .3 * k})`; g.fillRect(0, y - 24, W, 48); g.fillStyle = '#ff2a1f'; g.fillRect(0, y - 24, W, 3); g.fillRect(0, y + 21, W, 3); g.fillRect(0, y - 1, W * k, 3); } }
    if (z.k === 'wave' && z.r > 0) { g.globalAlpha = clamp((620 - z.r) / 160, 0, 1); for (const [w, c] of [[26, INK], [17, '#ff5a1f'], [6, '#ffe27a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(z.x, y, z.r, z.r * .5, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  }
}
function drawAbove() {
  drawBolts(); drawBreath(); drawHoles(); drawImplode(); drawPalmZones(); drawAscend(); drawDrops(); drawTents();
  for (const z of G.zones) {
    if (z.k === 'lane' && z.t <= .35) { const y = FY + z.z - 16, h = 38 * Math.min(1, z.t * 7); for (const [m, c] of [[1.3, INK], [1, z.col || (z.gold ? '#ff9a1f' : '#ff3df0')], [.62, z.col ? '#e6fff2' : z.gold ? '#ffe27a' : '#ffc9fb'], [.3, '#fff']]) { g.fillStyle = c; g.fillRect(0, y - h * m / 2, W, h * m); } }
    if (z.k === 'wall' && z.x !== undefined) { const y0 = FY - 210, y1 = FY + DEP + 26, s = Math.sin(performance.now() * .04) * 4; for (const [w, c] of [[30, INK], [23, z.col || '#ff3df0'], [13, z.col ? '#d9ffe8' : '#ffc9fb'], [6, '#fff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(z.x - w + (i % 2 ? s : -s), y0 + (y1 - y0) * i / 8); for (let i = 8; i >= 0; i--) g.lineTo(z.x + w + (i % 2 ? -s : s), y0 + (y1 - y0) * i / 8); g.fill(); } }
  }
  drawUlt();
  for (const z of G.zones) if (z.k === 'bomb' && z.t < .5) { const y = FY + z.z - z.t * 1500; g.save(); g.translate(z.x, y); if (z.art === 'rock') { rockArt(z); g.restore(); continue; } g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#ffc917'; g.beginPath(); g.moveTo(-9, -46); g.lineTo(0, -88 - rnd(0, 20)); g.lineTo(9, -46); g.fill(); g.fillStyle = '#e5261f'; g.beginPath(); g.moveTo(-20, -48); g.lineTo(20, -48); g.lineTo(9, -30); g.lineTo(-9, -30); g.fill(); g.stroke(); g.fillStyle = '#f3f1ea'; g.beginPath(); g.moveTo(-10, -46); g.lineTo(10, -46); g.lineTo(10, -16); g.quadraticCurveTo(8, -4, 0, 0); g.quadraticCurveTo(-8, -4, -10, -16); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  for (const e of G.foes) if (e.act === 'laser' && e.st === 'atk') { const y = FY + e.z - 104, k = Math.min(1, (.8 - e.t) * 12, e.t * 8), x0 = e.x + e.face * 62, h = (34 + Math.sin(performance.now() * .05) * 5) * k; for (const [m, c] of [[1.35, INK], [1.1, '#e5261f'], [.72, '#ffc917'], [.36, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(x0, y, h * m, 0, 7); g.fill(); g.fillRect(e.face > 0 ? x0 : x0 - W, y - h * m * .8, W, h * m * 1.6); } }
}
function drawShot(s) {
  g.save(); g.translate(s.x, -s.y); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = s.mine ? '#e5261f' : INK;
  if (monkShot(s) || midShot(s) || voidShot(s)) { g.restore(); return; }
  const card = () => { g.rotate(s.r); g.fillStyle = PAPER; g.fillRect(-13, -16, 26, 32); g.strokeRect(-13, -16, 26, 32); g.fillStyle = INK; for (const y of [-8, 0, 8]) g.fillRect(-7, y - 1, 14, 3); };
  if (s.k === 'code') { g.rotate(Math.sin(s.r) * .12); g.font = '800 21px monospace'; const w = g.measureText(s.txt).width + 18; g.fillStyle = '#10231a'; g.fillRect(-w / 2, -17, w, 34); g.strokeRect(-w / 2, -17, w, 34); g.fillStyle = '#39e07a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.txt, 0, 1); }
  else if (s.k === 'talk') { g.font = '20px ' + FONT; const w = g.measureText(s.txt).width / 2 + 13, d = -Math.sign(s.vx); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w, -19); g.lineTo(w, -19); g.lineTo(w, 15); g.lineTo(d * w * .2 + 9, 15); g.lineTo(d * w * .85, 31); g.lineTo(d * w * .2 - 9, 15); g.lineTo(-w, 15); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.txt, 0, -1); }
  else if (s.k === 'food') { g.rotate(s.r * .6); g.fillStyle = '#e9a95a'; g.beginPath(); g.arc(0, -4, 22, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4f9a3a'; g.fillRect(-24, -4, 48, 6); g.fillStyle = '#7a3516'; g.fillRect(-22, 2, 44, 8); g.fillStyle = '#e9a95a'; g.beginPath(); g.rect(-21, 10, 42, 9); g.fill(); g.stroke(); }
  else if (s.k === 'pixel') { g.fillStyle = INK; g.fillRect(-21, -15, 42, 30); g.fillStyle = '#ff3fa4'; g.fillRect(-16, -10, 32, 20); g.fillStyle = '#35e0ff'; g.fillRect(-16 - Math.sign(s.vx) * 22, -6, 16, 12); g.fillStyle = '#fff'; g.fillRect(-5, -5, 12, 10); }
  else card();
  g.restore();
}

// ---------- 보스 꾸밈 ----------
function chestArt(g, P, e, k, s, f) {
  const x = P.nk.x * .55 + P.hp.x * .45, y = P.nk.y * .55 + P.hp.y * .45; g.save(); g.translate(x + 4 * s * f, y); g.rotate(Math.atan2(P.hp.x - P.nk.x, P.nk.y - P.hp.y) + Math.PI);
  if (k.giant) for (const [c, w] of [['#8f1a10', 7], ['#ffd23f', 3]]) { g.strokeStyle = c; g.lineWidth = w * s * .6; g.beginPath(); for (const L of [[[-12, -20], [-3, -12], [-7, -3], [3, 4], [-2, 15]], [[13, -20], [5, -13], [10, -4], [3, 4]], [[3, 4], [13, 9], [11, 17]]]) { g.moveTo(L[0][0] * s, L[0][1] * s); for (const q of L.slice(1)) g.lineTo(q[0] * s, q[1] * s); } g.stroke(); }
  if (k.hero === 'ganghee') { g.fillStyle = '#fff'; g.font = `${19 * s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(f, 1); g.scale(f, 1); g.fillText('10', 0, 0); }
  if (k.hero === 'sunwoo') { g.strokeStyle = '#dfe3ea'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(-9 * s, -16 * s); g.quadraticCurveTo(2 * s, 6 * s, 12 * s, -16 * s); g.stroke(); g.fillStyle = '#dfe3ea'; g.fillRect(0, -6 * s, 3.4 * s, 14 * s); g.fillRect(-3.5 * s, -2 * s, 10.5 * s, 3.4 * s); }
  if (k.kind === 'monk') monkChest(k, s);
  if (k.kind === 'king') kingChest(k, s);
  if (k.kind === 'coder') { g.fillStyle = '#39e07a'; g.font = `800 ${13 * s}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('</>', 0, 0); }
  if (/eater|glutton/.test(k.kind)) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-13 * s, -19 * s); g.lineTo(15 * s, -19 * s); g.lineTo(14 * s, 14 * s); g.quadraticCurveTo(0, 22 * s, -12 * s, 14 * s); g.closePath(); g.fill(); g.stroke(); dot(g, { x: 4 * s, y: 5 * s }, 4 * s, '#e5261f'); dot(g, { x: -5 * s, y: 9 * s }, 2.5 * s, '#e5261f'); }
  if (k.kind === 'talker') { g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-6 * s, -21 * s); g.lineTo(12 * s, -21 * s); g.lineTo(5 * s, 12 * s); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc917'; g.beginPath(); g.moveTo(4 * s, -15 * s); g.lineTo(-7 * s, -21 * s); g.lineTo(-7 * s, -9 * s); g.lineTo(15 * s, -21 * s); g.lineTo(15 * s, -9 * s); g.closePath(); g.fill(); g.stroke(); }
  if (k.kind === 'gamer') { g.fillStyle = '#35e0ff'; for (const [a, b] of [[-4, -8], [4, -8], [-8, 0], [0, 0], [8, 0], [-4, 6], [4, 6]]) g.fillRect(a * s - 2 * s, b * s, 4.5 * s, 4.5 * s); }
  if (k.kind === 'fool') { g.fillStyle = '#e5261f'; g.font = `${19 * s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0); }
  g.restore();
}
function headArt(g, k, s, t, o) { // 머리 좌표계: 앞이 +x
  const r = 17 * s; g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round';
  if (k.kind === 'hero') heroHead(g, k, s);
  if (k.kind === 'monk') monkHead(k, s, t);
  if (k.kind === 'king') kingHead(k, s, t);
  if (k.kind === 'coder') { g.fillStyle = 'rgba(57,224,122,.85)'; for (const x of [2, 13]) { g.beginPath(); g.rect((x - 5) * s, -6 * s, 9.5 * s, 9.5 * s); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-3 * s, -2 * s); g.lineTo(-16 * s, -3 * s); g.stroke(); g.fillStyle = '#fff'; g.fillRect(0, -4 * s, 3 * s, 2 * s); g.fillRect(11 * s, -4 * s, 3 * s, 2 * s); g.fillStyle = INK; for (const [x, y] of [[-14, -13], [-6, -20], [4, -19], [11, -15]]) { g.beginPath(); g.arc(x * s, y * s, 7 * s, 0, 7); g.fill(); } }
  if (/eater|glutton/.test(k.kind)) { dot(g, { x: 3 * s, y: 7 * s }, 7 * s, '#f58d78'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-15 * s, -11 * s); g.lineTo(-17 * s, -24 * s); g.bezierCurveTo(-32 * s, -44 * s, -8 * s, -50 * s, 0, -40 * s); g.bezierCurveTo(12 * s, -50 * s, 32 * s, -38 * s, 16 * s, -24 * s); g.lineTo(14 * s, -11 * s); g.closePath(); g.fill(); g.stroke(); }
  if (k.kind === 'talker') { // 올백 머리, 마이크
    g.fillStyle = '#ffc917'; g.beginPath(); g.moveTo(-17 * s, 2 * s); g.bezierCurveTo(-27 * s, -26 * s, -4 * s, -35 * s, 13 * s, -29 * s); g.bezierCurveTo(29 * s, -25 * s, 25 * s, -9 * s, 13 * s, -9 * s); g.lineTo(-8 * s, -8 * s); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 5 * s; g.beginPath(); g.moveTo(-10 * s, 4 * s); g.quadraticCurveTo(2 * s, 21 * s, 18 * s, 13 * s); g.stroke(); dot(g, { x: 20 * s, y: 12 * s }, 7 * s, INK); dot(g, { x: 20 * s, y: 12 * s }, 4.5 * s, '#b9bcc4'); g.lineWidth = 3;
  }
  if (k.kind === 'gamer') { g.lineWidth = 9 * s; g.beginPath(); g.arc(-1 * s, 0, r + 4 * s, Math.PI * 1.02, Math.PI * 1.85); g.stroke(); g.strokeStyle = '#ff3fa4'; g.lineWidth = 4 * s; g.stroke(); dot(g, { x: -4 * s, y: 2 * s }, 10 * s, INK); dot(g, { x: -4 * s, y: 2 * s }, 7 * s, '#ff3fa4'); dot(g, { x: -4 * s, y: 2 * s }, 3 * s, '#35e0ff'); g.strokeStyle = INK; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-2 * s, 9 * s); g.quadraticCurveTo(4 * s, 17 * s, 14 * s, 12 * s); g.stroke(); }
  if (k.kind === 'fool') { g.fillStyle = '#ffc917'; g.beginPath(); g.arc(0, -7 * s, 17 * s, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e5261f'; g.beginPath(); g.moveTo(-6 * s, -7 * s); g.quadraticCurveTo(0, -30 * s, 6 * s, -7 * s); g.fill(); const w = Math.cos(t * 16) * 20 * s; g.beginPath(); g.moveTo(0, -23 * s); g.lineTo(0, -31 * s); g.stroke(); g.lineWidth = 8 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, -31 * s); g.lineTo(w, -31 * s); g.stroke(); g.strokeStyle = '#2456a6'; g.lineWidth = 4 * s; g.stroke(); g.fillStyle = '#ff7f92'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(9 * s, 14 * s, 4 * s, 7 * s, 0, 0, 7); g.fill(); g.stroke(); }
}

// 메카혜찬: 장갑판을 하나씩 얹어 그린다
function drawMecha(g, P, e, o) {
  const s = e.sc, f = e.face, hot = e.look.hot, fl = o.flash, t = o.time || 0, C = c => fl ? '#fff' : c;
  const Z = e.look.lv3, off = e.look.off, W1 = C(Z ? '#2a2533' : off ? '#6b5f5c' : hot ? '#e8281e' : '#f3f1ea'), W2 = C(Z ? '#17141d' : off ? '#4a4240' : hot ? '#9c130e' : '#b9bcc4'), D = C(Z ? '#4d1560' : '#2b2d3a'), R = C(Z ? '#8c0f3a' : off ? '#3b3331' : hot ? '#5c0a0a' : '#d11f2a'), Y = C('#ffc22e'), glow = Z ? '#ff3df0' : off ? '#1a1615' : hot ? '#ffd23f' : '#4ff0ff';
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK;
  const poly = (o0, a, pts, c, lw = 4) => { g.save(); g.translate(o0.x, o0.y); g.rotate(a); g.scale(s * f, s); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = lw / s; g.stroke(); g.restore(); };
  const A = (a, b) => -Math.atan2(b.x - a.x, b.y - a.y);            // 위→아래 방향 각도
  const L = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) / s;
  const aura = (p, r, c) => { const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); };
  const arm = (el, ha, back) => {
    limb(g, P.nk, P[el], P[ha], 15 * s, INK); limb(g, P.nk, P[el], P[ha], 8 * s, D);
    const a = A(P[el], P[ha]), l = L(P[el], P[ha]);
    poly(P[el], a, [[-7, 2], [9, 0], [14, l * .45], [10, l + 3], [-10, l + 3], [-12, l * .4]], back ? W2 : W1); poly(P[el], a, [[8, 5], [18, 2], [12, l * .6]], Y, 3); poly(P[el], a, [[-6, l * .55], [6, l * .55], [6, l * .72], [-6, l * .72]], fl ? '#fff' : glow, 2);
    poly(P[ha], a, [[-9, -5], [10, -5], [13, 6], [6, 15], [-8, 14], [-12, 5]], D);
    const u = A(P.nk, P[el]); poly(P.nk, u, [[-20, -10], [-6, -19], [16, -15], [23, 0], [16, 15], [-13, 17], [-23, 5]], back ? C('#8d131c') : R); if (!back) poly(P.nk, u, [[-12, -3], [12, -6], [13, 1], [-11, 6]], Y, 2);
  };
  const leg = (kn, ft, back) => {
    limb(g, P.hp, P[kn], P[ft], 18 * s, INK); limb(g, P.hp, P[kn], P[ft], 10 * s, D);
    const a = A(P.hp, P[kn]), l = L(P.hp, P[kn]), b = A(P[kn], P[ft]), m = L(P[kn], P[ft]);
    poly(P.hp, a, [[-10, 3], [12, 1], [13, l - 4], [-8, l - 4]], back ? W2 : W1); poly(P[kn], b, [[-9, 4], [11, 2], [16, m * .6], [12, m + 2], [-14, m + 2], [-15, m * .5]], back ? C('#8d131c') : R);
    poly(P[kn], b, [[-10, -8], [8, -11], [17, 0], [8, 10], [-8, 8]], Y); poly(P[ft], 0, [[-14, -8], [8, -8], [25, 2], [25, 7], [-17, 7]], back ? W2 : W1);
  };
  const up = A(P.nk, P.hp), B = { x: P.nk.x - 13 * s * f, y: P.nk.y + 10 * s };
  if (hot && !Z && !off && !fl) aura({ x: P.nk.x, y: P.nk.y + 30 * s }, 140 * s, 'rgba(255,50,10,.6)');
  if (Z && !fl && !(e.act === 'fake' && e.st === 'wind')) { aura({ x: P.nk.x, y: P.nk.y + 30 * s }, 150 * s, 'rgba(255,61,240,.5)'); const w = Math.sin(t * 5) * .08; g.save(); g.globalAlpha *= .88; for (const [a, l] of [[2.55, 128], [2.02, 138], [1.5, 118], [.98, 90]]) { poly(B, up + (a + w) * f, [[-9, 4], [11, 0], [17, l * .55], [0, l], [-15, l * .5]], '#ff3df0', 4); poly(B, up + (a + w) * f, [[-3, 10], [5, 8], [8, l * .5], [0, l * .82], [-6, l * .46]], '#ffd0fb', .1); } g.restore(); }
  // 추진기 날개와 불꽃
  for (const [i, a] of [[0, .5], [1, 1.02]]) { const fl2 = off ? 0 : (26 + Math.sin(t * 30 + i * 2) * 8) * (hot ? 1.9 : 1); poly(B, up + a * f, [[-5, 40], [7, 40], [1, 40 + fl2]], hot ? '#ffe27a' : '#ff8a1f', 0.1); poly(B, up + a * f, [[-9, 0], [6, -3], [12, 40], [4, 46], [-10, 38]], i ? D : R); }
  for (const i of [0, 1]) poly(B, up + (2.25 + i * .42) * f, [[-5, 0], [7, 0], [3, 62 - i * 10], [-12, 44]], i ? W1 : R);
  arm('eB', 'hB', 1); leg('kB', 'fB', 1); leg('kF', 'fF');
  const T = L(P.nk, P.hp); // 몸통
  poly(P.nk, up, [[-13, T * .5], [12, T * .5], [11, T + 5], [-12, T + 5]], D); poly(P.nk, up, [[-16, T - 4], [15, T - 4], [19, T + 10], [4, T + 16], [-19, T + 9]], W1); poly(P.nk, up, [[4, T - 3], [13, T - 3], [12, T + 13], [6, T + 15]], R, 3);
  poly(P.nk, up, [[-22, -6], [17, -8], [27, 10], [16, T * .68], [-13, T * .68], [-24, 14]], W1); poly(P.nk, up, [[6, -7], [17, -8], [27, 10], [18, T * .6]], R); poly(P.nk, up, [[-22, -6], [-10, -7], [-9, T * .66], [-13, T * .68], [-24, 14]], W2, 2);
  const core = { x: P.nk.x * .66 + P.hp.x * .34 + 5 * s * f, y: P.nk.y * .66 + P.hp.y * .34 }; if (!off) aura(core, (hot ? 46 : 32) * s, Z ? 'rgba(255,61,240,.9)' : hot ? 'rgba(255,190,60,.9)' : 'rgba(90,240,255,.75)'); dot(g, core, 9 * s, INK); dot(g, core, 6.5 * s, glow); dot(g, core, 3 * s, '#fff');
  // 머리
  const H = P.hd, an = Math.atan2(H.x - P.nk.x, P.nk.y - H.y);
  for (const j of [0, 1]) { const y0 = H.y - 2 * s, x0 = H.x - 14 * s * f; for (const [w, c] of [[11, INK], [6, C('#e5261f')]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - 26 * s * f, y0 - 12 * s + Math.sin(t * 9 + j) * 7, x0 - 50 * s * f, y0 + (j * 16 - 4) * s + Math.cos(t * 8 + j) * 9); g.stroke(); } } g.strokeStyle = INK;
  poly(H, an, [[-16, -12], [-4, -21], [11, -17], [18, -4], [15, 13], [5, 18], [-10, 14], [-18, 4]], W1); poly(H, an, [[-17, -3], [-8, -5], [-6, 13], [-12, 13], [-18, 4]], W2, 2); poly(H, an, [[2, 4], [17, 3], [15, 13], [5, 18]], D, 2); poly(H, an, [[-2, -21], [7, -19], [8, -7], [0, -7]], R, 3);
  poly(H, an, [[-4, -6], [19, -5], [18, 3], [0, 3]], INK, 1); poly(H, an, [[2, -4], [18, -3], [15, 1], [5, 1]], fl ? '#fff' : Z ? '#ff3df0' : off ? '#1a1615' : hot ? '#ffd23f' : glow, .1);
  poly(H, an, [[6, -12], [29, -37], [14, -9]], Y, 3); poly(H, an, [[5, -12], [-15, -40], [-1, -10]], Y, 3);
  if (e.act === 'laser' && e.st === 'wind') { const p = { x: core.x + 30 * s * f, y: core.y }; aura(p, 70 * (1 - e.t / e.tw) * s * .6 + 10, 'rgba(255,220,90,1)'); }
  arm('eF', 'hF');
}

// ---------- 등장 컷 ----------
function drawIntro() {
  const I = G.intro, k = 2.7 - I.t, b = I.boss, L = b.look, tall = VW < 700, inn = Math.min(1, k * 5), out = Math.max(0, 1 - I.t * 6), ease = 1 - (1 - inn) ** 3, S = tall ? 2.1 : 2.6;
  g.setTransform(SC, 0, 0, SC, 0, 0); g.fillStyle = '#ffc917'; g.fillRect(0, 0, VW, VH); if (out) g.translate(0, -out * VH);
  g.fillStyle = L.kind === 'mecha' ? '#a3160f' : L.card || L.body; g.beginPath();
  if (tall) { g.moveTo(0, VH * .16); g.lineTo(VW, VH * .08); g.lineTo(VW, VH * .66 * ease); g.lineTo(0, VH * .74 * ease); } else { g.moveTo(VW * (1 - .64 * ease), 0); g.lineTo(VW, 0); g.lineTo(VW, VH); g.lineTo(VW * (1 - .52 * ease), VH); } g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(22,17,15,.3)'; for (let y = 0, j = 0; y < VH; y += 16, j++) for (let x = j % 2 * 8; x < VW; x += 16) { const r = 7 * (y / VH) ; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.35)'; const bx = tall ? VW * .6 : VW * .74, by = tall ? VH * .4 : VH * .46; for (let i = 0; i < 38; i++) { const a = i * 1.7 + (k * 24 | 0), r = 190 + i * 37 % 120; g.lineWidth = 2 + i % 4; g.beginPath(); g.moveTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); g.lineTo(bx + Math.cos(a) * 1200, by + Math.sin(a) * 1200); g.stroke(); } g.restore();
  const put = (e, x, y) => { g.save(); g.translate(x, y); drawBody(g, skeleton(e), e, { time: k + 1, yell: 1 }); g.restore(); }, brea = Math.sin(k * 5) * .04;
  put({ ...b, x: 0, y: 0, rot: 0, act: null, st: 'idle', face: -1, sc: S * (L.kind === 'mecha' ? .94 : 1) * Math.sqrt(b.sc / 1.6), pose: POSE[{ mecha: 'roar', king: 'wide', coder: 'guardW', eater: 'slamW', talker: 'roar', monk: 'pray', glutton: 'wide', gamer: 'crouch', fool: 'spin' }[L.kind]].map((v, i) => v + (i < 6 ? brea : 0)) }, bx + (1 - ease) * VW, tall ? VH * .63 : VH * .93);
  put({ ...G.p, x: 0, y: 0, rot: 0, st: 'idle', face: 1, sc: S * (tall ? .62 : .78), pose: POSE.guardW }, (tall ? VW * .16 : VW * .13) - (1 - ease) * VW, tall ? VH * .72 : VH * .99);
  g.save(); g.translate(tall ? 24 : 30 - (1 - ease) * 300, tall ? VH * .84 : VH * .33); g.rotate(-.05);
  label(I.tag, 4, tall ? -76 : -Math.min(98, VW * .098) - 8, tall ? 27 : 34, PAPER); label(`'${b.name}'`, 0, 0, tall ? 64 : Math.min(90, VW * .086), '#fff'); label(I.line, 4, 36, tall ? 20 : 23, PAPER); g.restore();
  if (k < .12) { g.fillStyle = '#fff'; g.fillRect(0, 0, VW, VH); }
}
