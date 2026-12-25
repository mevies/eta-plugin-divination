declare module "lunar-javascript" {
  export class JieQi {
    getName(): string;
    getSolar(): Solar;
  }

  export class EightChar {
    setSect(sect: 1 | 2): void;
    getSect(): number;
    getYear(): string;
    getYearGan(): string;
    getYearZhi(): string;
    getYearXunKong(): string;
    getMonth(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getMonthXunKong(): string;
    getDay(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getDayXunKong(): string;
    getTime(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    getTimeXunKong(): string;
  }

  export class Lunar {
    static fromYmd(lunarYear: number, lunarMonth: number, lunarDay: number): Lunar;
    static fromYmdHms(
      lunarYear: number,
      lunarMonth: number,
      lunarDay: number,
      hour: number,
      minute: number,
      second: number
    ): Lunar;
    static fromDate(date: Date): Lunar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getSecond(): number;
    getYearInChinese(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getYearInGanZhi(): string;
    getMonthInGanZhiExact(): string;
    getDayInGanZhiExact(): string;
    getDayInGanZhiExact2(): string;
    getTimeInGanZhi(): string;
    getYearZhiIndex(): number;
    getTimeZhiIndex(): number;
    getEightChar(): EightChar;
    getPrevJieQi(wholeDay?: boolean): JieQi | null;
    getNextJieQi(wholeDay?: boolean): JieQi | null;
    getCurrentJieQi(): JieQi | null;
    getPrevQi(wholeDay?: boolean): JieQi | null;
    getNextQi(wholeDay?: boolean): JieQi | null;
    getCurrentQi(): JieQi | null;
    getPrevJie(wholeDay?: boolean): JieQi | null;
    getNextJie(wholeDay?: boolean): JieQi | null;
    getCurrentJie(): JieQi | null;
    getJieQiTable(): Record<string, Solar>;
    getSolar(): Solar;
  }

  export class LunarYear {
    static fromYear(lunarYear: number): LunarYear;
    getLeapMonth(): number;
    getMonths(): LunarMonth[];
  }

  export class LunarMonth {
    static fromYm(lunarYear: number, lunarMonth: number): LunarMonth | null;
    getYear(): number;
    getMonth(): number;
    isLeap(): boolean;
    getDayCount(): number;
  }

  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number
    ): Solar;
    static fromDate(date: Date): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getSecond(): number;
    toYmd(): string;
    toYmdHms(): string;
    next(days: number): Solar;
    getLunar(): Lunar;
  }
}
