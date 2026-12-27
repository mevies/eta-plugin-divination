/**
 * Deterministic BaZi (Four Pillars) chart foundation.
 *
 * Facts are calculated from lunar-javascript (solar terms, four pillars,
 * hidden stems, ten gods, luck cycles). Interpretation (格/用神/调候取舍)
 * deliberately remains in the bazi-reading skill: schools disagree, and
 * pretending a single "100% deterministic 用神" would be dishonest.
 */

import { Lunar, Solar } from "lunar-javascript";
import type { ZiHourMode } from "../types";
import {
  parseClockTimeString,
  parseSolarDateString,
  resolveTrueSolarTime,
} from "./solar-time";

export type BaziGender = "male" | "female";

export interface BaziBirthInput {
  name?: string;
  calendarType?: "solar" | "lunar";
  solarDate?: string;
  lunarDate?: string;
  isLeapMonth?: boolean;
  leapMonthMode?: "split_mid" | "current" | "next_month";
  time: string;
  gender: BaziGender;
  longitude?: number;
  useTrueSolarTime?: boolean;
  ziHourMode?: ZiHourMode;
  /** 钟表时若处于夏令时，可传 +60 表示钟表时间比标准时快 60 分钟（会先减掉）。 */
  dstAdjustMinutes?: number;
}

export interface BaziChartInput {
  birth: BaziBirthInput;
  targetYear?: number;
}

export interface BaziHiddenStem {
  stem: string;
  element: FiveElement;
  tenGod: string;
}

export interface BaziPillarInfo {
  position: "year" | "month" | "day" | "hour";
  label: "年柱" | "月柱" | "日柱" | "时柱";
  gan: string;
  zhi: string;
  ganZhi: string;
  ganElement: FiveElement;
  zhiElement: FiveElement;
  stemTenGod: string;
  hiddenStems: BaziHiddenStem[];
  naYin: string;
  twelveStage: string;
  xun: string;
  xunKong: string;
}

export interface BaziDaYunInfo {
  index: number;
  ganZhi: string;
  stemTenGod: string;
  branchMainQiTenGod: string;
  startYear: number;
  endYear: number;
  startAge: number;
  endAge: number;
  startSolar: string;
}

export interface BaziChartResult {
  name: string;
  gender: BaziGender;
  genderLabel: string;
  calendarType: "solar" | "lunar";
  inputDate: string;
  inputTime: string;
  solarTime: ReturnType<typeof resolveTrueSolarTime>;
  effectivePillarDate: string;
  effectivePillarTime: string;
  dstAdjustMinutes: number;
  lunarDateText: string;
  lunarDate: string;
  zodiac: string;
  targetYear: number;
  fourPillars: {
    year: BaziPillarInfo;
    month: BaziPillarInfo;
    day: BaziPillarInfo;
    hour: BaziPillarInfo;
  };
  dayMaster: {
    gan: string;
    element: FiveElement;
    yinYang: "阳" | "阴";
  };
  monthOrder: {
    zhi: string;
    element: FiveElement;
    season: string;
    prevJie: string;
    prevJieSolar: string;
    nextJie: string;
    nextJieSolar: string;
    dayMasterState: "旺" | "相" | "休" | "囚" | "死";
  };
  monthCommand: {
    zhi: string;
    mainQi: string;
    mainQiTenGod: string;
    hiddenStems: BaziHiddenStem[];
  };
  fiveElements: {
    visibleCounts: Record<FiveElement, number>;
    weightedScores: Record<FiveElement, number>;
    missing: FiveElement[];
    strongest: FiveElement;
    weakest: FiveElement;
    method: string;
  };
  strengthHint: {
    label: "身强" | "偏强" | "中和" | "偏弱" | "身弱";
    supportScore: number;
    drainScore: number;
    supportRatio: number;
    method: string;
    caveat: string;
  };
  tenGodCounts: Record<string, number>;
  xunKong: {
    day: string;
    year: string;
    month: string;
    hour: string;
  };
  extras: {
    taiYuan: string;
    taiXi: string;
    mingGong: string;
    shenGong: string;
  };
  tiaoHou: {
    source: string;
    dayStem: string;
    monthBranch: string;
    stems: string[];
    note: string;
  };
  luck: {
    direction: "顺行" | "逆行";
    startText: string;
    startSolar: string;
    note: string;
    daYun: BaziDaYunInfo[];
    targetDaYun: BaziDaYunInfo | null;
    jiaoYun: {
      date: string;
      from: string | null;
      to: string;
      note: string;
    } | null;
    targetLiuNian: {
      year: number;
      ganZhi: string;
      age: number;
      xunKong: string;
      liuYue: { month: string; ganZhi: string }[];
    } | null;
    beforeLuckStart: boolean;
  };
  classicalNotes: { source: string; quote: string; trigger: string }[];
  plainTextBoard: string;
}

type FiveElement = "木" | "火" | "土" | "金" | "水";

