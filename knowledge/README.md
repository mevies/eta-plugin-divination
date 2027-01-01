# 山医命相卜 · 三书库 + 盲派巾箱 + 六爻心源 + 梅花主参考知识底座（2026-12-31 v3.1）

本目录把三套藏书（`E:/BaiduNetdiskDownload/{大六壬书籍,紫微斗数书籍,四柱八字书籍}`）、《巾箱秘术》11 册（`E:/BaiduNetdiskDownload/巾箱秘术文本/`）、六爻资料 48 件（`E:/BaiduNetdiskDownload/六爻/`：**《六爻心源》1 + 王虎应资料 47**）与梅花主参考《皇极观物心易》1 件（`E:/BaiduNetdiskDownload/皇极观物心易.pdf`）全部 OCR / 抽取、校读，另收现代盲派实战纪要（非古籍），变成**可检索、可回源、可校勘**的知识库；随 `eta-plugin-divination` 插件仓库分发，任何人 clone 仓库后可用 `knowledge_search` / `knowledge_read` 直接调用。

**四柱八字总纲 v2.1**：盲派八字（巾箱秘术）为核心主读（字碰字+做功、月令提纲、引字/十二长生、合化重气）；《滴天髓》（天干专论+气势）+《拦江网》（现行《穷通宝鉴》题名系统；用神参考）为两条独立辅助线；其余从属；实战优先、互校、去芜存真、古籍优先（文献轴）。

**六爻总纲 v1.0（2026-12-31）**：以《六爻心源》（云飛/张贞一，2024；现代教学著作，非古籍）为核心主读——三象合一、先格局/验卦/找切入点再取用、病药定吉凶、旺衰定程度、组合取象、应期推步/直告；王虎应资料 47 件为现代实战补足（理象、取用变体、分类占、墓库、十二长生、增删评释）；《增删卜易》/《周易》辞象为文献与辞象校真；分歧留账、实战验真。

**梅花总纲 v1.0（2026-12-31）**：以《皇极观物心易》（明万历间李学诗纂；现代整理本，兰陵笑笑生乙巳年即 2025 年整理；193 页；**非通行《梅花易数》复刻**，序论明说“与《梅花易数》思路迥异”）为主参考——心易主读：体用为骨架（p88–89）、十应三要为全术（p94）、卦辞/外应可破体用（p89/p91）、观物存诚（p84）；通行梅花体用排盘 + 周易辞句单列参考层；本书独有的先天策数、后天轨数、元会运世、测字只校读、**未入引擎**；分歧留账、书载案例校验。

## 1. 一眼看规模

| 系统 | 藏书（catalog） | 已抽取 | 全文字符 | 说明 | 校读笔记 |
|---|---:|---:|---:|---|---:|
| 大六壬 | 125 件 / 2.27 GB | 125 件（15,785 PDF 页） | ≈813.8 万 | 新收 113 件：100 OCR + 5 文本层 + 8 Word | 4 篇 |
| 紫微斗数 | 93 件 / 1.45 GB | 93 件（11,077 PDF 页） | ≈703.7 万 | 新收 61 件：55 OCR + 1 文本层 + 5 Word | 3 篇 |
| 四柱八字 | 47 件书 / 2.15 GB | 47 件（14,052 PDF 页） | ≈831.9 万 | 三书库 36 件 + **巾箱 11 册**（李君 2005 整理本） | 15 篇（含案例库 6 篇） |
| **六爻** | **48 件 / 105.6 MB** | **48 件（1,733 PDF 页，抽取正文约 405.2 万字）** | **≈405.2 万** | **《六爻心源》1（428 页 OCR）+ 王虎应 47**；OCR 8 件/1,493 页；文本层 2 件/240 页；Word/文本 38 件 | **14 篇（含案例库 8 篇）** |
| **梅花** | **1 件 / 4.3 MB** | **1 件（193 PDF 页，文本层约 14.3 万字）** | **≈14.3 万** | **《皇极观物心易》现代整理本（明李学诗纂；兰陵笑笑生 2025 整理）**；文本层；非古刻影印 | **12 篇（含案例库 7 篇）** |
| **合计** | **314 件 / 6,129.2 MB** | **314 件（42,840 PDF 页）** | **≈2,770.2 万** | **OCR 209 件/39,503 页；文本层 50 件；Word/文本 55 件** | **47 个 md（含八字案例库 6 + 六爻 14 + 梅花 12）** |

