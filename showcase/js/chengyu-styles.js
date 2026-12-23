/* 把成语画风的 46 种绘法接入主选型页的「画风」模块，作为其中的一个家族。 */
(function () {
  const SG = window.SG;
  const Gallery = window.ChengyuGallery;
  if (!SG || !Gallery) return;

  const FAMILY = 'chengyu';
  SG.styleFamilies.push({
    id: FAMILY,
    name: '成语画风',
    accent: '#e0a35c',
    note: '守株待兔场景的 46 种 2D 画法，跟主陈列的月亮山树猫场景分开对照。'
  });

  const paletteOf = (pal) => {
    const out = [];
    for (const value of Object.values(pal || {})) {
      if (typeof value === 'string' && value.startsWith('#') && !out.includes(value)) out.push(value);
      if (out.length >= 6) break;
    }
    return out;
  };

  for (const style of Gallery.STYLES) {
    const meta = style.meta || {};
    SG.styles.push({
      id: 'cy-' + style.id,
      cyId: style.id,
      name: style.name,
      en: style.en,
      blurb: style.desc,
      family: FAMILY,
      tags: [
        ...(style.tags || []),
        `成本${meta.cost || '中'}`,
        `契合${meta.fit || '中'}`,
        `动效${meta.motion || '中'}`
      ],
      palette: paletteOf(style.pal),
      cy: {
        desc: style.desc,
        how: style.notes.how,
        play: style.notes.play,
        consistency: style.notes.consistency,
        risk: style.notes.risk,
        meta
      },
      poster(ctx, W, H) {
        Gallery.renderStyle(ctx, style, 0, 0, W, H);
      }
    });
  }
})();
