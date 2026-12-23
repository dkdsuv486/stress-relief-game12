// ===== 게임 밸런스: 숫자를 바꾸면 게임이 바로 달라집니다 =====

// 바닥의 세로 폭 (클수록 위아래로 넓게 움직입니다)
const DEP = 200;

// 적에게 붙는 기본 이름 (제목 화면에 적은 이름이 우선합니다)
const NAMES = ['숙제', '쪽지시험', '수행평가', '월요일 1교시', '모의고사', '벌점', '발표', '오답노트', '조별과제', '야자'];

// 스테이지 순서. boss가 있으면 그 반을 정리한 뒤 보스전이 열립니다.
// moves에 쓸 수 있는 기술: punch, slam, charge 와 js/boss.js의 ACT 목록
const STAGES = [
  { n: '1학년 1반', sign: '1-1', boss: { name: '뿌꾸뿌꾸', tag: '코딩천재', line: '"네 움직임, 이미 디버깅 끝났어."', kind: 'coder', madWord: '커피 더 가져와!', hp: 1500, d: 30, poise: 330, speed: 140, scale: 1.45, body: '#1d6b4a', skin: '#f2b98a', moves: ['code', 'summon', 'loop', 'punch'], moves2: ['fwall', 'blue'] } },
  { n: '1학년 2반', sign: '1-2', boss: { name: '지우지우', tag: '말빨천재', line: '"아니 근데 내 말 좀 들어 봐."', kind: 'talker', madWord: '말 끊지 말라고!', hp: 1850, d: 32, poise: 330, speed: 145, scale: 1.55, body: '#c2246b', skin: '#f5b99a', moves: ['talk', 'brag', 'shout', 'mic', 'punch'], moves2: ['rap', 'speaker'] } },
  { n: '급식실', sign: '급식실', only: 1, boss: { name: '먹방대마왕', tag: '진짜 중간 보스', line: '"메뉴판에 네 이름이 있던데?"', kind: 'glutton', phase2: 1, phases: 2, trans2: 'mutate', fat: 2.7, hp: 1150, hp2: 1.25, d: 23, poise: 280, speed: 110, scale: 1.6, body: '#d9571e', skin: '#f5b08c', card: '#7a2f6b', moves: ['roll', 'suck', 'food', 'belly', 'slam', 'punch'], moves2: ['tongue', 'tent', 'puke', 'quake', 'rush', 'suck'] }, // only: 잡몹 없이 보스만
    boss2: { name: '존잘대왕', tag: '블랙홀을 품은 남자', line: '"잘생긴 건 죄가 아니야. 무기지."', kind: 'king', phase2: 1, phases: 2, trans2: 'strip', fat: 2.45, hp: 1450, hp2: 1.3, d: 34, poise: 290, speed: 145, scale: 1.6, body: '#f7f7f4', skin: '#e6a878', legs: '#2f4a7a', card: '#3a1f78', moves: ['punch', 'slam', 'charge', 'flex', 'hair'], moves2: ['pull', 'release', 'orbs', 'collapse', 'warp'] } },
  { n: '1학년 3반', sign: '1-3', boss: { name: '탁구탁구', tag: '게임천재', line: '"튜토리얼부터 다시 하고 와."', kind: 'gamer', madWord: '이제 본캐로 간다', hp: 1950, d: 24, poise: 330, speed: 160, scale: 1.45, body: '#4a2a9c', skin: '#f0c19a', moves: ['blink', 'pixel', 'ping', 'punch'], moves2: ['flash', 'neon'] } },
  { n: '1학년 4반', sign: '1-4', boss: { name: '바보온달', tag: '바보', line: '"근데 우리 왜 싸우더라?"', kind: 'fool', madWord: '으아아 화났다!', hp: 2000, d: 23, poise: 350, speed: 155, scale: 1.55, body: '#2f8fd0', skin: '#f7c59b', moves: ['spin', 'trip', 'desks', 'punch'], moves2: ['belly', 'tantrum'] } },
  { n: '교무실', sign: '교무실', final: 1, bosses: [{ name: '메카혜찬', tag: '전지전능', line: '"약점 분석 완료. 너는 나를 못 이긴다."', kind: 'mecha', phase2: 1, hp: 1250, hp2: 1.2, hp3: 1.45, poise: 300, speed: 185, scale: 1.72, body: '#d11f2a', skin: '#cdd7dd', moves: ['laser', 'rockets', 'rush', 'quake', 'punch'], moves2: ['lanes', 'flash'], moves3: ['breath', 'meteor', 'sweep', 'tail', 'rush', 'quake', 'laser'] }, // 3페이즈는 메카 드래곤
    { name: '석가유로', tag: '천상천하', line: '"성불할 시간이다, 어린 중생아."', kind: 'monk', phase2: 1, hp: 1160, hp2: 1.2, hp3: 1.45, trans3: 'nirvana', rage: ['화난 스님', '못 참겠다!'], angry: 1.12, poise: 270, speed: 165, scale: 1.6, body: '#cfc8ba', skin: '#e9b98e', legs: '#8f877a', shoe: '#5d4630', card: '#c8641e',
      moves: ['headbutt', 'palms', 'beads', 'dive'], moves2: ['whirl'], moves3: ['laser', 'hands', 'thousand', 'lanes'] }] }, // 교무실 보스는 이 목록에서 랜덤
];
const ROUNDS = STAGES.flatMap((s, i) => s.final ? [{ s: i, bosses: s.bosses }] : s.only ? [{ s: i, boss: s.boss }, { s: i, boss: s.boss2, cut: 1 }] : s.boss ? [{ s: i }, { s: i, boss: s.boss }] : [{ s: i }]);

