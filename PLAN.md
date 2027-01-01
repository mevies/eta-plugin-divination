# Eta 独立插件方案：六爻与紫微斗数排盘 + 每日自动化（`eta-plugin-divination`）

> 版本：v1.0（架构与接口冻结版）  
> **2027-01-01 增补**：本文件是早期架构草案，部分工具/系统数量已过时。现行插件为 **0.9.0**：五套体系（八字、六爻、梅花、紫微、大六壬）、9 个 MCP 工具、5 套技能；梅花主参考《皇极观物心易》（现代整理本），工具 `meihua_cast` 只做通行梅花体用排盘 + 原书原文索引，本书先天策数/后天轨数/测字未入引擎。八字盲派实战纪要已续至 67 讲（六亲/神煞/案例），并新增“十二长生引字×做功×神煞”重点文档 `knowledge/curated/bazi/yinzifa_zuogong_shiershengzhang.md`。现行说明以仓库 `README.md`、`AGENTS.md`、`knowledge/curated/meihua/` 为准。  
> 目标目录：`E:\work\eta-plugin-divination`  
> 适用宿主：Eta（兼容 Agent Plugin Spec 1.0.0、Claude Code / Cursor 插件规范）  
> 核心原则：**100% 确定性算法排盘 + 单轮 LLM 结构化解盘 + 零侵入 `eta` 主仓库**

---

## 1. 设计目标与边界

### 1.1 要解决的核心问题
1. **彻底消除大模型心算排盘幻觉**：干支历、节气交节、真太阳时校正、京房纳甲（八宫、世应、六亲、六神、伏神、空亡、月破、暗动）、紫微斗数十二宫安星与四化（本命/大限/流年/流月/流日/流时）全部由纯 TypeScript 确定性引擎计算，严禁 LLM 自行推算任何天干地支或星曜落宫。
2. **与 Eta 现有能力原生闭环**：
   - **聊天即席起卦 / 看盘**：通过 MCP 工具输出结构化排盘 JSON + 预渲染交互式盘面 HTML/SVG，配合 Eta 的 `show_widget` 直接在对话流内展示可点击交互的十二宫命盘与六爻纳甲盘。
   - **每日无人值守自动化（Automations / Routines）**：通过 Eta 的定时 Routine（Prompt 模式拉起 Captain 会话），自动调用本插件 MCP 工具排盘、将完整交互式 HTML 盘面写入当前 Routine 目录并通过 `publish_artifact` 发布，再调用 `report` 推送精炼断语，并用 `handoff` 记录前一日卦象与关键流日引动以便次日复盘或去重。
3. **100% 独立仓库与零外部依赖分发**：代码完全独立于 `E:\work\eta`；通过 `bun build` 将排盘 MCP Server 预打包为单文件 `dist/server.mjs`，用户无需在插件目录手动执行 `npm install`，无论是软链接到 `~/.eta/plugins/divination` 本地热加载、通过 Git URL 一键安装，还是未来迁入 `apps/eta/builtin-plugins/` 均可零改动运行。

### 1.2 本期明确不做（Non-Goals）
- 不修改 `E:\work\eta` 主仓库的 `eta-core`、`eta-server`、`client-contracts` 或客户端原生页面。
- 不依赖任何外部付费排盘云 API（离线可运行，全部生辰隐私数据仅保存在本机 `${PLUGIN_DATA}`）。
- 不做铁板神数、奇门遁甲、大六壬等其他术数（预留引擎模块目录，但不纳入 v1.0 范围）。

---

## 2. Eta 插件机制精确对齐（基于 Eta 源码核验）

为确保插件被 Eta 的 `PluginRegistry`（`apps/eta/src/plugins/registry.ts`）与 `loadPluginPackage`（`apps/daemon/src/plugin-package.ts`）零警告加载，必须严格遵守以下宿主约束：

