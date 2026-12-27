# 紫微斗数扩展知识库（2026-12-27 补全）· 使用说明

可选配套本地源书库：工作区根目录 `knowledge/`（不随本仓库分发）。本技能除 `classics.md` 外，补充：

## 1. 必读校读笔记（`knowledge/curated/ziwei/`）

| 文件 | 内容 |
|---|---|
| `geju_conditions_and_critique.md` | 《紫微斗数精成》的格局定义/成立条件/破格（p.58–63）；王亭之对「紫府同宫、日月并明、杀破狼、机月同梁」等古格的现代重估；紫云“星无全吉全凶”原则 |
| `ziyun_xingqing_index.md` | 23 个紫云星情文件主题索引（十四主星 + 昌曲/魁钺/辅弼/禄存/羊陀/火铃/空劫/四化等） |
| `README.md` | 本系统知识库总说明、校勘与覆盖 |

全文在 `knowledge/extracted/ziwei/`：`ziwei_jingcheng.txt`（603 页）、`zhongzhou_chuji_jiangyi.txt`、`zhongzhou_shenzao_shang/xia.txt`、`wangtingzhi_tan_doushu.txt`、`ziyun_xingqing_*.txt`（23 个）、`ziyun_jiben_changshi.txt`、`ziyun_jichu_jiangyi.txt` 等 32 篇。

## 2. 三条必须知道的校正

1. **格局是条件组合，不是标签**：《紫微斗数精成》说「紫府同宫格」须紫府同坐命于寅申 + 左右魁钺守照 + 无煞冲破；「机月同梁格」须命宫三方四正**会齐**机月同梁四星、有吉无煞；「羊陀夹忌」须羊陀夹**化忌**且限年引动。**条件不齐，只能说“有某种结构”，不能套格名。**
2. **旧 `classics.md` 的赋文是教学摘要，不是逐字点校本**：其中包含现代归纳；精确原句以 `ziwei_chart` 返回的 `focusSummary.classicalNotes/patterns[].classicalQuote` 或《紫微斗数全书》原书影印页为准。不要把“紫府同宫不一定福厚”“日月并明过份牵强”写成《全书》原文——那是王亭之《王亭之谈斗数》的现代重估（p.17、p.44）。
3. **紫云 vs 全书/中州派/飞星**：不同流派对星曜阴阳五行、格局成立、安星/四化细节有差异。解盘仍以 `ziwei_chart` 的 `ziweiAlgorithm: default` 为准；现代书只作“星性/格局条件/断法”的补充，引用时写明作者书名（如“紫云《紫云星情之天府》”“大德山人《紫微斗数精成》”“王亭之《王亭之谈斗数》”）。

## 3. 检索

在工作区根目录执行（`python` 未加入 PATH 时换成你的 Python 解释器路径）：

```powershell
$env:PYTHONUTF8='1'
python scripts/kb_search.py --query "紫府同宫" --system ziwei
```

## 4. 解盘时怎么用

1. 先按旧规程调用 `mcp__divination__ziwei_chart` 并展示 `plainTextBoard`；
2. 看命宫三方四正、身宫、生年/大限/流年四化（tool 输出为准）；
3. 若 tool 命中某格局，先引 `classicalNotes/patterns`；再用 `geju_conditions_and_critique.md` 检查**条件是否真的齐**、是否破格/有救应；
4. 论性格/星性时，原典赋文（tool）为主，紫云星情作“单星赋性/组合”的补充（引用标紫云）；
5. 遇到旧诀“必贵/必凶/孤克”等，用王亭之/紫云的现代转译降级为结构倾向，不恐吓、不贴标签；
6. 现代注家的批评（如“紫府同宫不一定福厚”）是**参照**，不是否定全部古格；解盘时说明“这是王亭之的取法”，不要冒充唯一真理。
