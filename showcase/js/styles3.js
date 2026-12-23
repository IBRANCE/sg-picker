/* Art-style catalog, part 3: style waves + regional crafts; families and ordering. */
(function () {
  const SG = window.SG;
  const { clamp, roundRect, circle, text, rng } = SG;
  const A = SG.art;
  const W = A.W, H = A.H;
  const { rgba, paper, grain, sky, moon, ridge, ground, tree, cat, birds, frame, jitter, hatch, lowres, posterize, duotone, dither, halftone, scanlines, vignette } = A;
  const STYLES = SG.styles;
  const add = (s) => STYLES.push(s);

  /* ============================================================ style waves */
  add({
    id: 'cyberpunk', name: '赛博朋克', en: 'CYBERPUNK',
    family: 'wave',
    blurb: '高密度霓虹、雨夜、广告牌、湿地面反光。高科技，低生活。',
    tags: ['科幻', '动作', '中高成本'],
    palette: ['#070912', '#1a1030', '#ff2e88', '#5ff2ff', '#f2c84a', '#7a4fff'],
    spec: [['光照', '霓虹 + 湿面反射'], ['色盘', '品红 / 青 / 紫'], ['成本', '中高 · 发光与反射'], ['适配', '动作 / 跑酷 / 叙事']],
    refs: ['Cyberpunk 2077', 'Ghostrunner', 'Stray'],
    fit: ['动作', '跑酷', '叙事'],
    note: '赛博朋克不是“紫色加霓虹”，是<b>信息密度</b>：招牌、管道、雨、反光都要有。手机上砍到 3 层：天际线、霓虹、湿地反光。',
    poster(ctx) {
      sky(ctx, '#070912', '#160c28', '#0a0714');
      // distant towers
      const r = rng(7);
      ctx.fillStyle = '#120a24';
      for (let i = 0; i < 26; i++) {
        const x = i * 20 - 10, w = 12 + r() * 16, h = 40 + r() * 120;
        ctx.fillRect(x, 230 - h, w, h + 10);
      }
      ctx.fillStyle = 'rgba(95,242,255,.18)';
      for (let i = 0; i < 26; i++) {
        const x = i * 20 - 10, w = 12 + r() * 16, h = 40 + r() * 120;
        for (let y = 240 - h; y < 230; y += 8) if (r() > .55) ctx.fillRect(x + 3, y, 2, 2);
      }
      // neon signs
      const sign = (x, y, w, h, c) => {
        ctx.save();
        ctx.shadowColor = c; ctx.shadowBlur = 14;
        ctx.strokeStyle = c; ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = rgba(c, .18); ctx.fillRect(x, y, w, h);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = rgba(c, .7);
          ctx.fillRect(x + 4 + (i % 2) * (w / 2), y + 4 + Math.floor(i / 2) * (h / 2), w / 2 - 6, h / 2 - 6);
        }
        ctx.restore();
      };
      sign(34, 126, 46, 64, '#ff2e88');
      sign(96, 158, 34, 36, '#5ff2ff');
      sign(390, 118, 56, 46, '#f2c84a');
      // moon
      ctx.save();
      ctx.shadowColor = '#ff2e88'; ctx.shadowBlur = 22;
      ctx.fillStyle = '#ffd9e8'; circle(ctx, 356, 76, 26); ctx.fill();
      ctx.restore();
      // wet ground
      ctx.fillStyle = '#0a0a16'; ctx.fillRect(0, 254, W, 66);
      const g = ctx.createLinearGradient(0, 254, 0, 320);
      g.addColorStop(0, 'rgba(255,46,136,.20)'); g.addColorStop(1, 'rgba(95,242,255,.06)');
      ctx.fillStyle = g; ctx.fillRect(0, 254, W, 66);
      // reflections
      for (const [x, c] of [[56, '#ff2e88'], [112, '#5ff2ff'], [416, '#f2c84a'], [356, '#ff2e88']]) {
        ctx.save();
        ctx.globalAlpha = .28;
        ctx.fillStyle = c;
        for (let i = 0; i < 6; i++) ctx.fillRect(x - 10 + i * 3, 258 + i * 7, 22 - i * 2, 2);
        ctx.restore();
      }
      // rain
      ctx.strokeStyle = 'rgba(180,220,255,.18)'; ctx.lineWidth = 1;
      for (let i = 0; i < 50; i++) {
        const x = r() * W, y = r() * 260;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); ctx.stroke();
      }
      // cat silhouette with glowing eye
      cat(ctx, 266, 300, 1.12, '#05060a', '#05060a', { eye: '#5ff2ff', eyeR: 2 });
      ctx.save();
      ctx.shadowColor = '#5ff2ff'; ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(95,242,255,.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(266, 248, 24, -2.3, -.2); ctx.stroke();
      ctx.restore();
      // tree neon
      ctx.save();
      ctx.shadowColor = '#7a4fff'; ctx.shadowBlur = 12;
      ctx.strokeStyle = 'rgba(122,79,255,.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(96, 292); ctx.lineTo(96, 210); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(96, 190, 26 + i * 8, 0, 6.3); ctx.stroke(); }
      ctx.restore();
      // holo UI
      ctx.strokeStyle = 'rgba(95,242,255,.5)'; ctx.lineWidth = 1;
      ctx.strokeRect(20, 20, 90, 30);
      text(ctx, 'NEO / 2087', 28, 36, { size: 8, mono: true, color: 'rgba(95,242,255,.8)', spacing: 1.2 });
      text(ctx, 'SIGNAL', 456, 306, { size: 8, mono: true, color: 'rgba(255,46,136,.7)', align: 'right', spacing: 1.4 });
      vignette(ctx, .4);
    }
  });

  add({
    id: 'steampunk', name: '蒸汽朋克', en: 'STEAMPUNK',
    family: 'wave',
    blurb: '黄铜、齿轮、蒸汽、维多利亚边框。旧工业的浪漫，暖褐主调。',
    tags: ['冒险', '解谜', '中成本'],
    palette: ['#2a1f18', '#5a4028', '#a87a3a', '#d9b06a', '#7a5a3a', '#e8d8b0'],
    spec: [['材质', '黄铜 / 皮革 / 蒸汽'], ['色盘', '棕 + 金 + 暗绿'], ['成本', '中 · 齿轮与纹理'], ['适配', '冒险 / 解谜 / 卡牌']],
    refs: ['BioShock Infinite', 'Dishonored'],
    fit: ['冒险', '解谜', '卡牌'],
    note: '蒸汽朋克的质感靠<b>金属高光和做旧</b>：黄铜用两档金 + 暗边，齿轮要有厚度和锈。别只加齿轮贴图，结构要合理。',
    poster(ctx) {
      paper(ctx, '#2a1f18');
      const brass = ctx.createLinearGradient(0, 0, W, H);
      brass.addColorStop(0, '#a87a3a'); brass.addColorStop(.5, '#d9b06a'); brass.addColorStop(1, '#7a5a3a');
      // radial rays
      ctx.save();
      ctx.translate(240, 170);
      for (let i = 0; i < 18; i++) {
        ctx.rotate(Math.PI / 9);
        ctx.fillStyle = i % 2 ? 'rgba(217,176,106,.06)' : 'rgba(42,31,24,.12)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(600, -30); ctx.lineTo(600, 30); ctx.fill();
      }
      ctx.restore();
      // large gear
      const gear = (x, y, r, teeth, color) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        for (let i = 0; i < teeth; i++) {
          ctx.save(); ctx.rotate(i / teeth * 6.3);
          ctx.fillRect(-6, -r - 8, 12, 16);
          ctx.restore();
        }
        circle(ctx, 0, 0, r); ctx.fill();
        ctx.fillStyle = '#2a1f18'; circle(ctx, 0, 0, r * .42); ctx.fill();
        ctx.strokeStyle = 'rgba(232,216,176,.25)'; ctx.lineWidth = 3; circle(ctx, 0, 0, r * .7); ctx.stroke();
        ctx.restore();
      };
      gear(60, 90, 34, 12, '#a87a3a');
      gear(420, 220, 46, 14, '#8a6a3a');
      // airship
      ctx.save();
      ctx.translate(330, 78);
      ctx.fillStyle = '#b89a6a';
      ctx.beginPath(); ctx.ellipse(0, 0, 55, 22, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#8a6a4a';
      ctx.beginPath(); ctx.ellipse(0, 0, 55, 10, 0, 0, 6.3); ctx.fill();
      ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 55, 22, 0, 0, 6.3); ctx.stroke();
      ctx.fillStyle = '#5a4028'; ctx.fillRect(-8, 18, 16, 12);
      ctx.fillStyle = '#c9a26a'; ctx.fillRect(-20, 32, 40, 6);
      ctx.restore();
      // moon brass ring
      ctx.strokeStyle = '#d9b06a'; ctx.lineWidth = 5; circle(ctx, 356, 84, 40); ctx.stroke();
      ctx.strokeStyle = 'rgba(42,31,24,.5)'; ctx.lineWidth = 2; circle(ctx, 356, 84, 40); ctx.stroke();
      ctx.fillStyle = 'rgba(217,176,106,.25)'; circle(ctx, 356, 84, 38); ctx.fill();
      // hills
      ctx.fillStyle = '#4a3524';
      ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(100, 210, 200, 252); ctx.quadraticCurveTo(300, 290, 400, 244); ctx.quadraticCurveTo(440, 230, 480, 250); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      ctx.fillStyle = '#3a2a1c';
      ctx.beginPath(); ctx.moveTo(0, 280); ctx.quadraticCurveTo(120, 250, 240, 282); ctx.quadraticCurveTo(360, 310, 480, 272); ctx.lineTo(480, 330); ctx.lineTo(0, 330); ctx.fill();
      // tree as brass pipes
      ctx.strokeStyle = '#a87a3a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.bezierCurveTo(96, 240, 118, 210, 106, 170); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(106, 220); ctx.quadraticCurveTo(80, 196, 78, 170); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(106, 210); ctx.quadraticCurveTo(136, 186, 146, 166); ctx.stroke();
      ctx.fillStyle = 'rgba(217,176,106,.20)';
      for (let i = 0; i < 4; i++) { circle(ctx, 82 + i * 16, 158 - (i % 2) * 12, 16); ctx.fill(); }
      // cat with goggles
      cat(ctx, 266, 300, 1.1, '#d9b06a', '#2a1f18', { outline: '#2a1f18', line: 2, chest: '#e8d8b0', nose: '#5a4028' });
      ctx.fillStyle = '#2a1f18'; roundRect(ctx, 250, 238, 32, 10, 5); ctx.fill();
      ctx.strokeStyle = '#d9b06a'; ctx.lineWidth = 1.2;
      circle(ctx, 258, 243, 4); ctx.stroke(); circle(ctx, 274, 243, 4); ctx.stroke();
      // frame
      ctx.strokeStyle = brass; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.strokeStyle = 'rgba(42,31,24,.7)'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, W - 36, H - 36);
      // rivets
      ctx.fillStyle = '#d9b06a';
      for (let i = 0; i < 12; i++) {
        circle(ctx, 22 + i * 40, 22, 2.4); ctx.fill();
        circle(ctx, 22 + i * 40, H - 22, 2.4); ctx.fill();
      }
      grain(ctx, 11, .05, 300);
    }
  });

  add({
    id: 'gothic', name: '哥特暗黑', en: 'GOTHIC',
    family: 'wave',
    blurb: '尖拱、红月、黑森林、石像鬼。庄重、压抑、宗教感。',
    tags: ['恐怖', '暗黑', '中成本'],
    palette: ['#0a0810', '#1a1424', '#3a2a4a', '#a82a3a', '#c9a24a', '#e8d8d0'],
    spec: [['结构', '尖拱 / 对称'], ['色盘', '黑紫 + 血红 + 烛金'], ['成本', '中 · 建筑与装饰'], ['适配', '恐怖 / 暗黑 / 叙事']],
    refs: ['Bloodborne', 'Hollow Knight', 'Blasphemous'],
    fit: ['恐怖', '叙事', '动作'],
    note: '哥特的压迫感靠<b>垂直线和黑</b>：尖拱、长柱、深黑，红色只出现在月亮和眼睛里。别把画面填满，留黑。',
    poster(ctx) {
      paper(ctx, '#0a0810');
      // cathedral arches
      ctx.fillStyle = '#140f1c';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 150;
        ctx.fillStyle = i === 1 ? '#1a1424' : '#120d1a';
        ctx.beginPath();
        ctx.moveTo(x, 320); ctx.lineTo(x, 120); ctx.quadraticCurveTo(x + 50, 40, x + 100, 120);
        ctx.lineTo(x + 100, 320); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,70,110,.25)'; ctx.lineWidth = 3; ctx.stroke();
      }
      // red moon
      ctx.save();
      ctx.shadowColor = '#a82a3a'; ctx.shadowBlur = 30;
      ctx.fillStyle = '#a82a3a'; circle(ctx, 360, 84, 34); ctx.fill();
      ctx.restore();
      // moon texture
      ctx.fillStyle = 'rgba(10,8,16,.25)';
      circle(ctx, 348, 76, 8); ctx.fill(); circle(ctx, 368, 96, 5); ctx.fill();
      // black spires
      ctx.fillStyle = '#050308';
      ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(0, 240); ctx.lineTo(40, 180); ctx.lineTo(70, 240);
      ctx.lineTo(110, 160); ctx.lineTo(150, 250); ctx.lineTo(200, 200); ctx.lineTo(250, 260);
      ctx.lineTo(300, 190); ctx.lineTo(350, 250); ctx.lineTo(400, 200); ctx.lineTo(440, 260); ctx.lineTo(480, 220); ctx.lineTo(480, 320); ctx.fill();
      // twisted tree
      ctx.strokeStyle = '#050308'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 300); ctx.bezierCurveTo(96, 240, 120, 210, 100, 160); ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const y = 170 + i * 18;
        ctx.beginPath(); ctx.moveTo(102, y); ctx.quadraticCurveTo(70 - i * 4, y - 20, 48 - i * 6, y - 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(102, y + 8); ctx.quadraticCurveTo(134 + i * 3, y - 12, 156 + i * 5, y + 2); ctx.stroke();
      }
      // cat with gold eyes
      cat(ctx, 266, 300, 1.1, '#050308', '#050308', { eye: '#c9a24a', eyeR: 2.2 });
      // ravens
      ctx.fillStyle = '#050308';
      for (let i = 0; i < 4; i++) {
        const x = 300 + i * 22, y = 150 - i * 12;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y - 6, x + 12, y); ctx.quadraticCurveTo(x + 6, y + 2, x, y); ctx.fill();
      }
      // candles
      for (let i = 0; i < 4; i++) {
        const x = 190 + i * 34;
        ctx.fillStyle = '#c9a24a'; ctx.fillRect(x, 280, 4, 20);
        ctx.fillStyle = 'rgba(242,200,120,.9)'; circle(ctx, x + 2, 276, 2.4); ctx.fill();
      }
      // frame
      ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, W - 12, H - 12);
      ctx.strokeStyle = 'rgba(201,162,74,.35)'; ctx.lineWidth = 1; ctx.strokeRect(14, 14, W - 28, H - 28);
      vignette(ctx, .5);
      grain(ctx, 3, .05, 320);
    }
  });

  add({
    id: 'wasteland', name: '废土', en: 'POST-APOCALYPTIC',
    family: 'wave',
    blurb: '沙尘、锈铁、断裂高速、褪色招牌。粗粝、苍凉，适合生存。',
    tags: ['生存', '开放世界', '中成本'],
    palette: ['#3a2a20', '#6a4a2a', '#b87a4a', '#d9b07a', '#8a6a4a', '#2a2018'],
    spec: [['色盘', '土黄 + 锈红 + 灰'], ['质感', '沙尘 / 锈 / 破损'], ['成本', '中 · 场景与贴图'], ['适配', '生存 / 开放世界 / 叙事']],
    refs: ['Fallout', 'Metro Exodus', 'Borderlands'],
    fit: ['生存', '开放世界', '射击'],
    note: '废土的“废”靠<b>不完整</b>：断墙、歪招牌、被沙埋一半的车。颜色统一压黄，红色只做危险提示。',
    poster(ctx) {
      sky(ctx, '#3a2a20', '#8a5a3a', '#d9a06a');
      // sun
      moon(ctx, 360, 90, 40, 'rgba(217,176,122,.9)', '#d9a06a');
      // dust haze
      ctx.fillStyle = 'rgba(217,160,106,.20)';
      ctx.fillRect(0, 70, W, 160);
      // ruined skyline
      ctx.fillStyle = '#2a2018';
      const r = rng(31);
      for (let i = 0; i < 12; i++) {
        const x = i * 42, w = 24 + r() * 20, h = 40 + r() * 90;
        ctx.fillRect(x, 230 - h, w, h);
        // broken top
        ctx.fillStyle = '#3a2a20';
        ctx.beginPath(); ctx.moveTo(x, 230 - h); ctx.lineTo(x + w * .4, 230 - h - 8); ctx.lineTo(x + w, 230 - h + 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a2018';
      }
      // highway sign
      ctx.save();
      ctx.translate(70, 196); ctx.rotate(-.06);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(0, 0, 90, 34);
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 86, 30);
      text(ctx, 'ROUTE 66', 8, 17, { size: 9, mono: true, color: 'rgba(232,216,176,.55)', spacing: 1 });
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(40, 34); ctx.lineTo(40, 76); ctx.stroke();
      ctx.restore();
      // ground
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(0, 250, W, 70);
      ctx.fillStyle = '#4a3420'; ctx.fillRect(0, 270, W, 50);
      // cracked road
      ctx.strokeStyle = 'rgba(217,176,122,.25)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const x = 20 + i * 60;
        ctx.beginPath(); ctx.moveTo(x, 320); ctx.lineTo(x + 20, 270); ctx.stroke();
      }
      // dead tree
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.lineTo(100, 210); ctx.lineTo(84, 178); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(100, 230); ctx.lineTo(76, 214); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(100, 216); ctx.lineTo(124, 196); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(84, 178); ctx.lineTo(72, 162); ctx.stroke();
      // scavenger cat
      cat(ctx, 266, 300, 1.1, '#d9b07a', '#2a2018', { outline: '#2a2018', line: 2, eye: '#f2c84a', eyeR: 1.8, nose: '#8a4a3a' });
      // scarf
      ctx.fillStyle = '#8a3a2a'; roundRect(ctx, 250, 270, 34, 8, 4); ctx.fill();
      ctx.fillStyle = '#a84a3a'; ctx.beginPath(); ctx.moveTo(282, 272); ctx.lineTo(310, 260); ctx.lineTo(306, 278); ctx.fill();
      // rust
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(138,74,42,${r() * .25})`;
        circle(ctx, r() * W, 260 + r() * 60, 1 + r() * 3); ctx.fill();
      }
      // dust particles
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(217,176,122,${r() * .25})`;
        ctx.fillRect(r() * W, r() * H, 1, 1);
      }
      vignette(ctx, .35);
    }
  });

  add({
    id: 'vaporwave', name: '蒸汽波', en: 'VAPORWAVE',
    family: 'wave',
    blurb: '粉色日落、网格、罗马柱、Windows 窗口。90 年代互联网的乡愁。',
    tags: ['音乐', '实验', '低成本'],
    palette: ['#ff71ce', '#b967ff', '#01cdfe', '#05ffa1', '#fffb96', '#2a1a4a'],
    spec: [['元素', '日落 / 网格 / 雕塑'], ['色盘', '粉 + 紫 + 青'], ['成本', '低 · 几何与渐变'], ['适配', '音游 / 叙事 / 实验']],
    refs: ['Broken Reality', 'Hypnospace Outlaw'],
    fit: ['音游', '叙事', '实验'],
    note: '蒸汽波是<b>拼贴怀旧</b>：低多边形雕塑、渐变日落、无限网格、旧 UI 窗口，四样凑齐就够。别加太多，会变成廉价霓虹。',
    poster(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2a1a4a'); g.addColorStop(.45, '#b967ff'); g.addColorStop(.7, '#ff71ce'); g.addColorStop(1, '#2a1a4a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // striped sun
      ctx.save();
      ctx.beginPath(); ctx.arc(240, 170, 74, 0, 6.3); ctx.clip();
      const sg = ctx.createLinearGradient(0, 90, 0, 250);
      sg.addColorStop(0, '#fffb96'); sg.addColorStop(.5, '#ff71ce'); sg.addColorStop(1, '#01cdfe');
      ctx.fillStyle = sg; ctx.fillRect(160, 90, 160, 160);
      ctx.fillStyle = '#2a1a4a';
      for (let i = 0; i < 6; i++) ctx.fillRect(160, 190 + i * 9, 160, 3 + i * .8);
      ctx.restore();
      // grid floor
      ctx.strokeStyle = 'rgba(1,205,254,.55)'; ctx.lineWidth = 1.2;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath(); ctx.moveTo(240 + i * 8, 238); ctx.lineTo(240 + i * 70, 320); ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const y = 238 + Math.pow(i / 8, 1.7) * 82;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      // palms
      const palm = (x, y, s) => {
        ctx.strokeStyle = '#1a1030'; ctx.lineWidth = 4 * s;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 6 * s, y - 40 * s, x - 2 * s, y - 80 * s); ctx.stroke();
        ctx.lineWidth = 3 * s;
        for (let i = 0; i < 6; i++) {
          const a = -2.6 + i * .55;
          ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 80 * s);
          ctx.quadraticCurveTo(x + Math.cos(a) * 30 * s, y - 80 * s + Math.sin(a) * 20 * s, x + Math.cos(a) * 48 * s, y - 66 * s + Math.sin(a) * 34 * s);
          ctx.stroke();
        }
      };
      palm(50, 300, 1);
      palm(438, 304, 1.1);
      // roman column / cat pedestal
      ctx.fillStyle = '#e8d8f0';
      ctx.fillRect(350, 200, 26, 60);
      ctx.fillRect(344, 196, 38, 8);
      ctx.fillRect(344, 258, 38, 8);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(120,90,140,.25)'; ctx.fillRect(354 + i * 5, 206, 2, 50); }
      // cat statue
      ctx.fillStyle = '#f2e8f0';
      cat(ctx, 363, 198, .7, '#f2e8f0', '#7a5a8a', { eye: '#b967ff', eyeR: 1.4 });
      // window
      ctx.fillStyle = 'rgba(20,20,40,.35)'; ctx.fillRect(20, 20, 150, 54);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.strokeRect(20, 20, 150, 54);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(20, 20, 150, 8);
      text(ctx, 'aesthetic.exe', 26, 38, { size: 8, mono: true, color: 'rgba(255,255,255,.75)' });
      text(ctx, '▓▒░ 1995 ░▒▓', 26, 58, { size: 8, mono: true, color: 'rgba(255,255,255,.45)' });
      // glitch line
      ctx.fillStyle = 'rgba(1,205,254,.25)'; ctx.fillRect(0, 232, W, 2);
      scanlines(ctx, 3, .10);
    }
  });

  add({
    id: 'glitch', name: '故障艺术', en: 'GLITCH ART',
    family: 'wave',
    blurb: 'RGB 错位、切片、数据损坏。像信号被撕开，适合科幻与音乐。',
    tags: ['科幻', '音乐', '低成本'],
    palette: ['#0a0a12', '#ff2e88', '#01cdfe', '#f2ff00', '#7a4fff', '#ffffff'],
    spec: [['技法', '通道错位 + 切片'], ['色盘', '黑底 + 荧光三色'], ['成本', '低 · 后处理'], ['适配', '音游 / 科幻 / 恐怖']],
    refs: ['Superliminal', '音乐可视化'],
    fit: ['音游', '科幻', '实验'],
    note: '故障要<b>克制</b>：主体仍然可读，只在边缘和转场加错位。全屏都坏，就不是风格，是 bug。',
    poster(ctx) {
      // base scene
      sky(ctx, '#0a0a12', '#1a1a2a', '#0a0a12');
      moon(ctx, 360, 84, 34, '#f2ff00', '#f2ff00');
      ridge(ctx, 220, 50, '#2a2a3a', 6, 320);
      ground(ctx, 264, '#1a1a2a', '#05050a');
      tree(ctx, 104, 292, 1, '#3a3a4a', '#2a3a3a', '#1a2a2a', {});
      cat(ctx, 266, 300, 1.05, '#d8d8e8', '#0a0a12', { eye: '#ff2e88', eyeR: 2 });
      // snapshot
      const off = document.createElement('canvas');
      off.width = W; off.height = H;
      off.getContext('2d').drawImage(ctx.canvas, 0, 0);
      const tint = (color, dx, dy, op) => {
        const tmp = document.createElement('canvas');
        tmp.width = W; tmp.height = H;
        const t = tmp.getContext('2d');
        t.drawImage(off, 0, 0);
        t.globalCompositeOperation = 'multiply';
        t.fillStyle = color; t.fillRect(0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = op;
        ctx.drawImage(tmp, dx, dy);
        ctx.restore();
      };
      ctx.save();
      ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      tint('#ff2e88', -5, 0, .55);
      tint('#01cdfe', 5, 0, .55);
      tint('#ffffff', 0, 0, .35);
      // slice displacement
      const r = rng(13);
      for (let i = 0; i < 9; i++) {
        const y = 40 + r() * 240, h = 3 + r() * 14, dx = (r() - .5) * 30;
        ctx.drawImage(off, 0, y, W, h, dx, y, W, h);
      }
      // pixel blocks
      for (let i = 0; i < 16; i++) {
        const x = r() * W, y = r() * H, s = 4 + r() * 16;
        ctx.fillStyle = ['#ff2e88', '#01cdfe', '#f2ff00'][i % 3];
        ctx.globalAlpha = .5;
        ctx.fillRect(x, y, s, s * .5);
      }
      ctx.globalAlpha = 1;
      // error text
      text(ctx, 'SIGNAL_LOST', 24, 28, { size: 9, mono: true, color: '#ff2e88', spacing: 1.6 });
      text(ctx, '0x00F3', W - 24, 28, { size: 9, mono: true, color: '#01cdfe', align: 'right' });
      scanlines(ctx, 2, .18);
    }
  });

  add({
    id: 'opart', name: '欧普艺术', en: 'OP ART',
    family: 'wave',
    blurb: '黑白波纹、视错觉、棋盘扭曲。看久了会动，适合解谜与音乐。',
    tags: ['视错觉', '解谜', '超低成本'],
    palette: ['#0a0a0a', '#f2f2ea', '#d94a3a'],
    spec: [['元素', '黑白条纹 / 扭曲网格'], ['色盘', '黑 + 白 + 一点红'], ['成本', '超低 · 程序生成'], ['适配', '解谜 / 音游 / 实验']],
    refs: ['Monument Valley', 'Fez'],
    fit: ['解谜', '音游', '实验'],
    note: '欧普艺术靠<b>频率和相位</b>：条纹间距一变，视觉就动。手机上注意摩尔纹，线宽至少 2px。',
    poster(ctx) {
      paper(ctx, '#f2f2ea');
      // wavy bands
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        const baseY = i * 14;
        for (let x = 0; x <= W; x += 4) {
          const y = baseY + Math.sin(x * .035 + i * .5) * 10 + Math.sin(x * .012) * 18;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = i % 2 ? '#0a0a0a' : 'transparent';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      // central distorted checker
      ctx.save();
      ctx.translate(240, 170);
      for (let y = -60; y < 60; y += 10) for (let x = -90; x < 90; x += 10) {
        const d = Math.hypot(x, y) / 90;
        const xx = x * (1 + d * .5), yy = y * (1 + d * .5);
        ctx.fillStyle = ((x / 10 + y / 10) & 1) ? '#0a0a0a' : '#f2f2ea';
        ctx.save(); ctx.translate(xx, yy); ctx.rotate(d * .8);
        ctx.fillRect(-4, -4, 8, 8); ctx.restore();
      }
      ctx.restore();
      // hidden cat silhouette
      ctx.fillStyle = '#d94a3a';
      cat(ctx, 266, 300, .8, '#d94a3a', '#d94a3a', { eye: '#0a0a0a', eyeR: 1.2 });
      // concentric rings
      ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 2;
      for (let i = 1; i <= 5; i++) { circle(ctx, 360, 84, i * 9); ctx.stroke(); }
      frame(ctx, '#0a0a0a', 8, 3);
      text(ctx, 'OP / 70', 24, 302, { size: 8, mono: true, color: 'rgba(10,10,10,.55)', spacing: 1.4 });
    }
  });

  add({
    id: 'graffiti', name: '街头涂鸦', en: 'GRAFFITI',
    family: 'wave',
    blurb: '砖墙、喷漆、滴流、粗字。街头感强，适合跑酷与音乐。',
    tags: ['街头', '跑酷', '低成本'],
    palette: ['#2a2a2a', '#8a8a8a', '#ff2e88', '#f2ff00', '#01cdfe', '#f2f2ea'],
    spec: [['底材', '砖墙 / 水泥'], ['元素', '喷漆 + 滴流 + 标签'], ['成本', '低 · 笔刷与噪点'], ['适配', '跑酷 / 音游 / 派对']],
    refs: ['Jet Set Radio', 'Bomb Rush Cyberfunk', 'Splatoon'],
    fit: ['跑酷', '音游', '派对'],
    note: '涂鸦的“活”来自<b>层次和滴流</b>：底漆、粗轮廓、亮面、滴流、标签，至少四层。别只写一个字。',
    poster(ctx) {
      // brick wall
      paper(ctx, '#2a2a2a');
      const r = rng(17);
      for (let y = 0; y < H; y += 22) {
        for (let x = (y / 22 % 2) * 30 - 30; x < W; x += 60) {
          ctx.fillStyle = `rgb(${50 + r() * 25},${48 + r() * 22},${46 + r() * 20})`;
          ctx.fillRect(x + 2, y + 2, 56, 18);
        }
      }
      // base spray blob
      ctx.save();
      ctx.filter = 'blur(2px)';
      ctx.fillStyle = 'rgba(255,46,136,.55)';
      ctx.beginPath(); ctx.ellipse(240, 190, 150, 80, -.1, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(1,205,254,.45)';
      ctx.beginPath(); ctx.ellipse(300, 210, 120, 60, .2, 0, 6.3); ctx.fill();
      ctx.restore();
      // thick outline tag
      ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(150, 230); ctx.lineTo(180, 150); ctx.lineTo(210, 230); ctx.lineTo(240, 150); ctx.lineTo(270, 230);
      ctx.stroke();
      ctx.strokeStyle = '#f2ff00'; ctx.lineWidth = 9;
      ctx.stroke();
      // drips
      ctx.fillStyle = '#f2ff00';
      for (const [x, y, h] of [[180, 230, 26], [240, 230, 38], [270, 230, 18]]) {
        ctx.fillRect(x - 2, y, 4, h);
        circle(ctx, x, y + h, 3); ctx.fill();
      }
      // moon as spray
      ctx.save();
      ctx.filter = 'blur(1px)';
      ctx.fillStyle = '#f2f2ea'; circle(ctx, 360, 84, 34); ctx.fill();
      ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 4; circle(ctx, 360, 84, 34); ctx.stroke();
      ctx.restore();
      // tree tag
      ctx.strokeStyle = '#01cdfe'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.lineTo(100, 210); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(104, 190, 20 + i * 6, 0, 6.3); ctx.stroke(); }
      // cat graffiti
      ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 10;
      cat(ctx, 266, 300, 1.05, '#ff2e88', '#0a0a0a', { outline: '#0a0a0a', line: 6, eye: '#f2ff00', eyeR: 2.4 });
      // spray dots
      for (let i = 0; i < 300; i++) {
        const a = r() * 6.3, rad = 80 + r() * 90;
        ctx.fillStyle = `rgba(${i % 2 ? '255,46,136' : '1,205,254'},${r() * .35})`;
        circle(ctx, 240 + Math.cos(a) * rad, 190 + Math.sin(a) * rad * .6, .6 + r() * 2); ctx.fill();
      }
      // small tag
      ctx.strokeStyle = 'rgba(242,242,234,.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(390, 260); ctx.bezierCurveTo(410, 240, 430, 280, 450, 250); ctx.stroke();
      text(ctx, 'SG', 24, 40, { size: 22, weight: 800, color: 'rgba(242,242,234,.8)' });
      vignette(ctx, .25);
    }
  });

  /* ============================================================ regional / craft */
  add({
    id: 'dunhuang', name: '敦煌壁画', en: 'DUNHUANG MURAL',
    family: 'culture',
    blurb: '土墙、矿物色、飞天飘带、莲花。斑驳、庄严，带时间的痕迹。',
    tags: ['国风', '神话', '高成本'],
    palette: ['#c9a26a', '#8a4a32', '#2f6a5a', '#3f7a8a', '#c9a24a', '#e8d8b0'],
    spec: [['底材', '土墙 / 矿物颜料'], ['色盘', '土黄 + 石绿 + 朱砂'], ['成本', '高 · 壁画与做旧'], ['适配', '国风 / 神话 / 叙事']],
    refs: ['黑神话：悟空（部分场景）', '敦煌壁画'],
    fit: ['国风', '叙事', '卡牌'],
    note: '敦煌壁画的“旧”是<b>剥落和变色</b>：颜料氧化变暗，墙皮成片脱落。新画得再像，没有剥落就没有时间。',
    poster(ctx) {
      paper(ctx, '#c9a26a');
      // plaster texture
      const r = rng(19);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(138,74,50,${r() * .08})`;
        ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 20 + r() * 60, 10 + r() * 40, r(), 0, 6.3); ctx.fill();
      }
      // cave border
      ctx.fillStyle = '#8a4a32'; ctx.fillRect(0, 0, W, 22); ctx.fillRect(0, H - 22, W, 22);
      ctx.fillStyle = '#2f6a5a';
      for (let i = 0; i < 20; i++) {
        ctx.beginPath(); ctx.arc(12 + i * 24, 11, 6, 0, 6.3); ctx.fill();
        ctx.beginPath(); ctx.arc(12 + i * 24, H - 11, 6, 0, 6.3); ctx.fill();
      }
      // halo
      const hg = ctx.createRadialGradient(240, 150, 10, 240, 150, 120);
      hg.addColorStop(0, 'rgba(201,162,74,.55)'); hg.addColorStop(1, 'transparent');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(201,162,74,.75)'; ctx.lineWidth = 4;
      circle(ctx, 240, 150, 92); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,74,50,.7)'; ctx.lineWidth = 2;
      circle(ctx, 240, 150, 80); ctx.stroke();
      // flying apsara ribbons
      ctx.strokeStyle = 'rgba(47,106,90,.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(120, 120); ctx.bezierCurveTo(180, 70, 300, 70, 360, 120); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,74,50,.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(100, 140); ctx.bezierCurveTo(170, 90, 310, 96, 380, 150); ctx.stroke();
      ctx.strokeStyle = 'rgba(63,122,138,.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(90, 160); ctx.bezierCurveTo(160, 116, 320, 120, 390, 176); ctx.stroke();
      // clouds
      ctx.fillStyle = 'rgba(232,216,176,.5)';
      for (const [x, y] of [[120, 80], [360, 70], [400, 200], [80, 220]]) {
        for (let i = 0; i < 3; i++) { circle(ctx, x + i * 12, y + (i % 2) * 4, 10 + i * 2); ctx.fill(); }
      }
      // lotus
      ctx.fillStyle = 'rgba(138,74,50,.7)';
      for (let i = 0; i < 7; i++) {
        const a = -2.8 + i * .45;
        ctx.beginPath(); ctx.ellipse(240, 262, 10, 26, a, 0, 6.3); ctx.fill();
      }
      // cat as mural animal
      cat(ctx, 266, 300, 1, 'rgba(232,216,176,.85)', 'rgba(138,74,50,.9)', { outline: 'rgba(138,74,50,.8)', line: 2, eye: '#2f6a5a', eyeR: 1.8 });
      // gold details
      ctx.fillStyle = 'rgba(201,162,74,.8)';
      for (let i = 0; i < 18; i++) circle(ctx, 40 + r() * 400, 40 + r() * 240, 1.4); ctx.fill();
      // peeling
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = `rgba(232,216,176,${.25 + r() * .35})`;
        ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 6 + r() * 22, 3 + r() * 10, r(), 0, 6.3); ctx.fill();
      }
      grain(ctx, 5, .06, 320);
    }
  });

  add({
    id: 'porcelain', name: '青花瓷', en: 'BLUE & WHITE PORCELAIN',
    family: 'culture',
    blurb: '白瓷、钴蓝、开片、缠枝纹。干净、克制，东方器物之美。',
    tags: ['国风', '解谜', '中成本'],
    palette: ['#f4f2ea', '#2f4f9a', '#1f3a7a', '#8aa8d0', '#c9a24a', '#e8e4d8'],
    spec: [['底材', '白瓷 / 钴蓝'], ['纹样', '缠枝 / 山水 / 开片'], ['成本', '中 · 纹样与釉色'], ['适配', '国风 / 解谜 / 展示']],
    refs: ['绘真·妙笔千山', '青花瓷纹样'],
    fit: ['解谜', '国风', '收集'],
    note: '青花的难点是<b>钴蓝的浓淡</b>：一笔里有深浅，边缘有晕散。再用开片线破掉“太干净”，否则像贴图。',
    poster(ctx) {
      paper(ctx, '#f4f2ea');
      // plate rim
      ctx.fillStyle = '#e8e4d8'; circle(ctx, 240, 166, 148); ctx.fill();
      ctx.strokeStyle = '#2f4f9a'; ctx.lineWidth = 2; circle(ctx, 240, 166, 148); ctx.stroke();
      ctx.strokeStyle = 'rgba(47,79,154,.45)'; ctx.lineWidth = 1; circle(ctx, 240, 166, 138); ctx.stroke();
      // rim pattern
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * 6.3;
        ctx.save(); ctx.translate(240 + Math.cos(a) * 128, 166 + Math.sin(a) * 128); ctx.rotate(a + 1.57);
        ctx.fillStyle = i % 2 ? 'rgba(47,79,154,.8)' : 'rgba(47,79,154,.35)';
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 12, 0, 0, 6.3); ctx.fill();
        ctx.restore();
      }
      // inner landscape
      ctx.save();
      circle(ctx, 240, 166, 112); ctx.clip();
      ctx.fillStyle = '#f4f2ea'; ctx.fillRect(120, 50, 240, 240);
      // blue mountains
      const blueRidge = (y, amp, alpha, seed) => {
        ctx.fillStyle = `rgba(47,79,154,${alpha})`;
        ctx.beginPath(); ctx.moveTo(120, 260);
        const r = rng(seed);
        for (let x = 120; x <= 360; x += 12) {
          ctx.lineTo(x, y - Math.abs(Math.sin(x * .03 + seed)) * amp - r() * 4);
        }
        ctx.lineTo(360, 260); ctx.closePath(); ctx.fill();
      };
      blueRidge(210, 38, .35, 4);
      blueRidge(232, 26, .55, 9);
      // moon
      ctx.strokeStyle = 'rgba(47,79,154,.7)'; ctx.lineWidth = 1.5; circle(ctx, 306, 118, 22); ctx.stroke();
      ctx.fillStyle = 'rgba(47,79,154,.18)'; circle(ctx, 306, 118, 22); ctx.fill();
      // tree
      ctx.strokeStyle = 'rgba(31,58,122,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(180, 258); ctx.bezierCurveTo(174, 220, 188, 200, 180, 172); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(182, 196 + i * 10); ctx.quadraticCurveTo(160 - i * 4, 184 + i * 6, 150 - i * 5, 170 + i * 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(182, 190 + i * 10); ctx.quadraticCurveTo(204 + i * 3, 178 + i * 6, 214 + i * 4, 164 + i * 8); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(47,79,154,.22)';
      for (let i = 0; i < 6; i++) { circle(ctx, 160 + i * 14, 160 + (i % 2) * 12, 8); ctx.fill(); }
      // cat
      ctx.strokeStyle = 'rgba(31,58,122,.9)'; ctx.lineWidth = 2.4;
      cat(ctx, 266, 286, 1.05, '#f4f2ea', '#1f3a7a', { outline: 'rgba(31,58,122,.9)', line: 2.2, eye: '#1f3a7a', eyeR: 1.6, nose: '#2f4f9a' });
      // water lines
      ctx.strokeStyle = 'rgba(47,79,154,.25)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(140, 270 + i * 6); ctx.quadraticCurveTo(220, 266 + i * 6, 340, 272 + i * 6); ctx.stroke();
      }
      ctx.restore();
      // crackle
      const r = rng(37);
      ctx.strokeStyle = 'rgba(120,120,110,.20)'; ctx.lineWidth = .8;
      for (let i = 0; i < 18; i++) {
        let x = 120 + r() * 240, y = 50 + r() * 240;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (r() - .5) * 30; y += (r() - .5) * 30; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      // seal
      ctx.fillStyle = '#c9a24a'; roundRect(ctx, 404, 278, 24, 24, 2); ctx.fill();
      text(ctx, '青', 416, 290, { size: 12, color: '#f4f2ea', align: 'center' });
    }
  });

  add({
    id: 'egypt', name: '埃及壁画', en: 'EGYPTIAN MURAL',
    family: 'culture',
    blurb: '砂岩、正面律、象形文字、金蓝。古老、仪式感强。',
    tags: ['神话', '解谜', '中成本'],
    palette: ['#c9a26a', '#8a5a32', '#2f5a8a', '#c9a24a', '#2f6a4a', '#e8d8b0'],
    spec: [['构图', '正面律 / 横向叙事'], ['色盘', '砂岩 + 金 + 蓝'], ['成本', '中 · 符号与边框'], ['适配', '神话 / 解谜 / 卡牌']],
    refs: ['Assassin\u2019s Creed Origins', 'Sphinx and the Cursed Mummy'],
    fit: ['解谜', '神话', '卡牌'],
    note: '埃及壁画靠<b>平面和侧面</b>：人物肩正面、头侧面、脚侧面。别做透视，符号和边框比细节重要。',
    poster(ctx) {
      paper(ctx, '#c9a26a');
      const r = rng(23);
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(138,90,50,${r() * .10})`;
        ctx.fillRect(r() * W, r() * H, 2 + r() * 8, 1 + r() * 3);
      }
      // sun disk
      ctx.fillStyle = '#c9a24a'; circle(ctx, 360, 84, 38); ctx.fill();
      ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 2; circle(ctx, 360, 84, 38); ctx.stroke();
      // pyramid
      ctx.fillStyle = '#8a5a32';
      ctx.beginPath(); ctx.moveTo(280, 250); ctx.lineTo(350, 140); ctx.lineTo(420, 250); ctx.fill();
      ctx.fillStyle = 'rgba(232,216,176,.35)';
      ctx.beginPath(); ctx.moveTo(350, 140); ctx.lineTo(385, 195); ctx.lineTo(350, 250); ctx.fill();
      // Nile bands
      ctx.fillStyle = '#2f5a8a'; ctx.fillRect(0, 250, W, 20);
      ctx.fillStyle = '#2f6a4a'; ctx.fillRect(0, 270, W, 12);
      // profile cat (Egyptian style)
      ctx.save();
      ctx.translate(240, 250);
      ctx.fillStyle = '#2f2a24';
      // body profile
      ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -34); ctx.lineTo(-18, -38); ctx.lineTo(-16, -52);
      ctx.lineTo(-8, -44); ctx.lineTo(4, -44); ctx.lineTo(12, -50); ctx.lineTo(14, -38);
      ctx.lineTo(22, -34); ctx.lineTo(26, -8); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
      // legs
      ctx.fillRect(-28, -8, 6, 10); ctx.fillRect(18, -8, 6, 10);
      // tail
      ctx.strokeStyle = '#2f2a24'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-30, -10); ctx.quadraticCurveTo(-48, -14, -44, -30); ctx.stroke();
      // eye
      ctx.fillStyle = '#c9a24a'; circle(ctx, -2, -46, 2.4); ctx.fill();
      // gold collar
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(-14, -40, 22, 4);
      ctx.restore();
      // hieroglyph border
      ctx.fillStyle = '#8a5a32'; ctx.fillRect(0, 0, W, 24);
      for (let i = 0; i < 12; i++) {
        const x = 10 + i * 40;
        ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, 18); ctx.stroke();
        circle(ctx, x + 8, 12, 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 16, 6); ctx.lineTo(x + 20, 18); ctx.lineTo(x + 24, 6); ctx.stroke();
      }
      // side columns
      ctx.fillStyle = 'rgba(138,90,50,.8)'; ctx.fillRect(0, 24, 34, H - 24);
      ctx.fillStyle = 'rgba(232,216,176,.5)';
      for (let i = 0; i < 6; i++) {
        const y = 60 + i * 38;
        ctx.fillRect(10, y, 14, 2);
        ctx.beginPath(); ctx.arc(17, y + 10, 4, 0, 6.3); ctx.stroke();
      }
      // border
      frame(ctx, 'rgba(47,42,36,.75)', 8, 3);
      grain(ctx, 7, .05, 300);
    }
  });

  add({
    id: 'greek', name: '希腊瓶画', en: 'GREEK VASE',
    family: 'culture',
    blurb: '赤陶底、黑绘剪影、回纹边框。器物感强，适合神话与策略。',
    tags: ['神话', '策略', '中成本'],
    palette: ['#c97a4a', '#2a2018', '#e8c89a', '#8a4a2a', '#2f2a24', '#f2e2c8'],
    spec: [['构图', '瓶身环绕叙事'], ['色盘', '赤陶 + 黑 + 米白'], ['成本', '中 · 剪影与回纹'], ['适配', '神话 / 策略 / 卡牌']],
    refs: ['Apotheon', 'Hades'],
    fit: ['策略', '卡牌', '神话'],
    note: '希腊瓶画靠<b>剪影和回纹</b>：人物全黑，细节用刻线露出陶土色。构图要顺着瓶身弧线，不要平铺。',
    poster(ctx) {
      paper(ctx, '#2a2018');
      // vase body
      const vase = () => {
        ctx.beginPath();
        ctx.moveTo(180, 60); ctx.lineTo(300, 60);
        ctx.bezierCurveTo(300, 90, 320, 100, 330, 140);
        ctx.bezierCurveTo(342, 200, 320, 250, 300, 280);
        ctx.lineTo(300, 300); ctx.lineTo(180, 300);
        ctx.lineTo(180, 280);
        ctx.bezierCurveTo(160, 250, 138, 200, 150, 140);
        ctx.bezierCurveTo(160, 100, 180, 90, 180, 60);
        ctx.closePath();
      };
      // handles
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(180, 130, 34, 1.2, 4.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(300, 130, 34, -1.1, 1.9); ctx.stroke();
      // terracotta
      const vg = ctx.createLinearGradient(140, 0, 340, 0);
      vg.addColorStop(0, '#8a4a2a'); vg.addColorStop(.4, '#c97a4a'); vg.addColorStop(.7, '#e8a06a'); vg.addColorStop(1, '#8a4a2a');
      ctx.fillStyle = vg; vase(); ctx.fill();
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 4; vase(); ctx.stroke();
      // black-figure scene
      ctx.save(); vase(); ctx.clip();
      ctx.fillStyle = '#2a2018';
      // ground line
      ctx.fillRect(160, 262, 160, 6);
      // tree silhouette
      ctx.beginPath(); ctx.moveTo(196, 262); ctx.lineTo(196, 200); ctx.lineTo(180, 180); ctx.lineTo(196, 188);
      ctx.lineTo(206, 172); ctx.lineTo(216, 188); ctx.lineTo(232, 180); ctx.lineTo(214, 202); ctx.lineTo(214, 262); ctx.fill();
      // cat silhouette
      cat(ctx, 258, 262, .95, '#2a2018', '#2a2018', { eye: '#e8c89a', eyeR: 1.6 });
      // meander border
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 4;
      ctx.strokeRect(170, 84, 140, 2);
      for (let x = 176; x < 304; x += 22) {
        ctx.beginPath(); ctx.moveTo(x, 76); ctx.lineTo(x + 14, 76); ctx.lineTo(x + 14, 90); ctx.lineTo(x + 6, 90); ctx.lineTo(x + 6, 82); ctx.stroke();
      }
      // incised lines
      ctx.strokeStyle = 'rgba(242,226,200,.55)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(186 + i * 6, 230); ctx.lineTo(186 + i * 6, 250); ctx.stroke(); }
      ctx.restore();
      // rim highlight
      ctx.strokeStyle = 'rgba(242,226,200,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(240, 62, 60, 10, 0, 0, 6.3); ctx.stroke();
      // caption
      text(ctx, 'ΑΘΗΝΑ', 240, 316, { size: 8, mono: true, color: 'rgba(232,200,154,.6)', align: 'center', spacing: 2 });
      grain(ctx, 13, .05, 300);
    }
  });

  add({
    id: 'indian', name: '印度细密画', en: 'INDIAN MINIATURE',
    family: 'culture',
    blurb: '宝石色、金线、繁复边框、平面花园。华丽、叙事、装饰性极强。',
    tags: ['神话', '叙事', '高成本'],
    palette: ['#2f4a8a', '#c93a4a', '#f2c84a', '#2f8a6a', '#e8d8b0', '#8a2f5a'],
    spec: [['构图', '平面 / 多视点'], ['色盘', '宝蓝 + 朱红 + 金'], ['成本', '高 · 纹样与金线'], ['适配', '神话 / 叙事 / 卡牌']],
    refs: ['Raji: An Ancient Epic', '印度细密画'],
    fit: ['叙事', '卡牌', '神话'],
    note: '细密画的华丽是<b>满</b>：边框、花园、金线、纹样全都要。主色只用两三个，金色做分隔，否则会脏。',
    poster(ctx) {
      paper(ctx, '#2f4a8a');
      // gold border
      ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.strokeStyle = '#8a2f5a'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, W - 36, H - 36);
      // inner garden
      ctx.fillStyle = '#2f8a6a'; ctx.fillRect(28, 28, W - 56, H - 56);
      // arch
      ctx.fillStyle = '#2f4a8a';
      ctx.beginPath(); ctx.moveTo(90, 292); ctx.lineTo(90, 140); ctx.quadraticCurveTo(90, 50, 240, 50);
      ctx.quadraticCurveTo(390, 50, 390, 140); ctx.lineTo(390, 292); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 3; ctx.stroke();
      // floral patterns in spandrels
      ctx.fillStyle = '#c93a4a';
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.3;
        circle(ctx, 240 + Math.cos(a) * 170, 160 + Math.sin(a) * 120, 6); ctx.fill();
      }
      // moon
      ctx.fillStyle = '#f2c84a'; circle(ctx, 360, 84, 26); ctx.fill();
      // cypress trees
      for (const x of [120, 150, 350]) {
        ctx.fillStyle = '#1f5a4a';
        ctx.beginPath(); ctx.moveTo(x, 292); ctx.quadraticCurveTo(x - 12, 220, x, 170); ctx.quadraticCurveTo(x + 12, 220, x, 292); ctx.fill();
      }
      // cat as tiger
      ctx.save();
      ctx.translate(266, 300);
      ctx.fillStyle = '#e8a04a';
      ctx.beginPath(); ctx.ellipse(0, -18, 28, 22, 0, 0, 6.3); ctx.fill();
      circle(ctx, 0, -44, 18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-16, -54); ctx.lineTo(-20, -72); ctx.lineTo(-4, -58); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, -54); ctx.lineTo(22, -72); ctx.lineTo(4, -58); ctx.fill();
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 12, -30); ctx.lineTo(-16 + i * 12, -14); ctx.stroke(); }
      ctx.strokeStyle = '#e8a04a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(24, -10); ctx.quadraticCurveTo(50, -16, 44, -36); ctx.stroke();
      ctx.fillStyle = '#2a2018'; circle(ctx, -6, -46, 2.2); ctx.fill(); circle(ctx, 6, -46, 2.2); ctx.fill();
      ctx.fillStyle = '#c93a4a'; circle(ctx, 0, -38, 2.4); ctx.fill();
      ctx.restore();
      // gold vines
      ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(28, 28); ctx.bezierCurveTo(90, 70, 60, 120, 100, 150); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(452, 28); ctx.bezierCurveTo(390, 70, 420, 120, 380, 150); ctx.stroke();
      // petals
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = i % 2 ? '#c93a4a' : '#f2c84a';
        circle(ctx, 40 + (i * 37) % 400, 40 + (i * 53) % 240, 2.4); ctx.fill();
      }
      grain(ctx, 17, .04, 260);
    }
  });

  add({
    id: 'mayan', name: '玛雅 / 阿兹特克', en: 'MAYAN / AZTEC',
    family: 'culture',
    blurb: '阶梯金字塔、玉石、黑曜石、象形方块。热带雨林里的几何文明。',
    tags: ['神话', '解谜', '中成本'],
    palette: ['#2f5a3a', '#1f3a2a', '#c9a24a', '#8a3a2a', '#3f7a6a', '#e8d8b0'],
    spec: [['构图', '阶梯 / 对称 / 方块字'], ['色盘', '玉绿 + 金 + 赭红'], ['成本', '中 · 几何与纹理'], ['适配', '神话 / 解谜 / 策略']],
    refs: ['Shadow of the Tomb Raider', 'Aztech'],
    fit: ['解谜', '策略', '神话'],
    note: '玛雅风的识别点是<b>阶梯和方块</b>：金字塔、象形字、几何边框。别加欧洲透视，保持正面和重复。',
    poster(ctx) {
      // jungle sky
      sky(ctx, '#1f3a2a', '#2f5a3a', '#3f6a4a');
      moon(ctx, 360, 84, 32, '#c9a24a', '#c9a24a');
      // stepped pyramid
      ctx.fillStyle = '#6a7a5a';
      const cx = 240;
      for (let i = 0; i < 7; i++) {
        const w = 200 - i * 24, y = 300 - i * 22;
        ctx.fillStyle = i % 2 ? '#7a8a6a' : '#5a6a4a';
        ctx.fillRect(cx - w / 2, y - 22, w, 22);
        ctx.strokeStyle = 'rgba(31,58,42,.5)'; ctx.lineWidth = 1; ctx.strokeRect(cx - w / 2, y - 22, w, 22);
      }
      // stairs
      ctx.fillStyle = '#c9a24a';
      ctx.fillRect(cx - 12, 146, 24, 154);
      for (let i = 0; i < 10; i++) ctx.fillRect(cx - 12, 150 + i * 15, 24, 3);
      // temple top
      ctx.fillStyle = '#3f5a3a'; ctx.fillRect(cx - 40, 110, 80, 40);
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(cx - 30, 120, 60, 6);
      // glyph blocks
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 72, y = 30;
        ctx.fillStyle = 'rgba(201,162,74,.18)'; ctx.fillRect(x, y, 54, 54);
        ctx.strokeStyle = 'rgba(201,162,74,.65)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 54, 54);
        ctx.fillStyle = '#c9a24a';
        ctx.beginPath(); ctx.arc(x + 27, y + 27, 12, 0, 6.3); ctx.stroke();
        ctx.fillRect(x + 10, y + 10, 6, 6); ctx.fillRect(x + 38, y + 38, 6, 6);
      }
      // jade cat
      cat(ctx, 266, 300, 1, '#3f7a6a', '#1f3a2a', { outline: '#1f3a2a', line: 2, eye: '#c9a24a', eyeR: 2 });
      // serpent
      ctx.strokeStyle = '#3f7a6a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(60, 300); ctx.bezierCurveTo(80, 270, 110, 300, 130, 276); ctx.stroke();
      ctx.fillStyle = '#c9a24a'; circle(ctx, 130, 276, 4); ctx.fill();
      // stone texture
      const r = rng(29);
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(232,216,176,${r() * .08})`;
        ctx.fillRect(r() * W, r() * H, 2 + r() * 6, 1 + r() * 2);
      }
      frame(ctx, 'rgba(201,162,74,.55)', 8, 3);
    }
  });

  add({
    id: 'celtic', name: '凯尔特结', en: 'CELTIC KNOT',
    family: 'culture',
    blurb: '无尽结、石圈、苔绿与金。古老、神秘，带自然崇拜的气质。',
    tags: ['奇幻', '神话', '中成本'],
    palette: ['#1f2f24', '#3f6a4a', '#8aa87a', '#c9a24a', '#e8d8b0', '#5a4a32'],
    spec: [['纹样', '交织结 / 螺旋'], ['色盘', '苔绿 + 金 + 石灰'], ['成本', '中 · 结纹要设计'], ['适配', '奇幻 / 解谜 / 卡牌']],
    refs: ['Hellblade: Senua\u2019s Sacrifice', 'Jotun'],
    fit: ['奇幻', '解谜', '卡牌'],
    note: '凯尔特结的关键是<b>一条线不断</b>：所有交织必须能一笔走完。先画路径，再加压线断口，别随手叠。',
    poster(ctx) {
      paper(ctx, '#1f2f24');
      // mist
      const g = ctx.createRadialGradient(240, 160, 20, 240, 160, 300);
      g.addColorStop(0, 'rgba(138,168,122,.18)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // stone circle
      for (let i = 0; i < 7; i++) {
        const a = -2.6 + i * .42;
        const x = 240 + Math.cos(a) * 150, y = 230 + Math.sin(a) * 60;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + 1.57);
        ctx.fillStyle = '#5a6a5a';
        ctx.beginPath(); ctx.moveTo(-12, 20); ctx.lineTo(-10, -40); ctx.lineTo(0, -52); ctx.lineTo(10, -40); ctx.lineTo(12, 20); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(232,216,176,.18)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
      }
      // moon
      ctx.fillStyle = '#e8d8b0'; circle(ctx, 360, 84, 32); ctx.fill();
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2; circle(ctx, 360, 84, 32); ctx.stroke();
      // knot border
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      const knot = (x0, y0, size, n) => {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = i / n * 6.3;
          const r = size * (.55 + .45 * Math.abs(Math.sin(t * 3)));
          const x = x0 + Math.cos(t) * r, y = y0 + Math.sin(t) * r;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      };
      for (let i = 0; i < 8; i++) knot(60 + i * 52, 300, 18, 40);
      for (let i = 0; i < 8; i++) knot(60 + i * 52, 20, 18, 40);
      // central tree
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(104, 292); ctx.bezierCurveTo(96, 230, 118, 200, 104, 160); ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const y = 180 + i * 18;
        ctx.beginPath(); ctx.moveTo(104, y); ctx.quadraticCurveTo(76, y - 20, 60, y - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(104, y + 6); ctx.quadraticCurveTo(132, y - 14, 148, y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(138,168,122,.6)';
      for (let i = 0; i < 6; i++) circle(ctx, 80 + i * 9, 160 + (i % 3) * 10, 5); ctx.fill();
      // cat
      cat(ctx, 266, 300, 1.05, '#e8d8b0', '#1f2f24', { outline: '#1f2f24', line: 2, eye: '#3f6a4a', eyeR: 2 });
      // spiral on cat
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(266, 286, 12, 0, 5.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(266, 286, 6, 0, 4.4); ctx.stroke();
      // runes
      ctx.strokeStyle = 'rgba(232,216,176,.35)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 76;
        ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 80); ctx.moveTo(x, 66); ctx.lineTo(x + 8, 74); ctx.stroke();
      }
      vignette(ctx, .4);
      grain(ctx, 31, .05, 280);
    }
  });

  add({
    id: 'norse', name: '北欧符文', en: 'NORSE RUNES',
    family: 'culture',
    blurb: '符文石、极光、长船、雪。冷峻、史诗，适合生存与神话。',
    tags: ['神话', '生存', '中成本'],
    palette: ['#0f1a24', '#1f3a4a', '#3f6a7a', '#8ab8c8', '#c9a24a', '#e8f0f0'],
    spec: [['元素', '符文 / 极光 / 长船'], ['色盘', '冰蓝 + 石灰 + 金'], ['成本', '中 · 符文与极光'], ['适配', '生存 / 神话 / 策略']],
    refs: ['God of War', 'Jotun', 'Northgard'],
    fit: ['生存', '策略', '神话'],
    note: '北欧风的冷靠<b>低饱和蓝灰和极光</b>：雪地不要纯白，极光不要高饱和。符文是信息，不是装饰，要能读。',
    poster(ctx) {
      sky(ctx, '#0f1a24', '#1f3a4a', '#3f5a6a');
      // aurora
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const g = ctx.createLinearGradient(0, 40 + i * 20, 0, 140 + i * 20);
        g.addColorStop(0, 'rgba(99,230,176,0)'); g.addColorStop(.5, `rgba(${i % 2 ? '99,230,176' : '138,184,200'},.20)`); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, 60 + i * 30);
        ctx.bezierCurveTo(140, 20 + i * 30, 320, 100 + i * 30, 480, 50 + i * 30);
        ctx.lineTo(480, 130 + i * 30); ctx.bezierCurveTo(320, 170 + i * 30, 140, 90 + i * 30, 0, 140 + i * 30); ctx.fill();
      }
      ctx.restore();
      // moon
      moon(ctx, 360, 84, 30, '#e8f0f0', '#8ab8c8');
      // mountains / snow
      ctx.fillStyle = '#1f3a4a';
      ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(80, 170); ctx.lineTo(160, 232); ctx.lineTo(260, 180); ctx.lineTo(350, 236); ctx.lineTo(430, 190); ctx.lineTo(480, 230); ctx.lineTo(480, 320); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = '#c8d8d8';
      ctx.beginPath(); ctx.moveTo(80, 170); ctx.lineTo(110, 200); ctx.lineTo(90, 210); ctx.lineTo(70, 200); ctx.fill();
      ctx.beginPath(); ctx.moveTo(260, 180); ctx.lineTo(290, 210); ctx.lineTo(270, 220); ctx.lineTo(250, 208); ctx.fill();
      // snow ground
      ctx.fillStyle = '#d8e4e4'; ctx.fillRect(0, 270, W, 50);
      ctx.fillStyle = 'rgba(31,58,74,.15)';
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(30 + i * 60, 292 + (i % 3) * 6, 30, 5, 0, 0, 6.3); ctx.fill(); }
      // runestone
      ctx.fillStyle = '#5a6a6a';
      ctx.beginPath(); ctx.moveTo(200, 300); ctx.lineTo(196, 180); ctx.lineTo(220, 150); ctx.lineTo(250, 176); ctx.lineTo(246, 300); ctx.fill();
      ctx.strokeStyle = 'rgba(232,240,240,.25)'; ctx.lineWidth = 1; ctx.stroke();
      // runes
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = 190 + i * 20;
        ctx.beginPath(); ctx.moveTo(212, y); ctx.lineTo(212, y + 12); ctx.moveTo(212, y + 2); ctx.lineTo(222, y + 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(230, y); ctx.lineTo(230, y + 12); ctx.moveTo(230, y + 6); ctx.lineTo(238, y + 2); ctx.stroke();
      }
      // longship
      ctx.fillStyle = '#1a2a34';
      ctx.beginPath(); ctx.moveTo(80, 286); ctx.quadraticCurveTo(120, 300, 160, 286); ctx.lineTo(150, 278); ctx.lineTo(90, 278); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1a2a34'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(120, 278); ctx.lineTo(120, 240); ctx.stroke();
      ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.moveTo(122, 242); ctx.lineTo(146, 252); ctx.lineTo(122, 262); ctx.fill();
      // cat with rune collar
      cat(ctx, 300, 300, 1, '#e8f0f0', '#1a2a34', { outline: '#1a2a34', line: 2, eye: '#8ab8c8', eyeR: 1.8 });
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(292, 272); ctx.lineTo(296, 266); ctx.lineTo(300, 272); ctx.lineTo(304, 266); ctx.stroke();
      // snow
      const r = rng(41);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(232,240,240,${.2 + r() * .6})`;
        circle(ctx, r() * W, r() * H, .6 + r() * 1.8); ctx.fill();
      }
      frame(ctx, 'rgba(201,162,74,.35)', 8, 2);
      vignette(ctx, .4);
    }
  });

  /* ============================================================ families + legacy metadata */
  SG.styleFamilies = [
    { id: 'hand', name: '手绘 / 插画', accent: '#ff7a59', note: '笔触、纸张、颜料。成本中低，情绪最强。' },
    { id: 'comic', name: '漫画 / 动画', accent: '#f6c86a', note: '线条、分镜、印刷。角色优先，动势要明确。' },
    { id: 'pixel', name: '像素 / 复古', accent: '#6fd3ff', note: '分辨率即风格。低分辨率反而要求更高的剪影控制。' },
    { id: 'vector', name: '矢量 / 设计', accent: '#63e6b0', note: '几何、网格、排版。最省成本，也最考验设计功底。' },
    { id: 'print', name: '印刷 / 材质', accent: '#ff8fb1', note: '网点、纸张、布料。触感来自材质，不是滤镜。' },
    { id: 'three', name: '3D / 渲染', accent: '#b79bff', note: '光照、材质、景深。成本最高，卖点是体积与光。' },
    { id: 'wave', name: '风格浪潮', accent: '#ff4fa3', note: '赛博、蒸汽、哥特、废土。风格是一整套世界观看。' },
    { id: 'culture', name: '地域 / 工艺', accent: '#c9a24a', note: '壁画、瓷器、瓶画、符文。文化符号要准确，不能拼贴。' }
  ];

  const legacy = {
    pixel: {
      family: 'pixel',
      refs: ['Stardew Valley', 'Celeste'],
      fit: ['平台跳跃', 'RPG', '农场'],
      spec: [['主色', '5–8 色固定盘'], ['成本', '低 · 纯代码可画'], ['适配', '街机 / 跑酷 / 音游'], ['技术点', '整数倍缩放 + 关抗锯齿']]
    },
    lowpoly: {
      family: 'three',
      refs: ['Monument Valley', 'Firewatch'],
      fit: ['冒险', '解谜', '叙事']
    },
    flat: {
      family: 'vector',
      refs: ['Monument Valley', 'Mini Metro'],
      fit: ['休闲', '解谜', '教育']
    },
    ink: {
      family: 'hand',
      refs: ['大神', '绘真·妙笔千山'],
      fit: ['国风', '叙事', '解谜']
    },
    neon: {
      family: 'wave',
      refs: ['Ghostrunner', 'Tetris Effect'],
      fit: ['音游', '跑酷', '动作']
    },
    papercut: {
      family: 'print',
      refs: ['Paper Mario', 'Tearaway'],
      fit: ['儿童', '绘本', '叙事']
    },
    clay: {
      family: 'three',
      refs: ['The Neverhood', 'Yoshi\u2019s Crafted World'],
      fit: ['养成', '合成', '休闲']
    },
    doodle: {
      family: 'hand',
      refs: ['Doodle Jump', 'Draw a Stickman'],
      fit: ['校园', '搞怪', '休闲']
    }
  };
  STYLES.forEach(s => {
    const m = legacy[s.id];
    if (m) Object.assign(s, m);
    if (!s.family) s.family = 'hand';
    if (!s.refs) s.refs = [];
    if (!s.fit) s.fit = [];
  });

  const order = SG.styleFamilies.map(f => f.id);
  STYLES.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family));
})();
