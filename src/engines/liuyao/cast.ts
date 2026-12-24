import { Solar } from "lunar-javascript";
import type {
  BinaryBit,
  CastRawResult,
  LiuyaoCastMethod,
  TrigramName,
  YaoValue,
  ZiHourMode,
} from "../../types";

/**
 * Xiantian Bagua number (1..8) -> Trigram name & bottom-to-top binary (初爻, 二爻, 三爻):
 * 1: 乾 (111), 2: 兑 (110), 3: 离 (101), 4: 震 (100),
 * 5: 巽 (011), 6: 坎 (010), 7: 艮 (001), 8: 坤 (000)
 */
export const XIANTIAN_TRIGRAMS: readonly {
  num: number;
  name: TrigramName;
  bits: [BinaryBit, BinaryBit, BinaryBit];
}[] = [
  { num: 1, name: "乾", bits: [1, 1, 1] },
  { num: 2, name: "兑", bits: [1, 1, 0] },
  { num: 3, name: "离", bits: [1, 0, 1] },
  { num: 4, name: "震", bits: [1, 0, 0] },
  { num: 5, name: "巽", bits: [0, 1, 1] },
  { num: 6, name: "坎", bits: [0, 1, 0] },
  { num: 7, name: "艮", bits: [0, 0, 1] },
  { num: 8, name: "坤", bits: [0, 0, 0] },
];

export function xiantianRemainderToTrigram(sum: number): {
  num: number;
  name: TrigramName;
  bits: [BinaryBit, BinaryBit, BinaryBit];
} {
  const rem = ((sum % 8) + 8) % 8;
  const idx = rem === 0 ? 8 : rem;
  return XIANTIAN_TRIGRAMS[idx - 1]!;
}

export function remainderToMovingPosition(sum: number): 1 | 2 | 3 | 4 | 5 | 6 {
  const rem = ((sum % 6) + 6) % 6;
  return (rem === 0 ? 6 : rem) as 1 | 2 | 3 | 4 | 5 | 6;
}

export function isValidYaoValue(v: unknown): v is YaoValue {
  return v === 6 || v === 7 || v === 8 || v === 9;
}

/**
 * Convert one byte's lowest 3 bits (0..7) into 3 coin tosses:
 *   each bit: 0 -> 字 (2), 1 -> 背 (3)
 *   sum = 2 + 2 + 2 + popcount(low3bits):
 *     0b000 (0 backs) -> 6 (老阴, P = 1/8)
 *     1 back (001, 010, 100) -> 7 (少阳, P = 3/8)
 *     2 backs (011, 101, 110) -> 8 (少阴, P = 3/8)
 *     0b111 (3 backs) -> 9 (老阳, P = 1/8)
 */
export function byteLow3BitsToYao(byte: number): {
  yao: YaoValue;
  coins: [2 | 3, 2 | 3, 2 | 3];
} {
  const c0: 2 | 3 = (byte & 1) !== 0 ? 3 : 2;
  const c1: 2 | 3 = (byte & 2) !== 0 ? 3 : 2;
  const c2: 2 | 3 = (byte & 4) !== 0 ? 3 : 2;
  const yao = (c0 + c1 + c2) as YaoValue;
  return { yao, coins: [c0, c1, c2] };
}

/**
 * Cast 6 lines via Web Crypto `crypto.getRandomValues(new Uint8Array(6))`.
 * Strictly guarantees P(6)=1/8, P(7)=3/8, P(8)=3/8, P(9)=1/8.
 */
export function castCoinRandom(): CastRawResult {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);

  const lines: YaoValue[] = [];
  const coinDesc: string[] = [];
  const movingPositions: number[] = [];

  for (let i = 0; i < 6; i++) {
    const { yao, coins } = byteLow3BitsToYao(bytes[i]!);
    lines.push(yao);
    coinDesc.push(`[${coins.join("+")}=${yao}]`);
    if (yao === 6 || yao === 9) {
      movingPositions.push(i + 1);
    }
  }

  return {
    method: "coin_random",
    lines: lines as [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue],
    movingPositions,
    castDetail: `三枚铜钱加密随机摇卦：${coinDesc.join(" ")}`,
  };
}

/**
 * Validate and normalize user-supplied manual 6 lines (from 初爻 bottom to 上爻 top).
 */
export function castManualLines(rawLines: readonly number[]): CastRawResult {
  if (!Array.isArray(rawLines) || rawLines.length !== 6) {
    throw new Error(
      `manual_lines requires an array of exactly 6 numbers (6|7|8|9), got length ${
        Array.isArray(rawLines) ? rawLines.length : "non-array"
      }`,
    );
  }
  const lines: YaoValue[] = [];
  const movingPositions: number[] = [];
  for (let i = 0; i < 6; i++) {
    const v = rawLines[i];
    if (!isValidYaoValue(v)) {
      throw new Error(
        `Invalid yao value at line ${i + 1}: ${String(v)} (expected 6, 7, 8, or 9)`,
      );
    }
    lines.push(v);
    if (v === 6 || v === 9) movingPositions.push(i + 1);
  }
  return {
    method: "manual_lines",
    lines: lines as [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue],
    movingPositions,
    castDetail: `手动指定六爻值（初爻->上爻）：[${lines.join(", ")}]`,
  };
}