1. **`plugin.json` Schema 与命名**：
   - `$schema` 必须精确为 `"https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"`。
   - `name` 取 `"divination"`（符合 `/^[a-z0-9.-]+$/`，且与 `mcp.json` 中的 server 名 `"divination"` 一致；按 `sessionServerName("divination", "divination")` 规则，运行时工具前缀自动折叠为干净的 `divination` 而非 `divination-divination`）。
   - Eta 扩展字段放在 `extensions["tech.0xfe.eta"]` 下，仅使用合法键 `config`、`mcp`、`requires`。
2. **配置表单（`extensions["tech.0xfe.eta"].config`）约束**：
   - 字段类型仅支持 `string`、`number`、`boolean`、`select`（来自 `packages/client-contracts/src/plugin-fields.ts`）。
   - 字符串 `pattern` 由宿主通过 `re2js`（线性时间 RE2 引擎）校验，**严禁使用正向/反向预查（lookaround）或反向引用**。
   - 非机密字段默认 `agent: "read"`，既可通过 `mcp` 绑定注入 stdio 进程环境变量，也可由 Agent 调用 `get_plugin_config` 读取。
3. **`mcp.json` 启动与持久目录注入**：
   - `$schema` 必须精确为 `"https://agent-plugins.org/schemas/1.0.0/mcp.schema.json"`。
   - `type: "stdio"`，`command` 必须是单个裸可执行文件名（如 `"node"` 或 `"bun"`）或 `./` 相对路径。考虑到跨机器通用性，`dist/server.mjs` 采用标准 ESM 构建（兼容 Node.js >= 20 与 Bun），`command` 设为 `"node"`，`args` 设为 `["${PLUGIN_ROOT}/dist/server.mjs"]`（Node 与 Bun 均可直接运行，且不要求目标机器必装 Bun；若本机只装了 Bun 也可在文档提供一键切换）。
   - 注意：`resolveStdio`（`apps/daemon/src/plugin-launch.ts:440-441`）**会自动向 stdio 进程注入 `PLUGIN_ROOT` 和 `PLUGIN_DATA` 环境变量**，且 `mcp.json` 的 `env` 严禁手动声明保留字 `PLUGIN_ROOT` / `PLUGIN_DATA`（否则触发 `RESERVED_ENV` 校验被跳过）。
   - `${PLUGIN_DATA}` 指向 `<etaDataDir>/plugins/data/divination/`，插件升级或重装时持久化保留。

---

## 3. 目录结构规划

