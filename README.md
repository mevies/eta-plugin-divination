# `eta-plugin-divination`（八字 / 六爻 / 梅花 / 紫微 / 大六壬）

> **100% 确定性算法排盘 · 零心算干支幻觉 · 交互式盘面渲染 · Eta 每日运势自动化**

`eta-plugin-divination`（插件标识：`divination`）是专为 **Eta**（兼容 Agent Plugin Spec `1.0.0`、Claude Code / Cursor 插件规范）构建的独立排盘与命理自动化插件。

> **双宿主原生兼容说明（Eta & DeepSeek Harness / DSH；2026-12-31 梅花主参考《皇极观物心易》入库）**：本仓库单主干同时面向 **Eta**（支持一键在线安装、五套 `< 30KB` 交互盘面 Widget 与定时 Routine Artifact）与 **独立 DeepSeek Harness（DSH）**（标准 Node stdio MCP + 技能规程自适应；独立 CLI DSH 可设置环境变量 `DIVINATION_INCLUDE_WIDGET=false` 自动省略 HTML 字段以节省上下文 token）。**2026-12-28 起八字断法总纲 v2.1：盲派八字（巾箱秘术）为核心主读（字碰字+做功、月令提纲、引字/十二长生、合化重气），《滴天髓》（天干专论+气势）+《拦江网》（现行《穷通宝鉴》题名系统；用神参考）为两条独立辅助线，其余从属；实战优先、互校、去芜存真、古籍优先（文献轴）。2026-12-31 梅花以《皇极观物心易》为主参考：心易主读（体用为骨架、十应三要为全术、卦辞/外应可破体用）+ 通行梅花体用排盘 + 周易参考层；本书独有的先天策数/后天轨数/测字只校读、未入引擎。**

本插件将传统历法与术数中最易产生大模型心算幻觉的环节——**真太阳时校正（均时差 Equation of Time + 地理经度时差 + 早晚子时切分）、精确节气四柱、京房纳甲六十四卦装卦（世应/六亲/六神/伏神/旬空/月破/暗动/进退神/回头生克）以及紫微斗数十二宫安星与本命/大限/流年/流月/流日/流时四化叠宫**——全部交由纯本地确定性引擎计算，离线可运行，所有生辰与历史卦例仅保存在本机 `${PLUGIN_DATA}`。

---

## 核心特性

- **五大术数引擎 100% 确定性计算（扩增梅花）**：
  - **四柱八字（新增）**：真太阳时、节气月令、四柱、藏干十神、纳音、十二长生、旬空、胎元/命宫/身宫、五行参考、大运/起运/交运/流年流月、调候速查与《滴天髓》十干体象；格局/用神由 `bazi-reading` 综合判断。
  - **六爻京房纳甲**：支持 Web Crypto 三枚铜钱加密随机仿真（严格 `1:3:3:1` 概率分布）、线下手摇输入（`6/7/8/9`）、报数起卦与传统时间起卦；完整对标《卜筮正宗》八宫世应、浑天甲子与伏神表，预计算全部生克神煞标签。
  - **梅花体用（新增）**：时间/数字/手动起卦 → 本卦、互卦、变卦、体用分判、五行生克、月令旺衰、动爻与《周易》卦辞/大象/爻辞；主参考《皇极观物心易》体用总诀/十应/三要原文索引（带 PDF 页）。仅实现通行梅花体用层；**先天策数、后天轨数、元会运世、测字、外应自动采集未实现**，工具 `scopeNotice` 明示。
  - **紫微斗数（基于 `iztro` 增强）**：支持公历/农历与闰月三种分界策略，自动抽取目标运限「命迁财官三方四正」「四化叠宫引动链（含自化/飞冲/双禄/叠忌预警）」及经典格局命中检测。
  - **专业大六壬（正统《指南》《毕法》《壬归》法度）**：严格按二十四节气之「中气」精确交节时刻换月将（支持太阳黄经与手动覆写）、十干寄宫排四课、九宗门（贼克/比用/涉害归家计克/遥克/昴星/别责/八专/伏吟/反吟）发三传、双贵人口诀顺逆布十二天将、25 项核心神煞与真太岁本命行年。
