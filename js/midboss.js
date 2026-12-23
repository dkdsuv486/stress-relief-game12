// ===== 중간 보스 추가 패턴과 광폭화 =====
const later = (e, f) => { const G0 = G; return () => { if (G === G0 && !e.dead) f(); }; };
const drop = (art, x, z, r, t, d) => G.zones.push({ k: 'drop', art, x: clamp(x, 20, W - 20), z: clamp(z, 5, DEP), r, t, max: t, d });
const rowLanes = (e, col, d) => { const safe = Math.random() * 4 | 0; Snd.play('warn'); LANES.forEach((z, i) => { if (i !== safe) G.zones.push({ k: 'lane', col, x: 0, z, t: 1.25, max: 1.25, d: e.d * d }); }); };
Object.assign(ACT, {
  // 체력이 절반이 되면 폭주
  furious: { w: 1.2, a: .3, wp: 'roar', ap: 'roar', ok: () => 0, wind: (e, dt) => { shake(8); every(e, dt, .06, () => bits(3, e.x + rnd(-45, 45), 10, e.z, rnd(-1, 1), 380, 'fire', ['#ff5a1f', '#e5261f', '#ffc917'])); }, start: e => { G.white = .12; shake(24); Snd.play('boom'); G.zones.push({ k: 'wave', x: e.x, z: e.z, r: 0, t: 3, max: 3, d: e.d * .5 }); e.cool = .1; } },
  // 뿌꾸뿌꾸: 무한 루프, 방화벽, 블루스크린
  loop:   { w: .6, a: 1.5, wp: 'roar', ap: 'slam', ok: () => 1, start: e => word('무한 루프', e.x, 200, e.z, 1), tick: (e, dt) => every(e, dt, .95, () => rowLanes(e, '#39e07a', .55)) },
  fwall:  { w: .7, a: .5, wp: 'wide', ap: 'clap', ok: () => 1, start: e => { word('방화벽 가동', e.x, 200, e.z, 1); [0, 1.1].forEach((w, i) => G.zones.push({ k: 'wall', col: '#39e07a', dir: i ? -1 : 1, wait: w, z: 0, t: 6, max: 6, d: e.d * .6 })); } },
  blue:   { w: .7, a: 1.9, wp: 'slamW', ap: 'roar', ok: () => 1, start: e => word('블루스크린!', e.x, 210, e.z, 1), tick: (e, dt) => every(e, dt, .2, () => drop('err', G.p.x + rnd(-120, 120), G.p.z + rnd(-40, 40), 74, 1, e.d * .5)) },
  // 지우지우: 속사포 랩, 마이크 드롭, 스피커 낙하
  rap:    { w: .5, a: 1.8, wp: 'guardW', ap: 'cross', ok: ad => ad > 100, start: e => word('속사포 랩', e.x, 200, e.z, 1), tick: (e, dt) => every(e, dt, .42, () => { const safe = Math.random() * 5 | 0; [20, 60, 100, 140, 180].forEach((z, i) => { if (i !== safe) volley(e, 'talk', ['야', '어?', '왜', '뭐', '그래서', '아니'], z, .5, 430); }); }) },
  mic:    { w: .4, a: 1.1, wp: 'crouch', ap: 'slam', ok: () => 1, start: e => { e.armor = 2; const p = G.p; e.jx = clamp(p.x, 30, W - 30); e.jz = p.z; e.x0 = e.x; e.z0 = e.z; Snd.play('whoosh'); word('마이크 드롭', e.x, 200, e.z, 1); G.zones.push({ k: 'head', x: e.jx, z: e.jz, r: 98, t: .75, max: .75, d: e.d * .8 }); }, tick: e => { const u = clamp((1.1 - e.t) / .75, 0, 1); e.x = e.x0 + (e.jx - e.x0) * u; e.z = e.z0 + (e.jz - e.z0) * u; e.y = Math.sin(u * 3.14) * 210; if (u >= 1 && !e.done) { e.done = 1; e.y = 0; G.zones.push({ k: 'wave', x: e.x, z: e.z, r: 60, t: 3, max: 3, d: e.d * .5 }); } }, end: e => { e.y = 0; } },
  speaker:{ w: .7, a: 1.7, wp: 'win', ap: 'win', ok: () => 1, start: e => word('볼륨 최대로!', e.x, 210, e.z, 1), tick: (e, dt) => every(e, dt, .21, () => drop('spk', G.p.x + rnd(-110, 110), G.p.z + rnd(-36, 36), 78, .95, e.d * .55)) },
  // 탁구탁구: 튕기는 탁구공, 연속 점멸(flash), 네온 레이저
  ping:   { w: .5, a: 1, wp: 'swingW', ap: 'swing', ok: () => 1, start: e => word('스매시!', e.x, 190, e.z, 1), tick: (e, dt) => every(e, dt, .24, () => { Snd.play('metal'); G.shots.push({ k: 'ping', x: e.x + e.face * 40, z: e.z, y: 70, vx: e.face * rnd(430, 560), vz: rnd(-190, 190), bn: 3, d: e.d * .5, life: 4.2, r: 0 }); }) },
  neon:   { w: .55, a: 1.7, wp: 'roar', ap: 'jab', ok: () => 1, start: e => word('궁극기 발동', e.x, 190, e.z, 1), tick: (e, dt) => every(e, dt, .8, () => rowLanes(e, '#35e0ff', .6)) },
  // 바보온달: 책상 던지기, 배치기 점프, 떼쓰기
  desks:  { w: .6, a: 1, wp: 'slamW', ap: 'clap', ok: ad => ad > 110, start: e => word('이거 뭐지? 에잇!', e.x, 200, e.z, 1), tick: (e, dt) => every(e, dt, .3, () => volley(e, 'desk', null, G.p.z + rnd(-34, 34), .75, 460)) },
  belly:  { w: .4, a: 1.2, wp: 'crouch', ap: 'spin', ok: () => 1, start: e => { ACT.mic.start(e); G.words.pop(); word('배치기!', e.x, 200, e.z, 1); e.bl = 0; }, tick: e => ACT.mic.tick(e), end: e => { e.y = 0; e.bl = (e.bl || 0) + 1; } },
  tantrum:{ w: .5, a: 2, wp: 'slamW', ap: 'slam', ok: () => 1, start: e => word('싫어 싫어 싫어!', e.x, 210, e.z, 1), tick: (e, dt) => every(e, dt, .62, () => { Snd.play('boom'); shake(15); ring(e.x, e.z, 150, '#ff7a1f'); G.zones.push({ k: 'wave', x: e.x, z: e.z, r: 0, t: 3, max: 3, d: e.d * .5 }); }), end: e => { word('헥헥…', e.x, 190, e.z); dizzy(e, 1.5); } },
});
function goFurious(e) {
  e.mad = 1; e.p2 = 1; e.look.mad = 1; e.E.speed *= 1.25; e.E.moves = [...e.E.moves, ...(e.E.moves2 || [])]; e.y = 0; e.rot = 0; e.aim = 0; e.ri = -1; e.tk = 0; G.zones = [];
  e.st = 'wind'; e.act = 'furious'; e.t = e.tw = ACT.furious.w; G.banner = { a: '광폭화', b: '', t: .8, rage: 1 }; word(e.E.madWord || '크아아!', e.x, 210, e.z, 1); Snd.play('boom'); Snd.fast = true;
}
function madAura(e) { const y = -80 * e.sc, r = (105 + Math.sin(performance.now() * .015) * 9) * e.sc, v = g.createRadialGradient(e.x, y, 20, e.x, y, r); v.addColorStop(0, 'rgba(255,50,10,.7)'); v.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = v; g.beginPath(); g.arc(e.x, y, r, 0, 7); g.fill(); }
function dropMeds(dt) { // 최종 보스전 회복약
  const b = G.foes.find(e => e.E.phase2); if (!b || G.p.dead || /fake|nirvana|mutate|enter|strip/.test(b.act) && b.st === 'wind') return;
  G.medT = (G.medT ?? 7) - dt; if (G.medT > 0) return; G.medT = 10; if (G.items.filter(i => i.k === 'med').length >= 2) return;
  const x = clamp(G.cam + rnd(-.36, .36) * VW, 40, W - 40); G.items.push({ k: 'med', x, z: rnd(20, DEP - 8), y: 330, t: 0 }); word('회복약!', x, 200, 40); Snd.play('pick');
}
function drawMed() { g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; const v = g.createRadialGradient(0, -14, 4, 0, -14, 46); v.addColorStop(0, 'rgba(120,255,150,.75)'); v.addColorStop(1, 'rgba(120,255,150,0)'); g.fillStyle = v; g.beginPath(); g.arc(0, -14, 46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-7, -34); g.lineTo(7, -34); g.lineTo(7, -24); g.lineTo(16, -8); g.quadraticCurveTo(17, 8, 0, 8); g.quadraticCurveTo(-17, 8, -16, -8); g.lineTo(-7, -24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e5261f'; g.beginPath(); g.moveTo(-13, -10); g.lineTo(13, -10); g.quadraticCurveTo(14, 5, 0, 5); g.quadraticCurveTo(-14, 5, -13, -10); g.fill(); g.fillStyle = '#fff'; g.fillRect(-2.5, -8, 5, 11); g.fillRect(-5.5, -5, 11, 5); g.fillStyle = '#8a4a1c'; g.fillRect(-9, -41, 18, 9); g.strokeRect(-9, -41, 18, 9); g.restore(); }
function midShot(s) {
  if (s.k === 'ping') { const d = Math.sign(s.vx); g.fillStyle = 'rgba(53,224,255,.45)'; g.beginPath(); g.moveTo(0, -11); g.lineTo(-d * 62, 0); g.lineTo(0, 11); g.fill(); dot(g, { x: 0, y: 0 }, 16, s.mine ? '#e5261f' : INK); dot(g, { x: 0, y: 0 }, 12, '#ff9a1f'); dot(g, { x: -4, y: -4 }, 4, '#fff'); return 1; }
  if (s.k === 'desk') { g.rotate(s.r * .5); g.translate(-20, 40); drawProp(g, { k: 'desk', x: 0, shake: 0, hp: 1, max: 1 }); return 1; }
}
function drawDrops() {
  for (const z of G.zones) if (z.k === 'drop' && z.art !== 'tent' && z.art !== 'none' && z.t < .5) {
    g.save(); g.translate(z.x, FY + z.z - z.t * 1300); g.rotate(Math.sin(z.x) * .15); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round';
    if (z.art === 'slime') gluttonDrop(z);
    else if (z.art === 'err') { g.fillStyle = '#2456d6'; g.fillRect(-52, -78, 104, 74); g.strokeRect(-52, -78, 104, 74); g.fillStyle = '#fff'; g.fillRect(-52, -78, 104, 15); g.strokeRect(-52, -78, 104, 15); g.font = '32px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(':(', 0, -34); }
    else { g.fillStyle = '#2b2d3a'; g.fillRect(-34, -100, 68, 98); g.strokeRect(-34, -100, 68, 98); for (const [y, r] of [[-74, 15], [-32, 24]]) { dot(g, { x: 0, y }, r, '#c2246b'); dot(g, { x: 0, y }, r * .72, INK); dot(g, { x: 0, y }, r * .3, '#ffc917'); } }
    g.restore();
  }
}
