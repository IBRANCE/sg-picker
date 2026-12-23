// 中国民间/传统画风包：青花瓷、汉画像石拓片、漆画、唐卡、农民画。
// 只依赖 kit；随机全部走 rand()，不碰 DOM、图片、外部字体。

(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  const {
    W, H, TAU, G, PTH, TUFTS, STONE_A, STONE_B, pal,
    alpha, shade, mix, fillPath, strokePath, clipDraw, dot, line,
    vignette, rand,
  } = kit;

  // ---------------- 包内小工具 ----------------

  // 五瓣小花：农民画里的“随手添花”。
  const petalFlower = (c, x, y, r, petal, heart) => {
    c.save();
    c.fillStyle = petal;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, 0, TAU);
      c.fill();
    }
    c.fillStyle = heart;
    c.beginPath();
    c.arc(x, y, r * 0.6, 0, TAU);
    c.fill();
    c.restore();
  };

  // ---------------- 画法模式 ----------------

  const modes = {
    // 青花：白瓷上淡蓝分水，钴蓝细线勾边，最后留一道釉光。
    porcelain(c, fn, color, P) {
      fillPath(c, fn, mix(color, P.glazeWhite, 0.12), 0.95);
      fillPath(c, fn, mix(color, P.glazeWhite, 0.35), 0.25, 0, 1.6);
      clipDraw(c, fn, () => {
        c.fillStyle = alpha(P.cobalt, 0.12);
        for (let i = 0; i < 2; i++) {
          c.beginPath();
          c.ellipse(rand() * W, rand() * H, 12 + rand() * 22, 5 + rand() * 9, rand() * TAU, 0, TAU);
          c.fill();
        }
        c.fillStyle = alpha('#FFFFFF', 0.5);
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.5 + rand() * 1, 0, TAU);
          c.fill();
        }
      });
      strokePath(c, fn, P.cobalt, 1.7, 0.92);
      strokePath(c, fn, alpha('#FFFFFF', 0.55), 0.55, 0.85, -0.6, -0.6);
    },

    // 漆画：厚漆叠色、金线收边、局部一道高光，再撒几粒螺钿。
    lacquer(c, fn, color, P) {
      fillPath(c, fn, shade(color, 0.62), 1, 1.3, 2.4);
      fillPath(c, fn, color);
      clipDraw(c, fn, () => {
        if (rand() < 0.4) {
          c.fillStyle = alpha('#FFF3D9', 0.14);
          c.beginPath();
          c.ellipse(rand() * W, rand() * H, 6 + rand() * 16, 2 + rand() * 4, rand() * TAU, 0, TAU);
          c.fill();
        }
        c.strokeStyle = alpha(P.lacquerGold, 0.16);
        c.lineWidth = 0.9;
        for (let i = 0; i < 2; i++) {
          const x = rand() * W;
          const y = rand() * H;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 6, y - 3, x + 12, y + 1);
          c.stroke();
        }
        for (let i = 0; i < 2; i++) {
          c.fillStyle = alpha(i ? P.shellA : P.shellB, 0.22);
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.8 + rand() * 1.6, 0, TAU);
          c.fill();
        }
      });
      strokePath(c, fn, P.lacquerGold, 1.15, 0.9);
      strokePath(c, fn, alpha('#FFF0C8', 0.3), 0.5, 0.7, -0.6, -0.6);
    },

    // 唐卡：矿物色平涂，内收一道暗线，最外面压细金线。
    thangka(c, fn, color, P) {
      fillPath(c, fn, color);
      fillPath(c, fn, shade(color, 0.82), 0.65, 1, 2);
      clipDraw(c, fn, () => {
        c.fillStyle = alpha('#FFF0C0', 0.16);
        for (let i = 0; i < 2; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.7 + rand() * 1.4, 0, TAU);
          c.fill();
        }
      });
      strokePath(c, fn, P.mineralInk, 0.8, 0.4, 0.7, 0.8);
      strokePath(c, fn, P.thangkaGold, 1.05, 0.95);
    },

    // 农民画：高饱和平涂、手抖粗轮廓，里面塞两笔小花点。
    peasant(c, fn, color, P) {
      fillPath(c, fn, color);
      clipDraw(c, fn, () => {
        for (let i = 0; i < 2; i++) {
          const x = rand() * W;
          const y = rand() * H;
          if (rand() < 0.55) {
            petalFlower(c, x, y, 2.2 + rand() * 1.6, alpha(P.peasantCream, 0.65), alpha(P.accent, 0.5));
          } else {
            c.globalAlpha = 0.55;
            c.strokeStyle = P.peasantCream;
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(x - 4, y);
            c.quadraticCurveTo(x, y - 3.4, x + 4, y);
            c.stroke();
          }
        }
      });
      strokePath(c, fn, P.peasantInk, 3.6, 1);
      strokePath(c, fn, P.peasantInk, 1.5, 0.55, 1.2, 0.9);
      strokePath(c, fn, alpha(P.peasantCream, 0.5), 0.9, 0.7, -1.2, -1.2);
    },
  };

  // ---------------- 覆盖层 ----------------

  const overlays = {
    // 青花：开片、青花边饰、釉面斜光。
    porcelainCrackle(c, P) {
      c.save();
      // 边饰：双圈钴蓝 + 花点
      c.strokeStyle = alpha(P.cobalt, 0.72);
      c.lineWidth = 1.5;
      c.strokeRect(8, 8, W - 16, H - 16);
      c.strokeStyle = alpha(P.cobalt, 0.42);
      c.lineWidth = 0.7;
      c.strokeRect(13.5, 13.5, W - 27, H - 27);
      c.fillStyle = alpha(P.cobalt, 0.5);
      for (let x = 25; x < W - 18; x += 22) {
        c.beginPath();
        c.arc(x, 10.8, 1.7, 0, TAU);
        c.fill();
        c.beginPath();
        c.ellipse(x + 10.5, 10.8, 3, 1.3, 0, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(x, H - 10.8, 1.7, 0, TAU);
        c.fill();
        c.beginPath();
        c.ellipse(x + 10.5, H - 10.8, 3, 1.3, 0, 0, TAU);
        c.fill();
      }
      for (let y = 28; y < H - 22; y += 22) {
        c.beginPath();
        c.arc(10.8, y, 1.5, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(W - 10.8, y, 1.5, 0, TAU);
        c.fill();
      }
      // 四角如意云头
      const corners = [[13, 13, 1, 1], [W - 13, 13, -1, 1], [13, H - 13, 1, -1], [W - 13, H - 13, -1, -1]];
      c.strokeStyle = alpha(P.cobalt, 0.55);
      c.lineWidth = 1.1;
      for (const [x, y, sx, sy] of corners) {
        c.beginPath();
        c.moveTo(x, y + 15 * sy);
        c.quadraticCurveTo(x + 2 * sx, y + 2 * sy, x + 15 * sx, y);
        c.stroke();
        c.beginPath();
        c.arc(x + 7 * sx, y + 7 * sy, 5.5, 0, TAU);
        c.stroke();
      }
      // 釉面开片
      c.strokeStyle = alpha(P.cobalt, 0.13);
      c.lineWidth = 0.65;
      for (let i = 0; i < 16; i++) {
        let x = rand() * W;
        let y = rand() * H;
        c.beginPath();
        c.moveTo(x, y);
        const segs = 2 + Math.floor(rand() * 4);
        for (let s = 0; s < segs; s++) {
          x += (rand() - 0.5) * 44;
          y += (rand() - 0.5) * 38;
          c.lineTo(x, y);
        }
        c.stroke();
        if (rand() < 0.55) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (rand() - 0.5) * 22, y + (rand() - 0.5) * 20);
          c.stroke();
        }
      }
      // 釉光
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, alpha('#FFFFFF', 0));
      g.addColorStop(0.4, alpha('#FFFFFF', 0.1));
      g.addColorStop(0.52, alpha('#FFFFFF', 0.015));
      g.addColorStop(0.62, alpha('#FFFFFF', 0.075));
      g.addColorStop(1, alpha('#FFFFFF', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    },

    // 漆画：黑漆底的暖反光与刷痕（在场景之前）。
    lacquerGround(c, P) {
      c.save();
      const g = c.createRadialGradient(140, 80, 24, 190, 200, 470);
      g.addColorStop(0, alpha(P.lacquerWarm, 0.5));
      g.addColorStop(0.55, alpha(P.lacquerWarm, 0.12));
      g.addColorStop(1, alpha('#000000', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = alpha('#FFFFFF', 0.03);
      c.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const y = rand() * H;
        c.beginPath();
        c.moveTo(rand() * 60, y);
        c.lineTo(W - rand() * 60, y + (rand() - 0.5) * 5);
        c.stroke();
      }
      c.restore();
    },

    // 漆画：描金框、卷草角饰、螺钿碎片与金粉。
    lacquerTrim(c, P) {
      c.save();
      c.strokeStyle = alpha(P.lacquerGold, 0.85);
      c.lineWidth = 1.2;
      c.strokeRect(7.5, 7.5, W - 15, H - 15);
      c.strokeStyle = alpha(P.lacquerGold, 0.42);
      c.lineWidth = 0.6;
      c.strokeRect(11.5, 11.5, W - 23, H - 23);
      const corners = [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]];
      c.strokeStyle = alpha(P.lacquerGold, 0.5);
      c.lineWidth = 1;
      for (const [x, y, sx, sy] of corners) {
        c.beginPath();
        c.moveTo(x, y + 18 * sy);
        c.quadraticCurveTo(x + 3 * sx, y + 3 * sy, x + 10 * sx, y + 3 * sy);
        c.quadraticCurveTo(x + 3 * sx, y + 6 * sy, x + 4 * sx, y + 13 * sy);
        c.stroke();
        c.beginPath();
        c.arc(x + 12 * sx, y + 9 * sy, 2.6, 0, TAU);
        c.stroke();
      }
      // 螺钿：不规则小片
      for (let i = 0; i < 26; i++) {
        const x = 16 + rand() * (W - 32);
        const y = 16 + rand() * (H - 32);
        const r = 1.2 + rand() * 3.2;
        const a = rand() * TAU;
        c.globalAlpha = 0.12 + rand() * 0.2;
        c.fillStyle = i % 3 === 0 ? P.shellA : i % 3 === 1 ? P.shellB : P.shellC;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        c.lineTo(x + Math.cos(a + 2.2) * r * 0.9, y + Math.sin(a + 2.2) * r * 0.9);
        c.lineTo(x + Math.cos(a + 3.9) * r * 1.2, y + Math.sin(a + 3.9) * r * 1.2);
        c.closePath();
        c.fill();
      }
      c.globalAlpha = 0.5;
      c.fillStyle = P.lacquerGold;
      for (let i = 0; i < 24; i++) {
        c.beginPath();
        c.arc(rand() * W, rand() * H, 0.4 + rand() * 0.8, 0, TAU);
        c.fill();
      }
      c.restore();
    },

    // 唐卡：天空矿彩云纹、背光金环（在场景之前）。
    thangkaSky(c, P) {
      c.save();
      c.strokeStyle = alpha(P.thangkaGold, 0.26);
      c.lineWidth = 0.9;
      for (let i = 0; i < 8; i++) {
        const x = 34 + rand() * (W - 68);
        const y = 22 + rand() * 150;
        const r = 7 + rand() * 9;
        c.beginPath();
        c.arc(x, y, r, 0.5, 3.7);
        c.stroke();
        c.beginPath();
        c.arc(x + r + 3, y - 3, r * 0.5, 2.2, 5.8);
        c.stroke();
      }
      c.strokeStyle = alpha(P.thangkaGold, 0.5);
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(G.sun.x, G.sun.y, G.sun.r + 12, 0, TAU);
      c.stroke();
      c.strokeStyle = alpha(P.thangkaGold, 0.22);
      c.lineWidth = 1;
      c.beginPath();
      c.arc(G.sun.x, G.sun.y, G.sun.r + 20, 0, TAU);
      c.stroke();
      c.fillStyle = alpha('#F3DCA0', 0.11);
      for (let i = 0; i < 90; i++) {
        c.beginPath();
        c.arc(rand() * W, rand() * H, 0.4 + rand() * 1.1, 0, TAU);
        c.fill();
      }
      c.restore();
    },

    // 唐卡：深色外框 + 密集金色边饰（叠在场景之上）。
    thangkaTrim(c, P) {
      const b = 18;
      c.save();
      c.fillStyle = P.thangkaFrame;
      c.fillRect(0, 0, W, b);
      c.fillRect(0, H - b, W, b);
      c.fillRect(0, 0, b, H);
      c.fillRect(W - b, 0, b, H);
      c.strokeStyle = alpha(P.thangkaGold, 0.9);
      c.lineWidth = 1.1;
      c.strokeRect(2.5, 2.5, W - 5, H - 5);
      c.strokeStyle = alpha(P.thangkaGold, 0.5);
      c.lineWidth = 0.7;
      c.strokeRect(b - 1.5, b - 1.5, W - (b - 1.5) * 2, H - (b - 1.5) * 2);
      // 边饰：连排小菱形
      c.fillStyle = alpha(P.thangkaGold, 0.7);
      const diamond = (x, y, r) => {
        c.beginPath();
        c.moveTo(x, y - r);
        c.lineTo(x + r, y);
        c.lineTo(x, y + r);
        c.lineTo(x - r, y);
        c.closePath();
        c.fill();
      };
      for (let x = b + 8; x < W - b - 4; x += 15) {
        diamond(x, b - 9, 3.2);
        diamond(x, H - b + 9, 3.2);
      }
      for (let y = b + 8; y < H - b - 4; y += 15) {
        diamond(b - 9, y, 3.2);
        diamond(W - b + 9, y, 3.2);
      }
      // 四角金花
      for (const [x, y] of [[b / 2, b / 2], [W - b / 2, b / 2], [b / 2, H - b / 2], [W - b / 2, H - b / 2]]) {
        c.strokeStyle = alpha(P.thangkaGold, 0.85);
        c.lineWidth = 1;
        c.beginPath();
        c.arc(x, y, 4.5, 0, TAU);
        c.stroke();
        petalFlower(c, x, y, 2.6, alpha(P.thangkaGold, 0.8), alpha(P.thangkaFrame, 0.9));
      }
      // 内圈收边
      c.strokeStyle = alpha(P.thangkaGold, 0.3);
      c.lineWidth = 2.4;
      c.strokeRect(b, b, W - b * 2, H - b * 2);
      c.restore();
    },

    // 农民画：平涂天空上的笨云、太阳光芒、飞鸟（在场景之前）。
    peasantSky(c, P) {
      c.save();
      const clouds = [[66, 52, 14], [286, 44, 11], [330, 96, 8]];
      for (const [x, y, r] of clouds) {
        c.fillStyle = alpha(P.peasantCream, 0.92);
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.arc(x + r * 0.95, y - r * 0.45, r * 0.72, 0, TAU);
        c.arc(x + r * 1.7, y + r * 0.12, r * 0.58, 0, TAU);
        c.fill();
        c.strokeStyle = alpha(P.peasantInk, 0.45);
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(x + r * 0.95, y - r * 0.45, r * 0.72, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(x + r * 1.7, y + r * 0.12, r * 0.58, 0, TAU);
        c.stroke();
      }
      c.strokeStyle = P.sun;
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        c.beginPath();
        c.moveTo(G.sun.x + Math.cos(a) * (G.sun.r + 6), G.sun.y + Math.sin(a) * (G.sun.r + 6));
        c.lineTo(G.sun.x + Math.cos(a) * (G.sun.r + 16), G.sun.y + Math.sin(a) * (G.sun.r + 16));
        c.stroke();
      }
      c.strokeStyle = alpha(P.peasantInk, 0.7);
      c.lineWidth = 2;
      for (const [x, y, s] of [[176, 66, 5], [204, 54, 4], [352, 132, 4]]) {
        c.beginPath();
        c.moveTo(x - s, y);
        c.quadraticCurveTo(x - s * 0.4, y - s, x, y);
        c.quadraticCurveTo(x + s * 0.4, y - s, x + s, y);
        c.stroke();
      }
      c.restore();
    },

    // 农民画：手抖粗框、奶油虚线、草地上撒花。
    peasantTrim(c, P) {
      c.save();
      c.strokeStyle = P.peasantInk;
      c.lineWidth = 5;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(5, 7);
      c.lineTo(W - 8, 5);
      c.lineTo(W - 5, H - 8);
      c.lineTo(7, H - 5);
      c.closePath();
      c.stroke();
      c.setLineDash([7, 6]);
      c.strokeStyle = alpha(P.peasantCream, 0.85);
      c.lineWidth = 2;
      c.strokeRect(12, 12, W - 24, H - 24);
      c.setLineDash([]);
      for (let i = 0; i < 10; i++) {
        const x = 22 + rand() * (W - 44);
        const y = 320 + rand() * 24;
        if (rand() < 0.5) {
          petalFlower(c, x, y, 3 + rand() * 1.6, alpha(P.peasantCream, 0.95), alpha(P.sun, 0.95));
        } else {
          const r = 2.2 + rand() * 1.4;
          dot(c, x, y, r, alpha(P.accent, 0.85));
          dot(c, x - r * 0.3, y - r * 0.35, r * 0.4, alpha(P.peasantCream, 0.9));
        }
      }
      c.restore();
    },
  };

  // ---------------- 整场自定义：汉画像石拓片 ----------------

  // 墨底白线：石面压墨，凸起的形象留白，再用刻线补结构。
  const customs = {
    rubbingPlate(c, style, P) {
      // 纸底与纸纤维
      c.fillStyle = P.rubPaper;
      c.fillRect(0, 0, W, H);
      c.save();
      c.strokeStyle = alpha(P.rubInkLight, 0.12);
      c.lineWidth = 0.7;
      for (let i = 0; i < 120; i++) {
        const x = rand() * W;
        const y = rand() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 4 + rand() * 14, y + (rand() - 0.5) * 1.5);
        c.stroke();
      }
      c.restore();

      // 拓包压出的横向墨面，上下留宽纸边
      const top = [];
      const bottom = [];
      const N = 11;
      for (let i = 0; i <= N; i++) {
        const x = 8 + ((W - 16) * i) / N;
        top.push([x, 13 + rand() * 5]);
        bottom.push([x, H - 13 - rand() * 5]);
      }
      const plate = (p) => {
        p.moveTo(top[0][0], top[0][1]);
        for (let i = 1; i <= N; i++) p.lineTo(top[i][0], top[i][1]);
        p.lineTo(bottom[N][0], bottom[N][1]);
        for (let i = N - 1; i >= 0; i--) p.lineTo(bottom[i][0], bottom[i][1]);
        p.closePath();
      };
      c.fillStyle = P.rubInk;
      c.beginPath();
      plate(c);
      c.fill();

      // 墨色不匀 + 石面气孔 + 横向擦痕
      clipDraw(c, plate, () => {
        for (let i = 0; i < 24; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const r = 24 + rand() * 74;
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          const tone = rand() < 0.55 ? '#000000' : P.rubInkLight;
          g.addColorStop(0, alpha(tone, 0.12 + rand() * 0.14));
          g.addColorStop(1, alpha(tone, 0));
          c.fillStyle = g;
          c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        c.fillStyle = alpha('#000000', 0.5);
        for (let i = 0; i < 220; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.3 + rand() * 1.2, 0, TAU);
          c.fill();
        }
        c.fillStyle = alpha(P.rubCarve, 0.2);
        for (let i = 0; i < 110; i++) {
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.3 + rand() * 1, 0, TAU);
          c.fill();
        }
        c.strokeStyle = alpha(P.rubCarve, 0.05);
        c.lineWidth = 1;
        for (let i = 0; i < 26; i++) {
          const y = rand() * H;
          c.beginPath();
          c.moveTo(rand() * 80, y);
          c.lineTo(W - rand() * 80, y + (rand() - 0.5) * 3);
          c.stroke();
        }
      });

      // 远山、近山：略浅墨面 + 白色刻线
      fillPath(c, PTH.hillFar, P.rubFieldFar);
      strokePath(c, PTH.hillFar, P.rubCarve, 1.5, 0.6);
      fillPath(c, PTH.hillNear, P.rubFieldGround);
      strokePath(c, PTH.hillNear, P.rubCarve, 1.8, 0.8);

      // 太阳：双圈刻线
      strokePath(c, PTH.sun, P.rubCarve, 1.6, 0.85);
      c.save();
      c.strokeStyle = alpha(P.rubCarve, 0.4);
      c.lineWidth = 0.9;
      c.beginPath();
      c.arc(G.sun.x, G.sun.y, G.sun.r + 6, 0, TAU);
      c.stroke();
      c.restore();

      // 地面：横向刻线与长条擦痕
      strokePath(c, PTH.ground, P.rubCarve, 0.8, 0.25);
      for (let i = 0; i < 4; i++) {
        const y = G.horizon + 12 + i * 20;
        line(c, 8, y + (rand() - 0.5) * 4, W - 8, y + (rand() - 0.5) * 4, alpha(P.rubCarve, 0.15), 1);
      }

      // 树
      fillPath(c, PTH.trunk, P.rubBodyDim);
      strokePath(c, PTH.trunk, P.detail, 1.1, 0.45);
      clipDraw(c, PTH.trunk, () => {
        c.strokeStyle = alpha(P.detail, 0.32);
        c.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          const x = 75 + i * 5.5 + rand() * 2;
          c.beginPath();
          c.moveTo(x, 162 + rand() * 18);
          c.lineTo(x + (rand() - 0.5) * 3, 302);
          c.stroke();
        }
      });
      strokePath(c, PTH.branch, P.rubCarve, 2.4, 0.8);
      fillPath(c, PTH.canopyBack, P.rubFieldFar);
      strokePath(c, PTH.canopyBack, P.rubCarve, 1.3, 0.5);
      fillPath(c, PTH.canopy, P.rubBody);
      strokePath(c, PTH.canopy, P.detail, 1.2, 0.38);
      clipDraw(c, PTH.canopy, () => {
        c.strokeStyle = alpha(P.detail, 0.24);
        c.lineWidth = 1.1;
        for (let i = 0; i < 7; i++) {
          c.beginPath();
          c.arc(42 + rand() * 88, 72 + rand() * 76, 6 + rand() * 10, 0.2, 2.4);
          c.stroke();
        }
        c.fillStyle = alpha(P.rubCarve, 0.45);
        for (let i = 0; i < 10; i++) {
          c.beginPath();
          c.arc(32 + rand() * 108, 72 + rand() * 86, 0.7 + rand() * 1.2, 0, TAU);
          c.fill();
        }
      });

      // 草丛：留白的小块
      for (const t of TUFTS) {
        fillPath(c, t, P.rubCarve, 0.5);
        strokePath(c, t, P.detail, 0.7, 0.3);
      }

      // 树桩
      fillPath(c, PTH.stump, P.rubBodyDim);
      strokePath(c, PTH.stump, P.detail, 1.1, 0.5);
      fillPath(c, PTH.stumpTop, P.rubBodyBright);
      strokePath(c, PTH.stumpTop, P.detail, 0.9, 0.5);

      // 农夫：留白身体 + 深色刻线
      fillPath(c, PTH.farmerShoe, P.shoe);
      fillPath(c, PTH.farmerLegs, P.pants);
      fillPath(c, PTH.farmerBody, P.shirt);
      fillPath(c, PTH.farmerArm, P.shirt);
      fillPath(c, PTH.farmerHand, P.skin);
      fillPath(c, PTH.farmerHead, P.skin);
      fillPath(c, PTH.farmerHat, P.hat);
      for (const key of ['farmerShoe', 'farmerLegs', 'farmerBody', 'farmerArm', 'farmerHand', 'farmerHead', 'farmerHat']) {
        strokePath(c, PTH[key], P.detail, 1, 0.4);
      }
      clipDraw(c, PTH.farmerBody, () => {
        c.strokeStyle = alpha(P.detail, 0.28);
        c.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(208, 250 + i * 10);
          c.quadraticCurveTo(225, 246 + i * 10, 242, 252 + i * 10);
          c.stroke();
        }
      });

      // 兔子：最亮的留白，压在墨地上
      fillPath(c, PTH.rabbitLegs, P.rabbitDark);
      fillPath(c, PTH.rabbitTail, P.cream);
      fillPath(c, PTH.rabbitEarA, P.rabbit);
      fillPath(c, PTH.rabbitEarB, P.rabbit);
      fillPath(c, PTH.rabbitEarInnerA, P.rabbitInner);
      fillPath(c, PTH.rabbitEarInnerB, P.rabbitInner);
      fillPath(c, PTH.rabbitBody, P.rabbit);
      fillPath(c, PTH.rabbitHead, P.rabbit);
      for (const key of ['rabbitLegs', 'rabbitTail', 'rabbitEarA', 'rabbitEarB', 'rabbitEarInnerA', 'rabbitEarInnerB', 'rabbitBody', 'rabbitHead']) {
        strokePath(c, PTH[key], P.detail, 0.9, 0.4);
      }
      clipDraw(c, PTH.rabbitBody, () => {
        c.strokeStyle = alpha(P.detail, 0.26);
        c.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(360 + i * 6, 288, 10 + i * 2, 0.9, 1.9);
          c.stroke();
        }
      });

      // 统一细节：眼睛、嘴、树桩年轮
      kit.drawDetails(c, P);

      // 石块只刻轮廓
      for (const s of [STONE_A, STONE_B]) {
        strokePath(c, s, P.rubCarve, 1.1, 0.55);
        strokePath(c, s, P.detail, 0.6, 0.25, 0.8, 0.8);
      }

      // 落在整张拓片上的石屑与暗角
      c.save();
      for (let i = 0; i < 60; i++) {
        c.fillStyle = i % 2 ? alpha(P.rubCarve, 0.09) : alpha('#000000', 0.1);
        c.beginPath();
        c.arc(rand() * W, rand() * H, 0.4 + rand() * 1, 0, TAU);
        c.fill();
      }
      c.restore();
      vignette(c, '#000000', 0.28);
    },
  };

  // ---------------- 画风定义 ----------------

  const styles = [
    {
      id: 'porcelain',
      name: '青花瓷',
      en: 'Blue-and-White Porcelain',
      desc: '白瓷为纸、钴蓝为墨，细线勾场景，釉面开片与回纹边饰收住整只盘子。',
      mode: 'porcelain',
      bg: 'paper',
      pal: pal({
        sky: '#F7FBFC',
        skyTop: '#FBFDFE',
        skyBottom: '#EAF2F6',
        sun: '#CFE0EA',
        hillFar: '#CFE2EC',
        hillNear: '#B3CCDA',
        ground: '#B8CEDC',
        grass: '#8CB4CC',
        tree: '#7FA8C6',
        treeDark: '#5885AC',
        trunk: '#8FAEC4',
        stump: '#9CBFD4',
        stumpTop: '#E4EFF5',
        skin: '#F9FCFD',
        shirt: '#2E5C94',
        pants: '#6F93B4',
        hat: '#D6E4EC',
        shoe: '#23456F',
        rabbit: '#FDFEFF',
        rabbitDark: '#C8DAE5',
        rabbitInner: '#B9D2E0',
        cream: '#FBFDFE',
        stone: '#DCE8EF',
        ink: '#274B78',
        paper: '#F7FBFC',
        accent: '#3A6FA8',
        detail: '#1E4270',
        cobalt: '#2B5388',
        glazeWhite: '#FFFFFF',
        grain: '#A9BCC8',
      }),
      tags: ['中国风', '陶瓷', '线描'],
      meta: { cost: '中', fit: '高', motion: '中' },
      notes: {
        how: '白底铺淡蓝分水，钴蓝细线勾每个形状，最后叠开片、边饰和一道斜釉光。',
        play: '适合慢慢看细节的“找一找”：开片、盘边花点、兔子耳朵都是可点的点。',
        consistency: '靠“白底 + 单一钴蓝 + 圆盘式边饰”统一，换成语只换构图和青花浓淡。',
        risk: '开片和边饰一密就糊；缩到 360px 时线要压到 1.7px 以内并保持淡。',
      },
      overlay: 'porcelainCrackle',
    },
    {
      id: 'rubbing',
      name: '画像石拓片',
      en: 'Han Stone Rubbing',
      desc: '墨黑底、白刻线，像从汉画像石上拓下的一张横纸，石粒和纸边都留着。',
      custom: 'rubbingPlate',
      bg: 'paper',
      pal: pal({
        sky: '#17130F',
        skyTop: '#1A1510',
        skyBottom: '#221B15',
        sun: '#E9DEC9',
        hillFar: '#2E2720',
        hillNear: '#3A3026',
        ground: '#241D17',
        grass: '#D9CFBC',
        tree: '#E4D9C4',
        treeDark: '#B9AD98',
        trunk: '#CFC2AC',
        stump: '#E4D9C4',
        stumpTop: '#F0E7D6',
        skin: '#F2EADA',
        shirt: '#E6DBC7',
        pants: '#BFB3A0',
        hat: '#D3C5AE',
        shoe: '#7C705F',
        rabbit: '#F5EDDD',
        rabbitDark: '#D4C8B4',
        rabbitInner: '#B9AB96',
        cream: '#F5EDDD',
        stone: '#C9BDAA',
        ink: '#120E0B',
        paper: '#DBD0BD',
        accent: '#E7DCC7',
        detail: '#241C15',
        rubPaper: '#D9CEBC',
        rubInk: '#17130F',
        rubInkLight: '#3A2F24',
        rubCarve: '#EFE5D2',
        rubFieldFar: '#2B241C',
        rubFieldGround: '#211A14',
        rubBody: '#E9DFCC',
        rubBodyDim: '#C4B7A2',
        rubBodyBright: '#F4ECDC',
      }),
      tags: ['中国风', '拓片', '负形'],
      meta: { cost: '高', fit: '中', motion: '低' },
      notes: {
        how: '先铺纸再压出横向墨面，山只刻轮廓；树、农夫、兔子留白，用深色刻线补结构。',
        play: '适合拓印/揭纸式交互：按住抹墨，白色形象一点点显出来。',
        consistency: '一套墨色 + 一套留白规则就能复用，但每次换构图都得重排白块位置。',
        risk: '留白全是一个调子，容易糊成一片；必须靠深刻线分开相邻形体。',
      },
    },
    {
      id: 'lacquer',
      name: '漆画',
      en: 'Lacquer Painting',
      desc: '黑漆为地、朱漆为肉、金线为骨，局部高光和螺钿碎片把画面压成一块厚漆板。',
      mode: 'lacquer',
      bg: 'paper',
      pal: pal({
        sky: '#120C0A',
        skyTop: '#1A100C',
        skyBottom: '#0C0807',
        sun: '#C99B3F',
        hillFar: '#1F3B33',
        hillNear: '#27503F',
        ground: '#2A140F',
        grass: '#2F5A42',
        tree: '#1E4436',
        treeDark: '#153025',
        trunk: '#3B2418',
        stump: '#8C2A1C',
        stumpTop: '#C4482F',
        skin: '#EFC998',
        shirt: '#B5321F',
        pants: '#24405C',
        hat: '#C99B3F',
        shoe: '#17100D',
        rabbit: '#F0E4CC',
        rabbitDark: '#C9B79C',
        rabbitInner: '#B4543C',
        cream: '#F0E4CC',
        stone: '#4A4238',
        ink: '#1A0F0B',
        paper: '#120C0A',
        accent: '#C99B3F',
        detail: '#241310',
        lacquerGold: '#D9A94A',
        lacquerWarm: '#5A2416',
        shellA: '#BFE2D2',
        shellB: '#EFC9D2',
        shellC: '#CBD8EF',
      }),
      tags: ['中国风', '漆艺', '金线'],
      meta: { cost: '高', fit: '中', motion: '中' },
      notes: {
        how: '深色厚填 + 金色细边，每个形状内留一小块高光，边框描金卷草，再撒螺钿与金粉。',
        play: '适合“擦亮/点漆”反馈：高光和金线可以随交互逐块亮起来。',
        consistency: '黑、朱、金三色锁定后很稳；换成语只需换构图和朱漆面积。',
        risk: '黑底吃细节，暗部形体一多就糊；金线必须始终压在最外层。',
      },
      pre: 'lacquerGround',
      overlay: 'lacquerTrim',
    },
    {
      id: 'thangka',
      name: '唐卡',
      en: 'Thangka',
      desc: '矿物红金绿蓝平涂，细金线勾边，外面套一圈密集边饰和深色外框。',
      mode: 'thangka',
      bg: 'gradient',
      pal: pal({
        sky: '#1B4460',
        skyTop: '#123A56',
        skyBottom: '#2C6A82',
        sun: '#E8B945',
        hillFar: '#2F6A5E',
        hillNear: '#3E7C4A',
        ground: '#3E2B1F',
        grass: '#4E7D46',
        tree: '#3F7A4C',
        treeDark: '#2A5A3A',
        trunk: '#8A5A34',
        stump: '#8A5A34',
        stumpTop: '#C79A5C',
        skin: '#F0CFA0',
        shirt: '#B23A2C',
        pants: '#2C5A86',
        hat: '#D9A83E',
        shoe: '#4A2A1C',
        rabbit: '#F6EEDA',
        rabbitDark: '#D8C6A8',
        rabbitInner: '#C25A48',
        cream: '#F6EEDA',
        stone: '#7A7A62',
        ink: '#2A1A12',
        paper: '#F3E6CC',
        accent: '#D9A83E',
        detail: '#3A1E14',
        thangkaGold: '#E5B84B',
        thangkaFrame: '#3A1414',
        mineralInk: '#3A2018',
      }),
      tags: ['中国风', '唐卡', '矿物色'],
      meta: { cost: '中', fit: '高', motion: '低' },
      notes: {
        how: '矿彩平涂 + 内收暗线，统一压一道细金边；天空加金云纹，最后盖深红边框和连排菱形。',
        play: '适合“供奉/展开”式展示：外框可收起，金线随滚动逐段亮。',
        consistency: '矿物五色 + 金线 + 深框是固定骨架，换成语重排中央人物即可。',
        risk: '装饰密度高，小尺寸容易碎；边框至少留 18px，金线不超过 1.1px。',
      },
      pre: 'thangkaSky',
      overlay: 'thangkaTrim',
    },
    {
      id: 'peasant',
      name: '农民画',
      en: 'Peasant Painting',
      desc: '平面透视、高饱和撞色、粗轮廓加小花点，像乡下墙上直接刷出来的一幅画。',
      mode: 'peasant',
      bg: 'paper',
      pal: pal({
        sky: '#57A7D6',
        skyTop: '#6FB8E2',
        skyBottom: '#8FD0EA',
        sun: '#FFD23F',
        hillFar: '#8CD45B',
        hillNear: '#57B04A',
        ground: '#97CC52',
        grass: '#4E9E3F',
        tree: '#3E9445',
        treeDark: '#2E7236',
        trunk: '#8A5A2E',
        stump: '#C27A34',
        stumpTop: '#F0BE72',
        skin: '#FFD8A6',
        shirt: '#E8452F',
        pants: '#2F6FBF',
        hat: '#F5C64C',
        shoe: '#5A2E1B',
        rabbit: '#FFFFFF',
        rabbitDark: '#E7D6C2',
        rabbitInner: '#F58FA0',
        cream: '#FFF6DC',
        stone: '#D8CBA4',
        ink: '#3A2318',
        paper: '#FFF6DC',
        accent: '#F05A3C',
        detail: '#3A2318',
        peasantInk: '#3A2318',
        peasantCream: '#FFF6DC',
      }),
      tags: ['中国风', '民间', '高饱和'],
      meta: { cost: '低', fit: '高', motion: '高' },
      notes: {
        how: '纯色平涂 + 手抖的粗轮廓，形状里随手添两笔白花点；天空画笨云和太阳光芒，底部撒花收边。',
        play: '最适合动：拖拽、跳跃、点一下开一朵花，都不破坏画风。',
        consistency: '高饱和三两色 + 粗棕线就成一套；换成语换主色和花点密度。',
        risk: '颜色一多就吵，花点必须小而稀；别让它滑向对称的年画构图。',
      },
      pre: 'peasantSky',
      overlay: 'peasantTrim',
    },
  ];

  return { modes, overlays, customs, styles };
});
