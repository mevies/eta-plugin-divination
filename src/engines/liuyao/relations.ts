import type {
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  LineRelations,
  MonthStrength,
  SixSpirit,
} from "../../types";
import { BRANCH_ELEMENT, elementOvercomes, elementProduces } from "./najia";

export const SIX_SPIRIT_ORDER: readonly SixSpirit[] = [
  "青龙",
  "朱雀",
  "勾陈",
  "腾蛇",
  "白虎",
  "玄武",
];

const STEM_START_SPIRIT_INDEX: Record<HeavenlyStem, number> = {
  甲: 0, // 青龙
  乙: 0, // 青龙
  丙: 1, // 朱雀
  丁: 1, // 朱雀
  戊: 2, // 勾陈
  己: 3, // 腾蛇
  庚: 4, // 白虎
  辛: 4, // 白虎
  壬: 5, // 玄武
  癸: 5, // 玄武
};

/**
 * Six Spirits (六神) from bottom line (初爻, index 0) to top line (上爻, index 5) based on Day Stem.
 */
export function assignSixSpirits(
  dayStem: HeavenlyStem,
): [SixSpirit, SixSpirit, SixSpirit, SixSpirit, SixSpirit, SixSpirit] {
  const start = STEM_START_SPIRIT_INDEX[dayStem];
  const out: SixSpirit[] = [];
  for (let i = 0; i < 6; i++) {
    out.push(SIX_SPIRIT_ORDER[(start + i) % 6]!);
  }
  return out as [SixSpirit, SixSpirit, SixSpirit, SixSpirit, SixSpirit, SixSpirit];
}

const STEMS: readonly HeavenlyStem[] = [
  "甲",
  "乙",
  "丙",
  "丁",
  "戊",
  "己",
  "庚",
  "辛",
  "壬",
  "癸",
];

const BRANCHES: readonly EarthlyBranch[] = [
  "子",
  "丑",
  "寅",
  "卯",
  "辰",
  "巳",
  "午",
  "未",
  "申",
  "酉",
  "戌",
  "亥",
];

/**
 * Deterministic 10-day cycle Empty Branches (旬空) from Day Stem & Day Branch:
 *   leadBranchIndex = (branchIdx - stemIdx + 12) % 12
 *   empty1 = (leadBranchIndex + 10) % 12
 *   empty2 = (leadBranchIndex + 11) % 12
 */
export function computeXunKong(
  dayStem: HeavenlyStem,
  dayBranch: EarthlyBranch,
): [EarthlyBranch, EarthlyBranch] {
  const sIdx = STEMS.indexOf(dayStem);
  const bIdx = BRANCHES.indexOf(dayBranch);
  if (sIdx < 0 || bIdx < 0) {
    throw new Error(`Invalid stem/branch for XunKong: ${dayStem}${dayBranch}`);
  }
  const lead = (bIdx - sIdx + 12) % 12;
  return [BRANCHES[(lead + 10) % 12]!, BRANCHES[(lead + 11) % 12]!];
}

/** Earthly Branch Six Clashes (地支六冲) */
export const BRANCH_CLASH: Record<EarthlyBranch, EarthlyBranch> = {
  子: "午",
  午: "子",
  丑: "未",
  未: "丑",
  寅: "申",
  申: "寅",
  卯: "酉",
  酉: "卯",
  辰: "戌",
  戌: "辰",
  巳: "亥",
  亥: "巳",
};

/** Earthly Branch Six Harmonies (地支六合) */
export const BRANCH_HARMONY: Record<EarthlyBranch, EarthlyBranch> = {
  子: "丑",
  丑: "子",
  寅: "亥",
  亥: "寅",
  卯: "戌",
  戌: "卯",
  辰: "酉",
  酉: "辰",
  巳: "申",
  申: "巳",
  午: "未",
  未: "午",
};