```text
E:\work\eta-plugin-divination/
├── plugin.json                     # Agent Plugin 1.0.0 清单 + Eta 可视化配置表单定义
├── mcp.json                        # stdio MCP Server 声明（零保留字冲突）
├── package.json                    # 开发与打包脚本（依赖 iztro, lunar-javascript, @modelcontextprotocol/sdk, zod）
├── tsconfig.json                   # TypeScript 严格模式配置
├── PLAN.md                         # 本架构与实现方案文档
├── README.md                       # 安装、配置、日常对话与每日自动化配置指南
├── dist/
│   └── server.mjs                  # 预打包单文件产生物（提交至 Git，确保 Git URL 安装即开即用）
├── src/
│   ├── server.ts                   # MCP Server 入口（注册 4 个核心工具 + 参数校验 + 错误边界）
│   ├── config.ts                   # 读取环境变量（默认生辰、经度、派系）与 PLUGIN_DATA 目录初始化
│   ├── engines/
│   │   ├── solar-time.ts           # 真太阳时校正（均时差 Equation of Time + 地理经度时差 + 早晚子时切分）
│   │   ├── liuyao/
│   │   │   ├── index.ts            # 六爻主入口：支持 4 种起卦方式 + 完整装卦结果输出
│   │   │   ├── cast.ts             # 起卦器：crypto 三枚铜钱仿真(1:3:3:1)、时间起卦、数字起卦、指定六爻值(6/7/8/9)
│   │   │   ├── najia.ts            # 京房纳甲表：64 卦八宫归属、世应、内外卦纳干支、浑天甲子、六亲、伏神计算
│   │   │   └── relations.ts        # 神煞与生克辅助标记：旬空、月建旺相休囚、月破、日辰冲合、暗动、进退神、化回头生克/墓绝、六神
│   │   └── ziwei/
│   │       ├── index.ts            # 紫微主入口：封装 iztro + 真太阳时转换 + 本命/大限/流年/流月/流日/流时结构化提取
│   │       └── transit.ts          # 运限聚焦提取器：自动抽取出当日「流日命宫三方四正」「四化引动链（自化/冲照）」摘要减少 Token 噪音
│   ├── store/
│   │   ├── profiles.ts             # ${PLUGIN_DATA}/profiles.json：多人物生辰档案原子读写（"self", 家人/朋友标签）
│   │   └── history.ts              # ${PLUGIN_DATA}/history.jsonl：历史起卦与每日运势记录、断语摘要与事后应验反馈（feedback）
│   └── render/
│       ├── theme.ts                # 遵循 Eta DESIGN.md 的盘面设计变量（直角 0px、紧凑网格、深浅色自适应 CSS 变量）
│       ├── liuyao-html.ts          # 生成六爻盘面：1) show_widget 用的 <60KB HTML 片段；2) publish_artifact 用的独立完整 index.html
│       ├── ziwei-html.ts           # 生成紫微十二宫交互式盘面（支持点击宫位高亮三方四正、切换本命/大限/流年/流日四化叠宫）
│       └── text-summary.ts         # 紧凑纯文本盘面（供微信/Telegram/Discord 等外部 IM 渠道及 LLM 阅读）
├── skills/
│   ├── liuyao-reading/
│   │   └── SKILL.md                # 六爻断卦规程：取用神、看世应、辨动变、月日建与空破实断法 + Widget/Artifact 调用规范
│   └── ziwei-reading/
│       └── SKILL.md                # 紫微解盘规程：格局识别、本命体与流运用、三方四正与流日四化引动断法 + 每日自动化模板
├── agents/
│   └── diviner.md                  # 专属插件 Agent 模板：「玄枢 · 命理与卜筮顾问」（理性克制、重法度、不恐吓、给可执行建议）
└── test/
    ├── solar-time.test.ts          # 真太阳时与早晚子时跨日边界测试
    ├── liuyao-najia.test.ts        # 64 卦八宫、世应、纳甲、伏神、旬空、六神对标《卜筮正宗》黄金样例验证
    ├── ziwei.test.ts               # iztro 排盘、闰月处理、流日运限提取测试
    └── mcp-smoke.test.ts           # MCP stdio 协议端到端握手与工具调用回归测试
```

---

## 4. 清单与配置契约

