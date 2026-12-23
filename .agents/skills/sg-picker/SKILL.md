---
name: sg-picker
description: 查询 sg-picker 项目的资源网站清单（美术设计 / 音乐 / 2D 素材 / 3D 模型 / 材质 / 字体 / 图标 UI / 工具引擎 / 市场发行 / 综合中文资源站 / Flash 游戏资料 / Steam 数据站），按关键词、分类、授权、语言筛选站点并拿到直链、用途说明和授权注意事项，再进入目标站收集具体资源。当用户要找游戏美术参考、插画或 3D 模型素材、免费音乐 / OST / 音效、字体、图标、游戏引擎、Steam 数据、Flash 资料、独立游戏或 H5 发行渠道，或问"有哪些资源网站 / 去哪里找 X 素材 / 版权怎么用"时使用。只做站点索引与跳转，不代下载、不镜像内容。
---

# sg-picker · 资源网站清单

先查清单，再带着筛选结果去目标站里找具体资源。清单来自本仓库 `showcase/js/{design,music,resources}.js`，共 235 个站点，按 3 类站点各带一套分类（family / sub）与 `pricing`、`lang`、`tags`、`note`。

## 什么时候用

- 用户要某种资源但没指定站点：先搜清单，给出 2–5 个候选站。
- 用户问版权 / 署名 / 商用：看条目的 `pricing`、`tags`（如 `CC0`、`CC BY`、`需署名`、`需登录`）和 `note`。
- 需要站点全貌（按分类浏览）：先 `--families`，再按 `--category/--family/--sub` 逐层缩小。
- 清单里没有的领域：如实说明清单覆盖范围，再退回通用搜索；不要假装清单里有。

## 一条命令查

```bash
# 关键词（一个 --q 一个词，多个词 AND，匹配名称/用途/标签/备注）
node scripts/resources.js --q 像素 --q 瓦片

# 按分类 / 子类 / 免费 / 中文
node scripts/resources.js --category resources --family font --sub cn --pricing 免费 --lang 中文

# 只要可商用/署名信息，看 JSON 供程序化消费
node scripts/resources.js --q 音效 --tag CC --json
```

脚本路径相对本 skill 目录；在别的工作目录用 `skill://sg-picker/scripts/resources.js` 解析，或直接 `node <skill 目录>/scripts/resources.js`。

## 参数

| 参数 | 说明 |
|---|---|
| `--q 词` | 关键词，可多次传（AND），大小写不敏感 |
| `--category design\|music\|resources` | 站点大类：美术设计 / 音乐 / 素材站 |
| `--family id` | 分类 id，如 `2d` `steam` `bgm` `game` |
| `--sub id` | 子类 id，仅素材站有，如 `kit` `pbr` `decompile` |
| `--lang 中文\|EN\|日文\|多语言` | 站点语言（也接受 `zh`/`en`/`ja`/`multi`） |
| `--pricing 免费\|免费+付费\|付费` | 计费模式（子串匹配：`免费` 同时命中 `免费+付费`） |
| `--tag 词` | 标签，可多次传（AND） |
| `--has-url` | 只要带 http(s) 链接的条目 |
| `--limit N` | 最多输出 N 条 |
| `--json` | 输出 `{total, items}` JSON |
| `--families` | 只列全部类别、子类与条目数 |
| （无参数） | 列出所有类别、子类与各自条目数 |

## 工作流

1. **定位类别**：`node scripts/resources.js --families` 看 12 个板块的分类树与数量。
2. **筛选候选**：按用户需求组合 `--category / --family / --sub / --q / --pricing / --lang / --tag`，通常 3–10 条足够；结果太宽就加条件，太窄就删条件。
3. **阅读条目**：`pricing` 是站点整体模式，`note` 是授权/登录/限制提醒；`blurb` 是用途。向用户汇报时至少给名称、URL、用途一句话、授权/费用要点。
4. **进站收集**：用浏览器/搜索工具访问候选站，站点内再按关键词搜具体素材；逐条确认该素材页的许可（不要只凭站点整体 `pricing` 判断）。
5. **交付**：给出候选站对比（名称 | 分类 | 费用/授权 | 适合找什么），并列出实际找到的资源链接与许可要求；只在用户要求时才下载或生成短名单。

## 分类速查

| category | 板块 | 数量提醒 | 典型用途 |
|---|---|---|---|
| `design` | 美术设计 | 分类：game / illust / graphic / ui / three / photo / cn / portfolio / award | 看作品、找风格参考与灵感，不是素材下载站 |
| `music` | 音乐 | 分类：bgm / ost / sfx / chip / jp / tool / paid / cn | 完整曲库、游戏 OST、音效、8-bit、日系免费配乐、制作工具、付费订阅 |
| `resources` | 素材站 | family：2d / 3d / tex / font / ui / tool / market / steam / inspo / cn / flash | 2D 素材、3D 模型、PBR/HDRI、字体、图标 UI、引擎工具、市场发行、Steam 数据、Flash 归档与重写、中文综合站 |

各板块的精确数量与子类以 `--families` 实时输出为准（数据源更新后脚本自动跟随）。

## 边界

- 清单是外链索引，本项目不托管、不镜像、不代理任何第三方素材；授权与作品版权归各站点和原作者。
- 商用前逐项确认许可：`免费` 不等于可商用；`CC BY` 需署名，`NC`/`ND` 不可直接商用；网页内 `note` 常含具体限制。
- 清单外的站点：说明"清单未覆盖"，不要硬凑；可以用通用搜索，但要标明是清单外来源。
- 数据来源：`showcase/js/design.js`（`SG.designSites`）、`showcase/js/music.js`（`SG.musicSites`）、`showcase/js/resources.js`（`SG.resources` 与 `SG.resourceFamilies`）。
