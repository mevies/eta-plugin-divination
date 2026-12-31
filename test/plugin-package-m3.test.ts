import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");

function parseFrontmatter(markdown: string): {
  meta: Record<string, string>;
  body: string;
} {
  const normalized = markdown.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  expect(normalized.startsWith("---\n")).toBe(true);
  const closeIdx = normalized.indexOf("\n---\n", 4);
  expect(closeIdx).toBeGreaterThan(4);
  const headerLines = normalized.slice(4, closeIdx).split("\n");
  const meta: Record<string, string> = {};
  for (const line of headerLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    expect(colon).toBeGreaterThan(0);
    const key = trimmed.slice(0, colon).trim();
    let val = trimmed.slice(colon + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }
  const body = normalized.slice(closeIdx + 5).trim();
  return { meta, body };
}

describe("M3 deliverables: plugin manifest, skills, agent template, and README", () => {
  test("plugin.json and mcp.json strictly satisfy Agent Plugin 1.0.0 & Eta extension schema", () => {
    const pluginJson = JSON.parse(readFileSync(join(ROOT, "plugin.json"), "utf8"));
    const mcpJson = JSON.parse(readFileSync(join(ROOT, "mcp.json"), "utf8"));

    expect(pluginJson.$schema).toBe("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
    expect(pluginJson.name).toBe("divination");

    // No unknown top-level fields that trigger reports in Eta loadPlugin
    const allowedManifestKeys = new Set([
      "$schema",
      "name",
      "version",
      "description",
      "author",
      "homepage",
      "repository",
      "license",
      "keywords",
      "extensions",
    ]);
    for (const key of Object.keys(pluginJson)) {
      expect(allowedManifestKeys.has(key)).toBe(true);
    }

    const etaExt = pluginJson.extensions?.["tech.0xfe.eta"];
    expect(etaExt).toBeDefined();
    expect(etaExt.requires).toEqual(["node"]);

    // Verify all 9 config fields and RE2-safe patterns (no lookaround or backreference)
    const config = etaExt.config;
    const expectedFields = [
      "default_birth_date",
      "default_birth_time",
      "default_gender",
      "default_longitude",
      "use_true_solar_time",
      "zi_hour_mode",
      "ziwei_algorithm",
      "daliuren_noble_rule",
      "daliuren_yuejiang_mode",
    ];
    expect(Object.keys(config)).toEqual(expectedFields);

    for (const fieldName of expectedFields) {
      const spec = config[fieldName];
      if (spec.pattern) {
        expect(spec.pattern).not.toContain("(?=");
        expect(spec.pattern).not.toContain("(?!");
        expect(spec.pattern).not.toContain("(?<=");
        expect(spec.pattern).not.toContain("(?<!");
        const re = new RegExp(spec.pattern);
        expect(re).toBeInstanceOf(RegExp);
      }
    }

    expect(new RegExp(config.default_birth_date.pattern).test("1995-08-16")).toBe(true);
    expect(new RegExp(config.default_birth_date.pattern).test("1995/08/16")).toBe(false);
    expect(new RegExp(config.default_birth_time.pattern).test("14:35")).toBe(true);
    expect(new RegExp(config.default_birth_time.pattern).test("25:00")).toBe(false);

    // Verify MCP binding matches mcp.json server name and avoids RESERVED_ENV
    expect(mcpJson.$schema).toBe("https://agent-plugins.org/schemas/1.0.0/mcp.schema.json");
    expect(mcpJson.mcpServers?.divination).toEqual({
      type: "stdio",
      command: "node",
      args: ["${PLUGIN_ROOT}/dist/server.mjs"],
    });
    expect(existsSync(join(ROOT, "dist", "server.mjs"))).toBe(true);

    const envBindings = etaExt.mcp?.divination?.env ?? {};
    expect(Object.keys(envBindings).length).toBe(9);
    expect("PLUGIN_ROOT" in envBindings).toBe(false);
    expect("PLUGIN_DATA" in envBindings).toBe(false);
    for (const mappedField of Object.values(envBindings)) {
      expect(expectedFields).toContain(mappedField as string);
    }
  });

  test("skills/liuyao-reading/SKILL.md satisfies skill spec and covers complete Najia framework & workflow", () => {
    const skillPath = join(ROOT, "skills", "liuyao-reading", "SKILL.md");
    expect(existsSync(skillPath)).toBe(true);

    const { meta, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    expect(meta.name).toBe("liuyao-reading");
    const desc = meta.description ?? "";
    expect(desc.length).toBeGreaterThan(20);
    expect(desc.length).toBeLessThanOrEqual(1024);

    // Required methodology & tool invocation coverage
    const requiredKeywords = [
      "liuyao_cast",
      "show_widget",
      "artifactHtmlPath",
      "publish_artifact",
      "report",
      "handoff",
      "用神",
      "世爻",
      "应爻",
      "动爻",
      "化回头生",
      "化回头克",
      "化进神",
      "化退神",
      "月建",
      "日辰",
      "月破",
      "暗动",
      "旬空",
      "假空",
      "真空",
      "伏神",
      "严禁",
    ];
    for (const kw of requiredKeywords) {
      expect(body).toContain(kw);
    }
  });

  test("skills/meihua-reading/SKILL.md satisfies skill spec and covers 皇极观物心易 body/use, ten responses, three essentials and honest scope limits", () => {
    const skillPath = join(ROOT, "skills", "meihua-reading", "SKILL.md");
    expect(existsSync(skillPath)).toBe(true);

    const { meta, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    expect(meta.name).toBe("meihua-reading");
    const desc = meta.description ?? "";
    expect(desc.length).toBeGreaterThan(20);
    expect(desc.length).toBeLessThanOrEqual(1024);

    const requiredKeywords = [
      "meihua_cast",
      "show_widget",
      "artifactHtmlPath",
      "publish_artifact",
      "report",
      "handoff",
      "皇极观物心易",
      "体用",
      "十应",
      "三要",
      "卦辞",
      "互卦",
      "变卦",
      "月令",
      "先天策数",
      "后天轨数",
      "未实现",
      "不预测寿元",
      "严禁",
    ];
    for (const kw of requiredKeywords) {
      expect(body).toContain(kw);
    }
  });

  test("skills/ziwei-reading/SKILL.md satisfies skill spec and covers patterns, natal/transit, SanFang-SiZheng, mutagens & routines", () => {
    const skillPath = join(ROOT, "skills", "ziwei-reading", "SKILL.md");
    expect(existsSync(skillPath)).toBe(true);

    const { meta, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    expect(meta.name).toBe("ziwei-reading");
    const desc = meta.description ?? "";
    expect(desc.length).toBeGreaterThan(20);
    expect(desc.length).toBeLessThanOrEqual(1024);

    const requiredKeywords = [
      "ziwei_chart",
      "show_widget",
      "artifactHtmlPath",
      "publish_artifact",
      "report",
      "handoff",
      "杀破狼",
      "机月同梁",
      "紫府同宫",
      "日月并明",
      "禄马交驰",
      "羊陀夹忌",
      "三方四正",
      "本命",
      "大限",
      "流日",
      "四化",
      "真太阳时",
      "模板 A",
      "模板 B",
    ];
    for (const kw of requiredKeywords) {
      expect(body).toContain(kw);
    }
  });

  test("agents/diviner.md defines '玄枢 · 命理与卜筮顾问' template with strict deterministic & ethical guardrails", () => {
    const agentPath = join(ROOT, "agents", "diviner.md");
    expect(existsSync(agentPath)).toBe(true);

    const raw = readFileSync(agentPath, "utf8");
    expect(Buffer.byteLength(raw, "utf8")).toBeLessThan(256 * 1024);

    const { meta, body } = parseFrontmatter(raw);
    expect(meta.name).toBe("玄枢 · 命理与卜筮顾问");
    expect((meta.description ?? "").length).toBeGreaterThan(10);
    expect(body.length).toBeGreaterThan(200);

    for (const kw of [
      "玄枢",
      "liuyao_cast",
      "ziwei_chart",
      "divination_profiles",
      "divination_history",
      "show_widget",
      "publish_artifact",
      "100% 确定性排盘",
      "反迷信恐吓",
      "行动建议",
    ]) {
      expect(body).toContain(kw);
    }
  });

  test("README.md documents cross-platform mounting, all 7 config fields, and both daily/monthly automation briefs", () => {
    const readmePath = join(ROOT, "README.md");
    expect(existsSync(readmePath)).toBe(true);

    const text = readFileSync(readmePath, "utf8");
    for (const item of [
      "New-Item -ItemType Junction",
      "ln -s",
      "~/.eta/plugins/divination",
      "default_birth_date",
      "default_birth_time",
      "default_gender",
      "default_longitude",
      "use_true_solar_time",
      "zi_hour_mode",
      "ziwei_algorithm",
      "liuyao_cast",
      "ziwei_chart",
      "divination_profiles",
      "divination_history",
      "模板 A：「每日晨间紫微流日 + 日家六爻早报」",
      "模板 B：「节气/月初流月运势详批」",
      "publish_artifact",
      "report",
      "handoff",
      "daliuren_cast",
      "daliuren_noble_rule",
      "daliuren_yuejiang_mode",
    ]) {
      expect(text).toContain(item);
    }
  });

  test("skills/daliuren-reading/SKILL.md and references/classics.md satisfy skill spec and cover RenGui 8-Gates, JiuZongMen & BiFaFu", () => {
    const skillPath = join(ROOT, "skills", "daliuren-reading", "SKILL.md");
    const refPath = join(ROOT, "skills", "daliuren-reading", "references", "classics.md");
    expect(existsSync(skillPath)).toBe(true);
    expect(existsSync(refPath)).toBe(true);

    const { meta, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    expect(meta.name).toBe("daliuren-reading");
    const desc = meta.description ?? "";
    expect(desc.length).toBeGreaterThan(20);
    expect(desc.length).toBeLessThanOrEqual(1024);

    for (const kw of [
      "daliuren_cast",
      "show_widget",
      "artifactHtmlPath",
      "publish_artifact",
      "先锋门",
      "值事门",
      "外事门",
      "内事门",
      "发端门",
      "移易门",
      "归计门",
      "变体门",
      "类神",
      "毕法赋",
      "大六壬指南",
      "壬归",
      "严禁",
    ]) {
      expect(body).toContain(kw);
    }

    const refText = readFileSync(refPath, "utf8");
    expect(refText).toContain("《壬归》");
    expect(refText).toContain("《毕法赋》");
    expect(refText).toContain("白话转译");
  });

  test("skills/bazi-reading/SKILL.md satisfies skill spec and documents deterministic BaZi workflow", () => {
    const skillPath = join(ROOT, "skills", "bazi-reading", "SKILL.md");
    const refPath = join(ROOT, "skills", "bazi-reading", "references", "classics.md");
    const libraryPath = join(ROOT, "skills", "bazi-reading", "references", "library.md");
    expect(existsSync(skillPath)).toBe(true);
    expect(existsSync(refPath)).toBe(true);
    expect(existsSync(libraryPath)).toBe(true);

    const { meta, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    expect(meta.name).toBe("bazi-reading");
    const desc = meta.description ?? "";
    expect(desc.length).toBeGreaterThan(20);
    expect(desc.length).toBeLessThanOrEqual(1024);

    for (const kw of [
      "bazi_chart",
      "真太阳时",
      "月令",
      "十神",
      "大运",
      "流年",
      "调候",
      "滴天髓",
      "子平真诠",
      "取用五法",
      "show_html",
      "publish_artifact",
      "DIVINATION_INCLUDE_WIDGET",
      "严禁",
    ]) {
      expect(body).toContain(kw);
    }

    const refText = readFileSync(refPath, "utf8");
    expect(refText).toContain("天道有寒暖，发育万物");
    expect(refText).toContain("取用五法");
  });
});