### 4.1 `plugin.json` 设计
在 Eta 的 **设置 -> 插件 -> divination** 页面自动渲染用户默认档案与排盘偏好表单：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "divination",
  "version": "0.1.0",
  "description": "确定性六爻京房纳甲与紫微斗数排盘插件，支持真太阳时、多人物档案、交互式命盘与每日运势自动化。",
  "keywords": ["liuyao", "ziwei", "iching", "astrology", "automation"],
  "extensions": {
    "tech.0xfe.eta": {
      "requires": ["node"],
      "config": {
        "default_birth_date": {
          "type": "string",
          "title": "默认出生日期（公历）",
          "description": "格式 YYYY-MM-DD，例如 1995-08-16。用作未指定人物档案时的默认命主（self）。",
          "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
          "required": false
        },
        "default_birth_time": {
          "type": "string",
          "title": "默认出生时间（24小时制）",
          "description": "格式 HH:MM，例如 14:35。结合出生地经度自动换算真太阳时时辰。",
          "pattern": "^[0-2][0-9]:[0-5][0-9]$",
          "required": false
        },
        "default_gender": {
          "type": "select",
          "title": "默认性别",
          "description": "用于紫微斗数阴阳男女顺逆起大限。",
          "options": [
            { "value": "male", "label": "男（乾造）" },
            { "value": "female", "label": "女（坤造）" }
          ],
          "default": "male"
        },
        "default_longitude": {
          "type": "number",
          "title": "默认出生地经度（东经为正）",
          "description": "用于真太阳时校正。东八区标准经线为 120（如北京 116.4，上海 121.5，成都 104.1，乌鲁木齐 87.6）。",
          "min": -180,
          "max": 180,
          "default": 120
        },
        "use_true_solar_time": {
          "type": "boolean",
          "title": "启用真太阳时排盘",
          "description": "开启后按出生地经度与当日均时差（Equation of Time）校正出生钟表时间。",
          "default": true
        },
        "zi_hour_mode": {
          "type": "select",
          "title": "早晚子时切分方式（23:00–00:00）",
          "description": "分早晚子时：23:00-23:59 日柱算当天、时柱算子时；子正换日：23:00 起直接算次日早子时。",
          "options": [
            { "value": "split", "label": "区分早晚子时（23:00 仍归当日，推荐）" },
            { "value": "next_day", "label": "23:00 统一归入次日子时" }
          ],
          "default": "split"
        },
        "ziwei_algorithm": {
          "type": "select",
          "title": "紫微斗数安星流派",
          "description": "对应 iztro 的安星与四化表设定（默认中州/三合通用派系）。",
          "options": [
            { "value": "default", "label": "三合通用（通行版）" },
            { "value": "zhongzhou", "label": "中州派安星设定" }
          ],
          "default": "default"
        }
      },
      "mcp": {
        "divination": {
          "env": {
            "DIVINATION_DEFAULT_BIRTH_DATE": "default_birth_date",
            "DIVINATION_DEFAULT_BIRTH_TIME": "default_birth_time",
            "DIVINATION_DEFAULT_GENDER": "default_gender",
            "DIVINATION_DEFAULT_LONGITUDE": "default_longitude",
            "DIVINATION_USE_TRUE_SOLAR_TIME": "use_true_solar_time",
            "DIVINATION_ZI_HOUR_MODE": "zi_hour_mode",
            "DIVINATION_ZIWEI_ALGORITHM": "ziwei_algorithm"
          }
        }
      }
    }
  }
}
```

### 4.2 `mcp.json` 设计

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "divination": {
      "type": "stdio",
      "command": "node",
      "args": ["${PLUGIN_ROOT}/dist/server.mjs"]
    }
  }
}
```

---

## 5. 核心算法引擎设计（100% 确定性）

### 5.1 真太阳时与历法底座（`solar-time.ts`）
1. **经度地方平太阳时修正**：
   $$\Delta t_{\text{lon}} = (\lambda - \lambda_{\text{tz}}) \times 4\text{ 分钟/度}$$
   其中中国标准时间（UTC+8）基准经度 $\lambda_{\text{tz}} = 120^\circ\text{E}$。
2. **均时差修正（Equation of Time, EoT）**：
   采用 Spencer (1971) / NOAA 天文级傅里叶级数近似（误差 < 20 秒），按公历年内日序角 $\Gamma$ 计算真太阳时与平太阳时之差（全年波动范围约 $-14.2$ 至 $+16.4$ 分钟），避免仅算经度不算均时差导致交时辰边界（如 10:58 / 22:55）排错时辰。
3. **早晚子时处理**：
   - `split`（默认）：23:00–23:59 日柱保持当日，时辰取晚子时（紫微斗数按当日排日系星、子时安命身）；00:00–00:59 为次日早子时。
   - `next_day`：23:00 起直接将公历日期 +1 天后按 00:00 早子时排盘。