> **314/314 书已抽取**，`catalog-only` 为 0。口径：PDF 页数来自源文件；OCR 209 件含三书库 OCR 191 件（36,306 页）+ 巾箱 OCR 10 件（1,704 页）+ **六爻 OCR 8 件（1,493 页）**，共 39,503 页；50 件走 PDF 文本层（三书库 46 + 巾箱丁部 159 页 + 六爻文本层 2 件/240 页 + **《皇极观物心易》1 件/193 页**）；55 件为纯文本/Word 文本（原 17 + 六爻 38）。**《巾箱秘术》11 册（1,863 页，约 140.8 万字符）是八字核心主读文本（李君 2005 整理本，不称古刻本）；`任部.pdf` 文件名有误，内容实为壬部。六爻《六爻心源》是 2024 年现代教学著作（OCR 428 页），王虎应资料为现代实战层；《皇极观物心易》是明李学诗纂、现代整理本（2025），不是古刻影印；均非“古刻本”。**
>
> **另**：`extracted/bazi/bifa/` 收现代盲派实战纪要 **67 讲**（按编号；非古籍，不属 314 件书目录，不计入上表）；要点整理见 `curated/bazi/bazi_shizhan_yaodian.md`。**八字案例库**：`curated/bazi/cases/`（3 个命例 + 1 组合盘 + 索引 + 实战校验札记；经分享者同意；只作实战验证/校准，不作规则来源）。**六爻校读/案例**：`curated/liuyao/`（总则、心源核心、王虎应实战、古籍互校、AI互校；`cases/` 6 个书载案例 + 索引 + 札记）。**梅花校读/案例**：`curated/meihua/`（总则、原书校读、十应三要、校验札记；`cases/` 6 个书载案例 + 索引；本轮未启用外部 AI 互校）。
>
> **OCR 质量必须分层看**：现代横排书（多数白话/图解/注释本）OCR 可读；**繁体竖排、古刻本、手稿、彩印本的 raw OCR 错字、串行、漏字较多，只作检索线索**。逐字引用前回看原书影印页或 `curated/` 校读笔记；详见 `NOTICE.md` 与各系统 README。**OCR 不能替代原书，也不代表已经逐字点校。**

## 2. 目录结构

```text
knowledge/
  README.md                 ← 本文件：总说明、引用纪律、检索、质量分层
  NOTICE.md                 ← 来源、版权与 OCR 质量说明
  catalog.md / catalog.json ← 314 件书的总目录（系统/类别/书名/格式/页数/状态/抽取文件）
  curated/                  ← 经校读的笔记（优先读这里）
    daliuren/  README.md · rngui_core.md · cuiyan_jiuzongmen_bianfei.md · bifafu_100.md
    ziwei/     README.md · geju_conditions_and_critique.md · ziyun_xingqing_index.md
    bazi/      README.md · **bazi_method_hierarchy.md（总则 v2.1，先读）** · **jinxiang_zonggang.md（巾箱细则）** · **bazi_shizhan_yaodian.md（实战要点）** · ai_cross_review.md · ditiansui_chanwei_notes.md · qiongtong_baojian_verification.md · ziping_zhenquan_notes.md
      cases/   README.md · CASE-BAZI-1996-0501.md · CASE-BAZI-1999-0125.md · CASE-BAZI-1999-0907.md · CASE-HEPAN-1996-0501-1999-0125.md · shizhan_jiaoyan.md
    liuyao/    README.md · **liuyao_method_hierarchy.md（总则 v1.0，先读）** · **liuyaoxinuan_core.md（心源核心）** · **wanghuying_shizhan.md（王虎应实战）** · classics_crosscheck.md · ai_cross_review.md
      cases/   README.md · CASE-LIUYAO-XY-001~004.md · CASE-LIUYAO-WH-001~002.md · shizhan_jiaoyan.md
    meihua/    README.md · **meihua_method_hierarchy.md（总则 v1.0，先读）** · **huangji_guanwu_xinyi_core.md（原书校读）** · **guanwu_shiyin_sanyao.md（十应三要）** · shizhan_jiaoyan.md
      cases/   README.md · CASE-MEIHUA-001~006.md
  extracted/                ← 全文/OCR（按系统；PDF 页标记 `=== PDF p.N ===`）
    daliuren/  ... 125 txt
    ziwei/     ... 93 txt
bazi/      ... 47 书 + bifa/（现代盲派实战纪要 67 讲，非古籍，按编号）
    liuyao/    ... 48 txt（liuyao_001 心源 + liuyao_002..048 王虎应；OCR/文本层/Word/文本）
    meihua/    ... 1 txt（meihua_001 皇极观物心易；193 页文本层）
```

