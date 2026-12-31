import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readKnowledge, searchKnowledge } from "../src/knowledge";

const ROOT = resolve(import.meta.dir, "..");
const KB = join(ROOT, "knowledge");

describe("bundled three-library knowledge corpus", () => {
  test("all 314 catalog entries are extracted and present in the repo", () => {
    const catalogPath = join(KB, "catalog.json");
    expect(existsSync(catalogPath)).toBe(true);
    const catalog = JSON.parse(readFileSync(catalogPath, "utf8")) as {
      system: string;
      status: string;
      extracted_file: string;
      pages?: number;
    }[];
    expect(catalog.length).toBe(314);
    expect(catalog.filter((r) => r.status === "catalog-only").length).toBe(0);
    for (const row of catalog) {
      expect(row.extracted_file.length).toBeGreaterThan(0);
      expect(existsSync(join(KB, row.extracted_file))).toBe(true);
    }
  });

  test("《巾箱秘术》11 volumes are searchable and the 辰月/申月 诀言 read back", () => {
    const chen = searchKnowledge(
      { query: "金重亢龙财富足", system: "bazi", book: "jinxiang_wu", limit: 5 },
      ROOT,
    );
    expect(chen.count).toBeGreaterThan(0);
    const chenHit = chen.results.find((r) => r.page != null);
    expect(chenHit).toBeDefined();
    expect(chenHit!.file).toBe("extracted/bazi/jinxiang_wu.txt");
    const chenPage = readKnowledge(
      { file: "extracted/bazi/jinxiang_wu.txt", page: chenHit!.page!, maxChars: 8000 },
      ROOT,
    );
    expect(chenPage.text).toContain("金重亢龙财富足");
    expect(chenPage.text).toContain("仕途玄武青龙出");

    const shen = searchKnowledge(
      { query: "水猿遇戊福源真", system: "bazi", book: "jinxiang_wu", limit: 5 },
      ROOT,
    );
    expect(shen.count).toBeGreaterThan(0);
    expect(shen.results.some((r) => r.page != null)).toBe(true);
  });

  test("curated method notes and practical notes are readable and searchable", () => {
    const note = readKnowledge({ file: "curated/bazi/bazi_method_hierarchy.md" }, ROOT);
    expect(note.text).toContain("拦江网");
    expect(note.text).toContain("分歧账本");
    const practical = readKnowledge({ file: "curated/bazi/bazi_shizhan_yaodian.md" }, ROOT);
    expect(practical.text).toContain("字碰字");
    expect(practical.text).toContain("做功");
    const found = searchKnowledge({ query: "字碰字", system: "bazi", book: "bifa", limit: 20 }, ROOT);
    expect(found.count).toBeGreaterThan(0);
    expect(found.results.some((r) => r.file.startsWith("extracted/bazi/bifa/"))).toBe(true);
  });

  test("validated case library is readable and searchable", () => {
    const idx = readKnowledge({ file: "curated/bazi/cases/README.md" }, ROOT);
    expect(idx.text).toContain("实战案例库");
    const found = searchKnowledge({ query: "CASE-BAZI", system: "bazi", limit: 20 }, ROOT);
    expect(found.count).toBeGreaterThan(0);
    expect(found.results.some((r) => r.file.startsWith("curated/bazi/cases/"))).toBe(true);
    const one = readKnowledge({ file: "curated/bazi/cases/CASE-BAZI-1996-0501.md" }, ROOT);
    expect(one.text).toContain("乙未");
    expect(one.text).toContain("2027");
    const hepan = searchKnowledge({ query: "CASE-HEPAN", system: "bazi", limit: 10 }, ROOT);
    expect(hepan.count).toBeGreaterThan(0);
  });

  test("knowledge_search finds a BaZi passage and knowledge_read returns that page", () => {
    const found = searchKnowledge(
      { query: "能知衰旺之真机", system: "bazi", book: "ditiansui_chanwei", limit: 20 },
      ROOT,
    );
    expect(found.count).toBeGreaterThan(0);
    const pageHit = found.results.find((r) => r.page != null);
    expect(pageHit).toBeDefined();
    const page = readKnowledge({ file: pageHit!.file, page: pageHit!.page!, maxChars: 4000 }, ROOT);
    expect(page.page).toBe(pageHit!.page);
    expect(page.text).toContain("能知衰旺之真机");
  });

  test("LiuYao corpus: 六爻心源 is searchable and curated LiuYao notes are readable", () => {
    const catalog = JSON.parse(readFileSync(join(KB, "catalog.json"), "utf8")) as {
      system: string;
      title: string;
      extracted_file: string;
    }[];
    expect(catalog.filter((r) => r.system === "liuyao").length).toBe(48);
    expect(catalog.some((r) => r.title === "六爻心源（云飛）" && r.extracted_file === "extracted/liuyao/liuyao_001.txt")).toBe(true);

    const found = searchKnowledge({ query: "爻象定真", system: "liuyao", book: "liuyao_001", limit: 10 }, ROOT);
    expect(found.count).toBeGreaterThan(0);
    const hit = found.results.find((r) => r.page != null);
    expect(hit).toBeDefined();
    const page = readKnowledge({ file: hit!.file, page: hit!.page!, maxChars: 4000 }, ROOT);
    expect(page.system).toBe("liuyao");
    expect(page.text).toContain("爻象定真");

    const sanxiang = searchKnowledge({ query: "三象合一", system: "liuyao", book: "liuyao_001", limit: 10 }, ROOT);
    expect(sanxiang.count).toBeGreaterThan(0);
    const wang = searchKnowledge({ query: "理象", system: "liuyao", book: "liuyao_033", limit: 10 }, ROOT);
    expect(wang.count).toBeGreaterThan(0);
    expect(wang.results.some((r) => r.file === "extracted/liuyao/liuyao_033.txt")).toBe(true);

    const core = readKnowledge({ file: "curated/liuyao/liuyaoxinuan_core.md" }, ROOT);
    expect(core.system).toBe("liuyao");
    expect(core.text).toContain("三象合一");
    const hierarchy = readKnowledge({ file: "curated/liuyao/liuyao_method_hierarchy.md" }, ROOT);
    expect(hierarchy.text).toContain("心源主读");
    expect(hierarchy.text).toContain("先格局");
    const cross = readKnowledge({ file: "curated/liuyao/classics_crosscheck.md" }, ROOT);
    expect(cross.text).toContain("增删卜易");
  });

  test("MeiHua corpus: 皇极观物心易 is catalogued, searchable by page, and curated MeiHua notes are readable", () => {
    const catalog = JSON.parse(readFileSync(join(KB, "catalog.json"), "utf8")) as {
      system: string;
      title: string;
      extracted_file: string;
      pages?: number;
      status?: string;
    }[];
    expect(catalog.filter((r) => r.system === "meihua").length).toBe(1);
    const row = catalog.find((r) => r.extracted_file === "extracted/meihua/meihua_001.txt");
    expect(row).toBeDefined();
    expect(row!.title).toContain("皇极观物心易");
    expect(row!.pages).toBe(193);
    expect(row!.status).toBe("embedded-full");

    const found = searchKnowledge(
      { query: "卦为主，用卦为事", system: "meihua", book: "meihua_001", limit: 10 },
      ROOT,
    );
    expect(found.count).toBeGreaterThan(0);
    const hit = found.results.find((r) => r.page != null);
    expect(hit).toBeDefined();
    const page = readKnowledge({ file: hit!.file, page: hit!.page!, maxChars: 5000 }, ROOT);
    expect(page.system).toBe("meihua");
    expect(page.text).toContain("卦为主，用卦为事");
    expect(page.page).toBe(hit!.page);

    const hierarchy = readKnowledge({ file: "curated/meihua/meihua_method_hierarchy.md" }, ROOT);
    expect(hierarchy.system).toBe("meihua");
    expect(hierarchy.text).toContain("心易主读");
    expect(hierarchy.text).toContain("通行梅花");
    const core = readKnowledge({ file: "curated/meihua/huangji_guanwu_xinyi_core.md" }, ROOT);
    expect(core.text).toContain("与《梅花易数》思路迥异");
    expect(core.text).toContain("先天策数");
    const cases = searchKnowledge({ query: "CASE-MEIHUA", system: "meihua", limit: 20 }, ROOT);
    expect(cases.count).toBeGreaterThan(0);
    expect(cases.results.some((r) => r.file.startsWith("curated/meihua/cases/"))).toBe(true);
  });

  test("knowledge_read supports curated notes and rejects path traversal", () => {
    const note = readKnowledge({ file: "curated/daliuren/rngui_core.md" }, ROOT);
    expect(note.text.length).toBeGreaterThan(100);
    expect(note.system).toBe("daliuren");
    expect(() => readKnowledge({ file: "../package.json" }, ROOT)).toThrow();
    expect(() => readKnowledge({ file: "/etc/passwd" }, ROOT)).toThrow();
  });

  test("knowledge_search supports regex and title/book filters", () => {
    const found = searchKnowledge(
      { query: "三传递生|三传互克", system: "daliuren", book: "毕法", regex: true, limit: 5 },
      ROOT,
    );
    expect(found.count).toBeGreaterThan(0);
    expect(found.results.every((r) => r.system === "daliuren")).toBe(true);
  });

  test("all catalog extracted_file paths are strictly ASCII for Windows tar.exe unpack compatibility and legacy Chinese filenames remain readable", () => {
    const catalog = JSON.parse(readFileSync(join(KB, "catalog.json"), "utf8")) as { extracted_file: string }[];
    for (const row of catalog) {
      expect(/^[a-z0-9/_.-]+$/.test(row.extracted_file)).toBe(true);
    }
    // Legacy numbered Chinese filename fallback
    const legacyBazi = readKnowledge({ file: "extracted/bazi/bazi_001_周易与预测学_第9版1.txt", maxChars: 300 }, ROOT);
    expect(legacyBazi.file).toBe("extracted/bazi/bazi_001.txt");
    expect(legacyBazi.text.length).toBeGreaterThan(20);
    // Legacy ziyun_xingqing Chinese star filename fallback
    const legacyZiyun = readKnowledge({ file: "extracted/ziwei/ziyun_xingqing_紫微.txt", maxChars: 300 }, ROOT);
    expect(legacyZiyun.file).toBe("extracted/ziwei/ziyun_xingqing_ziwei.txt");
    expect(legacyZiyun.text).toContain("紫微");

    // Legacy combined filename passed as book filter in knowledge_search
    const legacyBookSearch = searchKnowledge(
      { query: "子平", system: "bazi", book: "bazi_009_渊海子平", limit: 3 },
      ROOT,
    );
    expect(legacyBookSearch.count).toBeGreaterThan(0);
    expect(legacyBookSearch.results[0]?.file).toBe("extracted/bazi/bazi_009.txt");
  });

  test("DIVINATION_KNOWLEDGE_DIR external un-renamed Chinese corpus remains readable via new ASCII paths", async () => {
    const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const tmpKb = mkdtempSync(join(tmpdir(), "dsh-legacy-kb-"));
    const prev = process.env.DIVINATION_KNOWLEDGE_DIR;
    try {
      mkdirSync(join(tmpKb, "extracted", "daliuren"), { recursive: true });
      mkdirSync(join(tmpKb, "extracted", "ziwei"), { recursive: true });
      writeFileSync(
        join(tmpKb, "extracted", "daliuren", "daliuren_004_大六壬指南.txt"),
        "# 《大六壬指南》\n=== PDF p.1 ===\n陈公献大六壬指南测试页",
        "utf8",
      );
      writeFileSync(
        join(tmpKb, "extracted", "ziwei", "ziyun_xingqing_紫微.txt"),
        "# 紫云星情之紫微\n紫微帝座测试",
        "utf8",
      );
      process.env.DIVINATION_KNOWLEDGE_DIR = tmpKb;

      const r1 = readKnowledge({ file: "extracted/daliuren/daliuren_004.txt", page: 1 }, ROOT);
      expect(r1.file).toBe("extracted/daliuren/daliuren_004_大六壬指南.txt");
      expect(r1.text).toContain("陈公献大六壬指南测试页");

      const r2 = readKnowledge({ file: "extracted/ziwei/ziyun_xingqing_ziwei.txt" }, ROOT);
      expect(r2.file).toBe("extracted/ziwei/ziyun_xingqing_紫微.txt");
      expect(r2.text).toContain("紫微帝座测试");
    } finally {
      if (prev === undefined) delete process.env.DIVINATION_KNOWLEDGE_DIR;
      else process.env.DIVINATION_KNOWLEDGE_DIR = prev;
      rmSync(tmpKb, { recursive: true, force: true });
    }
  });
});
