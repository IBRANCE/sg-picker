/* Art-style catalog, part 4: four extra movements that don't fit the first cut. */
(function () {
  const SG = window.SG;
  const { clamp, roundRect, circle, text, rng } = SG;
  const A = SG.art;
  const W = A.W, H = A.H;
  const { rgba, paper, grain, sky, moon, ridge, ground, tree, cat, frame, scanlines, vignette } = A;
  const add = (s) => SG.styles.push(s);

  add({
    id: 'pop', name: '波普艺术', en: 'POP ART',
    family: 'print',
    blurb: '高饱和撞色、粗黑线、网点、重复图像。把大众符号放大成艺术。',
    tags: ['复古', '搞怪', '低成本'],
    palette: ['#ffe14a', '#ff4f8b', '#4fd1ff', '#ff8a3d', '#141414', '#f6f1e2'],
    spec: [['结构', '网格重复 + 撞色'], ['特征', '粗线 + 半调 + 气泡'], ['成本', '低 · 图形与网点'], ['适配', '搞怪 / 派对 / 卡牌']],
    refs: ['Persona 5', 'Splatoon'],
    fit: ['卡牌', '派对', '搞怪'],
    note: '波普的关键是<b>重复和撞色</b>：同一个符号换四种底色，比画四个不同角色更有力量。网点只做阴影。',
    poster(ctx) {
      paper(ctx, '#f6f1e2');
      const cols = ['#ffe14a', '#ff4f8b', '#4fd1ff', '#ff8a3d'];
      const cellW = W / 2, cellH = H / 2;
      for (let gy = 0; gy < 2; gy++) for (let gx = 0; gx < 2; gx++) {
        const x = gx * cellW, y = gy * cellH;
        ctx.save();
        ctx.beginPath(); ctx.rect(x, y, cellW, cellH); ctx.clip();
        ctx.fillStyle = cols[gy * 2 + gx]; ctx.fillRect(x, y, cellW, cellH);
        // cat face per cell
        const cx = x + cellW / 2, cy = y + cellH / 2 + 6;
        ctx.fillStyle = '#141414';
        ctx.beginPath(); ctx.ellipse(cx, cy + 28, 34, 30, 0, 0, 6.3); ctx.fill();
        circle(ctx, cx, cy, 34); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx - 30, cy - 20); ctx.lineTo(cx - 36, cy - 52); ctx.lineTo(cx - 10, cy - 32); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx + 30, cy - 20); ctx.lineTo(cx + 36, cy - 52); ctx.lineTo(cx + 10, cy - 32); ctx.fill();
        ctx.fillStyle = '#f6f1e2';
        circle(ctx, cx - 13, cy - 4, 8); ctx.fill();
        circle(ctx, cx + 13, cy - 4, 8); ctx.fill();
        ctx.fillStyle = '#141414';
        circle(ctx, cx - 13, cy - 4, 3.6); ctx.fill();
        circle(ctx, cx + 13, cy - 4, 3.6); ctx.fill();
        ctx.fillStyle = '#f6f1e2';
        ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx - 5, cy + 13); ctx.lineTo(cx + 5, cy + 13); ctx.fill();
        // halftone dots in a corner
        ctx.fillStyle = 'rgba(20,20,20,.55)';
        for (let yy = 0; yy < 6; yy++) for (let xx = 0; xx < 8; xx++) {
          if ((xx + yy) % 2) circle(ctx, x + 14 + xx * 7, y + 16 + yy * 7, 2.2), ctx.fill();
        }
        ctx.restore();
      }
      // grid lines
      ctx.strokeStyle = '#141414'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.strokeRect(3, 3, W - 6, H - 6);
      // speech bubble
      ctx.save();
      ctx.translate(348, 40); ctx.rotate(-.08);
      ctx.fillStyle = '#f6f1e2'; ctx.strokeStyle = '#141414'; ctx.lineWidth = 4;
      roundRect(ctx, -56, -22, 112, 42, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#141414'; text(ctx, 'POP!', 0, 0, { size: 22, weight: 800, align: 'center', spacing: 1 });
      ctx.restore();
    }
  });

  add({
    id: 'blueprint', name: '蓝图 / 工程图', en: 'BLUEPRINT',
    family: 'vector',
    blurb: '蓝底白线、网格、尺寸标注。像工程图纸，理性、精确、有叙事感。',
    tags: ['科幻', '解谜', '超低成本'],
    palette: ['#0a2a5a', '#0f3a75', '#e8f2ff', '#7fb8d8', '#f6c86a', '#0a1a33'],
    spec: [['媒介', '蓝晒图 / 白线'], ['特征', '网格 + 尺寸 + 标注'], ['成本', '超低 · 矢量'], ['适配', '解谜 / 科幻 / 建造']],
    refs: ['Rymdkapsel', 'Mini Motorways'],
    fit: ['解谜', '建造', '科幻'],
    note: '蓝图的“专业感”来自<b>标注和留白</b>：尺寸线、中心线、材料编号。别只画白线，信息才是风格。',
    poster(ctx) {
      paper(ctx, '#0a2a5a');
      // grid
      ctx.strokeStyle = 'rgba(232,242,255,.10)'; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // major grid
      ctx.strokeStyle = 'rgba(232,242,255,.18)';
      for (let x = 0; x <= W; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // landscape line art
      ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(40, 230); ctx.lineTo(90, 180); ctx.lineTo(140, 222); ctx.lineTo(200, 170); ctx.lineTo(270, 226); ctx.lineTo(330, 186); ctx.lineTo(400, 228); ctx.lineTo(440, 200); ctx.stroke();
      // moon
      ctx.beginPath(); ctx.arc(360, 80, 30, 0, 6.3); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(360, 80, 38, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
      // tree
      ctx.beginPath(); ctx.moveTo(104, 270); ctx.lineTo(104, 190); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(104, 172, 18 + i * 8, 0, 6.3); ctx.stroke(); }
      // cat line art
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(244, 280); ctx.lineTo(240, 246); ctx.lineTo(250, 236); ctx.lineTo(246, 222);
      ctx.lineTo(256, 230); ctx.lineTo(266, 222); ctx.lineTo(276, 230); ctx.lineTo(272, 236);
      ctx.lineTo(282, 246); ctx.lineTo(278, 280); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(278, 272); ctx.quadraticCurveTo(300, 266, 294, 246); ctx.stroke();
      // dimension lines
      ctx.strokeStyle = '#7fb8d8'; ctx.lineWidth = 1;
      const dim = (x1, y1, x2, y2, label) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1 - 4, y1 - 4); ctx.lineTo(x1 + 4, y1 + 4); ctx.moveTo(x2 - 4, y2 + 4); ctx.lineTo(x2 + 4, y2 - 4); ctx.stroke();
        text(ctx, label, (x1 + x2) / 2, (y1 + y2) / 2 - 6, { size: 7, mono: true, color: '#7fb8d8', align: 'center' });
      };
      dim(40, 292, 440, 292, '400.0');
      dim(456, 40, 456, 280, '240.0');
      // callouts
      ctx.strokeStyle = 'rgba(232,242,255,.55)';
      ctx.beginPath(); ctx.moveTo(104, 172); ctx.lineTo(64, 130); ctx.lineTo(40, 130); ctx.stroke();
      text(ctx, 'TREE / Ø36', 38, 122, { size: 7, mono: true, color: '#e8f2ff' });
      ctx.beginPath(); ctx.moveTo(266, 246); ctx.lineTo(310, 122); ctx.lineTo(336, 122); ctx.stroke();
      text(ctx, 'CAT / 1:1', 338, 114, { size: 7, mono: true, color: '#e8f2ff' });
      // title block
      ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 1; ctx.strokeRect(300, 250, 150, 48);
      ctx.beginPath(); ctx.moveTo(300, 266); ctx.lineTo(450, 266); ctx.moveTo(300, 282); ctx.lineTo(450, 282); ctx.stroke();
      text(ctx, 'SG-070', 308, 258, { size: 7, mono: true, color: '#e8f2ff' });
      text(ctx, 'MOON / CAT', 308, 274, { size: 7, mono: true, color: '#e8f2ff' });
      text(ctx, 'SCALE 1:100', 308, 290, { size: 7, mono: true, color: '#7fb8d8' });
      // border
      ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 2; ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.strokeStyle = 'rgba(232,242,255,.3)'; ctx.lineWidth = 1; ctx.strokeRect(16, 16, W - 32, H - 32);
      // fold marks
      ctx.strokeStyle = 'rgba(232,242,255,.25)';
      ctx.beginPath(); ctx.moveTo(240, 10); ctx.lineTo(240, 24); ctx.moveTo(240, H - 24); ctx.lineTo(240, H - 10); ctx.stroke();
    }
  });

  add({
    id: 'acid', name: '酸性设计', en: 'ACID GRAPHICS',
    family: 'wave',
    blurb: '荧光绿、铬金属、扭曲网格、变形字。Y2K 之后的锐舞视觉。',
    tags: ['锐舞', '实验', '低成本'],
    palette: ['#0a0a0a', '#c9ff00', '#ff00a8', '#c8c8d0', '#5a5a6a', '#f2f2f2'],
    spec: [['元素', '铬面 + 荧光 + 扭曲'], ['色盘', '黑 + 酸绿 + 品红'], ['成本', '低 · 矢量与渐变'], ['适配', '音游 / 派对 / 实验']],
    refs: ['Thumper', 'Sayonara Wild Hearts'],
    fit: ['音游', '派对', '实验'],
    note: '酸性设计的核心是<b>冲突</b>：铬金属的冷 + 荧光绿的毒，秩序网格 + 强行扭曲。别把它做成干净的赛博朋克。',
    poster(ctx) {
      paper(ctx, '#0a0a0a');
      // warped checker
      ctx.save();
      ctx.translate(240, 160);
      for (let y = -8; y <= 8; y++) for (let x = -10; x <= 10; x++) {
        const d = Math.hypot(x, y) / 11;
        ctx.save();
        ctx.translate(x * 26 * (1 + d * .25), y * 18 * (1 + d * .4));
        ctx.rotate(d * .4);
        ctx.fillStyle = (x + y) % 2 ? 'rgba(201,255,0,.16)' : 'rgba(255,0,168,.12)';
        ctx.fillRect(-10, -7, 20, 14);
        ctx.restore();
      }
      ctx.restore();
      // chrome blob
      const cg = ctx.createLinearGradient(200, 40, 320, 250);
      cg.addColorStop(0, '#f2f2f2'); cg.addColorStop(.25, '#8a8a9a'); cg.addColorStop(.5, '#ffffff'); cg.addColorStop(.7, '#5a5a6a'); cg.addColorStop(1, '#c8c8d0');
      ctx.fillStyle = cg;
      circle(ctx, 300, 160, 72); ctx.fill();
      // metal ridges
      ctx.strokeStyle = 'rgba(10,10,10,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(300, 160, 72 - i * 9, 24 + i * 6, .4, 0, 6.3); ctx.stroke(); }
      // acid smiley
      ctx.save();
      ctx.translate(160, 190); ctx.rotate(-.15);
      ctx.fillStyle = '#c9ff00'; circle(ctx, 0, 0, 54); ctx.fill();
      ctx.fillStyle = '#0a0a0a';
      circle(ctx, -20, -8, 11); ctx.fill(); circle(ctx, 20, -8, 11); ctx.fill();
      ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 8, 28, .2, 2.94); ctx.stroke();
      ctx.restore();
      // distorted type
      ctx.save();
      ctx.translate(180, 80); ctx.transform(1, 0, -.35, 1, 0, 0);
      ctx.fillStyle = '#ff00a8'; ctx.font = '900 64px -apple-system,BlinkMacSystemFont,sans-serif';
      ctx.fillText('ACID', 0, 0);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(201,255,0,.55)'; ctx.fillText('ACID', 6, 4);
      ctx.restore();
      // chrome ring
      ctx.strokeStyle = cg; ctx.lineWidth = 10; circle(ctx, 420, 70, 26); ctx.stroke();
      // barcode / marks
      ctx.fillStyle = '#f2f2f2';
      for (let i = 0; i < 18; i++) ctx.fillRect(24 + i * 4, 300, 2, 8);
      text(ctx, 'SG / ACID 070', 100, 304, { size: 7, mono: true, color: 'rgba(242,242,242,.55)' });
      // noise
      const r = rng(7);
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = `rgba(255,255,255,${r() * .12})`;
        ctx.fillRect(r() * W, r() * H, 1, 1);
      }
    }
  });

  add({
    id: 'sand', name: '沙画', en: 'SAND ART',
    family: 'culture',
    blurb: '细沙铺底、深色勾线、手抹的过渡。温暖、短暂、有手工痕迹。',
    tags: ['手作', '叙事', '中成本'],
    palette: ['#d9b98a', '#c9a26a', '#8a6a42', '#5a4028', '#e8d8b0', '#2a2018'],
    spec: [['媒介', '沙台 / 沙画'], ['特征', '颗粒 + 手抹边缘'], ['成本', '中 · 材质与动画'], ['适配', '叙事 / 治愈 / 文化']],
    refs: ['沙画叙事', 'The Gardens Between'],
    fit: ['叙事', '解谜', '治愈'],
    note: '沙画的“手工感”来自<b>边缘的堆积和手抹</b>：线不是画出来的，是拨开沙子露出的底。留一点不均匀。',
    poster(ctx) {
      paper(ctx, '#d9b98a');
      const r = rng(13);
      // sand grain
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = `rgba(${90 + r() * 80},${70 + r() * 60},${40 + r() * 40},${r() * .18})`;
        ctx.fillRect(r() * W, r() * H, .8 + r() * 1.6, .8 + r() * 1.2);
      }
      // smooth sand bands
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = `rgba(232,216,176,${r() * .10})`;
        ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 30 + r() * 90, 8 + r() * 24, r(), 0, 6.3); ctx.fill();
      }
      // dark sand drawing
      const line = (pts, w, color) => {
        ctx.strokeStyle = color || '#5a4028'; ctx.lineWidth = w || 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.stroke();
      };
      // hills
      line([[0, 250], [70, 220], [140, 248], [220, 214], [310, 250], [390, 220], [480, 244]], 7, 'rgba(90,64,40,.55)');
      line([[0, 276], [90, 252], [180, 278], [280, 250], [380, 280], [480, 258]], 5, 'rgba(90,64,40,.45)');
      // moon filled with sand
      ctx.fillStyle = 'rgba(232,216,176,.9)'; circle(ctx, 360, 84, 36); ctx.fill();
      ctx.strokeStyle = 'rgba(90,64,40,.7)'; ctx.lineWidth = 3; circle(ctx, 360, 84, 36); ctx.stroke();
      // tree
      line([[110, 290], [106, 230], [112, 196], [104, 166]], 8, '#5a4028');
      line([[108, 230], [84, 204], [76, 184]], 5, '#5a4028');
      line([[110, 214], [136, 192], [146, 174]], 5, '#5a4028');
      ctx.fillStyle = 'rgba(90,64,40,.55)';
      for (let i = 0; i < 9; i++) { circle(ctx, 80 + r() * 70, 150 + r() * 50, 6 + r() * 10); ctx.fill(); }
      // cat
      ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(248, 292); ctx.lineTo(244, 258); ctx.lineTo(252, 246); ctx.lineTo(248, 230);
      ctx.lineTo(258, 238); ctx.lineTo(268, 230); ctx.lineTo(276, 238); ctx.lineTo(284, 230);
      ctx.lineTo(280, 248); ctx.lineTo(288, 260); ctx.lineTo(284, 292); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(284, 284); ctx.quadraticCurveTo(310, 278, 304, 256); ctx.stroke();
      ctx.fillStyle = '#5a4028';
      circle(ctx, 256, 252, 2.2); ctx.fill(); circle(ctx, 272, 252, 2.2); ctx.fill();
      // swept highlights
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 30; i++) {
        ctx.strokeStyle = `rgba(255,246,224,${r() * .10})`; ctx.lineWidth = 4 + r() * 10;
        ctx.beginPath(); ctx.moveTo(r() * W, r() * H); ctx.lineTo(r() * W, r() * H); ctx.stroke();
      }
      ctx.restore();
      // tray rim
      ctx.strokeStyle = 'rgba(90,64,40,.35)'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, W - 12, H - 12);
      grain(ctx, 23, .04, 300);
    }
  });

  // Re-sort with the new members.
  const order = SG.styleFamilies.map(f => f.id);
  SG.styles.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family));
})();
