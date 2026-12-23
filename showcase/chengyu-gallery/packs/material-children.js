// 材料与儿童画风包：十字绣、彩色玻璃、橡皮章、指印画、水粉画。
// 场景几何全部复用 kit.drawScene，这里只提供各自的着色方式和表面纹理。
// 接口见 ./_example.js；不 import 主文件，所有工具从 kit 拿。

(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  const {
    W,
    H,
    TAU,
    pal,
    alpha,
    shade,
    mix,
    fillPath,
    strokePath,
    clipDraw,
    dot,
    paperGrain,
    grainDots,
    vignette,
    rand,
  } = kit;

  // ---------------- 彩色玻璃分格 ----------------
  // 全网只生成一次：所有形状共用同一套铅条，玻璃窗才是整块的。
  const COLS = 13;
  const ROWS = 11;
  const gw = W / COLS;
  const gh = H / ROWS;
  const glassNodes = [];
  for (let r = 0; r <= ROWS; r++) {
    const row = [];
    for (let q = 0; q <= COLS; q++) {
      const edgeX = q === 0 || q === COLS;
      const edgeY = r === 0 || r === ROWS;
      row.push({
        x: q * gw + (edgeX ? 0 : (rand() - 0.5) * gw * 0.46),
        y: r * gh + (edgeY ? 0 : (rand() - 0.5) * gh * 0.46),
      });
    }
    glassNodes.push(row);
  }

  const glassCells = [];
  const addCell = (pts, tone) => {
    const path = (c) => {
      c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
      c.closePath();
    };
    glassCells.push({ pts, tone, path });
  };
  for (let r = 0; r < ROWS; r++) {
    for (let q = 0; q < COLS; q++) {
      const a = glassNodes[r][q];
      const b = glassNodes[r][q + 1];
      const d = glassNodes[r + 1][q + 1];
      const e = glassNodes[r + 1][q];
      const tone = rand();
      if (rand() < 0.28) {
        // 少量格子切成三角，避免整张窗变成规矩的方格。
        addCell([a, b, d], tone);
        addCell([a, d, e], 1 - tone);
      } else {
        addCell([a, b, d, e], tone);
      }
    }
  }

  // ---------------- 画法 ----------------

  const modes = {
    crossStitchMode(c, fn, color, P) {
      // 先铺一层混了亚麻布色的底，再用斜向双线织出 X 针脚。
      fillPath(c, fn, mix(color, P.paper, 0.12), 0.95);
      clipDraw(c, fn, () => {
        const step = 7;
        c.save();
        c.lineCap = 'round';
        c.globalAlpha = 0.34;
        c.strokeStyle = shade(color, 0.8);
        c.lineWidth = 1.5;
        c.beginPath();
        for (let x = -H; x < W; x += step) {
          c.moveTo(x, 0);
          c.lineTo(x + H, H);
        }
        c.stroke();
        c.globalAlpha = 0.4;
        c.strokeStyle = mix(color, '#FFF8E8', 0.28);
        c.beginPath();
        for (let x = 0; x < W + H; x += step) {
          c.moveTo(x, 0);
          c.lineTo(x - H, H);
        }
        c.stroke();

        // 稀疏的独立针脚，带一点线头长度差。
        const dark = shade(color, 0.7);
        const light = mix(color, '#FFF8E8', 0.4);
        c.lineWidth = 2.1;
        c.globalAlpha = 0.5;
        for (let i = 0; i < 9; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const r = 3.2 + rand() * 2.4;
          c.strokeStyle = i % 3 === 0 ? light : dark;
          c.beginPath();
          c.moveTo(x - r, y - r);
          c.lineTo(x + r, y + r);
          c.stroke();
          c.beginPath();
          c.moveTo(x + r, y - r);
          c.lineTo(x - r, y + r);
          c.stroke();
        }
        c.restore();
      });

      // 轮廓走回针绣，虚线的空档就是布面。
      c.save();
      c.beginPath();
      fn(c);
      c.setLineDash([4, 3]);
      c.strokeStyle = shade(color, 0.62);
      c.lineWidth = 1.5;
      c.lineCap = 'round';
      c.globalAlpha *= 0.75;
      c.stroke();
      c.restore();
    },

    stainedGlassMode(c, fn, color) {
      // 半透明玻璃底，再按同一套分格压上深浅不一的彩色玻璃片。
      fillPath(c, fn, color, 0.9);
      clipDraw(c, fn, () => {
        c.save();
        for (const cell of glassCells) {
          const t = Math.abs(cell.tone * 2 - 1);
          c.globalAlpha = 0.28 + t * 0.26;
          c.fillStyle = mix(
            color,
            cell.tone < 0.5 ? '#2B2036' : '#FFF8DE',
            0.05 + t * 0.21
          );
          c.beginPath();
          cell.path(c);
          c.fill();
        }
        c.restore();
      });
      // 形体边缘微微吃一圈深色，铅条由 overlay 统一压。
      strokePath(c, fn, shade(color, 0.6), 1.2, 0.3);
    },

    rubberStampMode(c, fn, color, P) {
      fillPath(c, fn, color, 0.9);
      // 手压第二下：淡墨错位，留下印章的“重影”。
      fillPath(c, fn, mix(color, P.accent, 0.3), 0.12, 2.3, 1.7);
      clipDraw(c, fn, () => {
        // 墨色不匀：深一块浅一块。
        for (let i = 0; i < 15; i++) {
          c.globalAlpha = 0.05 + rand() * 0.07;
          c.fillStyle = shade(color, 0.78);
          c.beginPath();
          c.ellipse(
            rand() * W,
            rand() * H,
            6 + rand() * 18,
            3 + rand() * 9,
            rand() * TAU,
            0,
            TAU
          );
          c.fill();
        }
        // 缺墨的小洞，露出纸色。
        c.fillStyle = mix(P.paper, '#FFFFFF', 0.35);
        c.beginPath();
        for (let i = 0; i < 26; i++) {
          c.globalAlpha = 0.35 + rand() * 0.35;
          const x = rand() * W;
          const y = rand() * H;
          const r = 0.8 + rand() * 2;
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, TAU);
        }
        c.fill();
        // 印泥堆积的深点。
        c.fillStyle = shade(color, 0.55);
        for (let i = 0; i < 6; i++) {
          c.globalAlpha = 0.16 + rand() * 0.16;
          c.beginPath();
          c.arc(rand() * W, rand() * H, 0.7 + rand() * 1.6, 0, TAU);
          c.fill();
        }
      });

      // 断断续续的刻痕边，缺口就是没吃上墨的地方。
      c.save();
      c.beginPath();
      fn(c);
      c.setLineDash([6 + rand() * 5, 3 + rand() * 4]);
      c.lineDashOffset = rand() * 9;
      c.strokeStyle = shade(color, 0.55);
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      c.globalAlpha *= 0.85;
      c.stroke();
      c.restore();
    },

    fingerPaintMode(c, fn, color, P) {
      // 边缘先抹一圈浅色，指头按下去是糊开的，不是硬边。
      strokePath(c, fn, mix(color, '#FFFFFF', 0.2), 7, 0.16);
      fillPath(c, fn, color, 0.97);
      clipDraw(c, fn, () => {
        c.save();
        const crease = mix(color, P.detail, 0.35);
        for (let i = 0; i < 20; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const r = 5 + rand() * 8;
          c.globalAlpha = 0.16 + rand() * 0.22;
          c.fillStyle = mix(
            color,
            rand() < 0.5 ? '#FFFFFF' : '#4A3427',
            0.07 + rand() * 0.16
          );
          c.beginPath();
          c.ellipse(x, y, r, r * (0.82 + rand() * 0.28), rand() * TAU, 0, TAU);
          c.fill();

          // 少数指腹印按出指纹弧线。
          if (rand() < 0.3) {
            c.globalAlpha = 0.1 + rand() * 0.08;
            c.strokeStyle = crease;
            c.lineWidth = 0.8;
            const turn = rand() * TAU;
            for (let k = 0; k < 3; k++) {
              c.beginPath();
              c.arc(x, y, r * (0.28 + k * 0.22), turn + k * 0.5, turn + k * 0.5 + 1.5);
              c.stroke();
            }
          }
        }
        c.restore();
      });
      // 外缘补一圈半透明颜料，让轮廓有手抹的厚度。
      strokePath(c, fn, mix(color, '#FFFFFF', 0.35), 2, 0.32);
    },

    gouacheMode(c, fn, color, P) {
      // 浅色柔光打底，水粉干了以后边缘是毛的。
      strokePath(c, fn, mix(color, '#FFFFFF', 0.3), 6.5, 0.16);
      fillPath(c, fn, color, 0.98);
      clipDraw(c, fn, () => {
        c.save();
        c.lineCap = 'round';
        for (let i = 0; i < 12; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const len = 18 + rand() * 46;
          const lift = (rand() - 0.5) * 12;
          c.globalAlpha = 0.08 + rand() * 0.14;
          c.strokeStyle =
            rand() < 0.5
              ? mix(color, '#FFFFFF', 0.22)
              : mix(color, P.detail, 0.16);
          c.lineWidth = 2.5 + rand() * 4;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + len * 0.5, y + 7 + rand() * 9, x + len, y + lift);
          c.stroke();
        }
        c.restore();
      });
      // 哑光的薄边，比铅笔线粗、比水彩边实。
      strokePath(c, fn, mix(color, P.detail, 0.32), 1.4, 0.3);
      strokePath(c, fn, mix(color, '#FFFFFF', 0.45), 1, 0.22, -0.6, -0.6);
    },
  };

  // ---------------- 表面与覆盖层 ----------------

  const overlays = {
    crossStitchCloth(c, P) {
      // 亚麻布经纬 + 针眼。
      c.save();
      const weave = 6;
      c.strokeStyle = alpha(P.ink, 0.055);
      c.lineWidth = 0.6;
      c.beginPath();
      for (let x = 0; x <= W; x += weave) {
        c.moveTo(x, 0);
        c.lineTo(x, H);
      }
      for (let y = 0; y <= H; y += weave) {
        c.moveTo(0, y);
        c.lineTo(W, y);
      }
      c.stroke();
      c.fillStyle = alpha('#FFFFFF', 0.1);
      c.beginPath();
      for (let x = 0; x <= W; x += weave) {
        for (let y = 0; y <= H; y += weave) c.rect(x - 0.5, y - 0.5, 1, 1);
      }
      c.fill();

      // 绣绷边：两圈平针。
      c.strokeStyle = mix(P.accent, '#FFF6E4', 0.15);
      c.lineWidth = 2;
      c.setLineDash([6, 4]);
      c.globalAlpha = 0.5;
      c.strokeRect(9, 9, W - 18, H - 18);
      c.lineWidth = 1.4;
      c.globalAlpha = 0.3;
      c.strokeRect(15, 15, W - 30, H - 30);
      c.restore();
    },

    stainedGlassTint(c, P) {
      // pre：给背景天空也铺一层彩色玻璃片，铅条才不会悬空。
      c.save();
      for (const cell of glassCells) {
        const t = Math.abs(cell.tone * 2 - 1);
        c.globalAlpha = 0.26 + t * 0.28;
        c.fillStyle = mix(
          P.sky,
          cell.tone < 0.5 ? P.accent : '#F6EBC8',
          0.18 + t * 0.36
        );
        c.beginPath();
        cell.path(c);
        c.fill();
      }
      c.restore();
    },

    stainedGlassLead(c, P) {
      const lead = P.ink;
      c.save();
      c.lineJoin = 'round';
      c.lineCap = 'round';

      // 铅条压住所有玻璃片，共用节点让线条自然连成网。
      c.globalAlpha = 0.94;
      c.strokeStyle = lead;
      c.lineWidth = 2.2;
      c.beginPath();
      for (const cell of glassCells) cell.path(c);
      c.stroke();

      // 节点加粗，像焊接过的铅块。
      for (let r = 1; r < ROWS; r++) {
        for (let q = 1; q < COLS; q++) {
          const n = glassNodes[r][q];
          dot(c, n.x, n.y, 1.8, lead, 0.9);
        }
      }

      // 玻璃侧的一道斜光，让片子有厚度但不发光。
      c.globalAlpha = 0.16;
      c.strokeStyle = '#FFF6DE';
      c.lineWidth = 0.8;
      c.translate(0.8, -0.8);
      c.beginPath();
      for (const cell of glassCells) cell.path(c);
      c.stroke();
      c.restore();

      // 深色窗框收口。
      c.save();
      c.strokeStyle = lead;
      c.lineWidth = 10;
      c.strokeRect(5, 5, W - 10, H - 10);
      c.globalAlpha = 0.32;
      c.strokeStyle = '#FFF6DE';
      c.lineWidth = 1.2;
      c.strokeRect(10.5, 10.5, W - 21, H - 21);
      c.restore();
      vignette(c, '#140F1A', 0.2);
    },

    rubberStampPaper(c, P) {
      // 纸纤维 + 边缘蹭到的印泥。
      paperGrain(c, P.detail, 0.05);
      grainDots(c, P.ink, 60, 1.5, 0.05);
      c.save();
      for (let i = 0; i < 6; i++) {
        c.globalAlpha = 0.035 + rand() * 0.04;
        c.fillStyle = P.accent;
        c.beginPath();
        c.ellipse(
          rand() * W,
          rand() * H,
          8 + rand() * 26,
          3 + rand() * 8,
          rand() * 0.8,
          0,
          TAU
        );
        c.fill();
      }
      // 四角对位十字，像手帐里的套印标记。
      c.globalAlpha = 0.14;
      c.strokeStyle = P.ink;
      c.lineWidth = 1;
      for (const [x, y] of [
        [16, 16],
        [W - 16, 16],
        [16, H - 16],
        [W - 16, H - 16],
      ]) {
        c.beginPath();
        c.moveTo(x - 5, y);
        c.lineTo(x + 5, y);
        c.moveTo(x, y - 5);
        c.lineTo(x, y + 5);
        c.stroke();
      }
      c.restore();
    },

    fingerPaintOverlay(c, P) {
      // 纸纹很轻，留白和亮色是这套画风的主角。
      paperGrain(c, P.grain || P.ink, 0.035);
      c.save();
      const inks = [P.accent, P.sun, P.grass, P.pants];
      for (let i = 0; i < 6; i++) {
        const x = i % 2 ? W - 24 - rand() * 32 : 20 + rand() * 34;
        const y = 26 + rand() * (H - 52);
        const r = 5 + rand() * 6;
        const ink = inks[i % inks.length];
        c.globalAlpha = 0.24;
        c.fillStyle = ink;
        c.beginPath();
        c.ellipse(x, y, r, r * (0.86 + rand() * 0.2), rand(), 0, TAU);
        c.fill();
        c.globalAlpha = 0.18;
        c.strokeStyle = mix(ink, P.detail, 0.35);
        c.lineWidth = 0.7;
        const turn = rand() * TAU;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.arc(x, y, r * (0.3 + k * 0.24), turn + k * 0.6, turn + k * 0.6 + 1.4);
          c.stroke();
        }
      }
      c.restore();
    },

    gouachePaper(c, P) {
      // 纸面和颜料颗粒；水粉干了是粉笔一样的哑光。
      paperGrain(c, P.grain || P.detail, 0.045);
      grainDots(c, '#FFFFFF', 70, 1.6, 0.09);
      grainDots(c, P.detail, 36, 1.1, 0.04);
      c.save();
      c.globalAlpha = 0.1;
      c.strokeStyle = mix(P.paper, P.detail, 0.25);
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(8, 8);
      c.lineTo(W - 8, 8);
      c.moveTo(8, H - 8);
      c.lineTo(W - 8, H - 8);
      c.stroke();
      c.restore();
    },
  };

  // ---------------- 画风 ----------------

  const styles = [
    {
      id: 'crossstitch',
      name: '十字绣',
      en: 'Cross Stitch',
      desc: '亚麻布上按格戳针，用有限线色把整幅场景绣出来。',
      mode: 'crossStitchMode',
      bg: 'paper',
      pal: pal({
        sky: '#F0E6D2',
        skyTop: '#F6EEDD',
        skyBottom: '#E5D7BE',
        sun: '#E3B65E',
        hillFar: '#C3D2A2',
        hillNear: '#9DBE7E',
        ground: '#BD9466',
        grass: '#8FB26A',
        tree: '#7CA267',
        treeDark: '#5C8354',
        trunk: '#B07C52',
        stump: '#BE8A5C',
        stumpTop: '#E0B784',
        skin: '#F2D3B0',
        shirt: '#B94A3F',
        pants: '#47608F',
        hat: '#CFA44F',
        shoe: '#5C4432',
        rabbit: '#FBF2E2',
        rabbitDark: '#D9C9B0',
        rabbitInner: '#E79A86',
        cream: '#FFF8EA',
        stone: '#B7AC98',
        ink: '#4A3A2C',
        paper: '#F0E6D2',
        accent: '#C25B4F',
        detail: '#4A3A2C',
        grain: '#8A7357',
      }),
      tags: ['材料', '手作', '暖'],
      meta: { cost: '中', fit: '高', motion: '低' },
      notes: {
        how: '混布色平铺打底，再用斜向双线织成 X 针脚，边缘走回针绣。',
        play: '适合找不同、拼图案、一针一针点亮的慢玩法。',
        consistency: '高，针距和线色数量固定，换成语只换图案和绣线。',
        risk: '中，针脚太密会在小尺寸糊成噪点，线色要控制在五种以内。',
      },
      overlay: 'crossStitchCloth',
    },
    {
      id: 'stainedglass',
      name: '彩色玻璃',
      en: 'Stained Glass',
      desc: '铅条分格、半透明彩色玻璃片、深色窗框，整幅像一扇教堂窗。',
      mode: 'stainedGlassMode',
      bg: 'gradient',
      pal: pal({
        sky: '#356A96',
        skyTop: '#2A547C',
        skyBottom: '#5D93AE',
        sun: '#E8B04A',
        hillFar: '#3E7D62',
        hillNear: '#2F6B52',
        ground: '#2A6048',
        grass: '#57935F',
        tree: '#4F9A5E',
        treeDark: '#2F6E48',
        trunk: '#7A4E2E',
        stump: '#8A5A34',
        stumpTop: '#C98F4C',
        skin: '#E6B98C',
        shirt: '#B8432E',
        pants: '#2F4E7C',
        hat: '#CE9A3A',
        shoe: '#33251D',
        rabbit: '#F2EBDD',
        rabbitDark: '#C8BBA4',
        rabbitInner: '#D9736B',
        cream: '#F7F0E3',
        stone: '#7E8B84',
        ink: '#221B22',
        paper: '#EDE4D2',
        accent: '#C9772E',
        detail: '#221B22',
      }),
      tags: ['材料', '透明', '强轮廓'],
      meta: { cost: '中', fit: '中', motion: '中' },
      notes: {
        how: '同一套抖动网格切玻璃片，每片压不同深浅的透明色，最后统一上铅条。',
        play: '适合拼玻璃、点亮窗格、按色块找角色。',
        consistency: '中，铅条网是固定的，换成语要重排角色位置避免挡脸。',
        risk: '中，格子太密会切碎角色，保持十三乘十一的大格最稳。',
      },
      pre: 'stainedGlassTint',
      overlay: 'stainedGlassLead',
    },
    {
      id: 'rubberstamp',
      name: '橡皮章',
      en: 'Rubber Stamp',
      desc: '单色块手压套印，墨色不匀、边缘缺口、纸纹上带一点错位重影。',
      mode: 'rubberStampMode',
      bg: 'paper',
      pal: pal({
        sky: '#F5EDDC',
        skyTop: '#F8F1E4',
        skyBottom: '#EEE2CC',
        sun: '#D9AE55',
        hillFar: '#C6D3AC',
        hillNear: '#A8C08D',
        ground: '#C2A173',
        grass: '#93AE74',
        tree: '#7C9B62',
        treeDark: '#5C7A4C',
        trunk: '#9A6A44',
        stump: '#A9784C',
        stumpTop: '#D2A878',
        skin: '#F0CBA4',
        shirt: '#B5453C',
        pants: '#44577A',
        hat: '#C9A24A',
        shoe: '#4E3A2C',
        rabbit: '#FFF6E6',
        rabbitDark: '#DCCBB2',
        rabbitInner: '#DE9A88',
        cream: '#FFF6E6',
        stone: '#B3A996',
        ink: '#4A3A2C',
        paper: '#F5EDDC',
        accent: '#B5453C',
        detail: '#4A3A2C',
        grain: '#8A7357',
      }),
      tags: ['材料', '印刷', '手作'],
      meta: { cost: '低', fit: '高', motion: '高' },
      notes: {
        how: '色块平压一遍，再压一层淡墨错位，补上缺墨小洞和断续刻痕边。',
        play: '适合盖章收集、拼手帐、反复按压留下痕迹的玩法。',
        consistency: '高，一套色章可复用，换成语只换刻好的版。',
        risk: '低，缺口太多会散掉轮廓，断线边要克制在一半周长以内。',
      },
      overlay: 'rubberStampPaper',
    },
    {
      id: 'fingerpaint',
      name: '指印画',
      en: 'Finger Paint',
      desc: '亮色平涂上手按的指腹圆点、叠色和指纹弧线，边缘是抹开的。',
      mode: 'fingerPaintMode',
      bg: 'paper',
      pal: pal({
        sky: '#D7EDF2',
        skyTop: '#E7F5F6',
        skyBottom: '#C6E6EE',
        sun: '#FFC94D',
        hillFar: '#B9E08C',
        hillNear: '#8FCF76',
        ground: '#ECB35F',
        grass: '#6FC063',
        tree: '#5BAF65',
        treeDark: '#3F8F50',
        trunk: '#AD7041',
        stump: '#BC7D46',
        stumpTop: '#EFC489',
        skin: '#F8C9A2',
        shirt: '#E8503A',
        pants: '#4C76C9',
        hat: '#F2B32F',
        shoe: '#5A4330',
        rabbit: '#FFFDF6',
        rabbitDark: '#E2D2BE',
        rabbitInner: '#F79A8A',
        cream: '#FFFDF6',
        stone: '#BDB5A5',
        ink: '#4A3A34',
        paper: '#FFFDF7',
        accent: '#E8503A',
        detail: '#4A3A34',
        grain: '#9A8B76',
      }),
      tags: ['儿童', '手作', '明亮'],
      meta: { cost: '低', fit: '高', motion: '高' },
      notes: {
        how: '亮色打底后压半透明指腹圆点，少数按出指纹弧线，外缘补一圈抹开的颜料。',
        play: '适合点画、按颜色找东西、让孩子跟着节奏按手指。',
        consistency: '高，形状和配色不变，换成语只需换点出来的图案。',
        risk: '中，圆点太密会脏，靠留白和大色块保持清爽。',
      },
      overlay: 'fingerPaintOverlay',
    },
    {
      id: 'gouache',
      name: '水粉画',
      en: 'Gouache',
      desc: '不透明哑光厚涂，宽笔触压在柔和边缘上，像儿童绘本的整页插画。',
      mode: 'gouacheMode',
      bg: 'paper',
      pal: pal({
        sky: '#E6EDE3',
        skyTop: '#F1F3E6',
        skyBottom: '#D8E2D8',
        sun: '#F2C24E',
        hillFar: '#C2D6AC',
        hillNear: '#9DC28C',
        ground: '#D8B183',
        grass: '#8DBE7C',
        tree: '#7FAF82',
        treeDark: '#5C8C6B',
        trunk: '#A97350',
        stump: '#B98355',
        stumpTop: '#E3BC8C',
        skin: '#F4CFAF',
        shirt: '#C9624E',
        pants: '#5B7296',
        hat: '#D7A85F',
        shoe: '#5E4636',
        rabbit: '#FBF4E6',
        rabbitDark: '#DACDBB',
        rabbitInner: '#EFA392',
        cream: '#FCF6EA',
        stone: '#BDB3A4',
        ink: '#4B3B33',
        paper: '#FBF1DE',
        accent: '#C9624E',
        detail: '#4B3B33',
        grain: '#9C8A72',
      }),
      tags: ['儿童', '绘本', '哑光'],
      meta: { cost: '中', fit: '高', motion: '中' },
      notes: {
        how: '浅色柔光铺边后厚涂主色，里面叠宽笔触，最后上一层干纸颗粒。',
        play: '适合翻页绘本、局部厚涂变色、pointer 拖出笔触。',
        consistency: '高，笔触方向随机但色板不变，换成语仍是同一本绘本。',
        risk: '中，笔触过密会显脏，每块色保持大而整才读得清。',
      },
      overlay: 'gouachePaper',
    },
  ];

  return { modes, overlays, styles };
});