/** Advancing God pairs (化进神: 寅->卯, 申->酉, 丑->辰, 未->戌) */
const ADVANCE_GOD_PAIRS: Partial<Record<EarthlyBranch, EarthlyBranch>> = {
  寅: "卯",
  申: "酉",
  丑: "辰",
  未: "戌",
};

/** Retreating God pairs (化退神: 卯->寅, 酉->申, 辰->丑, 戌->未) */
const RETREAT_GOD_PAIRS: Partial<Record<EarthlyBranch, EarthlyBranch>> = {
  卯: "寅",
  酉: "申",
  辰: "丑",
  戌: "未",
};

/**
 * Five-Element Tomb / Storage branch (墓库):
 *   木墓在未, 火墓在戌, 土墓在戌(水土同墓于辰/火土同墓于戌；京房六爻通行《增删卜易》《卜筮正宗》水土长生在申、墓在辰),
 *   金墓在丑, 水墓在辰.
 * Note: In Jingfang LiuYao (《卜筮正宗》 & 《增删卜易》 "水土长生在申，墓在辰，绝在巳"):
 *   木: 长生亥, 墓未, 绝申
 *   火: 长生寅, 墓戌, 绝亥
 *   金: 长生巳, 墓丑, 绝寅
 *   水: 长生申, 墓辰, 绝巳
 *   土: 长生申(水土同宫), 墓辰, 绝巳
 */
export const ELEMENT_TOMB_BRANCH: Record<FiveElement, EarthlyBranch> = {
  木: "未",
  火: "戌",
  金: "丑",
  水: "辰",
  土: "辰",
};

export const ELEMENT_EXTINCTION_BRANCH: Record<FiveElement, EarthlyBranch> = {
  木: "申",
  火: "亥",
  金: "寅",
  水: "巳",
  土: "巳",
};

export function isBranchClash(a: EarthlyBranch, b: EarthlyBranch): boolean {
  return BRANCH_CLASH[a] === b;
}

export function isBranchHarmony(a: EarthlyBranch, b: EarthlyBranch): boolean {
  return BRANCH_HARMONY[a] === b;
}

/**
 * Seasonal strength of a line's Five Element under the Month Branch (月建旺相休囚死):
 * - 同我者旺 (same as month element)
 * - 月生者相 (month element produces line element)
 * - 生月者休 (line element produces month element)
 * - 克月者囚 (line element overcomes month element)
 * - 月克者死 (month element overcomes line element)
 */
export function computeMonthStrength(
  monthBranch: EarthlyBranch,
  lineElement: FiveElement,
): MonthStrength {
  const monthElement = BRANCH_ELEMENT[monthBranch];
  if (monthElement === lineElement) return "旺";
  if (elementProduces(monthElement, lineElement)) return "相";
  if (elementProduces(lineElement, monthElement)) return "休";
  if (elementOvercomes(lineElement, monthElement)) return "囚";
  return "死";
}

export function computeDayEffect(
  dayBranch: EarthlyBranch,
  lineElement: FiveElement,
): LineRelations["dayEffect"] {
  const dayElement = BRANCH_ELEMENT[dayBranch];
  if (dayElement === lineElement) return "日扶";
  if (elementProduces(dayElement, lineElement)) return "日生";
  if (elementOvercomes(dayElement, lineElement)) return "日克";
  if (elementProduces(lineElement, dayElement)) return "泄气";
  return "耗气";
}

/**
 * Pre-compute full deterministic LiuYao line relations against Month Branch, Day Branch, XunKong, and Changed Line.
 */