- **单文件零依赖分发**：MCP Server 已预打包为标准 ESM 单文件 `dist/server.mjs`，无需在插件目录手动执行 `npm install`，只要机器装有 Node.js（>= 20）即可开箱即用。
- **原生交互式盘面（对齐 Eta `DESIGN.md`）**：
  - **对话内即席交互（`show_html` / `show_widget`）**：五套引擎均输出 `< 30KB` 直角网格、深浅色自适应交互盘面——八字盘支持四柱藏干十神、五行加权气势条与大运/十二节气流月点击联动速查；紫微盘支持一键切换「本命 / 大限 / 流年 / 流日」叠宫并点击任意宫位高亮三方四正；六爻盘支持本变卦并列、伏神折叠与单爻生克速查；梅花盘并列本/互/变三卦、体用生克、月令旺衰与原书原文索引；大六壬式盘还原传统外十二宫方盘 + 中央四课三传点击联动天将神煞与原典速查。
  - **定时任务静态站点（`publish_artifact`）**：通过 `artifactHtmlPath` 一键写出无外链、禁 `localStorage` 沙盒兼容的独立 `index.html`。
- **确定性古籍原典层与「引经据典 + 白话讲透」解盘规程**：
  - 内置权威校订《周易》64 卦《大象传》与 384+2 爻辞（含乾用九、坤用六）、《黄金策·总断千金赋》《卜筮正宗》《增删卜易》断诀，以及《紫微斗数全书》（《太微赋》《骨髓赋》《诸星问答论》）十四主星、十大格局与四化赋文，按盘面真实命中状态确定性返回，零伪古文幻觉；
  - `skills/liuyao-reading/`（含 `SKILL.md` 与 `references/classics.md`）：京房纳甲五步断法、原典歌诀与白话转译对照库；
  - `skills/meihua-reading/`（含 `SKILL.md`、`references/library.md`、`references/classics.md`）：心易主读 v1.0——体用为骨架、十应三要为全术、卦辞/外应可破体用；含《皇极观物心易》引文与页、6 书载案例、校验札记与边界；
  - `skills/ziwei-reading/`（含 `SKILL.md` 与 `references/classics.md`）：三合格局、四化叠宫与古赋白话转译对照库；
  - `skills/daliuren-reading/`（含 `SKILL.md` 与 `references/classics.md`）：《壬归》八门提纲、类神取用与《毕法赋》《大六壬指南》原典白话转译库；
  - `agents/diviner.md`：**「玄枢 · 命理与卜筮顾问」** 角色模板（先引原典明法度、再译白话讲透彻、反迷信恐吓、给出具体可执行建议）。

---

## 一、安装与启用

### 方式 A：在 Eta 界面从 Git 一键安装（推荐，零依赖）

本仓库已内置单文件打包产物 `dist/server.mjs`，目标机器只需装有 Node.js（>= 20），**无需克隆代码、无需执行 `npm install` 或安装 Bun**：

1. 打开 Eta **设置 -> 插件（Settings -> Plugins）**，点击 **「从 git 添加（Add from git）」**。
2. 输入 `mevies/eta-plugin-divination`（或 `https://github.com/mevies/eta-plugin-divination`），点击预览并确认添加。
3. （可选，作为插件市场源订阅）在插件市场来源中添加 `https://raw.githubusercontent.com/mevies/eta-plugin-divination/main/.claude-plugin/marketplace.json`，即可在市场列表中直接浏览与一键安装。

### 方式 B：本机开发目录热挂载

Eta 会每 2 秒自动扫描 `<etaDataDir>/plugins/` 目录下的插件（默认用户目录为 `~/.eta/plugins/`）。将本仓库软链接（或目录联接 / 复制）到 `~/.eta/plugins/divination` 即可热加载生效：