- **查书优先用 MCP 工具**：`knowledge_search`（关键词/正则，返回文件、PDF 页、行号、片段）与 `knowledge_read`（按文件+页码读原文/读笔记）。
- **本地开发**：本工作区把 `knowledge/` 通过目录联接挂在 `divination/knowledge/`；GitHub 上就是仓库根 `knowledge/`。本地维护脚本在 `scripts/`（不随插件仓库分发，见第 6 节）。

## 3. 引用纪律：五级证据，不要混用

| 级别 | 来源 | 怎么用 |
|---|---|---|
| **A. 工具确定性原句** | `bazi_chart.classicalNotes`、`ziwei_chart.focusSummary.classicalNotes/patterns[].classicalQuote`、`liuyao_cast` 卦爻辞/classicalNotes、`daliuren_cast` classicalNotes/patterns[].classicalQuote、`meihua_cast` 卦象/zhouyiNotes/bookReferences | 解盘/解课/解卦优先直接引用；必须带出处。梅花 `bookReferences` 是《皇极观物心易》原文索引（带 PDF 页）；`zhouyiNotes` 为《周易》参考层。 |
| **B. 校读笔记** | `knowledge/curated/<system>/*.md`、`skills/<system>-reading/references/library.md` | 可直接引「原文块」；必须带书名+PDF 页；「白话/要义」只能作转述。六爻：`curated/liuyao/`；心源页码=PDF 页；王虎应除 `liuyao_021` 外无页，引篇名/小节。梅花：`curated/meihua/`；整理本 PDF 页；`curated/meihua/cases/` 为书载案例（作者自述）。 |
| **C. 全文/OCR 语料** | `knowledge/extracted/<system>/*.txt` | 用来查上下文、案例、异说；**逐字引用前回查原书页**；OCR 本可能错字/页眉混入；竖排/古本只作线索。 |
| **D. 目录/书目信息** | `catalog.md` / `catalog.json` | 证明“有这本书/该查哪本/源文件在哪”；不能当内容引用。 |
| **E. 实战案例/反馈** | `curated/bazi/cases/`、`curated/liuyao/cases/`、`curated/meihua/cases/`（书载案例/索引/札记） | 可复核的应验/未应/条件缺项；实战验证轴的直接证据 | 先断—后验—校准；标已验/未验/修正；书载与独立反馈分开；不做事前神断证明；孤例不升格；重语转译；脱敏引用 |

**三条硬规则：**

1. **不要把现代注家的观点标成古籍原文**：王亭之/紫云/大德山人/徐乐吾/方成竹/孙正治的现代论述，标明作者与书名。现代实战纪要（`extracted/bazi/bifa/`）标 `[实战层]`，不冒充任何古籍。
2. **不要把 OCR 的今译当古文**：`《滴天髓阐微》` 有原文/原注/任氏曰/今译四层；引原文只用「原文」层；现代白话译本（如《滴天髓征义》《渊海子平》白话全译）本身是今注今译。
3. **旧版 `classics.md` 的“原句”若与本库冲突，以本库/原书为准**。本次已发现并纠正若干旧引文；详见各系统 README 与 `references/library.md`。

## 4. 本次已发现并处理的校勘点

- **大六壬**
  - 「占断八门（先锋/值事/外事/内事/发端/移易/归计/变体）」**不是《壬归》原文**；本库《壬归》为郭子晟本、于公校译，卷目是开篇/易简例约/谋望/婚姻/农事/出行/三才，没有该段。已降级为“通行口诀（出处待考）”。
  - 九宗门原文改用《六壬粹言》p.16–21；毕法 50 偶句全录并纠正「三传递克众人欺」→「三传**互克**众人欺」；旧版若干“毕法名句”非原赋。
  - 默认配置（中气换将、甲戊庚牛羊、归家计克）与《六壬粹言·辨非十则》对照记录；行年、五行生墓、土墓等异说已列。
  - 工具同步：`daliuren_cast.classicalNotes`、`patterns[].classicalSource` 与交互式盘面中的未核对旧引文统一后缀「（通行整理，非原文逐字）」；旧误归的“八门总纲”已替换为《壬归》校译释论 p.19“日课为主、辰课为彼”原句。引用带该后缀的句子时，不得写成「《大六壬指南》云」。
