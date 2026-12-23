/* Eight art directions, same scene: moon, hills, tree, cat. */
(function () {
  const SG = window.SG;
  const { clamp, roundRect, circle, text, rng, P } = SG;
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const STYLES = [];
  const W = 480, H = 320;

  function paper(ctx, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  }
  function grain(ctx, seed, alpha, count) {
    const r = rng(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = `rgba(0,0,0,${alpha * (0.3 + r() * 0.7)})`;
      ctx.fillRect(r() * W, r() * H, 1, 1);
    }
    ctx.restore();
  }

  /* 1 — pixel */
  STYLES.push({
    id: 'pixel', name: '像素 8-bit', en: 'PIXEL / 8-BIT',
    blurb: '低分辨率、硬边缘、五色以内。靠剪影和动效取胜，不靠细节。',
    tags: ['街机', '复古', '低成本'],
    palette: ['#1a1c2c', '#29366f', '#257179', '#38b764', '#ffcd75', '#f4f4f4'],
    spec: [['主色', '5–8 色固定盘'], ['成本', '低 · 纯代码可画'], ['适配', '街机 / 跑酷 / 音游'], ['技术点', '整数倍缩放 + 关抗锯齿']],
    note: '所有坐标对齐到 4px 网格，放大时 <b>imageSmoothingEnabled = false</b>。抖动（dither）只在渐变色带用，别全屏铺。',
    poster(ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.scale(4, 4);
      const S = '#29366f', D = '#1a1c2c', H1 = '#257179', H2 = '#38b764', M = '#ffcd75', C = '#f4f4f4';
      ctx.fillStyle = S; ctx.fillRect(0, 0, 120, 80);
      for (let y = 0; y < 54; y += 2) for (let x = 0; x < 120; x += 2)
        if (((x + y) / 2) % 3 === 0) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x, y, 1, 1); }
      const r = rng(2);
      for (let i = 0; i < 16; i++) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(Math.floor(r() * 120), Math.floor(r() * 40), 1, 1); }
      ctx.fillStyle = M; ctx.fillRect(84, 16, 14, 14);
      ctx.fillStyle = S; ctx.fillRect(80, 13, 8, 8); ctx.fillRect(86, 11, 9, 9);
      ctx.fillStyle = '#1f4f5c';
      for (let x = 0; x < 120; x += 8) ctx.fillRect(x, 50 - ((x / 8) % 3) * 3, 9, 30);
      ctx.fillStyle = H1;
      ctx.fillRect(0, 53, 120, 27);
      ctx.fillStyle = '#1b4a44';
      for (let x = 4; x < 120; x += 14) ctx.fillRect(x, 58 + (x % 5), 6, 2);
      ctx.fillStyle = '#3a2a20'; ctx.fillRect(28, 42, 4, 12);
      ctx.fillStyle = H2;
      ctx.fillRect(20, 30, 20, 5); ctx.fillRect(22, 25, 16, 6); ctx.fillRect(25, 21, 10, 5);
      ctx.fillStyle = '#2b7a46';
      ctx.fillRect(20, 34, 20, 2); ctx.fillRect(22, 29, 16, 2);
      ctx.fillStyle = C;
      ctx.fillRect(56, 50, 10, 6);
      ctx.fillRect(62, 46, 5, 5);
      ctx.fillRect(62, 43, 1, 3); ctx.fillRect(66, 43, 1, 3);
      ctx.fillRect(65, 48, 1, 1);
      ctx.fillStyle = C; ctx.fillRect(52, 49, 3, 1); ctx.fillRect(52, 51, 3, 1);
      ctx.fillStyle = D; ctx.fillRect(0, 78, 120, 2);
      ctx.restore();
      grain(ctx, 4, .035, 260);
    }
  });

  /* 2 — low poly */
  STYLES.push({
    id: 'lowpoly', name: '低多边形', en: 'LOW POLY',
    blurb: '三角面片 + 单色块明暗。远看是渐变，近看是棱角。',
    tags: ['冒险', '解谜', '中成本'],
    palette: ['#202b4a', '#3d4a72', '#7a6b8f', '#ffd9a0', '#5c7c6a', '#e8e2d0'],
    spec: [['主色', '深靛 + 暖月 + 苔绿'], ['成本', '中 · 需要手工分面'], ['适配', '冒险 / 空间解谜'], ['技术点', '预生成三角网格，别逐帧重建']],
    note: '面片明暗用手算的三档色，不用实时光照。静态网格可以缓存成 <b>Path2D</b>，每帧只做平移。',
    poster(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#202b4a'); g.addColorStop(.62, '#4b4a72'); g.addColorStop(1, '#2a2b45');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const r = rng(17);
      for (let i = 0; i < 26; i++) {
        const x = r() * W, y = r() * 220, s = 60 + r() * 110;
        ctx.fillStyle = ['rgba(255,255,255,.035)', 'rgba(255,217,160,.04)', 'rgba(122,107,143,.10)'][i % 3];
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + r() * 40); ctx.lineTo(x + s * .4, y + s * .8); ctx.fill();
      }
      // moon
      ctx.fillStyle = '#ffd9a0';
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2, rr = 34 + (i % 2 ? -3 : 2);
        ctx.lineTo(352 + Math.cos(a) * rr, 88 + Math.sin(a) * rr);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.10)';
      ctx.beginPath(); ctx.moveTo(352, 56); ctx.lineTo(384, 88); ctx.lineTo(352, 120); ctx.fill();
      // distant ridge
      ctx.fillStyle = '#2b3457';
      ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(90, 176); ctx.lineTo(170, 232);
      ctx.lineTo(260, 190); ctx.lineTo(340, 238); ctx.lineTo(430, 196); ctx.lineTo(480, 236);
      ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.045)';
      ctx.beginPath(); ctx.moveTo(90, 176); ctx.lineTo(170, 232); ctx.lineTo(90, 232); ctx.fill();
      ctx.beginPath(); ctx.moveTo(430, 196); ctx.lineTo(480, 236); ctx.lineTo(430, 236); ctx.fill();
      // ground
      const gg = ctx.createLinearGradient(0, 244, 0, H);
      gg.addColorStop(0, '#3c5a4d'); gg.addColorStop(1, '#1c2a2c');
      ctx.fillStyle = gg; ctx.fillRect(0, 244, W, H - 244);
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(i * 110, 260 + i * 3); ctx.lineTo(i * 110 + 90, 292); ctx.lineTo(i * 110 + 10, 300); ctx.fill();
      }
      // tree
      ctx.fillStyle = '#4a3a33';
      ctx.beginPath(); ctx.moveTo(112, 250); ctx.lineTo(124, 250); ctx.lineTo(126, 160); ctx.lineTo(110, 160); ctx.fill();
      ctx.fillStyle = '#567c5f';
      ctx.beginPath(); ctx.moveTo(118, 78); ctx.lineTo(176, 158); ctx.lineTo(146, 184); ctx.lineTo(118, 150); ctx.fill();
      ctx.fillStyle = '#6f9873';
      ctx.beginPath(); ctx.moveTo(118, 78); ctx.lineTo(118, 150); ctx.lineTo(74, 168); ctx.fill();
      ctx.fillStyle = '#3e5f49';
      ctx.beginPath(); ctx.moveTo(74, 168); ctx.lineTo(146, 184); ctx.lineTo(118, 150); ctx.fill();
      // cat
      ctx.fillStyle = '#e8e2d0';
      ctx.beginPath(); ctx.moveTo(238, 252); ctx.lineTo(246, 218); ctx.lineTo(262, 214); ctx.lineTo(278, 230); ctx.lineTo(284, 252); ctx.fill();
      ctx.fillStyle = '#cfc6b0';
      ctx.beginPath(); ctx.moveTo(246, 218); ctx.lineTo(262, 214); ctx.lineTo(272, 252); ctx.lineTo(238, 252); ctx.fill();
      ctx.fillStyle = '#e8e2d0';
      ctx.beginPath(); ctx.moveTo(246, 220); ctx.lineTo(248, 200); ctx.lineTo(258, 210); ctx.fill();
      ctx.beginPath(); ctx.moveTo(268, 210); ctx.lineTo(278, 200); ctx.lineTo(278, 220); ctx.fill();
      ctx.fillStyle = '#e8e2d0';
      ctx.beginPath(); ctx.moveTo(282, 252); ctx.lineTo(304, 244); ctx.lineTo(306, 234); ctx.lineTo(296, 240); ctx.lineTo(284, 246); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(262, 256, 30, 6, 0, 0, 6.3); ctx.fill();
      grain(ctx, 9, .05, 300);
    }
  });

  /* 3 — flat vector */
  STYLES.push({
    id: 'flat', name: '扁平矢量', en: 'FLAT VECTOR',
    blurb: '纯色、圆角、无描边。缩放不掉帧，包体最小，最不容易翻车。',
    tags: ['休闲', '教育', '超低成本'],
    palette: ['#cfe8f7', '#ffd166', '#8fc98a', '#4f9e6b', '#a9744f', '#333a4d'],
    spec: [['主色', '天空蓝 + 暖黄 + 草绿'], ['成本', '最低 · 几何即可'], ['适配', '休闲 / 合家欢 / 教学'], ['技术点', '圆角矩形 + 双色阴影']],
    note: '扁平不等于单调：靠<b>大小对比 + 留白</b>撑画面。一个主色占 60%，其余两色做点缀，手机上永远清楚。',
    poster(ctx) {
      paper(ctx, '#cfe8f7');
      ctx.fillStyle = '#ffd166'; circle(ctx, 352, 92, 40); ctx.fill();
      ctx.strokeStyle = 'rgba(255,209,102,.45)'; ctx.lineWidth = 10;
      circle(ctx, 352, 92, 56); ctx.stroke();
      ctx.fillStyle = '#fff';
      [[80, 80, 44, 16], [120, 66, 26, 12], [300, 140, 38, 13], [332, 128, 22, 11]].forEach(([x, y, w, h]) => {
        roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
        roundRect(ctx, x + 8, y - 8, w * .55, h, h / 2); ctx.fill();
      });
      ctx.fillStyle = '#8fc98a';
      ctx.beginPath(); ctx.moveTo(0, 250);
      ctx.bezierCurveTo(90, 210, 170, 262, 250, 236);
      ctx.bezierCurveTo(330, 210, 410, 256, 480, 226);
      ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = '#4f9e6b';
      ctx.beginPath(); ctx.moveTo(0, 272);
      ctx.bezierCurveTo(110, 244, 220, 286, 330, 258);
      ctx.bezierCurveTo(400, 242, 450, 268, 480, 254);
      ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = '#a9744f';
      roundRect(ctx, 112, 160, 16, 96, 7); ctx.fill();
      ctx.fillStyle = '#4f9e6b';
      [[120, 132, 44], [94, 168, 34], [148, 170, 36]].forEach(([x, y, r]) => { circle(ctx, x, y, r); ctx.fill(); });
      ctx.fillStyle = '#67b581';
      circle(ctx, 108, 142, 22); ctx.fill(); circle(ctx, 140, 152, 18); ctx.fill();
      // cat
      ctx.fillStyle = '#333a4d';
      ctx.beginPath(); ctx.ellipse(262, 246, 32, 30, 0, 0, 6.3); ctx.fill();
      circle(ctx, 262, 212, 22); ctx.fill();
      ctx.beginPath(); ctx.moveTo(244, 200); ctx.lineTo(242, 180); ctx.lineTo(258, 194); ctx.fill();
      ctx.beginPath(); ctx.moveTo(276, 196); ctx.lineTo(284, 178); ctx.lineTo(284, 200); ctx.fill();
      ctx.strokeStyle = '#333a4d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(288, 252); ctx.quadraticCurveTo(314, 248, 310, 224); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(262, 254, 15, 18, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#333a4d';
      circle(ctx, 254, 212, 2.2); ctx.fill(); circle(ctx, 270, 212, 2.2); ctx.fill();
      ctx.fillStyle = '#ff9f8a'; circle(ctx, 262, 219, 2.6); ctx.fill();
      ctx.fillStyle = '#333a4d';
      ctx.fillRect(214, 276, 30, 3); ctx.fillRect(246, 282, 20, 3);
      ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.beginPath(); ctx.ellipse(262, 278, 38, 7, 0, 0, 6.3); ctx.fill();
    }
  });

  /* 4 — ink */
  STYLES.push({
    id: 'ink', name: '水墨', en: 'INK WASH',
    blurb: '宣纸、淡墨、飞白。留白是主角，红印只点一下。',
    tags: ['国风', '叙事', '中高成本'],
    palette: ['#f2ecdf', '#d8cfbb', '#7a7466', '#33322e', '#c2493d', '#9aa88f'],
    spec: [['主色', '纸白 + 五档墨'], ['成本', '中高 · 笔触要预制'], ['适配', '国风 / 叙事 / 解谜'], ['技术点', '笔触预渲染成贴图，别逐帧画贝塞尔']],
    note: '墨色靠<b>透明度叠层</b>，一层不够黑就叠第二层。飞白用干笔刷贴图，别用虚线描边——会立刻露出塑料感。',
    poster(ctx) {
      paper(ctx, '#f2ecdf');
      const r = rng(31);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = `rgba(120,110,90,${r() * .05})`;
        ctx.fillRect(r() * W, r() * H, 1 + r() * 8, 1);
      }
      // moon
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      circle(ctx, 358, 84, 38); ctx.fill();
      ctx.strokeStyle = 'rgba(120,112,96,.30)'; ctx.lineWidth = 1;
      circle(ctx, 358, 84, 38); ctx.stroke();
      // far mountains
      const wash = (y, height, color, alpha) => {
        const g = ctx.createLinearGradient(0, y - height, 0, y + 30);
        g.addColorStop(0, rgba(color, alpha)); g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-20, y + 40);
        ctx.bezierCurveTo(80, y - height * .8, 130, y - height, 200, y - height * .35);
        ctx.bezierCurveTo(270, y - height * 1.2, 330, y - height * .7, 380, y - height * .2);
        ctx.bezierCurveTo(430, y - height * .9, 470, y - height * .4, 510, y + 40);
        ctx.lineTo(510, 340); ctx.lineTo(-20, 340); ctx.fill();
      };
      wash(248, 100, '#9aa88f', .30);
      wash(266, 78, '#6e7d70', .34);
      wash(286, 52, '#33322e', .30);
      ctx.strokeStyle = 'rgba(51,50,46,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 288);
      ctx.bezierCurveTo(120, 280, 260, 296, 480, 282); ctx.stroke();
      // tree
      ctx.strokeStyle = 'rgba(40,38,34,.86)'; ctx.lineCap = 'round';
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(120, 282); ctx.bezierCurveTo(116, 236, 128, 210, 118, 176); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(120, 224); ctx.bezierCurveTo(98, 204, 92, 186, 78, 166); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(124, 210); ctx.bezierCurveTo(150, 192, 154, 178, 170, 158); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(92, 200); ctx.bezierCurveTo(84, 182, 74, 178, 66, 170); ctx.stroke();
      for (let i = 0; i < 46; i++) {
        const a = r() * 6.3, rad = r() * 58;
        const x = 124 + Math.cos(a) * rad, y = 160 + Math.sin(a) * rad * .8;
        ctx.fillStyle = `rgba(48,52,44,${.15 + r() * .4})`;
        circle(ctx, x, y, .8 + r() * 2.4); ctx.fill();
      }
      // cat
      ctx.fillStyle = 'rgba(44,43,40,.88)';
      ctx.beginPath();
      ctx.moveTo(232, 288);
      ctx.bezierCurveTo(230, 254, 244, 232, 262, 232);
      ctx.bezierCurveTo(282, 232, 292, 254, 290, 288);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(238, 240); ctx.lineTo(244, 216); ctx.lineTo(258, 232); ctx.fill();
      ctx.beginPath(); ctx.moveTo(280, 232); ctx.lineTo(292, 214); ctx.lineTo(294, 240); ctx.fill();
      ctx.strokeStyle = 'rgba(44,43,40,.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(290, 280); ctx.bezierCurveTo(320, 272, 322, 246, 308, 238); ctx.stroke();
      ctx.fillStyle = '#f2ecdf';
      circle(ctx, 254, 254, 1.9); ctx.fill(); circle(ctx, 274, 254, 1.9); ctx.fill();
      // seal + vertical caption
      ctx.fillStyle = '#c2493d';
      roundRect(ctx, 414, 246, 30, 30, 2); ctx.fill();
      text(ctx, '山', 429, 262, { size: 17, weight: 600, color: '#f2ecdf', align: 'center' });
      ctx.save();
      ctx.fillStyle = 'rgba(51,50,46,.72)';
      ctx.font = '24px "Songti SC","Noto Serif SC",serif';
      ctx.textAlign = 'center';
      ctx.fillText('山', 408, 62);
      ctx.fillText('月', 408, 96);
      ctx.restore();
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = `rgba(40,38,34,${.05 + r() * .12})`;
        circle(ctx, 80 + r() * 330, 60 + r() * 180, .6 + r() * 2); ctx.fill();
      }
    }
  });

  /* 5 — neon */
  STYLES.push({
    id: 'neon', name: '霓虹赛博', en: 'NEON / SYNTH',
    blurb: '暗底、荧光描边、透视网格。发光就是一切，剪影必须干净。',
    tags: ['音游', '跑酷', '中成本'],
    palette: ['#0b0820', '#241040', '#ff4fa3', '#ffb86b', '#5ff2ff', '#a98bff'],
    spec: [['主色', '深紫 + 品红 + 青'], ['成本', '中 · 发光要离屏缓存'], ['适配', '音游 / 跑酷 / BOSS 战'], ['技术点', '一次 blur 缓存，别每帧叠十层']],
    note: '发光别直接给每个元素加 <b>shadowBlur</b>：先把霓虹层画到离屏画布，blur 一次再叠回来，手机上能省一半帧。',
    poster(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#08061a'); g.addColorStop(.6, '#1b0a33'); g.addColorStop(1, '#0a0618');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const r = rng(47);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(255,255,255,${r() * .7})`;
        ctx.fillRect(r() * W, r() * 190, r() < .1 ? 2 : 1, 1);
      }
      // sun
      const sg = ctx.createLinearGradient(0, 50, 0, 150);
      sg.addColorStop(0, '#ffb86b'); sg.addColorStop(.55, '#ff4fa3'); sg.addColorStop(1, '#7a2bff');
      ctx.save();
      ctx.beginPath(); ctx.arc(352, 104, 48, 0, 6.3); ctx.clip();
      ctx.fillStyle = sg; ctx.fillRect(300, 50, 110, 110);
      ctx.fillStyle = '#120824';
      for (let i = 0; i < 7; i++) ctx.fillRect(300, 92 + i * 9, 110, 2 + i * .5);
      ctx.restore();
      // horizon glow
      const hg = ctx.createRadialGradient(352, 160, 10, 352, 160, 210);
      hg.addColorStop(0, 'rgba(255,79,163,.35)'); hg.addColorStop(1, 'transparent');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      // grid floor
      ctx.save();
      ctx.strokeStyle = 'rgba(95,242,255,.34)'; ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(240 + i * 8, 220); ctx.lineTo(240 + i * 78, 320); ctx.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const y = 220 + Math.pow(i / 7, 1.8) * 100;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke();
      }
      ctx.restore();
      // mountains neon
      ctx.save();
      ctx.shadowColor = '#5ff2ff'; ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(95,242,255,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 222);
      ctx.lineTo(60, 186); ctx.lineTo(104, 208); ctx.lineTo(150, 176); ctx.lineTo(200, 214);
      ctx.lineTo(250, 194); ctx.lineTo(300, 220);
      ctx.stroke();
      ctx.restore();
      // tree
      ctx.save();
      ctx.shadowColor = '#5ff2ff'; ctx.shadowBlur = 16;
      ctx.strokeStyle = 'rgba(95,242,255,.9)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(112, 262); ctx.lineTo(116, 178); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(116, 200); ctx.lineTo(92, 176); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(116, 208); ctx.lineTo(144, 182); ctx.stroke();
      ctx.strokeStyle = 'rgba(169,139,255,.9)';
      circle(ctx, 114, 152, 34); ctx.stroke();
      circle(ctx, 96, 168, 18); ctx.stroke();
      circle(ctx, 138, 170, 20); ctx.stroke();
      ctx.restore();
      // cat
      ctx.save();
      ctx.shadowColor = '#ff4fa3'; ctx.shadowBlur = 18;
      ctx.strokeStyle = '#ff8fc4'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(250, 276); ctx.lineTo(246, 240); ctx.lineTo(254, 226); ctx.lineTo(252, 210);
      ctx.lineTo(262, 218); ctx.lineTo(272, 210); ctx.lineTo(270, 226); ctx.lineTo(280, 240); ctx.lineTo(276, 276);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(276, 270); ctx.quadraticCurveTo(302, 266, 300, 242); ctx.stroke();
      ctx.fillStyle = 'rgba(255,79,163,.12)';
      ctx.beginPath();
      ctx.moveTo(250, 276); ctx.lineTo(246, 240); ctx.lineTo(254, 226); ctx.lineTo(252, 210);
      ctx.lineTo(262, 218); ctx.lineTo(272, 210); ctx.lineTo(270, 226); ctx.lineTo(280, 240); ctx.lineTo(276, 276);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.fillRect(0, 300, W, 20);
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    }
  });

  /* 6 — paper cut */
  STYLES.push({
    id: 'papercut', name: '剪纸层影', en: 'PAPER CUT',
    blurb: '纯色纸片 + 2–3px 偏移层影。造型圆润，边界清楚，成本极低。',
    tags: ['绘本', '儿童', '低成本'],
    palette: ['#f7efe0', '#d9b98a', '#6f9c74', '#3f6a56', '#c96a4a', '#fdf8ec'],
    spec: [['主色', '暖纸 + 苔绿 + 砖红'], ['成本', '低 · 与几何画法同构'], ['适配', '儿童 / 绘本 / 叙事'], ['技术点', 'shadowOffset 代替真实投影']],
    note: '和现有几何画法几乎同构：只加 <b>2–3px 偏移层影 + 同色深描边</b>，半天就能换风格。别加高光和渐变。',
    poster(ctx) {
      paper(ctx, '#f7efe0');
      const r = rng(53);
      for (let i = 0; i < 300; i++) {
        ctx.strokeStyle = `rgba(180,150,110,${r() * .10})`;
        ctx.lineWidth = .6;
        ctx.beginPath();
        const x = r() * W, y = r() * H;
        ctx.moveTo(x, y); ctx.lineTo(x + 4 + r() * 10, y + r() * 2); ctx.stroke();
      }
      ctx.save();
      ctx.shadowColor = 'rgba(90,60,35,.22)'; ctx.shadowBlur = 4; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#fdf8ec'; circle(ctx, 352, 86, 36); ctx.fill();
      ctx.fillStyle = '#e6a05e'; circle(ctx, 352, 86, 26); ctx.fill();
      ctx.fillStyle = '#fdf8ec'; circle(ctx, 352, 86, 15); ctx.fill();
      ctx.restore();
      // hills
      const hill = (y, amp, color, shadow) => {
        ctx.save();
        if (shadow) { ctx.shadowColor = 'rgba(60,70,50,.20)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 3; }
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(-10, 320);
        ctx.lineTo(-10, y);
        for (let x = 0; x <= 490; x += 20) ctx.lineTo(x, y - Math.sin(x / 90) * amp - Math.sin(x / 37) * amp * .3);
        ctx.lineTo(490, 320); ctx.fill();
        ctx.restore();
      };
      hill(232, 18, '#a8c49a', true);
      hill(258, 12, '#6f9c74', true);
      ctx.save();
      ctx.shadowColor = 'rgba(40,60,45,.22)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 3;
      ctx.fillStyle = '#3f6a56';
      roundRect(ctx, 108, 158, 16, 108, 3); ctx.fill();
      ctx.fillStyle = '#6f9c74';
      [[120, 130, 42], [92, 162, 30], [148, 166, 33]].forEach(([x, y, rr]) => { circle(ctx, x, y, rr); ctx.fill(); });
      ctx.fillStyle = '#f7efe0';
      circle(ctx, 108, 142, 7); ctx.fill();
      circle(ctx, 140, 158, 5); ctx.fill();
      circle(ctx, 126, 118, 4); ctx.fill();
      ctx.restore();
      // cat
      ctx.save();
      ctx.shadowColor = 'rgba(60,40,25,.22)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 3;
      ctx.fillStyle = '#c96a4a';
      ctx.beginPath(); ctx.ellipse(262, 260, 34, 30, 0, 0, 6.3); ctx.fill();
      circle(ctx, 262, 226, 22); ctx.fill();
      ctx.beginPath(); ctx.moveTo(244, 214); ctx.lineTo(242, 192); ctx.lineTo(258, 208); ctx.fill();
      ctx.beginPath(); ctx.moveTo(276, 208); ctx.lineTo(286, 190); ctx.lineTo(284, 216); ctx.fill();
      ctx.strokeStyle = '#c96a4a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(288, 266); ctx.quadraticCurveTo(316, 258, 308, 230); ctx.stroke();
      ctx.fillStyle = '#f7efe0';
      circle(ctx, 254, 226, 2.4); ctx.fill();
      circle(ctx, 270, 226, 2.4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(262, 240); ctx.lineTo(262, 246); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = '#f7efe0';
      ctx.beginPath(); ctx.moveTo(262, 244); ctx.lineTo(252, 250); ctx.moveTo(262, 244); ctx.lineTo(272, 250); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(80,60,40,.10)';
      ctx.beginPath(); ctx.ellipse(262, 292, 40, 6, 0, 0, 6.3); ctx.fill();
      grain(ctx, 61, .04, 240);
    }
  });

  /* 7 — clay */
  STYLES.push({
    id: 'clay', name: '黏土 3D', en: 'CLAY 3D',
    blurb: '圆润体积、柔光、空气阴影。像定格动画的手办，代价是绘制成本。',
    tags: ['养成', '合成', '高成本'],
    palette: ['#f6d6c4', '#efb9a8', '#d99d86', '#fff1f0', '#7fa583', '#b96a4e'],
    spec: [['主色', '奶桃 + 陶土 + 鼠尾草'], ['成本', '高 · 大量柔和渐变'], ['适配', '养成 / 合成 / 休闲'], ['技术点', '径向渐变假体积，别上真 3D']],
    note: '体积感全靠<b>径向渐变 + 底部环境阴影 + 一个高光点</b>。真做 3D 会同时涨包体和 GPU 压力，手机竖屏不划算。',
    poster(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#f9e3d3'); g.addColorStop(.6, '#f2c9b6'); g.addColorStop(1, '#e2a58f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sun = ctx.createRadialGradient(342, 74, 4, 358, 90, 52);
      sun.addColorStop(0, '#fff7ea'); sun.addColorStop(.5, '#ffd9a8'); sun.addColorStop(1, '#e8a071');
      ctx.fillStyle = sun; circle(ctx, 352, 92, 46); ctx.fill();
      const blob = (x, y, rx, ry, c1, c2) => {
        const b = ctx.createRadialGradient(x - rx * .3, y - ry * .4, 4, x, y, rx);
        b.addColorStop(0, c1); b.addColorStop(1, c2);
        ctx.fillStyle = b;
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill();
      };
      blob(110, 268, 150, 70, '#a9c39a', '#6f9169');
      blob(380, 274, 170, 74, '#96b58c', '#5f8260');
      ctx.fillStyle = 'rgba(120,80,60,.16)';
      ctx.beginPath(); ctx.ellipse(262, 284, 62, 14, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(120, 284, 46, 10, 0, 0, 6.3); ctx.fill();
      // tree
      const trunk = ctx.createLinearGradient(104, 160, 132, 270);
      trunk.addColorStop(0, '#a8714e'); trunk.addColorStop(1, '#7d4b34');
      ctx.fillStyle = trunk; roundRect(ctx, 108, 158, 20, 116, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; roundRect(ctx, 112, 166, 5, 92, 3); ctx.fill();
      [[120, 132, 46], [92, 166, 32], [150, 170, 34]].forEach(([x, y, rr]) => {
        const b = ctx.createRadialGradient(x - 14, y - 16, 4, x, y, rr);
        b.addColorStop(0, '#b6d6a6'); b.addColorStop(.6, '#7fa583'); b.addColorStop(1, '#5c7f63');
        ctx.fillStyle = b; circle(ctx, x, y, rr); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.ellipse(x - rr * .35, y - rr * .45, rr * .22, rr * .14, -.6, 0, 6.3); ctx.fill();
      });
      // cat
      const body = ctx.createRadialGradient(252, 224, 8, 264, 252, 40);
      body.addColorStop(0, '#fff4ee'); body.addColorStop(.55, '#f0cbb8'); body.addColorStop(1, '#c98e74');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(262, 250, 34, 32, 0, 0, 6.3); ctx.fill();
      const head = ctx.createRadialGradient(250, 208, 4, 262, 222, 26);
      head.addColorStop(0, '#fff7f2'); head.addColorStop(.65, '#f3d0bd'); head.addColorStop(1, '#ca9078');
      ctx.fillStyle = head; circle(ctx, 262, 220, 23); ctx.fill();
      ctx.fillStyle = '#e8b8a2';
      ctx.beginPath(); ctx.moveTo(244, 208); ctx.lineTo(242, 186); ctx.lineTo(258, 200); ctx.fill();
      ctx.beginPath(); ctx.moveTo(276, 200); ctx.lineTo(286, 184); ctx.lineTo(284, 208); ctx.fill();
      ctx.strokeStyle = '#cf967c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(290, 262); ctx.quadraticCurveTo(318, 254, 310, 226); ctx.stroke();
      ctx.fillStyle = '#7d5546';
      circle(ctx, 254, 220, 2.6); ctx.fill(); circle(ctx, 270, 220, 2.6); ctx.fill();
      ctx.fillStyle = '#d98b78'; circle(ctx, 262, 228, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(248, 206, 8, 5, -.5, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(254, 236, 16, 10, 0, 0, 6.3); ctx.fill();
      grain(ctx, 71, .03, 320);
    }
  });

  /* 8 — doodle */
  STYLES.push({
    id: 'doodle', name: '蜡笔涂鸦', en: 'CRAYON DOODLE',
    blurb: '作业本、蜡笔线、故意画歪。亲切、便宜，适合校园和搞怪题材。',
    tags: ['校园', '搞怪', '低成本'],
    palette: ['#fbf7ea', '#9cc6e8', '#e8b84a', '#7bbf7a', '#b0714a', '#5a5a6e'],
    spec: [['主色', '纸白 + 蜡笔四色'], ['成本', '低 · 抖动线条即可'], ['适配', '校园 / 日常 / 轻解谜'], ['技术点', '抖动种子固定，别每帧重算']],
    note: '线条的抖动必须<b>固定种子</b>，否则每帧都在抖，像信号不好。两层半透明描边就能出蜡笔的涩感。',
    poster(ctx) {
      paper(ctx, '#fbf7ea');
      ctx.strokeStyle = 'rgba(150,190,220,.45)'; ctx.lineWidth = 1;
      for (let y = 34; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(220,140,140,.35)';
      ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(62, H); ctx.stroke();
      const r = rng(83);
      function scrib(points, color, width, seed) {
        const rr = rng(seed);
        for (let pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          points.forEach(([x, y], i) => {
            const jx = x + (rr() - .5) * 4, jy = y + (rr() - .5) * 4;
            i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy);
          });
          ctx.strokeStyle = color;
          ctx.lineWidth = width + (pass ? -.6 : .4);
          ctx.globalAlpha = pass ? .38 : .8;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // sun
      ctx.save();
      ctx.strokeStyle = 'rgba(232,184,74,.9)'; ctx.lineWidth = 3;
      circle(ctx, 356, 84, 30); ctx.stroke();
      circle(ctx, 356, 84, 18); ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.3;
        ctx.beginPath();
        ctx.moveTo(356 + Math.cos(a) * 38, 84 + Math.sin(a) * 38);
        ctx.lineTo(356 + Math.cos(a) * (48 + r() * 6), 84 + Math.sin(a) * (48 + r() * 6));
        ctx.stroke();
      }
      ctx.restore();
      scrib([[0, 246], [50, 224], [110, 240], [170, 218], [240, 242], [320, 220], [400, 244], [480, 222]], '#7bbf7a', 4, 3);
      scrib([[0, 268], [60, 250], [130, 270], [200, 248], [280, 272], [360, 248], [440, 272], [480, 256]], '#5aa361', 3, 8);
      // tree
      scrib([[116, 276], [114, 230], [120, 190], [116, 168]], '#b0714a', 6, 5);
      scrib([[116, 214], [94, 190], [84, 170]], '#b0714a', 4, 6);
      scrib([[118, 200], [140, 182], [152, 164]], '#b0714a', 4, 7);
      for (let i = 0; i < 5; i++) {
        const cx = 84 + i * 18, cy = 140 + (i % 2) * 14;
        ctx.strokeStyle = 'rgba(94,166,97,.75)'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 20 + r() * 8, 14 + r() * 6, r() * 1.2, 0, 6.3);
        ctx.stroke();
      }
      for (let i = 0; i < 22; i++) {
        ctx.fillStyle = `rgba(94,166,97,${.3 + r() * .5})`;
        circle(ctx, 68 + r() * 120, 116 + r() * 60, 1.6 + r() * 2); ctx.fill();
      }
      // cat
      scrib([[244, 284], [238, 258], [244, 240], [248, 228], [244, 212], [254, 222], [262, 216], [270, 224], [280, 214], [276, 232], [282, 248], [278, 284]], '#5a5a6e', 3, 12);
      scrib([[278, 274], [300, 268], [308, 250], [300, 238]], '#5a5a6e', 2.5, 13);
      ctx.fillStyle = '#5a5a6e';
      circle(ctx, 254, 242, 2); ctx.fill(); circle(ctx, 270, 242, 2); ctx.fill();
      ctx.strokeStyle = '#5a5a6e'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(262, 250); ctx.lineTo(262, 254); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(262, 254); ctx.lineTo(256, 258); ctx.moveTo(262, 254); ctx.lineTo(268, 258); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(240 - i * 3, 246 + i * 4); ctx.lineTo(226 - i * 3, 242 + i * 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(282 + i * 2, 246 + i * 4); ctx.lineTo(296 + i * 2, 242 + i * 5); ctx.stroke();
      }
      text(ctx, '喵', 292, 210, { size: 15, weight: 600, color: 'rgba(90,90,110,.75)' });
      // tape
      ctx.save();
      ctx.translate(420, 20); ctx.rotate(.2);
      ctx.fillStyle = 'rgba(246,214,120,.45)';
      ctx.fillRect(-40, -12, 80, 24);
      ctx.restore();
      tex: {
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = `rgba(120,110,90,${r() * .04})`;
          ctx.fillRect(r() * W, r() * H, 1, 1);
        }
      }
    }
  });

  SG.styles = STYLES;
})();
