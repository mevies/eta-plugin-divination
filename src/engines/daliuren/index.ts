import { Solar } from "lunar-javascript";
import type {
  DaliurenCastInput,
  DaliurenCastMethod,
  DaliurenChartResult,
  EarthlyBranch,
  FourPillarsInfo,
  HeavenlyStem,
  ZiHourMode,
} from "../../types";
import { computeXunKong } from "../liuyao/relations";
import { parseFlexibleDateTime, resolveTrueSolarTime } from "../solar-time";
import {
  buildHeavenlyGeneralsMap,
  buildPalacesAndFourLessons,
  computeNianMing,
  computeXunAndDunGan,
  DAY_STEM_JI_GONG,
  EARTHLY_BRANCHES,
  parseGanZhiPillar,
  resolveYueJiang,
} from "./board";
import { buildDaliurenClassicalNotes, sourceForDisplay } from "./classics";
import { deriveJiuZongMen } from "./jiuzongmen";
import { detectDaliurenPatterns } from "./patterns";
import { computeAndAttachShenSha } from "./shensha";

export * from "./board";
export * from "./classics";
export * from "./jiuzongmen";
export * from "./patterns";
export * from "./shensha";

function buildFourPillarsFromComponents(
  comp: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  },
  ziHourMode: ZiHourMode,
): FourPillarsInfo {
  const solar = Solar.fromYmdHms(
    comp.year,
    comp.month,
    comp.day,
    comp.hour,
    comp.minute,
    comp.second,
  );
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  eightChar.setSect(ziHourMode === "next_day" ? 1 : 2);

  const yearStem = eightChar.getYearGan() as HeavenlyStem;
  const yearBranch = eightChar.getYearZhi() as EarthlyBranch;
  const monthStem = eightChar.getMonthGan() as HeavenlyStem;
  const monthBranch = eightChar.getMonthZhi() as EarthlyBranch;
  const dayStem = eightChar.getDayGan() as HeavenlyStem;
  const dayBranch = eightChar.getDayZhi() as EarthlyBranch;
  const hourStem = eightChar.getTimeGan() as HeavenlyStem;
  const hourBranch = eightChar.getTimeZhi() as EarthlyBranch;

  const xunKong = computeXunKong(dayStem, dayBranch);
  const prevJq = lunar.getPrevJieQi(false);
  const nextJq = lunar.getNextJieQi(false);

  return {
    year: yearStem + yearBranch,
    yearStem,
    yearBranch,
    month: monthStem + monthBranch,
    monthStem,
    monthBranch,
    day: dayStem + dayBranch,
    dayStem,
    dayBranch,
    hour: hourStem + hourBranch,
    hourStem,
    hourBranch,
    xunKong,
    prevJieQi: prevJq ? prevJq.getName() : "",
    prevJieQiTime: prevJq ? prevJq.getSolar().toYmdHms() : undefined,
    nextJieQi: nextJq ? nextJq.getName() : "",
    nextJieQiTime: nextJq ? nextJq.getSolar().toYmdHms() : undefined,
    lunarDateText: lunar.getYearInChinese() + "年" + lunar.getMonthInChinese() + "月" + lunar.getDayInChinese(),
    solarDateText: solar.toYmdHms(),
  };
}