### Windows（PowerShell —— 推荐使用 Junction，无需管理员权限）

```powershell
New-Item -ItemType Directory -Force "$HOME\.eta\plugins" | Out-Null
New-Item -ItemType Junction -Path "$HOME\.eta\plugins\divination" -Target "E:\work\eta-plugin-divination"
```

> 若在 Windows CMD 中执行：
> ```bat
> mkdir "%USERPROFILE%\.eta\plugins" 2>nul
> mklink /J "%USERPROFILE%\.eta\plugins\divination" "E:\work\eta-plugin-divination"
> ```

### macOS / Linux（Bash / Zsh）

```bash
mkdir -p ~/.eta/plugins
ln -s /path/to/eta-plugin-divination ~/.eta/plugins/divination
```

### 在 Eta 界面中开启与授权

1. 打开 Eta **设置 -> 插件（Settings -> Plugins）**，在列表中找到 `divination` 并启用（确认无任何错误/警告报告）。
2. 在配置表单中填写默认生辰与经度（详见下表）。
3. **授权使用范围**：
   - 为日常聊天使用的 Agent（如从插件模板导入创建的 **「玄枢 · 命理与卜筮顾问」**）勾选开启 `divination` 插件；
   - **定时自动化（Automations / Routines）双路径支持**：
     - **方式一（群组协同 / 任务委派，零额外配置）**：在 Routine 创建页绑定一个包含「玄枢」的命理群组，Captain 定时通过 `assign_in_group` / `dispatch_task` 唤醒已开启 `divination` 插件的「玄枢」执行排盘、发布 Artifact 并回报；
     - **方式二（Captain 直连 MCP 工具）**：若你使用的 Eta 版本支持为 Captain 开启插件（或在本机 `~/.eta/eta.sqlite` 的 `agent_plugin` 表中为 Captain 绑定 `divination`），Captain 可在独立 Routine 目录内直接通过 `import { ziwei_chart, liuyao_cast } from "mcp:divination"` 执行排盘、`publish_artifact`、`report` 与 `handoff`。

> **可选运行时切换**：`mcp.json` 默认使用 `node` 启动 `${PLUGIN_ROOT}/dist/server.mjs`。若目标机器仅安装了 `bun` 而未安装 `node`，可将 `mcp.json` 中的 `"command": "node"` 与 `plugin.json` 中 `requires` 的 `"node"` 改为 `"bun"`。

---

## 二、9 项可视化配置说明

在 Eta **设置 -> 插件 -> divination** 页面自动渲染以下 9 个配置字段，并通过环境变量注入 MCP Server（未显式指定 `profileId` 档案时作为 `"self"` 的默认回退生辰）：

