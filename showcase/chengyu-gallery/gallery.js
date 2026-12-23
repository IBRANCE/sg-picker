// 画风引擎：同一个「守株待兔」场景，用多种 Canvas 2D 画风各画一遍。
// 主选型页把这里注册的 46 种画风作为一个「成语画风」小类展示。
// 画风包放在 packs/ 下，先于本文件加载，通过 window.__chengyuPacks 注册。

(function () {

const W = 460;
const H = 360;
const TAU = Math.PI * 2;

// ---------------- 基础工具 ----------------

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFor(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

let rnd = mulberry32(1);

function rgb(color) {
  if (color.startsWith('rgb')) {
    const m = color.match(/-?\d+(?:\.\d+)?/g) || [0, 0, 0];
    return [Number(m[0]) || 0, Number(m[1]) || 0, Number(m[2]) || 0];
  }
  const s = color.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shade(hex, f) {
  const [r, g, b] = rgb(hex);
  if (f <= 1) return `rgb(${Math.round(r * f)}, ${Math.round(g * f)}, ${Math.round(b * f)})`;
  const t = Math.min(1, f - 1);
  return `rgb(${Math.round(r + (255 - r) * t)}, ${Math.round(g + (255 - g) * t)}, ${Math.round(b + (255 - b) * t)})`;
}

function mix(a, b, t) {
  const x = rgb(a);
  const y = rgb(b);
  return `rgb(${Math.round(x[0] + (y[0] - x[0]) * t)}, ${Math.round(x[1] + (y[1] - x[1]) * t)}, ${Math.round(x[2] + (y[2] - x[2]) * t)})`;
}

function alpha(hex, a) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function rr(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

function fillPath(ctx, fn, color, a = 1, dx = 0, dy = 0) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = color;
  ctx.translate(dx, dy);
  ctx.beginPath();
  fn(ctx);
  ctx.fill();
  ctx.restore();
}

function strokePath(ctx, fn, color, width = 1, a = 1, dx = 0, dy = 0) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.translate(dx, dy);
  ctx.beginPath();
  fn(ctx);
  ctx.stroke();
  ctx.restore();
}

function clipDraw(ctx, fn, draw) {
  ctx.save();
  ctx.beginPath();
  fn(ctx);
  ctx.clip();
  draw();
  ctx.restore();
}

function dot(ctx, x, y, r, color, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color, width = 1, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

// ---------------- 场景几何 ----------------
// 460×360 的小舞台：左边一棵树，中间农夫和树桩，右边兔子跑过来。

const G = {
  horizon: 250,
  sun: { x: 386, y: 62, r: 26 },
  stump: { x: 306, top: 276, bottom: 312, rx: 28 },
};

const PTH = {
  sun(c) {
    c.arc(G.sun.x, G.sun.y, G.sun.r, 0, TAU);
  },
  hillFar(c) {
    c.moveTo(0, G.horizon);
    c.lineTo(0, 188);
    c.quadraticCurveTo(58, 168, 116, 194);
    c.quadraticCurveTo(180, 220, 244, 190);
    c.quadraticCurveTo(312, 160, 370, 192);
    c.quadraticCurveTo(420, 216, 460, 198);
    c.lineTo(460, G.horizon);
    c.closePath();
  },
  hillNear(c) {
    c.moveTo(0, G.horizon);
    c.lineTo(0, 222);
    c.quadraticCurveTo(76, 204, 154, 228);
    c.quadraticCurveTo(238, 252, 318, 224);
    c.quadraticCurveTo(394, 198, 460, 222);
    c.lineTo(460, G.horizon);
    c.closePath();
  },
  ground(c) {
    c.rect(0, G.horizon, W, H - G.horizon);
  },
  trunk(c) {
    c.moveTo(72, 314);
    c.quadraticCurveTo(78, 236, 70, 154);
    c.lineTo(96, 154);
    c.quadraticCurveTo(104, 238, 98, 314);
    c.closePath();
  },
  branch(c) {
    c.moveTo(88, 196);
    c.quadraticCurveTo(112, 176, 132, 164);
  },
  canopyBack(c) {
    c.arc(66, 126, 46, 0, TAU);
    c.arc(114, 118, 42, 0, TAU);
    c.arc(96, 158, 38, 0, TAU);
  },
  canopy(c) {
    c.arc(58, 104, 40, 0, TAU);
    c.arc(102, 92, 44, 0, TAU);
    c.arc(130, 124, 32, 0, TAU);
    c.arc(82, 142, 34, 0, TAU);
  },
  stump(c) {
    c.moveTo(278, 277);
    c.lineTo(334, 277);
    c.lineTo(328, 312);
    c.lineTo(284, 312);
    c.closePath();
  },
  stumpTop(c) {
    c.ellipse(306, 277, 28, 11, 0, 0, TAU);
  },
  stumpRing(c) {
    c.ellipse(306, 277, 17, 6, 0, 0, TAU);
  },
  farmerShoe(c) {
    c.ellipse(216, 312, 11, 5, 0, 0, TAU);
    c.ellipse(233, 312, 11, 5, 0, 0, TAU);
  },
  farmerLegs(c) {
    rr(c, 212, 282, 13, 30, 6);
    rr(c, 227, 282, 13, 30, 6);
  },
  farmerBody(c) {
    rr(c, 205, 238, 40, 50, 15);
  },
  farmerArm(c) {
    c.moveTo(238, 246);
    c.quadraticCurveTo(258, 244, 274, 255);
    c.lineTo(272, 264);
    c.quadraticCurveTo(255, 253, 238, 257);
    c.closePath();
  },
  farmerHand(c) {
    c.arc(275, 260, 5, 0, TAU);
  },
  farmerHead(c) {
    c.arc(224, 224, 16, 0, TAU);
  },
  farmerHat(c) {
    c.ellipse(224, 213, 30, 7, 0, 0, TAU);
    c.moveTo(202, 213);
    c.quadraticCurveTo(224, 190, 246, 213);
    c.closePath();
  },
  rabbitLegs(c) {
    c.ellipse(372, 301, 9, 6, 0, 0, TAU);
    c.ellipse(392, 301, 9, 6, 0, 0, TAU);
  },
  rabbitTail(c) {
    c.arc(407, 279, 7, 0, TAU);
  },
  rabbitEarA(c) {
    c.ellipse(350, 249, 5.5, 18, -0.3, 0, TAU);
  },
  rabbitEarB(c) {
    c.ellipse(361, 246, 5.5, 19, 0.12, 0, TAU);
  },
  rabbitEarInnerA(c) {
    c.ellipse(350, 249, 2.2, 11, -0.3, 0, TAU);
  },
  rabbitEarInnerB(c) {
    c.ellipse(361, 246, 2.2, 11, 0.12, 0, TAU);
  },
  rabbitBody(c) {
    c.ellipse(382, 285, 25, 17, -0.12, 0, TAU);
  },
  rabbitHead(c) {
    c.arc(357, 271, 14, 0, TAU);
  },
};

function tuftPath(x, y, h) {
  return (c) => {
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 3, y - h * 0.6, x - 7, y - h);
    c.quadraticCurveTo(x, y - h * 0.5, x + 1, y - h * 0.9);
    c.quadraticCurveTo(x + 4, y - h * 0.5, x + 8, y - h * 0.8);
    c.quadraticCurveTo(x + 4, y - h * 0.3, x + 3, y);
    c.closePath();
  };
}

const TUFTS = [
  tuftPath(30, 332, 24),
  tuftPath(54, 340, 18),
  tuftPath(148, 336, 22),
  tuftPath(172, 344, 15),
  tuftPath(352, 338, 20),
  tuftPath(438, 334, 24),
];

const STONE_A = (c) => c.ellipse(270, 336, 10, 4, 0, 0, TAU);
const STONE_B = (c) => c.ellipse(432, 346, 13, 5, 0, 0, TAU);

// ---------------- 画法模式 ----------------
// 同一套几何，用不同的填充/描边/纹理方式画出来。

const MODES = {
  flat(c, fn, color) {
    fillPath(c, fn, color);
  },

  paper(c, fn, color) {
    fillPath(c, fn, shade(color, 0.78), 1, 2, 3);
    fillPath(c, fn, color);
    strokePath(c, fn, shade(color, 0.68), 2.2, 0.9);
  },

  wash(c, fn, color) {
    c.save();
    c.filter = 'blur(3px)';
    for (let i = 0; i < 3; i++) fillPath(c, fn, color, 0.34, (rnd() - 0.5) * 4, (rnd() - 0.5) * 4);
    c.restore();
    strokePath(c, fn, shade(color, 0.78), 1.5, 0.5);
  },

  washSoft(c, fn, color) {
    c.save();
    c.filter = 'blur(1.5px)';
    fillPath(c, fn, color, 0.58, 0.8, 0.8);
    fillPath(c, fn, shade(color, 1.06), 0.28, -1.2, -1);
    c.restore();
    strokePath(c, fn, shade(color, 0.62), 1.1, 0.55);
  },

  gongbi(c, fn, color) {
    fillPath(c, fn, color);
    strokePath(c, fn, '#4A3427', 1.2, 0.9);
    strokePath(c, fn, alpha('#FFFFFF', 0.35), 0.8, 0.5);
  },

  ink(c, fn, color) {
    c.save();
    c.filter = 'blur(2px)';
    fillPath(c, fn, color, 0.32);
    c.restore();
    c.save();
    c.filter = 'blur(5px)';
    fillPath(c, fn, shade(color, 0.8), 0.14, 2, 3);
    c.restore();
    strokePath(c, fn, color, 3.2, 0.62);
    strokePath(c, fn, shade(color, 0.65), 1.3, 0.8);
  },

  papercut(c, fn, color, P) {
    fillPath(c, fn, color);
    clipDraw(c, fn, () => {
      c.strokeStyle = P.paper;
      c.globalAlpha = 0.55;
      for (let i = 0; i < 6; i++) {
        c.lineWidth = 1 + rnd() * 1.4;
        const x = rnd() * W;
        const y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 10 + rnd() * 20, y + (rnd() - 0.5) * 10);
        c.stroke();
      }
    });
    strokePath(c, fn, P.paper, 1.1, 0.5);
  },

  puppet(c, fn, color) {
    fillPath(c, fn, color, 0.94);
    strokePath(c, fn, shade(color, 0.55), 1.1, 0.9);
  },

  nianhua(c, fn, color) {
    fillPath(c, fn, color);
    strokePath(c, fn, '#2B1B12', 3.2, 0.95);
    clipDraw(c, fn, () => {
      c.fillStyle = alpha('#FFFFFF', 0.35);
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.arc(rnd() * W, rnd() * H, 1.2 + rnd() * 1.8, 0, TAU);
        c.fill();
      }
    });
  },

  hatch(c, fn, color) {
    fillPath(c, fn, color);
    clipDraw(c, fn, () => {
      c.strokeStyle = shade(color, 0.42);
      c.globalAlpha = 0.65;
      for (let x = -H; x < W + H; x += 5) {
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x - H, H);
        c.stroke();
      }
      c.strokeStyle = alpha('#FFF7E8', 0.45);
      for (let x = -H; x < W + H; x += 17) {
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x - H, H);
        c.stroke();
      }
    });
    strokePath(c, fn, '#2B1B12', 2.8, 0.95);
  },

  crayon(c, fn, color) {
    fillPath(c, fn, color, 0.92);
    clipDraw(c, fn, () => {
      for (let i = 0; i < 28; i++) {
        c.globalAlpha = 0.35 + rnd() * 0.3;
        c.strokeStyle = shade(color, 0.85 + rnd() * 0.3);
        c.lineWidth = 1.2 + rnd() * 2.2;
        c.lineCap = 'round';
        const x = rnd() * W;
        const y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (rnd() - 0.5) * 34, y + (rnd() - 0.5) * 26);
        c.stroke();
      }
    });
    for (let i = 0; i < 3; i++) {
      strokePath(c, fn, shade(color, 0.55), 2.4, 0.45, (i - 1) * 1.1, (i - 1) * 0.7);
    }
  },

  chalk(c, fn, color) {
    fillPath(c, fn, color, 0.8);
    clipDraw(c, fn, () => {
      c.strokeStyle = alpha('#FFFFFF', 0.16);
      for (let i = 0; i < 14; i++) {
        c.lineWidth = 1;
        const x = rnd() * W;
        const y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (rnd() - 0.5) * 30, y + (rnd() - 0.5) * 20);
        c.stroke();
      }
    });
    c.save();
    c.setLineDash([7, 5]);
    strokePath(c, fn, shade(color, 1.18), 2.1, 0.9);
    c.restore();
  },

  dots(c, fn, color) {
    fillPath(c, fn, color, 0.1);
    clipDraw(c, fn, () => {
      for (let y = 0; y < H; y += 4) {
        for (let x = 0; x < W; x += 4) {
          if (rnd() < 0.12) continue;
          c.globalAlpha = 0.55 + rnd() * 0.4;
          c.fillStyle = rnd() < 0.3 ? shade(color, 1.15) : color;
          c.beginPath();
          c.arc(x + (rnd() - 0.5) * 2.2, y + (rnd() - 0.5) * 2.2, 1.5 + rnd() * 0.9, 0, TAU);
          c.fill();
        }
      }
    });
  },

  felt(c, fn, color) {
    fillPath(c, fn, color);
    c.save();
    c.globalAlpha = 0.22;
    c.lineWidth = 11;
    c.strokeStyle = shade(color, 1.1);
    c.lineJoin = 'round';
    c.beginPath();
    fn(c);
    c.stroke();
    c.restore();
    c.save();
    c.setLineDash([4, 4]);
    strokePath(c, fn, shade(color, 0.62), 1.4, 0.8);
    c.restore();
    clipDraw(c, fn, () => {
      c.strokeStyle = alpha('#FFFFFF', 0.18);
      for (let i = 0; i < 22; i++) {
        c.lineWidth = 0.8;
        const x = rnd() * W;
        const y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (rnd() - 0.5) * 10, y + (rnd() - 0.5) * 10);
        c.stroke();
      }
    });
  },

  collage(c, fn, color, P) {
    fillPath(c, fn, alpha('#000000', 0.16), 1, 2, 3);
    fillPath(c, fn, color);
    clipDraw(c, fn, () => {
      c.strokeStyle = alpha('#FFFFFF', 0.13);
      c.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        const x = rnd() * W;
        const y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 8 + rnd() * 20, y + (rnd() - 0.5) * 6);
        c.stroke();
      }
    });
    strokePath(c, fn, shade(color, 0.7), 2.2, 0.5);
    c.save();
    c.setLineDash([2, 3]);
    strokePath(c, fn, P.paper, 1.2, 0.6);
    c.restore();
  },

  riso(c, fn, color, P) {
    fillPath(c, fn, mix(color, P.accent, 0.28), 0.8, -2, 1);
    fillPath(c, fn, color, 0.9, 1, -1);
    clipDraw(c, fn, () => {
      c.fillStyle = alpha(P.ink, 0.16);
      for (let y = 0; y < H; y += 5) {
        for (let x = (y / 5) % 2 ? 2.5 : 0; x < W; x += 5) {
          c.beginPath();
          c.arc(x, y, 1.1, 0, TAU);
          c.fill();
        }
      }
    });
    strokePath(c, fn, alpha(P.ink, 0.7), 0.9, 0.7);
  },

  cel(c, fn, color, P) {
    fillPath(c, fn, color);
    clipDraw(c, fn, () => {
      c.globalAlpha = 0.26;
      c.fillStyle = shade(color, 0.5);
      c.translate(7, 9);
      c.beginPath();
      fn(c);
      c.fill();
    });
    strokePath(c, fn, P.ink, 3.2, 0.95);
  },

  lineart(c, fn, color, P) {
    fillPath(c, fn, color, 0.12);
    strokePath(c, fn, P.ink, 2.6, 0.95);
    clipDraw(c, fn, () => {
      c.globalAlpha = 0.14;
      c.strokeStyle = shade(color, 0.45);
      c.lineWidth = 1.1;
      for (let x = -H; x < W + H; x += 6) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x - H, H);
        c.stroke();
      }
    });
  },

  sticker(c, fn, color) {
    fillPath(c, fn, alpha('#000000', 0.2), 1, 3, 5);
    strokePath(c, fn, '#FFFFFF', 11);
    fillPath(c, fn, color);
    strokePath(c, fn, shade(color, 0.72), 2);
  },

  sand(c, fn, color) {
    c.save();
    c.shadowColor = shade(color, 0.7);
    c.shadowBlur = 7;
    fillPath(c, fn, color, 0.96);
    c.restore();
    clipDraw(c, fn, () => {
      c.fillStyle = alpha('#FFE3A8', 0.18);
      for (let i = 0; i < 40; i++) {
        c.beginPath();
        c.arc(rnd() * W, rnd() * H, 0.5 + rnd() * 1.2, 0, TAU);
        c.fill();
      }
    });
    strokePath(c, fn, shade(color, 0.8), 1.2, 0.3);
  },

  cyanotype(c, fn, color) {
    fillPath(c, fn, color, 0.9);
    fillPath(c, fn, alpha('#FFFFFF', 0.12), 1, -1.2, -1);
    clipDraw(c, fn, () => {
      c.fillStyle = alpha('#FFFFFF', 0.18);
      for (let i = 0; i < 30; i++) {
        c.beginPath();
        c.arc(rnd() * W, rnd() * H, 0.4 + rnd() * 1.1, 0, TAU);
        c.fill();
      }
    });
    strokePath(c, fn, alpha('#FFFFFF', 0.35), 1.1, 0.6);
  },

  batik(c, fn, color) {
    fillPath(c, fn, color);
    clipDraw(c, fn, () => {
      c.strokeStyle = alpha('#EFE6CC', 0.5);
      c.lineWidth = 0.9;
      for (let i = 0; i < 6; i++) {
        let x = rnd() * W;
        let y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += (rnd() - 0.5) * 26;
          y += (rnd() - 0.5) * 26;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    });
    strokePath(c, fn, alpha('#EFE6CC', 0.8), 1.2, 0.8);
  },

  mural(c, fn, color) {
    fillPath(c, fn, color, 0.94);
    clipDraw(c, fn, () => {
      c.strokeStyle = alpha('#6B4A32', 0.35);
      c.lineWidth = 0.9;
      for (let i = 0; i < 5; i++) {
        let x = rnd() * W;
        let y = rnd() * H;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (rnd() - 0.5) * 30;
          y += (rnd() - 0.5) * 22;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.fillStyle = alpha('#FFF3D8', 0.14);
      for (let i = 0; i < 20; i++) {
        c.beginPath();
        c.arc(rnd() * W, rnd() * H, 0.5 + rnd() * 1.6, 0, TAU);
        c.fill();
      }
    });
    strokePath(c, fn, shade(color, 0.55), 1.8, 0.55);
  },

  deco(c, fn, color, P) {
    fillPath(c, fn, color);
    strokePath(c, fn, P.gold, 1.4, 0.9);
  },

  bauhaus(c, fn, color) {
    fillPath(c, fn, color);
  },

  neon(c, fn, color) {
    fillPath(c, fn, alpha(color, 0.1));
    c.save();
    c.shadowColor = color;
    c.shadowBlur = 16;
    strokePath(c, fn, color, 2.4, 0.95);
    c.restore();
    c.save();
    c.shadowColor = color;
    c.shadowBlur = 28;
    strokePath(c, fn, color, 1.1, 0.9);
    c.restore();
    strokePath(c, fn, alpha('#FFFFFF', 0.85), 0.9, 0.9);
  },

  marker(c, fn, color, P) {
    fillPath(c, fn, color, 0.9);
    fillPath(c, fn, alpha('#000000', 0.06), 1, 2, 2);
    strokePath(c, fn, P.ink, 3.6, 0.95);
  },
};

// 画风包可以往这两张表里加新模式和覆盖层；主文件只负责调度。
const OVERLAYS = {};
const CUSTOMS = {};

function paintShape(ctx, fn, color, style, P) {
  const mode = style.mode || 'flat';
  (MODES[mode] || MODES.flat)(ctx, fn, color, P);
}

// ---------------- 背景与纹理 ----------------

function paperGrain(ctx, color = '#6B4A32', strength = 0.045) {
  ctx.save();
  ctx.strokeStyle = alpha(color, strength);
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 150; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const l = 4 + rnd() * 18;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + l, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function grainDots(ctx, color, count, maxR, strength) {
  ctx.save();
  ctx.fillStyle = alpha(color, strength);
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, 0.4 + rnd() * maxR, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function vignette(ctx, color = '#000000', strength = 0.22) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 330);
  g.addColorStop(0, alpha(color, 0));
  g.addColorStop(1, alpha(color, strength));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function stars(ctx, color = '#DCEBFF', n = 46) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.7;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * G.horizon, 0.5 + rnd() * 1.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBackground(ctx, style, P) {
  switch (style.bg) {
    case 'gradient': {
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, G.horizon);
      g.addColorStop(0, P.skyTop);
      g.addColorStop(1, P.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, G.horizon);
      break;
    }
    case 'paper': {
      ctx.fillStyle = P.sky;
      ctx.fillRect(0, 0, W, H);
      paperGrain(ctx, P.grain || '#6B4A32');
      break;
    }
    case 'white': {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);
      paperGrain(ctx, '#8A8171', 0.035);
      break;
    }
    case 'board': {
      ctx.fillStyle = '#20362C';
      ctx.fillRect(0, 0, W, H);
      grainDots(ctx, '#FFFFFF', 90, 1.2, 0.05);
      break;
    }
    case 'night': {
      ctx.fillStyle = '#050B16';
      ctx.fillRect(0, 0, W, H);
      stars(ctx);
      break;
    }
    case 'glow': {
      const g = ctx.createRadialGradient(230, 196, 40, 230, 196, 360);
      g.addColorStop(0, '#FFF3CC');
      g.addColorStop(0.45, '#E8B86A');
      g.addColorStop(1, '#7A3F22');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'blue': {
      ctx.fillStyle = '#0F3355';
      ctx.fillRect(0, 0, W, H);
      grainDots(ctx, '#DCEBF5', 80, 1.1, 0.08);
      break;
    }
    case 'plaster': {
      ctx.fillStyle = '#D8C3A0';
      ctx.fillRect(0, 0, W, H);
      grainDots(ctx, '#8A6B4A', 90, 2.4, 0.05);
      break;
    }
    case 'green': {
      ctx.fillStyle = '#0C2A24';
      ctx.fillRect(0, 0, W, H);
      grainDots(ctx, '#D9B25C', 70, 1.2, 0.06);
      break;
    }
    case 'indigo': {
      ctx.fillStyle = '#16294D';
      ctx.fillRect(0, 0, W, H);
      grainDots(ctx, '#E8E1CF', 70, 1.1, 0.05);
      break;
    }
    case 'screen': {
      const g = ctx.createRadialGradient(230, 190, 30, 230, 190, 340);
      g.addColorStop(0, P.skyTop);
      g.addColorStop(0.65, P.skyBottom);
      g.addColorStop(1, P.sky);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      paperGrain(ctx, '#5A3018', 0.06);
      break;
    }
    default: {
      ctx.fillStyle = P.sky;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// ---------------- 各画风的附加层 ----------------

function paperFrame(ctx, P) {
  vignette(ctx, '#3A2418', 0.16);
  ctx.save();
  ctx.strokeStyle = alpha(P.accent, 0.18);
  ctx.lineWidth = 1;
  ctx.strokeRect(8.5, 8.5, W - 17, H - 17);
  ctx.restore();
}

function papercutFrame(ctx, P) {
  ctx.save();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  for (const [x, y] of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) {
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function puppetScreen(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha('#2A1710', 0.4);
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.lineWidth = 2;
  ctx.strokeStyle = alpha(P.skyTop, 0.5);
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.restore();
  grainDots(ctx, '#5A3018', 60, 1.4, 0.06);
}

function puppetRods(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.rod, 0.65);
  ctx.lineWidth = 1.3;
  const rods = [
    [196, 0, 242, 250],
    [330, 0, 290, 276],
    [428, 0, 382, 284],
  ];
  for (const [x1, y1, x2, y2] of rods) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x2, y2, 3.2, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function puppetJoints(ctx, P) {
  const joints = [[242, 252], [275, 260], [224, 238], [382, 285], [372, 300]];
  ctx.save();
  for (const [x, y] of joints) {
    ctx.fillStyle = P.hat;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha(P.rod, 0.9);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 1, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function gongbiGold(ctx, P) {
  ctx.save();
  for (let i = 0; i < 24; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.4;
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, 0.4 + rnd() * 1.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.55);
  ctx.lineWidth = 1;
  ctx.strokeRect(10.5, 10.5, W - 21, H - 21);
  ctx.strokeStyle = alpha(P.gold, 0.65);
  ctx.strokeRect(15.5, 15.5, W - 31, H - 31);
  ctx.restore();
}

function watercolorBloom(ctx, P) {
  ctx.save();
  ctx.filter = 'blur(6px)';
  for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = 0.08 + rnd() * 0.08;
    ctx.fillStyle = i % 2 ? P.hillFar : P.skyBottom;
    ctx.beginPath();
    ctx.ellipse(rnd() * W, rnd() * H, 40 + rnd() * 60, 20 + rnd() * 40, rnd() * 3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  paperGrain(ctx, '#6B4A32', 0.05);
}

function vintagePencil(ctx, P) {
  paperGrain(ctx, '#6B4A32', 0.055);
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.18);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 20; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 18, y + (rnd() - 0.5) * 10);
    ctx.stroke();
  }
  ctx.restore();
}

function nianhuaBorder(ctx, P) {
  ctx.save();
  ctx.strokeStyle = '#2B1B12';
  ctx.lineWidth = 4;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  const cols = [P.accent, P.hillNear, P.gold, P.hillFar];
  let i = 0;
  for (let x = 18; x < W - 12; x += 18) {
    for (const y of [16, H - 16]) {
      ctx.fillStyle = cols[i++ % cols.length];
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, TAU);
      ctx.fill();
    }
  }
  for (let y = 34; y < H - 24; y += 18) {
    for (const x of [16, W - 16]) {
      ctx.fillStyle = cols[i++ % cols.length];
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function woodcutPaper(ctx) {
  paperGrain(ctx, '#5A3A22', 0.07);
}

function celSpeed(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.35);
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const y = 250 + i * 11;
    ctx.beginPath();
    ctx.moveTo(430, y);
    ctx.lineTo(398 + i * 3, y);
    ctx.stroke();
  }
  ctx.restore();
}

function collageTape(ctx, P) {
  ctx.save();
  ctx.translate(34, 24);
  ctx.rotate(-0.45);
  ctx.fillStyle = alpha('#F2E4C4', 0.55);
  ctx.fillRect(-24, -7, 48, 14);
  ctx.restore();
  ctx.save();
  ctx.translate(W - 34, H - 22);
  ctx.rotate(0.5);
  ctx.fillStyle = alpha('#F2E4C4', 0.5);
  ctx.fillRect(-24, -7, 48, 14);
  ctx.restore();
  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = alpha(P.ink, 0.18);
  ctx.lineWidth = 1;
  ctx.strokeRect(14.5, 14.5, W - 29, H - 29);
  ctx.restore();
}

function crayonBorder(ctx, P) {
  paperGrain(ctx, '#6B4A32', 0.06);
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = alpha(P.accent, 0.35);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    ctx.beginPath();
    ctx.moveTo(10 + t * (W - 20), 10 + (rnd() - 0.5) * 2);
    ctx.lineTo(12 + t * (W - 24), 12 + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function chalkBoard(ctx, P) {
  ctx.save();
  ctx.fillStyle = alpha('#DCE8D8', 0.05);
  ctx.beginPath();
  ctx.ellipse(360, 300, 90, 40, -0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
  grainDots(ctx, '#FFFFFF', 70, 0.9, 0.08);
}

function feltButtons(ctx, P) {
  const buttons = [[232, 262], [388, 292]];
  ctx.save();
  for (const [x, y] of buttons) {
    ctx.fillStyle = P.hat;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha(P.ink, 0.35);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, 0.6, 0, TAU);
      ctx.fillStyle = alpha(P.ink, 0.5);
      ctx.fill();
    }
  }
  ctx.restore();
}

function risoMarks(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.35);
  ctx.lineWidth = 1;
  for (const [x, y] of [[22, H - 22], [W - 22, 22]]) {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y + 11);
    ctx.stroke();
  }
  ctx.restore();
  paperGrain(ctx, '#6B4A32', 0.05);
}

function markerDoodles(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.accent, 0.55);
  ctx.lineWidth = 2;
  const stars = [[40, 52, 8], [414, 300, 10], [60, 306, 6]];
  for (const [x, y, r] of stars) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const rr2 = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr2;
      const py = y + Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  paperGrain(ctx, '#8A8171', 0.04);
}

function inkSplatter(ctx, P) {
  ctx.save();
  for (let i = 0; i < 28; i++) {
    ctx.globalAlpha = 0.08 + rnd() * 0.22;
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, 0.5 + rnd() * 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = alpha(P.accent, 0.88);
  ctx.fillRect(24, H - 46, 26, 26);
  ctx.strokeStyle = alpha('#F3EBDD', 0.85);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(28.5, H - 41.5, 17, 17);
  ctx.beginPath();
  ctx.moveTo(32, H - 33);
  ctx.lineTo(42, H - 33);
  ctx.moveTo(37, H - 38);
  ctx.lineTo(37, H - 28);
  ctx.stroke();
  ctx.restore();
}

function batikBorder(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha('#EFE6CC', 0.55);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.setLineDash([2, 5]);
  ctx.strokeStyle = alpha('#EFE6CC', 0.35);
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = alpha('#EFE6CC', 0.22);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 26; i++) {
    let x = rnd() * W;
    let y = rnd() * H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      x += (rnd() - 0.5) * 22;
      y += (rnd() - 0.5) * 22;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function bauhausFrame(ctx, P) {
  ctx.save();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(9, 9, W - 18, H - 18);
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(W - 52, 52, 18, 0, TAU);
  ctx.fill();
  ctx.fillStyle = P.hillNear;
  ctx.fillRect(28, H - 70, 26, 26);
  ctx.restore();
}

function neonGrid(ctx, P) {
  stars(ctx, '#EAF6FF', 60);
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.18);
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const y = 250 + i * i * 2.1;
    if (y > H) break;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(230 + i * 16, 250);
    ctx.lineTo(230 + i * 80, H);
    ctx.stroke();
  }
  ctx.restore();
  vignette(ctx, '#000000', 0.35);
}

function sandOverlay(ctx) {
  grainDots(ctx, '#2E1D12', 110, 1.4, 0.1);
  grainDots(ctx, '#FFE3A8', 70, 1.2, 0.1);
  vignette(ctx, '#3A2418', 0.28);
}

function cyanotypeOverlay(ctx) {
  grainDots(ctx, '#DCEBF5', 80, 1.2, 0.09);
  ctx.save();
  ctx.strokeStyle = alpha('#DCEBF5', 0.5);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.restore();
  vignette(ctx, '#061A30', 0.25);
}

function decoOverlay(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.gold, 0.65);
  ctx.lineWidth = 1;
  const cx = W / 2;
  const cy = 54;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 54);
    ctx.stroke();
  }
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.lineWidth = 1;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.restore();
}

function muralOverlay(ctx, P) {
  ctx.save();
  ctx.strokeStyle = alpha(P.ink, 0.28);
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    let x = rnd() * W;
    let y = rnd() * H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (rnd() - 0.5) * 26;
      y += (rnd() - 0.5) * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = alpha('#6B4A32', 0.4);
  ctx.lineWidth = 10;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.restore();
  grainDots(ctx, '#6B4A32', 60, 1.8, 0.06);
}

// ---------------- 场景绘制 ----------------

function drawDetails(ctx, P) {
  const ink = P.detail || P.ink;
  strokePath(ctx, PTH.stumpRing, shade(P.stumpTop, 0.7), 1.4, 0.75);
  line(ctx, 201, 214, 247, 214, shade(P.hat, 0.65), 1.6, 0.55);
  line(ctx, 209, 266, 241, 266, shade(P.pants, 0.55), 1.4, 0.5);
  dot(ctx, 229, 223, 1.9, ink);
  dot(ctx, 237, 223, 1.9, ink);
  line(ctx, 230, 230, 237, 230, ink, 1.2, 0.65);
  dot(ctx, 352, 269, 1.8, ink);
  dot(ctx, 345, 274, 2.2, P.rabbitInner);
  line(ctx, 344, 277, 334, 279, ink, 0.8, 0.45);
  line(ctx, 344, 280, 335, 284, ink, 0.8, 0.45);
}

function drawScene(ctx, style, P) {
  const paint = (fn, color) => paintShape(ctx, fn, color, style, P);

  paint(PTH.sun, P.sun);
  paint(PTH.hillFar, P.hillFar);
  paint(PTH.hillNear, P.hillNear);
  paint(PTH.ground, P.ground);
  paint(PTH.trunk, P.trunk);
  strokePath(ctx, PTH.branch, shade(P.trunk, 0.78), 3, 0.5);
  paint(PTH.canopyBack, P.treeDark);
  paint(PTH.canopy, P.tree);
  for (const t of TUFTS) paint(t, P.grass);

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

  drawDetails(ctx, P);

  paint(STONE_A, P.stone);
  paint(STONE_B, P.stone);
}

// ---------------- 像素画（独立实现） ----------------

function blockCircle(c, x, y, r, color) {
  c.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    c.fillRect(x - w, y + dy, w * 2 + 1, 1);
  }
}