- **紫微斗数**
  - 格局要按条件成立（《紫微斗数精成》p.58–63）：紫府同宫须寅申坐命+左右魁钺+无煞；机月同梁须四星会齐；羊陀夹忌须夹化忌且限年引动。
  - 王亭之对「紫府同宫不一定福厚」「日月并明过份牵强」「杀破狼三曜性格不同」「机月同梁作吏人」的现代重估；旧版把格局古歌当无条件断语，需降级为“条件格/倾向”。
- **四柱八字**
  - 《滴天髓》「寒暖燥湿」原文纠错：旧「天道有寒暖，地道有燥湿，人道有动静」→「天道有寒暖，发育万物，人道行之，不可过也。地道有燥湿，生成品汇，人道得之，不可偏也。」（《滴天髓阐微》p.177/179；`bazi_chart` 已同步）
  - 取用四法 → **五法**（扶抑、病药、调候、专旺、通关）；补《子平真诠》成败救应、相神；补《滴天髓阐微》衰旺/中和/月令/生时/源流/通关等任注原文。
  - 《穷通宝鉴》调候表**抽查四条**一致；全表 120 条仍未逐条点校，继续标“速查参考”。
  - **《巾箱秘术》11 册入核心（2026-12-28）**：以「日柱×月令诀言 → 年/月干/时字碰字 → 六亲对应字 → 岁运加字」为主读骨架；巾箱明说「无需分析日元旺衰」「字碰字」；当前 11 册语料未检出「做功」；戊部辰月诀「金重亢龙财富足 / 仕途玄武青龙出 / 辰戌往来不义人 / 口无遮拦言不真」、申月诀「水猿遇戊福源真 / 参毕庚辛不宜多 / 名利翼轸柳星见 / 刑伤血光必见凶」已对原页（PDF p.38、p.44）。**李君 2005 年整理本（甲部序 p.3–5、p.115），不称明代古法/古刻本。** 细则 `curated/bazi/jinxiang_zonggang.md`。
  - **断法总纲 v2.1（2026-12-28 晚）**：`curated/bazi/bazi_method_hierarchy.md`——**实战优先；核心＝盲派八字（巾箱秘术）：字碰字+做功为优先、月令为提纲、十二长生引月令、配偶星引夫妻宫、合化重气不重质；辅助＝《滴天髓》（天干专论+气势）+《拦江网》（现行《穷通宝鉴》题名系统；用神参考）两条独立线；其余从属**；方法轴/文献轴/实战验证轴三轴分开；分歧账本；去芜存真验收。**用户 2026-12-28 补充为最高优先；“做功”是盲派实战层核心词（11 册古书文本当前语料 0 次，不冒充古书原文）。** 现行《穷通宝鉴》p.4/6/8/13 述题名沿革与合并《造化元钥》正文/徐氏两次注文；未逐版校定，作工作假说。
  - **AI 互校（2026-12-28 晚）**：ChatGPT 初稿/二轮 + Gemini 初稿/二轮，组长裁决；进仓库摘要 `curated/bazi/ai_cross_review.md`。用户补充覆盖：做功入核心实战层、拦江网作用神参考、滴天髓论天干、十二长生/引字、实战验证轴。
  - **盲派实战纪要入库（2026-12-28 晚；2027-01-01 续至 67 讲）**：`curated/bazi/bazi_shizhan_yaodian.md` 为按主题整理的实战要点；`curated/bazi/yinzifa_zuogong_shiershengzhang.md` 为“十二长生引字×做功×神煞”重点文档；纪要正文 `extracted/bazi/bifa/`（67 讲）；**现代实战操作层，不是古籍**；与巾箱书冲突时以书为准，记分歧账本。2027-01-01 增补：六亲断法之二（百变六亲/暗引）、神煞详解一至五（天罗地网/亡神劫煞/红鸾天喜/红艳/桃花/将军箭/孤鸾/孤寡/天乙贵人）、案例详解之二十五；要点新增第十五至十七节。
  - **实战案例库入库（2026-12-31）**：`curated/bazi/cases/`（3 个命例 + 1 组合盘 + 索引 + `shizhan_jiaoyan.md` 校验札记）；经分享者同意；先断—后验—校准；2027+ 窗口待验；通则写入札记后再回写总则/技能。