const GAN_WUXING: Record<string, FiveElement> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};
const ZHI_WUXING: Record<string, FiveElement> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火",
  午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水",
};
const ELEMENTS: FiveElement[] = ["木", "火", "土", "金", "水"];
const SHENG: Record<FiveElement, FiveElement> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const KE: Record<FiveElement, FiveElement> = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

const TIAN_GAN_YIN_YANG: Record<string, "阳" | "阴"> = {
  甲: "阳", 乙: "阴", 丙: "阳", 丁: "阴", 戊: "阳",
  己: "阴", 庚: "阳", 辛: "阴", 壬: "阳", 癸: "阴",
};

/** 十二长生：日干在四支的十二运（直接取自 lunar-javascript EightChar.getXxxDiShi）。 */
const SEASON_BY_ZHI: Record<string, string> = {
  寅: "春", 卯: "春", 辰: "四季月", 巳: "夏", 午: "夏", 未: "四季月",
  申: "秋", 酉: "秋", 戌: "四季月", 亥: "冬", 子: "冬", 丑: "四季月",
};
const SEASON_ELEMENT: Record<string, FiveElement> = {
  春: "木", 夏: "火", 秋: "金", 冬: "水", 四季月: "土",
};

/** 《滴天髓·十干体象》原文（据旧库精要、通行本）。 */
const TIAN_GAN_VERSES: Record<string, string> = {
  甲: "甲木参天，脱胎要火。春不容金，秋不容土。火炽乘龙，水宕骑虎。地润天和，植立千古。",
  乙: "乙木虽柔，刲羊解牛。怀丁抱丙，跨凤乘猴。虚湿之地，骑马亦忧。藤萝系甲，可春可秋。",
  丙: "丙火猛烈，欺霜侮雪。能煅庚金，逢辛反怯。土众成慈，水猖显节。虎马犬乡，甲木若来，必当焚灭。",
  丁: "丁火柔中，内性昭融。抱乙而孝，合壬而忠。旺而不烈，衰而不穷。如有嫡母，可秋可冬。",
  戊: "戊土固重，既中且正。静翕动辟，万物司命。水润物生，火燥物病。若在艮坤，怕冲宜静。",
  己: "己土卑湿，中正蓄藏。不愁木盛，不畏水狂。火少火晦，金多金光。若要物旺，宜助宜帮。",
  庚: "庚金带煞，刚健为最。得水而清，得火而锐。土润则生，土干则脆。能赢甲兄，输于乙妹。",
  辛: "辛金软弱，温润而清。畏土之叠，乐水之盈。能扶社稷，能救生灵。热则喜母，寒则喜丁。",
  壬: "壬水通河，能泄金气。刚中之德，周流不滞。通根透癸，冲天奔地。化则有情，从则相济。",
  癸: "癸水至弱，达于天津。得龙而运，功化斯神。不愁火土，不论庚辛。合戊见火，化象斯真。",
};

/**
 * 《穷通宝鉴》日干×月令调候用神速查（据旧库整理表，非原文点校）。
 * 仅作为"取用提示"；实际断命必须结合透藏、多寡、制化与格局。
 */
