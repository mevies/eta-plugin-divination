import { describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { castLiuyaoChart } from "../src/engines/liuyao";
import {
  appendHistoryRecord,
  getHistoryRecord,
  listHistoryRecords,
  recordHistoryFeedback,
} from "../src/store/history";
import {
  deleteProfile,
  getProfile,
  listProfiles,
  resolveProfileOrConfigFallback,
  upsertProfile,
} from "../src/store/profiles";

function makeTempDataDir(): string {
  return mkdtempSync(join(tmpdir(), "eta-div-store-test-"));
}

describe("PLUGIN_DATA atomic persistence (profiles.json & history.jsonl)", () => {
  test("profiles store supports atomic upsert, list (self first), get, delete, and leaves zero .tmp residue", () => {
    const dataDir = makeTempDataDir();
    try {
      expect(listProfiles({ dataDir })).toEqual([]);

      const family = upsertProfile(
        {
          id: "spouse",
          name: "家人A",
          calendarType: "solar",
          solarDate: "1996-05-20",
          time: "09:15",
          gender: "female",
          longitude: 121.5,
          city: "上海",
          notes: "流年关注事业",
        },
        { dataDir, now: () => new Date("2026-03-01T08:00:00.000Z") },
      );
      expect(family.id).toBe("spouse");
      expect(family.name).toBe("家人A");

      const selfProfile = upsertProfile(
        {
          id: "self",
          name: "命主本人",
          calendarType: "lunar",
          lunarDate: "1995-07-21",
          isLeapMonth: false,
          leapMonthMode: "split_mid",
          time: "14:35",
          gender: "male",
          longitude: 104.1,
          city: "成都",
        },
        { dataDir, now: () => new Date("2026-03-01T08:05:00.000Z") },
      );
      expect(selfProfile.id).toBe("self");
      expect(selfProfile.calendarType).toBe("lunar");

      // List returns "self" first, then alphabetical
      const all = listProfiles({ dataDir });
      expect(all.map((p) => p.id)).toEqual(["self", "spouse"]);

      // Update preserves existing optional fields when omitted, and updates timestamp
      const updatedSpouse = upsertProfile(
        {
          id: "spouse",
          solarDate: "1996-05-20",
          time: "09:30",
          gender: "female",
        },
        { dataDir, now: () => new Date("2026-03-02T10:00:00.000Z") },
      );
      expect(updatedSpouse.name).toBe("家人A");
      expect(updatedSpouse.city).toBe("上海");
      expect(updatedSpouse.time).toBe("09:30");
      expect(updatedSpouse.updatedAt).toBe("2026-03-02T10:00:00.000Z");

      expect(getProfile("spouse", { dataDir })?.time).toBe("09:30");
      expect(getProfile("nonexistent", { dataDir })).toBeUndefined();

      const delMissing = deleteProfile("nonexistent", { dataDir });
      expect(delMissing).toEqual({ deleted: false, id: "nonexistent" });

      const delSpouse = deleteProfile("spouse", { dataDir });
      expect(delSpouse).toEqual({ deleted: true, id: "spouse" });
      expect(listProfiles({ dataDir }).map((p) => p.id)).toEqual(["self"]);

      // Check atomic write left only profiles.json and zero .tmp files
      const files = readdirSync(dataDir);
      expect(files).toEqual(["profiles.json"]);
      const rawJson = JSON.parse(readFileSync(join(dataDir, "profiles.json"), "utf8"));
      expect(rawJson.version).toBe(1);
      expect(Object.keys(rawJson.profiles)).toEqual(["self"]);
    } finally {
      rmSync(dataDir, { recursive: true, force: true });
    }
  });

  test("profiles validation rejects malformed dates, times, longitudes, and resolveProfileOrConfigFallback falls back to env config", () => {
    const dataDir = makeTempDataDir();
    try {
      expect(() =>
        upsertProfile(
          { id: "bad date", solarDate: "1995-08-16", time: "12:00", gender: "male" },
          { dataDir },
        ),
      ).toThrow(/Invalid profile id/);

      expect(() =>
        upsertProfile(
          { id: "p1", solarDate: "1995/08/16", time: "12:00", gender: "male" },
          { dataDir },
        ),
      ).toThrow(/solarDate is required/);

      expect(() =>
        upsertProfile(
          { id: "p1", solarDate: "1995-08-16", time: "25:00", gender: "male" },
          { dataDir },
        ),
      ).toThrow(/Invalid birth time/);

      expect(() =>
        upsertProfile(
          { id: "p1", solarDate: "1995-08-16", time: "12:00", gender: "male", longitude: 220 },
          { dataDir },
        ),
      ).toThrow(/Invalid longitude/);

      // Config fallback when "self" is not saved yet
      const fallback = resolveProfileOrConfigFallback("self", {
        pluginRoot: dataDir,
        pluginDataDir: dataDir,
        defaultBirthDate: "1995-08-16",
        defaultBirthTime: "14:35",
        defaultGender: "male",
        defaultLongitude: 116.4,
        useTrueSolarTime: true,
        ziHourMode: "split",
        ziweiAlgorithm: "default",
      });
      expect(fallback?.solarDate).toBe("1995-08-16");
      expect(fallback?.longitude).toBe(116.4);
    } finally {
      rmSync(dataDir, { recursive: true, force: true });
    }
  });

  test("history store supports atomic JSONL append, date/keyword filtering, get, and feedback recording", () => {
    const dataDir = makeTempDataDir();
    try {
      const chart1 = castLiuyaoChart({
        question: "测试项目合作进展",
        method: "manual_lines",
        lines: [7, 8, 9, 7, 6, 8],
        castTime: "2026-03-10 09:30:00",
      });
      const chart2 = castLiuyaoChart({
        question: "今日日运与行事宜忌（日家卦）",
        method: "manual_lines",
        lines: [7, 7, 7, 7, 7, 7],
        castTime: "2026-03-12 08:00:00",
      });

      const rec1 = appendHistoryRecord(
        {
          type: "liuyao",
          question: chart1.question,
          summary: `${chart1.primaryHexagram.fullName} 之 ${chart1.changedHexagram?.fullName ?? "静卦"}`,
          payload: chart1,
        },
        { dataDir, now: () => new Date("2026-03-10T01:30:00.000Z") },
      );

      const rec2 = appendHistoryRecord(
        {
          type: "liuyao",
          question: chart2.question,
          profileId: "self",
          summary: `${chart2.primaryHexagram.fullName}（六静卦）`,
          payload: chart2,
        },
        { dataDir, now: () => new Date("2026-03-12T00:00:00.000Z") },
      );

      expect(rec1.recordId).toMatch(/^ly_/);
      expect(rec2.recordId).toMatch(/^ly_/);

      // Newest first without full payload by default
      const listed = listHistoryRecords({}, { dataDir });
      expect(listed.map((r) => r.recordId)).toEqual([rec2.recordId, rec1.recordId]);
      expect(listed[0]?.payload).toBeUndefined();

      // Keyword search & date range filter
      const filteredByKeyword = listHistoryRecords({ query: "合作进展" }, { dataDir });
      expect(filteredByKeyword.map((r) => r.recordId)).toEqual([rec1.recordId]);

      const filteredByDate = listHistoryRecords(
        { startDate: "2026-03-11", endDate: "2026-03-12" },
        { dataDir },
      );
      expect(filteredByDate.map((r) => r.recordId)).toEqual([rec2.recordId]);

      // Record feedback atomically
      const withFeedback = recordHistoryFeedback(
        {
          recordId: rec1.recordId,
          content: "周四下午顺利签约，应期在申日吻合。",
          outcome: "accurate",
        },
        { dataDir, now: () => new Date("2026-03-15T12:00:00.000Z") },
      );
      expect(withFeedback.feedback).toEqual({
        recordedAt: "2026-03-15T12:00:00.000Z",
        content: "周四下午顺利签约，应期在申日吻合。",
        outcome: "accurate",
      });

      // Keyword search also hits feedback text
      const hitFeedback = listHistoryRecords({ query: "顺利签约" }, { dataDir });
      expect(hitFeedback.map((r) => r.recordId)).toEqual([rec1.recordId]);

      const full = getHistoryRecord(rec1.recordId, { dataDir });
      expect(full?.feedback?.outcome).toBe("accurate");
      expect((full?.payload as typeof chart1).primaryHexagram.fullName).toBe(
        chart1.primaryHexagram.fullName,
      );

      // Verify JSONL format & zero .tmp leftover
      const files = readdirSync(dataDir);
      expect(files).toEqual(["history.jsonl"]);
      const rawLines = readFileSync(join(dataDir, "history.jsonl"), "utf8")
        .trim()
        .split("\n");
      expect(rawLines.length).toBe(2);
    } finally {
      rmSync(dataDir, { recursive: true, force: true });
    }
  });
});