### 5.2 六爻京房纳甲引擎（`src/engines/liuyao/`）
采用 `lunar-javascript` 提供精确到分钟的交节气四柱干支（月建严格按节气如立春、惊蛰切换，绝不按农历初一切换；日辰以子初换日），自研纯 TS 纳甲模块：
1. **起卦器（`cast.ts`）支持 4 种模式**：
   - `coin_random`（默认，供日常即席起卦与每日自动化日家卦使用）：调用 Web Crypto `crypto.getRandomValues(new Uint8Array(6))`，每爻独立取低 3 bit 模拟三枚铜钱正反（字=2、背=3，三枚之和为 `6=老阴, 7=少阳, 8=少阴, 9=老阳`）。**严格保证数学概率分布为 `P(6)=1/8, P(7)=3/8, P(8)=3/8, P(9)=1/8`**（避免错误使用 `randInt(6,9)` 均匀分布导致动爻率从 25% 暴涨至 50%，也避免按固定 Cron 时间起卦导致每天同一时刻卦象规律重复）。
   - `manual_lines`：用户线下真摇铜钱后传入长度为 6 的数组（自初爻至上爻，元素为 `6 | 7 | 8 | 9`）。
   - `numbers`：报数起卦（2 个或 3 个正整数，上卦 `%8`、下卦 `%8`、动爻 `%6`）。
   - `datetime`：传统梅花/时间起卦（农历年支数+月+日取上卦，加时支数取下卦与动爻）。
2. **纳甲与八宫（`najia.ts`）**：
   - 八经卦纳干支（乾内甲外壬、坤内乙外癸、震庚、巽辛、坎戊、离己、艮丙、兑丁）。
   - 寻宫与世应算法（纯卦上世、一世至五世、游魂四世、归魂三世），由本宫五行定六亲（父母、兄弟、子孙、妻财、官鬼）。
   - **伏神自动挂载**：当本卦与变卦中缺失某类六亲时，自动从本宫首卦（八纯卦）对应爻位提取伏神干支与六亲，并标注「飞神生克伏神」关系。
3. **日辰月建神煞与动变关系预计算（`relations.ts`）**：
   - 六神排布（按日干：甲乙起青龙、丙丁起朱雀、戊起勾陈、己起腾蛇、庚辛起白虎、壬癸起玄武）。
   - 旬空（按日柱计空亡二支，并标记真空/假空提示：旺相或动爻逢空为待冲填实）。
   - 硬核生克标签预标注（直接喂给 LLM，防止 LLM 搞混地支六冲六合）：
     - 每爻相对月建：旺/相/休/囚/死、**月破**（与月建六冲）、月合；
     - 每爻相对日辰：日生、日克、日冲（旺相静爻逢日冲直接标为**暗动**，休囚静爻逢日冲标为**日破**）、日合绊；
     - 动爻对变爻：**化回头生**、**化回头克**、**化进神**（寅化卯、申化酉、丑化辰、未化戌）、**化退神**、**化墓**、**化绝**、**化反吟/伏吟**、**六冲卦/六合卦**。

### 5.3 紫微斗数引擎（`src/engines/ziwei/`）
基于成熟开源引擎 `iztro` 封装，并做两层增强：
1. **输入标准化与闰月容错**：公历输入自动处理真太阳时偏移与跨日，农历输入显式支持 `isLeapMonth`（闰月按通行上下半月或全归下月选项）。
2. **运限三方四正聚焦提取（`transit.ts`）**：
   - 原始十二宫全量 JSON 信息密度极大，若把本命+大限+流年+流月+流日全部星曜直接丢给 LLM，容易分散注意力。
   - `ziwei_chart` 工具除返回完整十二宫结构外，自动生成一个 `focusSummary` 字段：
     - **流日/流年命宫及其三方四正**（命宫、迁移宫、财帛宫、官禄宫）的主星、辅煞与庙旺落陷；
     - **四化叠宫引动链**：例如「流日天干某 -> 引动某星化禄/化忌 -> 落入本命某宫 / 大限某宫 -> 冲照对宫某宫」；
     - 关键格局命中检测（紫府同宫、机月同梁、杀破狼、日月并明、火贪/铃贪、禄马交驰、羊陀夹忌等）。

---

## 6. MCP 工具接口契约（4 个核心 Tool）