- **六爻（2026-12-31 新增）**
  - **48 件入库**：`liuyao_001`《六爻心源》（云飛/张贞一，2024；428 页 OCR）+ 王虎应 47 件（PDF 9、DOC 27、TXT 11）；OCR 8 件/1,493 页、文本层 2 件/240 页、Word/文本 38 件；1,733 PDF 页、约 405.2 万字。
  - **总则 v1.0**：`curated/liuyao/liuyao_method_hierarchy.md`——**心源主读（三象合一、先格局/验卦/找切入点再取用、病药定吉凶、旺衰定程度、组合取象、应期推步/直告）；王虎应现代实战补足；《增删卜易》/《周易》辞象校真；三条轴（方法/文献/实战）分开，分歧留账。**
  - **关键校勘/分歧**：心源明确反对“先取用神”、无日破/日冲皆暗动（《增删》有日破）、批评传统应期（主张推步/直告）、反对化解转运（王虎应趋避只作风险/环境/行为调整）、主张摇卦（工具时间/报数注明方便法）；墓库心源更严（月不论墓等），王虎应墓象作细节。均已入 `liuyaoxinuan_core.md`/`classics_crosscheck.md`/总则 §十一。
  - **AI 互校**：ChatGPT × Gemini × 组长，摘要 `curated/liuyao/ai_cross_review.md`。
  - **案例/札记**：`curated/liuyao/cases/`（6 个书载案例：心源 4 + 王虎应 2；索引；`shizhan_jiaoyan.md` 校验札记）；书载案例不是独立统计；本地 4 个 `已反馈卦例` 未上传。
- **梅花（2026-12-31 新增，主参考《皇极观物心易》）**
  - **1 件入库**：`meihua_001`《皇极观物心易》（明万历间李学诗纂；现代整理本，兰陵笑笑生乙巳年即 2025 年整理并序；193 页文本层、约 14.3 万字）。**不是通行《梅花易数》复刻**：序论明说“与《梅花易数》思路迥异”；上卷先天策数、中卷心易体用/内外卦/测字、下卷后天轨数。
  - **总则 v1.0**：`curated/meihua/meihua_method_hierarchy.md`——**心易主读（体用为骨架、十应三要为全术、卦辞/外应可破体用、观物存诚）；通行梅花体用排盘 + 周易参考层；本书策数/轨数/测字只校读、未入引擎；分歧留账。**
  - **关键校勘/分歧**：p90 vs p91 推牛案“体克用/用克体”不一致；少年案体生用（耗）却吉（互变生体+卦辞+方时）；推牛体克用（偏吉）却凶；十应三套名录不统一；原书引《易》有节引/异文（少年、枝坠、推鸡）；p88 缺页、p27/p54/p178 算例存疑。均入 `shizhan_jiaoyan.md`/`huangji_guanwu_xinyi_core.md`。
  - **案例/札记**：`curated/meihua/cases/`（6 个书载案例：牡丹占、闻声借斧、少年、枝坠、推牛、推鸡 + 索引）+ `curated/meihua/shizhan_jiaoyan.md`；书载自述，非独立统计；本轮**未启用外部 AI 互校**。

## 5. 怎么检索

**推荐（任何 clone 了插件仓库的人）**：

```js
knowledge_search({ query: "三传递生", system: "daliuren", limit: 8 })
knowledge_search({ query: "紫府同宫", system: "ziwei", limit: 8 })
knowledge_search({ query: "戊土生于三月", system: "bazi", limit: 8 })
knowledge_read({ file: "extracted/bazi/ditiansui_chanwei_ocr.txt", page: 116 })
knowledge_search({ query: "金重亢龙财富足", system: "bazi", book: "jinxiang_wu" })
knowledge_read({ file: "extracted/bazi/jinxiang_wu.txt", page: 38 })
knowledge_search({ query: "枭神夺食", system: "bazi", book: "bifa", limit: 8 })
knowledge_read({ file: "curated/bazi/bazi_shizhan_yaodian.md" })
knowledge_search({ query: "CASE-BAZI", system: "bazi", limit: 8 })
knowledge_read({ file: "curated/bazi/cases/CASE-BAZI-1996-0501.md" })
knowledge_read({ file: "curated/bazi/bazi_method_hierarchy.md" })
knowledge_search({ query: "三象合一", system: "liuyao", book: "liuyao_001", limit: 5 })
knowledge_read({ file: "extracted/liuyao/liuyao_001.txt", page: 208 })
knowledge_search({ query: "理象", system: "liuyao", book: "liuyao_033" })
knowledge_search({ query: "CASE-LIUYAO", system: "liuyao", limit: 8 })
knowledge_read({ file: "curated/liuyao/liuyao_method_hierarchy.md" })
knowledge_search({ query: "卦为主，用卦为事", system: "meihua", book: "meihua_001", limit: 8 })
knowledge_read({ file: "extracted/meihua/meihua_001.txt", page: 89 })
knowledge_search({ query: "十应", system: "meihua", limit: 8 })
knowledge_search({ query: "CASE-MEIHUA", system: "meihua", limit: 8 })
knowledge_read({ file: "curated/meihua/meihua_method_hierarchy.md" })
```

