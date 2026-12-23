// 画风包参考：这个文件不参与渲染，只给 packs/ 里的新画风照抄结构。
// 每个包把 register(kit) 推进 window.__chengyuPacks，返回 { modes, overlays, customs, styles }。
// 不要 import gallery.js；所有工具都从 kit 拿，避免循环依赖。
//
// kit 里有：
//   W=460, H=360, TAU, G, PTH, TUFTS, STONE_A, STONE_B
//   BASE, pal, MODES, OVERLAYS, CUSTOMS
//   alpha, shade, mix, rgb, rr
//   fillPath, strokePath, clipDraw, dot, line
//   paperGrain, grainDots, vignette, stars
//   paintShape, drawScene, drawDetails, drawBackground, drawPixel, blockCircle
//   rand()  —— 每张画布按 style.id 重新播种；必须用它，别用 Math.random()

(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  const { alpha, shade, fillPath, strokePath, clipDraw, paperGrain, pal, rand } = kit;

  const modes = {
    // mode 签名固定： (ctx, pathFn, color, palette)
    exampleMode(c, fn, color, P) {
      fillPath(c, fn, color, 0.92);
      strokePath(c, fn, shade(color, 0.55), 2.4, 0.9);
      clipDraw(c, fn, () => {
        c.globalAlpha = 0.16;
        c.strokeStyle = alpha('#FFFFFF', 0.6);
        for (let i = 0; i < 12; i++) {
          const x = rand() * kit.W;
          const y = rand() * kit.H;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 6 + rand() * 12, y + (rand() - 0.5) * 6);
          c.stroke();
        }
      });
    },
  };

  const overlays = {
    // overlay 签名： (ctx, palette, style, kit) —— 后两个参数可以不用
    exampleOverlay(c, P) {
      paperGrain(c, P.ink, 0.05);
    },
  };

  const styles = [
    {
      id: 'example',
      name: '示例',
      en: 'Example',
      desc: '只用来示范包结构，不参与渲染。',
      mode: 'exampleMode',
      bg: 'paper',
      pal: pal({
        sky: '#F6EFE2',
        ground: '#D9B487',
        shirt: '#C96A56',
      }),
      tags: ['示例'],
      meta: { cost: '低', fit: '中', motion: '高' },
      notes: {
        how: '一句画法。',
        play: '适合什么玩法。',
        consistency: '换成语时怎么复用。',
        risk: '最大的风险。',
      },
      overlay: 'exampleOverlay',
    },
  ];

  return { modes, overlays, styles };
});