const TIAO_HOU: Record<string, Record<string, string[]>> = {
  甲: { 寅: ["丙", "癸"], 卯: ["庚", "丙", "丁", "戊", "己"], 辰: ["庚", "壬"], 巳: ["癸", "丁", "庚"], 午: ["癸", "丁", "庚"], 未: ["癸", "丁", "庚"], 申: ["庚", "丁", "壬"], 酉: ["庚", "丁", "丙"], 戌: ["庚", "甲", "丁", "壬", "癸"], 亥: ["庚", "丁", "丙", "戊"], 子: ["丁", "庚", "丙"], 丑: ["丁", "庚", "丙"] },
  乙: { 寅: ["丙", "癸"], 卯: ["丙", "癸"], 辰: ["癸", "丙", "戊"], 巳: ["癸"], 午: ["癸", "丙"], 未: ["癸", "丙"], 申: ["丙", "癸", "己"], 酉: ["癸", "丙", "丁"], 戌: ["癸", "辛"], 亥: ["丙", "戊"], 子: ["丙"], 丑: ["丙"] },
  丙: { 寅: ["壬", "庚"], 卯: ["壬", "己"], 辰: ["壬", "甲"], 巳: ["壬", "癸", "庚"], 午: ["壬", "庚"], 未: ["壬", "庚"], 申: ["壬", "戊"], 酉: ["壬", "癸"], 戌: ["甲", "壬"], 亥: ["甲", "戊", "庚", "壬"], 子: ["壬", "戊", "己"], 丑: ["甲", "壬"] },
  丁: { 寅: ["甲", "庚"], 卯: ["庚", "甲"], 辰: ["甲", "庚"], 巳: ["甲", "庚"], 午: ["壬", "庚", "癸"], 未: ["甲", "壬", "庚"], 申: ["甲", "庚", "丙", "戊"], 酉: ["甲", "庚", "丙", "戊"], 戌: ["甲", "庚", "戊"], 亥: ["甲", "庚"], 子: ["甲", "庚"], 丑: ["甲", "庚"] },
  戊: { 寅: ["丙", "甲", "癸"], 卯: ["丙", "甲", "癸"], 辰: ["甲", "丙", "癸"], 巳: ["甲", "丙", "癸"], 午: ["壬", "甲", "丙"], 未: ["癸", "丙", "甲"], 申: ["丙", "癸", "甲"], 酉: ["丙", "癸"], 戌: ["甲", "丙", "癸"], 亥: ["甲", "丙"], 子: ["丙", "甲"], 丑: ["丙", "甲"] },
  己: { 寅: ["丙", "甲", "庚"], 卯: ["甲", "癸", "丙"], 辰: ["丙", "癸", "甲"], 巳: ["癸", "丙"], 午: ["癸", "丙"], 未: ["癸", "丙"], 申: ["丙", "癸"], 酉: ["丙", "癸"], 戌: ["甲", "丙", "癸"], 亥: ["丙", "甲", "戊"], 子: ["丙", "甲", "戊"], 丑: ["丙", "甲", "戊"] },
  庚: { 寅: ["戊", "甲", "壬", "丙", "丁"], 卯: ["丁", "甲", "庚", "丙"], 辰: ["甲", "丁", "壬", "癸"], 巳: ["壬", "戊", "丙", "丁"], 午: ["壬", "癸"], 未: ["丁", "甲", "壬"], 申: ["丁", "甲"], 酉: ["丁", "甲", "丙"], 戌: ["甲", "壬"], 亥: ["丁", "丙"], 子: ["丁", "丙", "甲"], 丑: ["丙", "丁", "甲"] },
  辛: { 寅: ["己", "壬", "庚"], 卯: ["壬", "甲"], 辰: ["壬", "甲"], 巳: ["壬", "甲", "癸"], 午: ["壬", "己", "癸"], 未: ["壬", "庚", "甲"], 申: ["壬", "甲"], 酉: ["壬", "甲"], 戌: ["壬", "甲"], 亥: ["丙", "戊", "壬", "甲"], 子: ["丙", "戊", "甲", "壬"], 丑: ["丙", "壬", "甲"] },
  壬: { 寅: ["庚", "丙", "戊"], 卯: ["戊", "辛", "庚"], 辰: ["甲", "庚"], 巳: ["壬", "辛", "庚"], 午: ["癸", "庚", "辛"], 未: ["辛", "甲"], 申: ["戊", "丁"], 酉: ["甲", "庚"], 戌: ["甲", "丙"], 亥: ["戊", "丙", "庚"], 子: ["戊", "丙"], 丑: ["丙", "丁", "甲"] },
  癸: { 寅: ["辛", "丙"], 卯: ["庚", "辛"], 辰: ["丙", "辛", "甲"], 巳: ["辛", "庚"], 午: ["庚", "辛", "壬", "癸"], 未: ["庚", "辛", "壬", "癸"], 申: ["丁"], 酉: ["辛", "丙"], 戌: ["辛", "甲", "壬", "癸"], 亥: ["庚", "辛", "戊", "丁"], 子: ["丙", "戊"], 丑: ["丙", "丁"] },
};

function toNumber(value: number, digits = 2): number {
  return Math.round(value * 10 ** digits) / 10 ** digits;
}

function round2(value: number): number {
  return toNumber(value, 2);
}

function parseLunarDate(lunarStr: string): { year: number; month: number; day: number } {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(lunarStr.trim());
  if (!m) throw new Error(`Invalid lunar date "${lunarStr}": expected YYYY-MM-DD`);
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 30) {
    throw new Error(`Lunar date out of range: "${lunarStr}"`);
  }
  return { year, month, day };
}

function shiftClock(date: string, time: string, minutes: number): { date: string; time: string } {
  if (!minutes) return { date, time };
  const { year, month, day } = parseSolarDateString(date);
  const { hour, minute, second } = parseClockTimeString(time);
  const d = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  d.setUTCMinutes(d.getUTCMinutes() + minutes);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
  };
}

function getSeasonState(dayElement: FiveElement, monthBranch: string): "旺" | "相" | "休" | "囚" | "死" {
  const season = SEASON_BY_ZHI[monthBranch] ?? "四季月";
  const seasonElement = SEASON_ELEMENT[season]!;
  if (dayElement === seasonElement) return "旺";
  if (SHENG[seasonElement] === dayElement) return "相";
  if (SHENG[dayElement] === seasonElement) return "休";
  if (KE[dayElement] === seasonElement) return "囚";
  return "死";
}

const HIDDEN_WEIGHTS = [0.6, 0.3, 0.1];
const BRANCH_WEIGHTS = { year: 0.8, month: 1.8, day: 1.0, hour: 0.8 };
const STEM_WEIGHTS = { year: 0.8, month: 1.0, day: 1.0, hour: 0.8 };