| 配置键（`plugin.json`） | 注入环境变量 | 类型 | 默认值 | 说明与填写示例 |
| :--- | :--- | :--- | :--- | :--- |
| `default_birth_date` | `DIVINATION_DEFAULT_BIRTH_DATE` | `string` | *空* | 默认出生日期（公历 `YYYY-MM-DD`），例如 `1995-08-16`。用作未建档时的默认命主（`self`）。 |
| `default_birth_time` | `DIVINATION_DEFAULT_BIRTH_TIME` | `string` | *空* | 默认出生钟表时间（24 小时制 `HH:MM`），例如 `14:35`。结合经度自动校正真太阳时。 |
| `default_gender` | `DIVINATION_DEFAULT_GENDER` | `select` | `"male"` | 默认性别：`male`（男 / 乾造）或 `female`（女 / 坤造），用于紫微斗数阴阳男女顺逆起大限。 |
| `default_longitude` | `DIVINATION_DEFAULT_LONGITUDE` | `number` | `120` | 默认出生地地理经度（东经为正，范围 `-180` ~ `180`）。东八区基准为 `120`（常见城市：北京 `116.4`、上海 `121.5`、广州 `113.3`、深圳 `114.1`、成都 `104.1`、西安 `108.9`、乌鲁木齐 `87.6`）。 |
| `use_true_solar_time` | `DIVINATION_USE_TRUE_SOLAR_TIME` | `boolean` | `true` | 是否启用真太阳时排盘。开启后同时叠加「经度地方平太阳时修正」与「Spencer/NOAA 天文均时差（Equation of Time）」校正出生时间。 |
| `zi_hour_mode` | `DIVINATION_ZI_HOUR_MODE` | `select` | `"split"` | 早晚子时（`23:00–00:00`）切分规则：`split`（区分早晚子时，`23:00–23:59` 日柱归当日、时柱取晚子时，推荐）或 `next_day`（`23:00` 起统一归入次日早子时）。 |
| `ziwei_algorithm` | `DIVINATION_ZIWEI_ALGORITHM` | `select` | `"default"` | 紫微斗数安星与四化流派：`default`（三合通用通行版）或 `zhongzhou`（中州派安星设定）。 |
| `daliuren_noble_rule` | `DIVINATION_DALIUREN_NOBLE_RULE` | `select` | `"jia_wu_geng"` | 大六壬昼夜贵人口诀：`jia_wu_geng`（明清《大六壬指南》通行「甲戊庚牛羊，壬癸蛇兔藏」）或 `jia_yang_wu_geng`（宋传《壬归》古法「甲羊戊庚牛，壬兔癸蛇游」）。 |
| `daliuren_yuejiang_mode` | `DIVINATION_DALIUREN_YUEJIANG_MODE` | `select` | `"zhongqi"` | 大六壬换月将规则：`zhongqi`（严格按二十四节气之「中气」精确交节时刻换将，默认）或 `solar_longitude`（按太阳视黄经 30° 过宫定将）。 |

---

## 三、MCP 工具一览与日常对话示例

插件注册了 9 个 MCP 工具（在 DSH 会话中为 `mcp__divination__*`；在 Eta 会话中前缀自动折叠为 `divination`）：

1. `liuyao_cast`：六爻起卦与京房纳甲排盘（支持 `coin_random` / `manual_lines` / `numbers` / `datetime` 4 种模式）。
2. `meihua_cast`（新增）：梅花体用排盘（`time` 时间 / `numbers` 数字 / `manual` 手动）；返回本/互/变、体用生克、月令旺衰、《周易》卦爻辞与《皇极观物心易》原文索引；`mh_` 历史、`plainTextBoard`、`<30KB` HTML、`artifactHtmlPath`。**策数/轨数未实现**。
3. `ziwei_chart`：紫微斗数本命与大限/流年/流月/流日/流时排盘及三方四正、四化引动聚焦提取。
4. `daliuren_cast`：大六壬正时/报数活时/指定干支起课与天地盘四课三传九宗门排盘（输出 `<30KB` 传统十二宫交互方盘 HTML 与《壬归》《指南》《毕法赋》命中原典）。
5. `bazi_chart`：四柱八字、藏干十神、五行/旺衰参考、调候速查、大运/起运/交运/流年流月、胎元命宫身宫与《滴天髓》原典命中（`plainTextBoard` + JSON）。
6. `divination_profiles`：多人物生辰档案原子管理（`list` / `upsert` / `get` / `delete`，保存在 `${PLUGIN_DATA}/profiles.json`）。
7. `divination_history`：历史起卦、推运、六壬课例与八字命盘记录检索及事后应验反馈回写（`list` / `get` / `record_feedback`，兼容 `liuyao` / `meihua` / `ziwei` / `daliuren` / `bazi`，保存在 `${PLUGIN_DATA}/history.jsonl`）。
8. `knowledge_search`：在内置知识库 `knowledge/` 中检索（关键词或正则），返回文件、PDF 页、行号与上下文；支持按 `daliuren` / `ziwei` / `bazi` / `liuyao` / `meihua` 或书名过滤。
9. `knowledge_read`：按 `knowledge_search` 返回的文件与页码读取原文，或直接读取某篇校读笔记。

### 日常对话提问示例

