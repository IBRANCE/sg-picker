/* Art-style catalog, part 1: shared scene kit + hand-drawn / animation / pixel families. */
(function () {
  const SG = window.SG;
  const { clamp, lerp, roundRect, circle, text, rng, P } = SG;
  const W = 480, H = 320;
  const A = SG.art = SG.art || {};
  A.W = W; A.H = H;

  const rgba = A.rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  A.paper = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
  A.grain = (ctx, seed, alpha, count) => {
    const r = rng(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = `rgba(0,0,0,${alpha * (.3 + r() * .7)})`;
      ctx.fillRect(r() * W, r() * H, 1, 1);
    }
    ctx.restore();
  };
  A.speck = (ctx, seed, alpha, count, color) => {
    const r = rng(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = rgba(color || '#ffffff', alpha * (.25 + r() * .75));
      ctx.fillRect(r() * W, r() * H, 1, 1);
    }
    ctx.restore();
  };
  A.sky = (ctx, a, b, c) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, a); g.addColorStop(.62, b);
    if (c) g.addColorStop(1, c);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  A.moon = (ctx, x, y, r, fill, glow) => {
    if (glow) {
      const g = ctx.createRadialGradient(x, y, r * .6, x, y, r * 3.4);
      g.addColorStop(0, rgba(glow, .5)); g.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = g; circle(ctx, x, y, r * 3.4); ctx.fill();
    }
    ctx.fillStyle = fill; circle(ctx, x, y, r); ctx.fill();
  };
  A.ridge = (ctx, y, amp, color, seed, bottom) => {
    const r = rng(seed);
    const pts = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      pts.push([i / n * W, y - (i % 3 === 0 ? amp : r() * amp * 1.5)]);
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-10, bottom || H);
    ctx.lineTo(-10, pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [x, yy] = pts[i];
      const [px, py] = pts[i - 1];
      ctx.quadraticCurveTo((px + x) / 2, Math.min(py, yy) - amp * .18, x, yy);
    }
    ctx.lineTo(W + 10, bottom || H);
    ctx.closePath(); ctx.fill();
  };
  A.ground = (ctx, y, a, b) => {
    const g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y);
  };
  A.tree = (ctx, x, baseY, s, trunk, leaf1, leaf2, o) => {
    o = o || {};
    ctx.save();
    ctx.translate(x, baseY); ctx.scale(s, s);
    if (o.outline) { ctx.strokeStyle = o.outline; ctx.lineWidth = o.line || 2; }
    ctx.fillStyle = trunk;
    ctx.beginPath();
    ctx.moveTo(-5, 0); ctx.lineTo(-6, -58); ctx.lineTo(-14, -92); ctx.lineTo(-8, -95);
    ctx.lineTo(2, -70); ctx.lineTo(9, -96); ctx.lineTo(15, -94); ctx.lineTo(7, -56); ctx.lineTo(6, 0);
    ctx.closePath();
    ctx.fill(); if (o.outline) ctx.stroke();
    const blob = (cx, cy, rr, c) => {
      ctx.fillStyle = c; circle(ctx, cx, cy, rr); ctx.fill();
      if (o.outline) ctx.stroke();
    };
    blob(-26, -108, 30, leaf2 || leaf1);
    blob(24, -112, 28, leaf2 || leaf1);
    blob(0, -132, 34, leaf1);
    blob(-38, -88, 18, leaf2 || leaf1);
    blob(36, -90, 17, leaf2 || leaf1);
    if (o.dots) {
      const r = rng(o.dots);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = rgba(leaf1, .12 + r() * .3);
        circle(ctx, (r() - .5) * 100, -120 + (r() - .5) * 70, .8 + r() * 2.2); ctx.fill();
      }
    }
    ctx.restore();
  };
  A.cat = (ctx, x, baseY, s, body, dark, o) => {
    o = o || {};
    ctx.save();
    ctx.translate(x, baseY); ctx.scale(s, s);
    const lw = o.line || 2;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // tail
    ctx.strokeStyle = o.outline || body;
    ctx.lineWidth = o.tailWidth || 8;
    ctx.beginPath(); ctx.moveTo(17, -10); ctx.bezierCurveTo(38, -12, 40, -40, 26, -46); ctx.stroke();
    // body
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -17, 21, 19, 0, 0, 6.3); ctx.fill();
    if (o.outline) { ctx.strokeStyle = o.outline; ctx.lineWidth = lw; ctx.stroke(); }
    // chest
    if (o.chest) {
      ctx.fillStyle = o.chest;
      ctx.beginPath(); ctx.ellipse(0, -13, 11, 13, 0, 0, 6.3); ctx.fill();
    }
    // head
    ctx.fillStyle = body;
    circle(ctx, 0, -42, 16); ctx.fill();
    if (o.outline) { ctx.strokeStyle = o.outline; ctx.lineWidth = lw; ctx.stroke(); }
    // ears
    ctx.beginPath(); ctx.moveTo(-13, -52); ctx.lineTo(-16, -70); ctx.lineTo(-3, -58); ctx.closePath();
    ctx.fill(); if (o.outline) ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, -52); ctx.lineTo(17, -70); ctx.lineTo(4, -58); ctx.closePath();
    ctx.fill(); if (o.outline) ctx.stroke();
    // face
    ctx.fillStyle = o.eye || dark || '#222';
    circle(ctx, -5.5, -43, o.eyeR || 2); ctx.fill();
    circle(ctx, 5.5, -43, o.eyeR || 2); ctx.fill();
    if (o.nose) {
      ctx.fillStyle = o.nose;
      ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(-2.4, -34.5); ctx.lineTo(2.4, -34.5); ctx.closePath(); ctx.fill();
    }
    if (o.whisk) {
      ctx.strokeStyle = o.whisk; ctx.lineWidth = 1;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath(); ctx.moveTo(-8 - i * 3, -36 + i * 4); ctx.lineTo(-22 - i * 3, -39 + i * 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8 + i * 3, -36 + i * 4); ctx.lineTo(22 + i * 3, -39 + i * 6); ctx.stroke();
      }
    }
    ctx.restore();
  };
  A.birds = (ctx, n, color, seed) => {
    const r = rng(seed || 5);
    ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = 40 + r() * 380, y = 40 + r() * 90, s = 4 + r() * 5;
      ctx.beginPath();
      ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s * .4, y - s * .7, x, y);
      ctx.quadraticCurveTo(x + s * .4, y - s * .7, x + s, y);
      ctx.stroke();
    }
  };
  A.frame = (ctx, color, inset, width) => {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = width || 2;
    ctx.strokeRect(inset || 10, inset || 10, W - (inset || 10) * 2, H - (inset || 10) * 2);
    ctx.restore();
  };
  A.jitter = (ctx, pts, color, width, seed, jit) => {
    const r = rng(seed || 1);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = width || 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = x + (r() - .5) * (jit || 3), jy = y + (r() - .5) * (jit || 3);
      i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy);
    });
    ctx.stroke();
    ctx.restore();
  };
  A.hatch = (ctx, color, gap, alpha, angle) => {
    ctx.save();
    ctx.globalAlpha = alpha == null ? .25 : alpha;
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    const a = angle == null ? -.7 : angle;
    for (let i = -H; i < W + H; i += gap || 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + Math.tan(a) * H, H);
      ctx.stroke();
    }
    ctx.restore();
  };
  A.lowres = (ctx, w, h, scale, draw) => {
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const o = off.getContext('2d');
    draw(o, w, h);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, w * scale, h * scale);
    ctx.restore();
  };
  A.pixelate = (ctx, block) => {
    const w = Math.ceil(W / block), h = Math.ceil(H / block);
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const o = off.getContext('2d');
    o.drawImage(ctx.canvas, 0, 0, w, h);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(off, 0, 0, W, H);
    ctx.restore();
  };
  A.posterize = (ctx, levels) => {
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    const step = 255 / (levels - 1);
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.round(d[i] / step) * step;
      d[i + 1] = Math.round(d[i + 1] / step) * step;
      d[i + 2] = Math.round(d[i + 2] / step) * step;
    }
    ctx.putImageData(img, 0, 0);
  };
  A.duotone = (ctx, dark, light) => {
    const dk = [parseInt(dark.slice(1, 3), 16), parseInt(dark.slice(3, 5), 16), parseInt(dark.slice(5, 7), 16)];
    const lt = [parseInt(light.slice(1, 3), 16), parseInt(light.slice(3, 5), 16), parseInt(light.slice(5, 7), 16)];
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;
      d[i] = dk[0] + (lt[0] - dk[0]) * l;
      d[i + 1] = dk[1] + (lt[1] - dk[1]) * l;
      d[i + 2] = dk[2] + (lt[2] - dk[2]) * l;
    }
    ctx.putImageData(img, 0, 0);
  };
  A.dither = (ctx, dark, light, scale) => {
    const s = scale || 2;
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
      const i = (y * W + x) * 4;
      const l = (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;
      const th = (bayer[(y / s % 4) * 4 + (x / s % 4)] + .5) / 16;
      const c = l > th ? light : dark;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, s, s);
    }
  };
  A.halftone = (ctx, dark, light, spacing, angle) => {
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    ctx.fillStyle = light; ctx.fillRect(0, 0, W, H);
    const sp = spacing || 6;
    ctx.fillStyle = dark;
    for (let y = 0; y < H; y += sp) for (let x = 0; x < W; x += sp) {
      let sum = 0, n = 0;
      for (let yy = 0; yy < sp; yy += 2) for (let xx = 0; xx < sp; xx += 2) {
        const px = Math.min(W - 1, x + xx), py = Math.min(H - 1, y + yy);
        const i = (py * W + px) * 4;
        sum += 1 - (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;
        n++;
      }
      const a = sum / n;
      const rr = a * sp * .68;
      if (rr > .2) { circle(ctx, x + sp / 2, y + sp / 2, rr); ctx.fill(); }
    }
  };
  A.scanlines = (ctx, gap, alpha) => {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${alpha == null ? .18 : alpha})`;
    for (let y = 0; y < H; y += gap || 3) ctx.fillRect(0, y, W, 1);
    ctx.restore();
  };
  A.vignette = (ctx, alpha) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .8);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${alpha == null ? .55 : alpha})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  const STYLES = SG.styles;
  const add = (s) => { s.family = s.family; STYLES.push(s); };
  const fam = { hand: 'hand', comic: 'comic', pixel: 'pixel', vector: 'vector', print: 'print', three: 'three', wave: 'wave', culture: 'culture' };

  /* ============================================================ hand-drawn */
  add({
    id: 'gongbi', name: '工笔重彩', en: 'GONGBI / MINERAL',
    family: 'hand',
    blurb: '细线勾形，矿物色平涂。青绿、朱砂、金线，讲究秩序与留白。',
    tags: ['国风', '仙侠', '中高成本'],
    palette: ['#efe4ca', '#2f6f63', '#3f7f96', '#c9a24a', '#b84a3a', '#2b2b28'],
    spec: [['线条', '0.8–1.2px 细墨线'], ['色盘', '石青 / 石绿 / 朱砂 / 金'], ['成本', '中高 · 线稿与上色分层'], ['适配', '仙侠 / 国风解谜 / 叙事']],
    refs: ['绘真·妙笔千山', '只此青绿（舞台）'],
    fit: ['国风叙事', '回合制', '收集'],
    note: '工笔的关键是<b>线不压色</b>：线稿单独一层，矿物色平涂略偏离轮廓，金线只提结构和光。全部做成贴图，别实时画细线。',
    poster(ctx) {
      A.paper(ctx, '#efe4ca');
      ctx.save();
      ctx.strokeStyle = 'rgba(201,162,74,.5)'; ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.restore();
      // sky wash
      const g = ctx.createLinearGradient(0, 0, 0, 240);
      g.addColorStop(0, 'rgba(255,248,224,.9)'); g.addColorStop(1, 'rgba(210,224,206,.35)');
      ctx.fillStyle = g; ctx.fillRect(12, 12, W - 24, 230);
      A.moon(ctx, 360, 82, 36, 'rgba(201,162,74,.85)', '#c9a24a');
      ctx.strokeStyle = 'rgba(43,43,40,.55)'; ctx.lineWidth = .8;
      circle(ctx, 360, 82, 36); ctx.stroke();
      // mineral mountains
      const mts = [
        { y: 216, amp: 56, c: '#7fa79a', s: 4 },
        { y: 238, amp: 46, c: '#2f6f63', s: 9 },
        { y: 262, amp: 32, c: '#3f7f96', s: 15 }
      ];
      mts.forEach((m, i) => {
        ctx.globalAlpha = i === 2 ? .72 : .55;
        A.ridge(ctx, m.y, m.amp, m.c, m.s, 320);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(43,43,40,.38)'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 40) {
          const y = m.y - m.amp * (.4 + .6 * Math.abs(Math.sin(x * .017 + i)));
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
      // gold rim on ridges
      ctx.strokeStyle = 'rgba(201,162,74,.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const y = 240 - 34 * Math.abs(Math.sin(x * .014)) - 6 * Math.sin(x * .05);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      A.ground(ctx, 270, 'rgba(84,124,96,.55)', 'rgba(38,74,62,.75)');
      A.tree(ctx, 104, 292, 1, '#5a4433', '#3f7f6b', '#2f6f63', { outline: 'rgba(43,43,40,.55)', line: 1, dots: 7 });
      A.cat(ctx, 268, 300, 1.05, '#f6f1e0', '#2b2b28', { outline: 'rgba(43,43,40,.8)', line: 1.2, nose: '#b84a3a', chest: '#f6f1e0', whisk: 'rgba(43,43,40,.5)' });
      // gold collar
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(268, 268, 9, 3.5, 0, 0, 6.3); ctx.stroke();
      // seal + vertical text
      ctx.fillStyle = '#b84a3a'; roundRect(ctx, 424, 250, 28, 28, 2); ctx.fill();
      text(ctx, '山', 438, 265, { size: 15, weight: 600, color: '#f6efdc', align: 'center' });
      ctx.save();
      ctx.fillStyle = 'rgba(43,43,40,.6)'; ctx.font = '16px "Songti SC","Noto Serif SC",serif';
      ctx.fillText('月', 414, 60); ctx.fillText('夜', 414, 84);
      ctx.restore();
      A.grain(ctx, 4, .035, 280);
    }
  });

  add({
    id: 'watercolor', name: '水彩湿画', en: 'WET WATERCOLOR',
    family: 'hand',
    blurb: '湿接湿、自然晕开，边缘有颜料沉积。留白纸面就是高光。',
    tags: ['治愈', '叙事', '中成本'],
    palette: ['#f7f4ec', '#a8c8dc', '#7d9db5', '#c9a3b8', '#6f9a7e', '#41505c'],
    spec: [['媒介', '湿画法 · 多层罩染'], ['色盘', '冷蓝 + 藕粉 + 灰绿'], ['成本', '中 · 需要手绘或滤镜'], ['适配', '治愈 / 叙事 / 解谜']],
    refs: ['GRIS', 'Child of Light'],
    fit: ['叙事', '平台跳跃', '解谜'],
    note: '水彩的“贵”在<b>纸白留光</b>：高光不是白色颜料，是没上色的纸。代码模拟时用低透明度叠加 + 边缘沉积，不要加纯白高光。',
    poster(ctx) {
      A.paper(ctx, '#f7f4ec');
      ctx.save();
      ctx.filter = 'blur(7px)';
      const wash = (x, y, rx, ry, c, a) => {
        ctx.globalAlpha = a;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, .1, 0, 6.3); ctx.fill();
      };
      wash(360, 120, 120, 80, '#a8c8dc', .55);
      wash(180, 190, 170, 90, '#7d9db5', .30);
      wash(330, 210, 150, 70, '#c9a3b8', .26);
      wash(120, 270, 180, 60, '#6f9a7e', .40);
      wash(280, 285, 190, 55, '#6f9a7e', .35);
      ctx.restore();
      ctx.save();
      ctx.filter = 'blur(2px)';
      A.moon(ctx, 362, 90, 34, 'rgba(255,246,224,.72)', null);
      A.ridge(ctx, 218, 54, 'rgba(125,157,181,.55)', 9, 320);
      A.ridge(ctx, 248, 42, 'rgba(79,109,124,.45)', 21, 320);
      A.ground(ctx, 268, 'rgba(111,154,126,.55)', 'rgba(71,105,88,.62)');
      ctx.restore();
      // wet edges
      ctx.save();
      ctx.strokeStyle = 'rgba(65,80,92,.20)'; ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const y = 250 + i * 5;
        ctx.beginPath(); ctx.moveTo(20 + i * 7, y); ctx.bezierCurveTo(160, y - 8, 330, y + 9, 460, y - 4); ctx.stroke();
      }
      ctx.restore();
      A.tree(ctx, 104, 292, .95, 'rgba(92,74,62,.55)', 'rgba(86,128,101,.62)', 'rgba(64,100,80,.55)', { outline: 'rgba(65,80,92,.22)', line: 1 });
      A.cat(ctx, 266, 298, 1, 'rgba(247,244,236,.9)', '#41505c', { outline: 'rgba(65,80,92,.55)', line: 1.4, chest: 'rgba(255,255,255,.5)', nose: '#c98a94', whisk: 'rgba(65,80,92,.4)' });
      // splatter + paper texture
      const r = rng(31);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = `rgba(65,80,92,${r() * .10})`;
        circle(ctx, r() * W, r() * H, .6 + r() * 2.6); ctx.fill();
      }
      A.grain(ctx, 2, .03, 220);
    }
  });

  add({
    id: 'gouache', name: '绘本书籍', en: 'PICTURE BOOK GOUACHE',
    family: 'hand',
    blurb: '哑光水粉、圆润造型、低饱和暖色。像睡前故事，不追求透视。',
    tags: ['儿童', '合家欢', '低成本'],
    palette: ['#f3e7d3', '#dfc9a7', '#8aa6a0', '#5f7f74', '#d98d6a', '#3f4652'],
    spec: [['媒介', '哑光水粉 / 平涂'], ['色盘', '奶油 + 灰绿 + 陶土'], ['成本', '低–中 · 造型要手绘'], ['适配', '儿童 / 合家欢 / 叙事']],
    refs: ['When the Past was Around', 'Old Man\u2019s Journey'],
    fit: ['叙事', '解谜', '养成'],
    note: '绘本风靠<b>造型比例</b>，不靠细节：头大、腿短、物件圆。颜色压低饱和，留一处暖色当视觉锚点。',
    poster(ctx) {
      A.paper(ctx, '#f3e7d3');
      ctx.fillStyle = '#e8d8bd';
      for (let i = 0; i < 12; i++) {
        ctx.globalAlpha = .12 + (i % 3) * .04;
        ctx.fillRect(0, 40 + i * 22, W, 2);
      }
      ctx.globalAlpha = 1;
      A.moon(ctx, 356, 86, 38, '#f6cf87', null);
      ctx.fillStyle = 'rgba(223,201,167,.8)';
      ctx.beginPath(); ctx.ellipse(356, 86, 24, 10, -.4, 0, 6.3); ctx.fill();
      A.ridge(ctx, 218, 44, '#8aa6a0', 5, 320);
      A.ridge(ctx, 248, 34, '#6f8f83', 12, 320);
      A.ground(ctx, 264, '#9db69e', '#5f7f74');
      A.tree(ctx, 106, 292, 1.1, '#8a6248', '#7fa080', '#5f7f74', { outline: 'rgba(63,70,82,.35)', line: 2.4 });
      A.cat(ctx, 268, 300, 1.15, '#d98d6a', '#3f4652', { outline: 'rgba(63,70,82,.5)', line: 2.4, chest: '#f3e7d3', nose: '#8a4a3a', whisk: 'rgba(63,70,82,.4)' });
      // large foreground flowers
      const r = rng(9);
      for (let i = 0; i < 12; i++) {
        const x = 20 + r() * 440, y = 302 + r() * 16;
        ctx.strokeStyle = '#4f6b57'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, 320); ctx.lineTo(x, y - 8); ctx.stroke();
        ctx.fillStyle = ['#e7b98a', '#d98d6a', '#f3e7d3'][i % 3];
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * 6.3;
          circle(ctx, x + Math.cos(a) * 4, y - 8 + Math.sin(a) * 4, 3.2); ctx.fill();
        }
      }
      // border
      ctx.strokeStyle = 'rgba(95,127,116,.35)'; ctx.lineWidth = 3;
      ctx.strokeRect(9, 9, W - 18, H - 18);
      A.grain(ctx, 16, .04, 260);
    }
  });

  add({
    id: 'chalk', name: '粉笔黑板', en: 'CHALKBOARD',
    family: 'hand',
    blurb: '深绿板面、粉笔颗粒、擦痕。像老师随手画的图，亲切且便宜。',
    tags: ['校园', '教学', '超低成本'],
    palette: ['#1f3a33', '#2c4d43', '#f2efe4', '#cfe3d8', '#e8c07a', '#d98d7a'],
    spec: [['媒介', '粉笔 / 黑板'], ['色盘', '板绿 + 白 + 一两个粉彩'], ['成本', '超低 · 抖动线条'], ['适配', '教学 / 校园 / 解谜']],
    refs: ['教学类互动', '黑板解谜'],
    fit: ['解谜', '教学', '叙事'],
    note: '黑板风要保留<b>擦痕和粉尘</b>：底板上先铺一层不均匀的灰白擦痕，再用固定抖动的线条画主体，别擦得太干净。',
    poster(ctx) {
      A.paper(ctx, '#1f3a33');
      const r = rng(44);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${.012 + r() * .025})`;
        ctx.lineWidth = 12 + r() * 30;
        ctx.beginPath();
        ctx.moveTo(r() * W, r() * H);
        ctx.lineTo(r() * W, r() * H);
        ctx.stroke();
      }
      A.jitter(ctx, [[30, 250], [110, 220], [190, 244], [270, 214], [350, 240], [450, 220]], 'rgba(207,227,216,.65)', 3, 4, 4);
      A.jitter(ctx, [[30, 274], [120, 252], [210, 276], [300, 250], [390, 274], [450, 258]], 'rgba(242,239,228,.6)', 2.4, 9, 4);
      ctx.save();
      ctx.strokeStyle = 'rgba(242,239,228,.85)'; ctx.lineWidth = 2.4;
      circle(ctx, 356, 84, 32); ctx.stroke();
      ctx.strokeStyle = 'rgba(232,192,122,.7)'; ctx.lineWidth = 1.6;
      circle(ctx, 356, 84, 24); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.3;
        A.jitter(ctx, [[356 + Math.cos(a) * 40, 84 + Math.sin(a) * 40], [356 + Math.cos(a) * 52, 84 + Math.sin(a) * 52]], 'rgba(232,192,122,.55)', 1.6, i + 1, 3);
      }
      ctx.restore();
      A.jitter(ctx, [[112, 286], [108, 238], [116, 200], [110, 178]], 'rgba(242,239,228,.8)', 4, 21, 4);
      A.jitter(ctx, [[112, 230], [88, 204], [78, 184]], 'rgba(242,239,228,.7)', 3, 22, 5);
      A.jitter(ctx, [[114, 214], [140, 194], [150, 176]], 'rgba(242,239,228,.7)', 3, 23, 5);
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = 'rgba(217,141,122,.55)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(82 + i * 17, 150 + (i % 2) * 12, 18, 11, r() * 1.2, 0, 6.3); ctx.stroke();
      }
      A.jitter(ctx, [[244, 298], [238, 264], [246, 246], [244, 226], [238, 214], [248, 222], [256, 214], [264, 224], [274, 212], [270, 234], [278, 250], [272, 298]], 'rgba(242,239,228,.9)', 2.6, 31, 3);
      A.jitter(ctx, [[272, 290], [296, 284], [304, 264], [296, 250]], 'rgba(242,239,228,.85)', 2.2, 32, 3);
      ctx.fillStyle = 'rgba(242,239,228,.9)';
      circle(ctx, 250, 252, 2); circle(ctx, 266, 252, 2);
      ctx.fillStyle = 'rgba(232,192,122,.8)';
      circle(ctx, 258, 260, 1.6);
      text(ctx, '月', 402, 48, { size: 20, weight: 400, color: 'rgba(242,239,228,.55)' });
      // chalk dust
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(242,239,228,${r() * .18})`;
        ctx.fillRect(r() * W, r() * H, 1, 1);
      }
    }
  });

  add({
    id: 'pencil', name: '铅笔素描', en: 'GRAPHITE SKETCH',
    family: 'hand',
    blurb: '纸白、石墨灰、排线阴影。低成本、强叙事，适合悬疑与手记。',
    tags: ['悬疑', '手记', '低成本'],
    palette: ['#f4f1ea', '#d9d4c8', '#a8a296', '#6e6a62', '#3b3936', '#8d5b4a'],
    spec: [['媒介', '石墨 / 炭笔'], ['色盘', '纸白 + 五档灰'], ['成本', '低 · 线稿 + 纹理'], ['适配', '悬疑 / 手记 / 解谜']],
    refs: ['Mundaun', 'The Cat Lady'],
    fit: ['悬疑', '叙事', '解谜'],
    note: '素描风靠<b>排线方向</b>区分材质：天空横排、山体斜排、树冠绕圈。全用同一灰度会糊成一团，至少留一档纯黑压暗角。',
    poster(ctx) {
      A.paper(ctx, '#f4f1ea');
      // sky hatching
      ctx.save();
      ctx.globalAlpha = .16;
      A.hatch(ctx, '#6e6a62', 7, .9, -.15);
      ctx.restore();
      A.moon(ctx, 356, 84, 36, 'rgba(255,255,255,.9)', null);
      ctx.strokeStyle = 'rgba(59,57,54,.55)'; ctx.lineWidth = 1.2;
      circle(ctx, 356, 84, 36); ctx.stroke();
      ctx.save();
      ctx.beginPath(); circle(ctx, 356, 84, 34); ctx.clip();
      ctx.globalAlpha = .28;
      A.hatch(ctx, '#3b3936', 4, .9, -.6);
      ctx.restore();
      A.ridge(ctx, 220, 54, 'rgba(168,162,150,.35)', 6, 320);
      A.ridge(ctx, 248, 42, 'rgba(110,106,98,.42)', 18, 320);
      ctx.save();
      ctx.globalAlpha = .22;
      A.hatch(ctx, '#3b3936', 5, .9, -.9);
      ctx.restore();
      A.ground(ctx, 266, 'rgba(217,212,200,.75)', 'rgba(168,162,150,.6)');
      A.tree(ctx, 104, 292, 1, 'rgba(59,57,54,.75)', 'rgba(110,106,98,.55)', 'rgba(59,57,54,.55)', { outline: 'rgba(59,57,54,.7)', line: 1.6 });
      A.cat(ctx, 266, 300, 1.05, 'rgba(244,241,234,.92)', '#3b3936', { outline: 'rgba(59,57,54,.85)', line: 1.8, chest: 'rgba(255,255,255,.6)', nose: '#8d5b4a', whisk: 'rgba(59,57,54,.5)' });
      // smudge + eraser marks
      const r = rng(63);
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = `rgba(110,106,98,${r() * .05})`;
        ctx.beginPath(); ctx.ellipse(r() * W, 220 + r() * 100, 12 + r() * 26, 4 + r() * 8, r(), 0, 6.3); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(59,57,54,.18)'; ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        const x = 30 + i * 32;
        ctx.beginPath(); ctx.moveTo(x, H - 6); ctx.lineTo(x + 14, H - 22); ctx.stroke();
      }
      A.grain(ctx, 5, .04, 300);
    }
  });

  add({
    id: 'oil', name: '厚涂油画', en: 'IMPASSTO OIL',
    family: 'hand',
    blurb: '可见笔触、厚颜料、强冷暖对比。气质重，适合叙事与黑暗童话。',
    tags: ['叙事', '黑暗童话', '高成本'],
    palette: ['#0f2238', '#1f4d5c', '#3e7a6a', '#e8b45a', '#c9663f', '#f2e3c2'],
    spec: [['媒介', '油画 / 数字厚涂'], ['色盘', '深蓝 + 暖黄 + 锈红'], ['成本', '高 · 笔触贴图或手绘'], ['适配', '叙事 / 卡牌 / 黑暗童话']],
    refs: ['Disco Elysium', 'Pentiment'],
    fit: ['叙事', '卡牌', '冒险'],
    note: '厚涂不是“加很多笔刷”，是<b>明暗块先定、笔触后加</b>。笔触要顺着形体转，月亮用弧笔，山用斜笔，别全屏随机撒。',
    poster(ctx) {
      A.paper(ctx, '#0f2238');
      ctx.fillStyle = '#122c46'; ctx.fillRect(0, 0, W, 240);
      const r = rng(77);
      // sky dabs
      for (let i = 0; i < 260; i++) {
        const x = r() * W, y = r() * 230;
        const t = y / 230;
        const c = t < .5 ? ['#173a56', '#1f4d5c', '#265a63'][i % 3] : ['#2c6a63', '#3e7a6a', '#254f4e'][i % 3];
        ctx.strokeStyle = c; ctx.lineWidth = 4 + r() * 7; ctx.lineCap = 'round';
        ctx.beginPath();
        const a = -.4 + Math.sin(x * .01) * .6;
        ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (10 + r() * 16), y + Math.sin(a) * (6 + r() * 8));
        ctx.stroke();
      }
      // moon swirl
      const mx = 356, my = 84;
      for (let ring = 0; ring < 5; ring++) {
        const rr = 20 + ring * 7;
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * 6.3 + ring * .4;
          const x = mx + Math.cos(a) * rr, y = my + Math.sin(a) * rr * .9;
          ctx.strokeStyle = ['#f2e3c2', '#e8b45a', '#c99a4a'][ring % 3];
          ctx.lineWidth = 3 + (4 - ring);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a + 1.3) * 8, y + Math.sin(a + 1.3) * 8);
          ctx.stroke();
        }
      }
      // dark ridges
      const ridgeDabs = (y0, seed, cols) => {
        const rr = rng(seed);
        for (let i = 0; i < 170; i++) {
          const x = rr() * W;
          const y = y0 - Math.abs(Math.sin(x * .012 + seed)) * 40 + rr() * 30;
          ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 5 + rr() * 8;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + rr() * 16, y + 4 + rr() * 5); ctx.stroke();
        }
      };
      ridgeDabs(222, 4, ['#1b3f4a', '#26584f']);
      ridgeDabs(246, 8, ['#16343d', '#1e463f']);
      // ground
      for (let i = 0; i < 220; i++) {
        const x = r() * W, y = 268 + r() * 52;
        ctx.strokeStyle = ['#2c5a4a', '#3e7a5f', '#1c3a35', '#c9663f'][i % 4];
        ctx.lineWidth = 4 + r() * 9;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 + r() * 20, y - 2 - r() * 5); ctx.stroke();
      }
      A.tree(ctx, 104, 292, 1.05, '#3b2b24', '#2f5b45', '#1f4438', { outline: 'rgba(10,20,20,.4)', line: 2 });
      // tree highlight dabs
      for (let i = 0; i < 70; i++) {
        const a = r() * 6.3, rad = r() * 42;
        ctx.fillStyle = ['#4f7f5e', '#6ea06f', '#3b6a4f'][i % 3];
        ctx.beginPath(); ctx.ellipse(104 + Math.cos(a) * rad, 154 + Math.sin(a) * rad * .8, 3 + r() * 4, 2 + r() * 3, r(), 0, 6.3); ctx.fill();
      }
      A.cat(ctx, 266, 300, 1.05, '#f2e3c2', '#2a2018', { outline: 'rgba(40,30,22,.6)', line: 2, chest: '#e8cfa5', nose: '#c9663f', whisk: 'rgba(40,30,22,.35)' });
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = ['#fff3d6', '#e8b45a', '#c9663f'][i % 3];
        ctx.lineWidth = 2 + r() * 3;
        const x = 246 + r() * 44, y = 226 + r() * 56;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + r() * 4, y - 3 - r() * 4); ctx.stroke();
      }
      A.vignette(ctx, .35);
      A.grain(ctx, 12, .05, 320);
    }
  });

  /* ============================================================ animation / print-comic */
  add({
    id: 'cel', name: '日式赛璐璐', en: 'ANIME CEL',
    family: 'comic',
    blurb: '平涂色块、硬阴影、锐利高光。动画截图感，角色优先。',
    tags: ['二次元', '养成', '中成本'],
    palette: ['#b8dcf2', '#7fb5d9', '#ffd6a8', '#fff4e2', '#6d8fa8', '#3d4a5c'],
    spec: [['上色', '平涂 + 一档硬阴影'], ['色盘', '天蓝 + 暖光 + 冷影'], ['成本', '中 · 线稿与分层'], ['适配', '二次元 / 养成 / 卡牌']],
    refs: ['原神', '塞尔达传说 旷野之息'],
    fit: ['养成', '卡牌', 'RPG'],
    note: '赛璐璐的“动画感”来自<b>硬阴影边缘和轮廓光</b>，不是渐变。阴影只分一档，边缘必须干净；眼睛高光单独一层。',
    poster(ctx) {
      A.sky(ctx, '#b8dcf2', '#dceaf2', '#f6e6d0');
      // clouds
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      [[70, 74, 54, 18], [110, 58, 34, 14], [300, 130, 48, 16], [338, 118, 28, 12]].forEach(([x, y, w, h]) => {
        roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
        roundRect(ctx, x + 10, y - 9, w * .55, h, h / 2); ctx.fill();
      });
      A.moon(ctx, 366, 78, 34, '#fff4e2', '#ffd6a8');
      A.ridge(ctx, 220, 58, '#8fb7c9', 8, 320);
      A.ridge(ctx, 248, 44, '#6d8fa8', 19, 320);
      A.ground(ctx, 266, '#8fbf8a', '#4f7f64');
      // hard shadow on ground
      ctx.fillStyle = 'rgba(36,64,58,.28)';
      ctx.beginPath(); ctx.moveTo(0, 286); ctx.lineTo(180, 272); ctx.lineTo(340, 300); ctx.lineTo(480, 282); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      A.tree(ctx, 104, 292, 1, '#5b4437', '#5f9e6a', '#3f7a58', { outline: 'rgba(61,74,92,.7)', line: 2 });
      // tree rim light
      ctx.strokeStyle = 'rgba(255,244,226,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(104, 154, 40, -2.4, -.4); ctx.stroke();
      A.cat(ctx, 268, 300, 1.1, '#fff4e2', '#3d4a5c', { outline: 'rgba(61,74,92,.85)', line: 2.4, chest: '#ffe9d2', nose: '#e88a8a', eyeR: 3.2, whisk: 'rgba(61,74,92,.5)' });
      // big anime eye highlight
      ctx.fillStyle = '#5aa9d6'; circle(ctx, 262, 257, 4.2); ctx.fill();
      ctx.fillStyle = '#fff'; circle(ctx, 260.5, 255.5, 1.7); ctx.fill();
      // rim light
      ctx.strokeStyle = 'rgba(255,246,220,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(268, 258, 20, -2.2, -.1); ctx.stroke();
      // speed lines / sparkle
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(40 + i * 18, 40 + i * 12); ctx.lineTo(52 + i * 18, 34 + i * 12); ctx.stroke();
      }
    }
  });

  add({
    id: 'comic', name: '美式漫画', en: 'AMERICAN COMIC',
    family: 'comic',
    blurb: '粗黑描边、平涂、半调阴影。动作感强，适合格斗与超级英雄。',
    tags: ['动作', '格斗', '低成本'],
    palette: ['#f7e04a', '#e34b3f', '#2f6fd0', '#f6f1e2', '#1b1b1b', '#f09a3e'],
    spec: [['线条', '4–6px 黑描边'], ['阴影', '半调网点'], ['成本', '低 · 描边 + 网点'], ['适配', '格斗 / 动作 / 卡牌']],
    refs: ['Comix Zone', 'Viewtiful Joe'],
    fit: ['格斗', '动作', '卡牌'],
    note: '美漫的节奏靠<b>轮廓线粗细变化</b>：外轮廓最粗，内部结构细一档，阴影直接上网点。别给所有线同一个宽度。',
    poster(ctx) {
      A.paper(ctx, '#f7e04a');
      // sunburst
      ctx.save();
      ctx.translate(366, 90);
      for (let i = 0; i < 16; i++) {
        ctx.rotate(Math.PI / 8);
        ctx.fillStyle = i % 2 ? 'rgba(227,75,63,.18)' : 'rgba(240,154,62,.16)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(600, -40); ctx.lineTo(600, 40); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 4;
      A.moon(ctx, 366, 90, 34, '#f6f1e2', null);
      circle(ctx, 366, 90, 34); ctx.stroke();
      ctx.fillStyle = '#2f6fd0';
      ctx.beginPath(); ctx.moveTo(0, 250); ctx.lineTo(80, 190); ctx.lineTo(160, 240); ctx.lineTo(250, 180); ctx.lineTo(340, 236); ctx.lineTo(420, 196); ctx.lineTo(480, 230); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 5; ctx.stroke();
      A.ground(ctx, 264, '#5a9a5f', '#2f6a44');
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 4;
      A.tree(ctx, 104, 292, 1, '#7a4a2a', '#3f8a52', '#2f6a44', { outline: '#1b1b1b', line: 4 });
      // halftone shadow on ground
      ctx.save();
      ctx.beginPath(); ctx.moveTo(190, 282); ctx.lineTo(360, 276); ctx.lineTo(400, 320); ctx.lineTo(170, 320); ctx.fill();
      ctx.clip();
      ctx.fillStyle = 'rgba(27,27,27,.55)';
      for (let y = 280; y < 320; y += 6) for (let x = 170; x < 400; x += 6) {
        if ((x + y) % 12 < 6) { circle(ctx, x, y, 2.1); ctx.fill(); }
      }
      ctx.restore();
      A.cat(ctx, 268, 300, 1.1, '#f6f1e2', '#1b1b1b', { outline: '#1b1b1b', line: 4, chest: '#e34b3f', nose: '#1b1b1b', eyeR: 2.6 });
      // speed lines
      ctx.strokeStyle = 'rgba(27,27,27,.65)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(380 + i * 9, 210 + i * 6); ctx.lineTo(440 + i * 9, 202 + i * 6); ctx.stroke();
      }
      // panel border
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
    }
  });

  add({
    id: 'rubberhose', name: '橡皮管动画', en: 'RUBBER HOSE 1930s',
    family: 'comic',
    blurb: '黑白、圆管四肢、饼状眼、胶片划痕。复古卡通，辨识度极高。',
    tags: ['复古', '搞怪', '中成本'],
    palette: ['#f1e6cd', '#d9c8a5', '#2a2520', '#6b5a44', '#b03a2e', '#f6f1e4'],
    spec: [['线条', '等宽圆头黑线'], ['色盘', '奶油 + 黑 + 一点红'], ['成本', '中 · 动作要手绘'], ['适配', '跑酷 / 派对 / 搞怪']],
    refs: ['Cuphead', 'Bendy and the Ink Machine'],
    fit: ['跑酷', '派对', 'Boss 战'],
    note: '橡皮管的核心是<b>没有关节</b>：手臂是一条连续曲线，脚是椭圆。动作要夸张压缩，眼睛永远比头大一号。',
    poster(ctx) {
      A.paper(ctx, '#f1e6cd');
      // film scratches
      const r = rng(88);
      for (let i = 0; i < 12; i++) {
        ctx.strokeStyle = `rgba(42,37,32,${.04 + r() * .08})`; ctx.lineWidth = .7;
        ctx.beginPath(); ctx.moveTo(r() * W, 0); ctx.lineTo(r() * W + (r() - .5) * 30, H); ctx.stroke();
      }
      ctx.fillStyle = '#d9c8a5';
      ctx.beginPath(); ctx.ellipse(240, 250, 280, 80, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#2a2520';
      // hills
      ctx.beginPath(); ctx.moveTo(0, 250);
      ctx.bezierCurveTo(90, 190, 180, 270, 270, 220);
      ctx.bezierCurveTo(340, 182, 410, 250, 480, 226);
      ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      // moon with face
      ctx.fillStyle = '#f6f1e4'; circle(ctx, 366, 84, 42); ctx.fill();
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 4; circle(ctx, 366, 84, 42); ctx.stroke();
      ctx.fillStyle = '#2a2520';
      circle(ctx, 352, 80, 5); ctx.fill(); circle(ctx, 380, 80, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(366, 96, 12, .3, 2.8); ctx.stroke();
      // tree
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.bezierCurveTo(98, 240, 120, 210, 108, 170); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(106, 224); ctx.bezierCurveTo(80, 200, 78, 180, 62, 162); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(108, 210); ctx.bezierCurveTo(132, 186, 148, 180, 158, 158); ctx.stroke();
      ctx.fillStyle = '#2a2520';
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.3;
        ctx.beginPath(); ctx.ellipse(108 + Math.cos(a) * 42, 150 + Math.sin(a) * 36, 22, 16, a, 0, 6.3); ctx.fill();
      }
      // cat with noodle arms + pie eyes
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(250, 288); ctx.bezierCurveTo(236, 260, 246, 232, 262, 232); ctx.bezierCurveTo(280, 232, 288, 258, 276, 288); ctx.stroke();
      ctx.fillStyle = '#f6f1e4';
      circle(ctx, 264, 222, 22); ctx.fill();
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 4; circle(ctx, 264, 222, 22); ctx.stroke();
      // ears
      ctx.fillStyle = '#f6f1e4';
      ctx.beginPath(); ctx.moveTo(246, 210); ctx.lineTo(244, 190); ctx.lineTo(260, 202); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(282, 202); ctx.lineTo(290, 188); ctx.lineTo(288, 210); ctx.fill(); ctx.stroke();
      // pie eyes
      ctx.fillStyle = '#2a2520';
      circle(ctx, 256, 218, 7); ctx.fill(); circle(ctx, 272, 218, 7); ctx.fill();
      ctx.fillStyle = '#f6f1e4';
      circle(ctx, 254, 216, 2); ctx.fill(); circle(ctx, 270, 216, 2); ctx.fill();
      // noodle arms
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(248, 250); ctx.bezierCurveTo(216, 250, 210, 226, 222, 212); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(280, 250); ctx.bezierCurveTo(314, 248, 318, 224, 306, 210); ctx.stroke();
      // tail
      ctx.beginPath(); ctx.moveTo(276, 282); ctx.bezierCurveTo(310, 286, 318, 260, 300, 252); ctx.stroke();
      // red shoe
      ctx.fillStyle = '#b03a2e';
      ctx.beginPath(); ctx.ellipse(254, 292, 14, 6, -.2, 0, 6.3); ctx.fill();
      // vignette + fuzz
      A.vignette(ctx, .32);
      A.grain(ctx, 15, .06, 360);
    }
  });

  add({
    id: 'ukiyoe', name: '浮世绘', en: 'UKIYO-E',
    family: 'comic',
    blurb: '平涂色块、细线、装饰性波浪。平面构图，靠图案与留白。',
    tags: ['和风', '国风', '中成本'],
    palette: ['#e8dcc0', '#2f5d6b', '#c9a24a', '#b84a3a', '#f4efe0', '#3a3a36'],
    spec: [['线条', '细且均匀的墨线'], ['色盘', '靛蓝 + 米黄 + 朱红'], ['成本', '中 · 图案要手绘'], ['适配', '和风 / 卡牌 / 叙事']],
    refs: ['大神', 'Tengami'],
    fit: ['卡牌', '叙事', '解谜'],
    note: '浮世绘不追透视：<b>前后景用色块和线条分开</b>，浪花是图案不是物理。把云、浪、山都当成平面图形来排。',
    poster(ctx) {
      A.paper(ctx, '#e8dcc0');
      // sky bands
      ctx.fillStyle = '#2f5d6b'; ctx.fillRect(0, 0, W, 180);
      ctx.fillStyle = 'rgba(232,220,192,.18)'; ctx.fillRect(0, 40, W, 12);
      ctx.fillStyle = 'rgba(232,220,192,.12)'; ctx.fillRect(0, 96, W, 7);
      A.moon(ctx, 360, 76, 38, '#b84a3a', null);
      // Fuji
      ctx.fillStyle = '#4f7f8a';
      ctx.beginPath(); ctx.moveTo(150, 246); ctx.lineTo(270, 120); ctx.lineTo(390, 246); ctx.fill();
      ctx.fillStyle = '#f4efe0';
      ctx.beginPath(); ctx.moveTo(270, 120); ctx.lineTo(306, 164); ctx.lineTo(288, 156); ctx.lineTo(274, 174); ctx.lineTo(258, 152); ctx.lineTo(240, 160); ctx.fill();
      ctx.strokeStyle = '#3a3a36'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(150, 246); ctx.lineTo(270, 120); ctx.lineTo(390, 246); ctx.stroke();
      // foreground wave
      ctx.fillStyle = '#2f5d6b';
      ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(0, 250);
      ctx.bezierCurveTo(70, 210, 120, 286, 190, 262);
      ctx.bezierCurveTo(250, 240, 280, 300, 350, 272);
      ctx.bezierCurveTo(410, 248, 440, 288, 480, 268);
      ctx.lineTo(480, 320); ctx.fill();
      ctx.strokeStyle = '#f4efe0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 252);
      ctx.bezierCurveTo(70, 212, 120, 288, 190, 264);
      ctx.bezierCurveTo(250, 242, 280, 302, 350, 274);
      ctx.bezierCurveTo(410, 250, 440, 290, 480, 270); ctx.stroke();
      // foam curls
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * 66, y = 258 - (i % 3) * 14;
        ctx.strokeStyle = '#f4efe0'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 10, .2, 5.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + 4, y - 3, 4, .2, 5.2); ctx.stroke();
      }
      // hill + tree + cat
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(0, 292); ctx.bezierCurveTo(120, 276, 220, 306, 480, 284); ctx.lineTo(480, 320); ctx.fill();
      A.tree(ctx, 100, 296, .9, '#3a3a36', '#3f6f5f', '#2f5d6b', { outline: '#3a3a36', line: 1.6 });
      A.cat(ctx, 262, 300, 1, '#f4efe0', '#3a3a36', { outline: '#3a3a36', line: 1.8, nose: '#b84a3a', chest: '#f4efe0' });
      // seal + vertical text
      ctx.fillStyle = '#b84a3a'; roundRect(ctx, 430, 262, 24, 24, 1); ctx.fill();
      text(ctx, '波', 442, 274, { size: 13, color: '#f4efe0', align: 'center' });
      ctx.save();
      ctx.fillStyle = '#f4efe0'; ctx.font = '15px "Songti SC",serif';
      ctx.fillText('月', 444, 54); ctx.fillText('夜', 444, 76);
      ctx.restore();
      A.frame(ctx, 'rgba(58,58,54,.5)', 8, 2);
      A.grain(ctx, 22, .04, 240);
    }
  });

  add({
    id: 'illuminated', name: '泥金手抄本', en: 'ILLUMINATED MANUSCRIPT',
    family: 'comic',
    blurb: '羊皮纸、金箔、藤蔓边框、首字母。中世纪手抄本的庄重感。',
    tags: ['中世纪', '叙事', '高成本'],
    palette: ['#e8d6ac', '#c9a24a', '#2f4f8a', '#a83a32', '#3f6a4a', '#2b241a'],
    spec: [['媒介', '羊皮纸 / 金箔'], ['色盘', '金 + 群青 + 朱红'], ['成本', '高 · 边框与装饰'], ['适配', '叙事 / 解谜 / 卡牌']],
    refs: ['Pentiment', 'Inscryption'],
    fit: ['叙事', '解谜', '卡牌'],
    note: '泥金手抄本的奢华来自<b>金箔与群青的对比</b>。边框、首字母、故事场景三层信息，场景本身反而要简化。',
    poster(ctx) {
      A.paper(ctx, '#e8d6ac');
      // parchment stain
      const r = rng(94);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = `rgba(150,120,70,${r() * .05})`;
        ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 20 + r() * 50, 10 + r() * 30, r(), 0, 6.3); ctx.fill();
      }
      // gold border
      const gold = ctx.createLinearGradient(0, 0, W, H);
      gold.addColorStop(0, '#c9a24a'); gold.addColorStop(.5, '#f2d98a'); gold.addColorStop(1, '#a87a2a');
      ctx.strokeStyle = gold; ctx.lineWidth = 8; ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.strokeStyle = '#2b241a'; ctx.lineWidth = 1.4; ctx.strokeRect(18, 18, W - 36, H - 36);
      // vine corners
      ctx.strokeStyle = '#3f6a4a'; ctx.lineWidth = 2;
      [[28, 28, 1, 1], [452, 28, -1, 1], [28, 292, 1, -1], [452, 292, -1, -1]].forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 40 * sy);
        ctx.bezierCurveTo(x + 20 * sx, y + 10 * sy, x + 50 * sx, y + 20 * sy, x + 40 * sx, y);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i % 2 ? '#a83a32' : '#2f4f8a';
          circle(ctx, x + (10 + i * 12) * sx, y + (16 + i * 9) * sy, 3); ctx.fill();
        }
      });
      // central scene
      ctx.save();
      ctx.beginPath(); ctx.rect(60, 58, 240, 204); ctx.clip();
      ctx.fillStyle = '#2f4f8a'; ctx.fillRect(60, 58, 240, 204);
      const g2 = ctx.createLinearGradient(0, 58, 0, 262);
      g2.addColorStop(0, 'rgba(242,217,138,.25)'); g2.addColorStop(1, 'rgba(0,0,0,.25)');
      ctx.fillStyle = g2; ctx.fillRect(60, 58, 240, 204);
      A.moon(ctx, 252, 100, 24, '#f2d98a', '#c9a24a');
      A.ridge(ctx, 190, 34, '#3f6a4a', 5, 262);
      A.ridge(ctx, 216, 26, '#2b4a3a', 11, 262);
      A.ground(ctx, 232, '#4a6a4a', '#2b3f32');
      A.tree(ctx, 108, 262, .7, '#5a4028', '#3f6a4a', '#2f4f3a', { outline: '#f2d98a', line: 1 });
      A.cat(ctx, 196, 266, .8, '#e8d6ac', '#2b241a', { outline: '#2b241a', line: 1.4, nose: '#a83a32', chest: '#f2d98a' });
      // gold rays
      ctx.strokeStyle = 'rgba(242,217,138,.55)'; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const a = -2.5 + i * .15;
        ctx.beginPath(); ctx.moveTo(252, 100); ctx.lineTo(252 + Math.cos(a) * 120, 100 + Math.sin(a) * 120); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#2b241a'; ctx.lineWidth = 2; ctx.strokeRect(60, 58, 240, 204);
      // initial letter
      ctx.fillStyle = '#a83a32'; ctx.fillRect(90, 66, 54, 62);
      ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 2; ctx.strokeRect(94, 70, 46, 54);
      text(ctx, 'S', 117, 100, { size: 42, weight: 700, color: '#f2d98a', align: 'center' });
      // marginalia
      ctx.fillStyle = '#2f4f8a';
      for (let i = 0; i < 5; i++) {
        circle(ctx, 340 + (i % 2) * 18, 90 + i * 34, 4); ctx.fill();
      }
      ctx.fillStyle = '#a83a32';
      for (let i = 0; i < 4; i++) circle(ctx, 390, 110 + i * 40, 3), ctx.fill();
      A.grain(ctx, 17, .05, 300);
    }
  });

  add({
    id: 'woodcut', name: '木刻版画', en: 'WOODCUT PRINT',
    family: 'comic',
    blurb: '黑白、粗粝刀痕、强对比。像旧书插图，适合黑暗寓言。',
    tags: ['黑暗', '寓言', '低成本'],
    palette: ['#efe7d2', '#1c1a17', '#5a5146', '#b84a3a', '#8a7f6a', '#f6f0de'],
    spec: [['媒介', '木刻 / 黑白'], ['色盘', '墨黑 + 纸白 + 一点红'], ['成本', '低 · 刀痕贴图'], ['适配', '黑暗寓言 / 卡牌 / 叙事']],
    refs: ['Inscryption', 'Cult of the Lamb'],
    fit: ['卡牌', '叙事', '解谜'],
    note: '木刻的质感来自<b>刀痕的方向和断裂</b>：不要用平滑曲线，边缘要有缺口；大面积黑里留白线，比画灰更狠。',
    poster(ctx) {
      A.paper(ctx, '#efe7d2');
      // black sky with carved stars
      ctx.fillStyle = '#1c1a17'; ctx.fillRect(0, 0, W, 250);
      const r = rng(101);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(239,231,210,${.3 + r() * .7})`;
        ctx.fillRect(r() * W, r() * 220, 1 + r() * 2, 1);
      }
      // carved moon
      ctx.fillStyle = '#efe7d2'; circle(ctx, 360, 84, 38); ctx.fill();
      ctx.strokeStyle = '#1c1a17'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(330, 66 + i * 8); ctx.lineTo(388, 62 + i * 8); ctx.stroke();
      }
      // ridges carved
      const carve = (y, amp, seed, color) => {
        const rr = rng(seed);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 12) ctx.lineTo(x, y - Math.abs(Math.sin(x * .02 + seed)) * amp - rr() * 4);
        ctx.lineTo(W, 320); ctx.lineTo(0, 320); ctx.fill();
      };
      carve(232, 40, 4, '#5a5146');
      carve(260, 30, 9, '#2b2722');
      // hatching
      ctx.save();
      ctx.globalAlpha = .5;
      A.hatch(ctx, '#efe7d2', 8, .5, -.4);
      ctx.restore();
      // tree
      ctx.fillStyle = '#1c1a17';
      ctx.beginPath(); ctx.moveTo(96, 292); ctx.lineTo(96, 200); ctx.lineTo(74, 160); ctx.lineTo(90, 150);
      ctx.lineTo(104, 186); ctx.lineTo(112, 150); ctx.lineTo(128, 158); ctx.lineTo(112, 200); ctx.lineTo(112, 292); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.3;
        circle(ctx, 104 + Math.cos(a) * 38, 144 + Math.sin(a) * 30, 16 + (i % 2) * 6); ctx.fill();
      }
      // cut-out highlights in canopy
      ctx.fillStyle = '#efe7d2';
      for (let i = 0; i < 12; i++) {
        ctx.fillRect(80 + r() * 50, 120 + r() * 44, 2 + r() * 5, 1.5);
      }
      // cat
      A.cat(ctx, 266, 300, 1.05, '#efe7d2', '#1c1a17', { outline: '#1c1a17', line: 3, chest: '#efe7d2', nose: '#b84a3a' });
      // carved fur lines
      ctx.strokeStyle = '#1c1a17'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(250 + i * 5, 268); ctx.lineTo(248 + i * 5, 284); ctx.stroke();
      }
      // red accent
      ctx.fillStyle = '#b84a3a'; ctx.fillRect(282, 274, 8, 3);
      // border with carved notches
      ctx.strokeStyle = '#1c1a17'; ctx.lineWidth = 5; ctx.strokeRect(7, 7, W - 14, H - 14);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = i % 2 ? '#1c1a17' : '#efe7d2';
        ctx.fillRect(12 + i * 15, 12, 7, 3);
        ctx.fillRect(12 + i * 15, H - 15, 7, 3);
      }
      A.grain(ctx, 7, .06, 340);
    }
  });

  add({
    id: 'riso', name: '孔版丝印', en: 'RISOGRAPH',
    family: 'comic',
    blurb: '两三种荧光墨、套色错位、颗粒感。独立杂志与海报的廉价高级感。',
    tags: ['独立', '海报', '低成本'],
    palette: ['#f4f0e4', '#ff4f8b', '#2f6fd0', '#f2c84a', '#1f2a44', '#8ad0c0'],
    spec: [['套色', '2–3 个专色'], ['特征', '错位 2–3px + 颗粒'], ['成本', '低 · 分层平涂'], ['适配', '独立 / 叙事 / 音乐']],
    refs: ['独立游戏海报', 'Riso 印刷 zine'],
    fit: ['叙事', '音游', '卡牌'],
    note: '丝印的“贵”来自<b>限制颜色</b>：先决定 2–3 个专色，再让所有明暗由叠印产生。错位不是 bug，是签名。',
    poster(ctx) {
      A.paper(ctx, '#f4f0e4');
      const layer = (color, dx, dy, draw) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = color; ctx.strokeStyle = color;
        draw();
        ctx.restore();
      };
      // pink layer
      layer('#ff4f8b', 2, -1, () => {
        circle(ctx, 360, 84, 36); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 250); ctx.lineTo(100, 210); ctx.lineTo(180, 248); ctx.lineTo(280, 212); ctx.lineTo(380, 250); ctx.lineTo(480, 216); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
        ctx.beginPath(); ctx.ellipse(266, 286, 38, 20, 0, 0, 6.3); ctx.fill();
      });
      // blue layer
      layer('#2f6fd0', -2, 2, () => {
        ctx.beginPath(); ctx.moveTo(0, 236); ctx.lineTo(80, 188); ctx.lineTo(160, 232); ctx.lineTo(250, 180); ctx.lineTo(340, 228); ctx.lineTo(430, 190); ctx.lineTo(480, 222); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
        ctx.fillRect(94, 160, 18, 132);
        circle(ctx, 104, 146, 38); ctx.fill();
        circle(ctx, 80, 170, 24); ctx.fill();
        circle(ctx, 132, 172, 26); ctx.fill();
      });
      // yellow layer
      layer('#f2c84a', 1, 3, () => {
        ctx.beginPath(); ctx.moveTo(240, 300); ctx.lineTo(248, 250); ctx.lineTo(258, 236); ctx.lineTo(268, 250); ctx.lineTo(278, 236); ctx.lineTo(288, 300); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(360, 84, 42, 0, 6.3); ctx.lineWidth = 5; ctx.stroke();
        for (let i = 0; i < 5; i++) ctx.fillRect(30 + i * 16, 292, 8, 14);
      });
      // cat details in dark
      ctx.fillStyle = '#1f2a44';
      circle(ctx, 258, 256, 2); circle(ctx, 274, 256, 2);
      ctx.strokeStyle = '#1f2a44'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(266, 264); ctx.lineTo(266, 270); ctx.stroke();
      // grain + misregistration specks
      const r = rng(111);
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = ['rgba(255,79,139,.20)', 'rgba(47,111,208,.18)', 'rgba(242,200,74,.18)'][i % 3];
        ctx.fillRect(r() * W, r() * H, 1, 1);
      }
      ctx.strokeStyle = 'rgba(31,42,68,.5)'; ctx.lineWidth = 2; ctx.strokeRect(10, 10, W - 20, H - 20);
      text(ctx, 'SG / RISO 03', 24, 300, { size: 8, mono: true, color: 'rgba(31,42,68,.55)', spacing: 1.2 });
    }
  });

  /* ============================================================ pixel / low-res */
  add({
    id: 'pixel16', name: '16-bit 像素', en: '16-BIT PIXEL',
    family: 'pixel',
    blurb: '比 8-bit 多一倍色阶，能画渐变和细节。SFC / 街机黄金期。',
    tags: ['复古', 'RPG', '低–中成本'],
    palette: ['#1b2a4a', '#2d4a6e', '#5b8fb0', '#a8d8e8', '#f6d08a', '#3f7a5a', '#6fae7a', '#e8e0c8'],
    spec: [['分辨率', '240×160 → 2×'], ['色盘', '16–32 色'], ['成本', '低 · 手绘或生成'], ['适配', 'RPG / 平台 / 冒险']],
    refs: ['Stardew Valley', 'Celeste', 'Hyper Light Drifter'],
    fit: ['RPG', '平台跳跃', '农场'],
    note: '16-bit 的进步是<b>色阶和抖动</b>，不是分辨率。用 3–4 档同色系做体积，渐变处加棋盘抖动，别直接上平滑渐变。',
    poster(ctx) {
      A.lowres(ctx, 240, 160, 2, (o, w, h) => {
        o.fillStyle = '#1b2a4a'; o.fillRect(0, 0, w, h);
        // sky bands
        o.fillStyle = '#2d4a6e'; o.fillRect(0, 40, w, 30);
        o.fillStyle = '#3d5f82'; o.fillRect(0, 70, w, 20);
        // dithered horizon
        for (let y = 90; y < 104; y += 2) for (let x = 0; x < w; x += 2) {
          if ((x + y) % 4 === 0) { o.fillStyle = '#5b8fb0'; o.fillRect(x, y, 1, 1); }
        }
        // moon
        o.fillStyle = '#f6d08a';
        for (let y = 0; y < 22; y++) {
          const ww = Math.sqrt(22 * 22 - (y - 11) * (y - 11));
          o.fillRect(182 - ww, 22 + y, ww * 2, 1);
        }
        o.fillStyle = '#fff2c8'; o.fillRect(176, 26, 8, 6);
        // mountains
        o.fillStyle = '#3f6a78';
        o.beginPath(); o.moveTo(0, 118); o.lineTo(30, 92); o.lineTo(58, 112); o.lineTo(92, 88); o.lineTo(128, 116); o.lineTo(166, 94); o.lineTo(204, 118); o.lineTo(240, 100); o.lineTo(240, 160); o.lineTo(0, 160); o.fill();
        o.fillStyle = '#2f4f5a';
        o.beginPath(); o.moveTo(0, 132); o.lineTo(50, 112); o.lineTo(96, 134); o.lineTo(150, 110); o.lineTo(200, 134); o.lineTo(240, 118); o.lineTo(240, 160); o.lineTo(0, 160); o.fill();
        // ground
        o.fillStyle = '#3f7a5a'; o.fillRect(0, 132, w, 28);
        o.fillStyle = '#6fae7a'; o.fillRect(0, 132, w, 3);
        for (let i = 0; i < 60; i++) { o.fillStyle = i % 2 ? '#4f8a5f' : '#2f6a4a'; o.fillRect((i * 37) % w, 136 + (i * 13) % 22, 2, 1); }
        // tree
        o.fillStyle = '#5a3f2a'; o.fillRect(50, 104, 6, 30);
        o.fillStyle = '#2f6a4a';
        o.beginPath(); o.arc(53, 96, 24, 0, 6.3); o.fill();
        o.fillStyle = '#3f8a5a';
        o.beginPath(); o.arc(44, 88, 16, 0, 6.3); o.fill();
        o.beginPath(); o.arc(64, 92, 14, 0, 6.3); o.fill();
        o.fillStyle = '#6fae7a';
        o.fillRect(36, 76, 8, 4); o.fillRect(52, 72, 10, 4);
        // cat
        o.fillStyle = '#e8e0c8';
        o.beginPath(); o.ellipse(132, 144, 12, 12, 0, 0, 6.3); o.fill();
        o.beginPath(); o.arc(132, 126, 9, 0, 6.3); o.fill();
        o.beginPath(); o.moveTo(124, 120); o.lineTo(123, 112); o.lineTo(129, 118); o.fill();
        o.beginPath(); o.moveTo(138, 118); o.lineTo(142, 112); o.lineTo(141, 121); o.fill();
        o.fillStyle = '#2f4f5a';
        o.fillRect(128, 125, 2, 2); o.fillRect(135, 125, 2, 2);
        o.fillStyle = '#e0a080'; o.fillRect(132, 129, 2, 2);
        o.fillStyle = '#e8e0c8'; o.fillRect(140, 144, 12, 3); o.fillRect(148, 138, 3, 8);
        // grass
        o.fillStyle = '#8fce8a';
        for (let i = 0; i < 26; i++) o.fillRect((i * 31 + 7) % w, 150 + (i % 4), 1, 3);
      });
      A.grain(ctx, 3, .02, 160);
    }
  });

  add({
    id: 'pixel1', name: '1-bit 像素', en: '1-BIT DITHER',
    family: 'pixel',
    blurb: '只有黑白两色，靠抖动表现明暗。极简、极狠，辨识度最高。',
    tags: ['实验', '悬疑', '超低成本'],
    palette: ['#f2efe6', '#0e0e0e', '#ffffff', '#000000'],
    spec: [['色数', '2 色（或 1 色 + 纸）'], ['技法', 'Bayer / 蓝噪声抖动'], ['成本', '超低 · 后处理'], ['适配', '解谜 / 悬疑 / 实验']],
    refs: ['Minit', 'Return of the Obra Dinn'],
    fit: ['解谜', '悬疑', '实验'],
    note: '1-bit 不是“去掉颜色”，是<b>用抖动重排明暗</b>。Bayer 矩阵会有规则网格，蓝噪声更自然；先决定用哪种，再谈画面。',
    poster(ctx) {
      A.lowres(ctx, 240, 160, 2, (o, w, h) => {
        const g = o.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#2a2a2a'); g.addColorStop(.6, '#9a9a9a'); g.addColorStop(1, '#d8d8d8');
        o.fillStyle = g; o.fillRect(0, 0, w, h);
        o.fillStyle = '#f2efe6';
        o.beginPath(); o.arc(180, 42, 18, 0, 6.3); o.fill();
        o.fillStyle = '#2a2a2a';
        o.beginPath(); o.moveTo(0, 120); o.lineTo(30, 92); o.lineTo(58, 114); o.lineTo(92, 86); o.lineTo(128, 118); o.lineTo(166, 92); o.lineTo(204, 118); o.lineTo(240, 98); o.lineTo(240, 160); o.lineTo(0, 160); o.fill();
        o.fillStyle = '#0e0e0e';
        o.fillRect(50, 100, 6, 36);
        o.beginPath(); o.arc(53, 92, 24, 0, 6.3); o.fill();
        o.fillStyle = '#f2efe6';
        o.beginPath(); o.ellipse(132, 144, 12, 12, 0, 0, 6.3); o.fill();
        o.beginPath(); o.arc(132, 126, 9, 0, 6.3); o.fill();
        o.fillStyle = '#0e0e0e';
        o.fillRect(128, 125, 2, 2); o.fillRect(135, 125, 2, 2);
        o.fillStyle = '#f2efe6'; o.fillRect(140, 144, 12, 3); o.fillRect(148, 138, 3, 8);
      });
      A.dither(ctx, '#0e0e0e', '#f2efe6', 2);
      A.frame(ctx, 'rgba(242,239,230,.4)', 8, 1);
    }
  });

  add({
    id: 'isopixel', name: '等距像素', en: 'ISOMETRIC PIXEL',
    family: 'pixel',
    blurb: '2:1 菱形网格、像素块、可堆叠高度。经营与战棋的经典视角。',
    tags: ['经营', '战棋', '中成本'],
    palette: ['#1f2a3a', '#3a5a78', '#5f8f9f', '#8fce9a', '#4f8a5f', '#e8c07a', '#c96a4a'],
    spec: [['网格', '2:1 等距菱形'], ['色盘', '冷蓝 + 草绿 + 暖光'], ['成本', '中 · 瓦片要成套'], ['适配', '经营 / 战棋 / 建造']],
    refs: ['Monument Valley', 'SimCity', 'Habbo Hotel'],
    fit: ['经营', '战棋', '建造'],
    note: '等距像素的难点是<b>遮挡顺序</b>：按 y 排序绘制，高度不同的物体要后画。先把瓦片画成 32×16 的菱形，再加 1px 描边。',
    poster(ctx) {
      A.sky(ctx, '#1f2a3a', '#2f4a5f', '#3a5a6a');
      A.moon(ctx, 380, 62, 26, '#e8c07a', '#e8c07a');
      const tw = 34, th = 17, ox = 240, oy = 78;
      const tile = (gx, gy, hgt, top, left, right) => {
        const x = ox + (gx - gy) * tw / 2;
        const y = oy + (gx + gy) * th / 2 - hgt;
        ctx.fillStyle = top;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tw / 2, y + th / 2); ctx.lineTo(x, y + th); ctx.lineTo(x - tw / 2, y + th / 2); ctx.closePath(); ctx.fill();
        if (hgt > 0) {
          ctx.fillStyle = left;
          ctx.beginPath(); ctx.moveTo(x - tw / 2, y + th / 2); ctx.lineTo(x, y + th); ctx.lineTo(x, y + th + hgt); ctx.lineTo(x - tw / 2, y + th / 2 + hgt); ctx.closePath(); ctx.fill();
          ctx.fillStyle = right;
          ctx.beginPath(); ctx.moveTo(x + tw / 2, y + th / 2); ctx.lineTo(x, y + th); ctx.lineTo(x, y + th + hgt); ctx.lineTo(x + tw / 2, y + th / 2 + hgt); ctx.closePath(); ctx.fill();
        }
      };
      for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 9; gx++) {
        const hgt = ((gx * 3 + gy * 5) % 4) * 4;
        const top = (gx + gy) % 2 ? '#8fce9a' : '#7fbe8a';
        tile(gx, gy, hgt, top, '#4f8a5f', '#3f7a52');
      }
      // tree blocks
      tile(2, 2, 30, '#6fae7a', '#3f7a52', '#2f6a4a');
      tile(2, 2, 46, '#5f9e6a', '#2f6a4a', '#1f5a3a');
      // house
      tile(5, 4, 34, '#c96a4a', '#8a4a3a', '#6a3a2a');
      tile(5, 4, 46, '#e8c07a', '#c9a24a', '#a87a2a');
      // cat blocks
      tile(4, 6, 18, '#e8e0d0', '#b0a89a', '#8f877a');
      tile(4, 6, 30, '#f2ece0', '#c9c0b0', '#a89f90');
      ctx.fillStyle = '#1f2a3a';
      ctx.fillRect(274, 233, 3, 3); ctx.fillRect(283, 233, 3, 3);
      // outlines
      ctx.strokeStyle = 'rgba(15,25,35,.35)'; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.moveTo(ox - i * tw / 2, oy + i * th / 2); ctx.lineTo(ox - i * tw / 2 + (9 - i) * tw / 2, oy + i * th / 2 + (9 - i) * th / 2); ctx.stroke();
      }
      text(ctx, 'ISO / 32×16', 24, 300, { size: 9, mono: true, color: 'rgba(232,224,208,.45)', spacing: 1.2 });
    }
  });

  add({
    id: 'ascii', name: 'ASCII 字符画', en: 'ASCII / TERMINAL',
    family: 'pixel',
    blurb: '用字符密度画明暗。极客、低成本、天然适合文字界面。',
    tags: ['极客', '终端', '超低成本'],
    palette: ['#0b0f0c', '#1f2a22', '#63e6b0', '#e8f6d8', '#f6c86a'],
    spec: [['媒介', '等宽字符网格'], ['色盘', '黑底 + 荧光绿'], ['成本', '超低 · 实时生成'], ['适配', '解谜 / 叙事 / 模拟']],
    refs: ['Stone Story RPG', 'Candy Box', 'Dwarf Fortress'],
    fit: ['解谜', '叙事', '模拟'],
    note: 'ASCII 的关键是<b>字符的密度梯度</b>，不是字体。先渲染灰度，再映射到 ` .:-=+*#%@`；每行字符数要能被屏幕整除。',
    poster(ctx) {
      A.paper(ctx, '#0b0f0c');
      const cols = 96, rows = 48, cw = W / cols, ch = H / rows;
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d');
      const g = o.createLinearGradient(0, 0, 0, rows);
      g.addColorStop(0, '#0a0a0a'); g.addColorStop(.55, '#888'); g.addColorStop(1, '#ddd');
      o.fillStyle = g; o.fillRect(0, 0, cols, rows);
      o.fillStyle = '#fff'; o.beginPath(); o.arc(74, 12, 7, 0, 6.3); o.fill();
      o.fillStyle = '#222';
      o.beginPath(); o.moveTo(0, 34); o.lineTo(12, 24); o.lineTo(24, 34); o.lineTo(38, 22); o.lineTo(52, 35); o.lineTo(66, 24); o.lineTo(80, 34); o.lineTo(96, 26); o.lineTo(96, 48); o.lineTo(0, 48); o.fill();
      o.fillStyle = '#ddd';
      o.beginPath(); o.ellipse(52, 40, 5, 5, 0, 0, 6.3); o.fill();
      o.beginPath(); o.arc(52, 34, 3.6, 0, 6.3); o.fill();
      o.fillStyle = '#111'; o.fillRect(51, 33, 1, 1); o.fillRect(53, 33, 1, 1);
      const img = o.getImageData(0, 0, cols, rows).data;
      const ramp = ' .:-=+*#%@';
      ctx.font = `${Math.ceil(ch)}px ui-monospace,Menlo,monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const l = (img[i] * .299 + img[i + 1] * .587 + img[i + 2] * .114) / 255;
          const ch2 = ramp[Math.min(ramp.length - 1, Math.floor(l * ramp.length))];
          if (ch2 === ' ') continue;
          ctx.fillStyle = l > .78 ? '#e8f6d8' : l > .45 ? '#63e6b0' : '#2f8a6a';
          ctx.fillText(ch2, x * cw + cw / 2, y * ch + ch / 2);
        }
      }
      ctx.fillStyle = 'rgba(99,230,176,.9)';
      ctx.fillRect(12, 9, 4, 4);
      text(ctx, 'SG://ASCII 80×48', 22, 11, { size: 8, mono: true, color: 'rgba(99,230,176,.8)', spacing: 1 });
      text(ctx, 'OK', W - 20, H - 10, { size: 8, mono: true, color: 'rgba(99,230,176,.55)', align: 'right' });
      A.scanlines(ctx, 3, .12);
    }
  });

  add({
    id: 'voxel', name: '体素', en: 'VOXEL',
    family: 'pixel',
    blurb: '小方块堆出体积。可破坏、可建造，3D 但保持像素的清晰。',
    tags: ['沙盒', '建造', '中成本'],
    palette: ['#7fb8d8', '#4f8a5f', '#6fae7a', '#3f6a4a', '#8a6a4a', '#d9b98a', '#e8e0d0'],
    spec: [['单位', '立方体网格'], ['视角', '等距 / 透视'], ['成本', '中 · 面数要控制'], ['适配', '沙盒 / 建造 / 跑酷']],
    refs: ['Minecraft', 'Teardown', 'Crossy Road'],
    fit: ['沙盒', '建造', '跑酷'],
    note: '体素不是“把模型变方块”，是<b>控制可见面</b>：只画暴露在外的面，内部全剔除。手机上再把远景区块合并成批次。',
    poster(ctx) {
      A.sky(ctx, '#7fb8d8', '#a8d0e0', '#cfe6d8');
      const iso = (x, y, z, s, top, left, right) => {
        const px = 240 + (x - y) * s, py = 190 + (x + y) * s * .5 - z * s;
        ctx.fillStyle = top;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + s, py + s / 2); ctx.lineTo(px, py + s); ctx.lineTo(px - s, py + s / 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = left;
        ctx.beginPath(); ctx.moveTo(px - s, py + s / 2); ctx.lineTo(px, py + s); ctx.lineTo(px, py + s * 2); ctx.lineTo(px - s, py + s * 1.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = right;
        ctx.beginPath(); ctx.moveTo(px + s, py + s / 2); ctx.lineTo(px, py + s); ctx.lineTo(px, py + s * 2); ctx.lineTo(px + s, py + s * 1.5); ctx.closePath(); ctx.fill();
      };
      const s = 15;
      for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
        const h = 1 + ((x * 3 + y * 5) % 3);
        for (let z = 0; z < h; z++) {
          const top = z === h - 1 ? ((x + y) % 2 ? '#6fae7a' : '#4f8a5f') : '#3f6a4a';
          iso(x, y, z, s, top, '#3f6a4a', '#2f5a3a');
        }
      }
      // tree trunk + leaves
      for (let z = 0; z < 3; z++) iso(2, 2, z + 1, s, '#6a4a32', '#5a3f2a', '#4a3322');
      iso(2, 2, 4, s, '#4f8a5f', '#3f6a4a', '#2f5a3a');
      iso(2, 2, 5, s, '#6fae7a', '#4f8a5f', '#3f7a52');
      iso(1, 2, 4, s, '#5f9e6a', '#3f7a52', '#2f6a4a');
      // cat blocks
      iso(5, 5, 1, s, '#e8e0d0', '#c9c0b0', '#a89f90');
      iso(5, 5, 2, s, '#f2ece0', '#d9d0c0', '#b8af9f');
      iso(5, 5, 3, s, '#f2ece0', '#d9d0c0', '#b8af9f');
      ctx.fillStyle = '#2f2a24'; ctx.fillRect(316, 199, 3, 3); ctx.fillRect(326, 199, 3, 3);
      text(ctx, 'VOXEL 8×8', 24, 300, { size: 9, mono: true, color: 'rgba(31,42,58,.5)', spacing: 1.2 });
    }
  });

  add({
    id: 'ps1', name: 'PS1 复古 3D', en: 'PS1 / LOW-POLY 3D',
    family: 'pixel',
    blurb: '低分辨率、抖动、雾、顶点抖动。粗糙反而成了情绪。',
    tags: ['恐怖', '怀旧', '低成本'],
    palette: ['#1b1f2a', '#3f4a5a', '#6f7a8a', '#a8b0b8', '#8a5a4a', '#c9a24a'],
    spec: [['分辨率', '320×240 → 2×'], ['特征', '抖动 + 雾 + 低模'], ['成本', '低 · 后处理'], ['适配', '恐怖 / 冒险 / 怀旧']],
    refs: ['Crow Country', 'Bloodborne PSX', 'Signalis'],
    fit: ['恐怖', '冒险', '解谜'],
    note: 'PS1 味的配方是<b>低分辨率 + 有序抖动 + 距离雾</b>，不是单纯马赛克。顶点抖动只在动起来时加，静止画面保持稳定。',
    poster(ctx) {
      A.lowres(ctx, 240, 160, 2, (o, w, h) => {
        const g = o.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#1b1f2a'); g.addColorStop(.5, '#3f4a5a'); g.addColorStop(1, '#6f7a8a');
        o.fillStyle = g; o.fillRect(0, 0, w, h);
        o.fillStyle = '#c9a24a';
        o.beginPath(); o.arc(180, 40, 16, 0, 6.3); o.fill();
        // low-poly mountains
        o.fillStyle = '#2f3a4a';
        o.beginPath(); o.moveTo(0, 118); o.lineTo(28, 96); o.lineTo(52, 112); o.lineTo(84, 88); o.lineTo(118, 116); o.lineTo(154, 94); o.lineTo(190, 116); o.lineTo(220, 102); o.lineTo(240, 112); o.lineTo(240, 160); o.lineTo(0, 160); o.fill();
        o.fillStyle = '#3f4a5a';
        o.beginPath(); o.moveTo(0, 132); o.lineTo(40, 118); o.lineTo(80, 134); o.lineTo(130, 116); o.lineTo(180, 136); o.lineTo(240, 120); o.lineTo(240, 160); o.lineTo(0, 160); o.fill();
        // ground grid
        o.strokeStyle = 'rgba(168,176,184,.25)'; o.lineWidth = 1;
        for (let i = 0; i < 10; i++) { o.beginPath(); o.moveTo(120 + (i - 5) * 20, 130); o.lineTo(120 + (i - 5) * 44, 160); o.stroke(); }
        for (let i = 0; i < 5; i++) { o.beginPath(); o.moveTo(0, 134 + i * 6); o.lineTo(240, 134 + i * 6); o.stroke(); }
        // tree
        o.fillStyle = '#3a2a22'; o.fillRect(50, 96, 7, 40);
        o.fillStyle = '#2f4a3a';
        o.beginPath(); o.moveTo(28, 100); o.lineTo(54, 66); o.lineTo(82, 100); o.fill();
        // cat
        o.fillStyle = '#d9d0c0'; o.beginPath(); o.ellipse(130, 142, 11, 11, 0, 0, 6.3); o.fill();
        o.beginPath(); o.arc(130, 126, 8, 0, 6.3); o.fill();
        o.fillStyle = '#1b1f2a'; o.fillRect(126, 124, 2, 2); o.fillRect(133, 124, 2, 2);
        // fog
        const fog = o.createLinearGradient(0, 90, 0, 160);
        fog.addColorStop(0, 'rgba(111,122,138,0)'); fog.addColorStop(1, 'rgba(111,122,138,.65)');
        o.fillStyle = fog; o.fillRect(0, 90, w, 70);
      });
      A.posterize(ctx, 7);
      A.dither(ctx, 'rgba(20,24,32,.28)', 'rgba(255,255,255,0)', 2);
      A.scanlines(ctx, 3, .12);
      text(ctx, 'PSX / 1997', 24, 300, { size: 9, mono: true, color: 'rgba(232,224,208,.55)', spacing: 1.2 });
      ctx.strokeStyle = 'rgba(201,162,74,.35)'; ctx.lineWidth = 1; ctx.strokeRect(8, 8, W - 16, H - 16);
    }
  });

  add({
    id: 'crt', name: 'CRT 显像管', en: 'CRT / SCANLINE',
    family: 'pixel',
    blurb: '扫描线、荧光、球面畸变、色差。复古屏幕本身就是风格。',
    tags: ['复古', '科幻', '低成本'],
    palette: ['#07110d', '#0f2a20', '#1f5a44', '#63e6b0', '#f6c86a', '#ff4f8b'],
    spec: [['特征', '扫描线 + RGB 荫罩'], ['处理', '辉光 + 暗角 + 轻微畸变'], ['成本', '低 · 后处理'], ['适配', '科幻 / 恐怖 / 音乐']],
    refs: ['Hypnospace Outlaw', 'Signalis'],
    fit: ['科幻', '恐怖', '音游'],
    note: 'CRT 效果别全屏糊：<b>只在 UI 和画面边缘加畸变</b>，中心保持清晰。辉光用离屏模糊一次，扫描线间距跟分辨率绑定。',
    poster(ctx) {
      A.paper(ctx, '#07110d');
      // screen content
      A.sky(ctx, '#0a1f18', '#123a2a', '#07110d');
      A.moon(ctx, 360, 84, 34, '#63e6b0', '#63e6b0');
      A.ridge(ctx, 220, 48, '#1f5a44', 7, 320);
      A.ridge(ctx, 246, 36, '#0f3a2a', 13, 320);
      A.ground(ctx, 264, '#1f5a44', '#07110d');
      A.tree(ctx, 104, 292, 1, '#0a2a1a', '#1f5a44', '#0f3a2a', { outline: 'rgba(99,230,176,.35)', line: 1.4 });
      A.cat(ctx, 266, 300, 1.05, '#0a1f18', '#63e6b0', { outline: '#63e6b0', line: 2, eye: '#f6c86a', whisk: 'rgba(99,230,176,.4)' });
      // glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .35;
      ctx.filter = 'blur(6px)';
      ctx.drawImage(ctx.canvas, 0, 0);
      ctx.restore();
      // RGB mask
      ctx.save();
      ctx.globalAlpha = .10;
      for (let x = 0; x < W; x += 3) {
        ctx.fillStyle = x % 9 === 0 ? '#ff0000' : x % 9 === 3 ? '#00ff00' : '#0000ff';
        ctx.fillRect(x, 0, 1, H);
      }
      ctx.restore();
      A.scanlines(ctx, 3, .28);
      // bezel
      ctx.strokeStyle = '#1a2a22'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, W - 18, H - 18);
      ctx.strokeStyle = 'rgba(99,230,176,.15)'; ctx.lineWidth = 2; ctx.strokeRect(19, 19, W - 38, H - 38);
      text(ctx, 'CH 03', 30, 34, { size: 9, mono: true, color: 'rgba(99,230,176,.8)', spacing: 1.4 });
      text(ctx, 'SIGNAL OK', W - 30, 34, { size: 9, mono: true, color: 'rgba(99,230,176,.55)', align: 'right' });
      // curvature vignette
      const g = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .78);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  });
})();
