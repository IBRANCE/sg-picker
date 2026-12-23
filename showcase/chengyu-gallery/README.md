# 成语小游戏 · 画风引擎

46 种 2D 画风，画同一个「守株待兔」场景。它们已经合并进 `showcase/style.html` 的「画风」页，作为其中一个小类「成语画风」展示，不再单独成页。

- 全部是 Canvas 2D 实时绘制：没有图片、没有 3D、没有外部字体。
- 每张卡标注成本、与现有 Canvas 管线的契合度、动效友好度和风险。
- 点开看大图，以及「画法要点 / 适合玩法 / 系列一致性 / 风险」。
- 星标候选择复用主选型页的短名单。

## 运行

不需要构建，在 `resources/showcase` 下启动任意静态服务器即可：

```bash
python3 -m http.server 8125
# http://localhost:8125/
```

## 结构

```text
gallery.js              引擎：场景几何、画法模式、纹理、drawStyle / renderStyle
packs/
  _example.js           画风包接口参考（不参与渲染）
  chinese-folk.js       青花瓷、画像石拓片、漆画、唐卡、农民画
  western-illustration.js  钢笔淡彩、彩色铅笔、油画棒、炭笔素描、复古海报
  comic-digital.js      美式漫画、日式黑白漫画、故障艺术、蓝图、蒸汽波
  material-children.js  十字绣、彩色玻璃、橡皮章、指印画、水粉画
../js/chengyu-styles.js 把 46 种画风映射进主选型页的「画风」家族
LICENSE                 MIT
```

`style.html` 按「packs → gallery.js → chengyu-styles.js → site.js」的顺序加载这些脚本。

## 加一种画风

只改 `packs/` 里的一个包，不动 `gallery.js`。每个包通过 `window.__chengyuPacks` 注册：

```js
(window.__chengyuPacks = window.__chengyuPacks || []).push(function register(kit) {
  return { modes, overlays, customs, styles };
});
```

- `styles`：画风对象，字段见 `packs/_example.js`。
- `modes`：`(ctx, pathFn, color, palette)`，只负责填充/描边/纹理。
- `overlays`：`(ctx, palette, style, kit)`，画完后叠纹理、边框、标注。
- `customs`：`(ctx, style, palette, kit)`，整场景自己画。
- 所有随机用 `kit.rand()`，每张画布会按 `style.id` 重新播种。
- 只用 Canvas 2D；禁止图片、外部字体、DOM、3D。
- 新画风必须在 360px 宽还能读出树、农夫、树桩、兔子；农夫衣服/头部、兔子与地面要有对比。
- `meta.cost/fit/motion` 取 `低/中/高`；`notes` 四段用中文。

加载器会跳过重复 id、捕获单个包的错误，并在控制台提示缺失的 mode/overlay/custom。

## 校验

```bash
for f in gallery.js packs/*.js ../js/chengyu-styles.js; do node --check "$f" || exit 1; done
```

页面加载后可以在控制台看 `window.ChengyuGallery` 检查注册结果。

## 来源与许可

从 `chengyu-cabin` 拆出的视觉选型项目，现位于 `resources/showcase/chengyu-gallery/`，由主选型页「画风」模块的「成语画风」小类展示。代码、画法：[MIT](LICENSE)；成语本身属于公有领域。