**本地脚本（工作区根目录）**：

```powershell
$env:PYTHONUTF8='1'
$py = 'C:\Users\kasim\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe'
$kb = 'E:\AI项目文件\山医命相卜\scripts\kb_search.py'

& $py $kb --query "三传递生" --system daliuren --limit 6
& $py $kb --query "紫府同宫" --system ziwei --limit 6
& $py $kb --query "能知衰旺之真机" --system bazi --limit 6
& $py $kb --query "用神专求月令" --book ziping_zhenquan_pingzhu
& $py $kb --query "三象合一" --system liuyao --limit 6
& $py $kb --query "用神两现" --system liuyao --limit 6
& $py $kb --query "体用总诀" --system meihua --limit 6
& $py $kb --query "十应" --system meihua --limit 6
```

输出含：`[文件] p.页 L行号：…snippet…`。也可以直接打开 `extracted/...txt`（页面标记 `=== PDF p.N ===`）。

## 6. 复现 / 维护（仅本地工作区；不随插件仓库分发）

以下脚本位于仓库外的本地工作区 `E:/AI项目文件/山医命相卜/scripts/`，用于维护这份语料；GitHub 用户不需要它们，直接使用 `knowledge_search` / `knowledge_read` 即可。脚本内含本机路径，迁移到其他机器需改 `WS`/`ROOT` 常量。

| 脚本 | 作用 |
|---|---|
| `scripts/kb_full_extract.py` | 全量 199 件待抽取任务：PDF 文本层自动判定 → 文本层抽取或 10 路并行 OCR；支持断点续跑（`--prepare` / `--run --workers N` / `--status`） |
| `scripts/kb_render_ocr.py` | 单本扫描 PDF 渲染 + Windows OCR（zh-Hans-CN）；`--match 书名 --pages all` 可重做单本 |
| `scripts/kb_doc_extract.mjs` | 旧版 `.doc/.docx` 文本抽取（word-extractor） |
| `scripts/kb_extract_embedded.py` | 原有 55 篇中的文本层抽取（历史脚本） |
| `scripts/kb_catalog.py` | 重建 `knowledge/catalog.json` / `catalog.md` |
| `scripts/kb_jinxiang_extract.py` | 《巾箱秘术》11 册抽取（丁部文本层，其余 OCR）；输出 `extracted/bazi/jinxiang_*.txt` |
| `scripts/kb_validate_full.py` | 全量验收：314 件书、页标记、缺失/页数不符/低覆盖清单（`extracted/bazi/bifa/` 纪要另计） |
| `scripts/liuyao_extract.py` | 六爻 48 件抽取：计划/文本层/OCR/清单；OCR 断点续跑（`--stage plan|text|ocr|manifest`；`--id`/`--match`/`--force`） |
| `scripts/meihua_extract.py` | 《皇极观物心易》抽取（193 页文本层；输出 `extracted/meihua/meihua_001.txt` 与 `artifacts/meihua-extract/manifest.json`） |
| `scripts/liuyao_docs.mjs` | 王虎应 27 个 .doc 抽取（word-extractor；含 GBK 文本/RTF 伪装 .doc 处理）；输出 `artifacts/liuyao-extract/doc_text/` |
| `scripts/extract_rtf.ps1` | RTF 伪装 .doc 转文本（Windows RichTextBox，STA） |
| `scripts/kb_search.py` / `kb_page.py` | 本地全文检索/读页（无外部依赖） |
| `scripts/ocr_pages.ps1` | Windows.Media.Ocr（zh-Hans-CN）封装 |
| `scripts/keep_awake.ps1` | 长 OCR 期间阻止系统休眠 |