- **即席铜钱摇卦**：
  > 「帮我摇一卦六爻，测下周三与客户的新季度续约谈判能否顺利达成，需要注意什么？」
- **线下手摇铜钱装卦**：
  > 「我刚用三枚铜钱手摇了六次，从初爻到上爻分别是 7、9、8、6、7、8，测近期跳槽去新团队的发展前景，请排盘详断。」
- **梅花体用（主参考《皇极观物心易》）**：
  > 「按《皇极观物心易》的体用/十应思路，用时间起卦看看这周的项目评审能否顺利推进；先说明哪些是体用、哪些是卦辞/外应，别把策数轨数说成已算。」
- **紫微本命与流年/流日看盘**：
  > 「排一下我的紫微斗数命盘和今日流日运势，看看今天三方四正有哪些四化引动。」
- **大六壬正时 / 报数活时占事**：
  > 「起一课大六壬（报数 7），测下周与核心渠道商的年度框架谈判能否顺利敲定，有哪些潜在卡点？」
- **多人物档案管理**：
  > 「帮我把伴侣的生辰存为档案 `partner`：公历 1996-11-03 09:20，女，出生地成都（东经 104.1），然后排一下她今年的流年事业运。」
- **历史卦例复盘反馈**：
  > 「上周测客户续约那一卦应验了，今天下午已经顺利签完合同，帮我记录一下应验反馈。」
- **查书/查课例**：
  > 「在知识库里查一下《六壬粹言》讲『三传递生』的原文，再找《紫微斗数精成》里紫府同宫的成立条件。」

---

## 四、每日与每月自动化配置（Eta Automations / Routines）

Eta 的定时 Routine（Prompt 模式）由 **Captain** 在独立目录 `<dataDir>/routines/<routineId>/` 下自动执行。确保已在插件设置中对 **Captain** 授权启用 `divination` 后，可在 Eta **Automations（自动化）** 页面直接新建以下两条定时任务：

### 模板 A：「每日晨间紫微流日 + 日家六爻早报」

- **建议触发周期**：每天早上 `08:00`（时区 `Asia/Shanghai`）
- **Routine Brief（可直接复制粘贴）**：

```markdown
每天早上为我生成今日紫微斗数流日运势与日家六爻行动参考：
1. 先读取上一次运行的 handoff 笔记（如有），了解昨日关注焦点。
2. 调用 divination 插件的 ziwei_chart（profileId="self", scope="daily", artifactHtmlPath 传当前 Routine 工作目录下的绝对路径 path.resolve("./chart-ziwei/index.html")）排今日流日盘。
3. 调用 liuyao_cast（question="今日日运与行事宜忌（日家卦）", method="coin_random", artifactHtmlPath 传当前 Routine 工作目录下的绝对路径 path.resolve("./chart-liuyao/index.html")）摇今日日家卦。
4. 调用 publish_artifact 分别发布紫微流日交互盘（path="chart-ziwei"）与六爻纳甲盘（path="chart-liuyao"）。
5. 严格依据盘面已标注的四化引动链与六爻用神/动变生克（严禁自行臆测干支），调用 report 输出精炼早报：
   - 【今日总基调】一句话概括流日命迁线与本变卦象契合点；
   - 【今日宜做（顺势）】1-2 条具体可执行建议（如沟通、签约、攻坚、收纳）；
   - 【今日避坑（防微）】1-2 条需留意的时段或人际/财务摩擦点；
   - 【关键时辰提醒】结合旬空填实/冲起或流日四化对应的重点时辰。
6. 调用 handoff 记录今日卦名、动爻、流日四化重点及待次日观察的事项，然后结束运行。
```

### 模板 B：「节气/月初流月运势详批」

- **建议触发周期**：每月 `1` 日早上 `08:30`（或每逢立春、惊蛰、清明等节气交节日运行，时区 `Asia/Shanghai`）
- **Routine Brief（可直接复制粘贴）**：