export function evaluateLineRelations(params: {
  lineBranch: EarthlyBranch;
  lineElement: FiveElement;
  isMoving: boolean;
  changedBranch?: EarthlyBranch;
  changedElement?: FiveElement;
  monthBranch: EarthlyBranch;
  dayBranch: EarthlyBranch;
  xunKong: [EarthlyBranch, EarthlyBranch];
}): LineRelations {
  const {
    lineBranch,
    lineElement,
    isMoving,
    changedBranch,
    changedElement,
    monthBranch,
    dayBranch,
    xunKong,
  } = params;

  const monthStrength = computeMonthStrength(monthBranch, lineElement);
  const isMonthBroken = isBranchClash(monthBranch, lineBranch);
  const isMonthHarmony = isBranchHarmony(monthBranch, lineBranch);

  const dayEffect = computeDayEffect(dayBranch, lineElement);
  const isDayClash = isBranchClash(dayBranch, lineBranch);
  const isDayHarmony = isBranchHarmony(dayBranch, lineBranch);

  // Strong under month (旺/相, and not 月破) or supported by day (日生/日扶)
  const hasRootStrength =
    !isMonthBroken &&
    (monthStrength === "旺" ||
      monthStrength === "相" ||
      dayEffect === "日生" ||
      dayEffect === "日扶");

  // 暗动 vs 日破 applies strictly to STATIC lines clashed by Day Branch
  const isDarkMove = !isMoving && isDayClash && hasRootStrength;
  const isDayBroken = !isMoving && isDayClash && !hasRootStrength;

  const isXunKong = xunKong[0] === lineBranch || xunKong[1] === lineBranch;
  let xunKongStatus: LineRelations["xunKongStatus"] = "不空";
  if (isXunKong) {
    // 旺相逢空、动爻逢空、日辰生扶逢空皆为假空（待出空/冲空填实）；休囚死绝无气静爻且受克破为真空
    xunKongStatus = isMoving || hasRootStrength ? "假空" : "真空";
  }

  const movingRelations: string[] = [];
  let isReturnProduce = false;
  let isReturnOvercome = false;
  let isAdvanceGod = false;
  let isRetreatGod = false;
  let isIntoTomb = false;
  let isIntoExtinction = false;
  let isFanYin = false;
  let isFuYin = false;

  if (isMoving && changedBranch && changedElement) {
    if (ADVANCE_GOD_PAIRS[lineBranch] === changedBranch) {
      isAdvanceGod = true;
      movingRelations.push("化进神");
    }
    if (RETREAT_GOD_PAIRS[lineBranch] === changedBranch) {
      isRetreatGod = true;
      movingRelations.push("化退神");
    }
    if (elementProduces(changedElement, lineElement)) {
      isReturnProduce = true;
      movingRelations.push("化回头生");
    }
    if (elementOvercomes(changedElement, lineElement)) {
      isReturnOvercome = true;
      movingRelations.push("化回头克");
    }
    if (ELEMENT_TOMB_BRANCH[lineElement] === changedBranch) {
      isIntoTomb = true;
      movingRelations.push("化墓");
    }
    if (ELEMENT_EXTINCTION_BRANCH[lineElement] === changedBranch) {
      isIntoExtinction = true;
      movingRelations.push("化绝");
    }
    if (isBranchClash(lineBranch, changedBranch)) {
      isFanYin = true;
      movingRelations.push("爻变反吟");
    }
    if (lineBranch === changedBranch) {
      isFuYin = true;
      movingRelations.push("爻变伏吟");
    }
    if (isBranchHarmony(lineBranch, changedBranch)) {
      movingRelations.push("化六合");
    }
    if (xunKong[0] === changedBranch || xunKong[1] === changedBranch) {
      movingRelations.push("化空亡");
    }
    if (isBranchClash(monthBranch, changedBranch)) {
      movingRelations.push("化月破");
    }
  }

  return {
    monthStrength,
    isMonthBroken,
    isMonthHarmony,
    dayEffect,
    isDayClash,
    isDayHarmony,
    isDarkMove,
    isDayBroken,
    isXunKong,
    xunKongStatus,
    movingRelations,
    isReturnProduce,
    isReturnOvercome,
    isAdvanceGod,
    isRetreatGod,
    isIntoTomb,
    isIntoExtinction,
    isFanYin,
    isFuYin,
  };
}
