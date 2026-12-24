import { describe, expect, test } from "bun:test";
import {
  assignHexagramNajia,
  assignSixSpirits,
  castCoinRandom,
  castLiuyaoChart,
  computeXunKong,
  getAll64Hexagrams,
  getHexagramByBinary,
  resolveFuShenMap,
} from "../src/engines/liuyao";
import type {
  FiveElement,
  PalaceGeneration,
  SixRelative,
  TrigramName,
  YaoValue,
} from "../src/types";

/**
 * Complete 64-Hexagram Canonical Table from 《卜筮正宗》 (Eight Palaces x Eight Generations).
 * Format per palace: [本宫(6世), 一世(1世), 二世(2世), 三世(3世), 四世(4世), 五世(5世), 游魂(4世), 归魂(3世)]
 */
const CANONICAL_8_PALACES: readonly {
  palace: TrigramName;
  element: FiveElement;
  hexagrams: readonly [string, string, string, string, string, string, string, string];
}[] = [
  {
    palace: "乾",
    element: "金",
    hexagrams: ["乾为天", "天风姤", "天山遁", "天地否", "风地观", "山地剥", "火地晋", "火天大有"],
  },
  {
    palace: "兑",
    element: "金",
    hexagrams: ["兑为泽", "泽水困", "泽地萃", "泽山咸", "水山蹇", "地山谦", "雷山小过", "雷泽归妹"],
  },
  {
    palace: "离",
    element: "火",
    hexagrams: ["离为火", "火山旅", "火风鼎", "火水未济", "山水蒙", "风水涣", "天水讼", "天火同人"],
  },
  {
    palace: "震",
    element: "木",
    hexagrams: ["震为雷", "雷地豫", "雷水解", "雷风恒", "地风升", "水风井", "泽风大过", "泽雷随"],
  },
  {
    palace: "巽",
    element: "木",
    hexagrams: ["巽为风", "风天小畜", "风火家人", "风雷益", "天雷无妄", "火雷噬嗑", "山雷颐", "山风蛊"],
  },
  {
    palace: "坎",
    element: "水",
    hexagrams: ["坎为水", "水泽节", "水雷屯", "水火既济", "泽火革", "雷火丰", "地火明夷", "地水师"],
  },
  {
    palace: "艮",
    element: "土",
    hexagrams: ["艮为山", "山火贲", "山天大畜", "山泽损", "火泽睽", "天泽履", "风泽中孚", "风山渐"],
  },
  {
    palace: "坤",
    element: "土",
    hexagrams: ["坤为地", "地雷复", "地泽临", "地天泰", "雷天大壮", "泽天夬", "水天需", "水地比"],
  },
];

const EXPECTED_GENERATIONS: readonly PalaceGeneration[] = [
  "本宫",
  "一世",
  "二世",
  "三世",
  "四世",
  "五世",
  "游魂",
  "归魂",
];
const EXPECTED_SHI: readonly number[] = [6, 1, 2, 3, 4, 5, 4, 3];
const EXPECTED_YING: readonly number[] = [3, 4, 5, 6, 1, 2, 1, 6];

