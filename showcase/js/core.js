/* Core helpers: math, canvas, stage, audio primitives. */
(function () {
  const SG = window.SG = window.SG || {};

  SG.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  SG.lerp = (a, b, t) => a + (b - a) * t;
  SG.rand = (a, b) => a + Math.random() * (b - a);
  SG.rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  SG.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length) % arr.length];
  SG.fmt = (n) => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : Math.floor(n).toLocaleString('en-US');

  SG.P = {
    ink: '#0d1119', cream: '#f6f1e4', coral: '#ff7a59', cyan: '#6fd3ff',
    mint: '#63e6b0', gold: '#f6c86a', violet: '#b79bff', rose: '#ff8fb1',
    slate: '#93a0b8', deep: '#1a2233'
  };

  SG.text = function (ctx, str, x, y, o) {
    o = o || {};
    const fam = o.mono
      ? 'ui-monospace,SFMono-Regular,"SF Mono",Menlo,monospace'
      : '-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Noto Sans SC",sans-serif';
    ctx.save();
    ctx.font = (o.weight || 500) + ' ' + (o.size || 14) + 'px ' + fam;
    ctx.fillStyle = o.color || '#fff';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.spacing && 'letterSpacing' in ctx) ctx.letterSpacing = o.spacing + 'px';
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  SG.measure = function (ctx, str, o) {
    o = o || {};
    const fam = o.mono
      ? 'ui-monospace,SFMono-Regular,"SF Mono",Menlo,monospace'
      : '-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
    ctx.save();
    ctx.font = (o.weight || 500) + ' ' + (o.size || 14) + 'px ' + fam;
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  };

  SG.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  SG.circle = function (ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
    ctx.closePath();
  };

  SG.shade = function (hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = SG.clamp(r, 0, 255); g = SG.clamp(g, 0, 255); b = SG.clamp(b, 0, 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  };

  SG.dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  SG.paint = function (canvas, W, H, draw) {
    const dpr = SG.dpr();
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    draw(ctx, W, H);
    return ctx;
  };

  /* Stage: fixed logical size, DPR-aware, pointer events mapped to logical coords. */
  SG.stage = function (container, W, H, spec) {
    const canvas = document.createElement('canvas');
    canvas.className = 'stage-canvas';
    canvas.style.aspectRatio = W + ' / ' + H;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    container.replaceChildren(canvas);
    const ctx = canvas.getContext('2d');
    const dpr = SG.dpr();
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let state = spec.init ? spec.init() : {};
    let raf = 0, last = 0, live = true;

    function frame(t) {
      if (!live) return;
      if (!last) last = t;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
      last = t;
      spec.step(state, dt);
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      spec.draw(ctx, state);
      ctx.restore();
      raf = requestAnimationFrame(frame);
    }

    function pt(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) / r.width * W,
        y: (e.clientY - r.top) / r.height * H
      };
    }
    const down = (e) => {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      spec.down && spec.down(pt(e), state);
    };
    const move = (e) => {
      if (e.buttons || e.pressure) e.preventDefault();
      spec.move && spec.move(pt(e), state, e.buttons > 0 || e.pressure > 0);
    };
    const up = (e) => {
      spec.up && spec.up(pt(e), state);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    raf = requestAnimationFrame(frame);

    return {
      canvas, ctx,
      restart() { state = spec.init ? spec.init() : {}; last = 0; return state; },
      stop() {
        live = false;
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerup', up);
        canvas.removeEventListener('pointercancel', up);
      },
      get state() { return state; }
    };
  };

  /* ---------------- Audio ---------------- */
  const audio = SG.audio = {
    ctx: null,
    master: null,
    _noise: null,
    _comp: null,
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = this.ctx = new AC();
      const master = this.master = ctx.createGain();
      master.gain.value = 0.85;
      const comp = this._comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.22;
      master.connect(comp);
      comp.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 1.5);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noise = buf;
      return ctx;
    },
    unlock() {
      const ctx = this.ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    },
    noiseSource(when) {
      const ctx = this.ensure();
      const src = ctx.createBufferSource();
      src.buffer = this._noise;
      src.loop = true;
      src.loopStart = Math.random();
      return src;
    },
    /* Tone through envelope into master. */
    tone(freq, opts) {
      const ctx = this.ensure();
      if (!ctx) return;
      const o = opts || {};
      const t = (o.when != null ? o.when : ctx.currentTime) + (o.delay || 0);
      const dur = o.dur || 0.2;
      const osc = ctx.createOscillator();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
      if (o.detune) osc.detune.value = o.detune;
      const g = ctx.createGain();
      const peak = o.gain == null ? 0.14 : o.gain;
      const atk = o.attack == null ? 0.006 : o.attack;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, atk + 0.01));
      let node = osc;
      if (o.filter) {
        const f = ctx.createBiquadFilter();
        f.type = o.filterType || 'lowpass';
        f.frequency.setValueAtTime(o.filter, t);
        if (o.filterTo) f.frequency.exponentialRampToValueAtTime(o.filterTo, t + dur);
        f.Q.value = o.q == null ? 0.8 : o.q;
        node.connect(f);
        node = f;
      }
      if (o.dest) node.connect(o.dest);
      else node.connect(this.master);
      node.connect(g);
      g.connect(o.dest ? o.dest : this.master);
      osc.start(t);
      osc.stop(t + dur + 0.06);
      return { osc, gain: g };
    },
    noise(opts) {
      const ctx = this.ensure();
      if (!ctx) return;
      const o = opts || {};
      const t = o.when != null ? o.when : ctx.currentTime;
      const src = this.noiseSource();
      const f = ctx.createBiquadFilter();
      f.type = o.type || 'highpass';
      f.frequency.setValueAtTime(o.freq || 6000, t);
      if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t + (o.dur || 0.1));
      f.Q.value = o.q || 0.7;
      const g = ctx.createGain();
      const dur = o.dur || 0.1;
      const peak = o.gain == null ? 0.1 : o.gain;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(o.dest || this.master);
      src.start(t);
      src.stop(t + dur + 0.02);
      return src;
    },
    click(strong) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      this.tone(strong ? 1680 : 1120, { type: 'square', dur: 0.03, gain: strong ? 0.09 : 0.05, when: t });
      this.noise({ type: 'highpass', freq: 5000, dur: 0.02, gain: 0.03, when: t });
    },
    /* SFX pack */
    sfx(name) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      const N = (o) => this.noise(Object.assign({ when: t }, o));
      const T = (f, o) => this.tone(f, Object.assign({ when: t }, o));
      switch (name) {
        case 'tap':
          T(620, { type: 'triangle', dur: 0.07, gain: 0.18 });
          T(930, { type: 'sine', dur: 0.05, gain: 0.08, delay: 0.012 });
          break;
        case 'jump':
          T(300, { type: 'square', dur: 0.16, gain: 0.07, slide: 720 });
          break;
        case 'coin':
          T(988, { type: 'square', dur: 0.09, gain: 0.09 });
          T(1319, { type: 'square', dur: 0.22, gain: 0.08, delay: 0.075 });
          break;
        case 'hit':
          N({ type: 'lowpass', freq: 900, dur: 0.16, gain: 0.22 });
          T(110, { type: 'triangle', dur: 0.15, gain: 0.14, slide: 55 });
          break;
        case 'fail':
          T(392, { type: 'sawtooth', dur: 0.22, gain: 0.07 });
          T(311, { type: 'sawtooth', dur: 0.26, gain: 0.07, delay: 0.16 });
          T(233, { type: 'sawtooth', dur: 0.5, gain: 0.07, delay: 0.33 });
          break;
        case 'levelup':
          [523, 659, 784, 1047].forEach((f, i) =>
            T(f, { type: 'triangle', dur: 0.3, gain: 0.08, delay: i * 0.09 }));
          break;
        case 'page':
          N({ type: 'bandpass', freq: 2400, dur: 0.13, gain: 0.10, freqTo: 1200 });
          break;
        case 'select':
          T(880, { type: 'sine', dur: 0.05, gain: 0.09 });
          T(1175, { type: 'sine', dur: 0.09, gain: 0.07, delay: 0.045 });
          break;
        default:
          break;
      }
    }
  };
})();