```markdown
每月初为我生成本月紫微斗数流月运势详批与月运六爻行动规划：
1. 先读取上一次运行的 handoff 笔记（如有），回顾上月关注重点与待复盘事项。
2. 调用 divination 插件的 ziwei_chart（profileId="self", scope="monthly", artifactHtmlPath 传当前 Routine 工作目录下的绝对路径 path.resolve("./chart-ziwei-monthly/index.html")）排本月流月盘，聚焦整月流月命宫、迁移宫、财帛宫、官禄宫三方四正与四化叠宫引动。
3. 调用 liuyao_cast（question="本月整体运势与核心行事节奏（月家卦）", method="coin_random", artifactHtmlPath 传当前 Routine 工作目录下的绝对路径 path.resolve("./chart-liuyao-monthly/index.html")）起本月月运卦。
4. 调用 publish_artifact 分别发布本月紫微流月交互命盘（path="chart-ziwei-monthly"）与本月六爻纳甲盘（path="chart-liuyao-monthly"）。
5. 严格依据确定性盘面标注的四化叠宫、格局预警与六爻世应用神动变（严禁自行心算干支星曜，严禁迷信恐吓），调用 report 输出结构化月度运势详批：
   - 【本月主轴基调】概括流月命迁财官叠本命/大限宫位的核心主题与月运卦象总纲；
   - 【事业与协作节奏】本月适合主攻的业务方向、沟通策略与贵人/助力方位；
   - 【财务与资源配置】收支弹性评估、预算风控点与避坑提示；
   - 【关键周次与节律节点】结合卦中旬空出空、月建生扶或流月四化落宫给出的重点推进时间窗口。
6. 调用 handoff 记录本月流月命宫落位、流月四化链路、月运卦名及下月初待对照复盘的重点事项，然后结束运行。
```

---

## 五、本地开发与测试验证

如需修改源码并重新打包单文件 `dist/server.mjs`：

```bash
# 安装开发依赖
bun install

# TypeScript 严格类型检查
bun run typecheck

# 运行全量单元测试与无 node_modules 隔离目录 MCP stdio 烟雾测试
bun test

# 重新构建单文件 ESM MCP Server（esbuild）
bun run build
```

> 项目已改用 `esbuild` 打包（`src/server.ts` → `dist/server.mjs`，Node 20 目标）；如本机有 Bun，也可继续用 `bun test` 跑单元测试。

### 内置三书库 + 盲派巾箱 + 六爻心源知识库（`knowledge/`，随仓库分发）

本仓库自带 `knowledge/`：三书库 **254 件 / 约 5.9 GB 藏书** + **《巾箱秘术》11 册（十部按日干 + 李君《卜易神断》；1,863 页、约 140.8 万字符；李君 2005 年整理本）** + **六爻 48 件（《六爻心源》428 页 OCR + 王虎应资料 47 件）** + **《皇极观物心易》1 件（梅花主参考；193 页；现代整理本）** + 现代盲派实战纪要 **67 讲**（非古籍，`extracted/bazi/bifa/`），共 **314 件书、42,840 页 PDF**（OCR 209 件 / 39,503 页；文本层 50 件；Word/文本 55 件；约 2,770.2 万字符），加 **48 篇校读与案例笔记**（八字 15 篇含案例库 6；六爻 14 篇含案例库 8；梅花 12 篇含案例库 7；其他 7 篇）、314 行书目录。任何人 clone 本仓库后，都可通过 MCP 工具 **`knowledge_search`** / **`knowledge_read`** 调用，无需本机安装 Python 或原始 PDF。

