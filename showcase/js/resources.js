/* Third-party resource directory. Links open in a new tab; nothing is proxied or mirrored. */
(function () {
  const SG = window.SG;

  SG.resourceFamilies = [
    {
      id: '2d', name: '2D / 图形', accent: '#6fd3ff', note: '素材包、像素、角色场景、调色板',
      subs: [
        { id: 'pack', name: '综合素材包' },
        { id: 'kit', name: '成套 / 瓦片' },
        { id: 'char', name: '角色 / 场景' },
        { id: 'pixel', name: '像素 / 参考' },
        { id: 'palette', name: '调色板' }
      ]
    },
    {
      id: '3d', name: '3D / 模型', accent: '#b79bff', note: '模型、绑定、动作',
      subs: [
        { id: 'model', name: '模型' },
        { id: 'rig', name: '绑定 / 动作' }
      ]
    },
    {
      id: 'tex', name: '纹理 / 材质', accent: '#c9a24a', note: 'PBR 材质、HDRI、无缝贴图',
      subs: [
        { id: 'pbr', name: 'PBR 材质' },
        { id: 'hdri', name: 'HDRI / 环境' }
      ]
    },
    {
      id: 'font', name: '字体', accent: '#ff8fb1', note: '开源字库、展示字、中文字体',
      subs: [
        { id: 'open', name: '开源字库' },
        { id: 'display', name: '展示 / 标题' },
        { id: 'cn', name: '中文字体' }
      ]
    },
    {
      id: 'ui', name: '图标 / UI', accent: '#9fb6ff', note: '图标集、矢量素材',
      subs: [
        { id: 'icon', name: '图标' },
        { id: 'vector', name: '矢量素材' }
      ]
    },
    {
      id: 'tool', name: '工具 / 引擎', accent: '#ffb86b', note: '引擎、Web 3D、建模、像素工具',
      subs: [
        { id: 'engine', name: '引擎' },
        { id: 'web3d', name: 'Web 3D' },
        { id: '3d', name: '3D 建模' },
        { id: 'pixel', name: '像素编辑器' }
      ]
    },
    {
      id: 'market', name: '商店 / 市场', accent: '#f6c86a', note: '综合、引擎、3D、Blender 与独立游戏',
      subs: [
        { id: 'general', name: '综合市场' },
        { id: 'engine', name: '引擎商店' },
        { id: 'model', name: '3D 市场' },
        { id: 'blender', name: 'Blender 市场' },
        { id: 'indie', name: '独立游戏' }
      ]
    },
    {
      id: 'steam', name: 'Steam 数据', accent: '#6fd3ff', note: '销量 / 在线 / 价格史 / 榜单 / 相似推荐',
      subs: [
        { id: 'tracker', name: '数据库 / 追踪' },
        { id: 'live', name: '在线人数' },
        { id: 'estimate', name: '销量 / 收入估算' },
        { id: 'rank', name: '榜单' },
        { id: 'market', name: '市场报告' },
        { id: 'calc', name: '计算器' },
        { id: 'discover', name: '相似推荐' },
        { id: 'art', name: '封面素材' }
      ]
    },
    {
      id: 'inspo', name: '独立 / 发行', accent: '#ff7a59', note: '独立游戏库、H5 发行',
      subs: [
        { id: 'indie', name: '独立游戏库' },
        { id: 'h5', name: 'H5 发行' }
      ]
    },
    {
      id: 'cn', name: '中文站', accent: '#ff4fa3', note: '媒体、视频、约稿、综合素材',
      subs: [
        { id: 'media', name: '媒体 / 社区' },
        { id: 'video', name: '视频' },
        { id: 'commission', name: '约稿' },
        { id: 'assets', name: '综合素材' }
      ]
    },
    {
      id: 'flash', name: 'Flash 游戏', accent: '#ff5a4f', note: '归档可玩、模拟运行、反编译提取、源码案例与 H5 重写',
      subs: [
        { id: 'play', name: '可玩 / 归档' },
        { id: 'runtime', name: '运行 / 模拟器' },
        { id: 'decompile', name: '反编译 / 提取' },
        { id: 'source', name: '源码 / 案例' },
        { id: 'rewrite', name: '重写 / 引擎' },
        { id: 'ref', name: '文档 / 资料' }
      ]
    }
  ];

  const R = (name, url, category, sub, blurb, pricing, lang, tags, note) =>
    ({ name, url, category, family: category, sub, blurb, pricing, lang, tags, note });

  SG.resources = [
    /* ---------------- Steam analytics ---------------- */
    R('SteamDB', 'https://steamdb.info/', 'steam', 'tracker',
      'Steam 数据库与变动追踪：价格史、折扣、在线人数、更新记录、标签与地区价格一站查，看单品历史和监控降价首选。',
      '免费+付费', 'EN', ['数据库', '价格史', '在线人数'],
      '基础查询免费；部分历史图表和监控需订阅。站内有 Cloudflare 验证，海外网络更稳。'),
    R('SteamSpy', 'https://steamspy.com/', 'steam', 'estimate',
      '按拥有量区间估算 Steam 游戏用户规模，按标签 / 发行商 / 国家筛，适合快速判断品类盘子。',
      '免费', 'EN', ['用户估算', '标签', '品类'],
      '数据来自公开玩家档案抽样估算，非官方销量；页面为英文，部分页面加载较慢。'),
    R('Steam Charts', 'https://steamcharts.com/', 'steam', 'live',
      '追踪 Steam 同时在线人数：当前在线、24 小时 / 月峰值和历史曲线，测长线留存与热度最直观。',
      '免费', 'EN', ['在线人数', '趋势', '留存'],
      '只覆盖公开可见的并发玩家，免费游戏与离线玩家不体现在曲线里；数据每隔一段时间更新。'),
    R('Steam 250', 'https://steam250.com/', 'steam', 'rank',
      '按好评率与评价数排出的 Steam 榜单：总榜、隐藏佳作、新游、类型榜与自定义权重，适合找同类高分参考。',
      '免费', 'EN', ['榜单', '好评率', '隐藏佳作'],
      '非官方榜单，排名算法公开；只覆盖达到一定评价数的游戏，冷门小品可能不上榜。'),
    R('Video Game Insights', 'https://vginsights.com/', 'steam', 'market',
      '游戏行业数据平台：150,000+ 款游戏的销量 / 收入估算、玩家数、区域分布与市场报告，面向开发者和发行。',
      '免费+付费', 'EN', ['销量估算', '市场报告', '玩家分布'],
      '核心页面需 JavaScript；深度数据与导出通常要付费账号，免费层只能看概览。'),
    R('Gamalytic', 'https://gamalytic.com/', 'steam', 'estimate',
      '10 万+ Steam 游戏的收入、销量、玩家与标签估算库，可按类型 / 标签 / 年份筛，看品类收入盘子很快。',
      '免费+付费', 'EN', ['收入估算', '标签', '数据库'],
      '估算值基于评论数与价格模型，不等于官方数据；批量查询和导出需订阅。'),
    R('Games-Stats', 'https://games-stats.com/', 'steam', 'estimate',
      'Steam 游戏收入估算、关注数、评论与标签统计，另带发行日历与营销工具，更新频率高。',
      '免费+付费', 'EN', ['收入估算', '日历', '标签'],
      '部分功能需登录或 Pro；估算口径与 Gamalytic 不同，交叉看更稳。'),
    R('Steam Revenue Calculator', 'https://steam-revenue-calculator.com/', 'steam', 'calc',
      '基于 Boxleiter 方法（评论数 × 系数 × 价格）估算单款 Steam 游戏流水与分成，输入评论数和价格即算。',
      '免费', 'EN', ['计算器', '流水估算', '分成'],
      '纯估算工具，系数可调；适合快速心算盘子，不能当财务数据。'),
    R('SteamPeek', 'https://steampeek.hu/', 'steam', 'discover',
      '独立游戏向的相似推荐：输入一款游戏，按标签和玩家行为找同类作品，适合做竞品扫描。',
      '免费', 'EN', ['相似推荐', '竞品', '独立游戏'],
      '推荐结果依赖标签质量；界面为英文，数据来自 Steam 公开接口与社区标签。'),
    R('SteamGridDB', 'https://www.steamgriddb.com/', 'steam', 'art',
      'Steam 游戏封面、横图与图标素材库，按游戏检索社区上传的 grid / hero / logo，找视觉参考和包装图很快。',
      '免费', 'EN', ['封面', '横图', '视觉参考'],
      '图片由社区上传，版权归原画师 / 发行商；用于参考或替换本地库封面，商用需自行确认授权。'),

    /* ---------------- 2D / graphics ---------------- */
    R('OpenGameArt', 'https://opengameart.org/', '2d', 'pack',
      '老牌开源游戏素材库：2D 精灵、瓦片集、角色、UI 和音效都能按 CC0 / CC-BY / GPL 筛。',
      '免费', 'EN', ['CC0', 'CC BY', '需署名'],
      '每个条目许可不同，下载前点进素材页确认署名与商用条件。'),
    R('itch.io 免费素材区', 'https://itch.io/game-assets/free', '2d', 'pack',
      '独立开发者上传的素材集市：像素角色、瓦片、UI 包和完整游戏套件，免费区可按标签筛。',
      '免费+付费', 'EN', ['独立', '成套', '逐包授权'],
      '每个素材包的 License 由作者自定，有的要署名、有的禁止再分发，下载页必须看。'),
    R('Kenney', 'https://kenney.nl/assets', '2d', 'kit',
      '成套的 2D 精灵、平台跳跃套件、UI 控件和图标包，风格统一，直接能拼出完整原型。',
      '免费', 'EN', ['CC0', '成套', '可商用'],
      '绝大多数素材 CC0，可商用免署名；少数合作包会在包内单独说明。'),
    R('CraftPix', 'https://craftpix.net/', '2d', 'char',
      '2D 游戏美术商店，免费区有角色、平台跳跃、塔防和 UI 包，付费会员可整库下载。',
      '免费+付费', 'EN', ['免费区', '角色', 'UI'],
      '免费素材通常可商用但不能转售或再分发；付费包授权范围见包内 license。'),
    R('GameArt2D', 'https://www.gameart2d.com/', '2d', 'char',
      '免费 2D 美术包：角色精灵表、平台瓦片、背景和 GUI 成套提供，附分层源文件。',
      '免费+付费', 'EN', ['精灵表', '瓦片', '分层源文件'],
      '免费包一般允许商用但禁止转卖素材本身，下载前看页面 License。'),
    R('Pixel Joint', 'https://pixeljoint.com/', '2d', 'pixel',
      '老牌像素画社区画廊：场景、角色、逐帧动画、教程和每周挑战，适合找参考与风格。',
      '免费', 'EN', ['画廊', '教程', '参考'],
      '作品版权归各作者，只能看不能直接商用；要用得联系作者拿授权。'),
    R('Lospec 调色板库', 'https://lospec.com/palette-list', '2d', 'palette',
      '上千套像素调色板，可按色数 / 年份筛，附 ASE、GPL、PNG，直接导入 Aseprite。',
      '免费', 'EN', ['调色板', 'ASE', '像素'],
      '调色板可自由用于创作；个别板子标注原作者，顺手署名更稳。'),

    /* ---------------- 3D / models ---------------- */
    R('Sketchfab', 'https://sketchfab.com/3d-models', '3d', 'model',
      '百万级社区 3D 模型库，可按 CC 授权与“可下载”筛选，网页预览拓扑后下 glTF / GLB。',
      '免费+付费', 'EN', ['CC BY', 'CC0', 'glTF'],
      '免费区多为 CC-BY（需署名）或 CC0；下载要登录，部分模型禁止再分发。'),
    R('Quaternius', 'https://quaternius.com/', '3d', 'model',
      '风格化低多边形角色、动物、载具、道具与动画包，按主题成套，提供 glTF / FBX / OBJ。',
      '免费', 'EN', ['CC0', '低多边形', '动画'],
      'CC0 可商用免署名；部分包托管在 itch / Patreon，下载会跳第三方。'),
    R('Poly Pizza', 'https://poly.pizza/', '3d', 'model',
      '低模聚合搜索：Google Poly 遗产与 Quaternius / Kenney 来源，一键下 glTF / GLB 并标授权。',
      '免费', 'EN', ['低模', 'glTF', '聚合'],
      '结果里 CC-BY 与 CC0 混排，CC-BY 必须署名，页面标了作者与来源。'),
    R('Mixamo', 'https://www.mixamo.com/', '3d', 'rig',
      'Adobe 的角色自动绑骨与动作库：上传人形模型自动生成骨架，再从上千动作里挑，导出 FBX。',
      '免费', 'EN', ['自动绑骨', '动作', 'FBX'],
      '必须用 Adobe ID 登录；角色与动作可商用，但不得把素材本身单独再分发。'),
    R('ActorCore', 'https://actorcore.reallusion.com/', '3d', 'rig',
      'Reallusion 的角色与动作库：免费角色、动作包和 mocap 动作可筛选，支持 FBX / iClone 导出。',
      '免费+付费', 'EN', ['角色', '动作', '需登录'],
      '需注册；免费资源与付费包授权不同，导出后注意角色与动作的再分发限制。'),

    /* ---------------- textures / materials ---------------- */
    R('Poly Haven', 'https://polyhaven.com/', 'tex', 'hdri',
      'CC0 的 HDRI、PBR 材质和低模资产库，HDRI 可当 360° 背景或环境光，贴图有 1K–8K。',
      '免费', 'EN', ['CC0', 'HDRI', 'PBR'],
      '全部 CC0 可商用免署名；8K 贴图体积大，小游戏注意包体。'),
    R('ambientCG', 'https://ambientcg.com/', 'tex', 'pbr',
      '上千套无缝 PBR 贴图、HDRI、贴花和少量模型，按金属 / 木纹 / 地面 / 织物分类。',
      '免费', 'EN', ['CC0', 'PBR', '无缝'],
      '全站 CC0，可商用免署名；下载是 zip 包，注意分辨率和包体。'),
    R('3DTextures.me', 'https://3dtextures.me/', 'tex', 'pbr',
      '免费无缝 PBR 材质站，每个材质按 Blender / Unreal / Unity / Godot 分好下载包。',
      '免费', 'EN', ['PBR', '分引擎包', '需人机验证'],
      '站点声明可商用，但不同材质页写法略有差异；有 Cloudflare 人机校验。'),

    /* ---------------- fonts ---------------- */
    R('Google Fonts', 'https://fonts.google.com/', 'font', 'open',
      '近 2000 个开源字体家族，中英日韩齐全（Noto 全家桶），可生成网页字体或打包下载 ttf/otf。',
      '免费', '多语言', ['OFL', 'Apache', '中文'],
      '多为 OFL / Apache 可商用；压缩包内的 LICENSE 要保留。'),
    R('Fontshare', 'https://www.fontshare.com/', 'font', 'display',
      'ITF 出品的免费商用字库，几何无衬线、展示体和变量字体质量高，适合标题、HUD 数字和现代 UI。',
      '免费', 'EN', ['商用', '变量字体', '展示体'],
      '免费许可覆盖个人与商业项目，但禁止转售 / 再分发字体文件或用于字体生成服务。'),
    R('DaFont', 'https://www.dafont.com/', 'font', 'display',
      '上千款免费字体，像素、手写、装饰、哥特、Techno 分类齐全，游戏标题字和像素 UI 字最好找。',
      '免费+付费', 'EN', ['像素', '装饰', '逐字体授权'],
      '大量字体标 only for personal use，商用必须看作者 readme 或另买授权。'),
    R('站酷字库', 'https://www.zcool.com.cn/special/zcoolfonts', 'font', 'cn',
      '站酷自研中文标题字集合（快乐体、高端黑、酷黑、小薇体等），免费商用与付费精品分区标注。',
      '免费+付费', '中文', ['中文', '标题字', '需登录'],
      '标“免费商用”的可直接用；付费字体需站内购买授权，下载要登录站酷。'),
    R('得意黑 Smiley Sans', 'https://atelier-anchor.com/typefaces/smiley-sans', 'font', 'cn',
      '斜体风格的中文标题黑体，笔画带切口、重心前倾，适合游戏 logo、弹窗大标题和短视频字幕。',
      '免费', '中文', ['OFL', '中文', '标题字'],
      'SIL OFL 1.1，可商用可嵌入，需保留版权声明；改版不能继续用得意黑名称。'),
    R('霞鹜文楷 LXGW WenKai', 'https://github.com/lxgw/LxgwWenKai', 'font', 'cn',
      '开源中文楷体（基于 Klee One），正文可读性好，适合剧情对话、说明文字和国风 UI。',
      '免费', '中文', ['OFL', '中文', '楷体'],
      'SIL OFL 1.1 可商用；子集化 / 改版要遵守保留字体名条款，Releases 直接下 ttf/otf。'),

    /* ---------------- icons / UI ---------------- */
    R('Game-icons.net', 'https://game-icons.net/', 'ui', 'icon',
      '4000+ 为游戏设计的 SVG / PNG 图标：技能、装备、状态、资源符号，可批量换色下载。',
      '免费', 'EN', ['CC BY', 'SVG', '需署名'],
      'CC BY 3.0，商用必须署名作者（页面给署名文本）。'),
    R('Iconify', 'https://iconify.design/', 'ui', 'icon',
      '把上百套开源图标集（Material、Tabler、Phosphor 等）聚合成统一 API，可按名称批量取 SVG。',
      '免费', 'EN', ['开源', 'SVG', 'API'],
      '各图标集许可不同（MIT / Apache / CC BY 等），商用前确认所选集合的 license。'),
    R('SVG Repo', 'https://www.svgrepo.com/', 'ui', 'vector',
      '三十多万个 SVG 矢量图标与插画，可按许可、风格、集合筛选，直接改色下载。',
      '免费', 'EN', ['SVG', 'CC0', '可筛选'],
      '结果混合 CC0 与署名 / 非商用许可；筛选器可只看 CC0，但仍要逐个确认。'),
    R('iconfont 阿里巴巴矢量图标库', 'https://www.iconfont.cn/', 'ui', 'icon',
      '国内最大矢量图标库，中文搜索、成套图标库、在线改色并打包下载 SVG / 字体图标。',
      '免费', '中文', ['中文', '图标库', '需登录'],
      '下载需淘宝 / 阿里账号；图标由用户上传，商用前看上传者的版权说明。'),

    /* ---------------- tools / engines ---------------- */
    R('Godot', 'https://godotengine.org/', 'tool', 'engine',
      'MIT 开源 2D/3D 引擎，编辑器轻量、GDScript 上手快，导出 Web / 桌面 / 移动，适合小体量互动内容。',
      '免费', 'EN', ['开源', '2D', '3D'],
      'MIT 可商用免版税、无分成；Web 导出包体偏大，需要自己压资源。'),
    R('Three.js', 'https://threejs.org/', 'tool', 'web3d',
      '最主流的 WebGL 3D 库，官方 examples 有几百个现成场景（后处理、粒子、骨骼、GLTF 加载）可直接改。',
      '免费', 'EN', ['WebGL', '3D', 'MIT'],
      '代码 MIT 可商用；examples 里的模型 / 贴图来自第三方，授权各自不同。'),
    R('Babylon.js', 'https://www.babylonjs.com/', 'tool', 'web3d',
      'Apache 2.0 的 WebGL / WebGPU 全功能 3D 引擎，自带编辑器和调试面板，重交互 3D 少写底层代码。',
      '免费', 'EN', ['WebGL', 'WebGPU', 'Apache 2.0'],
      '引擎 Apache 2.0 可商用；Playground 示例资产的授权需单独确认。'),
    R('PlayCanvas', 'https://playcanvas.com/', 'tool', 'web3d',
      '浏览器里的实时协作 3D 编辑器 + WebGL / WebGPU 引擎，场景搭好一键发布成链接。',
      '免费+付费', 'EN', ['WebGL', '协作', '需登录'],
      '引擎 MIT 免费，但云端编辑器免费档有项目数 / 协作人数限制，商用看套餐。'),
    R('Cocos', 'https://www.cocos.com/', 'tool', 'engine',
      '国产 Cocos Creator 引擎：2D / 3D 一体、中文文档齐全，对抖音小游戏 / H5 有官方适配与发布指引。',
      '免费', '中文', ['中文', '2D', '3D'],
      '编辑器免费无分成；下载需注册 Cocos 账号，发布到各平台还要对应开发者账号。'),
    R('LayaAir', 'https://www.layaair.com/', 'tool', 'engine',
      '国产 3D / H5 引擎，中文文档完整，主打小游戏与网页 3D 性能，带 IDE、场景编辑和资源导出。',
      '免费', '中文', ['中文', 'H5', '3D'],
      '引擎免费可商用、无流水抽成；下载 IDE 与部分示例资源需注册。'),
    R('Blender', 'https://www.blender.org/', 'tool', '3d',
      '开源 3D 全流程：建模、绑定、动画、渲染、视频剪辑，独立游戏做资产的主力工具。',
      '免费', 'EN', ['开源', '3D', '动画'],
      'GPL；你导出的模型和贴图归你，第三方插件授权另看。'),
    R('Aseprite', 'https://www.aseprite.org/', 'tool', 'pixel',
      '像素画行业标准：动画时间轴、图层、切片和精灵表导出齐全，适合做角色逐帧动画。',
      '付费', '多语言', ['像素', '动画', '买断'],
      '官网约 20 美元买断，源码可自行编译；试用版不能保存。'),
    R('Piskel', 'https://www.piskelapp.com/', 'tool', 'pixel',
      '网页版像素画与精灵动画编辑器：画帧、洋葱皮、导出 PNG 序列图和 GIF，打开即用。',
      '免费', 'EN', ['网页', '像素', '开源'],
      '开源免费，作品归你；在线版数据存浏览器本地，重要文件记得导出备份。'),

    /* ---------------- marketplaces ---------------- */
    R('Fab', 'https://www.fab.com/', 'market', 'general',
      'Epic 统一素材市场（整合原 Unreal 商城、Sketchfab 商店、ArtStation Marketplace、Quixel），常带多格式。',
      '免费+付费', 'EN', ['UE', 'Unity', 'glTF'],
      '需登录；每月有限时免费资产，授权按 Personal / Professional 分级，买前看清。'),
    R('Unity Asset Store', 'https://assetstore.unity.com/', 'market', 'engine',
      'Unity 官方素材商店：场景套件、角色、着色器、UI 包和编辑器插件最全，免费区有完整 Demo 工程。',
      '免费+付费', 'EN', ['Unity', '插件', '场景'],
      'Standard EULA 基本限定在 Unity 项目内；搬到 Three.js / Cocos 前必须查条款。'),
    R('CGTrader', 'https://www.cgtrader.com/', 'market', 'model',
      '大型 3D 模型市场，带免费专区与低价模型包，覆盖角色、载具、场景、PBR 贴图和 3D 打印件。',
      '免费+付费', 'EN', ['3D 模型', '免费区', '需登录'],
      '免费模型也要注册；授权分 Royalty Free 与 Editorial，Editorial 不可商用。'),
    R('Superhive', 'https://superhivemarket.com/', 'market', 'blender',
      'Blender 生态专属市场：建模 / 材质 / 绑定插件、完整资产包和系统教程，找 Blender 工作流加速器。',
      '免费+付费', 'EN', ['Blender', '插件', '资产包'],
      '插件多为 GPL，资产和教程按创作者自定授权；成品素材常限制再分发。'),
    R('Game Jolt', 'https://gamejolt.com/', 'market', 'indie',
      '独立游戏分享社区，开发者直接发布游戏与更新，可下载试玩、看社区评论和热门榜。',
      '免费+付费', 'EN', ['独立游戏', '试玩', '需登录'],
      '以免费游戏为主，部分收费；下载与评论需注册，游戏授权由作者自定。'),

    /* ---------------- indie / publishing ---------------- */
    R('IndieDB', 'https://www.indiedb.com', 'inspo', 'indie',
      '独立游戏条目库：开发日志、新闻、demo 下载和年度评选，可参考宣传物料与上线节奏。',
      '免费', 'EN', ['独立游戏', '开发日志', '发行'],
      '浏览免费，注册后可评论与追更；多数下载是 demo，正式版多跳 Steam。'),
    R('Poki', 'https://poki.com', 'inspo', 'h5',
      '网页小游戏发行平台，看即点即玩的品类与玩法趋势，开发者也可提交 HTML5 游戏上架分成。',
      '免费', '多语言', ['H5', '发行', '趋势'],
      '玩家侧免费、无素材下载；提交游戏需注册开发者账号并过审，按广告分成。'),

    /* ---------------- Chinese sites ---------------- */
    R('机核 GCORES', 'https://www.gcores.com', 'cn', 'media',
      '中文游戏文化媒体与社区：电台、深度文章、开发者访谈，适合找选题角度和叙事参考。',
      '免费', '中文', ['媒体', '电台', '社区'],
      '阅读收听免费，发帖与评论需登录；文章与音频转载需授权。'),
    R('哔哩哔哩 游戏区', 'https://www.bilibili.com/v/game/', 'cn', 'video',
      '中文游戏视频主阵地：独立游戏实况、美术制作过程、宣传片与玩法解析，适合看玩家真实反应。',
      '免费', '中文', ['视频', '实况', '需登录'],
      '看标清不登录，高清 / 弹幕需账号；视频与画面素材转载必须获授权。'),
    R('indienova', 'https://indienova.com', 'cn', 'media',
      '中文独立游戏社区：开发日志、游戏库、发行服务与行业讨论，开发者密度高。',
      '免费', '中文', ['独立游戏', '开发日志', '社区'],
      '社区内容版权归作者；转载与商用需联系作者。'),
    R('米画师', 'https://www.mihuashi.com/', 'cn', 'commission',
      '国内美术约稿平台：按风格、预算找画师做角色立绘、场景、UI 和像素稿，有平台担保交易。',
      '付费', '中文', ['约稿', '立绘', '需实名'],
      '属定制约稿而非成品素材库；商用 / 买断范围写在需求与合同里，先谈清。'),
    R('爱给网', 'https://www.aigei.com', 'cn', 'assets',
      '中文音效、配乐、3D、视频素材站，分类细，适合快速找参考和低成本素材。',
      '免费+付费', '中文', ['音效', '配乐', '中文'],
      '免费区与 VIP 区授权不同，商用前逐条确认；部分下载需登录。'),

    /* ---------------- Flash games ---------------- */
    R('Flashpoint Archive', 'https://flashpointarchive.org/', 'flash', 'play',
      '最大的 Flash / Shockwave 游戏与动画归档项目：20 万+ 条目，桌面启动器负责检索、配置运行时和离线启动。',
      '免费', 'EN', ['归档', '离线', '启动器'],
      '需下载客户端，不提供网页直玩；老游戏版权归原作者，仅作个人保存与研究。'),
    R('Internet Archive · Flash Games', 'https://archive.org/details/softwarelibrary_flash_games', 'flash', 'play',
      '互联网档案馆的 Flash 游戏合集，浏览器内用 Ruffle 模拟直接运行，不用装插件，按年代和类型翻老游戏很快。',
      '免费', 'EN', ['在线', 'Ruffle', '合集'],
      '部分条目加载慢或需登录；馆藏仅存档展示，游戏版权归原厂商。'),
    R('FlashArch', 'https://flasharch.com/', 'flash', 'play',
      '2020 年上线的 Flash 游戏 / 动画在线归档站，网页模拟器直接玩，支持上传本地 SWF 运行，带分类与榜单。',
      '免费+付费', 'EN', ['在线', '上传本地', '模拟器'],
      '部分功能需登录 / 订阅；模拟运行不保证复杂 AS3 游戏 100% 兼容。'),
    R('Newgrounds', 'https://www.newgrounds.com/games', 'flash', 'play',
      'Flash 时代最有影响力的独立游戏 / 动画社区，大量经典作品仍在线可玩，是看创意和完成度的宝库。',
      '免费', 'EN', ['社区', '独立', '经典'],
      '部分内容成人向需设置年龄；游戏版权归作者，可玩不可搬运。'),
    R('Kongregate', 'https://www.kongregate.com/', 'flash', 'play',
      'Flash 时代最大的网页游戏平台之一，成就 / 徽章系统发源地；老作品多已迁移 H5 或依赖 Ruffle。',
      '免费', 'EN', ['平台', '成就', '老游戏'],
      '老 Flash 条目可玩性逐条确认，部分已下架；账号与社区功能仍在。'),
    R('Armor Games', 'https://armorgames.com/', 'flash', 'play',
      'Flash 时代老牌发行与门户，自研 + 代理过一批爆款小游戏，适合看当年爆款的页面包装与玩法循环。',
      '免费', 'EN', ['发行', '经典', '门户'],
      '现以 HTML5 为主；老 Flash 作品部分靠 Ruffle 或重制版，原版需去归档站找。'),
    R('4399', 'https://www.4399.com/', 'flash', 'play',
      '中国 Flash 小游戏门户，Flash 时代国内流量中心；分类、命名与选题仍是国内小游戏参考库。',
      '免费', '中文', ['国内', '门户', '小游戏'],
      '站内多为 H5 / 移植版而非原始 SWF；广告较多，注意跳转。'),
    R('7k7k', 'https://www.7k7k.com/', 'flash', 'play',
      '与 4399 并列的国内小游戏站，双人、闯关、敏捷类老游戏集中，看国内 Flash 时代玩法偏好的样本。',
      '免费', '中文', ['国内', '门户', '双人'],
      '同样以 H5 版为主，广告和跳转较多；原版 SWF 需另找存档。'),

    R('Ruffle', 'https://ruffle.rs/', 'flash', 'runtime',
      'Rust + WebAssembly 写的开源 Flash Player 模拟器：浏览器扩展、桌面版与 JS 库，自动接管页面里的 SWF。',
      '免费', 'EN', ['开源', 'WASM', '浏览器扩展'],
      'AS1 / AS2 支持成熟，复杂 AS3 仍在补齐；不兼容时回退 Flashpoint 或原版播放器。源码在 github.com/ruffle-rs/ruffle。'),
    R('Lightspark', 'https://lightspark.github.io/', 'flash', 'runtime',
      '开源 Flash Player 兼容实现，侧重 AS3 与桌面离线播放，可作为研究运行时行为的对照。',
      '免费', 'EN', ['开源', '桌面', 'AS3'],
      '项目更新慢、平台支持有限；适合桌面播放与研究，不作为主力方案。'),
    R('swf2js', 'https://swf2js.com/', 'flash', 'runtime',
      '用 JavaScript 在 Canvas / WebGL 上直接播放 SWF 的运行时库，可把单个 SWF 嵌进网页，无需插件。',
      '免费', 'EN', ['JS 库', 'Canvas', 'WebGL'],
      '偏 AS2 / 简单 SWF，兼容性有限；适合研究 SWF 渲染管线。仓库 github.com/ienaga/swf2js。'),
    R('CheerpX for Flash', 'https://cheerpxforflash.leaningtech.com/', 'flash', 'runtime',
      '在浏览器里用 x86 虚拟化运行完整 Flash Player，兼容性接近原版，面向企业 / 归档机构的商业方案。',
      '付费', 'EN', ['商用', '完整兼容', '虚拟化'],
      '商业授权、需接入；个人玩老游戏优先 Flashpoint / Ruffle，不必上这套。'),
    R('Clean Flash Builds', 'https://github.com/darktohka/clean-flash-builds', 'flash', 'runtime',
      '归档的 Flash Player 官方历史版本（独立播放器 / 插件），用于离线存档与版本对照研究。',
      '免费', 'EN', ['归档', '官方构建', '离线'],
      'Adobe 已停止安全更新，仅限隔离环境 / 离线研究，不要装进日常浏览器。'),

    R('JPEXS Free Flash Decompiler (FFDec)', 'https://github.com/jindrapetrik/jpexs-decompiler', 'flash', 'decompile',
      '开源 SWF 反编译 / 编辑主力：导出 AS1 / 2 / 3 脚本、Shape 转 SVG、位图、字体、音频、帧和动画，支持命令行批处理。',
      '免费', 'EN', ['开源', 'AS3', '导出素材'],
      'Java 桌面工具；反编译代码只作学习 / 移植参考，直接复用原素材上线有版权风险。'),
    R('SWFTools', 'https://github.com/swftools/swftools', 'flash', 'decompile',
      '老牌 SWF 命令行工具集：swfextract 抽图片 / 音频 / 视频，swfcombine、swf2pdf 等，适合批量拆资源。',
      '免费', 'EN', ['命令行', '批量', '抽资源'],
      '项目年久、需自行编译或找旧包；新格式 SWF 可能报错，配合 FFDec 用。'),
    R('swfmill', 'https://www.swfmill.org/', 'flash', 'decompile',
      'SWF 与 XML 互转工具，把 SWF 结构展开成可读 XML，适合研究标签结构、字体和帧数据。',
      '免费', 'EN', ['XML', '结构分析', '命令行'],
      '面向 SWF 结构研究，不反编译 AS 代码；老工具，文档少。'),

    R('GitHub · flash-game', 'https://github.com/topics/flash-game', 'flash', 'source',
      'GitHub 的 Flash 游戏主题聚合：开源 AS3 游戏、复刻项目、引擎与素材，能直接读别人怎么组织代码。',
      '免费', 'EN', ['源码', '聚合', 'AS3'],
      '各仓库许可不同，用前看 LICENSE；不少是老项目，构建需旧版 Flex / Flash SDK。'),
    R('GlaielGamesOldFlashSources', 'https://github.com/TylerGlaiel/GlaielGamesOldFlashSources', 'flash', 'source',
      '独立开发者 Tyler Glaiel 公开的旧 Flash 游戏源码合集（Closure、Magnetism 等），完整可读的 AS3 小游戏案例。',
      '免费', 'EN', ['源码', 'AS3', '案例'],
      '作者声明仅供教育与保存；源码版权归作者，不能直接商用或换皮发布。'),
    R('Decompiled Flash Games Archive', 'https://github.com/erupturatis/Decompiled-flash-games-archive', 'flash', 'source',
      '一批 Flash 游戏的反编译代码归档，看真实商业小游戏的类结构、关卡和数值组织。',
      '免费', 'EN', ['反编译', '案例', '存档'],
      '反编译代码版权归原厂，仓库标注 MIT 不代表原游戏授权；仅学习参考，不要复用素材。'),

    R('OpenFL', 'https://www.openfl.org/', 'flash', 'rewrite',
      'Haxe 实现的 Flash API 兼容框架：flash.display 那套 API 可编译到 HTML5 / 桌面 / 移动端，是 AS3 项目迁 H5 的最短路径。',
      '免费', 'EN', ['Haxe', 'Flash API', '跨平台'],
      '不是一键转换器：素材和脚本要整理，Stage3D / 旧插件 API 需改写；适合照原结构重写。'),
    R('HaxeFlixel', 'https://haxeflixel.com/', 'flash', 'rewrite',
      '从 Flash 时代 Flixel 延续来的 2D 框架（Haxe），内置瓦片、精灵、物理、状态机，适合把 Flash 小游戏机制照搬成 H5。',
      '免费', 'EN', ['Haxe', '2D 框架', 'Flixel'],
      '需学 Haxe 基础；国内资料比 JS 少，但 API 与老 Flixel 一脉相承。'),

    R('SWF File Format Spec v19', 'https://open-flash.github.io/mirrors/swf-spec-19.pdf', 'flash', 'ref',
      'Adobe 官方 SWF 格式规范 PDF 镜像（19 版），拆文件结构、标签、ActionScript 字节码时对照查。',
      '免费', 'EN', ['规范', 'PDF', 'SWF'],
      '官方文档已随 Flash 下线，靠社区镜像；英文 PDF，偏底层。'),
    R('ActionScript 3.0 Reference', 'https://help.adobe.com/en_US/FlashPlatform/reference/actionscript/3/', 'flash', 'ref',
      'Adobe 官方 AS3 API 参考（仍在线），查 MovieClip、DisplayObject、事件与显示列表语义，读老源码必备。',
      '免费', 'EN', ['API', 'AS3', '官方'],
      '纯文档、无示例工程；部分示例下载链接可能已失效。'),
    R('Open Flash', 'https://open-flash.github.io/', 'flash', 'ref',
      '社区维护的 Flash 规范 / 工具 / 文档镜像站，含 SWF 规范与工具链链接，适合继续挖底层资料。',
      '免费', 'EN', ['社区', '镜像', '规范'],
      '内容偏零散、更新不频繁，作为资料入口用。')
  ];

  SG.resources.forEach(r => {
    r.id = r.id || (r.name + '-' + r.category).toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '');
  });

  const order = SG.resourceFamilies.map(f => f.id);
  const subOrder = {};
  SG.resourceFamilies.forEach(f => (f.subs || []).forEach((s, i) => { subOrder[f.id + ':' + s.id] = i; }));
  SG.resources.sort((a, b) =>
    order.indexOf(a.family) - order.indexOf(b.family) ||
    (subOrder[a.family + ':' + a.sub] || 0) - (subOrder[b.family + ':' + b.sub] || 0)
  );
})();
