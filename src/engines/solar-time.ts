import type {
  ClockDateTimeInput,
  EarthlyBranch,
  TrueSolarTimeResult,
  ZiHourMode,
} from "../types";

export const DEFAULT_STANDARD_MERIDIAN = 120; // UTC+8 China Standard Time meridian (120°E)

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

const CHINESE_HOUR_NAMES: readonly string[] = [
  "早子时", // 0 (00:00-00:59)
  "丑时",   // 1 (01:00-02:59)
  "寅时",   // 2 (03:00-04:59)
  "卯时",   // 3 (05:00-06:59)
  "辰时",   // 4 (07:00-08:59)
  "巳时",   // 5 (09:00-10:59)
  "午时",   // 6 (11:00-12:59)
  "未时",   // 7 (13:00-14:59)
  "申时",   // 8 (15:00-16:59)
  "酉时",   // 9 (17:00-18:59)
  "戌时",   // 10 (19:00-20:59)
  "亥时",   // 11 (21:00-22:59)
  "晚子时", // 12 (23:00-23:59)
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function pad4(n: number): string {
  return String(n).padStart(4, "0");
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function parseSolarDateString(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateStr.trim());
  if (!m) {
    throw new Error(`Invalid solar date "${dateStr}": expected YYYY-MM-DD`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Solar date out of range: "${dateStr}"`);
  }
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: "${dateStr}"`);
  }
  return { year, month, day };
}

export function parseClockTimeString(timeStr: string): {
  hour: number;
  minute: number;
  second: number;
} {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr.trim());
  if (!m) {
    throw new Error(`Invalid clock time "${timeStr}": expected HH:MM or HH:MM:SS`);
  }
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  const second = m[3] !== undefined ? Number(m[3]) : 0;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    throw new Error(`Clock time out of 24h range: "${timeStr}"`);
  }
  return { hour, minute, second };
}

/**
 * Compute day-of-year (1..365 or 1..366) for a Gregorian date.
 */
export function getDayOfYear(year: number, month: number, day: number): number {
  const startUtc = Date.UTC(year, 0, 1);
  const targetUtc = Date.UTC(year, month - 1, day);
  return Math.round((targetUtc - startUtc) / 86_400_000) + 1;
}

/**
 * Mean solar time offset from longitude in minutes:
 * Δt_lon = (longitude - standardMeridian) * 4 minutes/degree
 */
export function computeLongitudeOffsetMinutes(
  longitude: number,
  standardMeridian: number = DEFAULT_STANDARD_MERIDIAN,
): number {
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error(`Longitude must be within [-180, 180], got ${longitude}`);
  }
  if (!Number.isFinite(standardMeridian) || standardMeridian < -180 || standardMeridian > 180) {
    throw new Error(
      `Standard meridian must be within [-180, 180], got ${standardMeridian}`,
    );
  }
  return (longitude - standardMeridian) * 4;
}

/**
 * Spencer (1971) / NOAA Fourier series approximation for the Equation of Time (in minutes).
 *
 * Reference:
 *   J. W. Spencer (1971), "Fourier series representation of the position of the sun", Search 2(5), 172.
 *   NOAA Global Monitoring Laboratory Solar Calculation Details:
 *   γ = (2π / daysInYear) * (dayOfYear - 1 + (hour - 12) / 24)
 *   EoT = 229.18 * (0.000075 + 0.001868*cos(γ) - 0.032077*sin(γ)
 *                   - 0.014615*cos(2γ) - 0.040849*sin(2γ))
 *
 * Positive EoT means Apparent Solar Time is ahead of Mean Solar Time;
 * annual range is roughly [-14.2, +16.4] minutes, accuracy within ~20 seconds.
 */
export function computeEquationOfTimeMinutes(
  year: number,
  month: number,
  day: number,
  hour: number = 12,
  minute: number = 0,
  second: number = 0,
): number {
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const doy = getDayOfYear(year, month, day);
  const fractionalHour = hour + minute / 60 + second / 3600;
  const gamma = ((2 * Math.PI) / daysInYear) * (doy - 1 + (fractionalHour - 12) / 24);

  const eot =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  return eot;
}

/**
 * Map a 24-hour clock hour (0..23) to raw iztro timeIndex (0..12):
 *   00 -> 0 (早子时)
 *   01..02 -> 1 (丑时)
 *   ...
 *   21..22 -> 11 (亥时)
 *   23 -> 12 (晚子时)
 */
export function hourToRawTimeIndex(hour: number): number {
  if (hour === 0) return 0;
  if (hour === 23) return 12;
  return Math.floor((hour + 1) / 2);
}

/**
 * Map iztro timeIndex (0..12) to its Earthly Branch (子..亥).
 */
export function timeIndexToBranch(timeIndex: number): EarthlyBranch {
  if (timeIndex < 0 || timeIndex > 12 || !Number.isInteger(timeIndex)) {
    throw new Error(`Invalid timeIndex ${timeIndex}: expected integer 0..12`);
  }
  if (timeIndex === 0 || timeIndex === 12) return "子";
  return BRANCHES[timeIndex]!;
}

/**
 * Shift a YYYY-MM-DD solar date by an integer number of days using UTC calendar arithmetic.
 */
export function shiftSolarDate(dateStr: string, deltaDays: number): string {
  const { year, month, day } = parseSolarDateString(dateStr);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return `${pad4(shifted.getUTCFullYear())}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(
    shifted.getUTCDate(),
  )}`;
}

/**
 * Convert a standard clock date/time into True Solar Time and resolve Early/Late Zi hour boundary.
 */
