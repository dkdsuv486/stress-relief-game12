// 음원 파일 없이 소리를 직접 합성합니다.
const Snd = {
  on: true, boss: false, ac: null, step: 0, next: 0, heat: 0, playing: false,
  init() {
    if (this.ac) { this.ac.resume(); return; }
    try {
      const a = this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.out = a.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.connect(a.destination);
      this.mus = a.createGain(); this.mus.gain.value = .32; this.mus.connect(this.out);
      const n = this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      setInterval(() => this.tick(), 60);
    } catch (e) { this.ac = null; }
  },
  env(g, v, t, dur) { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); },
  hiss(v, dur, f, type = 'lowpass', t = this.ac.currentTime, to = this.out, f2) {
    const a = this.ac, s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + dur);
    this.env(g, v, t, dur); s.connect(q).connect(g).connect(to); s.start(t, Math.random() * .4, dur);
  },
  tone(v, dur, f1, f2, type = 'sine', t = this.ac.currentTime, to = this.out) {
    const a = this.ac, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    this.env(g, v, t, dur); o.connect(g).connect(to); o.start(t); o.stop(t + dur);
  },
  play(k) {
    if (!this.ac || !this.on) return;
    const r = .9 + Math.random() * .2;
    if (k === 'hit') { this.hiss(.7, .09, 2600 * r, 'lowpass', undefined, undefined, 300); this.tone(.8, .12, 190 * r, 50); }
    if (k === 'heavy') { this.hiss(1, .22, 3200 * r, 'lowpass', undefined, undefined, 160); this.tone(1.1, .32, 150 * r, 30); this.hiss(.35, .06, 5000, 'highpass'); }
    if (k === 'metal') { this.play('heavy'); this.tone(.3, .35, 920 * r, 840, 'triangle'); this.tone(.2, .28, 1490 * r, 1400, 'triangle'); }
    if (k === 'whoosh') this.hiss(.16, .13, 700 * r, 'bandpass', undefined, undefined, 2400);
    if (k === 'break') { this.hiss(.8, .3, 4200 * r, 'highpass', undefined, undefined, 900); this.tone(.6, .2, 120, 40); }
    if (k === 'boom') { this.hiss(1.3, .8, 1600, 'lowpass', undefined, undefined, 60); this.tone(1.3, .7, 110, 22); }
    if (k === 'hurt') { this.hiss(.5, .1, 900); this.tone(.5, .18, 260, 80, 'square'); }
    if (k === 'pick') { this.tone(.2, .09, 520, 540, 'square'); this.tone(.2, .14, 780, 800, 'square', this.ac.currentTime + .08); }
    if (k === 'warn') this.tone(.09, .1, 880, 860, 'square');
    if (k === 'dodge') this.tone(.25, .3, 1200, 300, 'triangle');
  },
  tick() {
    const a = this.ac; if (!this.playing || !this.on || a.state !== 'running') { this.next = 0; return; }
    if (this.next < a.currentTime) this.next = a.currentTime + .03;
    const bass = this.boss ? [41, 0, 41, 41, 44, 0, 41, 41, 49, 0, 41, 41, 46, 44, 41, 39] : [41, 41, 0, 41, 49, 0, 41, 0, 41, 41, 0, 55, 0, 49, 46, 0];
    while (this.next < a.currentTime + .16) {
      const s = this.step++ % 32, i = s % 16, t = this.next, m = this.mus, lift = s > 15 ? 1.122 : 1;
      if (i % 4 === 0) this.tone(1, .2, 140, 38, 'sine', t, m);
      if (i % 8 === 4) this.hiss(.7, .16, 1500, 'highpass', t, m);
      if (this.heat > .15) this.hiss(i % 2 ? .12 : .25, .04, 7500, 'highpass', t, m);
      if (bass[i]) this.tone(.42, .15, bass[i] * 2 * lift, bass[i] * 2 * lift * .98, 'sawtooth', t, m);
      if (this.heat > .5 && i % 3 === 0) this.tone(.16, .1, 329 * lift * (i % 2 ? 1.2 : 1), 320 * lift, 'square', t, m);
      this.next += 60 / (this.fast ? 190 : this.boss ? 172 : 148) / 4;
    }
  },
};
