import { describe, expect, test } from "bun:test";
import { statSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildHeavenlyGeneralsMap,
  buildPalacesAndFourLessons,
  castDaliurenChart,
  computeXunAndDunGan,
  DAY_STEM_JI_GONG,
  deriveJiuZongMen,
  EARTHLY_BRANCHES,
  HEAVENLY_STEMS,
  MONTH_GENERAL_NAMES,
} from "../src/engines/daliuren";
import { appendHistoryRecord, listHistoryRecords } from "../src/store/history";
import type { EarthlyBranch, FourPillarsInfo, HeavenlyStem } from "../src/types";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const ROOT = resolve(import.meta.dir, "..");

function build60JiaZi(): Array<[HeavenlyStem, EarthlyBranch]> {
  const out: Array<[HeavenlyStem, EarthlyBranch]> = [];
  for (let i = 0; i < 60; i++) {
    out.push([HEAVENLY_STEMS[i % 10]!, EARTHLY_BRANCHES[i % 12]!]);
  }
  return out;
}

describe("M5: Da Liu Ren deterministic engine, 720-lesson JiuZongMen verification, ShenSha, Patterns & Classics", () => {
  test("720 canonical lessons (60 JiaZi days × 12 ZhanShi with YueJiang Zi) all derive 3 transmissions cleanly and match classical JiuZongMen distribution", () => {
    const jiaZi = build60JiaZi();
    expect(jiaZi.length).toBe(60);

    const counts: Record<string, number> = {};
    const subCounts: Record<string, number> = {};
    let total = 0;

    for (const [dayStem, dayBranch] of jiaZi) {
      const xun = computeXunAndDunGan(dayStem, dayBranch);
      for (const zhanShi of EARTHLY_BRANCHES) {
        const yueJiang: EarthlyBranch = "子";
        const gen = buildHeavenlyGeneralsMap({
          dayStem,
          zhanShi,
          yueJiang,
          nobleRule: "jia_wu_geng",
        });
        const fp: FourPillarsInfo = {
          year: "丙午",
          yearStem: "丙",
          yearBranch: "午",
          month: "辛卯",
          monthStem: "辛",
          monthBranch: "卯",
          day: dayStem + dayBranch,
          dayStem,
          dayBranch,
          hour: "甲" + zhanShi,
          hourStem: "甲",
          hourBranch: zhanShi,
          xunKong: xun.xunKong,
          prevJieQi: "惊蛰",
          nextJieQi: "春分",
          lunarDateText: "丙午年二月",
          solarDateText: "2026-03-21 10:00:00",
        };
        const { palaces, fourLessons } = buildPalacesAndFourLessons({
          fourPillars: fp,
          yueJiang,
          zhanShi,
          dunGanByBranch: xun.dunGanByBranch,
          generalByHeavenBranch: gen.generalByHeavenBranch,
        });
        expect(palaces.length).toBe(12);
        expect(fourLessons.length).toBe(4);

        const jzm = deriveJiuZongMen({
          dayStem,
          dayBranch,
          xunKong: xun.xunKong,
          yueJiang,
          zhanShi,
          fourLessons,
          dunGanByBranch: xun.dunGanByBranch,
          generalByHeavenBranch: gen.generalByHeavenBranch,
          sheHaiMode: "guijia",
        });

        expect(jzm.transmissions.length).toBe(3);
        for (const tr of jzm.transmissions) {
          expect(EARTHLY_BRANCHES).toContain(tr.branch);
          expect(tr.general.length).toBe(2);
        }
        counts[jzm.zongmen] = (counts[jzm.zongmen] ?? 0) + 1;
        subCounts[jzm.subPattern] = (subCounts[jzm.subPattern] ?? 0) + 1;
        total++;
      }
    }

    expect(total).toBe(720);
    // Exact canonical 720-lesson partition under《御定六壬直指》/《大六壬指南》:
    // 伏吟=60, 反吟=60, 八专=16 (不含伏吟反吟与癸丑有克), 别责=9, 昴星=16 (刚日4+柔日12), 遥克=65 (蒿矢40+弹射25),
    // 贼克=337, 比用=81, 涉害=76 -> 60+60+16+9+16+65+337+81+76 = 720
    expect(counts).toEqual({
      贼克: 337,
      比用: 81,
      涉害: 76,
      遥克: 65,
      昴星: 16,
      别责: 9,
      八专: 16,
      伏吟: 60,
      反吟: 60,
    });
    expect(subCounts["虎视"]).toBe(4);
    expect(subCounts["冬蛇掩目"]).toBe(12);
    expect(subCounts["独足"]).toBe(1); // 己未日酉加未三传皆酉
    expect(subCounts["无依(井栏射)"]).toBe(6); // 六丑未日反吟无克
  });

  test("classical golden lessons match《大六壬指南》&《御定六壬直指》: GuiChou boundary, DuZu, BieZe, MaoXing, FuYin DuChuan, FanYin JingLanShe, and SheHai GuiJia vs MengZhongJi", () => {
    // 1. 癸丑日伏吟（子将子时）：第一课丑土上克癸水，严格从伏吟有克发用[丑-戌-未]，绝不误入无克八专！
    const guiChouFuYin = castDaliurenChart({
      question: "癸丑日伏吟有克边界验证",
      method: "manual",
      dayPillarOverride: "癸丑",
      yueJiangOverride: "丑",
      hourBranchOverride: "丑",
    });
    expect(DAY_STEM_JI_GONG["癸"]).toBe("丑");
    expect(guiChouFuYin.jiuZongMen.zongmen).toBe("伏吟");
    expect(guiChouFuYin.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["丑", "戌", "未"]);

    // 癸丑日非伏吟（如子将寅时 -> 丑上亥，亥上酉，无上下克? 不：第一课亥水与癸水比和，第二课酉金生亥水，第三课亥水与丑土：丑土下贼亥水！癸丑日丑土必有课克或遥克，720课零入八专！）
    for (const hb of EARTHLY_BRANCHES) {
      const gc = castDaliurenChart({
        question: "癸丑12时遍历",
        method: "manual",
        dayPillarOverride: "癸丑",
        yueJiangOverride: "子",
        hourBranchOverride: hb,
      });
      expect(gc.jiuZongMen.zongmen).not.toBe("八专");
    }

    // 2. 八专独足格：己未日 酉加未（如子将戌时，干支上皆酉 -> 柔日第四课酉逆数三神酉、申、未? 等一下：己未日子将戌时，未上酉，酉上亥！第四课上神为亥，逆数三神亥1、戌2、酉3 -> 初传酉，中末归干上酉 -> 三传皆酉！）
    const duZu = castDaliurenChart({
      question: "己未日独足课验证",
      method: "manual",
      dayPillarOverride: "己未",
      yueJiangOverride: "子",
      hourBranchOverride: "戌",
    });
    expect(duZu.jiuZongMen.zongmen).toBe("八专");
    expect(duZu.jiuZongMen.subPattern).toBe("独足");
    expect(duZu.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["酉", "酉", "酉"]);

    // 3. 刚日昴星（虎视）：戊寅日 子将申时 -> 酉宫上神丑为初传，支上午中传，干上酉末传
    const maoYang = castDaliurenChart({
      question: "刚日昴星虎视验证",
      method: "manual",
      dayPillarOverride: "戊寅",
      yueJiangOverride: "子",
      hourBranchOverride: "申",
    });
    expect(maoYang.jiuZongMen.zongmen).toBe("昴星");
    expect(maoYang.jiuZongMen.subPattern).toBe("虎视");
    expect(maoYang.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["丑", "午", "酉"]);

    // 4. 柔日昴星（冬蛇掩目）：丁亥日 子将酉时 -> 天盘酉下地盘午为初传，干上戌中传，支上寅末传
    const maoYin = castDaliurenChart({
      question: "柔日昴星冬蛇掩目验证",
      method: "manual",
      dayPillarOverride: "丁亥",
      yueJiangOverride: "子",
      hourBranchOverride: "酉",
    });
    expect(maoYin.jiuZongMen.zongmen).toBe("昴星");
    expect(maoYin.jiuZongMen.subPattern).toBe("冬蛇掩目");
    expect(maoYin.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["午", "戌", "寅"]);

    // 5. 刚日别责 & 柔日别责
    const bieYang = castDaliurenChart({
      question: "戊辰日别责验证",
      method: "manual",
      dayPillarOverride: "戊辰",
      yueJiangOverride: "子",
      hourBranchOverride: "亥",
    });
    expect(bieYang.jiuZongMen.zongmen).toBe("别责");
    // 戊合癸(寄丑)，丑上神为寅 -> 初传寅，中末归干上午
    expect(bieYang.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["寅", "午", "午"]);

    const bieYin = castDaliurenChart({
      question: "辛丑日别责验证",
      method: "manual",
      dayPillarOverride: "辛丑",
      yueJiangOverride: "子",
      hourBranchOverride: "酉",
    });
    expect(bieYin.jiuZongMen.zongmen).toBe("别责");
    // 丑支前三合为巳 -> 初传巳，中末归干上丑
    expect(bieYin.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["巳", "丑", "丑"]);

    // 6. 伏吟杜传（初传自刑取支上/干上，二传再自刑或互刑取冲）：壬辰日 子将子时 & 壬子日 子将子时
    const fuDu1 = castDaliurenChart({
      question: "壬辰伏吟杜传双自刑",
      method: "manual",
      dayPillarOverride: "壬辰",
      yueJiangOverride: "子",
      hourBranchOverride: "子",
    });
    // 壬寄亥自刑 -> 中传取支上辰 -> 辰又自刑 -> 末传取辰冲戌 -> [亥, 辰, 戌]
    expect(fuDu1.jiuZongMen.subPattern).toBe("自任·杜传");
    expect(fuDu1.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["亥", "辰", "戌"]);

    const fuDu2 = castDaliurenChart({
      question: "壬子伏吟子卯互刑末传取冲",
      method: "manual",
      dayPillarOverride: "壬子",
      yueJiangOverride: "子",
      hourBranchOverride: "子",
    });
    // 初亥自刑 -> 中取支上子 -> 子刑卯 -> [亥, 子, 卯]；再测辛卯日？辛寄戌不自刑。测癸卯？癸有克。测丁卯？丁寄未刑丑刑戌。
    expect(fuDu2.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["亥", "子", "卯"]);

    // 戊子日伏吟：戊寄巳 -> 初巳刑申 -> 申刑寅 [巳, 申, 寅]; 己卯日伏吟：柔日取支上卯 -> 卯刑子 -> 子又刑卯回初传，故末传取子冲午 -> [卯, 子, 午]！
    const fuZiMao = castDaliurenChart({
      question: "己卯伏吟子卯互刑取冲",
      method: "manual",
      dayPillarOverride: "己卯",
      yueJiangOverride: "子",
      hourBranchOverride: "子",
    });
    expect(fuZiMao.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["卯", "子", "午"]);

    // 7. 反吟无克井栏射：辛丑日 子将午时 -> 丑驿马在亥，中传支上未，末传干上辰
    const fanWuYi = castDaliurenChart({
      question: "辛丑反吟井栏射",
      method: "manual",
      dayPillarOverride: "辛丑",
      yueJiangOverride: "子",
      hourBranchOverride: "午",
    });
    expect(fanWuYi.jiuZongMen.zongmen).toBe("反吟");
    expect(fanWuYi.jiuZongMen.subPattern).toBe("无依(井栏射)");
    expect(fanWuYi.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["亥", "未", "辰"]);

    // 8. 涉害归家计克 vs 孟仲季直取法对比：庚午日 子将申时（第二课辰临子涉2克 vs 第四课寅临戌涉2克 -> 同深辰临四仲子为察微；若甲辰日卯将戌时：未临寅孟涉4克 vs 子临未季涉3克 vs 寅临酉仲涉2克，两种模式皆取未！）
    // 找一个季宫涉害深于孟/仲宫的经典课例：丙子日 卯将辰时？让我们直接验证涉害细节对象
    // 甲辰日卯将戌时：未(阴)不比，子(阳)临未季涉3克 vs 寅(阳)临酉仲涉2克 -> 归家计克取子，孟仲季直取法取寅！
    const sheHaiGuiJia = castDaliurenChart({
      question: "甲辰日卯将戌时归家计克涉害验证",
      method: "manual",
      dayPillarOverride: "甲辰",
      yueJiangOverride: "卯",
      hourBranchOverride: "戌",
      sheHaiMode: "guijia",
    });
    expect(sheHaiGuiJia.jiuZongMen.zongmen).toBe("涉害");
    expect(sheHaiGuiJia.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["子", "巳", "戌"]);
    expect(sheHaiGuiJia.jiuZongMen.sheHaiDetails?.length).toBe(2);

    const sheHaiMengZhongJi = castDaliurenChart({
      question: "甲辰日卯将戌时孟仲季直取法验证",
      method: "manual",
      dayPillarOverride: "甲辰",
      yueJiangOverride: "卯",
      hourBranchOverride: "戌",
      sheHaiMode: "mengzhongji",
    });
    expect(sheHaiMengZhongJi.jiuZongMen.zongmen).toBe("涉害");
    expect(sheHaiMengZhongJi.jiuZongMen.subPattern).toBe("察微");
    expect(sheHaiMengZhongJi.jiuZongMen.transmissions.map((t) => t.branch)).toEqual(["寅", "未", "子"]);
  });

  test("exact ZhongQi solar term transition switches YueJiang at the second of ChunFen, and dual Nobleman rules + CW/CCW generals work deterministically", () => {
    // 2026 春分 exact instant in lunar-javascript: 2026-03-20 22:45:59
    const beforeChunFen = castDaliurenChart({
      question: "春分前一分钟仍用雨水亥将",
      castTime: "2026-03-20 22:44:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(beforeChunFen.yueJiang).toBe("亥");
    expect(beforeChunFen.yueJiangName).toBe(MONTH_GENERAL_NAMES["亥"]);

    const afterChunFen = castDaliurenChart({
      question: "春分后一分钟换用春分戌将",
      castTime: "2026-03-20 22:47:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(afterChunFen.yueJiang).toBe("戌");
    expect(afterChunFen.yueJiangName).toBe("河魁");

    // Dual Nobleman rule on 甲午日 巳时 (昼贵) with 戌将:
    // jia_wu_geng: 甲昼贵在丑，丑临申（巳~戌为逆行）
    // jia_yang_wu_geng: 甲昼贵在未，未临寅（亥~辰为顺行）
    const nobleMingQing = castDaliurenChart({
      question: "甲戊庚牛羊昼贵测试",
      method: "manual",
      dayPillarOverride: "甲午",
      yueJiangOverride: "戌",
      hourBranchOverride: "巳",
      nobleRule: "jia_wu_geng",
    });
    expect(nobleMingQing.isDayNoble).toBe(true);
    expect(nobleMingQing.nobleHeavenBranch).toBe("丑");
    expect(nobleMingQing.nobleEarthBranch).toBe("申");
    expect(nobleMingQing.nobleDirection).toBe("逆行");

    const nobleRenGui = castDaliurenChart({
      question: "甲羊戊庚牛昼贵测试",
      method: "manual",
      dayPillarOverride: "甲午",
      yueJiangOverride: "戌",
      hourBranchOverride: "巳",
      nobleRule: "jia_yang_wu_geng",
    });
    expect(nobleRenGui.nobleHeavenBranch).toBe("未");
    expect(nobleRenGui.nobleEarthBranch).toBe("寅");
    expect(nobleRenGui.nobleDirection).toBe("顺行");
  });

  test("classics.ts dictionary stays lightweight (< 30KB), returns 4..10 real classical notes per chart, and history.ts preserves backward compatibility with lr_ prefix", () => {
    const classicsPath = join(ROOT, "src", "engines", "daliuren", "classics.ts");
    const stat = statSync(classicsPath);
    expect(stat.size).toBeLessThan(30 * 1024);

    const chart = castDaliurenChart({
      question: "神煞年命与历史兼容测试",
      method: "number",
      number: 8,
      castTime: "2026-03-21 15:20:00",
      birthYear: 1992,
      gender: "female",
    });
    expect(chart.zhanShi).toBe("未"); // 8 -> 未
    expect(chart.shenSha.length).toBeGreaterThanOrEqual(20);
    expect(chart.classicalNotes.length).toBeGreaterThanOrEqual(4);
    expect(chart.classicalNotes.length).toBeLessThanOrEqual(10);
    expect(chart.nianMing?.benMingStemBranch).toBe("壬申");
    // 1992 -> 2026 nominalAge = 35; 女起壬申(idx 8)逆行 34 步 -> (8 - 34 + 60) % 60 = 34 -> 戊戌!
    expect(chart.nianMing?.nominalAge).toBe(35);
    expect(chart.nianMing?.xingNianStemBranch).toBe("戊戌");

    const tempDir = mkdtempSync(join(tmpdir(), "eta-lr-hist-"));
    try {
      const rec = appendHistoryRecord(
        {
          type: "daliuren",
          question: chart.question,
          summary: "甲午日 戌将未时 · 大六壬测试",
          payload: chart,
        },
        { dataDir: tempDir },
      );
      expect(rec.recordId.startsWith("lr_")).toBe(true);
      const listed = listHistoryRecords({ type: "daliuren" }, { dataDir: tempDir });
      expect(listed.length).toBe(1);
      expect(listed[0]?.recordId).toBe(rec.recordId);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
