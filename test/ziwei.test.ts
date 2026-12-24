import { describe, expect, test } from "bun:test";
import { buildZiweiChart } from "../src/engines/ziwei";

describe("ziwei DouShu engine & transit focus extractor", () => {
  test("True Solar Time integration shifts birth shichen across Si/Wu boundary in Chengdu (104°E)", () => {
    // 1995-08-16 11:20 in Chengdu (104°E -> -64 min longitude offset -> ~10:12 巳时 instead of 午时)
    const chartTrueSolar = buildZiweiChart({
      birth: {
        name: "成都测试",
        solarDate: "1995-08-16",
        time: "11:20",
        gender: "male",
        longitude: 104,
        useTrueSolarTime: true,
      },
      targetDate: "2025-05-12 09:30",
      scope: "daily",
    });

    const chartClockOnly = buildZiweiChart({
      birth: {
        name: "钟表测试",
        solarDate: "1995-08-16",
        time: "11:20",
        gender: "male",
        longitude: 104,
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12 09:30",
      scope: "daily",
    });

    expect(chartTrueSolar.astrolabeMeta.iztroTimeIndex).toBe(5); // 巳时
    expect(chartTrueSolar.astrolabeMeta.chineseHourName).toBe("巳时");
    expect(chartClockOnly.astrolabeMeta.iztroTimeIndex).toBe(6); // 午时
    expect(chartClockOnly.astrolabeMeta.chineseHourName).toBe("午时");
    expect(chartTrueSolar.astrolabeMeta.soulPalaceBranch).not.toBe(
      chartClockOnly.astrolabeMeta.soulPalaceBranch,
    );
    expect(chartTrueSolar.palaces.length).toBe(12);
  });

  test("Leap month (闰月) modes (split_mid / current / next_month) and non-leap tolerance work deterministically", () => {
    // 2023 had 闰二月 (leap month 2)
    // 1. split_mid: 1..15 counts as month 2, 16..30 counts as month 3
    const leapFirstHalf = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-02-10",
        isLeapMonth: true,
        leapMonthMode: "split_mid",
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });

    const leapSecondHalfSplit = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-02-20",
        isLeapMonth: true,
        leapMonthMode: "split_mid",
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });

    // 2. current: whole leap month counts as month 2 (so day 20 matches day 10 soul palace!)
    const leapSecondHalfCurrent = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-02-20",
        isLeapMonth: true,
        leapMonthMode: "current",
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });

    // 3. next_month: whole leap month counts as month 3 (so day 10 advances to month 3 soul palace!)
    const leapFirstHalfNextMonth = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-02-10",
        isLeapMonth: true,
        leapMonthMode: "next_month",
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });

    expect(leapFirstHalf.astrolabeMeta.soulPalaceBranch).toBe("酉");
    expect(leapSecondHalfSplit.astrolabeMeta.soulPalaceBranch).toBe("戌");
    expect(leapSecondHalfCurrent.astrolabeMeta.soulPalaceBranch).toBe("酉");
    expect(leapFirstHalfNextMonth.astrolabeMeta.soulPalaceBranch).toBe("戌");
    expect(leapFirstHalfNextMonth.astrolabeMeta.leapMonthAdjustedNote).toContain("全归下月");

    // 4. Tolerance when user mistakenly passes isLeapMonth=true for a month that is NOT a leap month (2023-05-10)
    const nonLeapTolerated = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-05-10",
        isLeapMonth: true,
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });
    expect(nonLeapTolerated.astrolabeMeta.leapMonthAdjustedNote).toContain("无闰5月");
    expect(nonLeapTolerated.palaces.length).toBe(12);

    // 5. Tolerance when user passes day 30 for a 29-day small lunar month
    const smallMonthTolerated = buildZiweiChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "2023-02-30",
        isLeapMonth: true,
        time: "12:00",
        gender: "female",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12",
      scope: "natal",
    });
    expect(smallMonthTolerated.astrolabeMeta.leapMonthAdjustedNote).toContain("29天");
  });

  test("Transit focus extractor extracts natal / yearly / monthly / daily / hourly SanFang-SiZheng, mutagen overlap chains, and classical patterns", () => {
    const scopes = ["natal", "yearly", "monthly", "daily", "hourly"] as const;

    for (const scope of scopes) {
      const chart = buildZiweiChart({
        birth: {
          solarDate: "1995-08-16",
          time: "14:35",
          gender: "male",
          longitude: 120,
          useTrueSolarTime: false,
        },
        targetDate: "2025-05-12 09:30",
        scope,
      });

      expect(chart.focusSummary.scope).toBe(scope);
      const { target, opposite, wealth, career } = chart.focusSummary.surrounded;

      // SanFang-SiZheng geometric invariant:
      // opposite is +6 mod 12; wealth & career are +4 / +8 mod 12 from target!
      expect((target.palaceIndex + 6) % 12).toBe(opposite.palaceIndex);
      const trines = [wealth.palaceIndex, career.palaceIndex].sort((a, b) => a - b);
      const expectedTrines = [(target.palaceIndex + 4) % 12, (target.palaceIndex + 8) % 12].sort(
        (a, b) => a - b,
      );
      expect(trines).toEqual(expectedTrines);

      // Mutagen chains exist and first chain matches focused scope layer
      expect(chart.focusSummary.mutagenChains.length).toBeGreaterThanOrEqual(4);
      const firstChain = chart.focusSummary.mutagenChains[0]!;
      expect(firstChain.sourceLayer).toBe(scope);

      if (scope === "daily") {
        // On 2025-05-12, daily stem is 辛 -> 巨门化禄, 太阳化权, 文曲化科, 文昌化忌
        expect(chart.transit.daily.heavenlyStem).toBe("辛");
        const dailyChains = chart.focusSummary.mutagenChains.filter(
          (c) => c.sourceLayer === "daily",
        );
        expect(dailyChains.map((c) => c.starName)).toEqual(["巨门", "太阳", "文曲", "文昌"]);
        const jiChain = dailyChains.find((c) => c.mutagen === "忌")!;
        expect(jiChain.narrative).toContain("冲照对宫");
      }

      if (scope === "hourly") {
        // 09:30 is 巳时 -> hourly transit layer must be present and lead the chains
        expect(chart.transit.hourly).toBeDefined();
        expect(chart.focusSummary.mutagenChains[0]!.sourceLayer).toBe("hourly");
      }
    }

    // Check classical pattern detection on 1995-08-16 14:35 (寅宫 has 紫微+天府; let's check patterns array structure)
    const dailyChart = buildZiweiChart({
      birth: {
        solarDate: "1995-08-16",
        time: "14:35",
        gender: "male",
        useTrueSolarTime: false,
      },
      targetDate: "2025-05-12 09:30",
      scope: "daily",
    });
    expect(Array.isArray(dailyChart.focusSummary.patterns)).toBe(true);
    expect(dailyChart.focusSummary.patterns.length).toBeGreaterThan(0);

    // Also verify zhongzhou algorithm & split vs next_day Zi hour option
    const zzLateZiSplit = buildZiweiChart({
      birth: {
        solarDate: "2025-02-04",
        time: "23:30",
        gender: "male",
        useTrueSolarTime: false,
        ziHourMode: "split",
        algorithm: "zhongzhou",
      },
      targetDate: "2025-05-12",
      scope: "daily",
    });
    const zzLateZiNextDay = buildZiweiChart({
      birth: {
        solarDate: "2025-02-04",
        time: "23:30",
        gender: "male",
        useTrueSolarTime: false,
        ziHourMode: "next_day",
        algorithm: "zhongzhou",
      },
      targetDate: "2025-05-12",
      scope: "daily",
    });
    expect(zzLateZiSplit.astrolabeMeta.chineseFourPillars).toContain("甲辰");
    expect(zzLateZiNextDay.astrolabeMeta.chineseFourPillars).toContain("乙巳");
  });
});
