import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadPluginConfig } from "../src/config";
import { castBaziChart } from "../src/engines/bazi";
import { dispatchDivinationToolCall } from "../src/server";

function pillars(chart: ReturnType<typeof castBaziChart>): string {
  return ["year", "month", "day", "hour"]
    .map((key) => chart.fourPillars[key as "year" | "month" | "day" | "hour"].ganZhi)
    .join(" ");
}

describe("BaZi deterministic facts engine (solar terms, true solar time, luck cycles, classical notes)", () => {
  test("known 1996 chart: pillars, luck direction, jiaoYun, target year and corrected 滴天髓 quote", () => {
    const chart = castBaziChart({
      birth: {
        name: "1996男",
        solarDate: "1996-05-01",
        time: "06:00",
        gender: "male",
        longitude: 116.4,
      },
      targetYear: 2027,
    });

    expect(pillars(chart)).toBe("丙子 壬辰 戊戌 乙卯");
    expect(chart.luck.direction).toBe("顺行");
    expect(chart.luck.targetDaYun?.ganZhi).toBe("丙申");
    expect(chart.luck.jiaoYun?.date).toBe("2027-10-11");
    expect(chart.luck.targetLiuNian?.ganZhi).toBe("丁未");
    expect(
      chart.classicalNotes.some(
        (note) =>
          note.source === "《滴天髓·寒暖燥湿》" &&
          note.quote.includes("天道有寒暖，发育万物，人道行之，不可过也") &&
          note.quote.includes("地道有燥湿，生成品汇，人道得之，不可偏也"),
      ),
    ).toBe(true);
    expect(chart.classicalNotes.every((note) => !note.quote.includes("人道有动静"))).toBe(true);
  });

  test("1988/1998 date-confusion regression: similar dates must not share a chart", () => {
    const c1988 = castBaziChart({
      birth: { solarDate: "1988-10-02", time: "06:00", gender: "male", longitude: 116.4 },
      targetYear: 2027,
    });
    const c1998 = castBaziChart({
      birth: { solarDate: "1998-10-02", time: "06:00", gender: "male", longitude: 116.4 },
      targetYear: 2027,
    });

    expect(pillars(c1988)).toBe("戊辰 辛酉 庚寅 己卯");
    expect(pillars(c1998)).toBe("戊寅 辛酉 壬午 癸卯");
    expect(c1988.luck.direction).toBe("顺行");
    expect(c1988.luck.startSolar.startsWith("1990-10-22")).toBe(true);
    expect(c1988.luck.targetDaYun?.ganZhi).toBe("乙丑");
  });

  test("lunar input resolves to the same chart as its equivalent solar date", () => {
    const solar = castBaziChart({
      birth: { solarDate: "1996-05-01", time: "06:00", gender: "male", longitude: 116.4 },
      targetYear: 2027,
    });
    const lunar = castBaziChart({
      birth: {
        calendarType: "lunar",
        lunarDate: "1996-03-14",
        time: "06:00",
        gender: "male",
        longitude: 116.4,
      },
      targetYear: 2027,
    });

    expect(pillars(lunar)).toBe(pillars(solar));
  });

  test("late Zi split vs next_day and early Zi stay deterministic", () => {
    const lateSplit = castBaziChart({
      birth: { solarDate: "2026-12-25", time: "23:30", gender: "male", longitude: 116.4 },
      targetYear: 2027,
    });
    const lateNextDay = castBaziChart({
      birth: {
        solarDate: "2026-12-25",
        time: "23:30",
        gender: "male",
        longitude: 116.4,
        ziHourMode: "next_day",
      },
      targetYear: 2027,
    });
    const early = castBaziChart({
      birth: { solarDate: "2026-12-25", time: "00:30", gender: "male", longitude: 116.4 },
      targetYear: 2027,
    });

    expect(pillars(lateSplit)).toBe("丙午 庚子 癸酉 甲子");
    expect(pillars(lateNextDay)).toBe("丙午 庚子 甲戌 甲子");
    expect(pillars(early)).toBe("丙午 庚子 癸酉 壬子");
  });

  test("female 2026 chart reverses luck direction and stays before first luck cycle", () => {
    const chart = castBaziChart({
      birth: { solarDate: "2026-12-25", time: "22:00", gender: "female", longitude: 116.4 },
      targetYear: 2027,
    });

    expect(pillars(chart)).toBe("丙午 庚子 癸酉 癸亥");
    expect(chart.luck.direction).toBe("逆行");
    expect(chart.luck.startSolar.startsWith("2033-02-25")).toBe(true);
    expect(chart.luck.beforeLuckStart).toBe(true);
  });

  test("DST +60 adjustment is removed before true solar time conversion", () => {
    const chart = castBaziChart({
      birth: {
        solarDate: "1988-06-01",
        time: "12:00",
        gender: "male",
        longitude: 116.4,
        dstAdjustMinutes: 60,
      },
      targetYear: 2027,
    });

    expect(chart.solarTime.trueSolarTime.startsWith("10:48")).toBe(true);
    expect(chart.dstAdjustMinutes).toBe(60);
  });

  test("bazi_chart MCP handler emits widgetHtml + artifactHtmlPath by default and omits widgetHtml when DIVINATION_INCLUDE_WIDGET=false", async () => {
    const tmp = mkdtempSync(join(tmpdir(), "bazi-mcp-widget-"));
    try {
      const artifactFile = join(tmp, "chart-bazi", "index.html");
      const etaCfg = loadPluginConfig({
        PLUGIN_DATA: tmp,
        DIVINATION_DEFAULT_BIRTH_DATE: "1996-05-01",
        DIVINATION_DEFAULT_BIRTH_TIME: "06:00",
        DIVINATION_DEFAULT_GENDER: "male",
        DIVINATION_DEFAULT_LONGITUDE: "116.4",
      });
      const resEta = await dispatchDivinationToolCall("bazi_chart", { targetYear: 2027, artifactHtmlPath: artifactFile }, etaCfg);
      const parsedEta = JSON.parse(resEta.content[0]!.text);
      expect(typeof parsedEta.widgetHtml).toBe("string");
      expect(Buffer.byteLength(parsedEta.widgetHtml, "utf8")).toBeLessThan(30 * 1024);
      expect(existsSync(artifactFile)).toBe(true);
      expect(readFileSync(artifactFile, "utf8").toLowerCase()).toContain("<!doctype html>");

      const dshCfg = loadPluginConfig({
        PLUGIN_DATA: tmp,
        DIVINATION_DEFAULT_BIRTH_DATE: "1996-05-01",
        DIVINATION_DEFAULT_BIRTH_TIME: "06:00",
        DIVINATION_DEFAULT_GENDER: "male",
        DIVINATION_DEFAULT_LONGITUDE: "116.4",
        DIVINATION_INCLUDE_WIDGET: "false",
      });
      const resDsh = await dispatchDivinationToolCall("bazi_chart", { targetYear: 2027 }, dshCfg);
      const parsedDsh = JSON.parse(resDsh.content[0]!.text);
      expect("widgetHtml" in parsedDsh).toBe(false);
      expect(typeof parsedDsh.plainTextBoard).toBe("string");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
