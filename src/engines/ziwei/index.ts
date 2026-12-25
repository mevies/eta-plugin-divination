import { astro } from "iztro";
import type { HoroscopeItem } from "iztro/lib/data/types";
import { Lunar, LunarYear, Solar } from "lunar-javascript";
import type {
  EarthlyBranch,
  HeavenlyStem,
  LeapMonthMode,
  MutagenType,
  ZiHourMode,
  ZiweiAlgorithm,
  ZiweiAstrolabeMeta,
  ZiweiBirthInput,
  ZiweiChartInput,
  ZiweiChartResult,
  ZiweiPalaceInfo,
  ZiweiStarInfo,
  ZiweiTransitLayer,
  ZiweiTransitScope,
} from "../../types";
import {
  hourToRawTimeIndex,
  parseClockTimeString,
  parseFlexibleDateTime,
  parseSolarDateString,
  resolveTrueSolarTime,
} from "../solar-time";
import { buildMutagenHits, buildZiweiFocusSummary } from "./transit";

export * from "./classics";
export * from "./transit";

function parseLunarDateString(lunarStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(lunarStr.trim());
  if (!m) {
    throw new Error(`Invalid lunar date "${lunarStr}": expected YYYY-MM-DD`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 30) {
    throw new Error(`Lunar date out of range: "${lunarStr}"`);
  }
  return { year, month, day };
}

function advanceLunarMonth(year: number, month: number): { year: number; month: number } {
  if (month >= 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: month + 1 };
}

interface NormalizedZiweiBirth {
  iztroOption: {
    type: "solar" | "lunar";
    dateStr: string;
    timeIndex: number;
    gender: "male" | "female";
    isLeapMonth?: boolean;
    fixLeap: boolean;
    language: "zh-CN";
    config: {
      algorithm: ZiweiAlgorithm;
      dayDivide: "current" | "forward";
      yearDivide: "normal";
      horoscopeDivide: "normal";
    };
  };
  solarTime?: ReturnType<typeof resolveTrueSolarTime>;
  effectiveSolarDate: string;
  iztroTimeIndex: number;
  chineseHourName: string;
  leapMonthMode: LeapMonthMode;
  isLeapMonthInput: boolean;
  leapMonthAdjustedNote?: string;
}

/**
 * Normalize Solar or Lunar birth input with True Solar Time correction, Zi-hour split/next_day rule,
 * and deterministic Leap-Month tolerance + three-way leapMonthMode ("split_mid" | "current" | "next_month").
 */
export function normalizeZiweiBirthInput(birth: ZiweiBirthInput): NormalizedZiweiBirth {
  const calendarType = birth.calendarType ?? "solar";
  const ziHourMode: ZiHourMode = birth.ziHourMode ?? "split";
  const algorithm: ZiweiAlgorithm = birth.algorithm ?? "default";
  const leapMonthMode: LeapMonthMode = birth.leapMonthMode ?? "split_mid";
  const useTrueSolarTime = birth.useTrueSolarTime ?? true;
  const longitude = birth.longitude ?? 120;

  // Validate clock time upfront
  parseClockTimeString(birth.time);

  // Obtain equivalent solar YYYY-MM-DD so True Solar Time (EoT + longitude) can run uniformly
  let anchorSolarDate: string;
  let actualLunarYear = 0;
  let actualLunarMonth = 0;
  let actualLunarDay = 0;
  let actualIsLeapMonth = false;
  let leapMonthAdjustedNote: string | undefined;

  if (calendarType === "lunar") {
    if (!birth.lunarDate) {
      throw new Error("lunarDate (YYYY-MM-DD) is required when calendarType is 'lunar'");
    }
    const parsed = parseLunarDateString(birth.lunarDate);
    const leapMonthInYear = LunarYear.fromYear(parsed.year).getLeapMonth();
    const requestedLeap = Boolean(birth.isLeapMonth);

    if (requestedLeap && leapMonthInYear !== parsed.month) {
      leapMonthAdjustedNote = `农历${parsed.year}年无闰${parsed.month}月（该年${
        leapMonthInYear === 0 ? "无闰月" : `闰${leapMonthInYear}月`
      }），已自动容错按平月${parsed.month}月排盘。`;
      actualIsLeapMonth = false;
    } else {
      actualIsLeapMonth = requestedLeap;
    }

    // Construct Lunar date (negative month indicates leap month in lunar-javascript)
    const signedMonth = actualIsLeapMonth ? -parsed.month : parsed.month;
    let lunarObj: Lunar;
    try {
      lunarObj = Lunar.fromYmd(parsed.year, signedMonth, parsed.day);
    } catch {
      // Tolerate day=30 in a 29-day small lunar month by clamping to 29
      if (parsed.day === 30) {
        lunarObj = Lunar.fromYmd(parsed.year, signedMonth, 29);
        const note = `农历${parsed.year}年${actualIsLeapMonth ? "闰" : ""}${parsed.month}月为小月（29天），已容错调整为廿九。`;
        leapMonthAdjustedNote = leapMonthAdjustedNote
          ? `${leapMonthAdjustedNote} ${note}`
          : note;
      } else {
        throw new Error(`Invalid lunar date: ${birth.lunarDate} (isLeapMonth=${String(requestedLeap)})`);
      }
    }

    anchorSolarDate = lunarObj.getSolar().toYmd();
    actualLunarYear = lunarObj.getYear();
    actualLunarMonth = Math.abs(lunarObj.getMonth());
    actualLunarDay = lunarObj.getDay();
  } else {
    if (!birth.solarDate) {
      throw new Error("solarDate (YYYY-MM-DD) is required when calendarType is 'solar'");
    }
    parseSolarDateString(birth.solarDate);
    anchorSolarDate = birth.solarDate.trim();
  }

  // Apply True Solar Time & Zi-hour boundary on the anchor solar date
  const solarTime = resolveTrueSolarTime({
    date: anchorSolarDate,
    time: birth.time,
    longitude,
    useTrueSolarTime,
    ziHourMode,
  });

  const effectiveSolarDate = solarTime.effectiveSolarDate;
  const iztroTimeIndex = solarTime.iztroTimeIndex;
  const chineseHourName = solarTime.chineseHourName;

  // Re-evaluate final Lunar date on effectiveSolarDate to inspect whether it lands in a Leap Month
  const [eY, eM, eD] = effectiveSolarDate.split("-").map(Number);
  const effectiveLunar = Solar.fromYmd(eY!, eM!, eD!).getLunar();
  const effIsLeap = effectiveLunar.getMonth() < 0;
  actualLunarYear = effectiveLunar.getYear();
  actualLunarMonth = Math.abs(effectiveLunar.getMonth());
  actualLunarDay = effectiveLunar.getDay();

  // When ziHourMode === "split", iztro timeIndex 12 (晚子时) needs dayDivide: "current" so day stars stay on current day
  const dayDivide: "current" | "forward" =
    ziHourMode === "split" ? "current" : "forward";

  // Handle leapMonthMode:
  // - "split_mid": fixLeap = true (1..15 current month, 16..30 next month)
  // - "current": fixLeap = false (1..30 all current month)
  // - "next_month": when falling in a leap month, whole month advances to next lunar month!
  if (effIsLeap && leapMonthMode === "next_month") {
    const nextYm = advanceLunarMonth(actualLunarYear, actualLunarMonth);
    // Clamp day in case next lunar month only has 29 days
    let targetDay = actualLunarDay;
    try {
      Lunar.fromYmd(nextYm.year, nextYm.month, targetDay);
    } catch {
      targetDay = 29;
    }
    const note = `出生落于农历闰${actualLunarMonth}月（初一至三十全归下月模式），已按农历${nextYm.year}年${nextYm.month}月${targetDay}日安星。`;
    leapMonthAdjustedNote = leapMonthAdjustedNote
      ? `${leapMonthAdjustedNote} ${note}`
      : note;

    return {
      iztroOption: {
        type: "lunar",
        dateStr: `${nextYm.year}-${nextYm.month}-${targetDay}`,
        timeIndex: iztroTimeIndex,
        gender: birth.gender,
        isLeapMonth: false,
        fixLeap: false,
        language: "zh-CN",
        config: {
          algorithm,
          dayDivide,
          yearDivide: "normal",
          horoscopeDivide: "normal",
        },
      },
      solarTime,
      effectiveSolarDate,
      iztroTimeIndex,
      chineseHourName,
      leapMonthMode,
      isLeapMonthInput: Boolean(birth.isLeapMonth) || effIsLeap,
      leapMonthAdjustedNote,
    };
  }

  const fixLeap = leapMonthMode === "split_mid";

  // If input was lunar and no civil day shift occurred during True Solar Time / Zi-hour roll,
  // pass lunar option directly so iztro preserves exact lunar semantics; otherwise use effectiveSolarDate.
  if (calendarType === "lunar" && effectiveSolarDate === anchorSolarDate) {
    return {
      iztroOption: {
        type: "lunar",
        dateStr: `${actualLunarYear}-${actualLunarMonth}-${actualLunarDay}`,
        timeIndex: iztroTimeIndex,
        gender: birth.gender,
        isLeapMonth: actualIsLeapMonth,
        fixLeap,
        language: "zh-CN",
        config: {
          algorithm,
          dayDivide,
          yearDivide: "normal",
          horoscopeDivide: "normal",
        },
      },
      solarTime,
      effectiveSolarDate,
      iztroTimeIndex,
      chineseHourName,
      leapMonthMode,
      isLeapMonthInput: Boolean(birth.isLeapMonth),
      leapMonthAdjustedNote,
    };
  }

  return {
    iztroOption: {
      type: "solar",
      dateStr: effectiveSolarDate,
      timeIndex: iztroTimeIndex,
      gender: birth.gender,
      fixLeap,
      language: "zh-CN",
      config: {
        algorithm,
        dayDivide,
        yearDivide: "normal",
        horoscopeDivide: "normal",
      },
    },
    solarTime,
    effectiveSolarDate,
    iztroTimeIndex,
    chineseHourName,
    leapMonthMode,
    isLeapMonthInput: Boolean(birth.isLeapMonth) || effIsLeap,
    leapMonthAdjustedNote,
  };
}

function mapStar(s: {
  name: string;
  type: string;
  brightness?: string;
  mutagen?: string;
}): ZiweiStarInfo {
  const mut = s.mutagen?.trim();
  const validMut =
    mut === "禄" || mut === "权" || mut === "科" || mut === "忌"
      ? (mut as MutagenType)
      : undefined;
  return {
    name: s.name,
    type: s.type,
    ...(s.brightness ? { brightness: s.brightness } : {}),
    ...(validMut ? { natalMutagen: validMut } : {}),
  };
}

function mapTransitLayer(params: {
  layer: ZiweiTransitLayer["layer"];
  label: string;
  item: HoroscopeItem;
  palaces: readonly ZiweiPalaceInfo[];
  decadalNames: readonly string[];
  yearlyNames: readonly string[];
  monthlyNames: readonly string[];
  dailyNames: readonly string[];
  hourlyNames?: readonly string[];
}): ZiweiTransitLayer {
  const {
    layer,
    label,
    item,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  } = params;

  const soulIdx = item.index;
  const soulPalace = palaces[soulIdx]!;

  const transitStarsByPalace: Record<number, string[]> = {};
  if (Array.isArray(item.stars)) {
    for (let idx = 0; idx < item.stars.length; idx++) {
      const list = item.stars[idx];
      if (Array.isArray(list) && list.length > 0) {
        transitStarsByPalace[idx] = list.map((s) => s.name);
      }
    }
  }

  const mutagens = buildMutagenHits({
    mutagenStars: item.mutagen ?? [],
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  });

  return {
    layer,
    label,
    soulPalaceIndex: soulIdx,
    soulEarthlyBranch: soulPalace.earthlyBranch,
    natalPalaceAtSoul: soulPalace.name.endsWith("宫")
      ? soulPalace.name
      : `${soulPalace.name}宫`,
    heavenlyStem: item.heavenlyStem as HeavenlyStem,
    earthlyBranch: item.earthlyBranch as EarthlyBranch,
    palaceNames: [...item.palaceNames],
    mutagens,
    transitStarsByPalace,
  };
}

/**
 * Main deterministic ZiWei DouShu chart & transit extraction entry point.
 */
export function buildZiweiChart(input: ZiweiChartInput): ZiweiChartResult {
  const scope: ZiweiTransitScope = input.scope ?? "daily";
  const normalized = normalizeZiweiBirthInput(input.birth);

  const astrolabe = astro.withOptions(normalized.iztroOption);

  const palaces: ZiweiPalaceInfo[] = astrolabe.palaces.map((p) => ({
    index: p.index,
    name: p.name,
    heavenlyStem: p.heavenlyStem as HeavenlyStem,
    earthlyBranch: p.earthlyBranch as EarthlyBranch,
    stemBranch: `${p.heavenlyStem}${p.earthlyBranch}`,
    isBodyPalace: p.isBodyPalace,
    isOriginalPalace: p.isOriginalPalace,
    majorStars: p.majorStars.map(mapStar),
    minorStars: p.minorStars.map(mapStar),
    adjectiveStars: p.adjectiveStars.map(mapStar),
    changsheng12: p.changsheng12,
    boshi12: p.boshi12,
    jiangqian12: p.jiangqian12,
    suiqian12: p.suiqian12,
    decadalRange: [p.decadal.range[0], p.decadal.range[1]],
    ages: [...p.ages],
  }));

  // Parse targetDate for transit horoscope
  const targetClock = parseFlexibleDateTime(input.targetDate);
  const { hour: targetHour } = parseClockTimeString(targetClock.time);
  const targetTimeIndex = hourToRawTimeIndex(targetHour);

  const horo = astrolabe.horoscope(targetClock.date, targetTimeIndex);

  const decadalNames = horo.decadal.palaceNames;
  const yearlyNames = horo.yearly.palaceNames;
  const monthlyNames = horo.monthly.palaceNames;
  const dailyNames = horo.daily.palaceNames;
  const hourlyNames = horo.hourly?.palaceNames;

  const decadalLayer = mapTransitLayer({
    layer: "decadal",
    label: `大限(${horo.decadal.name})`,
    item: horo.decadal,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  });

  const yearlyLayer = mapTransitLayer({
    layer: "yearly",
    label: `流年(${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch})`,
    item: horo.yearly,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  });

  const monthlyLayer = mapTransitLayer({
    layer: "monthly",
    label: `流月(${horo.monthly.heavenlyStem}${horo.monthly.earthlyBranch})`,
    item: horo.monthly,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  });

  const dailyLayer = mapTransitLayer({
    layer: "daily",
    label: `流日(${horo.daily.heavenlyStem}${horo.daily.earthlyBranch})`,
    item: horo.daily,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  });

  const hourlyLayer = horo.hourly
    ? mapTransitLayer({
        layer: "hourly",
        label: `流时(${horo.hourly.heavenlyStem}${horo.hourly.earthlyBranch})`,
        item: horo.hourly,
        palaces,
        decadalNames,
        yearlyNames,
        monthlyNames,
        dailyNames,
        hourlyNames,
      })
    : undefined;

  // Extract Natal Year Stem from chineseDate (first char of "乙亥 甲申 己卯 辛未")
  const natalYearStem = (astrolabe.chineseDate.trim()[0] ?? "甲") as HeavenlyStem;

  const focusSummary = buildZiweiFocusSummary({
    scope,
    targetDate: targetClock.date,
    targetLunarDate: horo.lunarDate,
    yearStem: natalYearStem,
    palaces,
    layers: {
      decadal: decadalLayer,
      yearly: yearlyLayer,
      monthly: monthlyLayer,
      daily: dailyLayer,
      hourly: hourlyLayer,
    },
  });

  const inputDate =
    (input.birth.calendarType ?? "solar") === "lunar"
      ? (input.birth.lunarDate ?? "")
      : (input.birth.solarDate ?? "");

  const astrolabeMeta: ZiweiAstrolabeMeta = {
    name: input.birth.name?.trim() || "命主",
    gender: input.birth.gender,
    genderLabel: input.birth.gender === "male" ? "男（乾造）" : "女（坤造）",
    calendarType: input.birth.calendarType ?? "solar",
    inputDate,
    inputTime: input.birth.time,
    isLeapMonthInput: normalized.isLeapMonthInput,
    leapMonthMode: normalized.leapMonthMode,
    ...(normalized.leapMonthAdjustedNote
      ? { leapMonthAdjustedNote: normalized.leapMonthAdjustedNote }
      : {}),
    solarTime: normalized.solarTime,
    effectiveSolarDate: normalized.effectiveSolarDate,
    iztroTimeIndex: normalized.iztroTimeIndex,
    chineseHourName: normalized.chineseHourName,
    timeRange: astrolabe.timeRange,
    lunarDateText: astrolabe.lunarDate,
    chineseFourPillars: astrolabe.chineseDate,
    fiveElementsClass: astrolabe.fiveElementsClass,
    soulStar: astrolabe.soul,
    bodyStar: astrolabe.body,
    soulPalaceBranch: astrolabe.earthlyBranchOfSoulPalace as EarthlyBranch,
    bodyPalaceBranch: astrolabe.earthlyBranchOfBodyPalace as EarthlyBranch,
    zodiac: astrolabe.zodiac,
    sign: astrolabe.sign,
    algorithm: input.birth.algorithm ?? "default",
  };

  return {
    astrolabeMeta,
    palaces,
    transit: {
      targetSolarDate: targetClock.date,
      targetLunarDate: horo.lunarDate,
      nominalAge: horo.age.nominalAge,
      decadal: decadalLayer,
      yearly: yearlyLayer,
      monthly: monthlyLayer,
      daily: dailyLayer,
      ...(hourlyLayer ? { hourly: hourlyLayer } : {}),
    },
    focusSummary,
  };
}
