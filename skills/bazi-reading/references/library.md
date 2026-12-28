# 四柱八字扩展知识库（2026-12-28：巾箱总纲 + 三书库血肉）· 使用说明

本插件仓库自带 `knowledge/`（随 GitHub 仓库分发），用 MCP 工具 **`knowledge_search`** / **`knowledge_read`** 调用；本地开发也可用工作区根目录的 `scripts/kb_search.py`。本技能除 `classics.md` 外，补充 **47 件书**（《巾箱秘术》11 册总纲 + 三书库 36 件：11 部核心 OCR + 25 件新扫描本）与 **4 篇校读笔记**。

> **质量提醒**：全量 OCR 同时包含现代横排书与古籍竖排/刻本；Windows OCR 对现代横排书效果较好，对繁体竖排、手稿、古刻本会有较多错字和串行。检索到竖排/古本内容时只能作线索，逐字引用前回看原书页或校读笔记；《造化玄钥》已重做 OCR，但仍须以影印页为准。

## 0. 总纲：先读《巾箱秘术》（`knowledge/curated/bazi/jinxiang_zonggang.md`）

**《巾箱秘术》是脊梁，其他书是血肉。** 用法顺序：

1. 定轴心：日柱 + 月支（如「戊戌日元生辰月」）；
2. 取诀言：`knowledge_search({query:"戊戌日元", system:"bazi", book:"jinxiang_wu"})`，按日柱×月令找到原文诀言；
3. 看年柱、时柱之字与日元相碰：`knowledge_search`/`knowledge_read` 读出该节实例，对照同样年时字、同样大运的命造；
4. 六亲取字：壬偏财为父、丙/丁印为母、财为妻、官杀为子女、庚辛申酉为食伤；看该字最怕/最喜什么字，岁运出现即应；
5. 再用子平七步（`ditiansui_chanwei_notes.md`、`ziping_zhenquan_notes.md`、`qiongtong_baojian_verification.md`）校验力度、格局、调候、边界。

**不要**：用「用神/身强身弱」推翻巾箱的字碰字；把「做功/制财源＝得财」套成巾箱口诀（11 册 0 次「做功」）；拿紫微/六壬的盘改八字。巾箱的重语（不义人/阴险狠毒/刑伤血光/牢狱）保留原文并转译为现代风险语言。

《巾箱秘术》11 册：甲、乙、丙、丁（内嵌文本层）、戊、己、庚、辛、壬、癸十部（按日干分册，`任部.pdf` 文件名有误、内容实为壬部）+ 李君《卜易神断》上下卷。共 1,863 页、约 140.8 万字符；关键诀与关键例已对原页（戊部 PDF p.38 辰月诀、p.44 申月诀、p.14 例 41、p.69 例 185、p.24 例 70、p.22 例 66）。抽取文件为 ASCII：`jinxiang_jia/yi/bing/ding/wu/ji/geng/xin/ren/gui/lijun.txt`（分别对应甲…癸部与李君）。

## 1. 必读校读笔记（`knowledge/curated/bazi/`）

| 文件 | 内容 |
|---|---|
| `jinxiang_zonggang.md` | **《巾箱秘术》总纲（先读）**：字碰字断法、六亲取字、戊部辰月/申月/酉月诀与实例、丙申运重读、总纲-血肉分工、引用边界 |
| `ditiansui_chanwei_notes.md` | 《滴天髓阐微》任注：月令、生时、衰旺、中和、源流、通关、寒暖燥湿、隐显、众寡（含“得时失令是死法”“通根比干多重要”“旺极不可损”） |
| `ziping_zhenquan_notes.md` | 《子平真诠评注》徐评：用神专求月令、取用五法（补病药）、成败救应、相神紧要 |
| `qiongtong_baojian_verification.md` | 《穷通宝鉴》调候表抽查（甲寅/戊辰/庚酉/癸酉）原文对照；全表 120 条未逐条点校 |
| `README.md` | 本系统知识库总说明与全部书目 |

