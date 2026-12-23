/* Art-style catalog, part 2: vector / print & material / 3D rendering. */
(function () {
  const SG = window.SG;
  const { clamp, roundRect, circle, text, rng } = SG;
  const A = SG.art;
  const W = A.W, H = A.H;
  const { rgba, paper, grain, sky, moon, ridge, ground, tree, cat, birds, frame, jitter, hatch, lowres, posterize, duotone, dither, halftone, scanlines, vignette } = A;
  const STYLES = SG.styles;
  const add = (s) => STYLES.push(s);

  /* ============================================================ vector / design */
  add({
    id: 'outline', name: '粗描边卡通', en: 'BOLD OUTLINE CARTOON',
    family: 'vector',
    blurb: '6px 黑边、纯色填充、没有渐变。像贴纸，缩到手机上也清楚。',
    tags: ['休闲', '儿童', '低成本'],
    palette: ['#fff6e6', '#ffd166', '#5fbf8a', '#3f8a6a', '#e86a4a', '#22232a'],
    spec: [['线条', '5–8px 等宽黑边'], ['色盘', '高饱和纯色'], ['成本', '低 · 形状 + 描边'], ['适配', '休闲 / 儿童 / 派对']],
    refs: ['Rayman Legends', 'Hollow Knight'],
    fit: ['休闲', '平台跳跃', '派对'],
    note: '粗描边最怕<b>线宽不统一</b>：所有外轮廓同一宽度，内部细节细一档。描边用纯黑或深棕，不要用灰色。',
    poster(ctx) {
      paper(ctx, '#fff6e6');
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const line = '#22232a', lw = 7;
      // sun
      ctx.fillStyle = '#ffd166'; circle(ctx, 366, 84, 38); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = lw; circle(ctx, 366, 84, 38); ctx.stroke();
      // rays
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.3;
        ctx.beginPath(); ctx.moveTo(366 + Math.cos(a) * 50, 84 + Math.sin(a) * 50); ctx.lineTo(366 + Math.cos(a) * 62, 84 + Math.sin(a) * 62); ctx.stroke();
      }
      // mountains
      ctx.fillStyle = '#8fd0b0';
      ctx.beginPath(); ctx.moveTo(-10, 260); ctx.lineTo(80, 178); ctx.lineTo(160, 246); ctx.lineTo(260, 170); ctx.lineTo(360, 250); ctx.lineTo(490, 190); ctx.lineTo(490, 320); ctx.lineTo(-10, 320); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke();
      // ground
      ctx.fillStyle = '#5fbf8a';
      ctx.beginPath(); ctx.moveTo(-10, 282); ctx.quadraticCurveTo(120, 256, 250, 284); ctx.quadraticCurveTo(370, 310, 490, 272); ctx.lineTo(490, 330); ctx.lineTo(-10, 330); ctx.closePath(); ctx.fill(); ctx.stroke();
      // tree
      tree(ctx, 104, 292, 1, '#8a5a3a', '#5fbf8a', '#3f8a6a', { outline: line, line: lw });
      // cat
      cat(ctx, 266, 300, 1.1, '#fff6e6', line, { outline: line, line: lw, chest: '#ffe0b0', nose: '#e86a4a', eyeR: 3 });
      // motion lines
      ctx.strokeStyle = line; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(36, 240 + i * 12); ctx.lineTo(76, 236 + i * 12); ctx.stroke();
      }
      // dot pattern
      ctx.fillStyle = 'rgba(34,35,42,.10)';
      for (let y = 16; y < 60; y += 10) for (let x = 20; x < 140; x += 10) { circle(ctx, x, y, 1.6); ctx.fill(); }
    }
  });

  add({
    id: 'minimal', name: '极简线条', en: 'MINIMAL LINE',
    family: 'vector',
    blurb: '一根线、一个红点、大片留白。克制到只剩信息，适合解谜。',
    tags: ['解谜', '文艺', '超低成本'],
    palette: ['#f7f5f0', '#1f2328', '#d94a3a', '#c9c4b8', '#8f9a94'],
    spec: [['线条', '1.5–2px 单色'], ['色盘', '纸白 + 墨 + 一点红'], ['成本', '超低 · 矢量'], ['适配', '解谜 / 叙事 / 文艺']],
    refs: ['Thomas Was Alone', 'Mini Metro'],
    fit: ['解谜', '叙事', '休闲'],
    note: '极简不是“少画”，是<b>每个元素都有信息</b>。删掉所有装饰后，线和留白的比例就是全部美术。',
    poster(ctx) {
      paper(ctx, '#f7f5f0');
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      // red sun
      ctx.fillStyle = '#d94a3a'; circle(ctx, 372, 92, 30); ctx.fill();
      // horizon line
      ctx.beginPath(); ctx.moveTo(0, 250); ctx.lineTo(W, 250); ctx.stroke();
      // hills as single strokes
      ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(110, 196, 220, 250); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(200, 250); ctx.quadraticCurveTo(330, 206, 470, 250); ctx.stroke();
      // tree
      ctx.beginPath(); ctx.moveTo(110, 250); ctx.lineTo(110, 170); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(110, 204); ctx.lineTo(88, 182); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(110, 194); ctx.lineTo(134, 174); ctx.stroke();
      ctx.beginPath(); ctx.arc(110, 148, 26, 0, 6.3); ctx.stroke();
      // cat outline
      ctx.beginPath();
      ctx.moveTo(250, 252); ctx.lineTo(246, 222); ctx.quadraticCurveTo(246, 210, 256, 206);
      ctx.lineTo(252, 196); ctx.lineTo(260, 202);
      ctx.quadraticCurveTo(266, 200, 272, 202); ctx.lineTo(280, 196); ctx.lineTo(276, 206);
      ctx.quadraticCurveTo(286, 212, 284, 224); ctx.lineTo(280, 252); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(280, 246); ctx.quadraticCurveTo(304, 242, 300, 222); ctx.stroke();
      ctx.fillStyle = '#d94a3a'; circle(ctx, 250, 218, 2.2); ctx.fill();
      // tiny marks
      ctx.fillStyle = '#8f9a94';
      ctx.fillRect(40, 286, 60, 1); ctx.fillRect(40, 294, 30, 1);
      text(ctx, 'MOON / 03', 440, 292, { size: 8, mono: true, color: '#8f9a94', align: 'right', spacing: 1.2 });
    }
  });

  add({
    id: 'silhouette', name: '单色剪影', en: 'SILHOUETTE',
    family: 'vector',
    blurb: '只画黑色轮廓，靠层次和雾分远近。神秘、省成本、氛围极强。',
    tags: ['解谜', '氛围', '超低成本'],
    palette: ['#1a1f2a', '#2a3340', '#4a5866', '#8a9aa8', '#d9c9a8', '#0a0d12'],
    spec: [['色数', '3–5 层灰度'], ['技法', '剪影 + 雾'], ['成本', '超低 · 纯形状'], ['适配', '解谜 / 恐怖 / 氛围']],
    refs: ['Limbo', 'Inside', 'Badland'],
    fit: ['解谜', '恐怖', '平台跳跃'],
    note: '剪影靠<b>可读的轮廓</b>：角色姿态必须一眼认出来。加雾分层，最近一层最黑，最远一层最淡。',
    poster(ctx) {
      sky(ctx, '#8a9aa8', '#4a5866', '#1a1f2a');
      moon(ctx, 360, 82, 34, 'rgba(217,201,168,.85)', '#d9c9a8');
      // far
      ctx.fillStyle = 'rgba(74,88,102,.55)';
      ctx.beginPath(); ctx.moveTo(0, 230); ctx.lineTo(90, 180); ctx.lineTo(170, 232); ctx.lineTo(260, 190); ctx.lineTo(350, 236); ctx.lineTo(430, 196); ctx.lineTo(480, 230); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      // mid
      ctx.fillStyle = 'rgba(42,51,64,.85)';
      ctx.beginPath(); ctx.moveTo(0, 260); ctx.lineTo(70, 220); ctx.lineTo(150, 264); ctx.lineTo(250, 226); ctx.lineTo(340, 268); ctx.lineTo(430, 230); ctx.lineTo(480, 262); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      // near ground
      ctx.fillStyle = '#0a0d12';
      ctx.beginPath(); ctx.moveTo(0, 292); ctx.quadraticCurveTo(120, 272, 250, 296); ctx.quadraticCurveTo(370, 318, 480, 286); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      // tree silhouette
      ctx.fillStyle = '#0a0d12';
      ctx.beginPath(); ctx.moveTo(96, 300); ctx.lineTo(94, 210); ctx.lineTo(72, 176); ctx.lineTo(90, 184);
      ctx.lineTo(104, 162); ctx.lineTo(118, 184); ctx.lineTo(136, 176); ctx.lineTo(114, 210); ctx.lineTo(112, 300); ctx.fill();
      // cat
      cat(ctx, 266, 300, 1.15, '#0a0d12', '#0a0d12', { eye: '#d9c9a8', eyeR: 1.8 });
      // fog bands
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = `rgba(138,154,168,${.08 + i * .03})`;
        ctx.fillRect(0, 240 + i * 18, W, 10 + i * 4);
      }
      // birds
      birds(ctx, 4, 'rgba(10,13,18,.8)', 8);
      frame(ctx, 'rgba(10,13,18,.5)', 8, 1);
    }
  });

  add({
    id: 'bauhaus', name: '包豪斯', en: 'BAUHAUS',
    family: 'vector',
    blurb: '圆、三角、矩形，红黄蓝黑。功能主义构图，像一张现代主义海报。',
    tags: ['设计', '解谜', '超低成本'],
    palette: ['#f2ead8', '#d94a3a', '#f2c84a', '#2f5fa8', '#1f2328', '#f7f2e6'],
    spec: [['元素', '基本几何形'], ['色盘', '红 / 黄 / 蓝 / 黑'], ['成本', '超低 · 矢量'], ['适配', '解谜 / 音乐 / 品牌']],
    refs: ['Mini Metro', 'Tetris Effect'],
    fit: ['解谜', '音游', '休闲'],
    note: '包豪斯不是随便摆几何形，是<b>网格上的张力</b>：大圆压角、三角指方向、细线切分。所有元素对齐到同一网格。',
    poster(ctx) {
      paper(ctx, '#f2ead8');
      // grid
      ctx.strokeStyle = 'rgba(31,35,40,.12)'; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // red circle (sun)
      ctx.fillStyle = '#d94a3a'; circle(ctx, 352, 96, 62); ctx.fill();
      // blue triangle (mountain)
      ctx.fillStyle = '#2f5fa8';
      ctx.beginPath(); ctx.moveTo(40, 300); ctx.lineTo(160, 150); ctx.lineTo(280, 300); ctx.closePath(); ctx.fill();
      // yellow bar (ground)
      ctx.fillStyle = '#f2c84a'; ctx.fillRect(0, 288, W, 32);
      // black line
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(0, 288); ctx.lineTo(W, 288); ctx.stroke();
      // small black circle + lines (cat abstract)
      ctx.fillStyle = '#1f2328'; circle(ctx, 402, 264, 22); ctx.fill();
      ctx.beginPath(); ctx.moveTo(386, 250); ctx.lineTo(382, 232); ctx.lineTo(396, 244); ctx.fill();
      ctx.beginPath(); ctx.moveTo(414, 244); ctx.lineTo(424, 232); ctx.lineTo(420, 252); ctx.fill();
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(420, 280); ctx.quadraticCurveTo(444, 270, 438, 250); ctx.stroke();
      // white counter-form
      ctx.fillStyle = '#f2ead8'; circle(ctx, 112, 96, 34); ctx.fill();
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 3; circle(ctx, 112, 96, 34); ctx.stroke();
      // typographic marks
      text(ctx, 'BAUHAUS', 24, 40, { size: 13, weight: 700, color: '#1f2328', spacing: 2 });
      text(ctx, '1923 / FORM+', 24, 60, { size: 8, mono: true, color: 'rgba(31,35,40,.55)', spacing: 1.4 });
      ctx.fillStyle = '#1f2328'; ctx.fillRect(24, 72, 46, 3);
    }
  });

  add({
    id: 'memphis', name: '孟菲斯', en: 'MEMPHIS',
    family: 'vector',
    blurb: '粉彩、黑描边、波浪线、彩色碎片。80 年代设计，轻快又吵闹。',
    tags: ['派对', '休闲', '超低成本'],
    palette: ['#f7d9e3', '#a9def9', '#f6e27a', '#8ae1c1', '#1f2328', '#f08a8a'],
    spec: [['元素', '几何 + 波浪 + 碎片'], ['色盘', '粉 / 蓝 / 黄 / 薄荷'], ['成本', '超低 · 矢量'], ['适配', '派对 / 休闲 / 音乐']],
    refs: ['Splatoon', 'Persona 5'],
    fit: ['派对', '休闲', '音游'],
    note: '孟菲斯的密度要<b>故意不平衡</b>：一角堆满，另一角留白。所有形状加同一档黑描边，颜色再花也不会散。',
    poster(ctx) {
      paper(ctx, '#f7d9e3');
      // base shapes
      ctx.fillStyle = '#a9def9';
      ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(120, 200, 240, 260); ctx.quadraticCurveTo(360, 310, 480, 240); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      ctx.fillStyle = '#8ae1c1';
      ctx.beginPath(); ctx.moveTo(0, 280); ctx.quadraticCurveTo(140, 250, 270, 292); ctx.quadraticCurveTo(390, 320, 480, 270); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      // squiggles
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 3;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let x = 30 + k * 24; x < 200 + k * 24; x += 2) {
          const y = 60 + k * 26 + Math.sin(x * .18 + k) * 6;
          x === 30 + k * 24 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // moon
      ctx.fillStyle = '#f6e27a'; circle(ctx, 370, 90, 42); ctx.fill();
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 4; circle(ctx, 370, 90, 42); ctx.stroke();
      // triangles/dots
      ctx.fillStyle = '#f08a8a';
      ctx.beginPath(); ctx.moveTo(410, 220); ctx.lineTo(450, 180); ctx.lineTo(465, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f2328';
      for (let i = 0; i < 5; i++) { circle(ctx, 40 + i * 14, 230 + (i % 2) * 10, 3); ctx.fill(); }
      // tree
      tree(ctx, 104, 292, .95, '#8a5a3a', '#8ae1c1', '#5fbf8a', { outline: '#1f2328', line: 4 });
      ctx.fillStyle = '#f6e27a';
      for (let i = 0; i < 4; i++) { circle(ctx, 70 + i * 20, 130 + (i % 2) * 18, 6); ctx.fill(); ctx.stroke(); }
      // cat
      cat(ctx, 266, 300, 1.05, '#f7f7f2', '#1f2328', { outline: '#1f2328', line: 4, chest: '#f08a8a', nose: '#1f2328', eyeR: 2.8 });
      // confetti
      const r = rng(17);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = ['#f6e27a', '#a9def9', '#8ae1c1', '#f08a8a'][i % 4];
        ctx.save(); ctx.translate(r() * W, r() * H); ctx.rotate(r() * 6.3);
        ctx.fillRect(-3, -1.5, 6, 3); ctx.restore();
      }
      frame(ctx, '#1f2328', 9, 3);
    }
  });

  add({
    id: 'swiss', name: '瑞士国际主义', en: 'SWISS / GRID',
    family: 'vector',
    blurb: '严格网格、无衬线字、黑白红。信息优先，冷峻、可信。',
    tags: ['设计', '策略', '超低成本'],
    palette: ['#f4f3ef', '#141414', '#d92323', '#8a8a86', '#d8d6cf'],
    spec: [['网格', '12 列 / 8px 基线'], ['色盘', '白 + 黑 + 红'], ['成本', '超低 · 排版'], ['适配', '策略 / 模拟 / 品牌']],
    refs: ['Mini Metro', 'Simogo'],
    fit: ['策略', '模拟', '解谜'],
    note: '瑞士风格靠<b>对齐和层级</b>，不靠装饰。所有文字左对齐到同一列，红色只出现在一个焦点上。',
    poster(ctx) {
      paper(ctx, '#f4f3ef');
      // grid
      ctx.strokeStyle = 'rgba(20,20,20,.10)'; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // red focal
      ctx.fillStyle = '#d92323'; circle(ctx, 360, 96, 54); ctx.fill();
      // black bars as landscape
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 250, 300, 8);
      ctx.fillRect(80, 266, 220, 4);
      ctx.fillRect(20, 278, 260, 2);
      // grey blocks
      ctx.fillStyle = '#d8d6cf'; ctx.fillRect(320, 210, 120, 40);
      ctx.fillStyle = '#8a8a86'; ctx.fillRect(320, 258, 80, 6);
      // type
      text(ctx, 'SG', 24, 42, { size: 34, weight: 700, color: '#141414', spacing: -1 });
      text(ctx, 'SYSTEM / 70', 24, 66, { size: 9, mono: true, color: '#8a8a86', spacing: 1.6 });
      text(ctx, 'EINE', 24, 104, { size: 22, weight: 700, color: '#141414' });
      text(ctx, 'FORM', 24, 130, { size: 22, weight: 700, color: '#141414' });
      // small caption lines
      ctx.fillStyle = '#141414';
      for (let i = 0; i < 4; i++) ctx.fillRect(24 + i * 8, 158 + i * 6, 2, 2);
      // cat as geometric mark
      ctx.strokeStyle = '#141414'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(260, 300); ctx.lineTo(260, 284); ctx.lineTo(252, 278); ctx.lineTo(260, 280);
      ctx.lineTo(268, 278); ctx.lineTo(260, 284); ctx.stroke();
      // red rule
      ctx.fillStyle = '#d92323'; ctx.fillRect(24, 292, 120, 2);
      text(ctx, '48.0 / 32.0', 456, 300, { size: 8, mono: true, color: '#8a8a86', align: 'right' });
    }
  });

  add({
    id: 'artdeco', name: '装饰艺术', en: 'ART DECO',
    family: 'vector',
    blurb: '黑金、对称、扇形与阶梯。1920 年代的奢华，适合悬疑与卡牌。',
    tags: ['奢华', '悬疑', '中成本'],
    palette: ['#101418', '#1f2a33', '#c9a24a', '#f2d98a', '#7a2f3a', '#e8e0d0'],
    spec: [['线条', '金色几何线'], ['色盘', '黑 + 金 + 酒红'], ['成本', '中 · 对称构图'], ['适配', '卡牌 / 悬疑 / 剧情']],
    refs: ['BioShock', 'Cuphead'],
    fit: ['卡牌', '叙事', '解谜'],
    note: 'Art Deco 的奢华是<b>对称 + 金色细线</b>。先把中轴定死，所有扇形、阶梯、边框镜像展开，金色只描边不填面。',
    poster(ctx) {
      paper(ctx, '#101418');
      const gold = '#c9a24a';
      // fan / sunburst
      ctx.save();
      ctx.translate(W / 2, 190);
      for (let i = -7; i <= 7; i++) {
        ctx.strokeStyle = i % 2 ? 'rgba(201,162,74,.55)' : 'rgba(242,217,138,.28)';
        ctx.lineWidth = i % 2 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * 58, -190); ctx.stroke();
      }
      ctx.restore();
      // moon disc
      ctx.fillStyle = '#1f2a33'; circle(ctx, W / 2, 190, 96); ctx.fill();
      ctx.strokeStyle = gold; ctx.lineWidth = 2; circle(ctx, W / 2, 190, 96); ctx.stroke();
      ctx.strokeStyle = 'rgba(242,217,138,.4)'; ctx.lineWidth = 1; circle(ctx, W / 2, 190, 84); ctx.stroke();
      // stepped skyline
      ctx.fillStyle = '#0a0d10';
      const steps = [180, 150, 120, 90];
      for (let i = 0; i < 4; i++) {
        const w = 60 + i * 34;
        ctx.fillRect(W / 2 - w / 2, 260 - i * 16 - steps[i], w, steps[i] + 60);
      }
      ctx.fillStyle = gold;
      for (let i = 0; i < 4; i++) {
        const w = 60 + i * 34;
        ctx.fillRect(W / 2 - w / 2, 260 - i * 16 - steps[i], w, 2);
      }
      // side columns
      for (const x of [30, W - 30]) {
        ctx.fillStyle = '#1f2a33'; ctx.fillRect(x - 8, 60, 16, 260);
        ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.strokeRect(x - 8, 60, 16, 260);
        for (let y = 70; y < 310; y += 18) { ctx.fillStyle = gold; ctx.fillRect(x - 4, y, 8, 2); }
      }
      // cat as gold line art on a plinth
      ctx.strokeStyle = gold; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(222, 292); ctx.lineTo(218, 258); ctx.quadraticCurveTo(218, 246, 228, 242);
      ctx.lineTo(224, 230); ctx.lineTo(234, 238); ctx.quadraticCurveTo(240, 236, 246, 238);
      ctx.lineTo(256, 230); ctx.lineTo(252, 242); ctx.quadraticCurveTo(262, 248, 260, 260);
      ctx.lineTo(256, 292); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256, 284); ctx.quadraticCurveTo(282, 278, 278, 256); ctx.stroke();
      ctx.fillStyle = '#f2d98a'; circle(ctx, 230, 254, 2); ctx.fill(); circle(ctx, 248, 254, 2); ctx.fill();
      // plinth
      ctx.fillStyle = '#1f2a33'; ctx.fillRect(190, 292, 100, 12);
      ctx.strokeStyle = gold; ctx.lineWidth = 1; ctx.strokeRect(190, 292, 100, 12);
      // top geometric border
      ctx.strokeStyle = gold; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.strokeRect(16 + i * 5, 16 + i * 5, W - 32 - i * 10, 34);
      }
      text(ctx, 'SG / 1925', W / 2, 38, { size: 10, mono: true, color: gold, align: 'center', spacing: 3 });
      // border
      ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(8, 8, W - 16, H - 16);
      grain(ctx, 13, .03, 220);
    }
  });

  /* ============================================================ print & material */
  add({
    id: 'halftone', name: '半调网点', en: 'HALFTONE PRINT',
    family: 'print',
    blurb: '所有明暗都是点。报纸、漫画、丝网印刷的共同语言。',
    tags: ['复古', '漫画', '低成本'],
    palette: ['#f2ecdc', '#1c1a17', '#d94a3a', '#8a857a', '#c9c0ac'],
    spec: [['技法', '网点大小表现明暗'], ['色盘', '纸白 + 黑 + 一个专色'], ['成本', '低 · 后处理'], ['适配', '漫画 / 悬疑 / 海报']],
    refs: ['Return of the Obra Dinn', 'Comix Zone'],
    fit: ['悬疑', '漫画', '解谜'],
    note: '半调的关键是<b>网点角度</b>：单色用 45°，双色错开 15°/75°，否则会撞出摩尔纹。点越大，暗部越重。',
    poster(ctx) {
      // grayscale base
      sky(ctx, '#d8d4c8', '#a8a49a', '#6a675f');
      moon(ctx, 360, 84, 34, '#f8f6ee', null);
      ridge(ctx, 220, 52, '#8a857a', 6, 320);
      ridge(ctx, 246, 40, '#5a574f', 15, 320);
      ground(ctx, 264, '#8a857a', '#3a3832');
      tree(ctx, 104, 292, 1, '#2a2824', '#5a574f', '#3a3832', {});
      cat(ctx, 266, 300, 1.05, '#f8f6ee', '#1c1a17', { eye: '#1c1a17', eyeR: 2.4, nose: '#1c1a17' });
      halftone(ctx, '#1c1a17', '#f2ecdc', 5, .6);
      // red spot
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(217,74,58,.75)';
      circle(ctx, 360, 84, 24); ctx.fill();
      ctx.restore();
      frame(ctx, 'rgba(28,26,23,.5)', 10, 2);
      text(ctx, 'HALFTONE / 45°', 24, 302, { size: 8, mono: true, color: 'rgba(28,26,23,.55)', spacing: 1.2 });
    }
  });

  add({
    id: 'duotone', name: '双色调', en: 'DUOTONE',
    family: 'print',
    blurb: '只有两种颜色，靠对比和形状说话。海报感强，极其省成本。',
    tags: ['海报', '动作', '超低成本'],
    palette: ['#120a1a', '#ff3d6e', '#ffd9a0', '#2a1030'],
    spec: [['色数', '2 色'], ['技法', '明度映射到双色'], ['成本', '超低 · 后处理'], ['适配', '动作 / 音游 / 海报']],
    refs: ['Superhot', 'Katana Zero'],
    fit: ['动作', '音游', '跑酷'],
    note: '双色调不是“加个滤镜”，是<b>用两种颜色重建层级</b>。先定哪一色负责亮部，再让暗部吃掉细节；中间调最容易脏。',
    poster(ctx) {
      sky(ctx, '#f0f0f0', '#b0b0b0', '#505050');
      moon(ctx, 360, 84, 38, '#ffffff', null);
      ridge(ctx, 220, 54, '#a0a0a0', 6, 320);
      ridge(ctx, 246, 42, '#606060', 14, 320);
      ground(ctx, 264, '#909090', '#303030');
      tree(ctx, 104, 292, 1, '#202020', '#707070', '#404040', {});
      cat(ctx, 266, 300, 1.08, '#f8f8f8', '#101010', { eye: '#101010', eyeR: 2.6, nose: '#101010' });
      duotone(ctx, '#120a1a', '#ff3d6e');
      // highlight accent
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(255,217,160,.35)';
      circle(ctx, 360, 84, 26); ctx.fill();
      ctx.restore();
      grain(ctx, 19, .05, 300);
      frame(ctx, 'rgba(255,61,110,.5)', 10, 2);
      text(ctx, '2 COLORS', 24, 302, { size: 9, mono: true, color: 'rgba(255,217,160,.8)', spacing: 1.6 });
    }
  });

  add({
    id: 'collage', name: '剪纸拼贴', en: 'COLLAGE / ZINE',
    family: 'print',
    blurb: '旧报纸、色纸、胶带、撕边。手工感强，适合叙事与搞怪。',
    tags: ['独立', '叙事', '低成本'],
    palette: ['#e8dcc0', '#d9c8a8', '#c96a4a', '#5f8a7a', '#2f3a4a', '#f2e8d0'],
    spec: [['素材', '纸片 + 胶带 + 报纸'], ['色盘', '做旧纸 + 两三个专色'], ['成本', '低–中 · 素材拼贴'], ['适配', '叙事 / 搞怪 / 解谜']],
    refs: ['Papetura', 'Tearaway'],
    fit: ['叙事', '解谜', '搞怪'],
    note: '拼贴的“真”来自<b>不一致</b>：纸片边缘、印刷网点、胶带反光都要不同。别把所有素材统一色温，会像 PPT。',
    poster(ctx) {
      paper(ctx, '#e8dcc0');
      // newspaper texture
      const r = rng(23);
      ctx.fillStyle = 'rgba(90,80,65,.10)';
      for (let i = 0; i < 80; i++) ctx.fillRect(20 + r() * 440, 20 + r() * 280, 30 + r() * 60, 1);
      // torn sky piece
      ctx.save();
      ctx.shadowColor = 'rgba(60,45,30,.25)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#5f8a7a';
      ctx.beginPath();
      ctx.moveTo(10, 30); ctx.lineTo(300, 22); ctx.lineTo(280, 90); ctx.lineTo(330, 160); ctx.lineTo(240, 190);
      ctx.lineTo(120, 176); ctx.lineTo(40, 200); ctx.lineTo(0, 150); ctx.closePath(); ctx.fill();
      ctx.restore();
      // moon cutout
      ctx.save();
      ctx.shadowColor = 'rgba(60,45,30,.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#f2e8d0'; circle(ctx, 360, 84, 40); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(60,45,30,.2)'; ctx.lineWidth = 1; circle(ctx, 360, 84, 40); ctx.stroke();
      // hill pieces
      ctx.save();
      ctx.shadowColor = 'rgba(60,45,30,.25)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#2f3a4a';
      ctx.beginPath(); ctx.moveTo(-10, 300); ctx.lineTo(40, 240); ctx.lineTo(120, 270); ctx.lineTo(200, 232);
      ctx.lineTo(280, 276); ctx.lineTo(380, 240); ctx.lineTo(490, 290); ctx.lineTo(490, 330); ctx.lineTo(-10, 330); ctx.fill();
      ctx.restore();
      // cat cutout
      ctx.save();
      ctx.shadowColor = 'rgba(60,45,30,.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
      cat(ctx, 266, 300, 1.05, '#c96a4a', '#2f3a4a', { eye: '#2f3a4a', eyeR: 2.2, nose: '#e8dcc0' });
      ctx.restore();
      // tape
      for (const [x, y, rot] of [[40, 24, -.3], [300, 200, .4], [420, 270, -.2]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.fillStyle = 'rgba(242,232,208,.55)'; ctx.fillRect(-34, -10, 68, 20);
        ctx.strokeStyle = 'rgba(120,100,70,.2)'; ctx.strokeRect(-34, -10, 68, 20);
        ctx.restore();
      }
      // handwritten squiggle
      ctx.strokeStyle = 'rgba(47,58,74,.7)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(360, 250); ctx.bezierCurveTo(390, 230, 410, 270, 446, 246); ctx.stroke();
      text(ctx, 'cut & paste', 360, 226, { size: 12, weight: 600, color: 'rgba(47,58,74,.75)' });
      grain(ctx, 29, .04, 260);
    }
  });

  add({
    id: 'papercraft', name: '折纸纸艺', en: 'PAPERCRAFT',
    family: 'print',
    blurb: '折面、纸边、层影。像手工立体书，轻巧且有触感。',
    tags: ['绘本', '解谜', '中成本'],
    palette: ['#f4ecdc', '#d9c8a8', '#8fbf9a', '#4f8a6a', '#e8a07a', '#3a4a5a'],
    spec: [['结构', '折面 + 层影'], ['色盘', '米纸 + 草绿 + 陶土'], ['成本', '中 · 折面要设计'], ['适配', '绘本 / 解谜 / 叙事']],
    refs: ['Paper Mario', 'Tearaway', 'Tengami'],
    fit: ['解谜', '叙事', '平台跳跃'],
    note: '纸艺的立体感靠<b>折线两侧的明暗差</b>，不是阴影糊。每个面一个色阶，折线用 1px 亮边，层与层之间留 2–3px 暗缝。',
    poster(ctx) {
      paper(ctx, '#f4ecdc');
      // layered sky panels
      ctx.save();
      ctx.shadowColor = 'rgba(90,70,45,.18)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#a8cfe0';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 150); ctx.lineTo(360, 130); ctx.lineTo(240, 168); ctx.lineTo(120, 140); ctx.lineTo(0, 170); ctx.closePath(); ctx.fill();
      ctx.restore();
      // facets in sky
      ctx.fillStyle = 'rgba(255,255,255,.30)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(180, 0); ctx.lineTo(120, 140); ctx.lineTo(0, 170); ctx.fill();
      ctx.fillStyle = 'rgba(60,90,110,.12)';
      ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(480, 0); ctx.lineTo(480, 140); ctx.lineTo(360, 130); ctx.fill();
      // moon folded
      ctx.save();
      ctx.shadowColor = 'rgba(90,70,45,.25)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#f6e2b0';
      ctx.beginPath(); ctx.moveTo(356, 54); ctx.lineTo(396, 92); ctx.lineTo(356, 130); ctx.lineTo(316, 92); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.moveTo(356, 54); ctx.lineTo(316, 92); ctx.lineTo(356, 92); ctx.fill();
      ctx.fillStyle = 'rgba(160,120,70,.18)';
      ctx.beginPath(); ctx.moveTo(356, 92); ctx.lineTo(396, 92); ctx.lineTo(356, 130); ctx.fill();
      // hills as folded panels
      ctx.save();
      ctx.shadowColor = 'rgba(60,50,35,.2)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#8fbf9a';
      ctx.beginPath(); ctx.moveTo(0, 280); ctx.lineTo(80, 214); ctx.lineTo(170, 258); ctx.lineTo(260, 210); ctx.lineTo(350, 256); ctx.lineTo(440, 214); ctx.lineTo(490, 250); ctx.lineTo(490, 330); ctx.lineTo(0, 330); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.beginPath(); ctx.moveTo(80, 214); ctx.lineTo(170, 258); ctx.lineTo(80, 330); ctx.lineTo(0, 330); ctx.fill();
      ctx.fillStyle = 'rgba(40,70,50,.16)';
      ctx.beginPath(); ctx.moveTo(260, 210); ctx.lineTo(350, 256); ctx.lineTo(260, 330); ctx.fill();
      // tree folded
      ctx.save();
      ctx.shadowColor = 'rgba(60,50,35,.25)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#e8a07a';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.lineTo(96, 190); ctx.lineTo(112, 190); ctx.lineTo(112, 292); ctx.fill();
      ctx.fillStyle = '#4f8a6a';
      ctx.beginPath(); ctx.moveTo(104, 118); ctx.lineTo(160, 190); ctx.lineTo(104, 176); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8fbf9a';
      ctx.beginPath(); ctx.moveTo(104, 118); ctx.lineTo(48, 190); ctx.lineTo(104, 176); ctx.closePath(); ctx.fill();
      ctx.restore();
      // cat folded
      ctx.save();
      ctx.shadowColor = 'rgba(60,50,35,.25)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
      cat(ctx, 266, 300, 1.05, '#f4ecdc', '#3a4a5a', { eye: '#3a4a5a', eyeR: 2.2, nose: '#e8a07a', chest: '#d9c8a8' });
      ctx.restore();
      // fold lines
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(120, 140); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(480, 140); ctx.lineTo(360, 130); ctx.stroke();
      frame(ctx, 'rgba(90,70,45,.25)', 10, 2);
      grain(ctx, 37, .03, 220);
    }
  });

  add({
    id: 'felt', name: '毛毡布偶', en: 'FELT / STITCH',
    family: 'print',
    blurb: '毛毡、缝线、纽扣。柔软、手作，适合儿童与治愈题材。',
    tags: ['儿童', '治愈', '中成本'],
    palette: ['#f2e8d8', '#d9a88a', '#8fbf9a', '#4f7a6a', '#e8c07a', '#3a3a42'],
    spec: [['材质', '毛毡 + 缝线 + 纽扣'], ['色盘', '奶油 + 鼠尾草 + 陶土'], ['成本', '中 · 材质贴图'], ['适配', '儿童 / 治愈 / 养成']],
    refs: ['Yoshi\u2019s Woolly World', 'LittleBigPlanet'],
    fit: ['养成', '儿童', '解谜'],
    note: '毛毡的柔来自<b>边缘的绒毛和缝线</b>：形状本身要简单，边缘撒一圈短纤维，缝线用虚线，扣子当眼睛。',
    poster(ctx) {
      paper(ctx, '#f2e8d8');
      // fabric weave
      const r = rng(41);
      for (let i = 0; i < 500; i++) {
        ctx.strokeStyle = `rgba(180,150,120,${r() * .06})`; ctx.lineWidth = .6;
        ctx.beginPath(); ctx.moveTo(r() * W, r() * H); ctx.lineTo(r() * W + 6, r() * H); ctx.stroke();
      }
      // sky felt piece
      ctx.fillStyle = '#a8cfe0';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 190); ctx.quadraticCurveTo(360, 160, 240, 196); ctx.quadraticCurveTo(120, 226, 0, 180); ctx.fill();
      // stitched clouds
      ctx.fillStyle = '#f8f4ea';
      for (const [x, y, w] of [[80, 80, 70], [180, 60, 46], [320, 130, 52]]) {
        ctx.beginPath(); ctx.ellipse(x, y, w / 2, 18, 0, 0, 6.3); ctx.fill();
        ctx.strokeStyle = 'rgba(90,90,100,.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      }
      moon(ctx, 360, 84, 34, '#e8c07a', '#e8c07a');
      // dot texture on moon
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 20; i++) { circle(ctx, 344 + r() * 32, 70 + r() * 28, 1.2); ctx.fill(); }
      // hills
      ctx.fillStyle = '#8fbf9a';
      ctx.beginPath(); ctx.moveTo(0, 280); ctx.quadraticCurveTo(80, 220, 160, 262); ctx.quadraticCurveTo(250, 306, 340, 250); ctx.quadraticCurveTo(420, 210, 480, 260); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      // stitched hill edge
      ctx.strokeStyle = 'rgba(60,90,70,.4)'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(0, 280); ctx.quadraticCurveTo(80, 220, 160, 262); ctx.quadraticCurveTo(250, 306, 340, 250); ctx.quadraticCurveTo(420, 210, 480, 260); ctx.stroke(); ctx.setLineDash([]);
      // tree
      ctx.fillStyle = '#8a5a3a'; ctx.fillRect(100, 210, 14, 82);
      ctx.fillStyle = '#4f7a6a';
      for (const [x, y, rr] of [[104, 190, 38], [78, 214, 24], [132, 214, 26]]) { circle(ctx, x, y, rr); ctx.fill(); }
      ctx.strokeStyle = 'rgba(240,240,230,.5)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
      circle(ctx, 104, 190, 38); ctx.stroke(); ctx.setLineDash([]);
      // cat
      ctx.save();
      ctx.shadowColor = 'rgba(90,70,50,.18)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2;
      cat(ctx, 266, 300, 1.1, '#d9a88a', '#3a3a42', { eye: '#3a3a42', eyeR: 2, chest: '#f2e8d8', nose: '#8a5a4a' });
      ctx.restore();
      // button eyes
      for (const x of [258, 274]) {
        ctx.fillStyle = '#3a3a42'; circle(ctx, x, 258, 4); ctx.fill();
        ctx.fillStyle = '#f2e8d8'; circle(ctx, x - 1, 257, 1); ctx.fill();
        ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = .8;
        for (let k = 0; k < 4; k++) { const a = k / 4 * 6.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 1.5, 258 + Math.sin(a) * 1.5); ctx.lineTo(x + Math.cos(a) * 3, 258 + Math.sin(a) * 3); ctx.stroke(); }
      }
      // fuzzy fibers
      for (let i = 0; i < 120; i++) {
        ctx.strokeStyle = `rgba(217,168,138,${.2 + r() * .4})`; ctx.lineWidth = .7;
        const a = r() * 6.3, rad = 20 + r() * 2;
        const x = 266 + Math.cos(a) * rad, y = 284 + Math.sin(a) * rad * .8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); ctx.stroke();
      }
      grain(ctx, 43, .03, 260);
    }
  });

  add({
    id: 'embroidery', name: '刺绣', en: 'EMBROIDERY',
    family: 'print',
    blurb: '布纹、缎面绣、法式结。针脚就是笔触，精致但成本高。',
    tags: ['手作', '治愈', '高成本'],
    palette: ['#f0e8d8', '#c96a4a', '#e8b45a', '#5f8a6a', '#2f4a5a', '#f6f0e2'],
    spec: [['材质', '亚麻 + 绣线'], ['针法', '缎面绣 / 轮廓绣 / 结粒绣'], ['成本', '高 · 针脚密集'], ['适配', '治愈 / 叙事 / 收集']],
    refs: ['Unravel', 'Yoshi\u2019s Woolly World'],
    fit: ['叙事', '治愈', '解谜'],
    note: '刺绣的质感是<b>针脚方向</b>：缎面绣顺形体排线，轮廓绣勾边，法式结做花心。别用均匀虚线代替所有针法。',
    poster(ctx) {
      paper(ctx, '#f0e8d8');
      // linen weave
      const r = rng(53);
      for (let i = 0; i < 400; i++) {
        ctx.strokeStyle = `rgba(160,140,110,${r() * .05})`; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.moveTo(0, r() * H); ctx.lineTo(W, r() * H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r() * W, 0); ctx.lineTo(r() * W, H); ctx.stroke();
      }
      // hoop
      ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H / 2, 148, 0, 6.3); ctx.stroke();
      ctx.strokeStyle = '#d9b98a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, H / 2, 142, 0, 6.3); ctx.stroke();
      // sky stitches
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 140, 0, 6.3); ctx.clip();
      const stitch = (x1, y1, x2, y2, color, width, dash) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
        ctx.setLineDash(dash || [7, 3]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.setLineDash([]);
      };
      for (let y = 60; y < 260; y += 10) stitch(20, y, 460, y, '#a8cfe0', 3, [9, 4]);
      // moon
      ctx.fillStyle = '#e8b45a'; circle(ctx, 360, 84, 34); ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.3;
        stitch(360 + Math.cos(a) * 18, 84 + Math.sin(a) * 18, 360 + Math.cos(a) * 34, 84 + Math.sin(a) * 34, '#f6d08a', 2.4, [4, 3]);
      }
      // hills satin stitch
      for (let y = 250; y < 300; y += 6) {
        stitch(20, y, 460, y - 4, y < 270 ? '#8fbf9a' : '#5f8a6a', 4, [10, 3]);
      }
      // tree trunk
      for (let x = 96; x < 114; x += 5) stitch(x, 200, x + 2, 292, '#8a5a3a', 3, [6, 3]);
      for (let i = 0; i < 6; i++) {
        const cx = 104 + (i % 3 - 1) * 20, cy = 170 + Math.floor(i / 3) * 18;
        for (let a = 0; a < 6.3; a += .5) stitch(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a + .5) * 18, cy + Math.sin(a + .5) * 18, '#5f8a6a', 3, [5, 3]);
      }
      // cat
      for (let y = 240; y < 300; y += 6) stitch(246 + (y - 240) * .10, y, 286 - (y - 240) * .05, y, '#c96a4a', 4, [8, 3]);
      for (let a = 0; a < 6.3; a += .5) stitch(266 + Math.cos(a) * 8, 240 + Math.sin(a) * 8, 266 + Math.cos(a + .55) * 16, 240 + Math.sin(a + .55) * 16, '#c96a4a', 3, [5, 3]);
      // whiskers + eyes as knots
      for (const x of [260, 272]) {
        ctx.fillStyle = '#2f4a5a'; circle(ctx, x, 238, 2.4); ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const x = 30 + r() * 420, y = 40 + r() * 240;
        ctx.fillStyle = ['#e8b45a', '#c96a4a', '#f6f0e2'][i % 3];
        circle(ctx, x, y, 1.8); ctx.fill();
      }
      ctx.restore();
      frame(ctx, 'rgba(140,110,70,.35)', 8, 1);
      grain(ctx, 59, .03, 240);
    }
  });

  add({
    id: 'mosaic', name: '马赛克镶嵌', en: 'MOSAIC',
    family: 'print',
    blurb: '小瓷砖拼出画面，缝隙是黑色。古典、厚重，适合神话与建筑。',
    tags: ['古典', '神话', '中成本'],
    palette: ['#d9c9a8', '#2f4a5a', '#5f8a6a', '#c9a24a', '#b84a3a', '#f2ead8'],
    spec: [['单位', '8–14px 瓷砖'], ['特征', '填缝 + 不规则色块'], ['成本', '中 · 瓦片化后处理'], ['适配', '神话 / 解谜 / 建筑']],
    refs: ['Mosaic', 'Ico'],
    fit: ['解谜', '叙事', '建造'],
    note: '马赛克的关键是<b>缝隙宽度一致</b>，瓷砖颜色略有差异。别把画面切得太碎，否则手机上只剩噪点。',
    poster(ctx) {
      // base
      sky(ctx, '#2f4a5a', '#5f8a6a', '#d9c9a8');
      moon(ctx, 360, 84, 34, '#c9a24a', '#c9a24a');
      ridge(ctx, 222, 50, '#3f6a5a', 6, 320);
      ridge(ctx, 248, 38, '#2f4a4a', 14, 320);
      ground(ctx, 264, '#8fbf9a', '#3f5a4a');
      tree(ctx, 104, 292, 1, '#5a3f2a', '#3f7a5a', '#2f5a4a', {});
      cat(ctx, 266, 300, 1.05, '#f2ead8', '#2f3a4a', { eye: '#2f3a4a', eyeR: 2.4, nose: '#b84a3a' });
      // mosaic overlay
      const img = ctx.getImageData(0, 0, W, H).data;
      const ts = 10, gap = 1.4;
      for (let y = 0; y < H; y += ts) for (let x = 0; x < W; x += ts) {
        const i = ((y + 5) * W + (x + 5)) * 4;
        const rr = img[i], gg = img[i + 1], bb = img[i + 2];
        const jitterC = ((x * 7 + y * 13) % 17 - 8);
        ctx.fillStyle = `rgb(${clamp(rr + jitterC, 0, 255)},${clamp(gg + jitterC, 0, 255)},${clamp(bb + jitterC, 0, 255)})`;
        const jx = ((x * 13 + y * 7) % 3) - 1;
        ctx.fillRect(x + gap / 2 + jx, y + gap / 2, ts - gap, ts - gap);
      }
      // grout
      ctx.strokeStyle = 'rgba(30,30,26,.35)'; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += ts) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += ts) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      frame(ctx, 'rgba(217,201,168,.5)', 10, 2);
      grain(ctx, 61, .04, 260);
    }
  });

  add({
    id: 'stained', name: '彩绘玻璃', en: 'STAINED GLASS',
    family: 'print',
    blurb: '黑铅条分割、宝石色透光。宗教感与奇幻感都很强。',
    tags: ['奇幻', '宗教', '中成本'],
    palette: ['#0f1418', '#2f4a8a', '#8a2f3a', '#c9a24a', '#3f8a6a', '#f2d98a'],
    spec: [['结构', '铅条 + 玻璃色块'], ['色盘', '群青 / 酒红 / 金 / 翠绿'], ['成本', '中 · 多边形分割'], ['适配', '奇幻 / 叙事 / 解谜']],
    refs: ['Child of Light', 'Sea of Stars'],
    fit: ['奇幻', '叙事', '解谜'],
    note: '彩绘玻璃靠<b>透光</b>：背景要暗，玻璃色块用屏幕混合叠加，铅条纯黑且等宽。光源在玻璃后面，不在前面。',
    poster(ctx) {
      paper(ctx, '#0f1418');
      // arch
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(80, 320); ctx.lineTo(80, 150); ctx.quadraticCurveTo(80, 40, 240, 40);
      ctx.quadraticCurveTo(400, 40, 400, 150); ctx.lineTo(400, 320); ctx.closePath();
      ctx.clip();
      // glass shards
      const r = rng(71);
      const cols = ['#2f4a8a', '#8a2f3a', '#3f8a6a', '#c9a24a', '#5a6ab0', '#a84a5a'];
      for (let i = 0; i < 60; i++) {
        const x = 80 + r() * 320, y = 50 + r() * 270;
        const s = 18 + r() * 34;
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = .55 + r() * .45;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s * (.6 + r() * .5), y - s * .4);
        ctx.lineTo(x + s * .3, y + s * .7);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // moon
      ctx.fillStyle = 'rgba(242,217,138,.85)'; circle(ctx, 300, 120, 40); ctx.fill();
      // ground
      ctx.fillStyle = 'rgba(63,138,106,.8)'; ctx.fillRect(80, 250, 320, 70);
      // tree
      ctx.fillStyle = 'rgba(15,20,24,.8)'; ctx.fillRect(120, 190, 10, 70);
      ctx.beginPath(); circle(ctx, 125, 180, 30); ctx.fill();
      // cat silhouette
      cat(ctx, 240, 290, 1, 'rgba(242,217,138,.9)', 'rgba(15,20,24,.9)', { eye: '#0f1418', eyeR: 2.2 });
      // lead lines
      ctx.strokeStyle = '#0a0d10'; ctx.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        const x = 80 + r() * 320;
        ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + (r() - .5) * 40, 320); ctx.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const y = 50 + i * 28;
        ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(400, y + (r() - .5) * 12); ctx.stroke();
      }
      ctx.restore();
      // arch frame
      ctx.strokeStyle = '#0a0d10'; ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(80, 320); ctx.lineTo(80, 150); ctx.quadraticCurveTo(80, 40, 240, 40);
      ctx.quadraticCurveTo(400, 40, 400, 150); ctx.lineTo(400, 320);
      ctx.stroke();
      // glow
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(240, 170, 20, 240, 170, 190);
      g.addColorStop(0, 'rgba(242,217,138,.25)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      grain(ctx, 67, .05, 280);
    }
  });

  /* ============================================================ 3D / rendering */
  add({
    id: 'cel3d', name: '3D 卡通渲染', en: 'CEL-SHADED 3D',
    family: 'three',
    blurb: '3D 模型 + 两档硬光照 + 描边。三维体积，二维观感。',
    tags: ['二次元', '开放世界', '高成本'],
    palette: ['#8fc8e8', '#5f9ec8', '#f2d08a', '#8fce8a', '#4f8a5f', '#2f3a4a'],
    spec: [['光照', '2–3 档硬分色'], ['特征', '描边 + 轮廓光'], ['成本', '高 · 模型与材质'], ['适配', '开放世界 / RPG / 动作']],
    refs: ['原神', '旷野之息', 'Hi-Fi Rush'],
    fit: ['RPG', '开放世界', '动作'],
    note: '卡通渲染的“动画感”靠<b>光照分档</b>：不要平滑明暗，直接两档；描边用反向外扩，背面剔除。手机上把描边做进贴图更稳。',
    poster(ctx) {
      sky(ctx, '#8fc8e8', '#b8dce8', '#e8e0c8');
      moon(ctx, 360, 84, 34, '#f2d08a', '#f2d08a');
      // 3D-ish mountain facets
      const peak = (x, y, w, h, c1, c2) => {
        ctx.fillStyle = c1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * .55, y - h); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c2;
        ctx.beginPath(); ctx.moveTo(x + w * .55, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x + w * .55, y); ctx.closePath(); ctx.fill();
      };
      peak(20, 250, 180, 90, '#7fa8a0', '#4f7a72');
      peak(150, 258, 200, 120, '#6f9a8a', '#3f6a5a');
      peak(300, 250, 190, 80, '#8fb0a0', '#5f8a7a');
      ground(ctx, 268, '#8fce8a', '#4f8a5f');
      // hard shadow
      ctx.fillStyle = 'rgba(47,58,74,.22)';
      ctx.beginPath(); ctx.moveTo(0, 296); ctx.lineTo(150, 280); ctx.lineTo(330, 306); ctx.lineTo(480, 286); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      // tree as cylinder + sphere
      ctx.fillStyle = '#5a3f2a'; ctx.fillRect(98, 190, 14, 102);
      for (const [x, y, rr, c1, c2] of [[104, 176, 38, '#8fce8a', '#4f8a5f'], [80, 200, 24, '#7fbe7a', '#3f7a4f'], [130, 202, 26, '#7fbe7a', '#3f7a4f']]) {
        const g = ctx.createRadialGradient(x - rr * .3, y - rr * .4, 3, x, y, rr);
        g.addColorStop(0, c1); g.addColorStop(.65, c1); g.addColorStop(.66, c2); g.addColorStop(1, c2);
        ctx.fillStyle = g; circle(ctx, x, y, rr); ctx.fill();
        ctx.strokeStyle = '#2f3a4a'; ctx.lineWidth = 2; circle(ctx, x, y, rr); ctx.stroke();
      }
      cat(ctx, 266, 300, 1.1, '#f2ece0', '#2f3a4a', { outline: '#2f3a4a', line: 2.4, chest: '#e8d0b0', nose: '#e88a8a' });
      // rim light
      ctx.strokeStyle = 'rgba(255,246,220,.8)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(266, 258, 20, -2.3, -.2); ctx.stroke();
      // hard shadow under cat
      ctx.fillStyle = 'rgba(47,58,74,.30)';
      ctx.beginPath(); ctx.ellipse(266, 302, 34, 7, 0, 0, 6.3); ctx.fill();
      frame(ctx, 'rgba(47,58,74,.25)', 10, 1);
    }
  });

  add({
    id: 'pixar', name: '软光 3D', en: 'SOFT 3D / PIXAR',
    family: 'three',
    blurb: '柔和全局光、圆润造型、浅景深。温暖、电影感，成本最高。',
    tags: ['合家欢', '电影感', '高成本'],
    palette: ['#f2c9a0', '#e8a87a', '#8fb8c8', '#f6e8d0', '#5f8a6a', '#3a4a5a'],
    spec: [['光照', '柔和三点光 + 环境光'], ['材质', '次表面散射 / 软高光'], ['成本', '最高 · 建模与渲染'], ['适配', '合家欢 / 冒险 / 叙事']],
    refs: ['Kena: Bridge of Spirits', 'Ratchet & Clank'],
    fit: ['冒险', '叙事', '合家欢'],
    note: '软光 3D 的可爱来自<b>比例和边缘光</b>：头大、眼大、轮廓有一圈暖光。别用纯黑阴影，暗部加环境色。',
    poster(ctx) {
      // blurred background
      ctx.save();
      ctx.filter = 'blur(4px)';
      sky(ctx, '#8fb8c8', '#c8d8d8', '#e8d8b8');
      moon(ctx, 360, 84, 40, '#f6e8d0', '#f2c9a0');
      ridge(ctx, 220, 54, '#6f9a8a', 6, 320);
      ctx.restore();
      // soft ground
      ground(ctx, 250, '#8fbf7a', '#5f8a5a');
      // tree
      ctx.fillStyle = '#7a4f3a'; roundRect(ctx, 96, 180, 18, 112, 8); ctx.fill();
      for (const [x, y, rr] of [[104, 160, 42], [76, 188, 28], [134, 190, 30]]) {
        const g = ctx.createRadialGradient(x - rr * .4, y - rr * .5, 3, x, y, rr);
        g.addColorStop(0, '#b8e0a0'); g.addColorStop(.7, '#8fbf7a'); g.addColorStop(1, '#5f8a5a');
        ctx.fillStyle = g; circle(ctx, x, y, rr); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.beginPath(); ctx.ellipse(x - rr * .35, y - rr * .45, rr * .3, rr * .16, -.6, 0, 6.3); ctx.fill();
      }
      // cat soft
      const body = ctx.createRadialGradient(252, 258, 4, 266, 290, 42);
      body.addColorStop(0, '#fff4e2'); body.addColorStop(.6, '#f2c9a0'); body.addColorStop(1, '#c98a6a');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(266, 286, 34, 30, 0, 0, 6.3); ctx.fill();
      const head = ctx.createRadialGradient(252, 238, 3, 266, 252, 28);
      head.addColorStop(0, '#fff8ee'); head.addColorStop(.7, '#f2d0b0'); head.addColorStop(1, '#c98a6a');
      ctx.fillStyle = head; circle(ctx, 266, 248, 24); ctx.fill();
      ctx.fillStyle = '#e8b090';
      ctx.beginPath(); ctx.moveTo(248, 234); ctx.lineTo(246, 212); ctx.lineTo(262, 226); ctx.fill();
      ctx.beginPath(); ctx.moveTo(280, 226); ctx.lineTo(290, 210); ctx.lineTo(288, 236); ctx.fill();
      ctx.strokeStyle = '#c98a6a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(294, 290); ctx.quadraticCurveTo(322, 280, 314, 252); ctx.stroke();
      ctx.fillStyle = '#3a4a5a';
      circle(ctx, 258, 248, 3); ctx.fill(); circle(ctx, 274, 248, 3); ctx.fill();
      ctx.fillStyle = '#e88a8a'; circle(ctx, 266, 256, 3); ctx.fill();
      // rim light
      ctx.strokeStyle = 'rgba(255,240,210,.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(266, 248, 24, -2.2, -.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(266, 286, 34, -2.2, -.2); ctx.stroke();
      // soft shadow
      ctx.fillStyle = 'rgba(60,70,60,.25)';
      ctx.beginPath(); ctx.ellipse(266, 312, 46, 8, 0, 0, 6.3); ctx.fill();
      // foreground grass blur
      ctx.save(); ctx.filter = 'blur(2px)';
      ctx.strokeStyle = 'rgba(79,138,95,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(i * 28, 320); ctx.lineTo(i * 28 + 6, 300 - (i % 3) * 8); ctx.stroke(); }
      ctx.restore();
    }
  });

  add({
    id: 'toy', name: '塑料玩具', en: 'GLOSSY TOY',
    family: 'three',
    blurb: '高光塑料、圆角、饱和色。像刚从盒子里拿出来的手办。',
    tags: ['休闲', '儿童', '中成本'],
    palette: ['#f2e8d8', '#e84a5a', '#f2c84a', '#4a8ad9', '#5fbf8a', '#2a2a32'],
    spec: [['材质', '高光塑料 / 橡胶'], ['色盘', '番茄红 + 黄 + 蓝'], ['成本', '中 · 高光与阴影'], ['适配', '休闲 / 儿童 / 派对']],
    refs: ['LittleBigPlanet', 'Toy Story 3'],
    fit: ['休闲', '儿童', '派对'],
    note: '玩具感靠<b>高光位置和圆角</b>：每个物体一个锐利白点高光，边缘加 2px 亮边，阴影柔但不黑。',
    poster(ctx) {
      sky(ctx, '#f2e8d8', '#f6efe2', '#e8d8c0');
      // backdrop arc
      ctx.fillStyle = '#f2c84a'; circle(ctx, 360, 90, 44); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; circle(ctx, 348, 78, 14); ctx.fill();
      // floor
      ctx.fillStyle = '#4a8ad9'; ctx.fillRect(0, 252, W, 68);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 252, W, 4);
      // hills as toy blocks
      const block = (x, y, w, h, c1, c2) => {
        ctx.fillStyle = c1; roundRect(ctx, x, y, w, h, 10); ctx.fill();
        ctx.fillStyle = c2; roundRect(ctx, x + 5, y + 5, w - 10, h * .45, 8); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; roundRect(ctx, x + 8, y + 8, w * .3, 5, 3); ctx.fill();
      };
      block(40, 200, 150, 70, '#5fbf8a', '#4aa87a');
      block(150, 220, 190, 60, '#5fbf8a', '#4aa87a');
      block(300, 210, 160, 70, '#5fbf8a', '#4aa87a');
      // tree as toy
      ctx.fillStyle = '#8a5a3a'; roundRect(ctx, 100, 170, 16, 100, 8); ctx.fill();
      ctx.fillStyle = '#5fbf8a';
      for (const [x, y, rr] of [[108, 150, 40], [80, 178, 26], [136, 178, 28]]) {
        circle(ctx, x, y, rr); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; circle(ctx, x - rr * .35, y - rr * .4, rr * .2); ctx.fill();
        ctx.fillStyle = '#5fbf8a';
      }
      // cat toy
      const c1 = '#e84a5a', c2 = '#b82a3a';
      ctx.fillStyle = c1; roundRect(ctx, 244, 252, 44, 50, 22); ctx.fill();
      ctx.fillStyle = c2; roundRect(ctx, 244, 278, 44, 24, 18); ctx.fill();
      ctx.fillStyle = c1; circle(ctx, 266, 248, 24); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; circle(ctx, 256, 238, 7); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.moveTo(248, 234); ctx.lineTo(246, 212); ctx.lineTo(262, 224); ctx.fill();
      ctx.beginPath(); ctx.moveTo(280, 224); ctx.lineTo(290, 212); ctx.lineTo(288, 236); ctx.fill();
      ctx.fillStyle = '#2a2a32';
      circle(ctx, 258, 248, 3); ctx.fill(); circle(ctx, 274, 248, 3); ctx.fill();
      // shiny highlights
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      circle(ctx, 252, 230, 3); ctx.fill();
      circle(ctx, 252, 270, 3); ctx.fill();
      // shadow
      ctx.fillStyle = 'rgba(30,40,60,.22)';
      ctx.beginPath(); ctx.ellipse(266, 306, 42, 8, 0, 0, 6.3); ctx.fill();
      frame(ctx, 'rgba(42,42,50,.25)', 10, 2);
    }
  });

  add({
    id: 'glass', name: '玻璃透明', en: 'GLASS / REFRACTION',
    family: 'three',
    blurb: '透明材质、折射色散、边缘高光。干净、未来感，难在可读性。',
    tags: ['未来', '解谜', '高成本'],
    palette: ['#0a1020', '#1f3a5a', '#5fa8d9', '#b8e8f2', '#f2d98a', '#ffffff'],
    spec: [['材质', '透明 / 折射 / 边缘光'], ['色盘', '深蓝 + 青 + 暖金'], ['成本', '高 · 多层混合'], ['适配', '未来 / 解谜 / 音乐']],
    refs: ['ABZ\u00db', 'Tetris Effect'],
    fit: ['解谜', '音游', '科幻'],
    note: '玻璃的可读性靠<b>边缘</b>：透明面里只画轮廓和折射色带，主体用一两块实色压住。全透明会糊成一团。',
    poster(ctx) {
      sky(ctx, '#0a1020', '#122a44', '#050810');
      // glow
      const g = ctx.createRadialGradient(360, 90, 10, 360, 90, 180);
      g.addColorStop(0, 'rgba(95,168,217,.35)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // translucent panels
      const pane = (pts, c, a) => {
        ctx.save();
        ctx.fillStyle = rgba(c, a);
        ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(184,232,242,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.30)';
        ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
        ctx.clip();
        ctx.fillRect(0, 0, W, 12);
        ctx.restore();
      };
      pane([[40, 40], [200, 20], [220, 240], [40, 280]], '#5fa8d9', .18);
      pane([[260, 20], [430, 50], [420, 260], [250, 240]], '#b8e8f2', .14);
      pane([[180, 120], [330, 100], [340, 300], [170, 310]], '#5fa8d9', .16);
      // moon glass disc
      ctx.strokeStyle = 'rgba(242,217,138,.8)'; ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(242,217,138,.18)'; circle(ctx, 360, 90, 40); ctx.fill(); ctx.stroke();
      circle(ctx, 360, 90, 30); ctx.stroke();
      // ground
      ctx.fillStyle = 'rgba(31,58,90,.55)'; ctx.fillRect(0, 270, W, 50);
      ctx.strokeStyle = 'rgba(184,232,242,.25)'; ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(0, 276 + i * 6); ctx.lineTo(W, 274 + i * 6); ctx.stroke(); }
      // glass cat
      ctx.save();
      ctx.strokeStyle = 'rgba(184,232,242,.9)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(184,232,242,.10)';
      ctx.beginPath();
      ctx.moveTo(244, 300); ctx.lineTo(240, 258); ctx.quadraticCurveTo(240, 244, 252, 240);
      ctx.lineTo(248, 226); ctx.lineTo(258, 234); ctx.quadraticCurveTo(266, 232, 274, 234);
      ctx.lineTo(284, 226); ctx.lineTo(280, 242); ctx.quadraticCurveTo(292, 248, 288, 262);
      ctx.lineTo(284, 300); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(284, 290); ctx.quadraticCurveTo(312, 284, 304, 258); ctx.stroke();
      ctx.fillStyle = 'rgba(242,217,138,.8)'; circle(ctx, 252, 252, 2); ctx.fill(); circle(ctx, 268, 252, 2); ctx.fill();
      ctx.restore();
      // caustics
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = 'rgba(184,232,242,.18)'; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.moveTo(220 + i * 20, 320); ctx.quadraticCurveTo(260 + i * 12, 280, 300 + i * 8, 320); ctx.stroke();
      }
      ctx.restore();
      vignette(ctx, .45);
    }
  });

  add({
    id: 'diorama', name: '微缩模型', en: 'MINIATURE DIORAMA',
    family: 'three',
    blurb: '小岛、圆台、浅景深。像摆在桌上的精致模型，适合解谜与叙事。',
    tags: ['解谜', '叙事', '中成本'],
    palette: ['#f2e8d8', '#d9c8a8', '#8fbf9a', '#4f7a5a', '#e8a07a', '#3a4a5a'],
    spec: [['结构', '圆台 + 微缩场景'], ['视觉', '移轴模糊 / 俯拍'], ['成本', '中 · 光影与景深'], ['适配', '解谜 / 叙事 / 收集']],
    refs: ['The Gardens Between', 'Monument Valley'],
    fit: ['解谜', '叙事', '收集'],
    note: '微缩感靠<b>景深和比例线索</b>：前景草要夸大，背景虚化，圆台边缘留厚度。没有浅景深，就只是小人国。',
    poster(ctx) {
      sky(ctx, '#f2e8d8', '#e8dcc8', '#d8c8b0');
      // soft glow
      const g = ctx.createRadialGradient(240, 160, 30, 240, 160, 300);
      g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // base
      ctx.fillStyle = '#b89a7a';
      ctx.beginPath(); ctx.ellipse(240, 272, 170, 34, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#d9c8a8';
      ctx.beginPath(); ctx.ellipse(240, 264, 166, 30, 0, 0, 6.3); ctx.fill();
      // island top
      ctx.fillStyle = '#8fbf9a';
      ctx.beginPath(); ctx.ellipse(240, 248, 150, 38, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#6fa87a';
      ctx.beginPath(); ctx.ellipse(240, 254, 140, 28, 0, 0, 6.3); ctx.fill();
      // hill
      ctx.fillStyle = '#5f8a6a';
      ctx.beginPath(); ctx.ellipse(190, 238, 80, 34, -.1, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#4f7a5a';
      ctx.beginPath(); ctx.ellipse(190, 244, 74, 26, -.1, 0, 6.3); ctx.fill();
      // tree
      ctx.fillStyle = '#6a4a32'; ctx.fillRect(178, 190, 8, 48);
      ctx.fillStyle = '#4f8a5f';
      for (const [x, y, rr] of [[182, 180, 26], [164, 198, 16], [200, 198, 18]]) { circle(ctx, x, y, rr); ctx.fill(); }
      ctx.fillStyle = 'rgba(160,210,160,.5)'; circle(ctx, 176, 174, 10); ctx.fill();
      // tiny cat
      cat(ctx, 280, 258, .62, '#f2ece0', '#3a4a5a', { eye: '#3a4a5a', eyeR: 1.6, nose: '#e8a07a' });
      // tiny house
      ctx.fillStyle = '#e8a07a'; ctx.fillRect(320, 228, 30, 22);
      ctx.fillStyle = '#b86a4a';
      ctx.beginPath(); ctx.moveTo(315, 228); ctx.lineTo(335, 210); ctx.lineTo(355, 228); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2e8d8'; ctx.fillRect(330, 238, 8, 12);
      // rim light on base
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(240, 248, 150, 38, 0, 3.4, 6.0); ctx.stroke();
      // tilt-shift blur bands
      const off = document.createElement('canvas');
      off.width = W; off.height = H;
      off.getContext('2d').drawImage(ctx.canvas, 0, 0);
      ctx.save();
      ctx.filter = 'blur(4px)';
      ctx.beginPath(); ctx.rect(0, 0, W, 110); ctx.clip();
      ctx.drawImage(off, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.filter = 'blur(4px)';
      ctx.beginPath(); ctx.rect(0, 280, W, 40); ctx.clip();
      ctx.drawImage(off, 0, 0);
      ctx.restore();
      grain(ctx, 73, .03, 240);
    }
  });

  add({
    id: 'wireframe', name: '线框 3D', en: 'WIREFRAME',
    family: 'three',
    blurb: '只有线，没有面。像早期 3D 或工程图，冷峻、未来。',
    tags: ['科幻', '解谜', '低成本'],
    palette: ['#050a12', '#0f2a3a', '#5ff2ff', '#ff4fa3', '#f2d98a', '#a8e8f2'],
    spec: [['渲染', '线框 / 透视网格'], ['色盘', '黑底 + 青 + 品红'], ['成本', '低 · 纯线'], ['适配', '科幻 / 解谜 / 音乐']],
    refs: ['Rez Infinite', 'Battlezone'],
    fit: ['科幻', '音游', '解谜'],
    note: '线框的可读性靠<b>密度控制</b>：近处线密、远处线稀，重要轮廓加粗。全屏同密度会变成一团网。',
    poster(ctx) {
      paper(ctx, '#050a12');
      // perspective grid
      ctx.strokeStyle = 'rgba(95,242,255,.30)'; ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath(); ctx.moveTo(240 + i * 6, 180); ctx.lineTo(240 + i * 60, 320); ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const y = 180 + Math.pow(i / 9, 1.7) * 140;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      // terrain wire
      ctx.strokeStyle = 'rgba(95,242,255,.8)'; ctx.lineWidth = 1.4;
      for (let z = 0; z < 8; z++) {
        ctx.beginPath();
        for (let x = 0; x <= 24; x++) {
          const px = 30 + x * 18;
          const py = 214 - Math.abs(Math.sin(x * .5 + z * .8)) * 26 + z * 9;
          x ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      for (let x = 0; x <= 24; x += 3) {
        ctx.beginPath();
        for (let z = 0; z < 8; z++) {
          const px = 30 + x * 18;
          const py = 214 - Math.abs(Math.sin(x * .5 + z * .8)) * 26 + z * 9;
          z ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      // wire moon
      ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 1.4;
      circle(ctx, 360, 84, 34); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(360, 84, 34, 34 * Math.cos(i / 4 * 1.2), 0, 0, 6.3); ctx.stroke(); }
      // wire tree
      ctx.strokeStyle = '#5ff2ff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.lineTo(104, 180); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.3;
        ctx.beginPath(); ctx.moveTo(104, 200); ctx.lineTo(104 + Math.cos(a) * 38, 170 + Math.sin(a) * 30); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(104, 166, 34, 30, 0, 0, 6.3); ctx.stroke();
      }
      // wire cat
      ctx.strokeStyle = '#ff4fa3'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(248, 300); ctx.lineTo(244, 260); ctx.lineTo(252, 246); ctx.lineTo(248, 232);
      ctx.lineTo(258, 240); ctx.lineTo(268, 232); ctx.lineTo(276, 240); ctx.lineTo(284, 232);
      ctx.lineTo(280, 248); ctx.lineTo(286, 262); ctx.lineTo(282, 300); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(282, 292); ctx.quadraticCurveTo(306, 286, 300, 264); ctx.stroke();
      // glowing nodes
      ctx.fillStyle = '#5ff2ff';
      for (const [x, y] of [[104, 180], [104, 166], [248, 232], [280, 232], [300, 264]]) { circle(ctx, x, y, 2.2); ctx.fill(); }
      text(ctx, 'WIRE / 1024', 24, 28, { size: 9, mono: true, color: 'rgba(95,242,255,.7)', spacing: 1.4 });
      text(ctx, 'Z-DEPTH OK', W - 24, 28, { size: 9, mono: true, color: 'rgba(255,79,163,.7)', align: 'right' });
      scanlines(ctx, 3, .12);
    }
  });

  add({
    id: 'realistic', name: '写实电影感', en: 'CINEMATIC REALISM',
    family: 'three',
    blurb: '真实光照、大气透视、浅景深、颗粒。像电影截图，成本最高。',
    tags: ['电影感', '3A', '极高成本'],
    palette: ['#2a3a4a', '#5a6a6a', '#a8a090', '#e8c89a', '#7a8a6a', '#1a2028'],
    spec: [['光照', '物理光照 + 大气'], ['后期', '景深 / 颗粒 / 色调'], ['成本', '极高 · 美术与渲染'], ['适配', '3A / 叙事 / 开放世界']],
    refs: ['Red Dead Redemption 2', 'Call of Duty'],
    fit: ['3A', '叙事', '开放世界'],
    note: '写实不是“贴图更细”，是<b>光和空气</b>：远景降对比、加蓝灰雾，近景保留暖色。手机竖屏要砍细节，先保剪影和光。',
    poster(ctx) {
      // sky
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#243444'); g.addColorStop(.45, '#6a7a7a'); g.addColorStop(.7, '#c8b090'); g.addColorStop(1, '#4a4a3a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // sun haze
      const sg = ctx.createRadialGradient(360, 120, 10, 360, 120, 180);
      sg.addColorStop(0, 'rgba(255,220,160,.85)'); sg.addColorStop(.4, 'rgba(240,190,130,.25)'); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      // far ridge with haze
      ctx.fillStyle = 'rgba(90,110,120,.55)';
      ctx.beginPath(); ctx.moveTo(0, 230); ctx.lineTo(80, 170); ctx.lineTo(160, 224); ctx.lineTo(260, 180); ctx.lineTo(350, 228); ctx.lineTo(430, 190); ctx.lineTo(480, 224); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = 'rgba(70,85,75,.75)';
      ctx.beginPath(); ctx.moveTo(0, 258); ctx.lineTo(70, 216); ctx.lineTo(150, 262); ctx.lineTo(250, 226); ctx.lineTo(340, 266); ctx.lineTo(430, 230); ctx.lineTo(480, 260); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      // ground
      const gg = ctx.createLinearGradient(0, 262, 0, H);
      gg.addColorStop(0, '#5a6a4a'); gg.addColorStop(1, '#2a3028');
      ctx.fillStyle = gg; ctx.fillRect(0, 262, W, H - 262);
      // detailed tree
      ctx.strokeStyle = '#2a2018'; ctx.lineCap = 'round';
      const r = rng(5);
      const branch = (x, y, a, len, w, depth) => {
        if (depth <= 0) return;
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
        branch(x2, y2, a - .35 - r() * .2, len * .68, w * .65, depth - 1);
        branch(x2, y2, a + .3 + r() * .2, len * .66, w * .62, depth - 1);
      };
      branch(108, 292, -1.57, 74, 11, 5);
      ctx.fillStyle = 'rgba(50,80,50,.55)';
      for (let i = 0; i < 70; i++) {
        const a = r() * 6.3, rad = r() * 62;
        circle(ctx, 108 + Math.cos(a) * rad, 150 + Math.sin(a) * rad * .8, 3 + r() * 6); ctx.fill();
      }
      // cat with rim light
      cat(ctx, 266, 300, 1.1, '#1a1814', '#0a0a08', { eye: '#e8c89a', eyeR: 1.8 });
      ctx.strokeStyle = 'rgba(255,220,160,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(266, 258, 21, -2.1, -.3); ctx.stroke();
      // atmospheric dust
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(255,220,160,${r() * .10})`;
        circle(ctx, r() * W, 120 + r() * 160, .8 + r() * 2); ctx.fill();
      }
      ctx.restore();
      // letterbox + grain
      ctx.fillStyle = '#0a0a08'; ctx.fillRect(0, 0, W, 22); ctx.fillRect(0, H - 22, W, 22);
      grain(ctx, 79, .07, 420);
      vignette(ctx, .35);
    }
  });
})();