function tenGodFor(dayGan: string, otherGan: string): string {
  // Ten-god lookup itself comes from lunar-javascript; this fallback is only used for luck stems.
  // Keep a tiny deterministic table to avoid recomputing via a whole new chart.
  const dayYY = TIAN_GAN_YIN_YANG[dayGan];
  const otherYY = TIAN_GAN_YIN_YANG[otherGan];
  const samePolarity = dayYY === otherYY;
  const de = GAN_WUXING[dayGan]!;
  const oe = GAN_WUXING[otherGan]!;
  if (de === oe) return samePolarity ? "比肩" : "劫财";
  if (SHENG[de] === oe) return samePolarity ? "食神" : "伤官";
  if (KE[de] === oe) return samePolarity ? "偏财" : "正财";
  if (SHENG[oe] === de) return samePolarity ? "偏印" : "正印";
  if (KE[oe] === de) return samePolarity ? "七杀" : "正官";
  return "未知";
}

function buildPillar(
  position: "year" | "month" | "day" | "hour",
  label: "年柱" | "月柱" | "日柱" | "时柱",
  gan: string,
  zhi: string,
  stemTenGod: string,
  hiddenStemsRaw: string[],
  hiddenTenGods: string[],
  naYin: string,
  twelveStage: string,
  xun: string,
  xunKong: string,
): BaziPillarInfo {
  return {
    position,
    label,
    gan,
    zhi,
    ganZhi: `${gan}${zhi}`,
    ganElement: GAN_WUXING[gan]!,
    zhiElement: ZHI_WUXING[zhi]!,
    stemTenGod,
    hiddenStems: hiddenStemsRaw.map((stem, i) => ({
      stem,
      element: GAN_WUXING[stem]!,
      tenGod: hiddenTenGods[i] ?? tenGodFor(gan, stem),
    })),
    naYin,
    twelveStage,
    xun,
    xunKong,
  };
}

/**
 * Core entry point: compute a complete deterministic BaZi facts chart.
 */
