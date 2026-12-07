# 水浒英雄卡 · 小当家典藏版

基于原 *1000亿分之一（1 in 100 Billion）* 社区版改造的抽卡收集游戏。**原项目的 UI、3D 卡包撕开动画、翻卡与特效完整保留**，只把卡池、卡面/卡背和卡包视觉换成了小当家水浒卡素材。

## 游戏截图

| 开包首页 | 卡面 |
| :---: | :---: |
| ![开包首页](docs/screenshots/home.png) | ![卡面](docs/screenshots/character.png) |

| 点击翻转后的卡背 | 图鉴收藏 |
| :---: | :---: |
| ![卡背](docs/screenshots/card-back.png) | ![图鉴收藏](docs/screenshots/collection.png) |

| 卡包市场 | 奖杯 |
| :---: | :---: |
| ![卡包市场](docs/screenshots/market.png) | ![奖杯](docs/screenshots/trophy.png) |

| 手机横屏卡册 |
| :---: |
| ![手机横屏卡册](docs/screenshots/collection-landscape.png) |

## 素材与卡池

- 卡面、卡背来自 `G:\K_backup\BaiduNetdiskDownload\水浒卡素材\小当家 水浒童年修改版 正反 高清 108` 的 114 张左右合扫图，拆成 `assets/cards/front/001..114.webp` 与 `assets/cards/back/001..114.webp`。
- `001–108` 为一百零八将，`109–114` 为水浒恶人传；名字、绰号、星宿、编号保留为卡池元数据。
- 开包结果页的卡面直接显示 `front/编号.webp`，卡背直接显示 `back/编号.webp`；不再叠加姓名、稀有度、分数、属性雷达图、天赋等生成文字或光泽层。原开包动画和界面保持不变。
- 点击卡面可翻转查看卡背，再点一次翻回正面；键盘 Enter / 空格同样可操作。所有稀有度（包括普通卡）都能翻。
- 图鉴为网格卡片列表（每页 20 张，桌面 3 列 / 手机 2 列），每张卡显示卡面图，带稀有度边框、收藏按钮；重复卡左上角显示 ×N。点击卡片查看详情，底部翻页；筛选、排序与搜索收纳在「筛选与排序」折叠面板里。
- 抽卡允许抽到已拥有的卡（真随机）。重复卡在图鉴页「重复卡交易」入口处理：**1 张**换成随机卡（优先同稀有度未收录），**5 张**换新卡包「百单八将包」。交易结果实时保存。
- 从卡背扫描图抓取了**职位、武器、必杀技、攻击力、攻击范围、防御力**，存于 `src/data/card-stats.json`（数值经柱状图长度校准）。奖杯已全部改为水浒卡方向，且以「集齐」为目标而非「收集 N 种不同」：
  - 集齐类：三十六天罡（36）、一百零八将（108）、七十二地煞（18/36/54/72 四档）、兄弟（11 组，含阮氏三雄，每组集齐才算）、夫妇（1/2/3 三档，3 对：王英/扈三娘、孙新/顾大嫂、张青/孙二娘）、四大恶人（1/2/4 三档，高衙内/蔡京/童贯/高俅）、五虎将、八虎骑、步军头领、梁山女将、恶人传。
  - 兵器类按卡背兵器**末尾字**分类集齐，各有档位：刀锋所指（刀 27，9/18/27）、枪出如龙（枪 13，5/9/13）、剑心犹在（剑 9，3/6/9）、鞭影惊鸿（鞭 6，2/4/6）、棍扫千军（棍 4，2/3/4）、斧劈华山（斧 2）、锤定山河（锤 2）、叉海擒龙（叉 2）。
  - 数值：攻击宗师（攻≥90）、精锐攻击（攻≥85）、最强攻击（攻≥80）、铁骨（防≥50）、坚固防线（防≥40）、铜墙铁壁（防≥60）、百步穿杨（范围≥90）、远程压制（范围≥85）、远程覆盖（范围≥80）、三项全能、巅峰对决。
  - 文本：百职、统帅、绝世必杀；另保留开包/收藏/稀有度/等级等通用奖杯。
- 卡包使用用户提供的小当家香葱口味脆脆面包装，已去白边存为 `assets/pack.webp`，并绘制到原来的 3D 卡包纹理上。
- 卡池数据由 `src/data/cards.js` 经 `scripts/generate-anime-data.mjs` 生成到原游戏使用的 `src/data/anime.js` 和 `src/data/anime-facts.js`。

如需重新处理原始扫描图（需要 Python + Pillow）：

```bash
python scripts/prepare-assets.py [源目录] [包装图]
node scripts/generate-anime-data.mjs
python scripts/extract-card-stats.py    # 需要 pip install rapidocr_onnxruntime
python scripts/finalize-card-stats.py   # 柱状图长度校准数值、清洗文本
```

## 本地运行

需要 Node.js 22 或更高版本及随附的 npm。

```bash
npm run dev
```

打开 <http://127.0.0.1:5173>。修改源码后刷新页面即可，无需构建。请通过 HTTP 访问，不要直接双击 `index.html`。

构建与部署：

```bash
npm run build
npm run preview
```

`dist/` 为纯静态站点，使用相对路径，可部署到任意静态托管服务。

## 存档说明

进度保存在浏览器 `localStorage`，无需登录。可在游戏内「存档」中导出/导入存档码，换设备或清理数据前请先导出。

## 项目结构

```text
index.html              原页面结构（文案改为水浒主题）
src/game.js             原游戏逻辑；保留全部 UI/动画，接入水浒卡池与素材
src/data/cards.js       114 张卡的编号、绰号、星宿
src/data/card-stats.js  卡背字段（攻击/范围/防御/职位/武器/必杀技）+ JSON 源
scripts/generate-anime-data.mjs 生成原引擎所需卡池数据
scripts/prepare-assets.py       拆分卡面/卡背并处理卡包图
scripts/extract-card-stats.py   OCR 抓取卡背字段
scripts/finalize-card-stats.py  数值校准与文本清洗
src/styles/             原主题样式
assets/cards/           114 张卡面 + 114 张卡背
assets/pack.webp        小当家卡包图
scripts/                本地服务器与构建脚本
```

原作由独立开发者神户小德（双双最乖）创作，社区版仅保留游戏本体用于保存与维护。