- **八字断法总纲 v2.1（2026-12-28，先读）**：`knowledge/curated/bazi/bazi_method_hierarchy.md` —— **实战优先**；**核心＝盲派八字（巾箱秘术）**（**字碰字+做功为优先、月令为提纲、十二长生引月令、配偶星引夫妻宫、合化重气不重质**）；**辅助＝《滴天髓》（天干专论/十干体象 + 气势/衰旺/源流/通关）+《拦江网》（现行《穷通宝鉴》题名系统；**用神参考**）两条独立线**；**其余从属**。流程：巾箱主读 → 滴天髓校验 → 拦江网（用神参考）→ 从属参照 → 分歧账本 → 实战案例/反馈校验。**实战为验，巾箱主断，古籍校真；三条轴分开走，分歧留账本。** 巾箱 11 册是 2005 整理本（不称明代古法）；“做功”是盲派实战层核心词（11 册古书文本当前语料 0 次，不冒充古书原文）；“做功为优先”≠“制财源=得财”；“古籍优先”是文献轴（原文>古注>现代注>今译），不是让“更早”推翻主断法脉。
- **AI 互校**：`knowledge/curated/bazi/ai_cross_review.md`（ChatGPT × Gemini × 组长两轮互校摘要与裁决）；用户 2026-12-28 补充（实战/做功/月令/用神参考/天干/引字/合化气）为最高优先，已写入 v2.1。
- **巾箱细则**：`knowledge/curated/bazi/jinxiang_zonggang.md`（字碰字、六亲、戊部辰月/申月/酉月诀与实例、丙申运重读）。
- **实战要点**：`knowledge/curated/bazi/bazi_shizhan_yaodian.md`（字碰字/做功/十二长生/十神组合/六亲/神煞/应期/一字一太极；含 61–67 讲增补的百变六亲、天罗地网、亡神劫煞、红鸾天喜/红艳/桃花、将军箭、孤鸾/孤寡、天乙贵人与案例示范）+ 纪要正文 `knowledge/extracted/bazi/bifa/`（67 讲，现代实战操作层，非古籍；与书冲突以书为准，记分歧账本）。
- **重点：十二长生引字×做功×神煞**：`knowledge/curated/bazi/yinzifa_zuogong_shiershengzhang.md`——十干十二长生表/状态义；**财星在月上→引年/月/日/时四宫**；财星×神煞、财星×做功、操作模板与课程示例；是“灵活用法”的主入口。
- **实战案例库（2026-12-31）**：`knowledge/curated/bazi/cases/`（`README.md` 索引；3 个命例、1 组合盘、`shizhan_jiaoyan.md` 实战校验札记）；经分享者同意；先断—后验—校准；2027+ 窗口待验；可通则回写总则/技能。
- **六爻断法总纲 v1.0（2026-12-31，先读）**：`knowledge/curated/liuyao/liuyao_method_hierarchy.md` —— **心源主读**：以云飛（张贞一）《六爻心源》（2024，现代教学著作，非古籍）为核心，三象合一（卦象/爻象/辞象）、先格局/验卦/找切入点再取用（Step 1 只做显性扫描，不下吉凶；Step 2 锁用神；Step 3 病药）、病药定吉凶、旺衰定程度、组合取象、应期推步/直告；**王虎应现代实战补足**（理象、取用变体、分类占、墓库、十二长生、增删评释）；**古籍/周易校辞**（《增删卜易》/`liuyao_cast` 原句）；**三条轴分开、分歧留账、实战验真**。
- **心源核心/王虎应实战/古籍互校**：`knowledge/curated/liuyao/liuyaoxinuan_core.md`（带 PDF 页原文；含先格局与 p.65/p.97 内部张力、三象局限、推步不可复现、身命自降、六亲类象冲突）；`wanghuying_shizhan.md`（理象/取用/墓库/十二长生/太极裂变边界/一卦多断/分类占/应期/化解边界）；`classics_crosscheck.md`（《增删》日破/月破/旬空/两现/墓库/应期互校；旧 classics 校勘）。
- **AI 互校（2026-12-31）**：`knowledge/curated/liuyao/ai_cross_review.md`：Gemini 第一轮独立审稿 + 第二轮修订复核（桌面 App；直接复核被拒后以编辑视角成功）；ChatGPT（`gpt-6-luna`）本轮 TIMEOUT/适配器不可用、未交付（如实记录，不编造）；组长逐条采纳/拒绝/待办。
- **六爻案例/札记（2026-12-31）**：`knowledge/curated/liuyao/cases/`（6 个书载案例：心源 4 + 王虎应 2；索引；`shizhan_jiaoyan.md` 校验札记）；书载案例不是独立统计；本地 `六爻排盘/已反馈卦例` 4 个 TXT 未上传（隐私/授权）。
- **梅花总纲 v1.0（2026-12-31，先读）**：`knowledge/curated/meihua/meihua_method_hierarchy.md` —— 主参考《皇极观物心易》（明李学诗纂，现代整理本；**非通行梅花复刻**，序论明说“与《梅花易数》思路迥异”）；**心易主读**：体用为骨架（p88–89）、十应三要为全术（p94）、卦辞/外应可破体用（p89/p91）；工具按通行梅花体用排盘，周易辞句单列参考；**先天策数/后天轨数/元会运世/测字/字卦并参只校读、未入引擎**。配套：`huangji_guanwu_xinyi_core.md`（原书校读）、`guanwu_shiyin_sanyao.md`（十应三要）、`cases/`（6 书载案例 + 索引）、`shizhan_jiaoyan.md`（校验札记）。
- **梅花案例/校验（2026-12-31）**：`cases/` 6 案（牡丹占、闻声借斧、少年、枝坠、推牛、推鸡）；复算发现体用与卦辞/外应张力、p90 vs p91 的“体克用/用克体”不一致、引《易》节引/异文；均入账；**书载自述，非独立统计**。本轮**未启用外部 AI 互校**，不编造 GPT/Gemini 意见。
- **ASCII 路径（2026-12-28/2026-12-31）**：全书 `extracted_file` 统一为纯 ASCII（`bazi_001.txt`…、`jinxiang_*`、`bifa/bifa_01.txt…`、`liuyao_001.txt…liuyao_048.txt`、`meihua_001.txt`），兼容 Windows `tar.exe` 解包与跨宿主；旧的「编号+中文名」路径仍可通过 `knowledge_read` 自动回退读取。

