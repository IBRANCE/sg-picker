// 漫画与数字画风包：美式漫画、日式黑白漫画、故障艺术、蓝图、蒸汽波。
// 只往 kit 里加自己的 mode / pre / overlay / custom，不改 gallery.js。
(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  const {
    W,
    H,
    TAU,
    G,
    PTH,
    TUFTS,
    STONE_A,
    STONE_B,
    alpha,
    shade,
    mix,
    rgb,
    fillPath,
    strokePath,
    clipDraw,
    dot,
    line,
    pal,
    rand,
    vignette,
    rr,
  } = kit;

  // 通用：在给定路径内铺网点（y0/y1 用来跳过上半张，省循环）。
  function screentone(c, fn, color, step, radius, a, y0 = 0, y1 = H) {
    clipDraw(c, fn, () => {
      c.save();
      c.fillStyle = alpha(color, a);
      let row = 0;
      for (let y = y0; y <= y1; y += step, row++) {
        const off = row % 2 ? step / 2 : 0;
        for (let x = off; x <= W; x += step) {
          c.beginPath();
          c.arc(x, y, radius, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    });
  }

  // 通用：路径内斜线排线。
  function hatch(c, fn, color, step, a) {
    clipDraw(c, fn, () => {
      c.save();
      c.strokeStyle = alpha(color, a);
      c.lineWidth = 0.9;
      for (let x = -H; x < W; x += step) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + H, H);
        c.stroke();
      }
      c.restore();
    });
  }

  function luminance(color) {
    const [r, g, b] = rgb(color);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  // ---------------- 画法 ----------------

  const modes = {
    // 美式漫画：原色平涂 + 厚墨线 + 排线暗部。
    comicInk(c, fn, color, P) {
      fillPath(c, fn, color);
      if (luminance(color) < 0.88) hatch(c, fn, P.ink, 8, 0.16);
      strokePath(c, fn, P.ink, 2.2, 1);
      strokePath(c, fn, alpha(P.ink, 0.5), 0.9, 1, 1, 1.1);
    },

    // 日式黑白漫画：黑白平涂 + 网点 + 粗细两遍墨线。
    mangaInk(c, fn, color, P) {
      fillPath(c, fn, color);
      const lum = luminance(color);
      const toneGround =
        color === P.ground || color === P.hillNear || color === P.hillFar;
      if (toneGround) screentone(c, fn, P.ink, 5, 1.05, 0.34, 180);
      else if (lum < 0.62) hatch(c, fn, P.ink, lum < 0.4 ? 4 : 6, lum < 0.4 ? 0.34 : 0.16);
      strokePath(c, fn, P.ink, 2.4, 0.95);
      if (lum < 0.62) strokePath(c, fn, alpha(P.ink, 0.4), 0.9, 0.8, 0.8, 1);
    },

    // 故障艺术：红/青双通道错位 + 平涂 + 细亮边。
    glitchRGB(c, fn, color, P) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      fillPath(c, fn, '#FF2E88', 0.42, -4.5, 0.5);
      fillPath(c, fn, '#00E5FF', 0.42, 4.5, -0.5);
      c.restore();
      fillPath(c, fn, color, 0.92);
      clipDraw(c, fn, () => {
        c.save();
        for (let i = 0; i < 3; i++) {
          const y = rand() * H;
          c.globalAlpha = 0.16 + rand() * 0.16;
          c.fillStyle = i % 2 ? P.accent : '#FF2E88';
          c.fillRect(0, y, W, 1 + rand() * 3);
        }
        c.restore();
      });
      strokePath(c, fn, alpha(P.ink, 0.85), 1.1, 0.9);
      strokePath(c, fn, alpha(P.accent, 0.45), 0.7, 0.8, 2, 0);
    },

    // 蓝图：极淡填充 + 白色技术线 + 内部竖细线。
    blueprintLine(c, fn, color, P) {
      const lum = luminance(color);
      fillPath(c, fn, alpha(color, lum > 0.7 ? 0.5 : lum > 0.4 ? 0.34 : 0.24));
      clipDraw(c, fn, () => {
        c.save();
        c.strokeStyle = alpha(P.ink, 0.1);
        c.lineWidth = 0.7;
        for (let x = 0; x <= W; x += 8) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, H);
          c.stroke();
        }
        c.restore();
      });
      strokePath(c, fn, alpha(P.ink, 0.95), 2.1, 0.95);
      strokePath(c, fn, alpha(P.accent, 0.72), 1.05, 0.85, 0.8, 0.8);
    },

    // 蒸汽波：扁平色 + 青/粉错位描边 + 顶部白色高光。
    vaporFlat(c, fn, color, P) {
      fillPath(c, fn, alpha(P.accent, 0.32), 1, -3, 2);
      fillPath(c, fn, alpha('#FF4FA3', 0.28), 1, 3, -1);
      fillPath(c, fn, color, 0.96);
      strokePath(c, fn, alpha(P.ink, 0.5), 1, 0.8);
      strokePath(c, fn, alpha('#FFFFFF', 0.3), 0.7, 0.5, 0, -1);
    },
  };

  // ---------------- 覆盖层 ----------------

  const overlays = {
    // 日式黑白：天空速度线画在场景之前，让角色压在线上面。
    mangaSpeed(c, P) {
      c.save();
      c.beginPath();
      c.rect(0, 0, W, G.horizon);
      c.clip();
      c.strokeStyle = alpha(P.ink, 0.3);
      c.lineWidth = 0.9;
      for (let i = 0; i < 26; i++) {
        const a = 2.1 + (i / 25) * 1.9;
        const r0 = 150 + rand() * 40;
        c.beginPath();
        c.moveTo(420 + Math.cos(a) * r0, 250 + Math.sin(a) * r0);
        c.lineTo(420 + Math.cos(a) * 560, 250 + Math.sin(a) * 560);
        c.stroke();
      }
      c.restore();
    },

    // 美式漫画：印刷网点、动作线、画格边框、字幕框。
    comicOverlay(c, P) {
      c.save();
      c.fillStyle = alpha(P.ink, 0.1);
      for (let y = 0; y < G.horizon; y += 7) {
        const r = 0.4 + 1.5 * (1 - y / G.horizon);
        for (let x = 3; x < W; x += 7) {
          c.beginPath();
          c.arc(x + (y % 14 ? 3.5 : 0), y, r, 0, TAU);
          c.fill();
        }
      }
      c.restore();

      // 兔子身后的动作线
      c.save();
      c.strokeStyle = alpha(P.ink, 0.42);
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const a = -0.85 + (i / 8) * 1.7;
        const r0 = 42 + rand() * 8;
        const r1 = 70 + rand() * 22;
        c.beginPath();
        c.moveTo(402 + Math.cos(a) * r0, 278 + Math.sin(a) * r0);
        c.lineTo(402 + Math.cos(a) * r1, 278 + Math.sin(a) * r1);
        c.stroke();
      }
      c.restore();

      // 字幕框
      c.save();
      c.fillStyle = P.cream;
      c.strokeStyle = P.ink;
      c.lineWidth = 2;
      c.beginPath();
      rr(c, 13, 312, 118, 32, 3);
      c.fill();
      c.stroke();
      c.fillStyle = P.ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 13px "PingFang SC", "Noto Sans SC", sans-serif';
      c.fillText('守株待兔', 72, 325);
      c.font = '600 6px "Helvetica Neue", sans-serif';
      c.fillText('WAIT BY THE STUMP', 72, 337);
      c.restore();

      // 画格
      c.save();
      c.strokeStyle = P.ink;
      c.lineWidth = 5;
      c.strokeRect(2.5, 2.5, W - 5, H - 5);
      c.strokeStyle = alpha(P.paper, 0.55);
      c.lineWidth = 1;
      c.strokeRect(7.5, 7.5, W - 15, H - 15);
      c.restore();
    },

    // 日式黑白：速度线、留白边框、对白气泡、页码。
    mangaOverlay(c, P) {
      // 右上角网点渐变
      c.save();
      c.beginPath();
      c.rect(280, 0, 180, 150);
      c.clip();
      c.fillStyle = alpha(P.ink, 0.2);
      for (let y = 0; y < 150; y += 6) {
        for (let x = 280; x < W; x += 6) {
          const d = (x - 280) / 180 + y / 150;
          c.beginPath();
          c.arc(x, y, 0.3 + d * 1.5, 0, TAU);
          c.fill();
        }
      }
      c.restore();

      // 对白气泡
      c.save();
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = P.ink;
      c.lineWidth = 1.8;
      c.beginPath();
      rr(c, 300, 164, 66, 40, 17);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(340, 203);
      c.lineTo(352, 230);
      c.lineTo(359, 201);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = P.cream;
      c.beginPath();
      c.moveTo(342, 200);
      c.lineTo(351, 227);
      c.lineTo(356, 200);
      c.closePath();
      c.fill();
      for (let i = 0; i < 3; i++) dot(c, 320 + i * 13, 184, 2.4, P.ink, 0.9);
      c.restore();

      // 页面边框与页码
      c.save();
      c.strokeStyle = P.ink;
      c.lineWidth = 1.4;
      c.strokeRect(5.5, 5.5, W - 11, H - 11);
      c.fillStyle = alpha(P.ink, 0.75);
      c.textAlign = 'right';
      c.textBaseline = 'alphabetic';
      c.font = '600 8px "Courier New", monospace';
      c.fillText('01', W - 10, H - 12);
      c.restore();
    },

    // 故障：块状位移、扫描线、色带、抖动边框。
    glitchOverlay(c, P) {
      const cv = c.canvas;
      const sy = cv.height / H;
      c.save();
      // 只切天空和近地，避免把农夫与兔子整段抹掉
      const bands = [
        [18 + rand() * 70, 4 + rand() * 7],
        [128 + rand() * 50, 3 + rand() * 6],
        [326 + rand() * 10, 3 + rand() * 5],
      ];
      for (const [y, h] of bands) {
        const dx = Math.round((rand() - 0.5) * 22);
        c.drawImage(cv, 0, y * sy, cv.width, h * sy, dx, y, W, h);
      }
      c.restore();

      // 扫描线
      c.save();
      c.fillStyle = alpha('#000000', 0.18);
      for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
      c.fillStyle = alpha(P.accent, 0.05);
      for (let y = 1; y < H; y += 9) c.fillRect(0, y, W, 2);
      c.restore();

      // 噪块与色带
      c.save();
      for (let i = 0; i < 7; i++) {
        const x = rand() * W;
        const y = rand() * H;
        c.fillStyle = alpha(i % 2 ? P.accent : '#FF2E88', 0.14);
        c.fillRect(x, y, 8 + rand() * 34, 1 + rand() * 3);
      }
      c.strokeStyle = alpha(P.accent, 0.35);
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, G.horizon);
      c.lineTo(W, G.horizon);
      c.stroke();
      c.restore();

      // 色差边框
      c.save();
      c.strokeStyle = alpha('#FF2E88', 0.7);
      c.lineWidth = 1;
      c.strokeRect(1.5, 1.5, W - 4, H - 4);
      c.strokeStyle = alpha('#00E5FF', 0.7);
      c.strokeRect(3.5, 3.5, W - 4, H - 4);
      c.restore();
    },

    blueprintGrid,
    blueprintOverlay,
  };

  // ---------------- 自定义整场（蒸汽波） ----------------

  const customs = {
    vaporScene(c, style, P) {
      // 天空渐变
      const sky = c.createLinearGradient(0, 0, 0, G.horizon);
      sky.addColorStop(0, P.skyTop);
      sky.addColorStop(0.55, P.skyBottom);
      sky.addColorStop(1, mix(P.skyBottom, '#FF9AD5', 0.55));
      c.fillStyle = sky;
      c.fillRect(0, 0, W, G.horizon);

      // 星点
      c.save();
      for (let i = 0; i < 40; i++) {
        c.globalAlpha = 0.2 + rand() * 0.6;
        c.fillStyle = '#FFF3FF';
        c.beginPath();
        c.arc(rand() * W, rand() * 170, 0.5 + rand() * 1.2, 0, TAU);
        c.fill();
      }
      c.restore();

      // 远景山
      const paint = (fn, color) => modes.vaporFlat(c, fn, color, P);
      paint(PTH.hillFar, P.hillFar);

      // 条纹落日
      const cx = 348;
      const cy = 200;
      const r = 62;
      c.save();
      const glow = c.createRadialGradient(cx, cy, 10, cx, cy, r * 1.9);
      glow.addColorStop(0, alpha('#FFD36E', 0.35));
      glow.addColorStop(1, alpha('#FF4FA3', 0));
      c.fillStyle = glow;
      c.fillRect(cx - r * 1.9, cy - r * 1.9, r * 3.8, r * 3.8);
      for (let dy = -r; dy < r; dy += 8) {
        const half = Math.sqrt(Math.max(0, r * r - dy * dy));
        const t = (dy + r) / (2 * r);
        c.fillStyle = mix('#FFE58A', '#FF3D9A', t);
        c.fillRect(cx - half, cy + dy, half * 2, 5);
      }
      c.restore();

      // 近景山与地面
      paint(PTH.hillNear, P.hillNear);
      paint(PTH.ground, P.ground);

      // 地平线霓虹
      line(c, 0, G.horizon, W, G.horizon, alpha('#53E0FF', 0.65), 1.4);

      // 地面透视网格
      c.save();
      c.beginPath();
      c.rect(0, G.horizon, W, H - G.horizon);
      c.clip();
      c.lineWidth = 0.8;
      c.strokeStyle = alpha('#53E0FF', 0.34);
      for (let i = 0; i <= 11; i++) {
        const y = G.horizon + (H - G.horizon) * Math.pow(i / 11, 2);
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.strokeStyle = alpha('#FF4FA3', 0.32);
      for (let x = -600; x <= 1060; x += 62) {
        c.beginPath();
        c.moveTo(230, G.horizon);
        c.lineTo(x, H);
        c.stroke();
      }
      c.restore();

      // 树
      paint(PTH.trunk, P.trunk);
      strokePath(c, PTH.branch, shade(P.trunk, 0.8), 3, 0.5);
      paint(PTH.canopyBack, P.treeDark);
      paint(PTH.canopy, P.tree);
      for (const t of TUFTS) paint(t, P.grass);

      // 树桩
      paint(PTH.stump, P.stump);
      paint(PTH.stumpTop, P.stumpTop);

      // 农夫
      paint(PTH.farmerShoe, P.shoe);
      paint(PTH.farmerLegs, P.pants);
      paint(PTH.farmerBody, P.shirt);
      paint(PTH.farmerArm, P.shirt);
      paint(PTH.farmerHand, P.skin);
      paint(PTH.farmerHead, P.skin);
      paint(PTH.farmerHat, P.hat);

      // 兔子
      paint(PTH.rabbitLegs, P.rabbitDark);
      paint(PTH.rabbitTail, P.cream);
      paint(PTH.rabbitEarA, P.rabbit);
      paint(PTH.rabbitEarB, P.rabbit);
      paint(PTH.rabbitEarInnerA, P.rabbitInner);
      paint(PTH.rabbitEarInnerB, P.rabbitInner);
      paint(PTH.rabbitBody, P.rabbit);
      paint(PTH.rabbitHead, P.rabbit);

      kit.drawDetails(c, P);

      paint(STONE_A, P.stone);
      paint(STONE_B, P.stone);

      // 扫描线与暗角
      c.save();
      c.fillStyle = alpha('#12002A', 0.09);
      for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
      c.restore();
      vignette(c, '#16002E', 0.3);

      // 左下角镀铬标题
      c.save();
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.font = '700 15px "PingFang SC", "Noto Sans SC", sans-serif';
      c.fillStyle = alpha('#FF4FA3', 0.9);
      c.fillText('守株待兔', 17, 338);
      c.fillStyle = alpha('#53E0FF', 0.9);
      c.fillText('守株待兔', 19, 340);
      c.fillStyle = '#FFF6FF';
      c.fillText('守株待兔', 18, 339);
      c.font = '600 6px "Helvetica Neue", sans-serif';
      c.fillStyle = alpha('#FFF6FF', 0.8);
      c.fillText('S H O U   Z H U   D A I   T U', 19, 348);
      c.restore();
    },
  };

  // 蓝图网格放在场景之前，让线条压在网格上。
  function blueprintGrid(c, P) {
    c.save();
    c.lineWidth = 0.6;
    c.strokeStyle = alpha(P.ink, 0.06);
    for (let x = 0; x <= W; x += 10) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    for (let y = 0; y <= H; y += 10) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    c.strokeStyle = alpha(P.ink, 0.14);
    c.lineWidth = 0.9;
    for (let x = 0; x <= W; x += 50) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    for (let y = 0; y <= H; y += 50) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    // 地平线基准
    c.setLineDash([6, 4]);
    c.strokeStyle = alpha(P.ink, 0.35);
    c.beginPath();
    c.moveTo(0, G.horizon);
    c.lineTo(W, G.horizon);
    c.stroke();
    c.restore();
  }

  function blueprintOverlay(c, P) {
    const ink = alpha(P.ink, 0.9);
    const dim = alpha(P.accent, 0.65);
    c.save();
    c.lineWidth = 0.8;
    c.strokeStyle = ink;
    c.fillStyle = ink;
    c.font = '600 7px "Courier New", monospace';
    c.textBaseline = 'middle';

    // 图框与角标
    c.strokeRect(5.5, 5.5, W - 11, H - 11);
    c.strokeStyle = alpha(P.ink, 0.3);
    c.strokeRect(11.5, 11.5, W - 23, H - 23);
    c.strokeStyle = ink;
    for (const [x, y, sx, sy] of [
      [5, 5, 1, 1],
      [W - 5, 5, -1, 1],
      [5, H - 5, 1, -1],
      [W - 5, H - 5, -1, -1],
    ]) {
      c.beginPath();
      c.moveTo(x + sx * 16, y);
      c.lineTo(x, y);
      c.lineTo(x, y + sy * 16);
      c.stroke();
    }

    // 树桩中心线与直径标注
    c.save();
    c.setLineDash([9, 4, 2, 4]);
    c.strokeStyle = alpha(P.ink, 0.45);
    c.beginPath();
    c.moveTo(306, 238);
    c.lineTo(306, 330);
    c.stroke();
    c.beginPath();
    c.moveTo(268, 277);
    c.lineTo(344, 277);
    c.stroke();
    c.restore();

    c.strokeStyle = dim;
    c.setLineDash([]);
    c.beginPath();
    c.moveTo(278, 326);
    c.lineTo(334, 326);
    c.stroke();
    for (const x of [278, 334]) {
      c.beginPath();
      c.moveTo(x, 321);
      c.lineTo(x + 4, 331);
      c.stroke();
    }
    c.fillStyle = alpha(P.ground, 0.9);
    c.fillRect(291, 320, 30, 11);
    c.fillStyle = dim;
    c.textAlign = 'center';
    c.fillText('W 56', 306, 326);

    // 农夫高度标注
    c.strokeStyle = dim;
    c.beginPath();
    c.moveTo(194, 208);
    c.lineTo(194, 316);
    c.stroke();
    for (const y of [208, 316]) {
      c.beginPath();
      c.moveTo(189, y);
      c.lineTo(199, y + 4);
      c.stroke();
    }
    c.save();
    c.translate(188, 262);
    c.rotate(-Math.PI / 2);
    c.fillStyle = alpha(P.ground, 0.9);
    c.fillRect(-24, -5, 48, 10);
    c.fillStyle = dim;
    c.textAlign = 'center';
    c.fillText('H 108', 0, 0);
    c.restore();

    // 太阳半径标注
    c.save();
    c.setLineDash([3, 3]);
    c.strokeStyle = alpha(P.ink, 0.55);
    c.beginPath();
    c.arc(G.sun.x, G.sun.y, 32, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    c.beginPath();
    c.moveTo(356, 52);
    c.lineTo(314, 42);
    c.stroke();
    c.restore();
    c.fillStyle = dim;
    c.textAlign = 'left';
    c.fillText('SUN  R26', 272, 40);

    // 农夫与兔子引线
    c.strokeStyle = alpha(P.ink, 0.5);
    c.beginPath();
    c.moveTo(206, 236);
    c.lineTo(166, 250);
    c.stroke();
    c.fillStyle = dim;
    c.textAlign = 'right';
    c.fillText('FARMER', 164, 252);

    c.strokeStyle = alpha(P.ink, 0.5);
    c.beginPath();
    c.moveTo(398, 258);
    c.lineTo(426, 228);
    c.stroke();
    c.fillStyle = dim;
    c.textAlign = 'left';
    c.fillText('RABBIT', 412, 222);

    // 树干标注
    c.textAlign = 'left';
    c.fillStyle = dim;
    c.fillText('TRUNK', 104, 300);
    c.strokeStyle = alpha(P.ink, 0.45);
    c.beginPath();
    c.moveTo(100, 296);
    c.lineTo(88, 286);
    c.stroke();

    // 标题栏
    c.fillStyle = alpha(P.sky, 0.86);
    c.fillRect(344, 316, 102, 34);
    c.strokeStyle = ink;
    c.strokeRect(344, 316, 102, 34);
    c.beginPath();
    c.moveTo(344, 327);
    c.lineTo(446, 327);
    c.moveTo(344, 338);
    c.lineTo(446, 338);
    c.stroke();
    c.fillStyle = ink;
    c.textAlign = 'left';
    c.font = '700 7px "Courier New", monospace';
    c.fillText('SHOU ZHU DAI TU', 348, 322);
    c.font = '600 6px "Courier New", monospace';
    c.fillText('SCALE 1:1   UNITS px', 348, 333);
    c.fillText('SHEET A-01   2026', 348, 344);
    c.restore();
  }

  // ---------------- 画风定义 ----------------

  const styles = [
    {
      id: 'americancomic',
      name: '美式漫画',
      en: 'American Comic',
      desc: '粗墨线、半调网点、原色平涂加动作线，像一页印刷漫画。',
      mode: 'comicInk',
      bg: 'paper',
      pal: pal({
        sky: '#F6E8C8',
        skyTop: '#F2D9A8',
        skyBottom: '#FBF0D8',
        sun: '#F2B32C',
        hillFar: '#86B756',
        hillNear: '#4E8C3A',
        ground: '#D99245',
        grass: '#5D9B3C',
        tree: '#2E7D4F',
        treeDark: '#1C5A3B',
        trunk: '#8A4B2A',
        stump: '#A8622F',
        stumpTop: '#E8C08A',
        skin: '#F6C89A',
        shirt: '#CE3A2E',
        pants: '#2B4C9B',
        hat: '#F2C230',
        shoe: '#3A2A1E',
        rabbit: '#FFFBF0',
        rabbitDark: '#C9BCA6',
        rabbitInner: '#F08080',
        cream: '#FFFBF0',
        stone: '#B9AD97',
        ink: '#191310',
        paper: '#F6E8C8',
        accent: '#E23B2B',
        detail: '#191310',
      }),
      tags: ['美式', '网点', '强墨线'],
      meta: { cost: '中', fit: '高', motion: '高' },
      notes: {
        how: '原色平涂、2–3px 厚墨线、暗部排线与全局半调网点，底部加字幕框。',
        play: '适合分格叙事、点按出音效字、拖拽角色摔出画面。',
        consistency: '高，角色只要保持同一套粗墨线和四原色就能连成一页。',
        risk: '中，网点与排线叠太多会脏，360px 下要控制线宽和点数。',
      },
      overlay: 'comicOverlay',
    },
    {
      id: 'manga',
      name: '日式黑白漫画',
      en: 'Manga',
      desc: '黑白高对比、网点纸、速度线与大量留白，一页少年漫画。',
      mode: 'mangaInk',
      bg: 'white',
      pal: pal({
        sky: '#FFFFFF',
        skyTop: '#FFFFFF',
        skyBottom: '#F4F4F4',
        sun: '#FFFFFF',
        hillFar: '#C8C8C8',
        hillNear: '#969696',
        ground: '#CFCFCF',
        grass: '#8A8A8A',
        tree: '#8A8A8A',
        treeDark: '#3A3A3A',
        trunk: '#8C8C8C',
        stump: '#A8A8A8',
        stumpTop: '#F2F2F2',
        skin: '#FFFFFF',
        shirt: '#3C3C3C',
        pants: '#767676',
        hat: '#D6D6D6',
        shoe: '#1E1E1E',
        rabbit: '#FFFFFF',
        rabbitDark: '#8F8F8F',
        rabbitInner: '#C9C9C9',
        cream: '#FFFFFF',
        stone: '#B0B0B0',
        ink: '#111111',
        paper: '#FFFFFF',
        accent: '#111111',
        detail: '#111111',
      }),
      tags: ['日式', '黑白', '网点纸'],
      meta: { cost: '中', fit: '高', motion: '中' },
      notes: {
        how: '纯黑白灰、路径内网点和排线、粗墨线，背景用速度线和留白。',
        play: '适合翻页、分镜推进、点击放大一个定格。',
        consistency: '高，但人物必须靠轮廓区分，不能依赖颜色。',
        risk: '中，灰度层次太少会糊成一片，网点密度要按形状分开。',
      },
      pre: 'mangaSpeed',
      overlay: 'mangaOverlay',
    },
    {
      id: 'glitch',
      name: '故障艺术',
      en: 'Glitch Art',
      desc: '暗底、RGB 错位、扫描线和块状位移，像信号损坏的一帧。',
      mode: 'glitchRGB',
      bg: 'gradient',
      pal: pal({
        sky: '#0B0E1A',
        skyTop: '#0A0D18',
        skyBottom: '#2A0F33',
        sun: '#FF2E88',
        hillFar: '#1C2B4F',
        hillNear: '#123A46',
        ground: '#101826',
        grass: '#26D9C0',
        tree: '#1F7A6B',
        treeDark: '#0B3B44',
        trunk: '#5A3FA8',
        stump: '#2E3A6B',
        stumpTop: '#7A4BC0',
        skin: '#D8C8FF',
        shirt: '#FF3B6B',
        pants: '#2B3F8C',
        hat: '#00E5FF',
        shoe: '#0A0D16',
        rabbit: '#F2F7FF',
        rabbitDark: '#6B7A99',
        rabbitInner: '#FF3B6B',
        cream: '#F2F7FF',
        stone: '#3A4160',
        ink: '#05070D',
        paper: '#0B0E1A',
        accent: '#00E5FF',
        detail: '#05070D',
      }),
      tags: ['数字', '故障', '暗底'],
      meta: { cost: '中', fit: '中', motion: '高' },
      notes: {
        how: '红/青通道错位平涂、扫描线、随机横条位移与噪块，全部在 2D 画布内完成。',
        play: '适合点击闪断、拖拽撕裂画面、状态切换时抖动。',
        consistency: '中，角色靠轮廓和高饱和色保持识别，位移幅度要统一。',
        risk: '中，块状位移依赖画布自身拷贝，频繁重绘时要注意性能。',
      },
      overlay: 'glitchOverlay',
    },
    {
      id: 'blueprint',
      name: '蓝图',
      en: 'Blueprint',
      desc: '深青底、白色技术线、网格与尺寸标注，像一张工程图。',
      mode: 'blueprintLine',
      bg: 'gradient',
      pal: pal({
        sky: '#0B2C3A',
        skyTop: '#0E3A4C',
        skyBottom: '#0B2C3A',
        sun: '#7FE3FF',
        hillFar: '#1B5468',
        hillNear: '#164150',
        ground: '#0E3546',
        grass: '#3FB6C9',
        tree: '#1F6E82',
        treeDark: '#134955',
        trunk: '#2C90A8',
        stump: '#2C90A8',
        stumpTop: '#4FB9CF',
        skin: '#BFEFFF',
        shirt: '#7FE3FF',
        pants: '#3A9CB5',
        hat: '#A8F0FF',
        shoe: '#0A2230',
        rabbit: '#EAFBFF',
        rabbitDark: '#6FB8CC',
        rabbitInner: '#9FE7F5',
        cream: '#EAFBFF',
        stone: '#2F7F93',
        ink: '#DFF7FF',
        paper: '#0B2C3A',
        accent: '#7FE3FF',
        detail: '#FFFFFF',
      }),
      tags: ['工程图', '线稿', '网格'],
      meta: { cost: '低', fit: '高', motion: '中' },
      notes: {
        how: '深青底、10/50px 双层网格、极淡填充配白色线，再叠尺寸线与标题栏。',
        play: '适合点击量尺寸、拖拽部件、拆解装配。',
        consistency: '很高，所有东西都按同一套线宽和网格画。',
        risk: '低，字和线在 360px 下偏细，要保证标注字号不低于 7px。',
      },
      pre: 'blueprintGrid',
      overlay: 'blueprintOverlay',
    },
    {
      id: 'vaporwave',
      name: '蒸汽波',
      en: 'Vaporwave',
      desc: '粉青渐变、条纹落日、透视网格，扁平又怀旧的 80 年代。',
      custom: 'vaporScene',
      bg: 'gradient',
      pal: pal({
        sky: '#2B0B57',
        skyTop: '#2B0B57',
        skyBottom: '#FF6FB5',
        sun: '#FFD36E',
        hillFar: '#5A2A8C',
        hillNear: '#3B1C68',
        ground: '#120A2A',
        grass: '#FF6FB5',
        tree: '#2FD6C0',
        treeDark: '#1E8C8C',
        trunk: '#6E3FA8',
        stump: '#7A4BC0',
        stumpTop: '#FFB3D9',
        skin: '#FFE0D0',
        shirt: '#FF4FA3',
        pants: '#4B3FA8',
        hat: '#53E0FF',
        shoe: '#1B1035',
        rabbit: '#FFF6FF',
        rabbitDark: '#8C7BB8',
        rabbitInner: '#FF9BCB',
        cream: '#FFF6FF',
        stone: '#3F2A6B',
        ink: '#160B2E',
        paper: '#2B0B57',
        accent: '#53E0FF',
        detail: '#160B2E',
      }),
      tags: ['数字', '80年代', '渐变'],
      meta: { cost: '中', fit: '高', motion: '高' },
      notes: {
        how: '粉青天空渐变、横条落日、透视网格地面，角色用青/粉错位扁涂。',
        play: '适合拖拽滑行、开关灯换夜景、点击落日变色。',
        consistency: '高，统一用青、粉、紫三色和扁平轮廓就能成系列。',
        risk: '中，渐变加网格容易抢主体，角色必须保留深色描边。',
      },
    },
  ];

  return { modes, overlays, customs, styles };
});
