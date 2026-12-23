// 西式插画画风包：钢笔淡彩、彩色铅笔、油画棒、炭笔素描、复古海报。
// 接口见 ./_example.js；只写本文件，不碰 gallery.js 和其他 pack。

(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  const {
    W, H, TAU, G, PTH, paperGrain, grainDots, vignette, pal, rand,
    alpha, shade, fillPath, strokePath, clipDraw, paintShape, drawDetails,
  } = kit;

  // ---------------- 画法 ----------------

  const modes = {
    // 钢笔淡彩：极淡的两层水色 + 细钢笔斜排线，最后压一道轻轻抖的钢笔轮廓。
    penWash(c, fn, color, P) {
      c.save();
      c.filter = 'blur(1.4px)';
      fillPath(c, fn, color, 0.46, 0.9, 0.7);
      fillPath(c, fn, shade(color, 0.93), 0.28, -1.4, 0.5);
      c.restore();

      clipDraw(c, fn, () => {
        c.lineCap = 'round';
        c.strokeStyle = alpha('#3C3A35', 0.22);
        c.lineWidth = 0.55;
        for (let x = -H; x < W + H; x += 6.5) {
          if (rand() < 0.3) continue;
          const j = (rand() - 0.5) * 3;
          c.beginPath();
          c.moveTo(x + j, -8);
          c.lineTo(x + j - H * 0.6, H + 8);
          c.stroke();
        }
        c.strokeStyle = alpha('#3C3A35', 0.13);
        c.lineWidth = 0.45;
        for (let i = 0; i < 26; i++) {
          const x = rand() * W;
          const y = rand() * H;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 7 + rand() * 12, y + 4 + rand() * 9);
          c.stroke();
        }
      });

      strokePath(c, fn, alpha(P.ink, 0.72), 1.25, 0.85);
      strokePath(c, fn, alpha(P.ink, 0.22), 0.5, 0.6, 0.5, 0.6);
    },

    // 彩色铅笔：半透明底色留出纸白，再用方向一致的短笔触叠色，少量交叉线压暗部。
    pencilHatch(c, fn, color) {
      fillPath(c, fn, color, 0.62);
      clipDraw(c, fn, () => {
        c.lineCap = 'round';
        for (let i = 0; i < 52; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const ang = -0.42 + (rand() - 0.5) * 0.34;
          const len = 7 + rand() * 15;
          c.strokeStyle = alpha(shade(color, 0.84 + rand() * 0.3), 0.14 + rand() * 0.16);
          c.lineWidth = 0.7 + rand() * 0.7;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          c.stroke();
        }
        for (let i = 0; i < 16; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const ang = 0.62 + (rand() - 0.5) * 0.3;
          const len = 6 + rand() * 11;
          c.strokeStyle = alpha(shade(color, 0.8), 0.12);
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          c.stroke();
        }
      });
      strokePath(c, fn, shade(color, 0.72), 1.1, 0.4);
    },

    // 油画棒：满涂、宽笔触来回压色，刮出纸白细痕，边缘再补一道厚边和反光。
    oilPastel(c, fn, color) {
      fillPath(c, fn, color, 0.97);
      clipDraw(c, fn, () => {
        c.lineCap = 'round';
        for (let i = 0; i < 28; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const ang = -0.55 + (rand() - 0.5) * 0.8;
          const len = 12 + rand() * 26;
          c.strokeStyle = alpha(shade(color, 0.84 + rand() * 0.32), 0.3 + rand() * 0.35);
          c.lineWidth = 4 + rand() * 5.5;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          c.stroke();
        }
        c.strokeStyle = alpha('#FFF6E6', 0.5);
        c.lineWidth = 0.8;
        for (let i = 0; i < 9; i++) {
          const x = rand() * W;
          const y = rand() * H;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 6 + rand() * 8, y + (rand() - 0.5) * 4, x + 14 + rand() * 16, y + (rand() - 0.5) * 8);
          c.stroke();
        }
      });
      strokePath(c, fn, shade(color, 0.54), 2.2, 0.5);
      strokePath(c, fn, alpha('#FFF8E8', 0.2), 1.3, 0.55, -0.8, -1);
    },

    // 炭笔：先铺一层虚边灰，再画实色，内部用宽笔涂抹并补炭粉颗粒，轮廓两遍错位。
    charcoal(c, fn, color) {
      c.save();
      c.filter = 'blur(2.6px)';
      fillPath(c, fn, color, 0.66, 2.4, 3);
      c.restore();
      fillPath(c, fn, color, 0.9);

      clipDraw(c, fn, () => {
        c.lineCap = 'round';
        c.strokeStyle = alpha('#2E2C28', 0.13);
        for (let i = 0; i < 13; i++) {
          c.lineWidth = 6 + rand() * 7;
          const x = rand() * W;
          const y = rand() * H;
          const ang = (rand() - 0.5) * 1.6;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(ang) * (22 + rand() * 34), y + Math.sin(ang) * (22 + rand() * 34));
          c.stroke();
        }
        c.fillStyle = alpha('#2B2925', 0.2);
        for (let i = 0; i < 46; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.5 + rand() * 1.5, 0, TAU);
          c.fill();
        }
        c.strokeStyle = alpha('#FBFAF4', 0.32);
        c.lineWidth = 2.6;
        for (let i = 0; i < 5; i++) {
          const x = rand() * W;
          const y = rand() * H;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 8 + rand() * 12, y + (rand() - 0.5) * 7);
          c.stroke();
        }
      });

      strokePath(c, fn, '#2B2925', 1.9, 0.5, 0.7, 0.5);
      strokePath(c, fn, '#2B2925', 0.8, 0.55, -0.5, -0.4);
    },

    // 复古海报：平涂专色 + 轻微错版暗边 + 极细墨线，像丝网/石版印出来的旅行海报。
    posterPrint(c, fn, color, P) {
      fillPath(c, fn, color, 0.97);
      fillPath(c, fn, alpha(P.ink, 0.08), 1, 1.7, 1.3);
      clipDraw(c, fn, () => {
        c.fillStyle = alpha(P.ink, 0.06);
        for (let i = 0; i < 26; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.7 + rand() * 1.1, 0, TAU);
          c.fill();
        }
      });
      strokePath(c, fn, alpha(P.ink, 0.45), 0.9, 0.5);
    },
  };

  // ---------------- 覆盖层 ----------------

  const overlays = {
    // 钢笔淡彩：纸纹 + 一点点冷灰压边，保持安静。
    penWashPaper(c, P) {
      paperGrain(c, P.ink, 0.035);
      grainDots(c, P.ink, 90, 0.9, 0.03);
      vignette(c, '#4A4A44', 0.1);
    },

    // 彩色铅笔：粗纸牙和细小色粉点。
    pencilTooth(c, P) {
      paperGrain(c, P.ink, 0.05);
      grainDots(c, P.ink, 220, 1.2, 0.045);
      grainDots(c, P.paper, 90, 1.8, 0.3);
    },

    // 油画棒：整体纸屑、刮痕和边角的小脏点。
    oilPastelTexture(c, P) {
      paperGrain(c, P.ink, 0.03);
      grainDots(c, P.ink, 120, 1.4, 0.035);
      c.save();
      c.lineCap = 'round';
      c.strokeStyle = alpha('#FFF8E8', 0.3);
      c.lineWidth = 0.8;
      for (let i = 0; i < 12; i++) {
        const x = rand() * W;
        const y = rand() * H;
        const ang = (rand() - 0.5) * 0.8;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(ang) * (10 + rand() * 26), y + Math.sin(ang) * (10 + rand() * 26));
        c.stroke();
      }
      c.restore();
      vignette(c, '#5A3A22', 0.12);
    },

    // 炭笔：炭粉、粗纸纹、四角压暗。
    charcoalDust(c, P) {
      paperGrain(c, P.ink, 0.07);
      grainDots(c, P.ink, 200, 1.7, 0.1);
      grainDots(c, P.paper, 60, 1.2, 0.2);
      vignette(c, '#1B1A17', 0.26);
    },

    // 复古海报：印刷颗粒 + 辊痕 + 米色留边和细墨框。
    posterPrintFinish(c, P) {
      paperGrain(c, P.ink, 0.04);
      grainDots(c, P.ink, 240, 1.2, 0.06);
      c.save();
      c.strokeStyle = alpha(P.ink, 0.03);
      for (let i = 0; i < 14; i++) {
        c.lineWidth = 1 + rand() * 2;
        const y = rand() * H;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y + (rand() - 0.5) * 3);
        c.stroke();
      }
      c.strokeStyle = P.cream;
      c.lineWidth = 9;
      c.strokeRect(4.5, 4.5, W - 9, H - 9);
      c.strokeStyle = alpha(P.ink, 0.5);
      c.lineWidth = 0.9;
      c.strokeRect(10.5, 10.5, W - 21, H - 21);
      c.restore();
    },
  };

  // ---------------- 整场自定义 ----------------

  const customs = {
    // 炭笔素描自己排顺序：地面之后先压投影，再画树和人，明暗关系才立得住。
    charcoalScene(c, style, P) {
      c.fillStyle = P.sky;
      c.fillRect(0, 0, W, H);
      paperGrain(c, P.ink, 0.05);
      grainDots(c, P.ink, 130, 2.1, 0.04);

      const paint = (fn, color) => paintShape(c, fn, color, style, P);

      const sky = c.createLinearGradient(0, 0, 0, G.horizon);
      sky.addColorStop(0, alpha('#FFFFFF', 0.9));
      sky.addColorStop(1, alpha(P.hillFar, 0.4));
      c.save();
      c.fillStyle = sky;
      c.fillRect(0, 0, W, G.horizon);
      c.fillStyle = alpha(P.ink, 0.05);
      c.fillRect(0, 0, W, G.horizon);
      c.restore();

      paint(PTH.sun, P.sun);
      paint(PTH.hillFar, P.hillFar);
      paint(PTH.hillNear, P.hillNear);
      paint(PTH.ground, P.ground);

      // 树干/人物/树桩落在地上的炭粉投影
      c.save();
      c.filter = 'blur(7px)';
      c.fillStyle = alpha(P.ink, 0.2);
      for (const [x, y, rx, ry] of [
        [92, 314, 52, 9],
        [230, 319, 34, 7],
        [306, 319, 30, 6],
        [382, 313, 44, 7],
      ]) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, TAU);
        c.fill();
      }
      c.restore();

      paint(PTH.trunk, P.trunk);
      strokePath(c, PTH.branch, shade(P.trunk, 0.7), 3, 0.55);
      paint(PTH.canopyBack, P.treeDark);
      paint(PTH.canopy, P.tree);
      for (const t of kit.TUFTS) paint(t, P.grass);

      paint(PTH.stump, P.stump);
      paint(PTH.stumpTop, P.stumpTop);

      paint(PTH.farmerShoe, P.shoe);
      paint(PTH.farmerLegs, P.pants);
      paint(PTH.farmerBody, P.shirt);
      paint(PTH.farmerArm, P.shirt);
      paint(PTH.farmerHand, P.skin);
      paint(PTH.farmerHead, P.skin);
      paint(PTH.farmerHat, P.hat);

      paint(PTH.rabbitLegs, P.rabbitDark);
      paint(PTH.rabbitTail, P.cream);
      paint(PTH.rabbitEarA, P.rabbit);
      paint(PTH.rabbitEarB, P.rabbit);
      paint(PTH.rabbitEarInnerA, P.rabbitInner);
      paint(PTH.rabbitEarInnerB, P.rabbitInner);
      paint(PTH.rabbitBody, P.rabbit);
      paint(PTH.rabbitHead, P.rabbit);

      drawDetails(c, P);

      paint(kit.STONE_A, P.stone);
      paint(kit.STONE_B, P.stone);

      overlays.charcoalDust(c, P);
    },
  };

  // ---------------- 画风 ----------------

  const styles = [
    {
      id: 'penwash',
      name: '钢笔淡彩',
      en: 'Pen & Wash',
      desc: '细钢笔排线压住很淡的水色，像旧速写本里随手画的一张。',
      mode: 'penWash',
      bg: 'paper',
      pal: pal({
        sky: '#FAF5E8',
        skyTop: '#F6F1E3',
        skyBottom: '#F0E7D2',
        sun: '#EBD096',
        hillFar: '#D2E1C6',
        hillNear: '#B8D2AA',
        ground: '#B98F5C',
        grass: '#8FAE74',
        tree: '#BAD3A5',
        treeDark: '#98B88D',
        trunk: '#B58F67',
        stump: '#C7A47A',
        stumpTop: '#E0C196',
        skin: '#F6E0C4',
        shirt: '#B45E4A',
        pants: '#7E93B2',
        hat: '#E8D19C',
        shoe: '#7B6551',
        rabbit: '#FCF6E9',
        rabbitDark: '#DACFBC',
        rabbitInner: '#EBB5A3',
        cream: '#FCF6E9',
        stone: '#CAC2B1',
        ink: '#3F3B34',
        paper: '#FAF5E8',
        accent: '#C97C66',
        detail: '#3F3B34',
      }),
      tags: ['西式', '速写', '轻纹理'],
      meta: { cost: '中', fit: '高', motion: '中' },
      notes: {
        how: '两层 30% 透明水色打底，叠细钢笔斜排线，最后用略抖的 1px 钢笔线勾边。',
        play: '翻速写本、局部放大看笔触、拖动画纸。',
        consistency: '高，每个场景保留水面留白和同一角度排线即可。',
        risk: '中，排线太密会在 360px 宽糊成灰块，需控制线距和透明度。',
      },
      overlay: 'penWashPaper',
    },
    {
      id: 'coloredpencil',
      name: '彩色铅笔',
      en: 'Colored Pencil',
      desc: '细密的方向性笔触叠色，纸白从笔缝里透出来，软但不糊。',
      mode: 'pencilHatch',
      bg: 'paper',
      pal: pal({
        sky: '#F2EEDF',
        skyTop: '#F6F2E4',
        skyBottom: '#EDE5D1',
        sun: '#F0C56D',
        hillFar: '#CDDEC2',
        hillNear: '#AACB9B',
        ground: '#C79658',
        grass: '#83AC66',
        tree: '#80AA72',
        treeDark: '#608D5F',
        trunk: '#AA7D56',
        stump: '#B88A5C',
        stumpTop: '#D9AC7C',
        skin: '#F6D7B4',
        shirt: '#C6604D',
        pants: '#5D7BA9',
        hat: '#E6BF6F',
        shoe: '#6D5340',
        rabbit: '#FBF0DA',
        rabbitDark: '#D6C3A7',
        rabbitInner: '#E8A28F',
        cream: '#FFF8EC',
        stone: '#B8B0A0',
        ink: '#4A3B2C',
        paper: '#F8F3E6',
        accent: '#C6604D',
        detail: '#4A3B2C',
      }),
      tags: ['西式', '手绘', '柔和'],
      meta: { cost: '中', fit: '高', motion: '中' },
      notes: {
        how: '半透明底色留纸白，顺同一方向铺短笔触，暗部加一层反向交叉线。',
        play: '涂色、逐层叠色、观察纸纹。',
        consistency: '高，固定笔触角度和纸色就能跨场景统一。',
        risk: '中，笔触层数多，缩小后可能像噪点，且渲染成本偏高。',
      },
      overlay: 'pencilTooth',
    },
    {
      id: 'oilpastel',
      name: '油画棒',
      en: 'Oil Pastel',
      desc: '厚涂的饱和色块，宽笔触来回压，刮掉一点露出纸白。',
      mode: 'oilPastel',
      bg: 'paper',
      pal: pal({
        sky: '#8FC7E6',
        skyTop: '#7FBCE0',
        skyBottom: '#B5DAEC',
        sun: '#F5C94E',
        hillFar: '#9FD37B',
        hillNear: '#6FBA55',
        ground: '#E3A63F',
        grass: '#65B14A',
        tree: '#3E9B4D',
        treeDark: '#2C7A3F',
        trunk: '#B06A35',
        stump: '#C07A3C',
        stumpTop: '#E0A45A',
        skin: '#F7C792',
        shirt: '#E14B38',
        pants: '#2E5FA6',
        hat: '#F2B93E',
        shoe: '#4C3A2C',
        rabbit: '#FFF7E4',
        rabbitDark: '#CDBCA0',
        rabbitInner: '#EE8E78',
        cream: '#FFF7E4',
        stone: '#AFA594',
        ink: '#3A2A20',
        paper: '#FFF7E4',
        accent: '#E14B38',
        detail: '#3A2A20',
      }),
      tags: ['西式', '厚涂', '高饱和'],
      meta: { cost: '高', fit: '中', motion: '低' },
      notes: {
        how: '不透明满涂，宽笔触随机叠深浅，白线刮痕，最后加深色厚边和一条浅反光。',
        play: '放大看笔触和刮痕，换主色看饱和对比。',
        consistency: '中，同一套笔触角度和刮痕密度才能像一个系列。',
        risk: '高，笔触和刮痕每帧重画很贵，动效场景需降采样。',
      },
      overlay: 'oilPastelTexture',
    },
    {
      id: 'charcoal',
      name: '炭笔素描',
      en: 'Charcoal Sketch',
      desc: '黑白灰的课堂素描，炭粉涂抹加粗纸纹，明暗压得很实。',
      custom: 'charcoalScene',
      mode: 'charcoal',
      bg: 'white',
      pal: pal({
        sky: '#F7F5EF',
        skyTop: '#FFFFFF',
        skyBottom: '#E4E0D6',
        sun: '#EFECE4',
        hillFar: '#D8D4CA',
        hillNear: '#BDB8AC',
        ground: '#A8A398',
        grass: '#948F84',
        tree: '#777268',
        treeDark: '#575349',
        trunk: '#615C53',
        stump: '#7A756B',
        stumpTop: '#BDB7AC',
        skin: '#F5F2EB',
        shirt: '#DAD6CC',
        pants: '#4E4B46',
        hat: '#6F6A60',
        shoe: '#3A3833',
        rabbit: '#FCFAF3',
        rabbitDark: '#C9C3B7',
        rabbitInner: '#A9A398',
        cream: '#FCFAF3',
        stone: '#8F8A80',
        ink: '#2B2925',
        paper: '#F7F5EF',
        accent: '#4A4741',
        detail: '#2B2925',
      }),
      tags: ['西式', '素描', '黑白'],
      meta: { cost: '低', fit: '高', motion: '中' },
      notes: {
        how: '灰阶铺色，虚边打底，宽笔涂抹加炭粉颗粒，投影压在地面，轮廓画两遍。',
        play: '调光、看明暗层次、擦出高光。',
        consistency: '高，固定灰阶和投影方向即可复用。',
        risk: '中，灰阶一多容易脏，白兔和亮部要靠留白撑住。',
      },
      overlay: 'charcoalDust',
    },
    {
      id: 'vintageposter',
      name: '复古海报',
      en: 'Vintage Travel Poster',
      desc: '1950 年代旅行海报：四个专色平涂、错版颗粒、简洁几何轮廓。',
      mode: 'posterPrint',
      bg: 'paper',
      pal: pal({
        sky: '#F2E3C2',
        skyTop: '#F2E3C2',
        skyBottom: '#EAD9B8',
        sun: '#D9552F',
        hillFar: '#E0A33C',
        hillNear: '#265F5C',
        ground: '#E0A33C',
        grass: '#265F5C',
        tree: '#265F5C',
        treeDark: '#1E2B29',
        trunk: '#1E2B29',
        stump: '#1E2B29',
        stumpTop: '#F2E3C2',
        skin: '#F2E3C2',
        shirt: '#D9552F',
        pants: '#1E2B29',
        hat: '#D9552F',
        shoe: '#1E2B29',
        rabbit: '#F2E3C2',
        rabbitDark: '#1E2B29',
        rabbitInner: '#D9552F',
        cream: '#F2E3C2',
        stone: '#F2E3C2',
        ink: '#1E2B29',
        paper: '#F2E3C2',
        accent: '#D9552F',
        detail: '#1E2B29',
      }),
      tags: ['西式', '海报', '限定色'],
      meta: { cost: '低', fit: '高', motion: '高' },
      notes: {
        how: '米色纸配青绿、橘红、赭黄三个专色，全部平涂，加细墨线、错版暗边和颗粒。',
        play: '切换专色组合、做旧、裁成明信片。',
        consistency: '最高，四色一固定就像同一套印刷品。',
        risk: '低，唯一风险是平涂太干净，需靠颗粒和错版留住印刷味。',
      },
      overlay: 'posterPrintFinish',
    },
  ];

  return { modes, overlays, customs, styles };
});