- 总入口：`knowledge/README.md`；总目录：`knowledge/catalog.md`；分系统校读索引：`knowledge/curated/{daliuren,ziwei,bazi,liuyao,meihua}/README.md`。
- **六爻来源/质量**：`E:/BaiduNetdiskDownload/六爻/六爻心源（云飛）.pdf`（428 页 OCR）+ `【2】王虎应六爻资料全集（48个）/`（实际 47 件：PDF 9、DOC 27、TXT 11）；心源 OCR 形近错字多、未逐页校对；王虎应 DOC/TXT 为整理稿，除 `liuyao_021` 外无可靠 PDF 页；`liuyao_018` 是论坛问答含网友批评；`liuyao_021` 是刘虹言点评本。
- **梅花来源/质量**：`E:/BaiduNetdiskDownload/皇极观物心易.pdf`（193 页，内嵌文本层；现代整理本，非古刻影印）；文本层整体可读但未逐字点校；p88 有缺页；p27/p54/p178 有算术/配卦疑点与整理者按语；**策数/轨数表未校验**。
- **OCR 质量**：现代横排书可读；繁体竖排、古刻本、手稿的 raw OCR 错字/串行较多，**只作检索线索，逐字引用前回看原书页或校读笔记**。详见 `knowledge/README.md`。
- **来源与版权**：`knowledge/` 的 OCR/全文来自研究者自备藏书，原书版权归原作者/出版社所有，仅供研习与检索；若权利人提出异议，请联系删除。插件代码（MIT）与书籍内容版权分开。

### 数据持久化目录说明

- Eta 运行时自动将 `PLUGIN_DATA` 指向 `<etaDataDir>/plugins/data/divination/`（独立于插件代码目录，插件升级或重装时数据完整保留）：
  - `profiles.json`：多人物生辰档案（原子临时文件替换写入）；
  - `history.jsonl`：历次起卦、运限排盘记录与事后应验反馈。