const PLAYER = { hp: 120, speed: 265 };

// 고를 수 있는 주인공. fist 주먹 배율, leg 발차기 배율, spd 속도 배율, show 선택 화면 막대(5점 만점)
const HEROES = [
  { name: '혜찬', type: '강한 주먹, 빠른 스피드', hp: 150, fist: 1.5, leg: 1.1, spd: 1.24, ult: 'giant', ultName: '거인 변신', ultText: '몸집, 공격력, 체력이 엄청나게 커진다', pose: 'guardW', card: '#ffc917', show: { 주먹: 5, 발차기: 3, 속도: 5, 체력: 4 },
    look: { hero: 'hyechan', body: '#fffaf0', dark: '#d6c7ab', skin: '#f4b183', legs: '#26305c', shoe: '#e5261f', hair: '#16110f', band: '#e5261f', tie: '#e5261f', glove: '#e5261f', wrap: '#fff' } },
  { name: '강희', type: '강력한 발차기', hp: 155, fist: 1.08, leg: 1.75, spd: 1.12, ult: 'ball', ultName: '불꽃 슛', ultText: '축구공을 강하게 차서 벽에 튕기며 전부 쓸어버린다', pose: 'kick', card: '#45c4c0', show: { 주먹: 2, 발차기: 5, 속도: 4, 체력: 3 },
    look: { hero: 'ganghee', body: '#e5261f', dark: '#a3160f', skin: '#f6bd93', legs: '#16213f', sock: '#ffffff', shoe: '#ffc917', hair: '#7a4320' } },
  { name: '선우', type: '균형 잡힌 밸런스형', hp: 185, fist: 1.4, leg: 1.4, spd: 1.1, ult: 'clone', ultName: '분신술', ultText: '안경을 벗어던지고 분신 둘과 함께 싸운다', pose: 'hookW', card: '#8f7cf0', show: { 주먹: 4, 발차기: 4, 속도: 4, 체력: 4 },
    look: { hero: 'sunwoo', body: '#2b2f3a', dark: '#15171e', skin: '#e9a878', legs: '#23252e', shoe: '#b3122a', hair: '#f4f6fb', glove: '#15171e', wrap: '#ffffff', glasses: 1, fat: 1.08, coat: '#15171e' } },
];
// 분신술: time 지속 시간(초), dmg 분신 공격력 배율
const CLONE = { time: 10, dmg: .5 };
// 거인 변신: time 지속 시간(초), size 크기, dmg 공격력 배율, hp 추가 체력, guard 받는 피해 배율, bossGuard 큰 보스에게 받는 피해 배율, splash 주먹 충격파 피해 배율 (0이면 끔)
const GIANT = { time: 9, size: 1.85, dmg: 2.1, hp: 130, reach: 1.55, guard: .6, bossGuard: 1.15, splash: 0 };
for (const h of HEROES) h.look.kind = 'hero';

