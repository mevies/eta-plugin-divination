# 四柱八字扩展知识库（2026-12-27 补全）· 使用说明

可选配套本地源书库：工作区根目录 `knowledge/`（不随本仓库分发）。本技能除 `classics.md` 外，补充 11 部 OCR 核心典籍与 3 篇校读笔记；若本地没有 `knowledge/`，工具输出与 `classics.md` 仍可独立使用。

## 1. 必读校读笔记（`knowledge/curated/bazi/`）

| 文件 | 内容 |
|---|---|
| `ditiansui_chanwei_notes.md` | 《滴天髓阐微》任注：月令、生时、衰旺、中和、源流、通关、寒暖燥湿、隐显、众寡（含“得时失令是死法”“通根比干多重要”“旺极不可损”） |
| `ziping_zhenquan_notes.md` | 《子平真诠评注》徐评：用神专求月令、取用五法（补病药）、成败救应、相神紧要 |
| `qiongtong_baojian_verification.md` | 《穷通宝鉴》调候表抽查（甲寅/戊辰/庚酉/癸酉）原文对照；全表 120 条未逐条点校 |
| `README.md` | 本系统知识库总说明、未抽取书目 |

OCR 全文：`knowledge/extracted/bazi/`（`ditiansui_chanwei_ocr.txt`、`ziping_zhenquan_pingzhu_ocr.txt`、`qiongtong_baojian_shang/xia_ocr.txt`、`sanming_tonghui_shang/zhong/xia_ocr.txt`、`yuanhai_ziping_ocr.txt`、`shenfeng_tongkao_ocr.txt`、`mingli_yueyan_ocr.txt`、`zaohua_xuanyao_ocr.txt`[质量差，仅存目]）。

## 2. 本次校勘（引用前必看）

1. **《滴天髓》寒暖燥湿**：旧版与 `bazi_chart.classicalNotes` 旧引「天道有寒暖，地道有燥湿，人道有动静」有误；正确为
   > 天道有寒暖，发育万物，人道行之，不可过也。地道有燥湿，生成品汇，人道得之，不可偏也。
   （《滴天髓阐微》任注 PDF p.177、p.179；2026-12-27 已同步更新工具与 `classics.md`）
2. **取用五法**：扶抑、**病药**、调候、专旺、通关（《子平真诠评注》徐评 p.110）；旧版漏了病药，已补。
3. **《穷通宝鉴》速查表**：仍为“旧库整理表”，抽查 4 条方向相符；**不要宣称全表已点校**。`bazi_chart.tiaoHou` 只给方向，必须回查原书/《qiongtong_baojian_verification.md》。
4. **《命理约言》看用神法**偏重“扶抑”一路，与《子平真诠》“专求月令”表述不同；这是流派差异，引用时标作者，不混为一谈。
5. **OCR 是 raw**：有错字、页眉页脚混入；逐字引用前回看原书影印页。不要把白话今译当原文。

## 3. 解盘用法（接旧七步法）

- 第 2 步气候：`tiaoHou` 只作方向 → 读 `qiongtong_baojian_verification.md` 与 `ditiansui_chanwei_notes.md` 寒暖燥湿原文 → 看透藏/合冲/救应；
- 第 3 步气势：`strengthHint` 只是初筛 → 按《滴天髓》衰旺篇检查月令、通根、透干、党众；用源流/通关看流通；
- 第 4 步定格取用：月令取格 → 《子平真诠》成败救应/相神 → 五法（扶抑/病药/调候/专旺/通关）→ 不写死唯一用神；
- 第 6 步岁运：`bazi_chart.luck` 的 `jiaoYun`、`targetLiuNian` 为准；行运章可查 `ziping_zhenquan_pingzhu_ocr.txt` 的「论行运」「论正官取运」等。

## 4. 检索

在工作区根目录执行（`python` 未加入 PATH 时换成你的 Python 解释器路径）：

```powershell
$env:PYTHONUTF8='1'
python scripts/kb_search.py --query "能知衰旺之真机" --system bazi
```

常用：`衰旺`、`通根`、`中和`、`源流`、`通关`、`寒暖`、`燥湿`、`月令`、`生时`、`相神`、`成败救应`、`病药`、`扶抑`、`专旺`、`调候`、`论行运`、`戊土生于三月`、`八月庚金`。
