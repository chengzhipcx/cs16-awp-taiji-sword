/**
 * 零依赖 Web Audio API 程序化音效：
 * - CS 1.6 脚步声（沙地 / 木箱 / 石台）
 * - 太极剑破空声、气劲嗡鸣、完美弹反金铁颤音
 * - 经典 AWP 狙击枪声 & 标靶击碎声
 * - 极简五声音阶古琴静谧环境音
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.bgmOn = false;
    this.bgmTimer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const len = this.ctx.sampleRate * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** CS 风格脚步声 */
  playStep(surface = 'sand') {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = surface === 'wood' ? 520 : surface === 'stone' ? 980 : 720;
    filter.Q.value = surface === 'wood' ? 2.4 : 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(surface === 'wood' ? 0.14 : 0.09, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.1);
  }

  /** 太极剑挥舞破空声 (soft/sharp/heavy) */
  playSwordWhoosh(style = 'soft') {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const dur = style === 'heavy' ? 0.42 : style === 'sharp' ? 0.28 : 0.34;

    // 风声滤波扫描
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = style === 'sharp' ? 3.5 : 2.0;
    const startFreq = style === 'heavy' ? 320 : 520;
    const peakFreq = style === 'sharp' ? 2100 : style === 'heavy' ? 1200 : 1450;
    filter.frequency.setValueAtTime(startFreq, t);
    filter.frequency.exponentialRampToValueAtTime(peakFreq, t + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(280, t + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(style === 'heavy' ? 0.24 : 0.17, t + dur * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.02);

    // 剑身轻鸣泛音
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(style === 'sharp' ? 1180 : 880, t);
    osc.frequency.exponentialRampToValueAtTime(style === 'sharp' ? 660 : 520, t + dur * 0.8);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.001, t);
    og.gain.linearRampToValueAtTime(0.055, t + 0.04);
    og.gain.exponentialRampToValueAtTime(0.0008, t + dur * 0.85);
    osc.connect(og).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  /** 太极云剑化劲：柔和太极气场嗡鸣 */
  playTaijiCloud() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(220, t);
    osc1.frequency.exponentialRampToValueAtTime(330, t + 0.38);
    osc2.frequency.setValueAtTime(440, t);
    osc2.frequency.exponentialRampToValueAtTime(528, t + 0.38);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.58);
    osc2.stop(t + 0.58);
  }

  /** 四两拨千斤 · 完美弹反 AWP 子弹金铁交鸣 + 太极震荡 */
  playParryDeflect() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // 清脆剑鸣泛音簇
    [1320, 1980, 2640, 3520].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t + 0.7);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.65 - i * 0.08);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.7);
    });

    // 低沉气劲冲击波
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, t);
    sub.frequency.exponentialRampToValueAtTime(48, t + 0.35);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.28, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    sub.connect(sg).connect(this.ctx.destination);
    sub.start(t);
    sub.stop(t + 0.4);
  }

  /** CS 1.6 经典 AWP 重狙枪声 */
  playAwpShot() {
    this.ensureContext();
    const t = this.ctx.currentTime;

    // 低频重炮轰鸣
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(170, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.28);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.32, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(og).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.34);

    // 爆裂硝烟噪声 + 靶场回响
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + 0.65);

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.38, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    src.connect(lp).connect(ng).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.75);
  }

  /** CS 1.6 经典 M4A1 消音点射音 */
  playRifleShot() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, t);
    bp.frequency.exponentialRampToValueAtTime(520, t + 0.09);
    bp.Q.value = 1.8;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.12);
  }

  /** 游身步瞬闪轻功破风声 */
  playDashWhoosh() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(900, t);
    hp.frequency.exponentialRampToValueAtTime(2800, t + 0.12);
    hp.frequency.exponentialRampToValueAtTime(420, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    src.connect(hp).connect(g).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.3);
  }

  /** 万剑归宗 · 剑阵齐鸣和弦音效 */
  playUltimateCast() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // 五声宫商角徵羽剑鸣共振
    [587.33, 880, 1174.66, 1318.5, 1760].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.92, t + i * 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq, t + i * 0.045 + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t + i * 0.045);
      g.gain.linearRampToValueAtTime(0.095 / (1 + i * 0.2), t + i * 0.045 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.045 + 0.85);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.9);
    });
  }

  /** 敌人近战匕首挥斩 / 剑刃交锋弹刀 */
  playBladeClash() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    [1680, 2420, 3290].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, t + 0.36);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  /** 击中/击碎木靶音效 */
  playTargetHit(headshot = false) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // 木头脆响
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = headshot ? 1800 : 900;
    bp.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.26, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.18);

    // 爆头清脆 ding 声
    if (headshot) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1480, t);
      osc.frequency.exponentialRampToValueAtTime(1760, t + 0.12);
      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.14, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(og).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    }
  }

  /** 极简五声音阶古琴/古筝拨弦环境音 */
  toggleGuqinBgm() {
    this.ensureContext();
    this.bgmOn = !this.bgmOn;
    if (this.bgmOn) {
      this._scheduleNote();
    } else if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    return this.bgmOn;
  }

  _scheduleNote() {
    if (!this.bgmOn) return;
    // 宫商角徵羽（D 五声音阶低中音区）
    const scale = [146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    // 轻微滑音韵味
    if (Math.random() < 0.35) {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.22);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.55);
    }

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(360, t + 2.4);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 2.6);

    osc.connect(filter).connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 2.7);

    const nextMs = 1500 + Math.random() * 2400;
    this.bgmTimer = setTimeout(() => this._scheduleNote(), nextMs);
  }
}