export function resolveTrueSolarTime(input: ClockDateTimeInput): TrueSolarTimeResult {
  const { year, month, day } = parseSolarDateString(input.date);
  const { hour, minute, second } = parseClockTimeString(input.time);

  const longitude = input.longitude ?? DEFAULT_STANDARD_MERIDIAN;
  const standardMeridian = input.standardMeridian ?? DEFAULT_STANDARD_MERIDIAN;
  const useTrueSolarTime = input.useTrueSolarTime ?? true;
  const ziHourMode: ZiHourMode = input.ziHourMode ?? "split";

  const clockDate = `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
  const clockTime = `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;

  const rawLonOffset = computeLongitudeOffsetMinutes(longitude, standardMeridian);
  const rawEot = computeEquationOfTimeMinutes(year, month, day, hour, minute, second);

  const longitudeOffsetMinutes = useTrueSolarTime ? rawLonOffset : 0;
  const equationOfTimeMinutes = useTrueSolarTime ? rawEot : 0;
  const totalOffsetMinutes = longitudeOffsetMinutes + equationOfTimeMinutes;

  // Apply offset in rounded integer seconds on a timezone-free UTC epoch anchor
  const baseEpochMs = Date.UTC(year, month - 1, day, hour, minute, second);
  const offsetSeconds = Math.round(totalOffsetMinutes * 60);
  const trueEpochMs = baseEpochMs + offsetSeconds * 1000;
  const trueDt = new Date(trueEpochMs);

  const tYear = trueDt.getUTCFullYear();
  const tMonth = trueDt.getUTCMonth() + 1;
  const tDay = trueDt.getUTCDate();
  const tHour = trueDt.getUTCHours();
  const tMinute = trueDt.getUTCMinutes();
  const tSecond = trueDt.getUTCSeconds();

  const trueSolarDate = `${pad4(tYear)}-${pad2(tMonth)}-${pad2(tDay)}`;
  const trueSolarTime = `${pad2(tHour)}:${pad2(tMinute)}:${pad2(tSecond)}`;

  const baseMidnightMs = Date.UTC(year, month - 1, day);
  const trueMidnightMs = Date.UTC(tYear, tMonth - 1, tDay);
  const civilDayDelta = Math.round((trueMidnightMs - baseMidnightMs) / 86_400_000);

  const isLateZi = tHour === 23;
  const isEarlyZi = tHour === 0;
  const rawTimeIndex = hourToRawTimeIndex(tHour);

  let effectiveSolarDate = trueSolarDate;
  let iztroTimeIndex = rawTimeIndex;
  if (isLateZi && ziHourMode === "next_day") {
    effectiveSolarDate = shiftSolarDate(trueSolarDate, 1);
    iztroTimeIndex = 0; // Rolled into next day's early Zi hour
  }

  const hourBranch = timeIndexToBranch(iztroTimeIndex);
  const chineseHourName = CHINESE_HOUR_NAMES[iztroTimeIndex]!;

  return {
    clockDate,
    clockTime,
    longitude,
    standardMeridian,
    useTrueSolarTime,
    ziHourMode,
    longitudeOffsetMinutes,
    equationOfTimeMinutes,
    totalOffsetMinutes,
    trueSolarDate,
    trueSolarTime,
    effectiveSolarDate,
    civilDayDelta,
    isLateZi,
    isEarlyZi,
    hourBranch,
    chineseHourName,
    iztroTimeIndex,
    trueSolarComponents: {
      year: tYear,
      month: tMonth,
      day: tDay,
      hour: tHour,
      minute: tMinute,
      second: tSecond,
    },
  };
}

/**
 * Parse an ISO 8601 string or local "YYYY-MM-DD[ HH:MM[:SS]]" string into clock date + time.
 * If timezone offset / 'Z' is present in an ISO string, converts to UTC+8 (China Standard Time)
 * so standardMeridian=120°E applies consistently regardless of host OS timezone.
 */
export function parseFlexibleDateTime(
  raw?: string,
  now: Date = new Date(),
): { date: string; time: string; normalizedIso: string } {
  if (!raw || raw.trim() === "") {
    // Convert current instant to UTC+8 clock components
    return instantToUtc8Clock(now);
  }
  const trimmed = raw.trim();

  // Case 1: Plain YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmed)) {
    const { year, month, day } = parseSolarDateString(trimmed);
    const date = `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
    return {
      date,
      time: "12:00:00",
      normalizedIso: `${date}T12:00:00+08:00`,
    };
  }

  // Case 2: Wall-clock without timezone: "YYYY-MM-DD HH:MM[:SS]" or "YYYY-MM-DDTHH:MM[:SS]"
  const wallMatch =
    /^(\d{4}-\d{1,2}-\d{1,2})[T\s](\d{1,2}:\d{2}(?::\d{2})?)$/.exec(trimmed);
  if (wallMatch) {
    const { year, month, day } = parseSolarDateString(wallMatch[1]!);
    const { hour, minute, second } = parseClockTimeString(wallMatch[2]!);
    const date = `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
    const time = `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
    return {
      date,
      time,
      normalizedIso: `${date}T${time}+08:00`,
    };
  }

  // Case 3: Full ISO timestamp with Z or +/-HH:MM offset
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Unrecognized datetime string: "${raw}"`);
  }
  return instantToUtc8Clock(parsed);
}

export function instantToUtc8Clock(instant: Date): {
  date: string;
  time: string;
  normalizedIso: string;
} {
  const utc8Ms = instant.getTime() + 8 * 3600 * 1000;
  const d = new Date(utc8Ms);
  const date = `${pad4(d.getUTCFullYear())}-${pad2(d.getUTCMonth() + 1)}-${pad2(
    d.getUTCDate(),
  )}`;
  const time = `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(
    d.getUTCSeconds(),
  )}`;
  return {
    date,
    time,
    normalizedIso: `${date}T${time}+08:00`,
  };
}
