/* Eight playable micro-prototypes. Each poster is static; each mount() is live. */
(function () {
  const SG = window.SG;
  const { clamp, lerp, rand, rng, roundRect, circle, text, P } = SG;

  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };

  function bg(ctx, w, h, a, b, c) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, a);
    g.addColorStop(0.62, b);
    if (c) g.addColorStop(1, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function dot(ctx, x, y, r, color, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    circle(ctx, x, y, r);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function overlay(ctx, w, h, title, lines, accent, hint) {
    ctx.save();
    ctx.fillStyle = 'rgba(5,8,13,.78)';
    ctx.fillRect(0, 0, w, h);
    const cy = h / 2 - 20;
    text(ctx, title, w / 2, cy - 34, { size: 30, weight: 750, color: '#f5f7fb', align: 'center' });
    lines.forEach((l, i) => {
      text(ctx, l, w / 2, cy + 6 + i * 26, { size: 13.5, color: i === 0 ? accent : '#9aa4b7', align: 'center' });
    });
    text(ctx, hint, w / 2, h - 54, { size: 12, color: 'rgba(255,255,255,.55)', align: 'center' });
    ctx.restore();
  }

  function topHud(ctx, w, label, value, right, accent) {
    text(ctx, label, 24, 30, { size: 10, color: 'rgba(255,255,255,.45)', mono: true, spacing: 1.6 });
    text(ctx, value, 24, 54, { size: 22, color: '#fff', weight: 700, mono: true });
    if (right) text(ctx, right, w - 24, 44, { size: 12, color: accent, align: 'right', mono: true });
  }

  const GAMES = [];

  /* ------------------------------------------------------------------ 1. jump */
  GAMES.push({
    id: 'jump', name: '单键跃迁', en: 'ONE-TAP RUN',
    blurb: '点一下起跳，跳过地刺与断崖。速度只涨不落，失误就重来。',
    tags: ['单指', '60–90 秒', '高分挑战'],
    spec: [['输入', '点击 / 按住长跳'], ['一局', '60–90 秒'], ['难度', '速度线性上升 + 障碍组合'], ['上架', 'Feed 直玩 / 详情页连续关卡']],
    note: '最稳的首发品类：规则一句话讲完，失败即重开。按住会降低上升重力，给一点操作深度，但不增加教学成本。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#141a2e', '#232447', '#0b0e18');
      const r = rng(7);
      for (let i = 0; i < 34; i++) dot(ctx, r() * 480, r() * 170, r() * 1.2 + .3, '#fff', .18 + r() * .5);
      dot(ctx, 372, 70, 30, rgba(P.gold, .12)); dot(ctx, 372, 70, 22, P.gold);
      dot(ctx, 362, 64, 21, '#161b30', 1);
      ctx.fillStyle = '#0d1220';
      ctx.beginPath(); ctx.moveTo(0, 232);
      for (let x = 0; x <= 480; x += 40) ctx.lineTo(x, 232 - Math.sin(x / 90) * 16);
      ctx.lineTo(480, 300); ctx.lineTo(0, 300); ctx.fill();
      ctx.fillStyle = '#1b2338'; ctx.fillRect(0, 248, 480, 52);
      ctx.fillStyle = rgba(P.coral, .9);
      for (let i = 0; i < 3; i++) {
        const x = 210 + i * 78, hh = 20 + i * 8;
        ctx.beginPath(); ctx.moveTo(x, 248); ctx.lineTo(x + 12, 248 - hh); ctx.lineTo(x + 24, 248); ctx.fill();
      }
      ctx.save(); ctx.translate(118, 196); ctx.rotate(-.12);
      roundRect(ctx, -15, -34, 30, 38, 12); ctx.fillStyle = P.cream; ctx.fill();
      dot(ctx, 6, -22, 3, '#1a1f2e');
      ctx.strokeStyle = rgba(P.coral, .8); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(-34, -6); ctx.stroke();
      ctx.restore();
      for (let i = 1; i <= 4; i++) dot(ctx, 118 - i * 16, 214 + i * 5, 4 - i * .6, P.gold, .35 - i * .06);
      text(ctx, 'BEST 0420', 456, 30, { size: 11, color: 'rgba(255,255,255,.5)', align: 'right', mono: true });
      ctx.restore();
    },
    mount(container) {
      let st;
      st = SG.stage(container, 480, 600, {
        init() {
          return {
            y: 0, vy: 0, onGround: true, held: false, dead: false, deadT: 0, started: false,
            speed: 315, dist: 0, score: 0, best: 0, obs: [], parts: [], t: 0, next: 1.1,
            shake: 0, passed: 0
          };
        },
        step(s, dt) {
          s.t += dt;
          if (s.dead) { s.deadT += dt; stepParts(s, dt); return; }
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (!s.started) return;
          s.speed = Math.min(680, 315 + s.t * 26);
          s.dist += s.speed * dt;
          s.score = Math.floor(s.dist / 22) + s.passed * 10;
          s.next -= dt;
          if (s.next <= 0) {
            const hh = rand(24, 54);
            s.obs.push({ x: 510, w: rand(26, 46), h: hh, passed: false });
            s.next = (210 + s.speed * .34 + rand(0, 150)) / s.speed;
          }
          if (!s.onGround) {
            s.vy -= (s.vy > 0 && s.held ? 1900 : 2600) * dt;
            s.y += s.vy * dt;
            if (s.y <= 0) {
              s.y = 0; s.vy = 0; s.onGround = true;
              for (let i = 0; i < 6; i++) s.parts.push({ x: 120, y: 470, vx: rand(-120, -10), vy: rand(-90, -20), life: .35, c: 'rgba(255,255,255,.5)' });
            }
          }
          const px = 100, pw = 34, ph = 44;
          for (const o of s.obs) {
            o.x -= s.speed * dt;
            if (!o.passed && o.x + o.w < px) { o.passed = true; s.passed = (s.passed || 0) + 1; }
            const bottom = 470 - s.y;
            if (o.x < px + pw && o.x + o.w > px && bottom > 470 - o.h) { die(s); }
          }
          s.obs = s.obs.filter(o => o.x + o.w > -20);
          s.shake = Math.max(0, s.shake - dt * 4);
        },
        draw(ctx, s) {
          ctx.save();
          if (s.shake > 0) ctx.translate(rand(-3, 3) * s.shake, rand(-3, 3) * s.shake);
          bg(ctx, 480, 600, '#101528', '#20213f', '#090b13');
          const rr = rng(3);
          for (let i = 0; i < 42; i++) {
            const tw = .25 + .55 * Math.abs(Math.sin(s.t * 1.4 + i));
            dot(ctx, rr() * 480, rr() * 300, rr() * 1.3 + .4, '#fff', tw * .5);
          }
          dot(ctx, 372, 108, 40, rgba(P.gold, .10));
          circle(ctx, 372, 108, 26); ctx.fillStyle = P.gold; ctx.fill();
          circle(ctx, 360, 100, 24); ctx.fillStyle = '#121730'; ctx.fill();
          const off = s.dist * .08;
          ctx.fillStyle = '#0b0f1d';
          ctx.beginPath(); ctx.moveTo(0, 420);
          for (let x = 0; x <= 480; x += 30) ctx.lineTo(x, 420 - Math.sin((x + off) / 120) * 20 - 18);
          ctx.lineTo(480, 600); ctx.lineTo(0, 600); ctx.fill();
          ctx.fillStyle = '#111729';
          ctx.beginPath(); ctx.moveTo(0, 452);
          for (let x = 0; x <= 480; x += 24) ctx.lineTo(x, 452 - Math.sin((x + off * 1.9) / 74) * 13);
          ctx.lineTo(480, 600); ctx.lineTo(0, 600); ctx.fill();
          ctx.fillStyle = '#171f33'; ctx.fillRect(0, 470, 480, 130);
          ctx.fillStyle = rgba(P.cyan, .25); ctx.fillRect(0, 470, 480, 2);
          for (let x = -40; x < 520; x += 40) {
            const gx = ((x - s.dist % 40) + 40) % 520 - 40;
            ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(gx, 480, 18, 2);
          }
          for (const o of s.obs) {
            ctx.save();
            ctx.translate(o.x, 470);
            const g = ctx.createLinearGradient(0, -o.h, 0, 0);
            g.addColorStop(0, '#ffd0c4'); g.addColorStop(.4, P.coral); g.addColorStop(1, '#8e2f22');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(0, 0);
            const teeth = Math.max(1, Math.round(o.w / 14));
            for (let i = 0; i < teeth; i++) {
              ctx.lineTo((i + .5) * o.w / teeth, -o.h);
              ctx.lineTo((i + 1) * o.w / teeth, 0);
            }
            ctx.fill();
            ctx.restore();
          }
          const py = 470 - s.y;
          ctx.save();
          ctx.translate(120, py);
          const squash = s.onGround ? 1 : .88 + .12 * Math.min(1, Math.abs(s.vy) / 900);
          ctx.scale(1 / squash, squash);
          const bodyY = -22;
          roundRect(ctx, -17, -44, 34, 44, 13);
          ctx.fillStyle = P.cream; ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.10)'; roundRect(ctx, -17, -12, 34, 12, 6); ctx.fill();
          dot(ctx, 7, bodyY - 4, 3.2, '#161b2b');
          ctx.strokeStyle = P.coral; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-16, bodyY + 2); ctx.lineTo(-30 - Math.sin(s.t * 18) * 4, bodyY + 12); ctx.stroke();
          ctx.restore();
          if (s.onGround) dot(ctx, 120, 470, 15, 'rgba(0,0,0,.28)');
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.5, p.c || P.gold, Math.max(0, p.life * 2));
          topHud(ctx, 480, 'SCORE', String(s.score).padStart(4, '0'), 'BEST ' + String(Math.max(s.best, s.score)).padStart(4, '0'), P.gold);
          if (!s.started) {
            const a = .55 + .35 * Math.sin(s.t * 3);
            ctx.fillStyle = 'rgba(5,8,13,.35)'; ctx.fillRect(0, 0, 480, 600);
            text(ctx, '点一下，起跳', 240, 300, { size: 26, weight: 700, color: '#fff', align: 'center' });
            text(ctx, '按住可以跳得更远', 240, 334, { size: 13, color: 'rgba(255,255,255,' + a + ')', align: 'center' });
          }
          if (s.dead) {
            overlay(ctx, 480, 600, '撞上了', ['得分 ' + s.score + ' · 最佳 ' + s.best, '障碍间距随速度收紧，别贪第二跳'],
              P.gold, s.deadT > .4 ? '点一下再来一局' : '');
          }
          ctx.restore();
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.dead) { if (s.deadT > .4) st.restart(); return; }
          if (!s.started) { s.started = true; s.t = 0; s.speed = 315; }
          if (s.onGround) {
            s.vy = 820; s.onGround = false; s.held = true;
            SG.audio.tone(360, { type: 'square', dur: .1, gain: .05, slide: 640 });
            for (let i = 0; i < 5; i++) s.parts.push({ x: 120, y: 470, vx: rand(-110, -20), vy: rand(-30, 10), life: .3, c: P.gold });
          }
        },
        up(pt, s) { s.held = false; }
      });
      function die(s) {
        if (s.dead) return;
        s.dead = true; s.deadT = 0; s.best = Math.max(s.best, s.score); s.shake = 1;
        for (let i = 0; i < 24; i++) s.parts.push({ x: 120, y: 470 - s.y, vx: rand(-260, 60), vy: rand(-320, -40), life: rand(.5, .9), c: i % 2 ? P.coral : P.gold });
        SG.audio.sfx('hit');
      }
      function stepParts(s, dt) {
        for (let i = s.parts.length - 1; i >= 0; i--) {
          const p = s.parts[i];
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 700 * dt; p.life -= dt;
          if (p.life <= 0) s.parts.splice(i, 1);
        }
      }
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 2. rhythm */
  GAMES.push({
    id: 'rhythm', name: '节拍雨', en: 'RHYTHM RAIN',
    blurb: '四轨落点，卡拍命中。Perfect 的甜区只有 150 毫秒，连击越高分越重。',
    tags: ['音游', '30 秒', '单指 / 四轨'],
    spec: [['输入', '点击对应轨道'], ['判定', 'Perfect ±75ms · Good ±180ms'], ['曲长', '128 BPM · 18 秒'], ['上架', '音轨需离线渲染，再校验对齐']],
    note: '判定窗口对音频延迟极敏感。先给 8 小节教学段，再进正式谱；Miss 不清空分数，只断连击，挫败感更低。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#101b2c', '#0d2a35', '#080d15');
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(255,255,255,.035)';
        ctx.fillRect(i * 120, 0, 1, 300);
      }
      const cols = [P.coral, P.gold, P.cyan, P.mint];
      [0, 1, 2, 3].forEach(l => {
        for (let n = 0; n < 3; n++) {
          const y = 230 - n * 66 + (l % 2) * 12;
          if (y < -20) continue;
          ctx.save();
          roundRect(ctx, l * 120 + 20, y, 80, 15, 7.5);
          ctx.fillStyle = cols[l]; ctx.globalAlpha = .28 + n * .24; ctx.fill();
          ctx.restore();
        }
      });
      ctx.strokeStyle = rgba(P.cream, .9); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 246); ctx.lineTo(480, 246); ctx.stroke();
      ctx.fillStyle = rgba(P.cream, .07); ctx.fillRect(0, 246, 480, 54);
      text(ctx, '124,610', 24, 40, { size: 24, weight: 700, mono: true });
      text(ctx, 'COMBO 37', 456, 40, { size: 12, color: P.gold, align: 'right', mono: true });
      text(ctx, 'PERFECT', 240, 200, { size: 16, color: P.mint, align: 'center', weight: 700, mono: true, alpha: .9 });
      ctx.restore();
    },
    mount(container) {
      const BPM = 128, SPB = 60 / BPM, DUR = 18.4, HIT = 498;
      let st;
      st = SG.stage(container, 480, 600, {
        init() {
          const r = rng(23);
          const notes = [];
          let lane = 0, prev = -1, prev2 = -1;
          for (let t = 2.2; t < DUR - .6; t += SPB / 2) {
            if (r() < .13) continue;
            let n = Math.floor(r() * 4);
            if (n === prev && n === prev2) n = (n + 1 + Math.floor(r() * 3)) % 4;
            prev2 = prev; prev = n;
            notes.push({ lane: n, time: t, hit: false, miss: false, ht: 0 });
          }
          return {
            notes, started: false, over: false, t: 0, score: 0, combo: 0, maxCombo: 0,
            perfect: 0, good: 0, misses: 0, nextBeat: 0, beatIx: 0, parts: [], judge: '', judgeT: 0,
            judgeCol: P.mint, shake: 0, ended: 0
          };
        },
        step(s, dt) {
          s.t += dt;
          s.shake = Math.max(0, s.shake - dt * 3);
          s.judgeT = Math.max(0, s.judgeT - dt);
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (!s.started || s.over) return;
          s.t += 0; s.songT = (s.songT || 0) + dt;
          // metronome + arp, scheduled ahead
          const ac = SG.audio.ensure();
          if (ac) {
            while (s.nextBeat < s.songT + .25 && s.nextBeat < DUR) {
              const when = ac.currentTime + Math.max(0, s.nextBeat - s.songT);
              const strong = s.beatIx % 4 === 0;
              SG.audio.tone(strong ? 58 : 74, { when, dur: .16, gain: .11, type: 'sine', slide: 38 });
              SG.audio.noise({ when, dur: .03, gain: strong ? .05 : .03, type: 'highpass', freq: 7000 });
              const scale = [523.25, 587.33, 659.25, 783.99, 880];
              SG.audio.tone(scale[s.beatIx % 5] * (s.beatIx % 8 < 4 ? 1 : 1.5), {
                when, dur: .26, gain: .028, type: 'triangle', filter: 2600
              });
              s.nextBeat += SPB; s.beatIx++;
            }
          }
          for (const n of s.notes) {
            if (!n.hit && !n.miss && s.songT > n.time + .18) {
              n.miss = true; s.misses++; s.combo = 0; s.judge = 'MISS'; s.judgeCol = '#ff6b6b'; s.judgeT = .4;
            }
            if (n.hit) n.ht = Math.max(0, n.ht - dt);
          }
          if (s.songT > DUR + .5) { s.over = true; s.ended = 0; }
        },
        draw(ctx, s) {
          ctx.save();
          if (s.shake > 0) ctx.translate(rand(-4, 4) * s.shake, rand(-4, 4) * s.shake);
          bg(ctx, 480, 600, '#0c1524', '#0d2330', '#070b12');
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = i === 1 || i === 2 ? 'rgba(255,255,255,.028)' : 'rgba(255,255,255,.014)';
            ctx.fillRect(i * 120, 0, 120, 600);
            ctx.fillStyle = 'rgba(255,255,255,.07)';
            ctx.fillRect(i * 120, 0, 1, 600);
          }
          const cols = [P.coral, P.gold, P.cyan, P.mint];
          const songT = s.songT || 0;
          // beat pulse
          const pulse = s.started ? Math.max(0, 1 - ((songT % SPB) / SPB)) : 0;
          ctx.save();
          const g = ctx.createLinearGradient(0, HIT - 64, 0, HIT + 64);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(.5, 'rgba(255,255,255,' + (.07 + pulse * .07) + ')');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g; ctx.fillRect(0, HIT - 64, 480, 128);
          ctx.restore();
          ctx.strokeStyle = rgba(P.cream, .85); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(20, HIT); ctx.lineTo(460, HIT); ctx.stroke();
          for (const n of s.notes) {
            const y = HIT - (n.time - songT) * (HIT + 80) / 1.5;
            if (y < -30 || y > HIT + 70) continue;
            if (n.hit && n.ht <= 0) continue;
            const x = n.lane * 120 + 60;
            ctx.save();
            if (n.hit) {
              const k = n.ht / .22;
              ctx.globalAlpha = k;
              ctx.strokeStyle = cols[n.lane]; ctx.lineWidth = 2;
              circle(ctx, x, HIT, 18 + (1 - k) * 34); ctx.stroke();
            } else {
              if (n.miss) ctx.globalAlpha = .2;
              ctx.shadowColor = cols[n.lane]; ctx.shadowBlur = 16;
              roundRect(ctx, x - 42, y - 9, 84, 18, 9);
              ctx.fillStyle = cols[n.lane]; ctx.fill();
            }
            ctx.restore();
          }
          if (s.started && !s.over) {
            ctx.fillStyle = 'rgba(255,255,255,.06)';
            ctx.fillRect(0, 0, 480 * clamp(songT / DUR, 0, 1), 2);
          }
          if (s.combo > 1) {
            text(ctx, String(s.combo), 240, 250, { size: 64, weight: 800, align: 'center', color: 'rgba(255,255,255,.10)', mono: true });
            text(ctx, 'COMBO', 240, 288, { size: 10, align: 'center', color: 'rgba(255,255,255,.28)', mono: true, spacing: 3 });
          }
          if (s.judgeT > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, s.judgeT / .25);
            text(ctx, s.judge, 240, 430, { size: 20, weight: 800, align: 'center', color: s.judgeCol, mono: true, spacing: 2 });
            ctx.restore();
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.4, p.c, Math.max(0, p.life * 2));
          topHud(ctx, 480, 'SCORE', String(s.score), '♪ 128', P.cyan);
          if (!s.started) {
            ctx.fillStyle = 'rgba(5,8,13,.45)'; ctx.fillRect(0, 0, 480, 600);
            text(ctx, '节拍雨', 240, 262, { size: 30, weight: 800, align: 'center' });
            text(ctx, '点任意位置开始 · 点击对应轨道接住落点', 240, 300, { size: 12.5, color: 'rgba(255,255,255,.6)', align: 'center' });
            text(ctx, '点一下开始', 240, 360, { size: 13, color: P.gold, align: 'center' });
          }
          if (s.over) {
            const acc = s.perfect + s.good + s.misses ? (s.perfect + s.good * .6) / (s.perfect + s.good + s.misses) : 0;
            overlay(ctx, 480, 600, '收尾', [
              '准确率 ' + Math.round(acc * 100) + '% · 得分 ' + s.score,
              'Perfect ' + s.perfect + ' · Good ' + s.good + ' · Miss ' + s.misses,
              '最高连击 ' + s.maxCombo
            ], P.cyan, '点一下再来一局');
          }
          ctx.restore();
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.over) { st.restart(); return; }
          if (!s.started) {
            s.started = true; s.songT = 0; s.nextBeat = 0; s.beatIx = 0;
            return;
          }
          const lane = clamp(Math.floor(pt.x / 120), 0, 3);
          let best = null, bestD = 9;
          for (const n of s.notes) {
            if (n.hit || n.miss || n.lane !== lane) continue;
            const d = Math.abs(n.time - s.songT);
            if (d < bestD) { bestD = d; best = n; }
          }
          const x = lane * 120 + 60;
          if (best && bestD <= .18) {
            best.hit = true; best.ht = .22;
            const perfect = bestD <= .075;
            s.score += Math.round((perfect ? 100 : 60) * (1 + Math.min(s.combo, 50) * .02));
            s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
            if (perfect) s.perfect++; else s.good++;
            s.judge = perfect ? 'PERFECT' : 'GOOD';
            s.judgeCol = perfect ? P.mint : P.gold;
            s.judgeT = .38;
            for (let i = 0; i < 7; i++) s.parts.push({ x, y: HIT, vx: rand(-90, 90), vy: rand(-190, -40), life: rand(.3, .6), c: perfect ? P.mint : P.gold });
          } else {
            s.combo = 0;
            s.score = Math.max(0, s.score - 10);
            s.judge = 'MISS'; s.judgeCol = '#ff6b6b'; s.judgeT = .3;
          }
          SG.audio.click(s.combo % 10 === 0);
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 3. match 3 */
  const M3 = { W: 480, H: 600, N: 6, CELL: 68, GAP: 4, X: 26, Y: 112 };
  function m3make(r) {
    const g = [];
    for (let i = 0; i < 36; i++) g.push(Math.floor(r() * 5));
    for (let pass = 0; pass < 24; pass++) {
      let bad = false;
      for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
        const i = row * 6 + col;
        if (col >= 2 && g[i] === g[i - 1] && g[i] === g[i - 2]) { g[i] = (g[i] + 1 + Math.floor(r() * 4)) % 5; bad = true; }
        if (row >= 2 && g[i] === g[i - 6] && g[i] === g[i - 12]) { g[i] = (g[i] + 2 + Math.floor(r() * 3)) % 5; bad = true; }
      }
      if (!bad) break;
    }
    return g;
  }
  function m3matches(g) {
    const set = new Set();
    for (let r = 0; r < 6; r++) {
      let run = 1;
      for (let c = 1; c <= 6; c++) {
        const ok = c < 6 && g[r * 6 + c] === g[r * 6 + c - 1] && g[r * 6 + c] >= 0;
        if (ok) run++;
        else { if (run >= 3) for (let k = c - run; k < c; k++) set.add(r * 6 + k); run = 1; }
      }
    }
    for (let c = 0; c < 6; c++) {
      let run = 1;
      for (let r = 1; r <= 6; r++) {
        const ok = r < 6 && g[r * 6 + c] === g[(r - 1) * 6 + c] && g[r * 6 + c] >= 0;
        if (ok) run++;
        else { if (run >= 3) for (let k = r - run; k < r; k++) set.add(k * 6 + c); run = 1; }
      }
    }
    return [...set];
  }
  function m3shape(ctx, type, x, y, size) {
    const cols = [P.coral, P.gold, P.cyan, P.violet, P.mint];
    ctx.fillStyle = cols[type];
    const s = size / 2;
    if (type === 0) { circle(ctx, x, y, s); ctx.fill(); }
    else if (type === 1) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s * .8); ctx.lineTo(x - s, y + s * .8); ctx.closePath(); ctx.fill(); }
    else if (type === 2) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
    else if (type === 3) { roundRect(ctx, x - s * .82, y - s * .82, s * 1.64, s * 1.64, s * .28); ctx.fill(); }
    else {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6;
        const px = x + Math.cos(a) * s, py = y + Math.sin(a) * s;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#fff';
    circle(ctx, x - s * .28, y - s * .3, s * .22); ctx.fill(); ctx.restore();
  }
  GAMES.push({
    id: 'match3', name: '晶格三消', en: 'GEM LATTICE',
    blurb: '点两块相邻晶石交换，凑成三连。连锁每跳一级，得分翻一倍。',
    tags: ['交换', '20 步', '解谜'],
    spec: [['棋盘', '6 × 6 / 5 种晶石'], ['回合', '20 步'], ['连锁', '×1 起，逐级 +1'], ['上架', '详情页为主，Feed 放一步决胜']],
    note: '三消的关键是「一眼看懂下一步」。选中态用白描边、可消提示用呼吸光，别靠颜色深浅；Feed 里只放 3×3 的一步切片。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#141126', '#1d1830', '#0a0812');
      const r = rng(11);
      for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
        const x = 34 + col * 69, y = 26 + row * 44;
        ctx.save(); ctx.globalAlpha = .9;
        m3shape(ctx, Math.floor(r() * 5), x, y, 30);
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5;
      roundRect(ctx, 34 + 2 * 69 - 20, 26 + 2 * 44 - 20, 40, 40, 10); ctx.stroke();
      text(ctx, 'SCORE 2,480', 24, 286, { size: 10, color: 'rgba(255,255,255,.45)', mono: true });
      text(ctx, '12 MOVES', 456, 286, { size: 10, color: P.gold, align: 'right', mono: true });
      ctx.restore();
    },
    mount(container) {
      let st;
      st = SG.stage(container, 480, 600, {
        init() {
          const r = rng(Date.now() % 100000);
          const grid = m3make(r);
          return {
            grid, sel: null, score: 0, moves: 20, phase: 'idle', timer: 0, clear: [], cascade: 1,
            flashT: 0, over: false, t: 0, parts: [], hint: 3, comboText: '', comboY: 0, comboA: 0
          };
        },
        step(s, dt) {
          s.t += dt;
          s.flashT = Math.max(0, s.flashT - dt);
          s.comboA = Math.max(0, s.comboA - dt * 1.6);
          s.comboY -= dt * 26;
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (s.hint > 0) s.hint -= dt * 1.2;
          if (s.phase === 'clear') {
            s.timer -= dt;
            if (s.timer <= 0) {
              for (const i of s.clear) s.grid[i] = -1;
              for (let c = 0; c < 6; c++) {
                const keep = [];
                for (let r = 5; r >= 0; r--) if (s.grid[r * 6 + c] >= 0) keep.push(s.grid[r * 6 + c]);
                for (let r = 5; r >= 0; r--) s.grid[r * 6 + c] = keep[5 - r] != null ? keep[5 - r] : Math.floor(Math.random() * 5);
              }
              const m = m3matches(s.grid);
              if (m.length) {
                s.cascade++;
                s.clear = m; s.timer = .2; s.phase = 'clear';
                s.score += m.length * 30 * s.cascade;
                s.comboText = '×' + s.cascade; s.comboA = 1; s.comboY = 360;
              } else {
                s.phase = 'idle'; s.cascade = 1;
                if (s.moves <= 0) s.over = true;
              }
            }
          }
        },
        draw(ctx, s) {
          bg(ctx, 480, 600, '#161226', '#1b1730', '#0a0812');
          const g = ctx.createRadialGradient(240, 340, 20, 240, 340, 340);
          g.addColorStop(0, 'rgba(183,155,255,.10)'); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 600);
          const { X, Y, CELL, GAP } = M3;
          ctx.fillStyle = 'rgba(0,0,0,.30)';
          roundRect(ctx, X - 12, Y - 12, 6 * CELL + 5 * GAP + 24, 6 * CELL + 5 * GAP + 24, 20); ctx.fill();
          for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
            const x = X + c * (CELL + GAP), y = Y + r * (CELL + GAP);
            ctx.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.055)';
            roundRect(ctx, x, y, CELL, CELL, 12); ctx.fill();
          }
          const clearing = new Set(s.clear);
          for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
            const v = s.grid[r * 6 + c];
            if (v < 0) continue;
            const x = X + c * (CELL + GAP) + CELL / 2;
            const y = Y + r * (CELL + GAP) + CELL / 2;
            let scale = 1, alpha = 1;
            if (s.phase === 'clear' && clearing.has(r * 6 + c)) {
              scale = clamp(s.timer / .22, 0, 1); alpha = scale;
            }
            if (s.sel && s.sel.r === r && s.sel.c === c) scale = 1 + .06 * Math.sin(s.t * 8);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-x, -y);
            ctx.shadowColor = rgba([P.coral, P.gold, P.cyan, P.violet, P.mint][v], .55);
            ctx.shadowBlur = 14;
            m3shape(ctx, v, x, y, 44);
            ctx.restore();
            if (s.sel && s.sel.r === r && s.sel.c === c) {
              ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5;
              roundRect(ctx, x - 27, y - 27, 54, 54, 13); ctx.stroke();
            }
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.5, p.c, clamp(p.life * 2, 0, 1));
          if (s.comboA > 0) {
            ctx.save(); ctx.globalAlpha = clamp(s.comboA, 0, 1);
            text(ctx, s.comboText, 240, s.comboY, { size: 26, weight: 800, color: P.gold, align: 'center', mono: true });
            ctx.restore();
          }
          topHud(ctx, 480, 'SCORE', s.score.toLocaleString('en-US'), s.moves + ' 步', P.violet);
          if (s.hint > 0 && !s.over) {
            ctx.save(); ctx.globalAlpha = Math.min(1, s.hint);
            text(ctx, '点两块相邻晶石交换', 240, 84, { size: 12, color: 'rgba(255,255,255,.5)', align: 'center' });
            ctx.restore();
          }
          if (s.flashT > 0) {
            ctx.fillStyle = 'rgba(255,90,70,' + (s.flashT * .22) + ')';
            ctx.fillRect(0, 0, 480, 600);
          }
          if (s.over) {
            overlay(ctx, 480, 600, '步数用完', ['得分 ' + s.score, '连锁越长，单步收益越高'], P.violet, '点一下再来一局');
          }
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.over) { st.restart(); return; }
          if (s.phase !== 'idle') return;
          const c = Math.floor((pt.x - M3.X) / (M3.CELL + M3.GAP));
          const r = Math.floor((pt.y - M3.Y) / (M3.CELL + M3.GAP));
          if (r < 0 || r > 5 || c < 0 || c > 5) { s.sel = null; return; }
          if (!s.sel) { s.sel = { r, c }; SG.audio.sfx('tap'); return; }
          const dr = Math.abs(s.sel.r - r), dc = Math.abs(s.sel.c - c);
          if (dr + dc === 0) { s.sel = null; return; }
          if (dr + dc > 1) { s.sel = { r, c }; SG.audio.sfx('tap'); return; }
          const a = s.sel.r * 6 + s.sel.c, b = r * 6 + c;
          const tmp = s.grid[a]; s.grid[a] = s.grid[b]; s.grid[b] = tmp;
          const m = m3matches(s.grid);
          if (!m.length) {
            const t2 = s.grid[a]; s.grid[a] = s.grid[b]; s.grid[b] = t2;
            s.flashT = .35; s.sel = null;
            SG.audio.tone(180, { type: 'square', dur: .12, gain: .05 });
            return;
          }
          s.sel = null; s.moves--; s.phase = 'clear'; s.timer = .22; s.clear = m; s.cascade = 1;
          s.score += m.length * 30;
          for (const i of m) {
            const rr = Math.floor(i / 6), cc = i % 6;
            for (let k = 0; k < 3; k++) s.parts.push({
              x: M3.X + cc * 72 + 34, y: M3.Y + rr * 72 + 34,
              vx: rand(-120, 120), vy: rand(-160, 20), life: rand(.3, .6),
              c: [P.coral, P.gold, P.cyan, P.violet, P.mint][s.grid[i]]
            });
          }
          SG.audio.sfx('coin');
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 4. merge 2048 */
  const COLORS = { 2: '#2b3345', 4: '#39465e', 8: '#4b6076', 16: '#5c7a70', 32: '#7f8a5c', 64: '#a58048', 128: '#c26a3f', 256: '#c94f52', 512: '#a5488f', 1024: '#6f4fb3', 2048: '#d9b25c' };
  function mvGrid() { return new Array(16).fill(0); }
  function addTile(g) {
    const empty = [];
    for (let i = 0; i < 16; i++) if (!g[i]) empty.push(i);
    if (!empty.length) return false;
    g[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < .9 ? 2 : 4;
    return true;
  }
  function mergeMove(g, dir) {
    let moved = false, gained = 0, merges = [];
    const lines = [];
    for (let k = 0; k < 4; k++) {
      const line = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') line.push(k * 4 + j);
        if (dir === 'right') line.push(k * 4 + (3 - j));
        if (dir === 'up') line.push(j * 4 + k);
        if (dir === 'down') line.push((3 - j) * 4 + k);
      }
      lines.push(line);
    }
    for (const line of lines) {
      const vals = line.map(i => g[i]).filter(v => v);
      const out = [];
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) {
          const v = vals[i] * 2;
          out.push(v); gained += v; i++;
          merges.push({ v });
        } else out.push(vals[i]);
      }
      while (out.length < 4) out.push(0);
      line.forEach((idx, j) => {
        if (g[idx] !== out[j]) moved = true;
        g[idx] = out[j];
      });
    }
    return { moved, gained, merges };
  }
  GAMES.push({
    id: 'merge', name: '2048 熔炉', en: 'MERGE FURNACE',
    blurb: '滑动合并同值矿块，数字翻倍，直到 2048 或棋盘堵死。',
    tags: ['滑动', '3–5 分钟', '数值成长'],
    spec: [['棋盘', '4 × 4'], ['目标', '2048'], ['输入', '滑动 / 方向键'], ['上架', '详情页 + 云存档最高分']],
    note: '数值成长最直观，适合「每日一局」。别急着加撤销——没有撤销才有那一下犹豫；真加了，用一次广告换一次。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#15131c', '#1c1824', '#0c0a10');
      const vals = [2, 4, 8, 16, 32, 64, 128, 2048];
      const cols = [P.cream, P.cream, P.cream, P.cream, P.cream, P.cream, P.cream, '#241d10'];
      for (let i = 0; i < 8; i++) {
        const x = 28 + (i % 4) * 108, y = 58 + Math.floor(i / 4) * 108;
        roundRect(ctx, x, y, 98, 98, 12);
        ctx.fillStyle = COLORS[vals[i]]; ctx.fill();
        text(ctx, vals[i], x + 49, y + 49, { size: vals[i] > 999 ? 22 : 28, weight: 800, color: cols[i], align: 'center', mono: true });
      }
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
      roundRect(ctx, 28, 58, 424, 206, 16); ctx.stroke();
      text(ctx, 'SCORE 12,860', 24, 288, { size: 10, color: 'rgba(255,255,255,.45)', mono: true });
      ctx.restore();
    },
    mount(container) {
      let st;
      const keyHandler = (e) => {
        const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
        if (!m) return;
        e.preventDefault();
        if (st && st.state) doMove(st.state, m);
      };
      function doMove(s, dir) {
        if (s.over) return;
        const res = mergeMove(s.grid, dir);
        if (!res.moved) return;
        s.score += res.gained;
        s.pops = (s.pops || []).concat(res.merges.map(() => .2));
        addTile(s.grid);
        s.t = 0;
        if (s.score > s.best) s.best = s.score;
        SG.audio.tone(240 + Math.random() * 120, { type: 'triangle', dur: .08, gain: .05 });
        if (s.grid.includes(2048) && !s.won) { s.won = true; SG.audio.sfx('levelup'); }
        if (!canMove(s.grid)) { s.over = true; SG.audio.sfx('fail'); }
      }
      function canMove(g) {
        for (let i = 0; i < 16; i++) if (!g[i]) return true;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const v = g[r * 4 + c];
          if (c < 3 && v === g[r * 4 + c + 1]) return true;
          if (r < 3 && v === g[(r + 1) * 4 + c]) return true;
        }
        return false;
      }
      st = SG.stage(container, 480, 600, {
        init() {
          const g = mvGrid();
          addTile(g); addTile(g);
          return { grid: g, score: 0, best: 0, over: false, won: false, pops: [], t: 0, downX: 0, downY: 0, pressed: false, flash: 0 };
        },
        step(s, dt) {
          s.t += dt; s.flash = Math.max(0, s.flash - dt);
          s.pops = s.pops.map(p => p - dt).filter(p => p > 0);
        },
        draw(ctx, s) {
          bg(ctx, 480, 600, '#15131c', '#1c1824', '#0c0a10');
          const g2 = ctx.createRadialGradient(240, 320, 30, 240, 320, 320);
          g2.addColorStop(0, 'rgba(246,200,106,.08)'); g2.addColorStop(1, 'transparent');
          ctx.fillStyle = g2; ctx.fillRect(0, 0, 480, 600);
          const X = 32, Y = 118, CELL = 98, GAP = 10;
          ctx.fillStyle = 'rgba(0,0,0,.28)';
          roundRect(ctx, X - 14, Y - 14, 4 * CELL + 3 * GAP + 28, 4 * CELL + 3 * GAP + 28, 22); ctx.fill();
          for (let i = 0; i < 16; i++) {
            const r = Math.floor(i / 4), c = i % 4;
            const x = X + c * (CELL + GAP), y = Y + r * (CELL + GAP);
            const v = s.grid[i];
            ctx.fillStyle = v ? COLORS[v] || '#e0c078' : 'rgba(255,255,255,.045)';
            let scale = 1;
            if (s.pops.length) scale = 1;
            roundRect(ctx, x, y, CELL, CELL, 13); ctx.fill();
            if (v) {
              ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 1;
              roundRect(ctx, x + .5, y + .5, CELL - 1, CELL - 1, 13); ctx.stroke();
              text(ctx, String(v), x + CELL / 2, y + CELL / 2 + 1, {
                size: v > 999 ? 27 : v > 99 ? 32 : 36, weight: 800, align: 'center', mono: true,
                color: v >= 2048 ? '#2a2110' : v >= 128 ? '#fff' : '#e9eef8'
              });
            }
          }
          topHud(ctx, 480, 'SCORE', s.score.toLocaleString('en-US'), 'BEST ' + s.best.toLocaleString('en-US'), P.gold);
          text(ctx, '滑动合并 · 方向键同效', 240, 92, { size: 11.5, color: 'rgba(255,255,255,.4)', align: 'center' });
          if (s.won && !s.over) {
            text(ctx, '2048 达成 · 继续挑战', 240, 578, { size: 12.5, color: P.gold, align: 'center' });
          }
          if (s.over) {
            overlay(ctx, 480, 600, '棋盘堵死', ['得分 ' + s.score, '最高 ' + s.best, '先填角、留大数在一侧，是唯一的铁律'], P.gold, '点一下再来一局');
          }
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.over) { st.restart(); return; }
          s.pressed = true; s.downX = pt.x; s.downY = pt.y;
        },
        up(pt, s) {
          if (!s.pressed) return;
          s.pressed = false;
          const dx = pt.x - s.downX, dy = pt.y - s.downY;
          if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
          doMove(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        }
      });
      window.addEventListener('keydown', keyHandler);
      return {
        destroy: () => { st.stop(); window.removeEventListener('keydown', keyHandler); },
        restart: () => st.restart()
      };
    }
  });

  /* ------------------------------------------------------------------ 5. dodge */
  GAMES.push({
    id: 'dodge', name: '星尘躲避', en: 'STARDUST DODGE',
    blurb: '按住拖动飞船穿过陨石带。擦身而过加分，正面撞上扣一颗心。',
    tags: ['拖拽', '60 秒', '动作'],
    spec: [['输入', '拖动跟随'], ['生命', '3 颗心 / 受击 1.2 秒无敌'], ['得分', '存活 + 擦身 + 拾星'], ['上架', 'Feed 单指直玩']],
    note: '判定圈比视觉小 20%，手感立刻变好。陨石用不规则多边形而不是圆，剪影更容易读；擦身奖励要在屏幕边缘给反馈。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#080d1a', '#121a33', '#05070d');
      const r = rng(5);
      for (let i = 0; i < 50; i++) dot(ctx, r() * 480, r() * 300, r() * 1.3 + .3, '#fff', r() * .6);
      for (let i = 0; i < 6; i++) {
        const x = 60 + r() * 360, y = 30 + r() * 220, rad = 8 + r() * 16;
        ctx.save(); ctx.translate(x, y); ctx.rotate(r() * 6);
        ctx.fillStyle = i % 2 ? '#404b63' : '#2c3549';
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2, rr = rad * (.75 + r() * .35);
          k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.translate(240, 230);
      ctx.shadowColor = P.cyan; ctx.shadowBlur = 18;
      ctx.fillStyle = P.cyan;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(13, 15); ctx.lineTo(0, 9); ctx.lineTo(-13, 15); ctx.closePath(); ctx.fill();
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(30 + i * 24, 30);
        ctx.fillStyle = i < 2 ? P.coral : 'rgba(255,255,255,.2)';
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-7, -4); ctx.lineTo(-3, -4); ctx.lineTo(0, -1); ctx.lineTo(3, -4); ctx.lineTo(7, -4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      text(ctx, '001240', 456, 30, { size: 13, color: 'rgba(255,255,255,.6)', align: 'right', mono: true });
      ctx.restore();
    },
    mount(container) {
      let st;
      function newRock(r, t) {
        const rad = rand(9, 24);
        const verts = [];
        for (let i = 0; i < 8; i++) verts.push(.72 + r() * .38);
        return {
          x: rand(30, 450), y: -30, r: rad, vy: rand(95, 160) + t * 2.4, vx: rand(-34, 34),
          rot: r() * 6.28, spin: rand(-1.4, 1.4), verts, near: false, passed: false
        };
      }
      st = SG.stage(container, 480, 600, {
        init() {
          const r = rng(99);
          const stars = [];
          for (let i = 0; i < 70; i++) stars.push({ x: r() * 480, y: r() * 600, z: .3 + r() * .9, s: r() * 1.4 + .2 });
          return {
            px: 240, py: 440, tx: 240, ty: 440, hearts: 3, inv: 0, score: 0, t: 0, playing: false,
            rocks: [], stars, pickups: [], parts: [], spawn: .8, dead: false, deadT: 0, combo: 0, comboT: 0, shake: 0, nearText: ''
          };
        },
        step(s, dt) {
          s.t += dt;
          s.shake = Math.max(0, s.shake - dt * 5);
          s.inv = Math.max(0, s.inv - dt);
          s.comboT = Math.max(0, s.comboT - dt);
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (!s.playing || s.dead) { s.deadT += s.dead ? dt : 0; return; }
          s.score += dt * 10;
          const k = 1 - Math.exp(-9 * dt);
          s.px = lerp(s.px, s.tx, k);
          s.py = lerp(s.py, s.ty, k);
          s.px = clamp(s.px, 18, 462); s.py = clamp(s.py, 60, 560);
          s.spawn -= dt;
          if (s.spawn <= 0) {
            s.rocks.push(newRock(Math.random, s.t));
            s.spawn = Math.max(.16, .62 - s.t * .008) * rand(.8, 1.2);
          }
          if (Math.random() < dt * .7) {
            s.pickups.push({ x: rand(30, 450), y: -20, vy: 110, r: 8, ph: rand(0, 6) });
          }
          for (const r of s.rocks) {
            r.y += r.vy * dt; r.x += r.vx * dt; r.rot += r.spin * dt;
            const d = Math.hypot(r.x - s.px, r.y - s.py);
            if (d < r.r + 12 && s.inv <= 0) {
              s.hearts--; s.inv = 1.2; s.shake = 1; s.combo = 0;
              SG.audio.sfx('hit');
              for (let i = 0; i < 16; i++) s.parts.push({ x: s.px, y: s.py, vx: rand(-200, 200), vy: rand(-200, 200), life: rand(.3, .7), c: P.coral });
              if (s.hearts <= 0) { s.dead = true; s.deadT = 0; SG.audio.sfx('fail'); }
            }
            if (!r.near && d < r.r + 42 && d > r.r + 16) {
              r.near = true;
              s.score += 15; s.combo++; s.comboT = 1.2;
              s.nearText = s.combo > 1 ? '擦身 ×' + s.combo : '擦身 +15';
              SG.audio.tone(880 + Math.min(400, s.combo * 40), { type: 'sine', dur: .07, gain: .04 });
            }
          }
          for (const p of s.pickups) {
            p.y += p.vy * dt;
            if (Math.hypot(p.x - s.px, p.y - s.py) < 26) {
              p.dead = true; s.score += 50;
              for (let i = 0; i < 8; i++) s.parts.push({ x: p.x, y: p.y, vx: rand(-100, 100), vy: rand(-100, 100), life: .5, c: P.gold });
              SG.audio.sfx('coin');
            }
          }
          s.rocks = s.rocks.filter(r => r.y < 660);
          s.pickups = s.pickups.filter(p => p.y < 640 && !p.dead);
        },
        draw(ctx, s) {
          ctx.save();
          if (s.shake) ctx.translate(rand(-6, 6) * s.shake, rand(-6, 6) * s.shake);
          bg(ctx, 480, 600, '#070c18', '#101a34', '#05070d');
          const g = ctx.createRadialGradient(300, 200, 20, 300, 200, 300);
          g.addColorStop(0, 'rgba(183,155,255,.14)'); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 600);
          for (const st2 of s.stars) {
            const y = (st2.y + s.t * 18 * st2.z) % 600;
            dot(ctx, st2.x, y, st2.s, '#fff', .25 + st2.z * .5);
          }
          for (const p of s.pickups) {
            const ph = Math.sin(s.t * 4 + p.ph) * 3;
            ctx.save(); ctx.translate(p.x, p.y + ph); ctx.rotate(s.t * 2);
            ctx.shadowColor = P.gold; ctx.shadowBlur = 16; ctx.fillStyle = P.gold;
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
              const a = Math.PI / 2 * i;
              ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
              ctx.lineTo(Math.cos(a + .785) * 3.4, Math.sin(a + .785) * 3.4);
            }
            ctx.closePath(); ctx.fill(); ctx.restore();
          }
          for (const r of s.rocks) {
            ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
            ctx.fillStyle = '#39435a';
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const a = i / 8 * Math.PI * 2, rr = r.r * r.verts[i];
              i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            }
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.10)';
            circle(ctx, -r.r * .3, -r.r * .3, r.r * .28); ctx.fill();
            ctx.restore();
          }
          // ship
          const blink = s.inv > 0 && Math.floor(s.inv * 12) % 2 === 0;
          ctx.save();
          ctx.translate(s.px, s.py);
          ctx.globalAlpha = blink ? .35 : 1;
          ctx.shadowColor = P.cyan; ctx.shadowBlur = 22;
          ctx.fillStyle = P.cyan;
          ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(14, 16); ctx.lineTo(0, 9); ctx.lineTo(-14, 16); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          circle(ctx, 0, 2, 3); ctx.fill();
          const fl = 6 + Math.sin(s.t * 30) * 3;
          ctx.fillStyle = rgba(P.gold, .7);
          ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(0, 16 + fl); ctx.lineTo(4, 12); ctx.closePath(); ctx.fill();
          ctx.restore();
          if (s.playing) {
            ctx.strokeStyle = 'rgba(111,211,255,.18)'; ctx.lineWidth = 1;
            circle(ctx, s.tx, s.ty, 22); ctx.stroke();
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.6, p.c, clamp(p.life * 1.8, 0, 1));
          if (s.comboT > 0) {
            ctx.save(); ctx.globalAlpha = Math.min(1, s.comboT);
            text(ctx, s.nearText, 240, 520, { size: 15, weight: 700, color: P.gold, align: 'center', mono: true });
            ctx.restore();
          }
          topHud(ctx, 480, 'SCORE', String(Math.floor(s.score)), '♥ ' + s.hearts, P.cyan);
          if (!s.playing) {
            ctx.fillStyle = 'rgba(5,8,13,.4)'; ctx.fillRect(0, 0, 480, 600);
            text(ctx, '按住拖动，穿过陨石带', 240, 292, { size: 22, weight: 700, align: 'center' });
            text(ctx, '擦身 +15 · 拾星 +50 · 三颗心', 240, 326, { size: 12.5, color: 'rgba(255,255,255,.55)', align: 'center' });
          }
          if (s.dead) {
            overlay(ctx, 480, 600, '船体解体', ['存活 ' + Math.floor(s.t) + ' 秒 · 得分 ' + Math.floor(s.score), '陨石越到后面越快，先保命再贪擦身'], P.cyan, s.deadT > .4 ? '点一下再来一局' : '');
          }
          ctx.restore();
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.dead) { if (s.deadT > .4) st.restart(); return; }
          s.tx = pt.x; s.ty = pt.y;
          if (!s.playing) s.playing = true;
        },
        move(pt, s, pressed) {
          if (!pressed || s.dead) return;
          s.tx = pt.x; s.ty = pt.y;
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 6. slingshot */
  GAMES.push({
    id: 'sling', name: '弹弓打靶', en: 'SLINGSHOT',
    blurb: '向后拉弓，松手发射。抛物线越过山脊，五发子弹打完看总分。',
    tags: ['拖拽', '45 秒', '物理'],
    spec: [['输入', '拖拽蓄力 · 松手发射'], ['弹药', '5 发'], ['计分', '命中 100 / 靶心 250'], ['上架', '详情页，适合关卡化']],
    note: '轨迹预览只画前 6 个点，留一点手感空间。落点回弹一次，容错更高；靶心判定比视觉小一圈，中靶才有「我瞄得准」的错觉。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#1b2438', '#3c4a5e', '#1a202b');
      dot(ctx, 386, 66, 34, rgba(P.gold, .16)); dot(ctx, 386, 66, 24, P.gold);
      ctx.fillStyle = '#202b3b';
      ctx.beginPath(); ctx.moveTo(0, 210);
      for (let x = 0; x <= 480; x += 30) ctx.lineTo(x, 210 - Math.sin(x / 110) * 26 - 14);
      ctx.lineTo(480, 300); ctx.lineTo(0, 300); ctx.fill();
      ctx.fillStyle = '#2b3547'; ctx.fillRect(0, 240, 480, 60);
      const targets = [[330, 150, 24], [386, 206, 20], [268, 226, 17]];
      for (const [x, y, r] of targets) {
        for (let i = 3; i >= 1; i--) {
          circle(ctx, x, y, r * i / 3); ctx.fillStyle = i % 2 ? P.cream : P.coral; ctx.fill();
        }
        dot(ctx, x, y, r / 6, P.coral);
      }
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(78, 240); ctx.lineTo(90, 190); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(102, 240); ctx.lineTo(90, 190); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(78, 190); ctx.quadraticCurveTo(60, 216, 90, 224); ctx.stroke();
      for (let i = 1; i <= 5; i++) dot(ctx, 132 + i * 18, 226 - Math.sin(i / 2) * 26, 2, P.gold, .7);
      ctx.restore();
    },
    mount(container) {
      let st;
      const LX = 92, LY = 470, GY = 536;
      function makeTargets(r) {
        return [
          { x: 330, y: 178, by: 178, r: 26, ph: 0 },
          { x: 386, y: 272, by: 272, r: 22, ph: 2.1 },
          { x: 274, y: 350, by: 350, r: 18, ph: 4.2 }
        ].map(t => Object.assign(t, { hit: false }));
      }
      st = SG.stage(container, 480, 600, {
        init() {
          return {
            aiming: false, drag: { x: LX, y: LY }, shots: 5, score: 0, ball: null, targets: makeTargets(),
            over: false, t: 0, trail: [], parts: [], msg: '', msgT: 0, rest: 0, flying: false, respawn: 0
          };
        },
        step(s, dt) {
          s.t += dt; s.msgT = Math.max(0, s.msgT - dt);
          for (const t of s.targets) t.y = t.by + Math.sin(s.t * 1.3 + t.ph) * 10;
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (s.ball) {
            const b = s.ball;
            b.vy += 980 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
            s.trail.push({ x: b.x, y: b.y });
            if (s.trail.length > 26) s.trail.shift();
            if (b.y > GY - b.r) { b.y = GY - b.r; b.vy *= -.55; b.vx *= .88; SG.audio.tone(180, { dur: .08, gain: .04, type: 'triangle' }); }
            for (const t of s.targets) {
              if (t.hit) continue;
              if (Math.hypot(b.x - t.x, b.y - t.y) < t.r + b.r) {
                t.hit = true;
                const center = Math.hypot(b.x - t.x, b.y - t.y) < t.r * .38;
                s.score += center ? 250 : 100;
                s.msg = center ? '靶心 +250' : '命中 +100';
                s.msgT = 1;
                for (let i = 0; i < 14; i++) s.parts.push({ x: t.x, y: t.y, vx: rand(-180, 180), vy: rand(-220, 40), life: rand(.35, .7), c: center ? P.gold : P.coral });
                SG.audio.sfx(center ? 'levelup' : 'coin');
                break;
              }
            }
            b.age = (b.age || 0) + dt;
            if (b.x < -30 || b.x > 510 || b.y > 640 || b.age > 4 ||
                (s.trail.length > 3 && b.vy > 0 && b.y > GY - 20)) {
              s.ball = null; s.trail = []; s.flying = false;
              if (s.shots <= 0) s.rest = .8;
            }
          } else if (s.rest > 0) {
            s.rest -= dt;
            if (s.rest <= 0) s.over = true;
          }
          if (s.ball) {
            // no respawn while a shot is in the air
          } else if (s.shots > 0 && s.targets.every(t => t.hit)) {
            s.respawn = (s.respawn || 0) || .7;
          }
          if (!s.ball && s.respawn > 0) {
            s.respawn -= dt;
            if (s.respawn <= 0) {
              s.targets = makeTargets();
              s.respawn = 0;
              s.msg = '新靶组'; s.msgT = .8;
            }
          }
        },
        draw(ctx, s) {
          bg(ctx, 480, 600, '#1a2336', '#39485c', '#151b26');
          const sky = ctx.createLinearGradient(0, 0, 0, 400);
          sky.addColorStop(0, 'rgba(246,200,106,.10)'); sky.addColorStop(1, 'transparent');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, 480, 400);
          dot(ctx, 372, 112, 48, rgba(P.gold, .10));
          circle(ctx, 372, 112, 30); ctx.fillStyle = P.gold; ctx.fill();
          ctx.fillStyle = '#1d2738';
          ctx.beginPath(); ctx.moveTo(0, 430);
          for (let x = 0; x <= 480; x += 24) ctx.lineTo(x, 430 - Math.sin(x / 96) * 34 - 22);
          ctx.lineTo(480, 600); ctx.lineTo(0, 600); ctx.fill();
          ctx.fillStyle = '#232d3f';
          ctx.beginPath(); ctx.moveTo(0, 480);
          for (let x = 0; x <= 480; x += 30) ctx.lineTo(x, 480 - Math.sin(x / 70 + 2) * 18);
          ctx.lineTo(480, 600); ctx.lineTo(0, 600); ctx.fill();
          ctx.fillStyle = '#171e2c'; ctx.fillRect(0, GY, 480, 600 - GY);
          ctx.fillStyle = 'rgba(111,211,255,.18)'; ctx.fillRect(0, GY, 480, 2);
          for (const t of s.targets) {
            if (t.hit) continue;
            for (let i = 3; i >= 1; i--) {
              circle(ctx, t.x, t.y, t.r * i / 3);
              ctx.fillStyle = i % 2 ? P.cream : P.coral; ctx.fill();
            }
            dot(ctx, t.x, t.y, t.r / 5, P.coral);
            ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
            circle(ctx, t.x, t.y, t.r); ctx.stroke();
          }
          // launcher
          ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(LX - 12, GY); ctx.lineTo(LX, LY - 40); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(LX + 12, GY); ctx.lineTo(LX, LY - 40); ctx.stroke();
          if (s.aiming) {
            const dx = LX - s.drag.x, dy = LY - s.drag.y;
            const len = Math.hypot(dx, dy);
            const k = Math.min(1, len / 150);
            const punch = Math.min(len, 150);
            const ang = Math.atan2(dy, dx);
            const bx = LX - Math.cos(ang) * punch, by = LY - Math.sin(ang) * punch;
            ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(LX - 10, LY - 36); ctx.lineTo(bx, by); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(LX + 10, LY - 36); ctx.lineTo(bx, by); ctx.stroke();
            dot(ctx, bx, by, 9, P.cream);
            // trajectory preview
            const vx = dx * 6.6, vy = dy * 6.6;
            const px0 = LX, py0 = LY;
            ctx.fillStyle = rgba(P.gold, .65);
            for (let i = 1; i <= 6; i++) {
              const tt = i * .09;
              const x = px0 + vx * tt, y = py0 + vy * tt + .5 * 980 * tt * tt;
              dot(ctx, x, y, Math.max(1.2, 4 - i * .42), P.gold, .8 - i * .1);
            }
            ctx.fillStyle = rgba(P.gold, .18);
            ctx.fillRect(0, 600 - 4, 480 * k, 4);
          }
          if (s.trail.length) {
            for (let i = 0; i < s.trail.length; i++) {
              const p = s.trail[i];
              dot(ctx, p.x, p.y, 2.2 + i * .12, P.gold, i / s.trail.length * .5);
            }
          }
          if (s.ball) {
            ctx.save(); ctx.shadowColor = P.gold; ctx.shadowBlur = 14;
            circle(ctx, s.ball.x, s.ball.y, 10); ctx.fillStyle = P.cream; ctx.fill(); ctx.restore();
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.4, p.c, clamp(p.life * 2, 0, 1));
          topHud(ctx, 480, 'SCORE', String(s.score), 'SHOTS ' + '●'.repeat(Math.max(0, s.shots)) + '○'.repeat(Math.max(0, 5 - s.shots)), P.gold);
          if (s.msgT > 0) {
            ctx.save(); ctx.globalAlpha = Math.min(1, s.msgT * 2);
            text(ctx, s.msg, 240, 330, { size: 18, weight: 700, color: P.gold, align: 'center', mono: true });
            ctx.restore();
          }
          if (!s.aiming && !s.ball && s.shots === 5) {
            text(ctx, '按住向后拉 · 松手发射', 240, 90, { size: 12.5, color: 'rgba(255,255,255,.5)', align: 'center' });
          }
          if (s.over) {
            overlay(ctx, 480, 600, '弹药用尽', ['得分 ' + s.score, '五发里中三发靶心，就能破 600'], P.gold, '点一下再来一局');
          }
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.over) { st.restart(); return; }
          if (s.ball || s.shots <= 0) return;
          s.aiming = true; s.drag = { x: pt.x, y: pt.y };
        },
        move(pt, s, pressed) {
          if (!s.aiming || !pressed) return;
          s.drag = { x: pt.x, y: pt.y };
        },
        up(pt, s) {
          if (!s.aiming) return;
          s.aiming = false;
          const dx = LX - s.drag.x, dy = LY - s.drag.y;
          if (Math.hypot(dx, dy) < 12) return;
          const len = Math.min(150, Math.hypot(dx, dy));
          const ang = Math.atan2(dy, dx);
          const v = 6.6;
          s.ball = { x: LX, y: LY, vx: Math.cos(ang) * len * v, vy: Math.sin(ang) * len * v, r: 10 };
          s.shots--; s.trail = [];
          SG.audio.tone(220, { type: 'square', dur: .16, gain: .06, slide: 700 });
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 7. memory */
  const ICONS = [
    { c: P.coral, id: 'circle' }, { c: P.gold, id: 'tri' }, { c: P.cyan, id: 'square' },
    { c: P.violet, id: 'diamond' }, { c: P.mint, id: 'star' }, { c: '#ff8fb1', id: 'heart' },
    { c: '#ffb066', id: 'bolt' }, { c: '#9fb6ff', id: 'moon' }
  ];
  function iconShape(ctx, id, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, s * .12);
    ctx.lineCap = 'round';
    if (id === 'circle') { circle(ctx, 0, 0, s * .72); ctx.fill(); }
    else if (id === 'tri') { ctx.beginPath(); ctx.moveTo(0, -s * .8); ctx.lineTo(s * .78, s * .62); ctx.lineTo(-s * .78, s * .62); ctx.closePath(); ctx.fill(); }
    else if (id === 'square') { roundRect(ctx, -s * .66, -s * .66, s * 1.32, s * 1.32, s * .2); ctx.fill(); }
    else if (id === 'diamond') { ctx.beginPath(); ctx.moveTo(0, -s * .82); ctx.lineTo(s * .7, 0); ctx.lineTo(0, s * .82); ctx.lineTo(-s * .7, 0); ctx.closePath(); ctx.fill(); }
    else if (id === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * .34 : s * .82;
        i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    } else if (id === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, s * .62);
      ctx.bezierCurveTo(-s * 1.1, -s * .1, -s * .55, -s * .95, 0, -s * .38);
      ctx.bezierCurveTo(s * .55, -s * .95, s * 1.1, -s * .1, 0, s * .62);
      ctx.fill();
    } else if (id === 'bolt') {
      ctx.beginPath();
      ctx.moveTo(s * .18, -s * .9); ctx.lineTo(-s * .5, s * .12); ctx.lineTo(-s * .02, s * .12);
      ctx.lineTo(-s * .2, s * .9); ctx.lineTo(s * .52, -s * .16); ctx.lineTo(s * .04, -s * .16);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, s * .74, Math.PI * .32, Math.PI * 1.68);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-s * .18, -s * .18, s * .16, 0, 6.3); ctx.fill();
    }
    ctx.restore();
  }
  GAMES.push({
    id: 'memory', name: '翻牌记忆', en: 'PAIR MEMORY',
    blurb: '十六张牌，八对图案。每翻两张，记住位置，用最少的步数清台。',
    tags: ['点击', '40 秒', '休闲'],
    spec: [['牌面', '4 × 4 / 8 对'], ['计分', '用时 + 步数'], ['输入', '点击翻牌'], ['上架', 'Feed / 详情页均可']],
    note: '八个高区分度形状，不靠颜色区分——色弱玩家也能玩。翻错不要立刻扣分，只增加步数；压力来自时间，不来自惩罚。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#152018', '#1a2b22', '#0a120e');
      const deck = [];
      for (let i = 0; i < 8; i++) deck.push(ICONS[i], ICONS[i]);
      for (let i = 0; i < 16; i++) {
        const x = 40 + (i % 8) * 52, y = 96 + Math.floor(i / 8) * 64;
        const up = i === 2 || i === 6;
        roundRect(ctx, x - 22, y - 26, 44, 52, 8);
        ctx.fillStyle = up ? '#fcf7ea' : '#22392c'; ctx.fill();
        if (up) iconShape(ctx, deck[i].id, x, y, 14, deck[i].c);
        else {
          ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.18)';
          ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.stroke();
        }
      }
      text(ctx, '02:14', 24, 38, { size: 16, weight: 700, mono: true });
      text(ctx, 'MOVES 09', 456, 38, { size: 11, color: P.mint, align: 'right', mono: true });
      ctx.restore();
    },
    mount(container) {
      let st;
      const CARD = 92, GAP = 10, X = 37, Y = 132;
      st = SG.stage(container, 480, 600, {
        init() {
          const deck = [];
          for (let i = 0; i < 8; i++) deck.push(i, i);
          const r = rng(Date.now() % 65535);
          for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(r() * (i + 1));
            const t = deck[i]; deck[i] = deck[j]; deck[j] = t;
          }
          return {
            cards: deck.map(t => ({ t, up: false, done: false, wrong: 0, anim: 0 })),
            first: -1, lock: 0, moves: 0, time: 0, started: false, done: false, t: 0, parts: [], best: 0
          };
        },
        step(s, dt) {
          s.t += dt;
          for (const c of s.cards) {
            if (c.wrong > 0) c.wrong = Math.max(0, c.wrong - dt);
            c.anim = clamp(c.anim + dt * 5, 0, 1);
          }
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          if (s.started && !s.done) s.time += dt;
          if (s.lock > 0) {
            s.lock -= dt;
            if (s.lock <= 0) {
              for (const c of s.cards) if (!c.done && c.up) c.up = false;
              s.first = -1;
            }
          }
        },
        draw(ctx, s) {
          bg(ctx, 480, 600, '#142018', '#1a2b22', '#0a120e');
          const g = ctx.createRadialGradient(240, 300, 20, 240, 300, 320);
          g.addColorStop(0, 'rgba(99,230,176,.09)'); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 600);
          for (let i = 0; i < 16; i++) {
            const r = Math.floor(i / 4), c = i % 4;
            const x = X + c * (CARD + GAP), y = Y + r * (CARD + GAP);
            const card = s.cards[i];
            if (!card) continue;
            const sx = card.up ? Math.max(.08, card.anim) : 1;
            ctx.save();
            ctx.translate(x + CARD / 2, y + CARD / 2);
            ctx.scale(Math.max(.04, sx), 1);
            ctx.translate(-CARD / 2, -CARD / 2);
            roundRect(ctx, 0, 0, CARD, CARD, 12);
            ctx.fillStyle = card.done ? 'rgba(99,230,176,.14)' : '#f8f3e6';
            ctx.fill();
            ctx.strokeStyle = card.wrong > 0 ? P.coral : card.done ? 'rgba(99,230,176,.6)' : 'rgba(255,255,255,.10)';
            ctx.lineWidth = card.wrong > 0 ? 2 : 1;
            ctx.stroke();
            if (card.up) {
              iconShape(ctx, ICONS[card.t].id, CARD / 2, CARD / 2, 19, ICONS[card.t].c);
            } else {
              ctx.strokeStyle = 'rgba(20,40,30,.22)'; ctx.lineWidth = 1.5;
              for (let k = 0; k < 3; k++) {
                ctx.beginPath(); ctx.moveTo(18, 30 + k * 16); ctx.lineTo(CARD - 18, 30 + k * 16); ctx.stroke();
              }
              dot(ctx, CARD / 2, CARD / 2, 5, 'rgba(20,40,30,.18)');
            }
            ctx.restore();
            if (card.done) {
              ctx.strokeStyle = 'rgba(99,230,176,.45)'; ctx.lineWidth = 2;
              roundRect(ctx, x - 2, y - 2, CARD + 4, CARD + 4, 13); ctx.stroke();
            }
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 2.4, p.c, clamp(p.life * 2, 0, 1));
          const mm = Math.floor(s.time / 60), ss = Math.floor(s.time % 60);
          text(ctx, String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'), 24, 78, { size: 20, weight: 700, mono: true });
          text(ctx, 'MOVES ' + String(s.moves).padStart(2, '0'), 456, 78, { size: 11, color: P.mint, align: 'right', mono: true });
          topHud(ctx, 480, 'PAIRS', Math.floor(s.cards.filter(c => c.done).length / 2) + ' / 8', 'BEST ' + (s.best || '—'), P.mint);
          if (!s.started) {
            text(ctx, '翻开两张相同的牌', 240, 540, { size: 13, color: 'rgba(255,255,255,.5)', align: 'center' });
          }
          if (s.done) {
            const secs = s.time.toFixed(1);
            overlay(ctx, 480, 600, '全部配对', ['用时 ' + secs + ' 秒 · ' + s.moves + ' 步', '记忆类不要加倒计时，玩家自己会追时间'], P.mint, '点一下再来一局');
          }
        },
        down(pt, s) {
          SG.audio.unlock();
          if (s.done) { st.restart(); return; }
          if (s.lock > 0) return;
          const c = Math.floor((pt.x - X) / (CARD + GAP)), r = Math.floor((pt.y - Y) / (CARD + GAP));
          if (c < 0 || c > 3 || r < 0 || r > 3) return;
          const i = r * 4 + c;
          const card = s.cards[i];
          if (!card || card.up || card.done) return;
          s.started = true;
          card.up = true; card.anim = 0;
          SG.audio.sfx('page');
          if (s.first < 0) { s.first = i; return; }
          if (s.first === i) return;
          s.moves++;
          const a = s.cards[s.first], b = card;
          if (a.t === b.t) {
            a.done = b.done = true;
            for (let k = 0; k < 10; k++) s.parts.push({
              x: X + c * (CARD + GAP) + CARD / 2, y: Y + r * (CARD + GAP) + CARD / 2,
              vx: rand(-90, 90), vy: rand(-120, -20), life: rand(.4, .8), c: ICONS[a.t].c
            });
            SG.audio.sfx('coin');
            s.first = -1;
            if (s.cards.every(x => x.done)) { s.done = true; s.best = s.time; SG.audio.sfx('levelup'); }
          } else {
            a.wrong = .6; b.wrong = .6; s.lock = .62;
            SG.audio.tone(170, { type: 'triangle', dur: .1, gain: .04 });
          }
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  /* ------------------------------------------------------------------ 8. idle */
  GAMES.push({
    id: 'idle', name: '晶矿放置', en: 'IDLE MINE',
    blurb: '点碎晶矿换矿石，买无人机自动开采。前三十秒，数字要翻三倍。',
    tags: ['点击', '长线', '放置'],
    spec: [['点击', '+1 起，可升级'], ['自动', '无人机 +1/s 起'], ['升级', '三条线 / 成本 ×1.18'], ['上架', '详情页 + 云存档']],
    note: '放置类的前 30 秒决定留存：第一次升级必须在一分钟内买得起。离线收益封顶 8 小时，别让数值在后面失控。',
    aspect: [480, 600],
    poster(ctx, w, h) {
      ctx.save(); ctx.scale(w / 480, h / 300);
      bg(ctx, 480, 300, '#1a1526', '#241b34', '#0d0a14');
      const cx = 150, cy = 150;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 90);
      g.addColorStop(0, 'rgba(183,155,255,.7)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 300, 300);
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = P.violet;
      ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(40, -12); ctx.lineTo(24, 56); ctx.lineTo(-26, 56); ctx.lineTo(-42, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(16, 10); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(cx + Math.cos(i / 3 * 6.28) * 74, cy + Math.sin(i / 3 * 6.28) * 52);
        ctx.fillStyle = '#3b4560'; roundRect(ctx, -10, -7, 20, 14, 4); ctx.fill();
        dot(ctx, 7, 0, 2, P.mint);
        ctx.restore();
      }
      text(ctx, '12,480', 300, 108, { size: 34, weight: 800, color: '#fff', mono: true });
      text(ctx, '+ 42 / 秒', 300, 142, { size: 15, color: P.mint, mono: true });
      text(ctx, '无人机 Lv.8', 300, 176, { size: 11.5, color: 'rgba(255,255,255,.45)' });
      roundRect(ctx, 296, 196, 150, 40, 10); ctx.fillStyle = 'rgba(246,200,106,.14)'; ctx.fill();
      text(ctx, '熔炉 Lv.5', 310, 216, { size: 12, color: P.gold });
      ctx.restore();
    },
    mount(container) {
      let st;
      function upg() {
        return [
          { id: 'drone', name: '无人机', desc: '+1 / 秒', cost: 25, lv: 0, key: 'auto' },
          { id: 'forge', name: '熔炉', desc: '+2 / 点击', cost: 120, lv: 0, key: 'click' },
          { id: 'clock', name: '时轮', desc: '+8 / 秒', cost: 400, lv: 0, key: 'auto' }
        ];
      }
      st = SG.stage(container, 480, 600, {
        init() {
          return {
            ore: 0, total: 0, click: 1, auto: 0, ups: upg(), t: 0, parts: [], popups: [],
            hist: [], histT: 0, shake: 0, buys: 0
          };
        },
        step(s, dt) {
          s.t += dt;
          s.ore += s.auto * dt; s.total += s.auto * dt;
          s.shake = Math.max(0, s.shake - dt * 4);
          s.histT += dt;
          if (s.histT > .5) {
            s.histT = 0;
            s.hist.push(s.ore);
            if (s.hist.length > 40) s.hist.shift();
          }
          for (let i = s.parts.length - 1; i >= 0; i--) {
            const p = s.parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt;
            if (p.life <= 0) s.parts.splice(i, 1);
          }
          for (let i = s.popups.length - 1; i >= 0; i--) {
            const p = s.popups[i];
            p.y -= 40 * dt; p.life -= dt;
            if (p.life <= 0) s.popups.splice(i, 1);
          }
        },
        draw(ctx, s) {
          bg(ctx, 480, 600, '#1a1526', '#241b34', '#0d0a14');
          const g = ctx.createRadialGradient(240, 250, 20, 240, 250, 300);
          g.addColorStop(0, 'rgba(183,155,255,.16)'); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 600);
          // crystal
          const cx = 240, cy = 252;
          const scale = 1 + Math.sin(s.t * 1.6) * .02 + s.shake * .08;
          ctx.save();
          ctx.translate(cx, cy); ctx.scale(scale, scale);
          ctx.shadowColor = P.violet; ctx.shadowBlur = 40;
          const cg = ctx.createLinearGradient(-40, -70, 40, 70);
          cg.addColorStop(0, '#d8c8ff'); cg.addColorStop(.45, P.violet); cg.addColorStop(1, '#6a4bb0');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(52, -18); ctx.lineTo(34, 74); ctx.lineTo(-30, 74); ctx.lineTo(-54, -16); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(20, -10); ctx.lineTo(-8, -4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.12)';
          ctx.beginPath(); ctx.moveTo(34, 74); ctx.lineTo(52, -18); ctx.lineTo(20, 10); ctx.closePath(); ctx.fill();
          ctx.restore();
          // drones
          for (let i = 0; i < Math.min(9, s.ups[0].lv + Math.floor(s.ups[2].lv / 2)); i++) {
            const a = s.t * (1.1 + i * .08) + i * 1.4;
            const rr = 96 + (i % 3) * 26;
            const dx = cx + Math.cos(a) * rr, dy = cy + Math.sin(a * 1.3) * 54;
            ctx.save(); ctx.translate(dx, dy);
            ctx.fillStyle = '#4a5570';
            roundRect(ctx, -9, -6, 18, 12, 3); ctx.fill();
            dot(ctx, 9, 0, 2, P.mint);
            ctx.restore();
          }
          for (const p of s.parts) dot(ctx, p.x, p.y, 3, p.c, clamp(p.life * 2, 0, 1));
          for (const p of s.popups) {
            ctx.save(); ctx.globalAlpha = clamp(p.life * 1.4, 0, 1);
            text(ctx, p.txt, p.x, p.y, { size: p.size || 18, weight: 800, color: P.gold, align: 'center', mono: true });
            ctx.restore();
          }
          // stats
          topHud(ctx, 480, '晶矿', SG.fmt(s.ore), '', P.gold);
          text(ctx, '+ ' + (s.auto).toFixed(1) + ' / 秒', 456, 56, { size: 14, color: P.mint, align: 'right', mono: true });
          text(ctx, '点击 +' + s.click, 456, 78, { size: 11, color: 'rgba(255,255,255,.45)', align: 'right', mono: true });
          // upgrades
          const ys = [356, 426, 496];
          s.ups.forEach((u, i) => {
            const y = ys[i], x = 30, w = 420, h = 58;
            const afford = s.ore >= u.cost;
            roundRect(ctx, x, y, w, h, 12);
            ctx.fillStyle = afford ? 'rgba(246,200,106,.10)' : 'rgba(255,255,255,.035)';
            ctx.fill();
            ctx.strokeStyle = afford ? 'rgba(246,200,106,.45)' : 'rgba(255,255,255,.07)';
            ctx.lineWidth = 1; ctx.stroke();
            text(ctx, u.name, x + 16, y + 20, { size: 13.5, weight: 650, color: afford ? '#fff' : 'rgba(255,255,255,.6)' });
            text(ctx, u.desc + ' · Lv.' + u.lv, x + 16, y + 39, { size: 10.5, color: afford ? 'rgba(246,200,106,.8)' : 'rgba(255,255,255,.32)', mono: true });
            text(ctx, SG.fmt(u.cost), x + w - 16, y + h / 2, {
              size: 15, weight: 700, align: 'right', mono: true,
              color: afford ? P.gold : 'rgba(255,255,255,.25)'
            });
          });
          text(ctx, '点水晶挖掘 · 点下方升级', 240, 578, { size: 11, color: 'rgba(255,255,255,.35)', align: 'center' });
          // sparkline
          if (s.hist.length > 2) {
            const hx = 300, hy = 322, hw = 150, hh = 26;
            ctx.strokeStyle = 'rgba(99,230,176,.35)'; ctx.lineWidth = 1.5;
            ctx.beginPath();
            const max = Math.max.apply(null, s.hist) || 1;
            s.hist.forEach((v, i) => {
              const px = hx + i / (s.hist.length - 1) * hw;
              const py = hy + hh - v / max * hh;
              i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
            });
            ctx.stroke();
          }
        },
        down(pt, s) {
          SG.audio.unlock();
          const ys = [356, 426, 496];
          for (let i = 0; i < 3; i++) {
            if (pt.y > ys[i] && pt.y < ys[i] + 58 && pt.x > 30 && pt.x < 450) {
              const u = s.ups[i];
              if (s.ore >= u.cost) {
                s.ore -= u.cost;
                u.lv++;
                u.cost = Math.ceil(u.cost * 1.18);
                if (u.id === 'drone') s.auto += 1 + u.lv * .35;
                if (u.id === 'clock') s.auto += 8 + u.lv * 2;
                if (u.id === 'forge') s.click += 2 + u.lv;
                s.shake = 1;
                s.popups.push({ x: 240, y: 300, txt: u.name + ' Lv.' + u.lv, life: 1.2, size: 17 });
                SG.audio.sfx('levelup');
              } else {
                SG.audio.tone(150, { type: 'square', dur: .09, gain: .04 });
              }
              return;
            }
          }
          if (pt.y < 340) {
            const gain = s.click;
            s.ore += gain; s.total += gain;
            s.popups.push({ x: pt.x, y: pt.y - 10, txt: '+' + gain, life: .8, size: 16 });
            for (let i = 0; i < 5; i++) s.parts.push({
              x: pt.x, y: pt.y, vx: rand(-120, 120), vy: rand(-200, -60), life: rand(.3, .6), c: P.violet
            });
            SG.audio.tone(520 + Math.random() * 180, { type: 'triangle', dur: .07, gain: .05 });
          }
        }
      });
      return { destroy: () => st.stop(), restart: () => st.restart() };
    }
  });

  SG.games = GAMES;
})();