function buildSingleMovingLines(
  lowerBits: [BinaryBit, BinaryBit, BinaryBit],
  upperBits: [BinaryBit, BinaryBit, BinaryBit],
  movingPos: 1 | 2 | 3 | 4 | 5 | 6,
): [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue] {
  const allBits: BinaryBit[] = [...lowerBits, ...upperBits];
  const lines = allBits.map((bit, idx) => {
    const pos = idx + 1;
    if (pos === movingPos) {
      return (bit === 1 ? 9 : 6) as YaoValue;
    }
    return (bit === 1 ? 7 : 8) as YaoValue;
  });
  return lines as [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue];
}

/**
 * Cast by 2 or 3 positive integers:
 * - 2 integers [a, b]: upper = a % 8, lower = b % 8, moving = (a + b) % 6
 * - 3 integers [a, b, c]: upper = a % 8, lower = b % 8, moving = c % 6
 */
export function castByNumbers(numbers: readonly number[]): CastRawResult {
  if (!Array.isArray(numbers) || (numbers.length !== 2 && numbers.length !== 3)) {
    throw new Error(
      `numbers method requires 2 or 3 positive integers, got ${
        Array.isArray(numbers) ? numbers.length : "non-array"
      }`,
    );
  }
  for (const n of numbers) {
    if (typeof n !== "number" || !Number.isInteger(n) || n <= 0) {
      throw new Error(`numbers method requires positive integers (> 0), got ${String(n)}`);
    }
  }
  const n1 = numbers[0]!;
  const n2 = numbers[1]!;
  const n3 = numbers.length === 3 ? numbers[2]! : n1 + n2;

  const upper = xiantianRemainderToTrigram(n1);
  const lower = xiantianRemainderToTrigram(n2);
  const movingPos = remainderToMovingPosition(n3);
  const lines = buildSingleMovingLines(lower.bits, upper.bits, movingPos);

  return {
    method: "numbers",
    lines,
    movingPositions: [movingPos],
    castDetail: `报数起卦 [${numbers.join(", ")}] -> 上卦${upper.name}(${upper.num})、下卦${lower.name}(${lower.num})、动爻第${movingPos}爻`,
  };
}

/**
 * Traditional Plum-Blossom / DateTime casting:
 *   Upper = (YearBranchNum + LunarMonth + LunarDay) % 8
 *   Lower = (YearBranchNum + LunarMonth + LunarDay + HourBranchNum) % 8
 *   Moving = (YearBranchNum + LunarMonth + LunarDay + HourBranchNum) % 6
 * where 子=1, 丑=2, ..., 亥=12; leap lunar month uses abs(month).
 */
export function castByDateTime(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
  ziHourMode?: ZiHourMode;
}): CastRawResult {
  const { year, month, day, hour, minute, second = 0, ziHourMode = "split" } = params;

  // If 23:00-23:59 and ziHourMode === "next_day", advance solar date to next day 00:xx
  let solar = Solar.fromYmdHms(year, month, day, hour, minute, second);
  if (hour === 23 && ziHourMode === "next_day") {
    const nextDay = Solar.fromYmd(year, month, day).next(1);
    solar = Solar.fromYmdHms(
      nextDay.getYear(),
      nextDay.getMonth(),
      nextDay.getDay(),
      0,
      minute,
      second,
    );
  }

  const lunar = solar.getLunar();
  const yearBranchNum = lunar.getYearZhiIndex() + 1; // 1..12 (子=1 .. 亥=12)
  const lunarMonthNum = Math.abs(lunar.getMonth()); // 1..12 (leap month uses abs month number)
  const lunarDayNum = lunar.getDay(); // 1..30
  const hourBranchNum = lunar.getTimeZhiIndex() + 1; // 1..12 (子=1 .. 亥=12)

  const upperSum = yearBranchNum + lunarMonthNum + lunarDayNum;
  const totalSum = upperSum + hourBranchNum;

  const upper = xiantianRemainderToTrigram(upperSum);
  const lower = xiantianRemainderToTrigram(totalSum);
  const movingPos = remainderToMovingPosition(totalSum);
  const lines = buildSingleMovingLines(lower.bits, upper.bits, movingPos);

  return {
    method: "datetime",
    lines,
    movingPositions: [movingPos],
    castDetail: `时间起卦（年支数${yearBranchNum}+农历${lunarMonthNum}月+${lunarDayNum}日=${upperSum}，加时支数${hourBranchNum}=${totalSum}）-> 上卦${upper.name}、下卦${lower.name}、动爻第${movingPos}爻`,
  };
}

export function executeCast(params: {
  method: LiuyaoCastMethod;
  lines?: readonly number[];
  numbers?: readonly number[];
  dateTimeComponents: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  };
  ziHourMode?: ZiHourMode;
}): CastRawResult {
  switch (params.method) {
    case "coin_random":
      return castCoinRandom();
    case "manual_lines":
      if (!params.lines) {
        throw new Error("lines parameter is required when method is 'manual_lines'");
      }
      return castManualLines(params.lines);
    case "numbers":
      if (!params.numbers) {
        throw new Error("numbers parameter is required when method is 'numbers'");
      }
      return castByNumbers(params.numbers);
    case "datetime":
      return castByDateTime({
        ...params.dateTimeComponents,
        ziHourMode: params.ziHourMode,
      });
    default: {
      const exhaustive: never = params.method;
      throw new Error(`Unsupported cast method: ${String(exhaustive)}`);
    }
  }
}