function drawPixel(ctx) {
  const cw = 115;
  const ch = 90;
  const oc = document.createElement('canvas');
  oc.width = cw;
  oc.height = ch;
  const c = oc.getContext('2d');
  c.imageSmoothingEnabled = false;

  const col = {
    sky: '#8ED3E8',
    sky2: '#C4EAF2',
    hill: '#A8D57A',
    hill2: '#7BBA5F',
    ground: '#6FAE52',
    ground2: '#5A9646',
    trunk: '#8A5A32',
    leaf: '#4E9A4E',
    leaf2: '#3C7E3E',
    leaf3: '#6DB86A',
    paper: '#F7E9C9',
    skin: '#F2C79A',
    red: '#D95745',
    blue: '#3E5C8A',
    ink: '#2B2B2B',
    white: '#FFF7E8',
    yellow: '#F2C14E',
    stone: '#B9B0A0',
  };

  c.fillStyle = col.sky;
  c.fillRect(0, 0, cw, 63);
  c.fillStyle = col.sky2;
  c.fillRect(0, 0, cw, 18);

  blockCircle(c, 96, 15, 7, col.yellow);
  c.fillStyle = col.white;
  c.fillRect(10, 12, 14, 3);
  c.fillRect(14, 9, 7, 3);
  c.fillRect(66, 22, 18, 3);
  c.fillRect(70, 19, 8, 3);

  c.fillStyle = col.hill;
  for (let x = 0; x < cw; x += 4) {
    const h = 8 + Math.round(6 * Math.sin(x / 19) + 5 * Math.sin(x / 7));
    c.fillRect(x, 63 - h, 4, h);
  }
  c.fillStyle = col.hill2;
  for (let x = 0; x < cw; x += 4) {
    const h = 3 + Math.round(3 * Math.sin(x / 13 + 1));
    c.fillRect(x, 63 - h, 4, h);
  }

  c.fillStyle = col.ground;
  c.fillRect(0, 63, cw, ch - 63);
  c.fillStyle = col.ground2;
  c.fillRect(0, 82, cw, 8);
  c.fillStyle = col.ink;
  c.fillRect(0, 63, cw, 1);

  // 树
  c.fillStyle = col.ink;
  c.fillRect(16, 38, 9, 42);
  c.fillStyle = col.trunk;
  c.fillRect(17, 38, 7, 41);
  c.fillStyle = col.leaf2;
  blockCircle(c, 18, 31, 13, col.leaf2);
  c.fillStyle = col.leaf;
  blockCircle(c, 18, 30, 11, col.leaf);
  blockCircle(c, 27, 25, 11, col.leaf);
  blockCircle(c, 32, 35, 8, col.leaf);
  c.fillStyle = col.leaf3;
  c.fillRect(14, 22, 3, 2);
  c.fillRect(24, 19, 2, 2);
  c.fillRect(29, 30, 3, 2);

  // 树桩
  c.fillStyle = col.ink;
  c.fillRect(77, 69, 15, 11);
  c.fillStyle = col.trunk;
  c.fillRect(78, 70, 13, 9);
  c.fillStyle = col.paper;
  c.fillRect(78, 68, 13, 3);
  c.fillStyle = col.trunk;
  c.fillRect(80, 69, 9, 1);

  // 农夫
  c.fillStyle = col.ink;
  c.fillRect(51, 57, 18, 17);
  c.fillStyle = col.red;
  c.fillRect(52, 58, 16, 15);
  c.fillStyle = col.blue;
  c.fillRect(55, 72, 4, 10);
  c.fillRect(62, 72, 4, 10);
  c.fillStyle = col.ink;
  c.fillRect(53, 82, 7, 2);
  c.fillRect(61, 82, 7, 2);
  c.fillStyle = col.ink;
  blockCircle(c, 60, 53, 7, col.ink);
  c.fillStyle = col.skin;
  blockCircle(c, 60, 53, 6, col.skin);
  c.fillStyle = col.ink;
  c.fillRect(56, 49, 10, 2);
  c.fillStyle = col.yellow;
  c.fillRect(51, 48, 19, 2);
  c.fillRect(55, 45, 11, 3);
  c.fillStyle = col.ink;
  c.fillRect(61, 52, 1, 1);
  c.fillRect(65, 52, 1, 1);
  c.fillStyle = col.red;
  c.fillRect(67, 59, 10, 3);
  c.fillStyle = col.skin;
  c.fillRect(76, 58, 3, 4);

  // 兔子
  c.fillStyle = col.ink;
  blockCircle(c, 101, 71, 9, col.ink);
  c.fillStyle = col.white;
  blockCircle(c, 101, 71, 8, col.white);
  c.fillStyle = col.ink;
  blockCircle(c, 93, 66, 7, col.ink);
  c.fillStyle = col.white;
  blockCircle(c, 93, 66, 6, col.white);
  c.fillStyle = col.ink;
  c.fillRect(89, 54, 3, 12);
  c.fillRect(95, 52, 3, 13);
  c.fillStyle = col.white;
  c.fillRect(90, 55, 1, 10);
  c.fillRect(96, 53, 1, 11);
  c.fillStyle = col.ink;
  c.fillRect(90, 57, 1, 7);
  c.fillRect(96, 55, 1, 8);
  c.fillStyle = col.paper;
  blockCircle(c, 108, 70, 3, col.paper);
  c.fillStyle = col.ink;
  c.fillRect(89, 65, 1, 1);
  c.fillStyle = '#E58A8A';
  c.fillRect(88, 68, 2, 1);
  c.fillStyle = col.ink;
  c.fillRect(96, 78, 4, 3);
  c.fillRect(103, 78, 4, 3);

  // 前景草
  c.fillStyle = col.ink;
  for (const x of [12, 35, 44, 70, 86, 110]) {
    c.fillRect(x, 84, 1, 4);
    c.fillRect(x + 2, 82, 1, 6);
    c.fillRect(x + 4, 85, 1, 3);
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(oc, 0, 0, W, H);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#1E1E1E';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  ctx.restore();
}

// ---------------- 画风定义 ----------------

const BASE = {
  sky: '#FFF7E8',
  skyTop: '#FFF7E8',
  skyBottom: '#FFE4BE',
  sun: '#E8B45C',
  hillFar: '#B9DFA0',
  hillNear: '#86CB74',
  ground: '#D9A870',
  grass: '#86CB74',
  tree: '#86CB74',
  treeDark: '#5FA85E',
  trunk: '#C68E58',
  trunkDark: '#9A6238',
  stump: '#C68E58',
  stumpTop: '#E0B077',
  skin: '#F8D9B8',
  shirt: '#D9674F',
  pants: '#5E7BA6',
  hat: '#E8C26B',
  shoe: '#6B4A36',
  rabbit: '#FFF7E8',
  rabbitDark: '#D9CBB6',
  rabbitInner: '#F2A48C',
  cream: '#FFF7E8',
  stone: '#C9C0B2',
  ink: '#4A3427',
  paper: '#FFF7E8',
  accent: '#D9674F',
  gold: '#E8B45C',
  detail: '#4A3427',
};

function pal(over = {}) {
  return { ...BASE, ...over };
}

const BASE_STYLES = [
  {
    id: 'paper',
    name: '纸偶绘本',
    en: 'Paper Puppet',
    desc: '暖纸色 + 同色层影，角色像从纸上剪下来的。',
    mode: 'paper',
    bg: 'paper',
    pal: pal({}),
    tags: ['中国风', '儿童', '基线'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '纯色块、2–3px 同色偏移层影、3px 深色描边；不加渐变和高光。',
      play: '点按、拖拽、翻页、开关灯都成立，最适合“让一件东西动起来”。',
      consistency: '最高。六个舞台共用一套零件，换成语只换角色和主色。',
      risk: '低。唯一风险是太“标准”，要靠每页主色和角色造型拉开差异。',
    },
    overlay(ctx, P) {
      paperFrame(ctx, P);
    },
  },
  {
    id: 'papercut',
    name: '剪纸动画',
    en: 'Paper Cut',
    desc: '红黑剪纸 + 负形镂空，轮廓最硬、识别度最高。',
    mode: 'papercut',
    bg: 'paper',
    pal: pal({
      sky: '#F7EEDC',
      sun: '#C8452F',
      hillFar: '#DFA08A',
      hillNear: '#C8563F',
      ground: '#B33A2B',
      grass: '#C8563F',
      tree: '#2B2420',
      treeDark: '#1E1A17',
      trunk: '#2B2420',
      stump: '#2B2420',
      stumpTop: '#C8452F',
      skin: '#F7EEDC',
      shirt: '#2B2420',
      pants: '#F7EEDC',
      hat: '#2B2420',
      shoe: '#2B2420',
      rabbit: '#F7EEDC',
      rabbitDark: '#C8452F',
      rabbitInner: '#C8452F',
      cream: '#F7EEDC',
      stone: '#C8452F',
      ink: '#2B2420',
      paper: '#F7EEDC',
      accent: '#C8452F',
      detail: '#2B2420',
    }),
    tags: ['中国风', '强轮廓', '剪纸'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '2–3 个纯色（红/黑/米白），锯齿边、负形镂空，不做渐变。',
      play: '拼贴、拖拽、找不同、开合门/窗。',
      consistency: '很高，天然像一套；但角色一多容易糊成一片红。',
      risk: '中。负形要留够，手机上缩到 360px 仍要能分辨。',
    },
    overlay(ctx, P) {
      papercutFrame(ctx, P);
    },
  },
  {
    id: 'puppet',
    name: '皮影戏',
    en: 'Shadow Puppet',
    desc: '关节剪影 + 暖光幕布，天生适合“演故事”。',
    mode: 'puppet',
    bg: 'screen',
    pal: pal({
      sky: '#B96A2E',
      skyTop: '#FFE1A0',
      skyBottom: '#D98A3E',
      sun: '#F7D98A',
      hillFar: '#8E5A2E',
      hillNear: '#6E3F22',
      ground: '#4A2618',
      grass: '#6E3F22',
      tree: '#2A1710',
      treeDark: '#1B0F0A',
      trunk: '#3A2115',
      stump: '#3A2115',
      stumpTop: '#8E5A2E',
      skin: '#D9A441',
      shirt: '#B8432F',
      pants: '#2A1710',
      hat: '#3A2115',
      shoe: '#1B0F0A',
      rabbit: '#E8D6B0',
      rabbitDark: '#8E5A2E',
      rabbitInner: '#B8432F',
      cream: '#F3C878',
      stone: '#6E3F22',
      ink: '#1B0F0A',
      paper: '#F3C878',
      accent: '#B8432F',
      detail: '#1B0F0A',
      rod: '#2A1710',
    }),
    tags: ['中国风', '剪影', '戏剧'],
    meta: { cost: '中', fit: '高', motion: '高' },
    notes: {
      how: '深色剪影、半透明彩衣、竹签和关节铆钉，背景是暖光幕。',
      play: '拖关节、拉杆、影子重合、幕后操作。',
      consistency: '高，角色共用关节结构。',
      risk: '中。剪影重叠时难分，必须限制同屏角色数量。',
    },
    pre(ctx, P) {
      puppetRods(ctx, P);
    },
    overlay(ctx, P) {
      puppetScreen(ctx, P);
      puppetJoints(ctx, P);
    },
  },
  {
    id: 'gongbi',
    name: '工笔重彩',
    en: 'Gongbi',
    desc: '细线勾边 + 石青石绿，最像一本中国绘本。',
    mode: 'gongbi',
    bg: 'paper',
    pal: pal({
      sky: '#E8D9B8',
      skyTop: '#F0E4C8',
      skyBottom: '#DCC79F',
      sun: '#C44536',
      hillFar: '#7FA36B',
      hillNear: '#5E8C5A',
      ground: '#C9A173',
      grass: '#6FA36B',
      tree: '#5E8C5A',
      treeDark: '#3E6B47',
      trunk: '#8A5A3C',
      stump: '#A9714B',
      stumpTop: '#C9A173',
      skin: '#F0D2B0',
      shirt: '#C44536',
      pants: '#3E5C7A',
      hat: '#D9A441',
      shoe: '#6B4A36',
      rabbit: '#F4E8D0',
      rabbitDark: '#C9B89A',
      rabbitInner: '#D98C7A',
      cream: '#F4E8D0',
      stone: '#A8A08C',
      ink: '#4A3427',
      paper: '#E8D9B8',
      accent: '#C44536',
      gold: '#C9A24A',
      detail: '#4A3427',
    }),
    tags: ['中国风', '精细', '矿物色'],
    meta: { cost: '高', fit: '中', motion: '中' },
    notes: {
      how: '1px 墨线、矿物色平涂、金箔点缀；每个角色都要细画。',
      play: '找细节、点染、拖动小物件。',
      consistency: '高，但每个新角色都要细画，不能只换色。',
      risk: '高。工作量大；缩小后细线会糊。',
    },
    overlay(ctx, P) {
      gongbiGold(ctx, P);
    },
  },
  {
    id: 'watercolor',
    name: '水彩绘本',
    en: 'Watercolor',
    desc: '纸纹 + 柔边水痕，温柔、适合睡前。',
    mode: 'wash',
    bg: 'paper',
    pal: pal({
      sky: '#F6EFE2',
      skyTop: '#EAF4F2',
      skyBottom: '#FBE9D2',
      sun: '#F0B45C',
      hillFar: '#B7D3B0',
      hillNear: '#7FB078',
      ground: '#CFA878',
      grass: '#7FB078',
      tree: '#8FBF8A',
      treeDark: '#6FA36B',
      trunk: '#B98A62',
      stump: '#B98A62',
      stumpTop: '#D9B688',
      skin: '#F6D9BC',
      shirt: '#C96A56',
      pants: '#7A97B8',
      hat: '#E8C98E',
      shoe: '#8A6248',
      rabbit: '#FFFFFF',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#E8A48E',
      cream: '#FFFFFF',
      stone: '#C9C0B2',
      ink: '#5A4636',
      paper: '#F6EFE2',
      accent: '#D98C7A',
      detail: '#5A4636',
    }),
    tags: ['儿童', '柔和', '绘本'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '低透明度多层叠加、湿边、纸纹；避免纯黑。',
      play: '点染、吹墨、擦除、慢慢展开。',
      consistency: '中，颜色容易每页不一样。',
      risk: '中。模糊和纹理有每帧成本，建议预渲染静态层。',
    },
    overlay(ctx, P) {
      watercolorBloom(ctx, P);
    },
  },
  {
    id: 'vintage',
    name: '淡彩绘本',
    en: 'Picture Book',
    desc: '铅笔线 + 很淡的水彩，安静、有书卷气。',
    mode: 'washSoft',
    bg: 'paper',
    pal: pal({
      sky: '#EFE6D2',
      skyTop: '#F4EDDD',
      skyBottom: '#E8D9BE',
      sun: '#D9B36A',
      hillFar: '#B9C49A',
      hillNear: '#93A56E',
      ground: '#C9A87C',
      grass: '#93A56E',
      tree: '#8A9A6B',
      treeDark: '#6B7A52',
      trunk: '#A87A58',
      stump: '#A87A58',
      stumpTop: '#D8BE94',
      skin: '#F2DCC2',
      shirt: '#B07A5A',
      pants: '#6B7A8A',
      hat: '#C9A86A',
      shoe: '#6B5540',
      rabbit: '#FFFBF0',
      rabbitDark: '#C9B89A',
      rabbitInner: '#C98C7A',
      cream: '#FFFBF0',
      stone: '#B9B0A0',
      ink: '#5A4A3A',
      paper: '#EFE6D2',
      accent: '#B07A5A',
      detail: '#5A4A3A',
    }),
    tags: ['儿童', '安静', '低饱和'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '细铅笔线、低饱和淡水彩、大量留白。',
      play: '连线、涂色、轻点。',
      consistency: '中高，靠线稿统一。',
      risk: '低。颜色太淡，手机上容易发灰。',
    },
    overlay(ctx, P) {
      vintagePencil(ctx, P);
    },
  },
  {
    id: 'nianhua',
    name: '年画',
    en: 'New Year Print',
    desc: '粗黑线 + 红绿黄，喜庆、远处也认得出。',
    mode: 'nianhua',
    bg: 'paper',
    pal: pal({
      sky: '#F2E2C0',
      sun: '#D33A2C',
      hillFar: '#7FA85A',
      hillNear: '#4E8A46',
      ground: '#C9A24A',
      grass: '#4E8A46',
      tree: '#2E7D4F',
      treeDark: '#1E5E3A',
      trunk: '#7A4A2A',
      stump: '#7A4A2A',
      stumpTop: '#C9A24A',
      skin: '#F4D3B0',
      shirt: '#D33A2C',
      pants: '#2F5D8A',
      hat: '#E8B45C',
      shoe: '#2B1B12',
      rabbit: '#FFF7E8',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#D33A2C',
      cream: '#FFF7E8',
      stone: '#B9B0A0',
      ink: '#2B1B12',
      paper: '#F2E2C0',
      accent: '#D33A2C',
      gold: '#E8B45C',
      detail: '#2B1B12',
    }),
    tags: ['中国风', '喜庆', '强轮廓'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '3px 黑线、饱和平涂、装饰点线；少量金。',
      play: '贴门神、点鞭炮、拼图案。',
      consistency: '高，但容易“过年”，不适合所有成语。',
      risk: '中。红金一多就成人化，儿童向要收着用。',
    },
    overlay(ctx, P) {
      nianhuaBorder(ctx, P);
    },
  },
  {
    id: 'woodcut',
    name: '木刻版画',
    en: 'Woodcut',
    desc: '黑白刻痕 + 一个套色，力量感强。',
    mode: 'hatch',
    bg: 'paper',
    pal: pal({
      sky: '#EFE3C8',
      sun: '#B23A2A',
      hillFar: '#C9B48A',
      hillNear: '#8A6B4A',
      ground: '#C9B48A',
      grass: '#8A6B4A',
      tree: '#2B1B12',
      treeDark: '#1E130D',
      trunk: '#3A2418',
      stump: '#3A2418',
      stumpTop: '#C9B48A',
      skin: '#EFE3C8',
      shirt: '#B23A2A',
      pants: '#2B1B12',
      hat: '#3A2418',
      shoe: '#2B1B12',
      rabbit: '#FFF7E8',
      rabbitDark: '#C9B48A',
      rabbitInner: '#B23A2A',
      cream: '#FFF7E8',
      stone: '#8A6B4A',
      ink: '#2B1B12',
      paper: '#EFE3C8',
      accent: '#B23A2A',
      detail: '#2B1B12',
    }),
    tags: ['强轮廓', '版画', '低饱和'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '黑底白刻线、粗糙边缘、最多一个套色。',
      play: '拓印、刮开、拼版。',
      consistency: '高，天然一套。',
      risk: '中。黑白对儿童偏冷，需要暖纸底。',
    },
    overlay(ctx) {
      woodcutPaper(ctx);
    },
  },
  {
    id: 'cel',
    name: '赛璐璐动画',
    en: 'Cel',
    desc: '粗描边 + 硬阴影，最像一集动画片。',
    mode: 'cel',
    bg: 'gradient',
    pal: pal({
      skyTop: '#8FD3E8',
      skyBottom: '#D8F0F7',
      sun: '#F2C14E',
      hillFar: '#A8D57A',
      hillNear: '#7BBA5F',
      ground: '#8CCB6E',
      grass: '#6FAE52',
      tree: '#4FA85E',
      treeDark: '#3C7E4A',
      trunk: '#A9714B',
      stump: '#A9714B',
      stumpTop: '#D9A870',
      skin: '#F8D9B8',
      shirt: '#E85A4F',
      pants: '#3E5C9A',
      hat: '#F2C14E',
      shoe: '#4A3427',
      rabbit: '#FFF7E8',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#F2A48C',
      cream: '#FFF7E8',
      stone: '#B9B0A0',
      ink: '#2E2A33',
      paper: '#FFF7E8',
      accent: '#E85A4F',
      detail: '#2E2A33',
    }),
    tags: ['儿童', '动画感', '强轮廓'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '3px 深色描边、两块平涂（亮/暗）、速度线。',
      play: '点按、拖拽、连击、镜头推拉。',
      consistency: '高，角色容易标准化。',
      risk: '低。容易像“通用卡通”，少了中国味。',
    },
    overlay(ctx, P) {
      celSpeed(ctx, P);
    },
  },
  {
    id: 'collage',
    name: '拼贴画',
    en: 'Collage',
    desc: '色纸撕边 + 层叠阴影，手工感强。',
    mode: 'collage',
    bg: 'paper',
    pal: pal({
      sky: '#F4E9D4',
      skyTop: '#F7EEDC',
      skyBottom: '#E8D3AE',
      sun: '#E8B45C',
      hillFar: '#A8C98A',
      hillNear: '#7FB069',
      ground: '#D9B07A',
      grass: '#7FB069',
      tree: '#7FB069',
      treeDark: '#5E8E52',
      trunk: '#B5654F',
      stump: '#B5654F',
      stumpTop: '#D9A870',
      skin: '#F2C79A',
      shirt: '#B5654F',
      pants: '#5E8CA8',
      hat: '#E8C26B',
      shoe: '#6B4A36',
      rabbit: '#FFF7E8',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#D98C7A',
      cream: '#FFF7E8',
      stone: '#B9B0A0',
      ink: '#4A3A2A',
      paper: '#F4E9D4',
      accent: '#B5654F',
      detail: '#4A3A2A',
    }),
    tags: ['儿童', '手工感', '层叠'],
    meta: { cost: '中', fit: '高', motion: '中' },
    notes: {
      how: '撕纸边、纸纹、每层 2–3px 投影；颜色像手工纸。',
      play: '拼贴、撕开、贴上去、找位置。',
      consistency: '高，越不齐越像一套。',
      risk: '中。层数一多，每帧成本上升。',
    },
    overlay(ctx, P) {
      collageTape(ctx, P);
    },
  },
  {
    id: 'crayon',
    name: '蜡笔画',
    en: 'Crayon',
    desc: '蜡质笔触 + 歪线，最像小孩自己画的。',
    mode: 'crayon',
    bg: 'paper',
    pal: pal({
      sky: '#FFF7E8',
      skyTop: '#FFF7E8',
      skyBottom: '#FFE9C9',
      sun: '#F2B84B',
      hillFar: '#B9DFA0',
      hillNear: '#86CB74',
      ground: '#D9A870',
      grass: '#76C06A',
      tree: '#76C06A',
      treeDark: '#5A9E52',
      trunk: '#B5654F',
      stump: '#B5654F',
      stumpTop: '#D9A870',
      skin: '#F8C9A0',
      shirt: '#E85A4F',
      pants: '#4E7BC4',
      hat: '#F2B84B',
      shoe: '#6B4A36',
      rabbit: '#FFF7E8',
      rabbitDark: '#E8D3B8',
      rabbitInner: '#F28C7A',
      cream: '#FFF7E8',
      stone: '#B9B0A0',
      ink: '#4A3A2A',
      paper: '#FFF7E8',
      accent: '#E85A4F',
      detail: '#4A3A2A',
    }),
    tags: ['儿童', '手绘', '低精度'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '蜡笔排线、抖边、纸纹；不追求整齐。',
      play: '涂鸦、画线、擦除、盖章。',
      consistency: '高，但精度低，细节做不了。',
      risk: '低。适合 4–6 岁，但“教学感”弱。',
    },
    overlay(ctx, P) {
      crayonBorder(ctx, P);
    },
  },
  {
    id: 'lineart',
    name: '线描涂色',
    en: 'Line Art',
    desc: '只留墨线，孩子可以自己涂。',
    mode: 'lineart',
    bg: 'white',
    pal: pal({
      sky: '#FFFFFF',
      sun: '#E85A4F',
      hillFar: '#FFFFFF',
      hillNear: '#FFFFFF',
      ground: '#FFFFFF',
      grass: '#FFFFFF',
      tree: '#FFFFFF',
      treeDark: '#FFFFFF',
      trunk: '#FFFFFF',
      stump: '#FFFFFF',
      stumpTop: '#FFFFFF',
      skin: '#FFFFFF',
      shirt: '#4E7BC4',
      pants: '#4E7BC4',
      hat: '#FFFFFF',
      shoe: '#FFFFFF',
      rabbit: '#FFFFFF',
      rabbitDark: '#FFFFFF',
      rabbitInner: '#E85A4F',
      cream: '#FFFFFF',
      stone: '#FFFFFF',
      ink: '#2B2B2B',
      paper: '#FFFFFF',
      accent: '#E85A4F',
      detail: '#2B2B2B',
    }),
    tags: ['儿童', '可涂色', '低成本'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '白底、2–3px 墨线、少量排线；最多一个红点。',
      play: '涂色、连线、找隐藏形状。',
      consistency: '最高，线稿就是规范。',
      risk: '低。没有颜色，第一眼不够抓人。',
    },
    overlay() {},
  },
  {
    id: 'chalk',
    name: '粉笔画',
    en: 'Chalkboard',
    desc: '黑板 + 粉笔灰，课堂感。',
    mode: 'chalk',
    bg: 'board',
    pal: pal({
      sky: '#20362C',
      skyTop: '#20362C',
      skyBottom: '#20362C',
      sun: '#F2D06B',
      hillFar: '#7FB08A',
      hillNear: '#5E8E6E',
      ground: '#3A5A48',
      grass: '#7FB08A',
      tree: '#9FD3A0',
      treeDark: '#6FA37A',
      trunk: '#D9B27C',
      stump: '#D9B27C',
      stumpTop: '#F2D8A8',
      skin: '#F4E8D0',
      shirt: '#E8877A',
      pants: '#8FB4D9',
      hat: '#F2D06B',
      shoe: '#C9B89A',
      rabbit: '#F4F0E4',
      rabbitDark: '#C9C0B2',
      rabbitInner: '#E8877A',
      cream: '#F4F0E4',
      stone: '#9FB4A4',
      ink: '#EAF2E4',
      paper: '#20362C',
      accent: '#E8877A',
      detail: '#EAF2E4',
    }),
    tags: ['课堂', '低成本', '暗底'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '深绿板、粉笔排线、虚线边、粉尘。',
      play: '写字、擦除、画圈。',
      consistency: '高，但颜色少。',
      risk: '低。暗底在小屏上容易脏。',
    },
    overlay(ctx, P) {
      chalkBoard(ctx, P);
    },
  },
  {
    id: 'felt',
    name: '毛毡布偶',
    en: 'Felt',
    desc: '绒边 + 缝线，最柔软的一套。',
    mode: 'felt',
    bg: 'paper',
    pal: pal({
      sky: '#F7E8D8',
      skyTop: '#FBF1E4',
      skyBottom: '#F2DCC4',
      sun: '#F2C879',
      hillFar: '#C4D9B0',
      hillNear: '#A8C9A0',
      ground: '#E0BC94',
      grass: '#A8C9A0',
      tree: '#A8C9A0',
      treeDark: '#8FB48A',
      trunk: '#C99A78',
      stump: '#C99A78',
      stumpTop: '#E8C9A0',
      skin: '#F4D3B0',
      shirt: '#D98C7A',
      pants: '#8FB4C9',
      hat: '#F2C879',
      shoe: '#A87A58',
      rabbit: '#FFF7E8',
      rabbitDark: '#E0D2BE',
      rabbitInner: '#F2A48C',
      cream: '#FFF7E8',
      stone: '#C9C0B2',
      ink: '#6B5A4A',
      paper: '#F7E8D8',
      accent: '#E8A48E',
      detail: '#6B5A4A',
    }),
    tags: ['儿童', '柔软', '手工感'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '绒边、虚线缝线、柔和阴影、纽扣眼。',
      play: '抱、拖、贴、拉拉链。',
      consistency: '高，角色像一套玩偶。',
      risk: '中。绒毛边每帧画会贵，建议预渲染。',
    },
    overlay(ctx, P) {
      feltButtons(ctx, P);
    },
  },
  {
    id: 'riso',
    name: '丝网印刷',
    en: 'Riso',
    desc: '两三个专色 + 网点 + 套印错位。',
    mode: 'riso',
    bg: 'paper',
    pal: pal({
      sky: '#F4EDE0',
      skyTop: '#F7F2E8',
      skyBottom: '#E8DCC8',
      sun: '#F26B4E',
      hillFar: '#7FB8AE',
      hillNear: '#3E8E8A',
      ground: '#E8C36A',
      grass: '#3E8E8A',
      tree: '#2F6F6B',
      treeDark: '#245854',
      trunk: '#8A5A3C',
      stump: '#8A5A3C',
      stumpTop: '#E8C36A',
      skin: '#F2C79A',
      shirt: '#F26B4E',
      pants: '#2F4A6B',
      hat: '#E8C36A',
      shoe: '#2F2A24',
      rabbit: '#F4EDE0',
      rabbitDark: '#C9B89A',
      rabbitInner: '#F26B4E',
      cream: '#F4EDE0',
      stone: '#C9C0B2',
      ink: '#1F2A44',
      paper: '#F4EDE0',
      accent: '#3E8E8A',
      detail: '#1F2A44',
    }),
    tags: ['印刷', '限定色', '现代'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '2–3 个专色、半调网点、轻微错位、纸纹。',
      play: '盖章、拼色、翻页。',
      consistency: '很高，限定色板就是规范。',
      risk: '中。网点在手机上可能摩尔纹。',
    },
    overlay(ctx, P) {
      risoMarks(ctx, P);
    },
  },
  {
    id: 'marker',
    name: '马克笔涂鸦',
    en: 'Marker',
    desc: '白纸 + 粗黑线 + 荧光色，像一本手账。',
    mode: 'marker',
    bg: 'white',
    pal: pal({
      sky: '#FFFFFF',
      sun: '#F2B84B',
      hillFar: '#9FD3A0',
      hillNear: '#6FC06A',
      ground: '#E8C9A0',
      grass: '#6FC06A',
      tree: '#6FC06A',
      treeDark: '#4E9E52',
      trunk: '#B5654F',
      stump: '#B5654F',
      stumpTop: '#E8B45C',
      skin: '#F8C9A0',
      shirt: '#E85A8A',
      pants: '#4E7BC4',
      hat: '#F2B84B',
      shoe: '#2B2B2B',
      rabbit: '#FFFFFF',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#F28C9A',
      cream: '#FFFFFF',
      stone: '#B9B0A0',
      ink: '#2B2B2B',
      paper: '#FFFFFF',
      accent: '#E85A8A',
      detail: '#2B2B2B',
    }),
    tags: ['儿童', '手账', '高饱和'],
    meta: { cost: '低', fit: '高', motion: '高' },
    notes: {
      how: '3–4px 黑线、马克笔平涂、少量高光。',
      play: '画、贴、圈、连线。',
      consistency: '高，像一本手账。',
      risk: '低。荧光色要限量，否则刺眼。',
    },
    overlay(ctx, P) {
      markerDoodles(ctx, P);
    },
  },
  {
    id: 'ink',
    name: '水墨写意',
    en: 'Ink Wash',
    desc: '墨色浓淡 + 留白，气质最好、也最难统一。',
    mode: 'ink',
    bg: 'paper',
    pal: pal({
      sky: '#F3EBDD',
      sun: '#8A8074',
      hillFar: '#B8B0A2',
      hillNear: '#8E8678',
      ground: '#BDB3A3',
      grass: '#8E8678',
      tree: '#4A453D',
      treeDark: '#6B655B',
      trunk: '#3A352E',
      stump: '#3A352E',
      stumpTop: '#C9C0B2',
      skin: '#F3EBDD',
      shirt: '#6B655B',
      pants: '#4A453D',
      hat: '#8E8678',
      shoe: '#2A2622',
      rabbit: '#FFFDF8',
      rabbitDark: '#B8B0A2',
      rabbitInner: '#B3352B',
      cream: '#FFFDF8',
      stone: '#8E8678',
      ink: '#2A2622',
      paper: '#F3EBDD',
      accent: '#B3352B',
      detail: '#2A2622',
    }),
    tags: ['中国风', '留白', '高难度'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '墨分五色、湿边、飞白、朱砂印章。',
      play: '点墨、吹墨、拖笔、晕开。',
      consistency: '中，最考验笔法统一。',
      risk: '高。画不好就像“脏”，且难标准化。',
    },
    overlay(ctx, P) {
      inkSplatter(ctx, P);
    },
  },
  {
    id: 'batik',
    name: '蜡染',
    en: 'Batik',
    desc: '靛蓝 + 冰裂纹，民族风最强。',
    mode: 'batik',
    bg: 'indigo',
    pal: pal({
      sky: '#16294D',
      sun: '#D9C48A',
      hillFar: '#2E4A7A',
      hillNear: '#3E5E8E',
      ground: '#1B3157',
      grass: '#3E5E8E',
      tree: '#0E1E3A',
      treeDark: '#0A1730',
      trunk: '#0E1E3A',
      stump: '#0E1E3A',
      stumpTop: '#3E5E8E',
      skin: '#E8E1CF',
      shirt: '#C9A24A',
      pants: '#0E1E3A',
      hat: '#C9A24A',
      shoe: '#0A1730',
      rabbit: '#E8E1CF',
      rabbitDark: '#8FA0B8',
      rabbitInner: '#C9A24A',
      cream: '#E8E1CF',
      stone: '#3E5E8E',
      ink: '#0A1730',
      paper: '#E8E1CF',
      accent: '#C9A24A',
      detail: '#E8E1CF',
    }),
    tags: ['中国风', '民族', '蓝白'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '靛蓝底、米白线、随机冰裂纹。',
      play: '折、染、刮蜡、找裂纹。',
      consistency: '高，但只适合夜/水/布相关成语。',
      risk: '中。蓝色系限制大。',
    },
    overlay(ctx, P) {
      batikBorder(ctx, P);
    },
  },
  {
    id: 'bauhaus',
    name: '极简几何',
    en: 'Geometric',
    desc: '三原色 + 基本形，现代、干净。',
    mode: 'bauhaus',
    bg: 'white',
    pal: pal({
      sky: '#F2E9D8',
      sun: '#E8B23A',
      hillFar: '#3E6FA8',
      hillNear: '#D9533F',
      ground: '#E8DCC4',
      grass: '#2E7D5A',
      tree: '#2E7D5A',
      treeDark: '#3E6FA8',
      trunk: '#2B2B2B',
      stump: '#2B2B2B',
      stumpTop: '#E8B23A',
      skin: '#F2C79A',
      shirt: '#3E6FA8',
      pants: '#2B2B2B',
      hat: '#E8B23A',
      shoe: '#2B2B2B',
      rabbit: '#FFFFFF',
      rabbitDark: '#2B2B2B',
      rabbitInner: '#D9533F',
      cream: '#FFFFFF',
      stone: '#2B2B2B',
      ink: '#1E1E1E',
      paper: '#F2E9D8',
      accent: '#D9533F',
      detail: '#1E1E1E',
    }),
    tags: ['现代', '几何', '低成本'],
    meta: { cost: '低', fit: '中', motion: '高' },
    notes: {
      how: '圆/方/三角、红黄蓝黑、无描边。',
      play: '拼形、旋转、配对。',
      consistency: '最高，规则最少。',
      risk: '中。中国味最弱，像设计海报。',
    },
    overlay(ctx, P) {
      bauhausFrame(ctx, P);
    },
  },
  {
    id: 'pixel',
    name: '像素画',
    en: 'Pixel',
    desc: '8-bit 像素，复古但孩子也认。',
    custom: 'pixel',
    bg: 'white',
    pal: pal({}),
    tags: ['复古', '网格', '游戏感'],
    meta: { cost: '中', fit: '中', motion: '高' },
    notes: {
      how: '115×90 低分辨率、4 倍放大、限制 8 色。',
      play: '像素拼图、方向键、走路。',
      consistency: '高，网格就是规范。',
      risk: '中。和“绘本”气质冲突，字要另画。',
    },
  },
  {
    id: 'neon',
    name: '霓虹夜光',
    en: 'Neon',
    desc: '深底 + 发光线条，夜里好看。',
    mode: 'neon',
    bg: 'night',
    pal: pal({
      sky: '#081326',
      skyTop: '#081326',
      skyBottom: '#0E2038',
      sun: '#FFD166',
      hillFar: '#123A4A',
      hillNear: '#1B6B6B',
      ground: '#0A1E2E',
      grass: '#1B6B6B',
      tree: '#37F0C2',
      treeDark: '#1B8A7A',
      trunk: '#37F0C2',
      stump: '#37F0C2',
      stumpTop: '#FFD166',
      skin: '#FFE3B8',
      shirt: '#FF5C8A',
      pants: '#5CC8FF',
      hat: '#FFD166',
      shoe: '#5CC8FF',
      rabbit: '#F4F0FF',
      rabbitDark: '#8FA0B8',
      rabbitInner: '#FF5C8A',
      cream: '#F4F0FF',
      stone: '#1B6B6B',
      ink: '#EAF6FF',
      paper: '#081326',
      accent: '#FF5C8A',
      detail: '#EAFFFF',
    }),
    tags: ['夜', '发光', '高对比'],
    meta: { cost: '中', fit: '中', motion: '中' },
    notes: {
      how: '深蓝底、发光描边、网格、星点。',
      play: '点亮、连线、追光。',
      consistency: '高，但只适合夜戏。',
      risk: '中。太“电子”，不温馨；发光有性能成本。',
    },
    overlay(ctx, P) {
      neonGrid(ctx, P);
    },
  },
  {
    id: 'sand',
    name: '沙画',
    en: 'Sand',
    desc: '灯箱 + 沙粒剪影，安静、适合夜戏。',
    mode: 'sand',
    bg: 'glow',
    pal: pal({
      sky: '#E8B86A',
      skyTop: '#FFF3CC',
      skyBottom: '#D99A4E',
      sun: '#FFE3A8',
      hillFar: '#A8703E',
      hillNear: '#7A4A28',
      ground: '#5E351C',
      grass: '#7A4A28',
      tree: '#2E1D12',
      treeDark: '#3A2418',
      trunk: '#3A2418',
      stump: '#3A2418',
      stumpTop: '#A8703E',
      skin: '#D9A870',
      shirt: '#8A4A2A',
      pants: '#3A2418',
      hat: '#A8703E',
      shoe: '#2E1D12',
      rabbit: '#C98A4A',
      rabbitDark: '#8A5A32',
      rabbitInner: '#5E351C',
      cream: '#E8C89A',
      stone: '#3A2418',
      ink: '#2E1D12',
      paper: '#E8B86A',
      accent: '#8A4A2A',
      detail: '#2E1D12',
    }),
    tags: ['夜', '安静', '高成本'],
    meta: { cost: '高', fit: '低', motion: '低' },
    notes: {
      how: '暖光灯箱、深沙剪影、颗粒、擦痕。',
      play: '撒沙、擦除、抹开。',
      consistency: '中，颗粒随机，难完全一致。',
      risk: '高。每帧颗粒成本高，且偏成人。',
    },
    overlay(ctx) {
      sandOverlay(ctx);
    },
  },
  {
    id: 'cyanotype',
    name: '蓝晒',
    en: 'Cyanotype',
    desc: '普鲁士蓝 + 白色负形，清冷。',
    mode: 'cyanotype',
    bg: 'blue',
    pal: pal({
      sky: '#0F3355',
      sun: '#DCEBF5',
      hillFar: '#2E5F86',
      hillNear: '#3E7AA0',
      ground: '#1B4A70',
      grass: '#3E7AA0',
      tree: '#DCEBF5',
      treeDark: '#9FC4DA',
      trunk: '#EAF6FF',
      stump: '#EAF6FF',
      stumpTop: '#DCEBF5',
      skin: '#EAF6FF',
      shirt: '#DCEBF5',
      pants: '#9FC4DA',
      hat: '#EAF6FF',
      shoe: '#9FC4DA',
      rabbit: '#EAF6FF',
      rabbitDark: '#9FC4DA',
      rabbitInner: '#DCEBF5',
      cream: '#EAF6FF',
      stone: '#2E5F86',
      ink: '#EAF6FF',
      paper: '#0F3355',
      accent: '#DCEBF5',
      detail: '#EAF6FF',
    }),
    tags: ['冷色', '单色', '高成本'],
    meta: { cost: '中', fit: '低', motion: '中' },
    notes: {
      how: '深蓝底、浅色负形、刷边、颗粒。',
      play: '曝光、冲洗、贴叶子。',
      consistency: '高，但颜色单一。',
      risk: '中。冷色不适合所有成语。',
    },
    overlay(ctx) {
      cyanotypeOverlay(ctx);
    },
  },
  {
    id: 'dots',
    name: '点彩派',
    en: 'Pointillism',
    desc: '纯色点堆出来，远看才成像。',
    mode: 'dots',
    bg: 'paper',
    pal: pal({
      sky: '#EAF0E4',
      sun: '#F2B84B',
      hillFar: '#B9D3A0',
      hillNear: '#7FA36B',
      ground: '#D9B07A',
      grass: '#7FA36B',
      tree: '#4E7A4A',
      treeDark: '#3E6B47',
      trunk: '#A9714B',
      stump: '#A9714B',
      stumpTop: '#D9B07A',
      skin: '#F2C79A',
      shirt: '#D9533F',
      pants: '#4E6FA8',
      hat: '#F2C14E',
      shoe: '#5A4636',
      rabbit: '#FFF7E8',
      rabbitDark: '#D9CBB6',
      rabbitInner: '#F2A48C',
      cream: '#FFF7E8',
      stone: '#B9B0A0',
      ink: '#3A352E',
      paper: '#EAF0E4',
      accent: '#D9533F',
      detail: '#3A352E',
    }),
    tags: ['高成本', '印象派', '小屏易糊'],
    meta: { cost: '高', fit: '低', motion: '低' },
    notes: {
      how: '5px 点阵、相邻色、无平涂。',
      play: '点、连、放大看。',
      consistency: '高，但小屏会糊。',
      risk: '高。点数多、性能差，手机上难读。',
    },
  },
  {
    id: 'deco',
    name: '装饰艺术',
    en: 'Art Deco',
    desc: '金线 + 深绿 + 放射纹，精致但偏成人。',
    mode: 'deco',
    bg: 'green',
    pal: pal({
      sky: '#0C2A24',
      sun: '#D9B25C',
      hillFar: '#123A32',
      hillNear: '#1B4A3E',
      ground: '#0C2A24',
      grass: '#1B4A3E',
      tree: '#1B4A3E',
      treeDark: '#123A32',
      trunk: '#D9B25C',
      stump: '#D9B25C',
      stumpTop: '#E8DCC0',
      skin: '#E8DCC0',
      shirt: '#D9B25C',
      pants: '#0A1F1A',
      hat: '#D9B25C',
      shoe: '#0A1F1A',
      rabbit: '#E8DCC0',
      rabbitDark: '#9FA88A',
      rabbitInner: '#D9B25C',
      cream: '#E8DCC0',
      stone: '#1B4A3E',
      ink: '#0A1F1A',
      paper: '#E8DCC0',
      accent: '#D9B25C',
      gold: '#D9B25C',
      detail: '#E8DCC0',
    }),
    tags: ['装饰', '金线', '偏成人'],
    meta: { cost: '中', fit: '低', motion: '中' },
    notes: {
      how: '金线、深绿/黑、对称边框、放射太阳。',
      play: '开合、点亮、对称拼图。',
      consistency: '高，但偏成人。',
      risk: '中。装饰一多就抢戏。',
    },
    overlay(ctx, P) {
      decoOverlay(ctx, P);
    },
  },
  {
    id: 'mural',
    name: '敦煌壁画',
    en: 'Mural',
    desc: '土色 + 裂纹 + 褪色边，历史感强。',
    mode: 'mural',
    bg: 'plaster',
    pal: pal({
      sky: '#D8C3A0',
      sun: '#C44536',
      hillFar: '#8A9A6B',
      hillNear: '#6B7A52',
      ground: '#B98A5A',
      grass: '#6B7A52',
      tree: '#5E6E48',
      treeDark: '#4A5A3A',
      trunk: '#8A5A3C',
      stump: '#8A5A3C',
      stumpTop: '#C9A173',
      skin: '#E8CDB0',
      shirt: '#A84A32',
      pants: '#3E5C7A',
      hat: '#C9A24A',
      shoe: '#5A3A28',
      rabbit: '#E8DCC0',
      rabbitDark: '#B9A88A',
      rabbitInner: '#A84A32',
      cream: '#E8DCC0',
      stone: '#9A8A6B',
      ink: '#5A3A28',
      paper: '#D8C3A0',
      accent: '#A84A32',
      gold: '#C9A24A',
      detail: '#5A3A28',
    }),
    tags: ['中国风', '做旧', '高成本'],
    meta: { cost: '高', fit: '低', motion: '低' },
    notes: {
      how: '土红/石绿/赭石、剥落边、裂纹、金点。',
      play: '拼壁画、擦灰、找残缺。',
      consistency: '高，但每个场景都要“做旧”。',
      risk: '高。做旧成本高，儿童向容易显得旧。',
    },
    overlay(ctx, P) {
      muralOverlay(ctx, P);
    },
  },
];

// 画风包拿到的全部工具。packs/ 里的文件不 import 主文件，避免循环依赖。
const KIT = {
  W,
  H,
  TAU,
  G,
  PTH,
  TUFTS,
  STONE_A,
  STONE_B,
  BASE,
  pal,
  MODES,
  OVERLAYS,
  CUSTOMS,
  paintShape,
  drawScene,
  drawDetails,
  drawBackground,
  drawPixel,
  blockCircle,
  alpha,
  shade,
  mix,
  rgb,
  rr,
  fillPath,
  strokePath,
  clipDraw,
  dot,
  line,
  paperGrain,
  grainDots,
  vignette,
  stars,
  rand: () => rnd(),
};

const extraStyles = [];
const seenIds = new Set(BASE_STYLES.map((s) => s.id));
for (const register of (window.__chengyuPacks || [])) {
  try {
    const pack = register(KIT) || {};
    Object.assign(MODES, pack.modes || {});
    Object.assign(OVERLAYS, pack.overlays || {});
    Object.assign(CUSTOMS, pack.customs || {});
    if (Array.isArray(pack.styles)) {
      for (const style of pack.styles) {
        if (!style || !style.id) {
          console.warn('[画风包] 跳过缺少 id 的条目', register.name);
          continue;
        }
        if (seenIds.has(style.id)) {
          console.warn('[画风包] 重复 id，已跳过', style.id);
          continue;
        }
        seenIds.add(style.id);
        extraStyles.push(style);
      }
    }
  } catch (err) {
    console.error('[画风包] 加载失败', register.name, err);
  }
}

const STYLES = [...BASE_STYLES, ...extraStyles];
for (const style of STYLES) {
  if (style.mode && !MODES[style.mode]) console.warn('[画风] 缺少 mode', style.id, style.mode);
  if (style.custom && style.custom !== 'pixel' && !CUSTOMS[style.custom]) {
    console.warn('[画风] 缺少 custom', style.id, style.custom);
  }
  if (typeof style.overlay === 'string' && !OVERLAYS[style.overlay]) {
    console.warn('[画风] 缺少 overlay', style.id, style.overlay);
  }
  if (typeof style.pre === 'string' && !OVERLAYS[style.pre]) {
    console.warn('[画风] 缺少 pre', style.id, style.pre);
  }
}

// 验收用：页面加载后可以直接在控制台检查重复 id、缺失 mode/overlay。
globalThis.__styleGallery = { STYLES, BASE_STYLES, MODES, OVERLAYS, CUSTOMS, KIT };

function runHook(hook, ctx, P, style) {
  if (!hook) return;
  if (typeof hook === 'function') return hook(ctx, P, style, KIT);
  const fn = OVERLAYS[hook];
  if (fn) return fn(ctx, P, style, KIT);
}

// ---------------- 单张画布 ----------------

function drawStyle(ctx, style) {
  rnd = mulberry32(seedFor(style.id));
  const P = style.pal;

  if (style.custom) {
    if (style.custom === 'pixel') {
      drawPixel(ctx);
      return;
    }
    const fn = CUSTOMS[style.custom];
    if (fn) {
      fn(ctx, style, P, KIT);
      return;
    }
  }

  drawBackground(ctx, style, P);
  runHook(style.pre, ctx, P, style);
  drawScene(ctx, style, P);
  runHook(style.overlay, ctx, P, style);
}

// 把 460×360 的守株待兔场景铺满任意画布区域（cover 裁切，不拉伸角色）。
function renderStyle(ctx, style, x = 0, y = 0, w = W, h = H) {
  if (!style) return;
  const P = style.pal || {};
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = P.paper || P.sky || '#000000';
  ctx.fillRect(x, y, w, h);
  const s = Math.max(w / W, h / H);
  const dx = x + (w - W * s) / 2;
  const dy = y + (h - H * s) / 2;
  ctx.translate(dx, dy);
  ctx.scale(s, s);
  drawStyle(ctx, style);
  ctx.restore();
}

globalThis.ChengyuGallery = { W, H, STYLES, drawStyle, renderStyle };

})();