export function castBaziChart(input: BaziChartInput): BaziChartResult {
  const birth = input.birth;
  const calendarType = birth.calendarType ?? "solar";
  const ziHourMode: ZiHourMode = birth.ziHourMode ?? "split";
  const useTrueSolarTime = birth.useTrueSolarTime ?? true;
  const longitude = birth.longitude ?? 120;
  const targetYear = input.targetYear ?? new Date().getFullYear();
  if (!Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2100) {
    throw new Error(`targetYear must be an integer 1900..2100, got ${String(targetYear)}`);
  }
  parseClockTimeString(birth.time);
  const dstMinutes = birth.dstAdjustMinutes ?? 0;

  // 1) Normalize input to a solar anchor date.
  let anchorSolarDate: string;
  let displayInputDate: string;
  if (calendarType === "lunar") {
    if (!birth.lunarDate) throw new Error("lunarDate (YYYY-MM-DD) is required when calendarType is 'lunar'");
    const p = parseLunarDate(birth.lunarDate);
    const { hour, minute, second } = parseClockTimeString(birth.time);
    const signedMonth = birth.isLeapMonth ? -p.month : p.month;
    const lunar = Lunar.fromYmdHms(p.year, signedMonth, p.day, hour, minute, second);
    anchorSolarDate = lunar.getSolar().toYmd();
    displayInputDate = birth.lunarDate;
  } else {
    if (!birth.solarDate) throw new Error("solarDate (YYYY-MM-DD) is required when calendarType is 'solar'");
    parseSolarDateString(birth.solarDate);
    anchorSolarDate = birth.solarDate.trim();
    displayInputDate = anchorSolarDate;
  }

  // 2) Optional DST undo + True Solar Time correction.
  const clockAfterDst = shiftClock(anchorSolarDate, birth.time, -dstMinutes);
  const solarTime = resolveTrueSolarTime({
    date: clockAfterDst.date,
    time: clockAfterDst.time,
    longitude,
    useTrueSolarTime,
    ziHourMode,
  });

  // 3) Choose the exact wall-clock anchor used for pillars.
  //    - split: late Zi keeps day pillar on the true-solar date; lunar-javascript's
  //      late-Zi hour stem convention is the standard "晚子时" (next day's Zi stem).
  //    - next_day: shift to next day's early Zi hour so day AND hour pillar roll.
  let effectivePillarDate = solarTime.trueSolarDate;
  let effectivePillarTime = solarTime.trueSolarTime;
  if (solarTime.isLateZi && ziHourMode === "next_day") {
    const [y, m, d] = solarTime.trueSolarDate.split("-").map(Number);
    const next = new Date(Date.UTC(y!, m! - 1, d! + 1));
    const pad = (n: number) => String(n).padStart(2, "0");
    effectivePillarDate = `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
    effectivePillarTime = `00:${pad(Number(solarTime.trueSolarTime.slice(3, 5)))}:${pad(Number(solarTime.trueSolarTime.slice(6, 8)))}`;
  }

  // 4) Build library objects and read deterministic facts.
  const [ey, em, ed] = effectivePillarDate.split("-").map(Number);
  const [eh, emin, es] = effectivePillarTime.split(":").map(Number);
  const solar = Solar.fromYmdHms(ey!, em!, ed!, eh!, emin!, es!);
  const lunar = solar.getLunar() as unknown as Lunar & Record<string, any>;
  const ec = lunar.getEightChar() as unknown as Record<string, any>;
  ec.setSect(2);
  const yun = ec.getYun(birth.gender === "male" ? 1 : 0);

  const yGan = ec.getYearGan() as string;
  const yZhi = ec.getYearZhi() as string;
  const mGan = ec.getMonthGan() as string;
  const mZhi = ec.getMonthZhi() as string;
  const dGan = ec.getDayGan() as string;
  const dZhi = ec.getDayZhi() as string;
  const tGan = ec.getTimeGan() as string;
  const tZhi = ec.getTimeZhi() as string;
  const dayElement = GAN_WUXING[dGan]!;

  const pillars = {
    year: buildPillar("year", "年柱", yGan, yZhi, ec.getYearShiShenGan(), ec.getYearHideGan(), ec.getYearShiShenZhi(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXun(), ec.getYearXunKong()),
    month: buildPillar("month", "月柱", mGan, mZhi, ec.getMonthShiShenGan(), ec.getMonthHideGan(), ec.getMonthShiShenZhi(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXun(), ec.getMonthXunKong()),
    day: buildPillar("day", "日柱", dGan, dZhi, "日主", ec.getDayHideGan(), ec.getDayShiShenZhi(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXun(), ec.getDayXunKong()),
    hour: buildPillar("hour", "时柱", tGan, tZhi, ec.getTimeShiShenGan(), ec.getTimeHideGan(), ec.getTimeShiShenZhi(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXun(), ec.getTimeXunKong()),
  };
  const allPillars = [pillars.year, pillars.month, pillars.day, pillars.hour];

  // 5) Five-element distribution (visible counts + transparent weighted reference).
  const visibleCounts: Record<FiveElement, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const weightedScores: Record<FiveElement, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  let supportScore = 0;
  let drainScore = 0;

  for (const p of allPillars) {
    const stemWeight = STEM_WEIGHTS[p.position];
    const branchWeight = BRANCH_WEIGHTS[p.position];
    visibleCounts[p.ganElement] += 1;
    visibleCounts[p.zhiElement] += 1;
    weightedScores[p.ganElement] += stemWeight;
    const hidden = p.hiddenStems;
    const totalWeight = hidden.length === 1 ? 1 : hidden.reduce((acc, _h, i) => acc + (HIDDEN_WEIGHTS[i] ?? 0), 0);
    hidden.forEach((h, i) => {
      weightedScores[h.element] += branchWeight * ((HIDDEN_WEIGHTS[i] ?? 0) / totalWeight);
    });
  }
  // Support = same element + resource; drain = output + wealth + officer.
  const resource = (Object.keys(SHENG) as FiveElement[]).find((e) => SHENG[e] === dayElement)!;
  const output = SHENG[dayElement];
  const wealth = KE[dayElement];
  const officer = (Object.keys(KE) as FiveElement[]).find((e) => KE[e] === dayElement)!;
  supportScore = weightedScores[dayElement] + weightedScores[resource];
  drainScore = weightedScores[output] + weightedScores[wealth] + weightedScores[officer];
  const supportRatio = supportScore / (supportScore + drainScore);
  const strengthLabel: BaziChartResult["strengthHint"]["label"] =
    supportRatio >= 0.64 ? "身强" :
    supportRatio >= 0.55 ? "偏强" :
    supportRatio >= 0.45 ? "中和" :
    supportRatio >= 0.36 ? "偏弱" : "身弱";
  const strongest = ELEMENTS.reduce((a, b) => (weightedScores[a] >= weightedScores[b] ? a : b));
  const weakest = ELEMENTS.reduce((a, b) => (weightedScores[a] <= weightedScores[b] ? a : b));
  const missing = ELEMENTS.filter((e) => weightedScores[e] < 0.25);

  // 6) Ten-god tally (stems + hidden stems), excluding 日主.
  const tenGodCounts: Record<string, number> = {};
  const addGod = (g: string) => { tenGodCounts[g] = (tenGodCounts[g] ?? 0) + 1; };
  addGod(pillars.year.stemTenGod);
  addGod(pillars.month.stemTenGod);
  addGod(pillars.hour.stemTenGod);
  for (const p of allPillars) for (const h of p.hiddenStems) addGod(h.tenGod);

  // 7) Luck cycles.
  const yunStart = yun.getStartSolar();
  const startText = `${yun.getStartYear()}年${yun.getStartMonth()}个月${yun.getStartDay()}天`;
  const startSolar = yunStart.toYmdHms() as string;
  const bound = startSolar.slice(0, 10);
  const boundTime = startSolar.slice(11, 19);
  const [by, bm, bd] = bound.split("-").map(Number);
  const [bh, bmi, bs] = boundTime.split(":").map(Number);

  const daYunRaw = yun.getDaYun(10) as any[];
  const daYun: BaziDaYunInfo[] = [];
  for (const d of daYunRaw) {
    const gz = d.getGanZhi() as string;
    if (!gz) continue;
    const idx = d.getIndex() as number;
    const offsetYears = (idx - 1) * 10;
    const s = new Date(Date.UTC(by!, bm! - 1, bd!, bh!, bmi!, bs!));
    s.setUTCFullYear(s.getUTCFullYear() + offsetYears);
    const pad = (n: number) => String(n).padStart(2, "0");
    const startIso = `${s.getUTCFullYear()}-${pad(s.getUTCMonth() + 1)}-${pad(s.getUTCDate())} ${pad(s.getUTCHours())}:${pad(s.getUTCMinutes())}:${pad(s.getUTCSeconds())}`;
    const gan = gz.slice(0, 1);
    const zhi = gz.slice(1, 2);
    const zhiMain = ({ 子: "癸", 丑: "己", 寅: "甲", 卯: "乙", 辰: "戊", 巳: "丙", 午: "丁", 未: "己", 申: "庚", 酉: "辛", 戌: "戊", 亥: "壬" } as Record<string, string>)[zhi] ?? "";
    daYun.push({
      index: idx,
      ganZhi: gz,
      stemTenGod: tenGodFor(dGan, gan),
      branchMainQiTenGod: zhiMain ? tenGodFor(dGan, zhiMain) : "未知",
      startYear: d.getStartYear() as number,
      endYear: d.getEndYear() as number,
      startAge: d.getStartAge() as number,
      endAge: d.getEndAge() as number,
      startSolar: startIso,
    });
  }

  let targetDaYun: BaziDaYunInfo | null = null;
  let targetLiuNian: BaziChartResult["luck"]["targetLiuNian"] = null;
  let jiaoYun: BaziChartResult["luck"]["jiaoYun"] = null;
  let beforeLuckStart = false;

  const rawTarget = daYunRaw.find((d) => {
    const gz = d.getGanZhi() as string;
    return gz && targetYear >= (d.getStartYear() as number) && targetYear <= (d.getEndYear() as number);
  });
  const targetInfo = rawTarget ? daYun.find((d) => d.ganZhi === (rawTarget.getGanZhi() as string)) ?? null : null;
  if (targetInfo) {
    targetDaYun = targetInfo;
    const ln = (rawTarget.getLiuNian() as any[]).find((x) => (x.getYear() as number) === targetYear);
    if (ln) {
      targetLiuNian = {
        year: targetYear,
        ganZhi: ln.getGanZhi() as string,
        age: ln.getAge() as number,
        xunKong: ln.getXunKong() as string,
        liuYue: (ln.getLiuYue() as any[]).map((x) => ({
          month: x.getMonthInChinese() as string,
          ganZhi: x.getGanZhi() as string,
        })),
      };
    }
    // Exact 交运 date: first year of a luck cycle is usually not Jan 1.
    const startDate = targetInfo.startSolar.slice(0, 10);
    if (targetYear === targetInfo.startYear && targetYear > 1900) {
      const prev = daYun.find((d) => d.index === targetInfo.index - 1)?.ganZhi ?? null;
      jiaoYun = {
        date: startDate,
        from: prev,
        to: targetInfo.ganZhi,
        note: `${targetYear} 年并非整年都在${targetInfo.ganZhi}大运：${startDate} 交运之后才进入${targetInfo.ganZhi}，此前仍按${prev ?? "上一运"}看；交运前后一个月宜放慢重大决定。`,
      };
    }
  } else {
    beforeLuckStart = daYun.length > 0 && targetYear < daYun[0]!.startYear;
  }

  // 8) Month order and month command.
  const prevJie = lunar.getPrevJie();
  const nextJie = lunar.getNextJie();
  const monthOrder = {
    zhi: mZhi,
    element: ZHI_WUXING[mZhi]!,
    season: SEASON_BY_ZHI[mZhi] ?? "四季月",
    prevJie: prevJie ? (prevJie.getName() as string) : "",
    prevJieSolar: prevJie ? (prevJie.getSolar().toYmdHms() as string) : "",
    nextJie: nextJie ? (nextJie.getName() as string) : "",
    nextJieSolar: nextJie ? (nextJie.getSolar().toYmdHms() as string) : "",
    dayMasterState: getSeasonState(dayElement, mZhi),
  };
  const mHidden = pillars.month.hiddenStems;
  const monthCommand = {
    zhi: mZhi,
    mainQi: mHidden[0]?.stem ?? "",
    mainQiTenGod: mHidden[0]?.tenGod ?? "",
    hiddenStems: mHidden,
  };

  // 9) Classical notes (exact quotes) + tiaoHou quick reference.
  const tiaoStems = TIAO_HOU[dGan]?.[mZhi] ?? [];
  const classicalNotes = [
    {
      source: "《滴天髓·十干体象》",
      quote: TIAN_GAN_VERSES[dGan] ?? "",
      trigger: `日主 ${dGan}（${dayElement}）`,
    },
    {
      source: "《滴天髓·衰旺》",
      quote: "能知衰旺之真机，其于三命之奥，思过半矣。",
      trigger: "日主旺衰参考",
    },
    {
      source: "《滴天髓·寒暖燥湿》",
      quote: "天道有寒暖，发育万物，人道行之，不可过也。地道有燥湿，生成品汇，人道得之，不可偏也。",
      trigger: "调候与气势的总纲",
    },
  ];

  const chartBase = {
    name: birth.name?.trim() || "未命名命主",
    gender: birth.gender,
    genderLabel: birth.gender === "male" ? "男（乾造）" : "女（坤造）",
    calendarType,
    inputDate: displayInputDate,
    inputTime: birth.time,
    solarTime,
    effectivePillarDate,
    effectivePillarTime,
    dstAdjustMinutes: dstMinutes,
    lunarDateText: lunar.toString() as string,
    lunarDate: `${lunar.getYear()}-${String(Math.abs(lunar.getMonth() as number)).padStart(2, "0")}-${String(lunar.getDay()).padStart(2, "0")}`,
    zodiac: (lunar.getYearShengXiaoExact ? lunar.getYearShengXiaoExact() : lunar.getYearShengXiao()) as string,
    targetYear,
    fourPillars: pillars,
    dayMaster: {
      gan: dGan,
      element: dayElement,
      yinYang: TIAN_GAN_YIN_YANG[dGan]!,
    },
    monthOrder,
    monthCommand,
    fiveElements: {
      visibleCounts,
      weightedScores: Object.fromEntries(ELEMENTS.map((e) => [e, round2(weightedScores[e])])) as Record<FiveElement, number>,
      missing,
      strongest,
      weakest,
      method: "天干计1、地支按藏干本/中/余气 0.6/0.3/0.1 分配；地支权重 年0.8/月1.8/日1.0/时0.8，天干 年0.8/月1.0/日1.0/时0.8。仅作结构参考。",
    },
    strengthHint: {
      label: strengthLabel,
      supportScore: round2(supportScore),
      drainScore: round2(drainScore),
      supportRatio: round2(supportRatio),
      method: "生扶=比劫+印；克泄耗=食伤+财+官杀；按上述透明权重计算。",
      caveat: "旺衰受月令、透藏、刑冲合会与流派影响；此值只作第一道粗筛，不能替代格局/调候判断。",
    },
    tenGodCounts,
    xunKong: {
      day: pillars.day.xunKong,
      year: pillars.year.xunKong,
      month: pillars.month.xunKong,
      hour: pillars.hour.xunKong,
    },
    extras: {
      taiYuan: ec.getTaiYuan() as string,
      taiXi: ec.getTaiXi() as string,
      mingGong: ec.getMingGong() as string,
      shenGong: ec.getShenGong() as string,
    },
    tiaoHou: {
      source: "《穷通宝鉴》调候速查（旧库整理，非原文点校）",
      dayStem: dGan,
      monthBranch: mZhi,
      stems: tiaoStems,
      note: "调候是药，不是唯一用神。必须回查原书并结合透干、藏支、多寡、制化、格局；本表只给方向。",
    },
    luck: {
      direction: yun.isForward() ? "顺行" : "逆行",
      startText,
      startSolar,
      note: "起运按 lunar-javascript 的分钟法（3天=1年、1天=4个月、1时辰=10天）；大运交运日以精确起运时刻每十年顺延；流年按立春为界。",
      daYun,
      targetDaYun,
      jiaoYun,
      targetLiuNian,
      beforeLuckStart,
    },
    classicalNotes,
  };

  const plainTextBoard = renderBaziPlainText(chartBase as BaziChartResult);
  return { ...chartBase, plainTextBoard } as BaziChartResult;
}

function fmtPillarLine(p: BaziPillarInfo): string {
  const hidden = p.hiddenStems.map((h) => `${h.stem}${h.tenGod}`).join(" ");
  return `${p.label} ${p.ganZhi} | 天干${p.gan}(${p.stemTenGod}) | 地支${p.zhi}藏[${hidden}] | 纳音${p.naYin} | 星运${p.twelveStage} | 旬空${p.xunKong}`;
}

function renderBaziPlainText(c: BaziChartResult): string {
  const p = c.fourPillars;
  const lines: string[] = [];
  lines.push(`【八字排盘】${c.name} | ${c.genderLabel}`);
  lines.push(`公历（钟表）：${c.solarTime.clockDate} ${c.solarTime.clockTime}`);
  const hourLabel = c.solarTime.isLateZi ? "晚子时" : c.solarTime.chineseHourName;
  const ziNote = c.solarTime.isLateZi && c.solarTime.ziHourMode === "next_day" ? "，按 next_day 归入次日子时起柱" : "";
  lines.push(`真太阳时：${c.solarTime.trueSolarDate} ${c.solarTime.trueSolarTime}（${hourLabel}${ziNote}；经度 ${c.solarTime.longitude}，总校正 ${round2(c.solarTime.totalOffsetMinutes)} 分钟${c.dstAdjustMinutes ? `；夏令时校正 ${c.dstAdjustMinutes} 分钟` : ""}）`);
  lines.push(`农历：${c.lunarDateText} | 生肖：${c.zodiac} | 命宫：${c.extras.mingGong} | 身宫：${c.extras.shenGong}`);
  lines.push(`月令：${p.month.zhi}月（${c.monthOrder.season}，${c.monthOrder.prevJie} 后 / ${c.monthOrder.nextJie} 前；日主处「${c.monthOrder.dayMasterState}」地）`);
  lines.push(`四柱：${p.year.ganZhi}  ${p.month.ganZhi}  ${p.day.ganZhi}  ${p.hour.ganZhi}    [日主：${c.dayMaster.gan}${c.dayMaster.element}（${c.dayMaster.yinYang}）]`);
  lines.push(`胎元：${c.extras.taiYuan} | 胎息：${c.extras.taiXi} | 命宫：${c.extras.mingGong} | 身宫：${c.extras.shenGong}`);
  lines.push("--------------------------------------------------------------------------------");
  for (const x of [p.year, p.month, p.day, p.hour]) lines.push(fmtPillarLine(x));
  lines.push("--------------------------------------------------------------------------------");
  lines.push(`五行分布：${ELEMENTS.map((e) => `${e}${c.fiveElements.visibleCounts[e]}`).join("  ")}（明现计数）`);
  lines.push(`加权力量：${ELEMENTS.map((e) => `${e}${c.fiveElements.weightedScores[e]}`).join("  ")} | 最旺：${c.fiveElements.strongest}；最弱：${c.fiveElements.weakest}${c.fiveElements.missing.length ? `；偏缺：${c.fiveElements.missing.join("、")}` : ""}`);
  lines.push(`十神统计：${Object.entries(c.tenGodCounts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}${v}`).join("  ")}`);
  lines.push(`旺衰参考：${c.strengthHint.label}（生扶 ${c.strengthHint.supportScore} / 克泄耗 ${c.strengthHint.drainScore}，生扶占 ${(c.strengthHint.supportRatio * 100).toFixed(1)}%；简化权重，仅供参考）`);
  lines.push(`${c.tiaoHou.source}：${c.tiaoHou.dayStem}日${c.tiaoHou.monthBranch}月 → ${c.tiaoHou.stems.length ? c.tiaoHou.stems.join("、") : "未收录"}（需回查原文，不可当唯一用神）`);
  lines.push("--------------------------------------------------------------------------------");
  lines.push(`大运：${c.luck.direction} | 起运：${c.luck.startText} | 交运：${c.luck.startSolar}`);
  for (const d of c.luck.daYun) {
    const mark = c.luck.targetDaYun?.index === d.index ? "  ← 当前目标年所在" : "";
    lines.push(`  ${d.ganZhi}  ${d.startYear}–${d.endYear}  虚岁${d.startAge}–${d.endAge}  ${d.stemTenGod}/${d.branchMainQiTenGod}  (交运 ${d.startSolar.slice(0, 10)})${mark}`);
  }
  if (c.luck.jiaoYun) lines.push(`  ⚠️ ${c.luck.jiaoYun.note}`);
  if (c.luck.beforeLuckStart) lines.push("  童限：目标年尚未起运，流年大运不适用，以养育/家庭环境为主。");
  if (c.luck.targetLiuNian) {
    const ln = c.luck.targetLiuNian;
    lines.push(`目标流年 ${ln.year}：${ln.ganZhi}（虚岁${ln.age}，旬空${ln.xunKong}）`);
    lines.push(`  流月：${ln.liuYue.map((x) => `${x.month}月${x.ganZhi}`).join("  ")}`);
  }
  lines.push("--------------------------------------------------------------------------------");
  lines.push("【古籍原典命中】");
  for (const n of c.classicalNotes) lines.push(`- ${n.source}【${n.trigger}】：「${n.quote}」`);
  lines.push("--------------------------------------------------------------------------------");
  lines.push("说明：四柱、藏干、十神、大运、流年、纳音、十二长生为确定性计算；旺衰权重/调候速查仅为参考，格局与用神由解盘规则综合判断。");
  return lines.join("\n");
}
