import { Solar } from "lunar-javascript";
import type {
  BinaryBit,
  ChangedYaoInfo,
  EarthlyBranch,
  FourPillarsInfo,
  HeavenlyStem,
  HexagramMeta,
  LiuyaoCastInput,
  LiuyaoChartResult,
  LiuyaoLineDetail,
  YaoValue,
  ZiHourMode,
} from "../../types";
import { parseFlexibleDateTime, resolveTrueSolarTime } from "../solar-time";
import { executeCast } from "./cast";
import { buildLiuyaoClassicalNotes, getZhouyiYaoCi } from "./classics";
import {
  assignHexagramNajia,
  bitsToBinaryString,
  getHexagramByBinary,
  resolveFuShenMap,
  TRIGRAM_BITS_TO_NAME,
} from "./najia";
import {
  assignSixSpirits,
  computeXunKong,
  evaluateLineRelations,
  isBranchClash,
} from "./relations";

export * from "./cast";
export * from "./classics";
export * from "./najia";
export * from "./relations";

const POSITION_LABELS: readonly [string, string, string, string, string, string] = [
  "初爻",
  "二爻",
  "三爻",
  "四爻",
  "五爻",
  "上爻",
];

/**
 * Opposite Trigram pairs in Xiantian/Jingfang Hexagram FanYin (卦变反吟):
 * 乾<->巽, 坤<->艮, 坎<->离, 震<->兑 (or inner/outer branch all clashed: 乾<->巽, 坤<->巽/艮).
 * Specifically, in 《卜筮正宗》 "卦变反吟":
 *   乾与巽互变 (天风姤/风天小畜 等内外对冲)、坤与巽/艮互变、坎与离互变、震与兑互变.
 */
const TRIGRAM_FANYIN_PAIR: Record<string, ReadonlySet<string>> = {
  乾: new Set(["巽"]),
  巽: new Set(["乾", "坤"]),
  坤: new Set(["巽", "艮"]),
  艮: new Set(["坤"]),
  坎: new Set(["离"]),
  离: new Set(["坎"]),
  震: new Set(["兑"]),
  兑: new Set(["震"]),
};

function yaoToPrimaryBit(v: YaoValue): BinaryBit {
  return v === 7 || v === 9 ? 1 : 0;
}

function yaoToChangedBit(v: YaoValue): BinaryBit {
  if (v === 9) return 0; // 老阳变阴
  if (v === 6) return 1; // 老阴变阳
  return v === 7 ? 1 : 0;
}

function yaoToMark(v: YaoValue): "○" | "×" | "—" | "--" {
  switch (v) {
    case 9:
      return "○";
    case 6:
      return "×";
    case 7:
      return "—";
    case 8:
      return "--";
  }
}

/**
 * Extract exact Solar-Term-based Four Pillars (月建严格按交节气切换，日辰按 ziHourMode 处理晚子时).
 */
export function buildFourPillars(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
  ziHourMode?: ZiHourMode;
}): FourPillarsInfo {
  const { year, month, day, hour, minute, second = 0, ziHourMode = "split" } = params;

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, second);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();

  // lunar-javascript EightChar sect:
  //   sect = 2 -> 23:00-23:59 keeps current day's Day Pillar (split early/late Zi)
  //   sect = 1 -> 23:00-23:59 advances Day Pillar to next day (next_day Zi)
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
  const prevJq = lunar.getPrevJieQi(true);
  const nextJq = lunar.getNextJieQi(true);

  return {
    year: `${yearStem}${yearBranch}`,
    yearStem,
    yearBranch,
    month: `${monthStem}${monthBranch}`,
    monthStem,
    monthBranch,
    day: `${dayStem}${dayBranch}`,
    dayStem,
    dayBranch,
    hour: `${hourStem}${hourBranch}`,
    hourStem,
    hourBranch,
    xunKong,
    prevJieQi: prevJq ? prevJq.getName() : "",
    prevJieQiTime: prevJq ? prevJq.getSolar().toYmdHms() : undefined,
    nextJieQi: nextJq ? nextJq.getName() : "",
    nextJieQiTime: nextJq ? nextJq.getSolar().toYmdHms() : undefined,
    lunarDateText: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    solarDateText: solar.toYmdHms(),
  };
}

