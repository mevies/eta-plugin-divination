import { describe, expect, test } from "bun:test";
import {
  computeEquationOfTimeMinutes,
  computeLongitudeOffsetMinutes,
  parseFlexibleDateTime,
  resolveTrueSolarTime,
} from "../src/engines/solar-time";

describe("solar-time engine", () => {
  test("Spencer/NOAA Equation of Time stays within astronomical annual bounds and matches key extrema", () => {
    let minEot = Infinity;
    let maxEot = -Infinity;
    for (let month = 1; month <= 12; month++) {
      for (let day = 1; day <= 28; day++) {
        const eot = computeEquationOfTimeMinutes(2025, month, day, 12, 0, 0);
        if (eot < minEot) minEot = eot;
        if (eot > maxEot) maxEot = eot;
      }
    }
    // Astronomical bounds: roughly -14.3 min (mid-Feb) to +16.5 min (early Nov)
    expect(minEot).toBeLessThan(-13.8);
    expect(minEot).toBeGreaterThan(-15.0);
    expect(maxEot).toBeGreaterThan(15.8);
    expect(maxEot).toBeLessThan(17.0);

    // Mid-February (~Feb 11-12) is near the negative extremum (~ -14.2 min)
    const feb12 = computeEquationOfTimeMinutes(2025, 2, 12, 12, 0, 0);
    expect(feb12).toBeLessThan(-14.0);
    expect(feb12).toBeGreaterThan(-14.6);

    // Early November (~Nov 3) is near the positive extremum (~ +16.4 min)
    const nov3 = computeEquationOfTimeMinutes(2025, 11, 3, 12, 0, 0);
    expect(nov3).toBeGreaterThan(16.0);
    expect(nov3).toBeLessThan(16.7);
  });

  test("Chengdu (104°E): -64 min longitude shift pulls 11:30 Wu hour back into Si hour", () => {
    expect(computeLongitudeOffsetMinutes(104)).toBeCloseTo(-64, 6);

    const res = resolveTrueSolarTime({
      date: "2025-02-12",
      time: "11:30",
      longitude: 104,
      useTrueSolarTime: true,
      ziHourMode: "split",
    });

    // -64 min (longitude) + ~ -14.25 min (Feb 12 EoT) ≈ -78.25 min -> ~10:11:45 (巳时)
    expect(res.longitudeOffsetMinutes).toBeCloseTo(-64, 5);
    expect(res.totalOffsetMinutes).toBeLessThan(-77);
    expect(res.trueSolarDate).toBe("2025-02-12");
    expect(res.trueSolarComponents.hour).toBe(10);
    expect(res.hourBranch).toBe("巳");
    expect(res.iztroTimeIndex).toBe(5);
  });

  test("Beijing (116.4°E): -14.4 min longitude + Feb EoT shifts 11:15 across Si/Wu boundary", () => {
    expect(computeLongitudeOffsetMinutes(116.4)).toBeCloseTo(-14.4, 6);

    const res = resolveTrueSolarTime({
      date: "2025-02-12",
      time: "11:15",
      longitude: 116.4,
      useTrueSolarTime: true,
    });

    // -14.4 min (longitude) + (-14.25 min EoT) = -28.65 min -> 10:46:21 (巳时, not 午时!)
    expect(res.longitudeOffsetMinutes).toBeCloseTo(-14.4, 5);
    expect(res.totalOffsetMinutes).toBeCloseTo(-28.65, 1);
    expect(res.trueSolarTime.startsWith("10:46:")).toBe(true);
    expect(res.hourBranch).toBe("巳");
    expect(res.iztroTimeIndex).toBe(5);
  });

  test("Shanghai (121.5°E): +6 min longitude + Nov EoT advances 10:45 across Si/Wu boundary", () => {
    expect(computeLongitudeOffsetMinutes(121.5)).toBeCloseTo(6, 6);

    const res = resolveTrueSolarTime({
      date: "2025-11-03",
      time: "10:45",
      longitude: 121.5,
      useTrueSolarTime: true,
    });

    // +6 min (longitude) + (+16.38 min EoT) = +22.38 min -> 11:07:23 (午时!)
    expect(res.longitudeOffsetMinutes).toBeCloseTo(6, 5);
    expect(res.totalOffsetMinutes).toBeGreaterThan(22);
    expect(res.trueSolarComponents.hour).toBe(11);
    expect(res.hourBranch).toBe("午");
    expect(res.iztroTimeIndex).toBe(6);
  });

  test("23:00-00:00 Zi hour boundary: split vs next_day modes and cross-midnight longitude shift", () => {
    // 1) 23:30 at 120°E with useTrueSolarTime=false (pure Zi hour rule verification)
    const splitRes = resolveTrueSolarTime({
      date: "2025-05-10",
      time: "23:30",
      longitude: 120,
      useTrueSolarTime: false,
      ziHourMode: "split",
    });
    expect(splitRes.isLateZi).toBe(true);
    expect(splitRes.isEarlyZi).toBe(false);
    expect(splitRes.trueSolarDate).toBe("2025-05-10");
    expect(splitRes.effectiveSolarDate).toBe("2025-05-10");
    expect(splitRes.iztroTimeIndex).toBe(12);
    expect(splitRes.chineseHourName).toBe("晚子时");
    expect(splitRes.hourBranch).toBe("子");

    const nextDayRes = resolveTrueSolarTime({
      date: "2025-05-10",
      time: "23:30",
      longitude: 120,
      useTrueSolarTime: false,
      ziHourMode: "next_day",
    });
    expect(nextDayRes.isLateZi).toBe(true);
    expect(nextDayRes.trueSolarDate).toBe("2025-05-10");
    expect(nextDayRes.effectiveSolarDate).toBe("2025-05-11");
    expect(nextDayRes.iztroTimeIndex).toBe(0);
    expect(nextDayRes.chineseHourName).toBe("早子时");
    expect(nextDayRes.hourBranch).toBe("子");

    // 2) 00:20 in Chengdu (104°E): clock is already May 11 early Zi,
    //    but -64 min longitude shift pulls True Solar Time back to May 10 ~23:19!
    const chengduCrossMidnightSplit = resolveTrueSolarTime({
      date: "2025-05-11",
      time: "00:20",
      longitude: 104,
      useTrueSolarTime: true,
      ziHourMode: "split",
    });
    expect(chengduCrossMidnightSplit.civilDayDelta).toBe(-1);
    expect(chengduCrossMidnightSplit.trueSolarDate).toBe("2025-05-10");
    expect(chengduCrossMidnightSplit.trueSolarComponents.hour).toBe(23);
    expect(chengduCrossMidnightSplit.isLateZi).toBe(true);
    expect(chengduCrossMidnightSplit.effectiveSolarDate).toBe("2025-05-10");
    expect(chengduCrossMidnightSplit.iztroTimeIndex).toBe(12);

    const chengduCrossMidnightNextDay = resolveTrueSolarTime({
      date: "2025-05-11",
      time: "00:20",
      longitude: 104,
      useTrueSolarTime: true,
      ziHourMode: "next_day",
    });
    expect(chengduCrossMidnightNextDay.trueSolarDate).toBe("2025-05-10");
    expect(chengduCrossMidnightNextDay.effectiveSolarDate).toBe("2025-05-11");
    expect(chengduCrossMidnightNextDay.iztroTimeIndex).toBe(0);

    // 3) 23:50 in Shanghai (121.5°E) on Nov 3 (+22.38 min) crosses forward into Nov 4 00:12 (早子时)
    const shanghaiForwardMidnight = resolveTrueSolarTime({
      date: "2025-11-03",
      time: "23:50",
      longitude: 121.5,
      useTrueSolarTime: true,
      ziHourMode: "split",
    });
    expect(shanghaiForwardMidnight.civilDayDelta).toBe(1);
    expect(shanghaiForwardMidnight.trueSolarDate).toBe("2025-11-04");
    expect(shanghaiForwardMidnight.isEarlyZi).toBe(true);
    expect(shanghaiForwardMidnight.effectiveSolarDate).toBe("2025-11-04");
    expect(shanghaiForwardMidnight.iztroTimeIndex).toBe(0);
    expect(shanghaiForwardMidnight.chineseHourName).toBe("早子时");
  });

  test("parseFlexibleDateTime normalizes wall-clock and ISO strings deterministically to UTC+8", () => {
    const wall = parseFlexibleDateTime("2025-08-16 14:35");
    expect(wall.date).toBe("2025-08-16");
    expect(wall.time).toBe("14:35:00");

    const utcIso = parseFlexibleDateTime("2025-08-16T06:35:00Z");
    expect(utcIso.date).toBe("2025-08-16");
    expect(utcIso.time).toBe("14:35:00");

    expect(() => resolveTrueSolarTime({ date: "2025-02-29", time: "12:00" })).toThrow();
    expect(() => resolveTrueSolarTime({ date: "2025-01-01", time: "24:00" })).toThrow();
    expect(() => resolveTrueSolarTime({ date: "2025-01-01", time: "12:00", longitude: 195 })).toThrow();
  });
});