// w 준비, a 타격, r 회수(초) / d 피해 / reach 거리 / kx 넉백 / ky 띄우기 / stop 타격 정지
const MOVES = {
  jab:   { pose: 'jab',   wind: 'guardW', w: .04, a: .07, r: .13, d: 9,  reach: 84,  kx: 70,  ky: 0,   stop: .045, step: 90,  word: '퍽', next: 'cross' },
  cross: { pose: 'cross', wind: 'jab',    w: .05, a: .08, r: .14, d: 11, reach: 90,  kx: 90,  ky: 0,   stop: .055, step: 120, word: '빡', next: 'hook' },
  hook:  { pose: 'hook',  wind: 'hookW',  w: .07, a: .08, r: .16, d: 15, reach: 88,  kx: 130, ky: 0,   stop: .08,  step: 130, word: '뻑', next: 'upper' },
  upper: { pose: 'upper', wind: 'crouch', w: .09, a: .11, r: .24, d: 24, reach: 88,  kx: 170, ky: 640, stop: .13,  step: 160, word: '콰직', heavy: 1 },
  kick:  { pose: 'kick',  wind: 'kickW',  w: .13, a: .11, r: .22, d: 26, reach: 108, kx: 800, ky: 270, stop: .13,  step: 170, word: '쾅', heavy: 1 },
  knee:  { pose: 'knee',  wind: 'knee',   w: .01, a: .2,  r: .2,  d: 24, reach: 82,  kx: 620, ky: 380, stop: .12,  step: 620, word: '뻐억', heavy: 1 },
  swing: { pose: 'swing', wind: 'swingW', w: .1,  a: .09, r: .16, d: 30, reach: 128, kx: 560, ky: 260, stop: .12,  step: 120, word: '깡', heavy: 1, weapon: 1 },
};

const ENEMIES = {
  grunt:   { hp: 46,  speed: 125, d: 8,  reach: 72, wind: .5,  scale: 1,    poise: 0,  body: '#4d5a8f', skin: '#b9a3d6', legs: '#2b2f4c', pts: 100 },
  runner:  { hp: 30,  speed: 215, d: 6,  reach: 70, wind: .36, scale: .88,  poise: 0,  body: '#1b9e8f', skin: '#f0b25e', legs: '#17403c', pts: 140 },
  thrower: { hp: 34,  speed: 120, d: 8,  reach: 400,wind: .65, scale: .96,  poise: 0,  body: '#e07b1f', skin: '#a9cf7a', legs: '#5a3216', pts: 160 },
  tank:    { hp: 130, speed: 85,  d: 17, reach: 92, wind: .72, scale: 1.34, poise: 46, body: '#8c2f4b', skin: '#d98a7a', legs: '#33141f', pts: 300 },
  boss:    { hp: 620, speed: 105, d: 22, reach: 120,wind: .7,  scale: 1.75, poise: 150,body: '#1d1a1a', skin: '#e5534b', legs: '#0f0d0d', pts: 2500 },
};

// 업그레이드 목록은 js/upgrades.js에 있습니다.

// 스테이지별 색 (STAGES와 같은 순서)
const THEMES = [
  { sky: '#ffc917', far: '#f0a008', near: '#fbe9b8', trim: '#e5531f', floor: '#e9b870', line: '#cf9648' },
  { sky: '#8fdcf0', far: '#5fbfdc', near: '#d8f0ea', trim: '#1f8f86', floor: '#e2bf8d', line: '#c79d63' },
  { sky: '#ffb35c', far: '#ef8a35', near: '#f6e3c4', trim: '#9c3d1e', floor: '#cfd6cf', line: '#a9b4ab' },
  { sky: '#f9a58c', far: '#ee7f68', near: '#fbdccb', trim: '#c93a3a', floor: '#dca274', line: '#bf8050' },
  { sky: '#5b4bb5', far: '#44359a', near: '#b9abe6', trim: '#3b2a86', floor: '#8f7cc9', line: '#7461b3' },
  { sky: '#a3160f', far: '#7c0d08', near: '#c9c2b8', trim: '#3a3533', floor: '#8e8781', line: '#756e69' },
];
