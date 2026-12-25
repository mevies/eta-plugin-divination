import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildLiuyaoClassicalNotes,
  castLiuyaoChart,
  getAll64Hexagrams,
  getZhouyiClassics,
  getZhouyiYaoCi,
  getZhouyiYongCi,
  LIUYAO_CLASSICAL_PITHS,
  ZHOUYI_CLASSICS_BY_KING_WEN,
} from "../src/engines/liuyao";
import {
  buildZiweiChart,
  buildZiweiClassicalNotes,
  detectClassicalPatterns,
  ZIWEI_MAJOR_STAR_CLASSICS,
  ZIWEI_PATTERN_CLASSICS,
  ZIWEI_RESONANCE_CLASSICS,
} from "../src/engines/ziwei";
import { renderLiuyaoWidgetHtml } from "../src/render/liuyao-html";
import { renderLiuyaoPlainText, renderZiweiPlainText } from "../src/render/text-summary";
import { renderZiweiWidgetHtml } from "../src/render/ziwei-html";
import type {
  EarthlyBranch,
  HeavenlyStem,
  MutagenChainItem,
  SurroundedPalacesSummary,
  ZiweiPalaceInfo,
} from "../src/types";

const ROOT = resolve(import.meta.dir, "..");

const POS_PREFIX_YANG = ["初九", "九二", "九三", "九四", "九五", "上九"] as const;
const POS_PREFIX_YIN = ["初六", "六二", "六三", "六四", "六五", "上六"] as const;