OCR 全文：`knowledge/extracted/bazi/`（**巾箱 `jinxiang_jia.txt` … `jinxiang_gui.txt`、`jinxiang_lijun.txt` 11 件**；原有 `ditiansui_chanwei_ocr.txt`、`ziping_zhenquan_pingzhu_ocr.txt`、`qiongtong_baojian_shang/xia_ocr.txt`、`sanming_tonghui_shang/zhong/xia_ocr.txt`、`yuanhai_ziping_ocr.txt`、`shenfeng_tongkao_ocr.txt`、`mingli_yueyan_ocr.txt`、`zaohua_xuanyao_ocr.txt`；新收《滴天髓征义》《滴天髓补注》《命谱》《千里命稿》《五行精纪》《协纪辨方书》三册、《玉照定真经》《兰台妙选评注》《渊海子平》多版本、邵伟华《四柱预测学》等 25 件）。

## 2. 本次校勘（引用前必看）

1. **《滴天髓》寒暖燥湿**：旧版与 `bazi_chart.classicalNotes` 旧引「天道有寒暖，地道有燥湿，人道有动静」有误；正确为
   > 天道有寒暖，发育万物，人道行之，不可过也。地道有燥湿，生成品汇，人道得之，不可偏也。
   （《滴天髓阐微》任注 PDF p.177、p.179；2026-12-27 已同步更新工具与 `classics.md`）
2. **取用五法**：扶抑、**病药**、调候、专旺、通关（《子平真诠评注》徐评 p.110）；旧版漏了病药，已补。
3. **《穷通宝鉴》速查表**：仍为“旧库整理表”，抽查 4 条方向相符；**不要宣称全表已点校**。`bazi_chart.tiaoHou` 只给方向，必须回查原书/《qiongtong_baojian_verification.md》。
4. **《命理约言》看用神法**偏重“扶抑”一路，与《子平真诠》“专求月令”表述不同；这是流派差异，引用时标作者，不混为一谈。
5. **OCR 是 raw**：有错字、页眉页脚混入；竖排/古本尤其明显；逐字引用前回看原书影印页。不要把白话今译当原文。
6. **《巾箱秘术》体例**：10 部按日干分、每部按日柱×十二月排「诀言 + 实例」；巾箱明说「无需分析日元旺衰」「字碰字」，全书无「做功」一词。它不提供系统旺衰/用神理论——这正是要让子平/滴天髓/穷通做血肉的原因。引用诀言/实例必须带「《巾箱秘术·X部》PDF p.N」；`任部` 实为壬部。

## 3. 解盘用法（接旧七步法）

- **第 0 步（总纲）**：按 `jinxiang_zonggang.md` 做巾箱盘——轴心（日柱×月令）→ 诀言 → 年时字碰字 → 六亲对应字 → 岁运加字；先写「巾箱会怎么断」，再进入下面七步做血肉/校验；
- 第 2 步气候：`tiaoHou` 只作方向 → 读 `qiongtong_baojian_verification.md` 与 `ditiansui_chanwei_notes.md` 寒暖燥湿原文 → 看透藏/合冲/救应；
- 第 3 步气势：`strengthHint` 只是初筛 → 按《滴天髓》衰旺篇检查月令、通根、透干、党众；用源流/通关看流通；
- 第 4 步定格取用：月令取格 → 《子平真诠》成败救应/相神 → 五法（扶抑/病药/调候/专旺/通关）→ 不写死唯一用神；
- 第 6 步岁运：`bazi_chart.luck` 的 `jiaoYun`、`targetLiuNian` 为准；行运章可查 `ziping_zhenquan_pingzhu_ocr.txt` 的「论行运」「论正官取运」等。

## 4. 检索

优先用 MCP 工具：

```js
knowledge_search({ query: "能知衰旺之真机", system: "bazi", limit: 8 })
knowledge_read({ file: "extracted/bazi/ditiansui_chanwei_ocr.txt", page: 116 })
knowledge_search({ query: "金重亢龙财富足", system: "bazi", book: "jinxiang_wu" })
knowledge_read({ file: "extracted/bazi/jinxiang_wu.txt", page: 38 })
```

本地脚本：`python scripts/kb_search.py --query "能知衰旺之真机" --system bazi`（工作区根目录）。

常用：巾箱类 `戊戌日元`、`金重亢龙财富足`、`水猿遇戊福源真`、`戊日丙火来克庚`、`辰戌往来`、`仕途玄武青龙出`、`壬丙辉映`、`字碰字`；子平类 `衰旺`、`通根`、`中和`、`源流`、`通关`、`寒暖`、`燥湿`、`月令`、`生时`、`相神`、`成败救应`、`病药`、`扶抑`、`专旺`、`调候`、`论行运`、`戊土生于三月`、`八月庚金`。