### 6.1 `liuyao_cast` —— 六爻起卦与京房纳甲排盘
- **输入参数**：
  - `question` (`string`, 必填)：所测事项（每日自动化固定传 `"今日日运与行事宜忌（日家卦）"`）。
  - `method` (`"coin_random" | "manual_lines" | "numbers" | "datetime"`, 默认 `"coin_random"`)。
  - `lines` (`number[]`, 可选)：`method="manual_lines"` 时必填，长度 6，初爻到上爻取 `6|7|8|9`。
  - `numbers` (`number[]`, 可选)：`method="numbers"` 时必填，2~3 个正整数。
  - `castTime` (`string`, 可选)：ISO 时间字符串，默认当前系统时间（供排四柱月建日辰）。
  - `saveHistory` (`boolean`, 默认 `true`)：是否自动写入 `${PLUGIN_DATA}/history.jsonl`。
  - `artifactHtmlPath` (`string`, 可选)：若传入路径（如在 Routine 中传入 `"./artifact/index.html"`），工具直接把完整独立 HTML 盘面写入该路径，方便下一步直接调用 `publish_artifact({ path: "artifact", title: ... })`，省去 LLM 手拼大段 HTML 的 Token 开销与截断风险。
- **返回结构**：
  - `recordId`：历史存档 ID；
  - `fourPillars`：起卦时刻四柱干支、节气、旬空、月建、日辰；
  - `primaryHexagram` / `changedHexagram`：本卦与之卦名、卦辞、八宫归属、六冲/六合/游魂/归魂标记；
  - `lines[6]`：初爻至上爻完整纳甲、六亲、六神、世应、伏神、动静、变爻及预计算生克标签（暗动/月破/回头生克/进退神/空亡）；
  - `plainTextBoard`：排版整齐的纯文本纳甲盘（适合直接放入聊天或外部 IM 推送）；
  - `widgetHtml`：严格小于 30KB、符合 Eta `DESIGN.md` 样式变量的交互式 HTML 片段（可直接传给 `show_widget`）。

### 6.2 `ziwei_chart` —— 紫微斗数本命与运限排盘
- **输入参数**：
  - `profileId` (`string`, 默认 `"self"`)：读取已保存的人物档案；若未建档则回退读取 `plugin.json` 中的默认生辰配置。
  - `birth` (`object`, 可选)：临时看盘直接传 `{ solarDate: "YYYY-MM-DD", time: "HH:MM", gender: "male"|"female", longitude?: number, name?: string }`（优先级高于 `profileId`）。
  - `targetDate` (`string`, 可选)：运限目标时间（格式 `YYYY-MM-DD` 或 `YYYY-MM-DD HH:MM`，默认当前时间）。
  - `scope` (`"natal" | "yearly" | "monthly" | "daily" | "hourly"`, 默认 `"daily"`)：聚焦提取的运限层级。
  - `artifactHtmlPath` (`string`, 可选)：同上，支持一键在指定目录写出完整交互式十二宫 HTML 静态站点。
- **返回结构**：
  - `astrolabeMeta`：命主信息、钟表时间 vs 真太阳时对照、四柱、命局（水二局~火六局）、命主星、身主星、身宫所在；
  - `palaces[12]`：十二宫完整主星（含亮度庙旺得利平不陷）、辅佐煞杂曜、长生十二神、博士十二神、大限区间；
  - `transit`：大限、流年、流月、流日（及可选流时）四化星曜、流曜与命迁财官叠宫映射；
  - `focusSummary`：预提炼的当日/当年三方四正重点与四化引动链；
  - `plainTextBoard`：紧凑文本摘要盘；
  - `widgetHtml`：十二宫中式方盘交互 HTML 片段（点击任意宫位高亮三方四正连线与四化飞星标签，供 `show_widget` 直接渲染）。

### 6.3 `divination_profiles` —— 生辰档案管理
- **输入参数**：`action: "list" | "upsert" | "get" | "delete"`，以及档案字段（`id`, `name`, `solarDate`, `time`, `gender`, `longitude`, `city`, `notes`）。
- **用途**：支持同时维护 `"self"`（自己）、家人或朋友的多份档案，不同每日自动化 Routine 可分别指定不同 `profileId`，互不覆盖。