describe("M4: deterministic Classical Scripture Layer (周易/黄金策/增删卜易/紫微斗数全书) & Bilingual Interpretation", () => {
  test("all 64 hexagrams have complete, non-garbled 《大象传》 and 384+2 《周易》 YaoCi strictly matching yin/yang line polarity", () => {
    const allHexagrams = getAll64Hexagrams();
    expect(allHexagrams.length).toBe(64);
    expect(Object.keys(ZHOUYI_CLASSICS_BY_KING_WEN).length).toBe(64);

    let totalYaoCount = 0;

    for (const hex of allHexagrams) {
      const cls = getZhouyiClassics(hex.kingWenNumber);
      expect(cls).toBeDefined();

      // HexagramMeta.greatImage matches ZHOUYI_CLASSICS_BY_KING_WEN
      expect(hex.greatImage).toBe(cls.greatImage);
      expect(hex.greatImage.length).toBeGreaterThanOrEqual(8);
      expect(hex.greatImage.endsWith("。")).toBe(true);
      expect(hex.greatImage).not.toContain("\uFFFD");

      // Check 6 lines
      expect(cls.lines.length).toBe(6);
      for (let i = 0; i < 6; i++) {
        const bit = hex.binary[i];
        const expectedPrefix = `${bit === "1" ? POS_PREFIX_YANG[i] : POS_PREFIX_YIN[i]}：`;
        const yaoText = getZhouyiYaoCi(hex.kingWenNumber, (i + 1) as 1 | 2 | 3 | 4 | 5 | 6);
        expect(yaoText).toBe(cls.lines[i]!);
        expect(yaoText.startsWith(expectedPrefix)).toBe(true);
        expect(yaoText.endsWith("。")).toBe(true);
        expect(yaoText.length).toBeGreaterThan(expectedPrefix.length + 1);
        expect(yaoText).not.toContain("\uFFFD");
        totalYaoCount++;
      }
    }

    expect(totalYaoCount).toBe(384);

    // Verify 乾用九 and 坤用六 (384 + 2 = 386 line texts)
    expect(getZhouyiYongCi(1)).toBe("用九：见群龙无首，吉。");
    expect(getZhouyiYongCi(2)).toBe("用六：利永贞。");
    for (let kw = 3; kw <= 64; kw++) {
      expect(getZhouyiYongCi(kw)).toBeUndefined();
    }
  });

  test("LiuYao classicalNotes deterministically trigger YongJiu/YongLiu, moving/static YaoCi, and exact Jingfang piths without fabrication", () => {
    // 1. 乾为天六爻全老阳 (9,9,9,9,9,9) -> triggers 用九 + 乾/坤大象传 + 六冲
    const qianAllNine = castLiuyaoChart({
      question: "乾卦六爻皆九用九测试",
      method: "manual_lines",
      lines: [9, 9, 9, 9, 9, 9],
      castTime: "2026-03-15 10:30:00",
    });
    expect(qianAllNine.primaryHexagram.greatImage).toBe("天行健，君子以自强不息。");
    expect(qianAllNine.changedHexagram?.greatImage).toBe("地势坤，君子以厚德载物。");
    expect(qianAllNine.lines[0]!.yaoCi).toBe("初九：潜龙勿用。");
    expect(qianAllNine.lines[5]!.yaoCi).toBe("上九：亢龙有悔。");
    expect(
      qianAllNine.classicalNotes.some(
        (n) => n.source === "《周易·乾卦·用九》" && n.quote === "用九：见群龙无首，吉。",
      ),
    ).toBe(true);

    // 2. 坤为地六爻全老阴 (6,6,6,6,6,6) -> triggers 用六
    const kunAllSix = castLiuyaoChart({
      question: "坤卦六爻皆六用六测试",
      method: "manual_lines",
      lines: [6, 6, 6, 6, 6, 6],
      castTime: "2026-03-15 10:30:00",
    });
    expect(
      kunAllSix.classicalNotes.some(
        (n) => n.source === "《周易·坤卦·用六》" && n.quote === "用六：利永贞。",
      ),
    ).toBe(true);

    // 3. 六静卦: 天风姤 (8,7,7,7,7,7) -> no changedHexagram, references World line (初六) YaoCi + 飞生伏 pith
    // On 2026-02-10 10:00 (寅月 癸亥日, 旬空子丑): 初爻辛丑土(旬空), 二爻伏神甲寅木得飞神辛亥水生助(飞生伏)
    const staticGou = castLiuyaoChart({
      question: "六静卦世爻爻辞与飞生伏测试",
      method: "manual_lines",
      lines: [8, 7, 7, 7, 7, 7],
      castTime: "2026-02-10 10:00:00",
    });
    expect(staticGou.changedHexagram).toBeUndefined();
    expect(
      staticGou.classicalNotes.some(
        (n) =>
          n.source === "《周易·姤卦·爻辞》" &&
          n.quote.startsWith("初六：系于金柅") &&
          n.trigger.includes("六爻安静，取世爻"),
      ),
    ).toBe(true);
    expect(
      staticGou.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.fushen_fly_produce!.quote,
      ),
    ).toBe(true);
    // Must NOT fabricate moving-only piths on a static hexagram
    expect(
      staticGou.classicalNotes.some(
        (n) =>
          n.quote === LIUYAO_CLASSICAL_PITHS.return_produce!.quote ||
          n.quote === LIUYAO_CLASSICAL_PITHS.return_overcome!.quote ||
          n.quote === LIUYAO_CLASSICAL_PITHS.advance_god!.quote ||
          n.quote === LIUYAO_CLASSICAL_PITHS.retreat_god!.quote,
      ),
    ).toBe(false);

    // 4. 游魂 & 飞克伏: 天山遁 (8,8,7,7,7,7) -> 初爻伏神甲子水受飞神丙辰土克 (飞克伏); 火地晋 (8,8,8,9,8,7) -> 游魂卦
    const dunChart = castLiuyaoChart({
      question: "飞克伏测试",
      method: "manual_lines",
      lines: [8, 8, 7, 7, 7, 7],
      castTime: "2026-03-15 10:00:00",
    });
    expect(
      dunChart.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.fushen_fly_overcome!.quote,
      ),
    ).toBe(true);

    const youHunJin = castLiuyaoChart({
      question: "游魂卦测试",
      method: "manual_lines",
      lines: [8, 8, 8, 7, 8, 7], // 000101 火地晋 (游魂)
      castTime: "2026-03-15 10:00:00",
    });
    expect(youHunJin.primaryHexagram.isYouHun).toBe(true);
    expect(
      youHunJin.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.you_hun!.quote),
    ).toBe(true);

    // 5. 归魂卦: 火天大有 (7,7,7,7,8,7 -> 111101)
    const guiHunDaYou = castLiuyaoChart({
      question: "归魂卦测试",
      method: "manual_lines",
      lines: [7, 7, 7, 7, 8, 7],
      castTime: "2026-03-15 10:00:00",
    });
    expect(guiHunDaYou.primaryHexagram.isGuiHun).toBe(true);
    expect(
      guiHunDaYou.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.gui_hun!.quote),
    ).toBe(true);

    // 6. 化进神 / 化回头生 / 月破 / 暗动 / 假空 / 真空 / 化退神 / 化回头克 / 反吟 / 伏吟
    // Cast 乾为天 初九(子水) & 九二(寅木) moving -> 111111 -> 001111 (天山遁):
    //   初九 甲子水 -> 丙辰土 (土克水: 化回头克, 且水墓在辰: 化墓)
    //   九二 甲寅木 -> 丙午火... wait: to test 化进神 (寅->卯): 坎初六 戊寅木 -> 兑初九 丁巳火;
    //   地风升 (011000) 初六 辛丑土 moving -> 地天泰 (111000) 初九 甲子水;
    //   风天小畜 (111011) 上九 辛卯木 moving -> 水天需 (111010) 上六 戊子水 (水生木: 化回头生!)
    const xiaoChu = castLiuyaoChart({
      question: "化回头生测试",
      method: "manual_lines",
      lines: [7, 7, 7, 8, 7, 9], // 111011 -> 111010
      castTime: "2026-02-15 10:00:00", // 寅月
    });
    expect(xiaoChu.lines[5]!.relations.isReturnProduce).toBe(true);
    expect(
      xiaoChu.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.return_produce!.quote),
    ).toBe(true);
    expect(
      xiaoChu.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.return_overcome!.quote),
    ).toBe(false);

    // Test 化进神 (雷风恒 011100 初六 辛丑土 moving -> 雷天大壮 111100 初九 甲子? No, 巽下变乾下: 初丑->子, 二亥->寅, 三酉->辰! If line 1,2,3 move: 丑->子, etc. What if single line 丑->辰? 兑下 110 [巳卯丑] line 3 六三 丁丑土 moving -> 乾下 111 [子寅辰] 九三 甲辰土 => 丑化辰 化进神! Conversely 乾九三 甲辰 -> 兑六三 丁丑 => 辰化丑 化退神!)
    const advanceChart = castLiuyaoChart({
      question: "化进神与六合变六冲测试",
      method: "manual_lines",
      lines: [7, 7, 6, 8, 8, 8], // 地泽临 110000 -> 地天泰 111000 (六三丁丑土 -> 九三甲辰土: 化进神 + 变六合)
      castTime: "2026-03-15 10:00:00",
    });
    expect(advanceChart.lines[2]!.relations.isAdvanceGod).toBe(true);
    expect(
      advanceChart.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.advance_god!.quote),
    ).toBe(true);
    expect(
      advanceChart.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.six_harmony!.quote),
    ).toBe(true);

    const retreatChart = castLiuyaoChart({
      question: "化退神测试",
      method: "manual_lines",
      lines: [7, 7, 9, 8, 8, 8], // 地天泰 111000 -> 地泽临 110000 (九三甲辰土 -> 六三丁丑土: 化退神)
      castTime: "2026-03-15 10:00:00",
    });
    expect(retreatChart.lines[2]!.relations.isRetreatGod).toBe(true);
    expect(
      retreatChart.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.retreat_god!.quote),
    ).toBe(true);

    // Test 伏吟 & 反吟:
    // 乾下 (111: 子寅辰) -> 震下 (100: 子寅辰) => 内卦伏吟! (lines [7, 9, 9, 7, 7, 7])
    const fuYinChart = castLiuyaoChart({
      question: "内卦伏吟与化回头克测试",
      method: "manual_lines",
      lines: [7, 9, 9, 7, 7, 7],
      castTime: "2026-03-15 10:00:00",
    });
    expect(fuYinChart.hexagramTags).toContain("内卦伏吟");
    expect(
      fuYinChart.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.fu_yin!.quote),
    ).toBe(true);

    // Test 月破, 暗动, 日破, 假空, 真空, 六冲变六合, 六合变六冲:
    // 1) 2026-02-10 10:00:00 (庚寅月 乙卯日, 旬空: 子丑):
    //   乾为天 (111111) -> 地天泰 (111000) [lines: 7,7,7, 9,9,9] => 六冲变六合!
    //   初九 甲子水 (static, 寅月休, 卯日泄气, 旬空 => 真空!)
    //   九五 壬申金 (moving, 寅月冲申 => 月破!)
    const clashToHarmony = castLiuyaoChart({
      question: "六冲变六合、月破、真空测试",
      method: "manual_lines",
      lines: [7, 7, 7, 9, 9, 9],
      castTime: "2026-02-10 10:00:00",
    });
    expect(clashToHarmony.hexagramTags).toContain("六冲变六合");
    expect(
      clashToHarmony.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.clash_to_harmony!.quote,
      ),
    ).toBe(true);
    expect(
      clashToHarmony.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.month_broken!.quote,
      ),
    ).toBe(true);
    expect(
      clashToHarmony.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.xun_kong_true!.quote,
      ),
    ).toBe(true);

    // 2) 地天泰 (111000) -> 乾为天 (111111) [lines: 7,7,7, 6,6,6] on 2026-02-18 10:00:00 (庚寅月 癸亥日, 旬空: 子丑):
    //   触发 六合变六冲!
    //   初九 甲子水 (static, 亥日扶 + 旬空 => 假空!)
    //   六四 癸丑土 (moving + 旬空 => 假空!)
    const harmonyToClash = castLiuyaoChart({
      question: "六合变六冲与假空测试",
      method: "manual_lines",
      lines: [7, 7, 7, 6, 6, 6],
      castTime: "2026-02-18 10:00:00",
    });
    expect(harmonyToClash.hexagramTags).toContain("六合变六冲");
    expect(
      harmonyToClash.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.harmony_to_clash!.quote,
      ),
    ).toBe(true);
    expect(
      harmonyToClash.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.xun_kong_false!.quote,
      ),
    ).toBe(true);

    // 3) Static 兑为泽 (110110) on 2026-02-18 10:00:00 (庚寅月 癸亥日, 旬空: 子丑):
    //   初九 丁巳火 (static, 寅月相, 亥日冲 => 暗动!)
    //   六三 丁丑土 (static, 寅月死, 亥日耗气, 旬空 => 真空!)
    const duiStatic = castLiuyaoChart({
      question: "暗动与真空测试",
      method: "manual_lines",
      lines: [7, 7, 8, 7, 7, 8],
      castTime: "2026-02-18 10:00:00",
    });
    expect(duiStatic.lines[0]!.relations.isDarkMove).toBe(true);
    expect(duiStatic.lines[2]!.relations.xunKongStatus).toBe("真空");
    expect(
      duiStatic.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.dark_move!.quote),
    ).toBe(true);
    expect(
      duiStatic.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.xun_kong_true!.quote),
    ).toBe(true);

    // 乾初九(甲子水) & 九二(甲寅木) moving -> 天山遁 (001111): 初九甲子水变丙辰土 (化回头克 + 化墓!)
    const overcomeAndTomb = castLiuyaoChart({
      question: "化回头克与化墓测试",
      method: "manual_lines",
      lines: [9, 9, 7, 7, 7, 7],
      castTime: "2026-03-15 10:00:00",
    });
    expect(overcomeAndTomb.lines[0]!.relations.isReturnOvercome).toBe(true);
    expect(overcomeAndTomb.lines[0]!.relations.isIntoTomb).toBe(true);
    expect(
      overcomeAndTomb.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.return_overcome!.quote,
      ),
    ).toBe(true);
    expect(
      overcomeAndTomb.classicalNotes.some(
        (n) => n.quote === LIUYAO_CLASSICAL_PITHS.into_tomb_extinction!.quote,
      ),
    ).toBe(true);

    // 巽为风 (011011) -> 坤为地 (000000): lines [8, 9, 9, 8, 9, 9] => 内外反吟 (丑未/亥巳/酉卯六冲)!
    const fanYinChart = castLiuyaoChart({
      question: "内外反吟测试",
      method: "manual_lines",
      lines: [8, 9, 9, 8, 9, 9],
      castTime: "2026-03-15 10:00:00",
    });
    expect(fanYinChart.hexagramTags).toContain("内外反吟");
    expect(
      fanYinChart.classicalNotes.some((n) => n.quote === LIUYAO_CLASSICAL_PITHS.fan_yin!.quote),
    ).toBe(true);

    // Verify HTML & PlainText include GreatImage, YaoCi, and ClassicalNotes while staying < 30KB
    const html = renderLiuyaoWidgetHtml(advanceChart);
    expect(Buffer.byteLength(html, "utf8")).toBeLessThan(30 * 1024);
    expect(html).toContain(advanceChart.primaryHexagram.greatImage);
    expect(html).toContain(advanceChart.changedHexagram!.greatImage);
    expect(html).toContain(advanceChart.lines[2]!.yaoCi);
    expect(html).toContain("化进神者，如春木向荣");

    const plain = renderLiuyaoPlainText(advanceChart);
    expect(plain).toContain("《大象传》");
    expect(plain).toContain("【原典经传与断诀命中】");
    expect(plain).toContain(advanceChart.lines[2]!.yaoCi);
  });

  test("ZiWei classics cover all 14 major stars, all 10 patterns, and all 4 mutagen/empty-palace resonances with HTML/text rendering", () => {
    const expected14MajorStars = [
      "紫微",
      "天机",
      "太阳",
      "武曲",
      "天同",
      "廉贞",
      "天府",
      "太阴",
      "贪狼",
      "巨门",
      "天相",
      "天梁",
      "七杀",
      "破军",
    ];
    expect(Object.keys(ZIWEI_MAJOR_STAR_CLASSICS).sort()).toEqual(
      [...expected14MajorStars].sort(),
    );
    for (const star of expected14MajorStars) {
      const entry = ZIWEI_MAJOR_STAR_CLASSICS[star]!;
      expect(entry.wenDaSource).toContain("诸星问答论");
      expect(entry.wenDaQuote.length).toBeGreaterThan(15);
      expect(entry.fuQuote.length).toBeGreaterThan(10);
    }

    const expected10Patterns = [
      "zi_fu_tong_gong",
      "zi_fu_chao_yuan",
      "fu_xiang_chao_yuan",
      "ji_yue_tong_liang",
      "sha_po_lang",
      "ri_yue_bing_ming",
      "huo_tan",
      "ling_tan",
      "lu_ma_jiao_chi",
      "yang_tuo_jia_ji",
    ];
    expect(Object.keys(ZIWEI_PATTERN_CLASSICS).sort()).toEqual([...expected10Patterns].sort());
    for (const code of expected10Patterns) {
      const p = ZIWEI_PATTERN_CLASSICS[code]!;
      expect(p.source).toContain("紫微斗数全书");
      expect(p.quote.length).toBeGreaterThan(10);
    }

    expect(Object.keys(ZIWEI_RESONANCE_CLASSICS).sort()).toEqual(
      ["shuang_lu", "die_ji", "lu_ji_jiao_zhan", "kong_gong_jie_xing"].sort(),
    );

    // Real chart verification: 1995-08-16 14:35 male
    const chart = buildZiweiChart({
      birth: {
        name: "古赋验证命主",
        solarDate: "1995-08-16",
        time: "14:35",
        gender: "male",
        longitude: 120,
        useTrueSolarTime: false,
      },
      targetDate: "2026-03-15 10:30",
      scope: "daily",
    });

    expect(chart.focusSummary.classicalNotes.length).toBeGreaterThan(0);
    for (const pt of chart.focusSummary.patterns) {
      expect(pt.classicalSource).toBeDefined();
      expect(pt.classicalQuote).toBeDefined();
      expect(pt.classicalQuote!.length).toBeGreaterThan(8);
    }

    const zwWidget = renderZiweiWidgetHtml(chart);
    expect(Buffer.byteLength(zwWidget, "utf8")).toBeLessThan(30 * 1024);
    expect(zwWidget).toContain('data-role="zw-classics"');
    expect(zwWidget).toContain(chart.focusSummary.classicalNotes[0]!.quote);

    const zwPlain = renderZiweiPlainText(chart);
    expect(zwPlain).toContain("【古籍赋文命中】");
    expect(zwPlain).toContain(chart.focusSummary.classicalNotes[0]!.quote);

    // Deterministic synthetic palace layout test to prove detection of 紫府朝垣格, 府相朝垣格, 羊陀夹忌格, 空宫借星 & resonances
    const branches: EarthlyBranch[] = [
      "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑",
    ];
    const pNames = [
      "命宫", "父母", "福德", "田宅", "官禄", "仆役", "迁移", "疾厄", "财帛", "子女", "夫妻", "兄弟",
    ];
    const mockPalaces: ZiweiPalaceInfo[] = branches.map((b, idx) => ({
      index: idx,
      name: pNames[idx]!,
      heavenlyStem: "甲" as HeavenlyStem,
      earthlyBranch: b,
      stemBranch: `甲${b}`,
      isBodyPalace: idx === 0,
      isOriginalPalace: idx === 0,
      majorStars:
        idx === 4
          ? [{ name: "紫微", type: "major", brightness: "庙" }, { name: "天相", type: "major", brightness: "庙" }]
          : idx === 8
            ? [{ name: "天府", type: "major", brightness: "庙" }]
            : idx === 6
              ? [{ name: "太阳", type: "major", brightness: "旺", natalMutagen: "忌" }]
              : [],
      minorStars:
        idx === 5
          ? [{ name: "擎羊", type: "tough" }]
          : idx === 7
            ? [{ name: "陀罗", type: "tough" }]
            : [],
      adjectiveStars: [],
      changsheng12: "长生",
      boshi12: "博士",
      jiangqian12: "将星",
      suiqian12: "岁建",
      decadalRange: [4, 13],
      ages: [5, 17, 29],
    }));

    // idx=0 (命宫) is empty -> borrows idx=6 (迁移宫 太阳); trines idx=4 (紫微,天相) and idx=8 (天府) -> triggers 紫府朝垣格 & 府相朝垣格!
    // idx=6 holds 太阳化忌 flanked by idx=5 擎羊 and idx=7 陀罗 -> triggers 羊陀夹忌格!
    const mockSurrounded: SurroundedPalacesSummary = {
      scope: "natal",
      scopeLabel: "本命盘",
      target: {
        role: "本宫(命)",
        palaceIndex: 0,
        earthlyBranch: "寅",
        stemBranch: "甲寅",
        natalPalaceName: "命宫",
        scopePalaceName: "命宫",
        isEmptyMajor: true,
        majorStarsText: [],
        borrowedOppositeMajorStars: ["太阳(旺)[生年忌]"],
        minorAndShaStars: [],
        activeMutagens: [],
      },
      opposite: {
        role: "对宫(迁)",
        palaceIndex: 6,
        earthlyBranch: "申",
        stemBranch: "甲申",
        natalPalaceName: "迁移宫",
        scopePalaceName: "迁移宫",
        isEmptyMajor: false,
        majorStarsText: ["太阳(旺)[生年忌]"],
        minorAndShaStars: [],
        activeMutagens: ["生年太阳化忌"],
      },
      wealth: {
        role: "三合(财)",
        palaceIndex: 8,
        earthlyBranch: "戌",
        stemBranch: "甲戌",
        natalPalaceName: "财帛宫",
        scopePalaceName: "财帛宫",
        isEmptyMajor: false,
        majorStarsText: ["天府(庙)"],
        minorAndShaStars: [],
        activeMutagens: [],
      },
      career: {
        role: "三合(官)",
        palaceIndex: 4,
        earthlyBranch: "午",
        stemBranch: "甲午",
        natalPalaceName: "官禄宫",
        scopePalaceName: "官禄宫",
        isEmptyMajor: false,
        majorStarsText: ["紫微(庙)", "天相(庙)"],
        minorAndShaStars: [],
        activeMutagens: [],
      },
    };
    const mockChains: MutagenChainItem[] = [
      {
        sourceLayer: "natal",
        sourceLabel: "生年",
        heavenlyStem: "甲",
        mutagen: "忌",
        starName: "太阳",
        palaceIndex: 6,
        earthlyBranch: "申",
        natalPalaceName: "迁移宫",
        scopePalaceName: "迁移宫",
        oppositeNatalPalaceName: "命宫",
        isSelfMutagen: false,
        fliesToOpposite: false,
        narrative: "生年甲干太阳化忌落迁移宫",
      },
    ];

    const detected = detectClassicalPatterns({
      palaces: mockPalaces,
      surrounded: mockSurrounded,
      chains: mockChains,
    });
    const codes = detected.map((d) => d.code);
    expect(codes).toContain("zi_fu_chao_yuan");
    expect(codes).toContain("fu_xiang_chao_yuan");
    expect(codes).toContain("yang_tuo_jia_ji");

    const notes = buildZiweiClassicalNotes({
      palaces: mockPalaces,
      surrounded: mockSurrounded,
      patterns: detected,
      keyAlerts: [
        "【双禄叠吉】测试",
        "【叠忌聚守】测试",
        "【禄忌同宫】测试",
      ],
    });
    const noteTargets = notes.map((n) => n.target);
    expect(noteTargets.some((t) => t.includes("空宫借对宫"))).toBe(true);
    expect(noteTargets.some((t) => t.includes("借对宫主星·太阳"))).toBe(true);
    expect(noteTargets).toContain("紫府朝垣格");
    expect(noteTargets).toContain("府相朝垣格");
    expect(noteTargets).toContain("羊陀夹忌格");
    expect(noteTargets).toContain("双禄交流 / 叠禄");
    expect(noteTargets).toContain("叠忌聚守 / 对宫忌冲");
    expect(noteTargets).toContain("禄忌同宫 / 禄忌交战");
  });

  test("Skills references/classics.md, SKILL.md, and agents/diviner.md enforce 'cite deterministic classics first + plain modern vernacular' and anti-superstition rules", () => {
    const lyRefPath = join(ROOT, "skills", "liuyao-reading", "references", "classics.md");
    const zwRefPath = join(ROOT, "skills", "ziwei-reading", "references", "classics.md");
    expect(existsSync(lyRefPath)).toBe(true);
    expect(existsSync(zwRefPath)).toBe(true);

    const lyRef = readFileSync(lyRefPath, "utf8");
    for (const kw of [
      "黄金策·总断千金赋",
      "增删卜易",
      "卜筮正宗",
      "旺不为空，动不为空",
      "游魂行千里",
      "归魂不出疆",
      "月破",
      "暗动",
      "化回头生",
      "化回头克",
      "化进神",
      "化退神",
      "白话讲透",
    ]) {
      expect(lyRef).toContain(kw);
    }

    const zwRef = readFileSync(zwRefPath, "utf8");
    for (const kw of [
      "紫微斗数全书",
      "诸星问答论",
      "太微赋",
      "骨髓赋",
      "紫微",
      "天机",
      "太阳",
      "武曲",
      "天同",
      "廉贞",
      "天府",
      "太阴",
      "贪狼",
      "巨门",
      "天相",
      "天梁",
      "七杀",
      "破军",
      "紫府同宫格",
      "紫府朝垣格",
      "府相朝垣格",
      "机月同梁格",
      "杀破狼格",
      "日月并明格",
      "火贪格",
      "铃贪格",
      "禄马交驰格",
      "羊陀夹忌格",
      "白话讲透",
    ]) {
      expect(zwRef).toContain(kw);
    }

    const lySkill = readFileSync(join(ROOT, "skills", "liuyao-reading", "SKILL.md"), "utf8");
    const zwSkill = readFileSync(join(ROOT, "skills", "ziwei-reading", "SKILL.md"), "utf8");
    const diviner = readFileSync(join(ROOT, "agents", "diviner.md"), "utf8");

    expect(lySkill).toContain("references/classics.md");
    expect(lySkill).toContain("greatImage");
    expect(lySkill).toContain("yaoCi");
    expect(lySkill).toContain("classicalNotes");
    expect(lySkill).toContain("伪古文");
    expect(lySkill).toContain("反迷信恐吓");

    expect(zwSkill).toContain("references/classics.md");
    expect(zwSkill).toContain("classicalNotes");
    expect(zwSkill).toContain("classicalQuote");
    expect(zwSkill).toContain("伪古");
    expect(zwSkill).toContain("反迷信恐吓");

    expect(diviner).toContain("引经据典");
    expect(diviner).toContain("白话");
    expect(diviner).toContain("伪古文");
    expect(diviner).toContain("反迷信恐吓");
  });
});