function detectHexagramLevelTags(
  primary: HexagramMeta,
  changed: HexagramMeta | undefined,
  primaryBranches: readonly EarthlyBranch[],
  changedBranches: readonly EarthlyBranch[] | undefined,
): string[] {
  const tags: string[] = [];
  if (primary.isSixClash) tags.push("本卦六冲");
  if (primary.isSixHarmony) tags.push("本卦六合");
  if (primary.isYouHun) tags.push("游魂卦");
  if (primary.isGuiHun) tags.push("归魂卦");

  if (changed && changedBranches) {
    if (changed.isSixClash) tags.push("变卦六冲");
    if (changed.isSixHarmony) tags.push("变卦六合");
    if (primary.isSixClash && changed.isSixClash) tags.push("六冲变六冲");
    if (primary.isSixClash && changed.isSixHarmony) tags.push("六冲变六合");
    if (primary.isSixHarmony && changed.isSixClash) tags.push("六合变六冲");
    if (primary.isSixHarmony && changed.isSixHarmony) tags.push("六合变六合");

    // 卦变反吟 / 卦变伏吟 check on inner (0..2) and outer (3..5) trigrams
    const innerChanged = primary.lowerTrigram !== changed.lowerTrigram;
    const outerChanged = primary.upperTrigram !== changed.upperTrigram;

    const innerBranchFuYin =
      innerChanged &&
      primaryBranches[0] === changedBranches[0] &&
      primaryBranches[1] === changedBranches[1] &&
      primaryBranches[2] === changedBranches[2];
    const outerBranchFuYin =
      outerChanged &&
      primaryBranches[3] === changedBranches[3] &&
      primaryBranches[4] === changedBranches[4] &&
      primaryBranches[5] === changedBranches[5];

    if (innerBranchFuYin && outerBranchFuYin) {
      tags.push("内外伏吟");
    } else if (innerBranchFuYin) {
      tags.push("内卦伏吟");
    } else if (outerBranchFuYin) {
      tags.push("外卦伏吟");
    }

    const innerBranchFanYin =
      innerChanged &&
      (Boolean(TRIGRAM_FANYIN_PAIR[primary.lowerTrigram]?.has(changed.lowerTrigram)) ||
        (isBranchClash(primaryBranches[0]!, changedBranches[0]!) &&
          isBranchClash(primaryBranches[1]!, changedBranches[1]!) &&
          isBranchClash(primaryBranches[2]!, changedBranches[2]!)));

    const outerBranchFanYin =
      outerChanged &&
      (Boolean(TRIGRAM_FANYIN_PAIR[primary.upperTrigram]?.has(changed.upperTrigram)) ||
        (isBranchClash(primaryBranches[3]!, changedBranches[3]!) &&
          isBranchClash(primaryBranches[4]!, changedBranches[4]!) &&
          isBranchClash(primaryBranches[5]!, changedBranches[5]!)));

    if (innerBranchFanYin && outerBranchFanYin) {
      tags.push("内外反吟");
    } else if (innerBranchFanYin) {
      tags.push("内卦反吟");
    } else if (outerBranchFanYin) {
      tags.push("外卦反吟");
    }
  }

  return tags;
}

/**
 * Main deterministic LiuYao Jingfang Najia entry point.
 */
