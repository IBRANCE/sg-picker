# SG Picker · 游戏选型陈列窗

一个零依赖、可直接打开的多页游戏选型站：每个板块一个独立页面，把画风、玩法、美术设计、音乐和素材站摊开，方便做小游戏前快速对比、收藏和导出短名单。

线上地址：https://ibrance.github.io/sg-picker/

## 内容

- **[画风](showcase/style.html) 116**：70 张主场景（月亮 / 山 / 树 / 猫）画法，加 46 张成语画风（守株待兔），全部用 Canvas 2D 现场绘制。
- **[玩法](showcase/play.html) 60**：8 个可直接在卡片里操作的竖屏机制原型，其余是带核心循环、参考作品与 Feed 建议的机制拆解。
- **[美术设计](showcase/design.html)**：游戏美术、插画、平面 / 品牌、UI、3D / 影视、摄影色彩、中文设计、个人作品集与奖项作品站。
- **[音乐](showcase/music.html)**：完整曲库 / BGM、游戏配乐 / OST、音效、8-bit、日系免费配乐、制作工具、付费订阅与中文站。
- **[素材站](showcase/res2d.html)**：拆成 2D / 视觉、3D / 材质、工具 / 引擎、市场 / 发行；拆不开的综合中文站放在「资源站」。
- **[Flash 游戏](showcase/flash.html) 24**：老 Flash 游戏复刻资料：Flashpoint / Internet Archive / FlashArch 等可玩归档，Ruffle / Lightspark / swf2js 等模拟器，FFDec / SWFTools / swfmill 反编译提取，GitHub 源码案例，OpenFL / HaxeFlixel 重写框架，以及 SWF 规范与 AS3 文档。
- **[Steam 数据站](showcase/steamdata.html)**：只做外链跳转、不做二次分析：SteamDB、SteamSpy、Steam Charts、Steam 250、Video Game Insights、Gamalytic、Games-Stats、Steam Revenue Calculator、SteamPeek、SteamGridDB，按追踪 / 在线 / 销量估算 / 榜单 / 计算器 / 相似推荐 / 封面素材细分。

页面所有画面和音频都由浏览器现场生成，没有图片、音频文件或第三方前端库；外部站点只做外链索引，点击新标签打开。

## 本地预览

```bash
cd showcase
python3 -m http.server 8791
# 打开 http://127.0.0.1:8791/
```

也可以直接用浏览器打开 `showcase/index.html`。

## 目录

```text
.
├── .github/workflows/pages.yml   # 推送到 main 自动部署 GitHub Pages
├── showcase/
│   ├── index.html                # 总览：板块入口、计数与随机抽一组
│   ├── style.html                # 01 画风
│   ├── play.html                 # 02 玩法
│   ├── design.html               # 03 美术设计
│   ├── music.html                # 04 音乐
│   ├── res2d.html                # 05 2D / 视觉
│   ├── res3d.html                # 06 3D / 材质
│   ├── restool.html              # 07 工具 / 引擎
│   ├── resmarket.html            # 08 市场 / 发行
│   ├── res.html                  # 09 资源站
│   ├── flash.html                # 10 Flash 游戏
│   ├── steamdata.html            # 11 Steam 数据站
│   ├── how.html                  # 12 怎么读
│   ├── style.css                 # 组件样式
│   ├── site.css                  # 站点壳：导航、页头、分页、总览
│   ├── js/site.js                # 页面壳、卡片、筛选、详情、短名单
│   ├── js/                       # 各板块数据脚本
│   └── chengyu-gallery/          # 成语画风数据包
├── LICENSE                       # MIT
└── README.md
```

## 自动部署

`.github/workflows/pages.yml` 在 `main` 分支每次 push 以及手动触发时运行：

1. 用 `node --check` 检查 `showcase/js/*.js` 语法；
2. 上传 `showcase/` 作为 Pages 产物；
3. 部署到 GitHub Pages。

站点地址：https://ibrance.github.io/sg-picker/

## 说明

- 图库中的画风、玩法原型均为本项目代码现场生成；成语画风子目录见 `showcase/chengyu-gallery/LICENSE`。
- 「美术设计」「音乐」「素材站」「Flash 游戏」中的第三方站点仅为目录索引；作品、素材与授权归各站点和原作者所有，商用前请以目标站点许可为准。Flash 页不托管、不镜像 SWF，反编译与旧源码归档仅作学习与数字保存参考。
- 本项目代码采用 MIT License，详见 [LICENSE](LICENSE)。