/** Main deterministic Da Liu Ren chart builder */
export function castDaliurenChart(
  input: DaliurenCastInput,
  options?: { now?: Date },
): DaliurenChartResult {
  const question = input.question?.trim() ?? "";
  if (!question) {
    throw new Error("question 不能为空");
  }

  const method: DaliurenCastMethod = input.method ?? "time";
  const ziHourMode: ZiHourMode = input.ziHourMode ?? "split";
  const useTrueSolarTime = input.useTrueSolarTime ?? true;
  const longitude = input.longitude ?? 120;
  const yueJiangMode = input.yueJiangMode ?? "zhongqi";
  const nobleRule = input.nobleRule ?? "jia_wu_geng";
  const sheHaiMode = input.sheHaiMode ?? "guijia";

  const parsedClock = parseFlexibleDateTime(input.castTime, options?.now);
  const solarTime = resolveTrueSolarTime({
    date: parsedClock.date,
    time: parsedClock.time,
    longitude,
    useTrueSolarTime,
    ziHourMode,
  });

  let fourPillars = buildFourPillarsFromComponents(
    solarTime.trueSolarComponents,
    ziHourMode,
  );

  // Apply manual pillar overrides if provided
  if (input.yearPillarOverride) {
    const p = parseGanZhiPillar(input.yearPillarOverride, "年柱");
    fourPillars = { ...fourPillars, year: p.pillar, yearStem: p.stem, yearBranch: p.branch };
  }
  if (input.monthPillarOverride) {
    const p = parseGanZhiPillar(input.monthPillarOverride, "月柱");
    fourPillars = { ...fourPillars, month: p.pillar, monthStem: p.stem, monthBranch: p.branch };
  }
  if (input.dayPillarOverride) {
    const p = parseGanZhiPillar(input.dayPillarOverride, "日柱");
    const xk = computeXunKong(p.stem, p.branch);
    fourPillars = {
      ...fourPillars,
      day: p.pillar,
      dayStem: p.stem,
      dayBranch: p.branch,
      xunKong: xk,
    };
  }
  if (input.hourPillarOverride) {
    const p = parseGanZhiPillar(input.hourPillarOverride, "时柱");
    fourPillars = { ...fourPillars, hour: p.pillar, hourStem: p.stem, hourBranch: p.branch };
  }

  // Resolve ZhanShi (正时 / 报数活时 / 指定占时)
  let zhanShi: EarthlyBranch = fourPillars.hourBranch;
  let castDetail: string;

  if (method === "number") {
    if (input.number === undefined || !Number.isInteger(input.number) || input.number < 1) {
      throw new Error("method=\"number\" 时必须提供正整数 number（1..12 对应子..亥活时）");
    }
    const idx = (input.number - 1) % 12;
    zhanShi = EARTHLY_BRANCHES[idx]!;
    castDetail =
      "报数活时起课：报数 " +
      input.number +
      " -> 折算第 " +
      (idx + 1) +
      " 支「" +
      zhanShi +
      "时」（正时为" +
      fourPillars.hour +
      "）";
  } else if (method === "manual") {
    if (input.hourBranchOverride) {
      zhanShi = input.hourBranchOverride;
    }
    castDetail =
      "指定课式起课：日柱" +
      fourPillars.day +
      "，占时「" +
      zhanShi +
      "时」";
  } else {
    if (input.hourBranchOverride) {
      zhanShi = input.hourBranchOverride;
      castDetail =
        "正时四柱兼活时覆写：四柱正时" +
        fourPillars.hour +
        "，改用活时「" +
        zhanShi +
        "时」";
    } else {
      castDetail =
        "正时起课：真太阳时 " +
        solarTime.trueSolarDate +
        " " +
        solarTime.trueSolarTime +
        "（" +
        fourPillars.hour +
        "）";
    }
  }

  // Resolve YueJiang
  const yjRes = resolveYueJiang({
    ...solarTime.trueSolarComponents,
    mode: yueJiangMode,
    override: input.yueJiangOverride,
  });

  // Xun & Dun-Gan
  const xunInfo = computeXunAndDunGan(fourPillars.dayStem, fourPillars.dayBranch);

  // 12 Heavenly Generals
  const nobleInfo = buildHeavenlyGeneralsMap({
    dayStem: fourPillars.dayStem,
    zhanShi,
    yueJiang: yjRes.yueJiang,
    nobleRule,
    isDayNobleOverride: input.isDayNoble,
  });

  // 12 Palaces & 4 Lessons
  const { palaces, fourLessons } = buildPalacesAndFourLessons({
    fourPillars,
    yueJiang: yjRes.yueJiang,
    zhanShi,
    dunGanByBranch: xunInfo.dunGanByBranch,
    generalByHeavenBranch: nobleInfo.generalByHeavenBranch,
  });

  // JiuZongMen & 3 Transmissions
  const jiuZongMen = deriveJiuZongMen({
    dayStem: fourPillars.dayStem,
    dayBranch: fourPillars.dayBranch,
    xunKong: xunInfo.xunKong,
    yueJiang: yjRes.yueJiang,
    zhanShi,
    fourLessons,
    dunGanByBranch: xunInfo.dunGanByBranch,
    generalByHeavenBranch: nobleInfo.generalByHeavenBranch,
    sheHaiMode,
  });

  // ShenSha (mutates palaces[].shenSha & transmissions[].shenSha in place and returns 25 ShenSha items)
  const shenSha = computeAndAttachShenSha({
    fourPillars,
    xunShouBranch: xunInfo.xunShouBranch,
    palaces,
    fourLessons,
    transmissions: jiuZongMen.transmissions,
  });

  // Optional BenMing & XingNian
  const nianMing =
    input.birthYear !== undefined
      ? computeNianMing({
          birthYear: input.birthYear,
          birthSolarDate: input.birthSolarDate,
          gender: input.gender ?? "male",
          castYear: solarTime.trueSolarComponents.year,
          castYearStem: fourPillars.yearStem,
          castYearBranch: fourPillars.yearBranch,
          yueJiang: yjRes.yueJiang,
          zhanShi,
          generalByHeavenBranch: nobleInfo.generalByHeavenBranch,
        })
      : undefined;

  // Classical Patterns (课体与毕法赋)
  const rawPatterns = detectDaliurenPatterns({
    fourPillars,
    xunShouBranch: xunInfo.xunShouBranch,
    nobleEarthBranch: nobleInfo.nobleEarthBranch,
    palaces,
    fourLessons,
    jiuZongMen,
    shenSha,
  });
  const patterns = rawPatterns.map((pat) => ({
    ...pat,
    classicalSource: sourceForDisplay(pat.classicalSource),
  }));

  // Deterministic Classical Quotes (4..10 entries)
  const classicalNotes = buildDaliurenClassicalNotes({
    jiuZongMen,
    fourLessons,
    patterns,
    nianMing,
  });

  return {
    question,
    castTimeIso: parsedClock.normalizedIso,
    solarTime,
    method,
    castDetail,
    fourPillars,
    zhanShi,
    yueJiang: yjRes.yueJiang,
    yueJiangName: yjRes.yueJiangName,
    yueJiangMode,
    yueJiangDetail: yjRes.detail,
    dayStemJiGong: DAY_STEM_JI_GONG[fourPillars.dayStem],
    xunName: xunInfo.xunName,
    xunShou: xunInfo.xunShou,
    nobleRule,
    isDayNoble: nobleInfo.isDayNoble,
    nobleHeavenBranch: nobleInfo.nobleHeavenBranch,
    nobleEarthBranch: nobleInfo.nobleEarthBranch,
    nobleDirection: nobleInfo.nobleDirection,
    palaces,
    fourLessons,
    jiuZongMen,
    ...(nianMing ? { nianMing } : {}),
    shenSha,
    patterns,
    classicalNotes,
  };
}