### 6.4 `divination_history` —— 历史卦例查询与应验反馈
- **输入参数**：`action: "list" | "get" | "record_feedback"`，支持按日期/关键词检索历史卦象，或对某次 `recordId` 补充实际应验结果（`feedback`），便于日后复盘断卦准确度。

---

## 7. 视觉盘面设计规范（对齐 Eta `DESIGN.md`）

生成的 `widgetHtml`（用于对话内 `show_widget`）与独立 Artifact HTML（用于定时任务 `publish_artifact`）严格遵循 Eta 审美规范：
1. **几何与排版**：全局 `border-radius: 0px`（直角网格），紧凑仪表盘式信息密度，等宽数字与干支对齐，正文字体继承 `Geist` / 系统无衬线字体，关键卦画与星曜采用高对比语义色但克制不花哨。
2. **深浅色自适应**：在 `show_widget` 中优先使用宿主 CSS 变量（`var(--background)`, `var(--foreground)`, `var(--muted)`, `var(--border)`）并提供独立打开时的 fallback 变量；动效过渡统一 `60ms linear`。
3. **沙盒兼容（重要）**：根据 Eta `publish_artifact` 沙盒规范，Artifact 页面内**不使用** `localStorage`、`IndexedDB`、`cookies` 或外部 CDN 请求，所有排盘 JSON 数据与 SVG/交互脚本全部内联在单页 `index.html` 中，离线秒开。
4. **交互能力**：
   - **紫微十二宫盘**：标准 4x4 外框十二宫 + 中宫命主信息摘要；顶部支持一键切换「本命 / 大限 / 流年 / 流日」叠宫视角；点击任一宫位自动绘制本宫（实框）、对宫（冲照线）与三合宫（财帛/官禄三角高亮），四化（禄、权、科、忌）以直角微标区分层级。
   - **六爻纳甲盘**：清晰绘制阴阳爻（`━━━━━` / `━━ ━━`）、老阳（`○`）老阴（`×`）动爻高亮、左右并列本卦与变卦、伏神折叠展开行，以及顶部日辰月建神煞速查条（暗动、月破、旬空一眼可见）。

---

## 8. 每日自动化（Eta Automations）落地工作流

由于 Eta 的定时 Routine（Prompt 模式）由 **Captain** 在独立目录 `<dataDir>/routines/<routineId>/` 下执行，无需改动 Eta 任何源码即可配置以下两条高价值日常自动化：

### 8.1 前置一键启用步骤
1. 在 Eta **设置 -> 插件** 中启用 `divination` 插件，填写默认出生日期、出生时间、性别与出生地经度。
2. 在插件授权范围中，确认对 **Captain**（以及日常使用的命理 Agent）开启该插件。

### 8.2 自动化模板 A：「每日晨间紫微流日 + 日家六爻早报」
- **触发周期**：每天早上 `08:00`（时区 `Asia/Shanghai`）。
- **Routine Brief（可直接粘贴创建）**：
  ```markdown
  每天早上为我生成今日紫微斗数流日运势与日家六爻行动参考：
  1. 先读取上一次运行的 handoff 笔记（如有），了解昨日关注焦点。
  2. 调用 divination 插件的 ziwei_chart（profileId="self", scope="daily", artifactHtmlPath="./chart-ziwei/index.html"）排今日流日盘。
  3. 调用 liuyao_cast（question="今日日运与行事宜忌（日家卦）", method="coin_random", artifactHtmlPath="./chart-liuyao/index.html"）摇今日日家卦。
  4. 调用 publish_artifact 发布紫微流日交互盘与六爻纳甲盘（或使用合并双盘 HTML）。
  5. 严格依据盘面已标注的四化引动链与六爻用神/动变生克（严禁自行臆测干支），调用 report 输出精炼早报：
     - 【今日总基调】一句话概括流日命迁线与本变卦象契合点；
     - 【今日宜做（顺势）】1-2 条具体可执行建议（如沟通、签约、攻坚、收纳）；
     - 【今日避坑（防微）】1-2 条需留意的时段或人际/财务摩擦点；
     - 【关键时辰提醒】结合旬空填实/冲起或流日四化对应的重点时辰。
  6. 调用 handoff 记录今日卦名、动爻、流日四化重点及待次日观察的事项，然后结束运行。
  ```