describe("liuyao Jingfang Najia engine", () => {
  test("all 64 hexagrams match 《卜筮正宗》 8-Palace attribution, King Wen uniqueness, Shi/Ying, and Six-Clash/Six-Harmony sets", () => {
    const all = getAll64Hexagrams();
    expect(all.length).toBe(64);

    // Every King Wen number 1..64 and 6-bit binary 0..63 appears once
    const kwSet = new Set(all.map((h) => h.kingWenNumber));
    const binSet = new Set(all.map((h) => h.binary));
    expect(kwSet.size).toBe(64);
    expect(binSet.size).toBe(64);
    for (let k = 1; k <= 64; k++) expect(kwSet.has(k)).toBe(true);

    const byFullName = new Map(all.map((h) => [h.fullName, h]));

    for (const group of CANONICAL_8_PALACES) {
      for (let idx = 0; idx < 8; idx++) {
        const expectedFullName = group.hexagrams[idx]!;
        const meta = byFullName.get(expectedFullName);
        expect(meta).toBeDefined();
        expect(meta!.palace).toBe(group.palace);
        expect(meta!.palaceElement).toBe(group.element);
        expect(meta!.generation).toBe(EXPECTED_GENERATIONS[idx]!);
        expect(meta!.shiPosition).toBe(EXPECTED_SHI[idx]!);
        expect(meta!.yingPosition).toBe(EXPECTED_YING[idx]!);
        expect(meta!.isYouHun).toBe(idx === 6);
        expect(meta!.isGuiHun).toBe(idx === 7);
      }
    }

    // Verify canonical 10 Six-Clash (六冲) and 8 Six-Harmony (六合) hexagrams
    const sixClashNames = all
      .filter((h) => h.isSixClash)
      .map((h) => h.fullName)
      .sort();
    expect(sixClashNames).toEqual(
      [
        "乾为天",
        "兑为泽",
        "离为火",
        "震为雷",
        "巽为风",
        "坎为水",
        "艮为山",
        "坤为地",
        "天雷无妄",
        "雷天大壮",
      ].sort(),
    );

    const sixHarmonyNames = all
      .filter((h) => h.isSixHarmony)
      .map((h) => h.fullName)
      .sort();
    expect(sixHarmonyNames).toEqual(
      [
        "天地否",
        "地天泰",
        "水泽节",
        "泽水困",
        "山火贲",
        "火山旅",
        "地雷复",
        "雷地豫",
      ].sort(),
    );
  });

  test("Huntian Jiazi (浑天甲子) stem-branch & Six Relatives match 《卜筮正宗》 across all 8 pure hexagrams", () => {
    const expectedPureNajia: Record<
      string,
      {
        stemBranches: [string, string, string, string, string, string];
        relatives: [SixRelative, SixRelative, SixRelative, SixRelative, SixRelative, SixRelative];
      }
    > = {
      "111111": {
        // 乾为天 (金)
        stemBranches: ["甲子", "甲寅", "甲辰", "壬午", "壬申", "壬戌"],
        relatives: ["子孙", "妻财", "父母", "官鬼", "兄弟", "父母"],
      },
      "000000": {
        // 坤为地 (土)
        stemBranches: ["乙未", "乙巳", "乙卯", "癸丑", "癸亥", "癸酉"],
        relatives: ["兄弟", "父母", "官鬼", "兄弟", "妻财", "子孙"],
      },
      "100100": {
        // 震为雷 (木)
        stemBranches: ["庚子", "庚寅", "庚辰", "庚午", "庚申", "庚戌"],
        relatives: ["父母", "兄弟", "妻财", "子孙", "官鬼", "妻财"],
      },
      "011011": {
        // 巽为风 (木)
        stemBranches: ["辛丑", "辛亥", "辛酉", "辛未", "辛巳", "辛卯"],
        relatives: ["妻财", "父母", "官鬼", "妻财", "子孙", "兄弟"],
      },
      "010010": {
        // 坎为水 (水)
        stemBranches: ["戊寅", "戊辰", "戊午", "戊申", "戊戌", "戊亥"].slice(0, 6) as any,
        relatives: ["子孙", "官鬼", "妻财", "父母", "官鬼", "兄弟"],
      },
      "101101": {
        // 离为火 (火)
        stemBranches: ["己卯", "己丑", "己亥", "己酉", "己未", "己巳"],
        relatives: ["父母", "子孙", "官鬼", "妻财", "子孙", "兄弟"],
      },
      "001001": {
        // 艮为山 (土)
        stemBranches: ["丙辰", "丙午", "丙申", "丙戌", "丙子", "丙寅"],
        relatives: ["兄弟", "父母", "子孙", "兄弟", "妻财", "官鬼"],
      },
      "110110": {
        // 兑为泽 (金)
        stemBranches: ["丁巳", "丁卯", "丁丑", "丁亥", "丁酉", "丁未"],
        relatives: ["官鬼", "妻财", "父母", "子孙", "兄弟", "父母"],
      },
    };
    // Fix 坎为水 top line exact branch: 戊子!
    expectedPureNajia["010010"]!.stemBranches = [
      "戊寅",
      "戊辰",
      "戊午",
      "戊申",
      "戊戌",
      "戊子",
    ];

    for (const [binary, expected] of Object.entries(expectedPureNajia)) {
      const najia = assignHexagramNajia(binary);
      expect(najia.map((x) => x.stemBranch)).toEqual(expected.stemBranches);
      expect(najia.map((x) => x.relative)).toEqual(expected.relatives);

      // Every pure hexagram contains all 5 Six Relatives -> 0 FuShen needed!
      const meta = getHexagramByBinary(binary);
      const fu = resolveFuShenMap(meta, najia);
      expect(fu.missingRelatives).toEqual([]);
      expect(fu.fuShenByPosition.size).toBe(0);
    }
  });

  test("FuShen (伏神) extraction & Fly-Hidden relations match 《卜筮正宗》 golden hexagrams across all 64 hexagrams", () => {
    // 1. 天风姤 (011111, 乾宫一世):
    //    Lines: 辛丑(父), 辛亥(子), 辛酉(兄), 壬午(官), 壬申(兄), 壬戌(父) -> missing 妻财!
    //    Borrowed from 乾为天 line 2: 甲寅木(妻财); Flying line 2 is 辛亥水(子孙) -> 水生木 => "飞生伏"
    const gouMeta = getHexagramByBinary("011111");
    const gouNajia = assignHexagramNajia("011111");
    const gouFu = resolveFuShenMap(gouMeta, gouNajia);
    expect(gouFu.missingRelatives).toEqual(["妻财"]);
    expect(gouFu.fuShenByPosition.size).toBe(1);
    const gouLine2Fu = gouFu.fuShenByPosition.get(2)!;
    expect(gouLine2Fu.stemBranch).toBe("甲寅");
    expect(gouLine2Fu.relative).toBe("妻财");
    expect(gouLine2Fu.flyHiddenRelation).toBe("飞生伏");

    // 2. 天山遁 (001111, 乾宫二世):
    //    Lines: 丙辰(父), 丙午(官), 丙申(兄), 壬午(官), 壬申(兄), 壬戌(父) -> missing 子孙 & 妻财!
    //    Borrowed from 乾为天:
    //      line 1: 甲子水(子孙) under 丙辰土(父母) -> 土克水 => "飞克伏"
    //      line 2: 甲寅木(妻财) under 丙午火(官鬼) -> 木生火 => "伏生飞"
    const dunMeta = getHexagramByBinary("001111");
    const dunNajia = assignHexagramNajia("001111");
    const dunFu = resolveFuShenMap(dunMeta, dunNajia);
    expect(dunFu.missingRelatives).toEqual(["子孙", "妻财"]);
    expect(dunFu.fuShenByPosition.get(1)?.stemBranch).toBe("甲子");
    expect(dunFu.fuShenByPosition.get(1)?.relative).toBe("子孙");
    expect(dunFu.fuShenByPosition.get(1)?.flyHiddenRelation).toBe("飞克伏");
    expect(dunFu.fuShenByPosition.get(2)?.stemBranch).toBe("甲寅");
    expect(dunFu.fuShenByPosition.get(2)?.relative).toBe("妻财");
    expect(dunFu.fuShenByPosition.get(2)?.flyHiddenRelation).toBe("伏生飞");

    // 3. Invariant across all 64 hexagrams: every missing relative in primaryHexagram is resolved
    //    to at least one FuShen from its Pure Palace hexagram!
    for (const meta of getAll64Hexagrams()) {
      const najia = assignHexagramNajia(meta.binary);
      const { missingRelatives, fuShenByPosition } = resolveFuShenMap(meta, najia);
      const resolvedRelatives = new Set(
        [...fuShenByPosition.values()].map((f) => f.relative),
      );
      for (const mr of missingRelatives) {
        expect(resolvedRelatives.has(mr)).toBe(true);
      }
    }
  });

  test("coin_random 10,000-yao sampling passes Pearson Chi-Square goodness-of-fit test for 1:3:3:1 (df=3)", () => {
    // 1,667 casts * 6 lines = 10,002 lines -> slice exact 10,000 lines
    const totalSamples = 10_000;
    const counts: Record<YaoValue, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
    let collected = 0;

    while (collected < totalSamples) {
      const cast = castCoinRandom();
      for (const yao of cast.lines) {
        if (collected < totalSamples) {
          counts[yao]++;
          collected++;
        }
      }
    }

    const expected: Record<YaoValue, number> = {
      6: totalSamples * 0.125, // 1250
      7: totalSamples * 0.375, // 3750
      8: totalSamples * 0.375, // 3750
      9: totalSamples * 0.125, // 1250
    };

    let chiSquare = 0;
    for (const k of [6, 7, 8, 9] as const) {
      const diff = counts[k] - expected[k];
      chiSquare += (diff * diff) / expected[k];
    }

    // Critical value for df=3 at α=0.001 is 16.266 (and at α=0.01 is 11.345).
    // If someone mistakenly used uniform 1:1:1:1, chiSquare would be ~1666!
    expect(chiSquare).toBeLessThan(16.266);
  });

  test("4 cast methods, solar-term month pillar, XunKong, Six Spirits, Dark Move, Month Broken, Advance/Retreat, Return Produce/Overcome, Tomb/Extinction", () => {
    // Verify Six Spirits & XunKong
    expect(assignSixSpirits("甲")).toEqual(["青龙", "朱雀", "勾陈", "腾蛇", "白虎", "玄武"]);
    expect(assignSixSpirits("戊")).toEqual(["勾陈", "腾蛇", "白虎", "玄武", "青龙", "朱雀"]);
    expect(assignSixSpirits("己")).toEqual(["腾蛇", "白虎", "玄武", "青龙", "朱雀", "勾陈"]);
    expect(assignSixSpirits("癸")).toEqual(["玄武", "青龙", "朱雀", "勾陈", "腾蛇", "白虎"]);
    expect(computeXunKong("甲", "辰")).toEqual(["寅", "卯"]);
    expect(computeXunKong("癸", "亥")).toEqual(["子", "丑"]);

    // Cast Date: 2025-02-04 15:30 (After LiChun 立春 -> Month=戊寅, Day=甲辰, XunKong=寅卯)
    // Primary: 乾为天 -> lines:
    //   1: 7 (静 甲子水): 寅月休, 辰日克, 不冲
    //   2: 9 (老阳动 甲寅木 -> 天火同人? Let's craft exact moving lines!)
    // Let's test manual_lines [7, 9, 7, 7, 8, 7]:
    //   Primary bits: [1, 1, 1, 1, 0, 1] -> 火天大有 (乾宫归魂):
    //     1: 甲子水 (7 静)
    //     2: 甲寅木 (9 动) -> changed bits [1, 0, 1, 1, 0, 1] = 离为火!
    //        In 离为火, inner lines are 己卯, 己丑, 己亥 -> line 2 甲寅木 changes to 己丑土 (寅->丑 not advance, wait: what gives 寅->卯?)
    //        Inner 乾 (子, 寅, 辰) -> flip line 1 (6 or 9) & line 3:
    //        Wait: Inner 巽 has (丑, 亥, 酉), Inner 离 has (卯, 丑, 亥), Inner 兑 has (巳, 卯, 丑)!
    //        Look! Inner 乾 line 2 is 甲寅木; if line 3 moves (9 -> 0), lower trigram 111 -> 110 (兑)!
    //        In 兑, inner branches are [巳, 卯, 丑], so line 2 is 卯! Wait: only moving line gets changed info;
    //        so if line 2 AND line 3 move? No, let's check single-line 化进神:
    //        Inner 坎 = [寅, 辰, 午] (010). Flip line 1 (0 -> 1, raw=6) => 110 (兑 = [巳, 卯, 丑]), line 1: 寅 -> 巳 (木化火).
    //        What single flip gives 寅 -> 卯?
    //        Outer 艮 (001) = [戌, 子, 寅] (line 6 is 丙寅木!). Flip line 4 (0->1, 6) and line 5 (0->1, 6)? No, single flip of line 6 (1 -> 0, raw=9):
    //          艮 (001) flip top -> 坤 (000)! Outer 坤 = [丑, 亥, 酉] -> line 6 寅 -> 酉 (木化金 回头克!).
    //          艮 (001) -> 巽 (011)? Outer 巽 = [未, 巳, 卯]! If line 5 AND line 6: wait - if line 5 is already 1? No, 001 vs 011 differs at line 5, not line 6!
    //          Wait: what if primary outer is 艮 (001, line 6 = 寅) and BOTH line 5 (6: 0->1) and line 6... wait if line 6 doesn't move it's not a moving line!
    //          Wait: how does 寅化卯 happen in Najia?!
    //          Let's check ALL trigrams for branch at pos 1..6!
    //          Pos 1: 乾/震=子, 坎=寅, 艮=辰, 巽=丑, 离=卯, 坤=未, 兑=巳.
    //            If lower is 坎 (010, pos1=寅) and pos1(6->1), pos2(9->0), pos3(6->1) -> 101 (离, pos1=卯)! Yes! Multi-line change 坎 -> 离 gives pos1 戊寅木 -> 己卯木 (化进神)!
    //          And single-line 化进神:
    //            Pos 1: 巽 (011, pos1=辛丑土). Flip pos 1 (6: 0->1) -> 乾 (111, pos1=子)? No, 011 flip pos1 -> 111 (乾 pos1=子).
    //            What about Pos 4: 坤 (000, pos4=癸丑土), 巽 (011, pos4=辛未土).
    //              巽 (011, pos4=辛未土) -> flip pos 4 (6: 0->1)? 011 has bit0=0 (pos4=0)! Flip pos4 -> 111 (乾)! Outer 乾 = [午, 申, 戌] -> pos4 is 午.
    //              坤 (000, pos4=癸丑土) -> flip pos4 (6: 0->1) -> 震 (100, outer=[午, 申, 戌]).
    //              兑 (110, pos3=丁丑土) -> flip pos3 (6: 0->1) -> 乾 (111, inner=[子, 寅, 辰]) => pos3 丁丑土 -> 甲辰土!! SINGLE LINE 化进神!!
    //          Aha!! 兑 lower (110) pos 3 is 丁丑土 (rawValue = 6, Old Yin); flipping pos 3 alone turns 110 -> 111 (乾), where pos 3 is 甲辰土! 丑 -> 辰 = 化进神!
    //          And reversely: 乾 lower (111) pos 3 is 甲辰土 (rawValue = 9, Old Yang); flipping pos 3 alone turns 111 -> 110 (兑), where pos 3 is 丁丑土! 辰 -> 丑 = 化退神!

    // Let's test 泽天夬? Wait: lower 兑 (110), upper 乾 (111) = 天泽履 (110111)!
    // Cast on 2025-02-04 15:30 (Month = 戊寅, Day = 甲辰, XunKong = [寅, 卯]):
    // Manual lines: [7, 7, 6, 7, 9, 7]
    //   Lower = 110 (兑: pos1 丁巳火, pos2 丁卯木, pos3 丁丑土[6动])
    //   Upper = 111 (乾: pos4 壬午火, pos5 壬申金[9动], pos6 壬戌土)
    //   Changed bits:
    //     pos3: 6 -> 1 => Lower becomes 111 (乾: pos3 甲辰土) -> 丁丑土 动化 甲辰土 = 化进神 & 化墓(土墓在辰)!
    //     pos5: 9 -> 0 => Upper becomes 101 (离: outer=[酉, 未, 巳], pos5 己未土) -> 壬申金 动化 己未土 = 化回头生 (土生金)!
    //   Also check static lines on 寅月 辰日 (XunKong = 寅, 卯):
    //     pos2: 丁卯木 (静): 寅月旺, 卯 is in XunKong [寅, 卯] -> 旬空(假空, because 月旺)!
    //     pos6: 壬戌土 (静): 寅月死, 辰日扶(同属土 -> hasRootStrength!), and 辰冲戌 (isDayClash) -> 暗动!!
    const chart = castLiuyaoChart({
      question: "测试动变与神煞全标签",
      method: "manual_lines",
      lines: [7, 7, 6, 7, 9, 7],
      castTime: "2025-02-04 15:30:00",
    });

    expect(chart.fourPillars.month).toBe("戊寅");
    expect(chart.fourPillars.day).toBe("甲辰");
    expect(chart.fourPillars.xunKong).toEqual(["寅", "卯"]);
    expect(chart.primaryHexagram.fullName).toBe("天泽履");
    expect(chart.changedHexagram?.fullName).toBe("火天大有");

    // Line 2: 丁卯木 -> 月旺 + 旬空(假空)
    const line2 = chart.lines[1]!;
    expect(line2.stemBranch).toBe("丁卯");
    expect(line2.relations.monthStrength).toBe("旺");
    expect(line2.relations.isXunKong).toBe(true);
    expect(line2.relations.xunKongStatus).toBe("假空");

    // Line 3: 丁丑土 (6动) -> 甲辰土 (化进神)
    const line3 = chart.lines[2]!;
    expect(line3.stemBranch).toBe("丁丑");
    expect(line3.changed?.stemBranch).toBe("甲辰");
    expect(line3.relations.isAdvanceGod).toBe(true);
    expect(line3.tags).toContain("化进神");

    // Line 5: 壬申金 (9动) -> 己未土 (化回头生) + 寅月冲申 (月破!)
    const line5 = chart.lines[4]!;
    expect(line5.stemBranch).toBe("壬申");
    expect(line5.changed?.stemBranch).toBe("己未");
    expect(line5.relations.isMonthBroken).toBe(true);
    expect(line5.relations.isReturnProduce).toBe(true);
    expect(line5.tags).toContain("月破");
    expect(line5.tags).toContain("化回头生");

    // Line 6: 壬戌土 (7静) -> 辰日扶 + 辰戌冲 => 暗动!
    const line6 = chart.lines[5]!;
    expect(line6.stemBranch).toBe("壬戌");
    expect(line6.relations.isDayClash).toBe(true);
    expect(line6.relations.isDarkMove).toBe(true);
    expect(line6.tags).toContain("暗动");

    // Test numbers casting (2 numbers and 3 numbers)
    const numChart = castLiuyaoChart({
      question: "报数起卦测试",
      method: "numbers",
      numbers: [1, 8, 1], // upper=1(乾), lower=8(坤) -> 天地否 (000111), moving=1 (初爻 6->1 => 天雷无妄 100111, 六合变六冲!)
      castTime: "2025-02-04 15:30:00",
    });
    expect(numChart.primaryHexagram.fullName).toBe("天地否");
    expect(numChart.changedHexagram?.fullName).toBe("天雷无妄");
    expect(numChart.hexagramTags).toContain("六合变六冲");

    // Test datetime casting
    const dtChart = castLiuyaoChart({
      question: "时间起卦测试",
      method: "datetime",
      castTime: "2025-02-04 15:30:00",
    });
    expect(dtChart.movingPositions.length).toBe(1);
    expect(dtChart.primaryHexagram.kingWenNumber).toBeGreaterThanOrEqual(1);
  });

  test("covers Day Broken (日破), True Empty (真空), Retreat God (化退神), Return Overcome (化回头克), Into Extinction (化绝), and FanYin/FuYin (反吟/伏吟)", () => {
    // 1. 乾为天 with line 3 moving [7, 7, 9, 7, 7, 7] -> 天泽履
    //    Cast on 2025-02-05 15:30: Month = 戊寅, Day = 乙巳 (XunKong = [寅, 卯])
    //    Line 3: 甲辰土 (9动) -> 丁丑土 (辰->丑 = 化退神!)
    //    Also test static weak line clashed by Day Branch (日破) & True Empty (真空):
    //    On 戊寅月 (木旺, 火相, 水休, 金囚, 土死), 庚申日 (申冲寅, XunKong = [子, 丑]):
    //    Wait: 2025-02-10 12:00 is 戊寅月 庚戌日 (XunKong=[寅,卯]); 2025-02-08 12:00 is 戊寅月 戊申日 (XunKong=[寅,卯]).
    //    Let's check 2025-02-06 12:00: 戊寅月 丙午日 (XunKong=[寅,卯]):
    //      In 乾为天 [7, 7, 9, 7, 7, 7]:
    //      - Line 1: 甲子水 (7静): 寅月休, 午日耗气(水克火), 午冲子 (isDayClash) -> no root strength => 日破!
    //      - Line 3: 甲辰土 (9动) -> 丁丑土: 辰化丑 => 化退神!
    const retreatAndDayBroken = castLiuyaoChart({
      question: "测试日破与化退神",
      method: "manual_lines",
      lines: [7, 7, 9, 7, 7, 7],
      castTime: "2025-02-06 12:00:00",
    });
    expect(retreatAndDayBroken.fourPillars.month).toBe("戊寅");
    expect(retreatAndDayBroken.fourPillars.day).toBe("丙午");
    expect(retreatAndDayBroken.lines[0]!.stemBranch).toBe("甲子");
    expect(retreatAndDayBroken.lines[0]!.relations.isDayBroken).toBe(true);
    expect(retreatAndDayBroken.lines[0]!.relations.isDarkMove).toBe(false);
    expect(retreatAndDayBroken.lines[0]!.tags).toContain("日破");
    expect(retreatAndDayBroken.lines[2]!.relations.isRetreatGod).toBe(true);
    expect(retreatAndDayBroken.lines[2]!.tags).toContain("化退神");

    // 2. True Empty (真空): 2025-02-14 12:00 -> 戊寅月 甲寅日 (XunKong = [子, 丑])
    //    In 乾为天 [7, 7, 7, 7, 7, 7], Line 1 is 甲子水 (7静):
    //    寅月休, 寅日泄气(水生木), 子 in [子, 丑] -> 真空!
    const trueEmptyChart = castLiuyaoChart({
      question: "测试真空",
      method: "manual_lines",
      lines: [7, 7, 7, 7, 7, 7],
      castTime: "2025-02-14 12:00:00",
    });
    expect(trueEmptyChart.fourPillars.day).toBe("甲寅");
    expect(trueEmptyChart.fourPillars.xunKong).toEqual(["子", "丑"]);
    expect(trueEmptyChart.lines[0]!.relations.isXunKong).toBe(true);
    expect(trueEmptyChart.lines[0]!.relations.xunKongStatus).toBe("真空");

    // 3. Return Overcome (化回头克) & Into Extinction (化绝) & Hexagram FanYin/FuYin:
    //    - 震为雷 (100100) -> 巽为风 (011011) via [9, 6, 6, 9, 6, 6]:
    //      震 inner [庚子, 庚寅, 庚辰], outer [庚午, 庚申, 庚戌]
    //      巽 inner [辛丑, 辛亥, 辛酉], outer [辛未, 辛巳, 辛卯]
    //      Line 2: 庚寅木 -> 辛亥水 (回头生); Line 3: 庚辰土 -> 辛酉金; Line 5: 庚申金 -> 辛巳火 (火克金 = 化回头克!)
    //      Wait: 金绝在寅, 木绝在申! What gives 木 -> 申 (化绝 & 化回头克)?
    //      Outer 巽 (011: [未, 巳, 卯]) -> line 6 is 辛卯木; outer 坎 (010) is [申, 戌, 子] (pos6=子).
    //      Outer 坤 (000: [丑, 亥, 酉]) -> line 6 is 癸酉金; flip line 6 (6: 0->1) -> 艮 (001: [戌, 子, 寅])!
    //      LOOK! 坤为地 top line (line 6) is 癸酉金 (rawValue=6 -> moves to 1 => 山地剥, outer 艮 top line = 丙寅木)!
    //      金绝在寅! So 癸酉金 动化 丙寅木 = 化绝!
    //      And reversely: 山地剥 [8, 8, 8, 8, 8, 9] top line is 丙寅木 (9动 -> 坤为地 top line 癸酉金):
    //      金克木 = 化回头克!
    const intoExtinctionChart = castLiuyaoChart({
      question: "测试化绝",
      method: "manual_lines",
      lines: [8, 8, 8, 8, 8, 6], // 坤为地 -> 山地剥 (上六 癸酉金 动化 丙寅木 = 化绝)
      castTime: "2025-02-04 15:30:00",
    });
    expect(intoExtinctionChart.lines[5]!.stemBranch).toBe("癸酉");
    expect(intoExtinctionChart.lines[5]!.changed?.stemBranch).toBe("丙寅");
    expect(intoExtinctionChart.lines[5]!.relations.isIntoExtinction).toBe(true);
    expect(intoExtinctionChart.lines[5]!.tags).toContain("化绝");

    const returnOvercomeChart = castLiuyaoChart({
      question: "测试化回头克",
      method: "manual_lines",
      lines: [8, 8, 8, 8, 8, 9], // 山地剥 -> 坤为地 (上九 丙寅木 动化 癸酉金 = 化回头克)
      castTime: "2025-02-04 15:30:00",
    });
    expect(returnOvercomeChart.lines[5]!.stemBranch).toBe("丙寅");
    expect(returnOvercomeChart.lines[5]!.changed?.stemBranch).toBe("癸酉");
    expect(returnOvercomeChart.lines[5]!.relations.isReturnOvercome).toBe(true);
    expect(returnOvercomeChart.lines[5]!.tags).toContain("化回头克");

    // 4. FuYin (内外伏吟: 乾为天 [9, 7, 7, 9, 7, 7] -> Wait: 乾 inner [子,寅,辰] & 震 inner [子,寅,辰] have identical branches!)
    //    乾 (111) -> 震 (100) by moving lines 2 & 3: [7, 9, 9, 7, 9, 9] (乾为天 -> 震为雷):
    //    All 6 branches are [子,寅,辰,午,申,戌] -> [子,寅,辰,午,申,戌]!
    //    Moving lines 2, 3, 5, 6 each have lineBranch === changedBranch (爻变伏吟), and hexagram has 内外伏吟!
    const fuYinChart = castLiuyaoChart({
      question: "测试内外伏吟",
      method: "manual_lines",
      lines: [7, 9, 9, 7, 9, 9],
      castTime: "2025-02-04 15:30:00",
    });
    expect(fuYinChart.primaryHexagram.fullName).toBe("乾为天");
    expect(fuYinChart.changedHexagram?.fullName).toBe("震为雷");
    expect(fuYinChart.hexagramTags).toContain("内外伏吟");
    expect(fuYinChart.lines[1]!.relations.isFuYin).toBe(true);

    // 5. FanYin (内外反吟: 坤为地 [8,8,8,8,8,8] -> 巽为风 [011011] via [8, 6, 6, 8, 6, 6]):
    //    坤 branches: [未, 巳, 卯, 丑, 亥, 酉]; 巽 branches: [丑, 亥, 酉, 未, 巳, 卯] -> every branch clashes (丑未/巳亥/卯酉)!
    const fanYinChart = castLiuyaoChart({
      question: "测试内外反吟",
      method: "manual_lines",
      lines: [8, 6, 6, 8, 6, 6],
      castTime: "2025-02-04 15:30:00",
    });
    expect(fanYinChart.primaryHexagram.fullName).toBe("坤为地");
    expect(fanYinChart.changedHexagram?.fullName).toBe("巽为风");
    expect(fanYinChart.hexagramTags).toContain("内外反吟");
    expect(fanYinChart.lines[1]!.relations.isFanYin).toBe(true);
    expect(fanYinChart.lines[1]!.tags).toContain("爻变反吟");
  });
});