**全量复跑**：`python scripts/kb_full_extract.py --prepare` → `--run --workers 10`；`node scripts/kb_doc_extract.mjs` 处理 Word；六爻：`python scripts/liuyao_extract.py --stage plan` → `node scripts/liuyao_docs.mjs` → `python scripts/liuyao_extract.py --stage text` → 按 `--id` 分路 `--stage ocr` → `--stage manifest`；梅花：`python scripts/meihua_extract.py`；`python scripts/kb_catalog.py` 重建目录；`python scripts/kb_validate_full.py` 验收。**断点**在 `artifacts/knowledge-update/ocr_parts/` 与 `artifacts/liuyao-extract/`；`--force` 会清掉对应输出重做。

## 7. 覆盖与质量分层（实话实说）

- **覆盖**：314/314 件书均已抽取；PDF 总 42,840 页，其中 OCR 39,503 页（209 件）、文本层 50 件、Word/文本 55 件。所有 314 件书都能在目录中定位到源文件与抽取文本；另 `extracted/bazi/bifa/` 收现代盲派实战纪要（非古籍，不计入 314 书）。
- **梅花专项（2026-12-31）**：1 件（《皇极观物心易》；193 页文本层；约 14.3 万字符）。**现代整理本，非古刻影印**；p88 有缺页；p27/p54/p178 有算术/配卦疑点与整理者按语；策数/轨数表未逐表校验；测字只索引；十应名录不统一。**书载案例 6 个只作方法校验，不是独立统计。**
- **六爻专项（2026-12-31）**：48 件（心源 1 + 王虎应 47）；1,733 PDF 页；OCR 1,493 页（心源 428 + 王虎应 1,065）、文本层 240 页、Word/文本 38 件；抽取正文约 405.2 万字。心源 OCR 形近错字多；王虎应 Word/TXT 为整理稿；`liuyao_023` GBK 文本、`liuyao_027` RTF 已分别处理；`liuyao_018` 是论坛问答汇总含网友批评；`liuyao_021` 是刘虹言点评本。**心源/王虎应书载案例只作方法/验证线索，不是独立统计；医疗/法律/投资以专业意见为准。**
- **巾箱专项**：11 册（10 部 + 李君）1,863 页、约 140.8 万字符；丁部为内嵌文本层（159 页），其余 10 册为两页跨页扫描 OCR；关键诀与关键例已对原页（戊部 p.38/p.44/p.14/p.69/p.24/p.22），其余只作检索线索、未逐字点校。**巾箱不论旺衰、不用「做功」；引用带部+PDF 页，重语转译。**
- **实战纪要**：`extracted/bazi/bifa/`（67 讲；现代盲派实战操作层；非古籍；同音字、断句错误较多，只作检索线索/要点参考；关键句以巾箱诀言/案例为准）。要点整理见 `curated/bazi/bazi_shizhan_yaodian.md`。
- **质量 A：文本层/Word**：原有 40 件 + 新 6 件 PDF 文本层，内容来自出版/电子版可复制文本；13 件 Word（含《紫微斗数精成》Word 全本）为原文文本；质量最高，但仍可能有转换错字。
- **质量 B：现代横排 OCR（可读）**：多数白话/图解/注释本（如《图解六壬大全》《大六壬指南》2013、《滴天髓征义》《协纪辨方书》《紫微斗数精成》网络版、紫云系列等）。可检索、可读，但仍须核对原书页。
- **质量 C：繁体竖排/古本/手稿 raw OCR（仅线索）**：如《六壬粹言》古籍本、《大六壬集应钤》古本（60 卷）、《大六壬断案新编》、《六壬大全》古籍本、《紫微斗数全书》旧版、方外人手稿、紫微斗数秘仪抄本、紫云手稿、部分八字古籍影印。Windows OCR 对竖排和手写常串行/错字，**不能当逐字原文引用**；要用请回看影印页或改用同书的现代排印本/校读笔记。
- **低覆盖文件**：见 `artifacts/knowledge-update/full_validate.json` 的 `low_coverage` / `near_empty_pages`；空白页、纯图页、彩图页可能没有文字。
- **《造化玄钥》**：旧 OCR 仅 9 KB，已重做 51 页 OCR；仍属低质量 raw OCR，**只存目不引用**（具体以重做后文件为准）。
- **知识边界**：本库是**个人研习用检索库**，不是学术点校本；OCR/旧摘录可能有误，重要结论以原书影印页/校读笔记为准。书目与版权说明见 `NOTICE.md`。

## 8. 实战案例库（`curated/bazi/cases/`）