export function castLiuyaoChart(input: LiuyaoCastInput): LiuyaoChartResult {
  const question = input.question.trim() || "未命名占问";
  const method = input.method ?? "coin_random";
  const ziHourMode: ZiHourMode = input.ziHourMode ?? "split";

  const parsedClock = parseFlexibleDateTime(input.castTime);
  const useTrueSolarTime = input.useTrueSolarTime ?? input.longitude !== undefined;
  const solarTime = resolveTrueSolarTime({
    date: parsedClock.date,
    time: parsedClock.time,
    longitude: input.longitude ?? 120,
    useTrueSolarTime,
    ziHourMode,
  });

  const dtComponents = solarTime.trueSolarComponents;
  const castRaw = executeCast({
    method,
    lines: input.lines,
    numbers: input.numbers,
    dateTimeComponents: dtComponents,
    ziHourMode,
  });

  const fourPillars = buildFourPillars({
    ...dtComponents,
    ziHourMode,
  });

  const primaryBits = castRaw.lines.map(yaoToPrimaryBit);
  const changedBits = castRaw.lines.map(yaoToChangedBit);

  const primaryBinary = bitsToBinaryString(primaryBits);
  const changedBinary = bitsToBinaryString(changedBits);
  const hasMoving = castRaw.movingPositions.length > 0;

  const primaryHexagram = getHexagramByBinary(primaryBinary);
  const changedHexagram = hasMoving ? getHexagramByBinary(changedBinary) : undefined;

  const primaryNajia = assignHexagramNajia(
    primaryBinary,
    primaryHexagram.palaceElement,
  );
  // IMPORTANT: Changed hexagram's Six Relatives are ALWAYS evaluated against PRIMARY hexagram's palace element
  const changedNajia = hasMoving
    ? assignHexagramNajia(changedBinary, primaryHexagram.palaceElement)
    : undefined;

  const { missingRelatives, fuShenByPosition } = resolveFuShenMap(
    primaryHexagram,
    primaryNajia,
  );
  const spirits = assignSixSpirits(fourPillars.dayStem);

  const lineDetails: LiuyaoLineDetail[] = [];

  for (let i = 0; i < 6; i++) {
    const position = (i + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const rawValue = castRaw.lines[i]!;
    const isMoving = rawValue === 6 || rawValue === 9;
    const pLine = primaryNajia[i]!;
    const cLine = changedNajia ? changedNajia[i]! : undefined;

    let changedInfo: ChangedYaoInfo | undefined;
    if (isMoving && cLine) {
      changedInfo = {
        stem: cLine.stem,
        branch: cLine.branch,
        stemBranch: cLine.stemBranch,
        element: cLine.element,
        relative: cLine.relative,
        isXunKong:
          fourPillars.xunKong[0] === cLine.branch ||
          fourPillars.xunKong[1] === cLine.branch,
        isMonthBroken: isBranchClash(fourPillars.monthBranch, cLine.branch),
        isDayClash: isBranchClash(fourPillars.dayBranch, cLine.branch),
      };
    }

    const relations = evaluateLineRelations({
      lineBranch: pLine.branch,
      lineElement: pLine.element,
      isMoving,
      changedBranch: changedInfo?.branch,
      changedElement: changedInfo?.element,
      monthBranch: fourPillars.monthBranch,
      dayBranch: fourPillars.dayBranch,
      xunKong: fourPillars.xunKong,
    });

    const isShi = primaryHexagram.shiPosition === position;
    const isYing = primaryHexagram.yingPosition === position;
    const fuShen = fuShenByPosition.get(position);

    const tags: string[] = [];
    if (isShi) tags.push("世");
    if (isYing) tags.push("应");
    tags.push(`月${relations.monthStrength}`);
    if (relations.isMonthBroken) tags.push("月破");
    if (relations.isMonthHarmony) tags.push("月合");
    if (relations.dayEffect === "日生" || relations.dayEffect === "日克" || relations.dayEffect === "日扶") {
      tags.push(relations.dayEffect);
    }
    if (relations.isDarkMove) tags.push("暗动");
    if (relations.isDayBroken) tags.push("日破");
    if (relations.isDayHarmony) tags.push(isMoving ? "日合绊" : "日合");
    if (relations.isXunKong) tags.push(`旬空(${relations.xunKongStatus})`);
    for (const mr of relations.movingRelations) {
      tags.push(mr);
    }
    if (fuShen) {
      tags.push(`伏${fuShen.relative}${fuShen.stemBranch}(${fuShen.flyHiddenRelation})`);
    }

    lineDetails.push({
      position,
      positionLabel: POSITION_LABELS[i]!,
      rawValue,
      yinYang: rawValue === 7 || rawValue === 9 ? "阳" : "阴",
      isMoving,
      mark: yaoToMark(rawValue),
      stem: pLine.stem,
      branch: pLine.branch,
      stemBranch: pLine.stemBranch,
      element: pLine.element,
      relative: pLine.relative,
      spirit: spirits[i]!,
      isShi,
      isYing,
      fuShen,
      changed: changedInfo,
      relations,
      yaoCi: getZhouyiYaoCi(primaryHexagram.kingWenNumber, position),
      tags,
    });
  }

  const hexagramTags = detectHexagramLevelTags(
    primaryHexagram,
    changedHexagram,
    primaryNajia.map((x) => x.branch),
    changedNajia?.map((x) => x.branch),
  );

  const classicalNotes = buildLiuyaoClassicalNotes({
    primaryHexagram,
    changedHexagram,
    movingPositions: castRaw.movingPositions,
    hexagramTags,
    lines: lineDetails,
  });

  // Unused import guard for TRIGRAM_BITS_TO_NAME re-exported via najia
  void TRIGRAM_BITS_TO_NAME;

  return {
    question,
    castTimeIso: parsedClock.normalizedIso,
    solarTime,
    method,
    castDetail: castRaw.castDetail,
    fourPillars,
    primaryHexagram,
    changedHexagram,
    movingPositions: castRaw.movingPositions,
    hexagramTags,
    missingRelatives,
    classicalNotes,
    lines: lineDetails as LiuyaoChartResult["lines"],
  };
}