### 8.3 自动化模板 B：「节气/月初流月运势详批」（每月 1 日或交节运行）
- 调用 `ziwei_chart({ scope: "monthly" })` 聚焦整月流月命迁财官四化叠宫，配合月运卦给出当月工作节奏与关键节点提示。

---

## 9. 分阶段实施拆解与验收标准

后续开发建议在独立仓库 `E:\work\eta-plugin-divination` 中按 **3 个里程碑（Milestone）** 推进：

### Milestone 1：工程骨架 + 确定性双引擎 + 单元测试（核心底座）
- **交付物**：
  - `package.json`, `tsconfig.json`, `plugin.json`, `mcp.json`；
  - `src/engines/solar-time.ts`（真太阳时 + 均时差 + 早晚子时）；
  - `src/engines/liuyao/*`（4 种起卦、64 卦八宫纳甲、世应、六亲、伏神、六神、旬空月破暗动回头生克全套标签）；
  - `src/engines/ziwei/*`（`iztro` 封装 + 流年/流月/流日运限三方四正与四化引动提取）；
  - `test/*.test.ts` 全量单测。
- **客观验收标准**：
  1. `bun test` 全部通过；
  2. 六爻 64 卦八宫归属、世应位置、浑天甲子纳干支与伏神提取 100% 匹配《卜筮正宗》标准表；
  3. `coin_random` 连续采样 10,000 爻卡方检验符合 `1:3:3:1` 分布；
  4. 真太阳时在东经 104°（成都）、116.4°（北京）、121.5°（上海）及 23:00–00:00 早晚子时边界测试准确无误。

### Milestone 2：持久化存储 + 交互式 HTML 渲染器 + 单文件 MCP 打包
- **交付物**：
  - `src/store/profiles.ts` & `src/store/history.ts`（基于 `PLUGIN_DATA` 的原子文件存储）；
  - `src/render/liuyao-html.ts` & `src/render/ziwei-html.ts` & `src/render/text-summary.ts`；
  - `src/server.ts` MCP Server 完整实现 + `bun build src/server.ts --outfile dist/server.mjs --target node` 打包脚本；
  - `test/mcp-smoke.test.ts` 通过 stdio JSON-RPC 实测 4 个工具调用与 HTML 文件写出。
- **客观验收标准**：
  1. 在无 `node_modules` 的临时目录中仅保留 `plugin.json`, `mcp.json`, `dist/server.mjs`，使用 `node dist/server.mjs` 启动 MCP 握手与 4 个工具调用 100% 成功；
  2. 生成的 `widgetHtml` 体积 < 30KB，独立 `index.html` 在无网络/禁 `localStorage` 沙盒下点击宫位三方四正高亮与运限切换零报错。

### Milestone 3：专业解盘 Skills + 专属 Agent 模板 + Eta 真机挂载联调
- **交付物**：
  - `skills/liuyao-reading/SKILL.md` 与 `skills/ziwei-reading/SKILL.md`（完整传统断法框架、反迷信恐吓守则、`show_widget` 与 Routine `publish_artifact` + `report` 标准动作流）；
  - `agents/diviner.md` 专属命理顾问模板；
  - `README.md`（含软链接到 `~/.eta/plugins/divination` 一键启用命令与两条每日自动化 Brief 模板）。
- **客观验收标准**：
  1. 链接到本机 `~/.eta/plugins/divination` 后，Eta 插件设置页在 2 秒内热识别该插件且 `reports`（错误/警告列表）为空；
  2. 配置表单 7 个字段正常渲染并持久化；
  3. 对话中测试一次六爻起卦与一次紫微流日排盘，`show_widget` 正常画出交互盘面；手动触发一次每日自动化 Routine Run，成功产出 Artifact 卡片与早报通知。