- **定位**：盲派实战“先断—后验—校准”的案例库；与校读笔记、实战纪要配套；**案例是验证集，不是规则来源**。
- **索引**：`curated/bazi/cases/README.md`；3 个命例（`CASE-BAZI-1996-0501`、`CASE-BAZI-1999-0125`、`CASE-BAZI-1999-0907`）、1 组合盘（`CASE-HEPAN-1996-0501-1999-0125`）、校验札记（`shizhan_jiaoyan.md`）。
- **授权**：案例由命主/分享者提供并同意收入公开知识库（2026-12-31）；对外二次引用建议脱敏；当事人要求可撤下。
- **用法**：解盘前查同类盘/同类反馈；解盘后按“反馈 → 逐条校验（应验/未应/条件缺项） → 回填案例 → 可通则入札记 → 再决定是否回写总则/技能”的流程更新。
- **边界**：2027+ 窗口均为待验；孤例不立通则；不做事前神断证明；重语转译；健康/法律/投资以专业意见为准。

## 9. 六爻校读与案例库（`curated/liuyao/`，2026-12-31）

- **定位**：以《六爻心源》（云飛/张贞一，2024；现代教学著作，非古籍）为主读，王虎应资料 47 件为现代实战补足，《增删卜易》/《周易》辞象为文献校真；总则 `curated/liuyao/liuyao_method_hierarchy.md`。
- **核心差异记录**：①心源反对“先取用神”，主张先格局/验卦/找切入点；本库按心源，把王虎应用神答疑作取用后的细化。②心源“无日破、日冲皆暗动”，与《增删》/工具 `isDayBroken` 冲突；工具标签只作传统提示。③心源批评传统应期，主张推步/直告；传统应期作候选窗口。④心源反对化解/转运；王虎应趋避只作现实风险/环境/行为调整。⑤心源主张摇卦、不取时间/报数；工具时间/报数注明方便法。
- **案例**：`cases/` 6 个书载案例（心源 4：三象/先验卦/用神两现/应期直告；王虎应 2：理象/墓库）+ 索引 + `shizhan_jiaoyan.md` 校验札记；**书载案例不是独立统计**；本地 `六爻排盘/已反馈卦例` 4 个 TXT 未上传（隐私/授权）。
- **使用**：`knowledge_search({query:"CASE-LIUYAO", system:"liuyao"})`；`knowledge_read({file:"curated/liuyao/README.md"})`；`knowledge_read({file:"curated/liuyao/liuyaoxinuan_core.md"})`。
- **边界**：OCR 未逐页点校；心源 2024 年著作不称古法；王虎应资料为现代实战层不称古籍；心源引文页码=PDF 页；王虎应除 `liuyao_021` 外无页，标篇名/小节。

## 10. 梅花校读与案例库（`curated/meihua/`，2026-12-31）

- **定位**：以《皇极观物心易》（明李学诗纂；现代整理本，兰陵笑笑生 2025 整理；193 页）为梅花主参考；**不是通行《梅花易数》复刻**；总则 `curated/meihua/meihua_method_hierarchy.md`。
- **分层**：体用为骨架（p88–89）；十应三要为全术（p94）；卦辞协卜/不拘体用/理盛处验之（p89/p91）；先天例不用爻辞、后天例兼用（p42、p90–91）；观物存诚/非义不占（p84）；通行梅花体用排盘做脚手架，周易辞句单列参考层。
- **独有层未入引擎**：先天策数、后天轨数、元会运世、测字、字卦并参；只校读/索引；策数/轨数表 OCR 有残误、未逐表校验；不把工具输出说成策数/轨数。
- **案例**：`cases/` 6 个书载案例（牡丹占、闻声借斧、少年、枝坠、推牛、推鸡）+ 索引 + `shizhan_jiaoyan.md` 校验札记；书载自述，非独立统计；古案含死亡/杀牛/烹鸡叙事，只作文本研究。
- **关键张力**：推牛 p91“用克体”与 p90 定义/六三动“体克用”不一致；少年体生用却吉、推牛体克用却凶；十应三套名录；原书引《易》有节引/异文。均已入账。
- **使用**：`knowledge_search({query:"CASE-MEIHUA", system:"meihua"})`；`knowledge_read({file:"curated/meihua/README.md"})`；`knowledge_read({file:"curated/meihua/meihua_method_hierarchy.md"})`。
- **边界**：现代整理本不称古刻本；整理者注/译文不冒充李学诗原文；本轮未启用外部 AI 互校；不预测寿元/死亡；医疗/法律/投资以专业为准。
