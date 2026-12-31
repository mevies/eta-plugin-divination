import { describe, expect, test } from "bun:test";
import { castLiuyaoChart } from "../src/engines/liuyao";
import { castMeihuaChart } from "../src/engines/meihua";
import { renderMeihuaArtifactHtml, renderMeihuaWidgetHtml } from "../src/render/meihua-html";
import { renderMeihuaPlainText } from "../src/render/text-summary";

describe("MeiHua standard body/use engine (main reference: 皇极观物心易)", () => {
  test("reproduces 牡丹占: 天风姤之五爻 → 火风鼎, 互重乾, 体巽木／用乾金 → 用克体", () => {
    const chart = castMeihuaChart({
      question: "牡丹占",
      method: "numbers",
      // 25 → 乾上；29 → 巽下；29 % 6 = 5 → 五爻动。25+29=54 亦可作第三数。
      numbers: [25, 29, 29],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(chart.primaryHexagram.fullName).toBe("天风姤");
    expect(chart.mutualHexagram.fullName).toBe("乾为天");
    expect(chart.changedHexagram?.fullName).toBe("火风鼎");
    expect(chart.movingPositions).toEqual([5]);
    expect(chart.bodyUse.status).toBe("defined");
    expect(chart.bodyUse.statusLabel).toBe("体用已分");
    expect(chart.bodyUse.body?.position).toBe("lower");
    expect(chart.bodyUse.body?.trigram).toBe("巽");
    expect(chart.bodyUse.body?.element).toBe("木");
    expect(chart.bodyUse.use?.position).toBe("upper");
    expect(chart.bodyUse.use?.trigram).toBe("乾");
    expect(chart.bodyUse.use?.element).toBe("金");
    expect(chart.bodyUse.primaryRelation?.relationLabel).toBe("用克体");
    expect(chart.bodyUse.primaryRelation?.level).toBe("凶");
    expect(chart.bodyUse.mutualRelations.map((r) => r.relationLabel)).toEqual(["互克体", "互克体"]);
    expect(chart.bodyUse.changedRelations.map((r) => r.relationLabel)).toEqual(["体生变"]);
    expect(chart.bodyUse.changedRelations[0]?.counterpart).toBe("离火");
    // 2026-03-15 in 卯月: 春木旺.
    expect(chart.fourPillars.monthBranch).toBe("卯");
    expect(chart.bodyUse.bodyStrength?.strength).toBe("旺");
    expect(chart.bodyUse.bodyStrength?.isProsperous).toBe(true);
    // Lines: 九五 is moving and its yaoCi is the real 姤卦九五 text.
    const line5 = chart.lines.find((l) => l.position === 5);
    expect(line5?.yaoLabel).toBe("九五");
    expect(line5?.isMoving).toBe(true);
    expect(line5?.role).toBe("用");
    expect(line5?.yaoCi).toContain("以杞包瓜");
    expect(line5?.source).toContain("九五");
    // 《周易》 is kept as a separate reference layer; the book's own 先天/后天 distinction is not flattened.
    expect(chart.zhouyiNotes.some((n) => n.source.includes("姤卦·卦辞") && n.quote.includes("女壮"))).toBe(true);
    expect(chart.zhouyiNotes.some((n) => n.source.includes("九五") && n.quote.includes("以杞包瓜"))).toBe(true);
    expect(chart.zhouyiNotes.some((n) => n.source.includes("鼎卦·卦辞"))).toBe(true);
    const refs = chart.bookReferences;
    expect(refs.some((r) => r.page === 14 && r.quote.includes("与《梅花易数》思路迥异"))).toBe(true);
    expect(refs.some((r) => r.page === 88 && r.pageEnd === 89 && r.quote.includes("体卦为主，用卦为事"))).toBe(true);
    expect(refs.some((r) => r.page === 91 && r.quote.includes("不可拘执"))).toBe(true);
    expect(refs.some((r) => r.page === 94 && r.quote.includes("十应三要"))).toBe(true);
    expect(chart.scopeNotice).toContain("未实现");
    expect(chart.scopeNotice).toContain("先天策数");
    expect(chart.scopeNotice).toContain("后天轨数");
  });

  test("time casting matches the deterministic LiuYao time-cast hexagrams (same calendar/xiantian rules)", () => {
    const time = "2026-05-15 10:30:00";
    const mh = castMeihuaChart({
      question: "时间起卦一致性",
      method: "time",
      castTime: time,
      longitude: 120,
      useTrueSolarTime: false,
    });
    const ly = castLiuyaoChart({
      question: "时间起卦一致性",
      method: "datetime",
      castTime: time,
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(mh.primaryHexagram.fullName).toBe(ly.primaryHexagram.fullName);
    expect(mh.changedHexagram?.fullName).toBe(ly.changedHexagram?.fullName);
    expect(mh.movingPositions).toEqual(ly.movingPositions);
    expect(mh.movingPositions).toHaveLength(1);
    expect(mh.castDetail).toContain("时间起卦");
    expect(mh.fourPillars.year).toBe(ly.fourPillars.year);
    expect(mh.fourPillars.month).toBe(ly.fourPillars.month);
    expect(mh.fourPillars.day).toBe(ly.fourPillars.day);
    expect(mh.fourPillars.hour).toBe(ly.fourPillars.hour);
    // Deterministic repeated call.
    const again = castMeihuaChart({
      question: "时间起卦一致性",
      method: "time",
      castTime: time,
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(again.primaryHexagram.fullName).toBe(mh.primaryHexagram.fullName);
    expect(again.changedHexagram?.fullName).toBe(mh.changedHexagram?.fullName);
  });

  test("manual static chart: no moving line → no changed hexagram and no forced body/use", () => {
    const chart = castMeihuaChart({
      question: "静卦",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "坤",
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(chart.primaryHexagram.fullName).toBe("天地否");
    expect(chart.mutualHexagram.fullName).toBe("风山渐");
    expect(chart.changedHexagram).toBeUndefined();
    expect(chart.movingPositions).toEqual([]);
    expect(chart.bodyUse.status).toBe("no-moving");
    expect(chart.bodyUse.body).toBeUndefined();
    expect(chart.bodyUse.use).toBeUndefined();
    expect(chart.lines.every((l) => !l.isMoving && !l.role)).toBe(true);
    expect(chart.bodyUse.notes.join("")).toContain("不宜强分体用");
  });

  test("manual chart with moving lines in both trigrams: body/use intentionally undefined, not fabricated", () => {
    const chart = castMeihuaChart({
      question: "上下皆动",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "坤",
      movingPositions: [1, 4],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(chart.bodyUse.status).toBe("moving-in-both");
    expect(chart.bodyUse.body).toBeUndefined();
    expect(chart.bodyUse.use).toBeUndefined();
    expect(chart.bodyUse.primaryRelation).toBeUndefined();
    expect(chart.movingPositions).toEqual([1, 4]);
    expect(chart.changedHexagram).toBeDefined();
    expect(chart.bodyUse.notes.join("")).toContain("不强行指定体用");
  });

  test("body/use relation mapping covers 生体、体生、克体、体克、比和", () => {
    // 体=乾金 (upper), 用=离火 (lower), moving 1..3 → 用克体
    const ke = castMeihuaChart({
      question: "用克体",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "离",
      movingPositions: [1],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(ke.bodyUse.body?.trigram).toBe("乾");
    expect(ke.bodyUse.use?.trigram).toBe("离");
    expect(ke.bodyUse.primaryRelation?.relationLabel).toBe("用克体");

    // 体=乾金 (upper), 用=坤土 (lower), moving 1 → 用生体
    const sheng = castMeihuaChart({
      question: "用生体",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "坤",
      movingPositions: [1],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(sheng.bodyUse.primaryRelation?.relationLabel).toBe("用生体");
    expect(sheng.bodyUse.primaryRelation?.level).toBe("吉");

    // 体=巽木 (lower), 用=离火 (upper), moving 4 → 体生用
    const xie = castMeihuaChart({
      question: "体生用",
      method: "manual",
      upperTrigram: "离",
      lowerTrigram: "巽",
      movingPositions: [4],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(xie.bodyUse.body?.trigram).toBe("巽");
    expect(xie.bodyUse.use?.trigram).toBe("离");
    expect(xie.bodyUse.primaryRelation?.relationLabel).toBe("体生用");
    expect(xie.bodyUse.primaryRelation?.level).toBe("耗");

    // 体=乾金 upper, 用=巽木 lower, moving 1 → 体克用
    const kechu = castMeihuaChart({
      question: "体克用",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "巽",
      movingPositions: [1],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(kechu.bodyUse.primaryRelation?.relationLabel).toBe("体克用");
    expect(kechu.bodyUse.primaryRelation?.level).toBe("偏吉");

    // 体=乾金 upper, 用=兑金 lower, moving 1 → 比和
    const bihe = castMeihuaChart({
      question: "比和",
      method: "manual",
      upperTrigram: "乾",
      lowerTrigram: "兑",
      movingPositions: [1],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(bihe.bodyUse.primaryRelation?.relationLabel).toBe("比和");
    expect(bihe.bodyUse.primaryRelation?.level).toBe("吉");
  });

  test("number casting validation and deterministic 2-number moving sum", () => {
    // [9, 5] → 9%8=1 乾上, 5%8=5 巽下, (9+5)%6=2 → 二爻动.
    const chart = castMeihuaChart({
      question: "两数起卦",
      method: "numbers",
      numbers: [9, 5],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    expect(chart.primaryHexagram.fullName).toBe("天风姤");
    expect(chart.movingPositions).toEqual([2]);
    expect(() =>
      castMeihuaChart({ question: "bad", method: "numbers", numbers: [1], castTime: "2026-03-15 08:00:00" }),
    ).toThrow();
    expect(() =>
      castMeihuaChart({
        question: "bad",
        method: "manual",
        upperTrigram: "乾",
        lowerTrigram: "坤",
        movingPositions: [1, 1],
        castTime: "2026-03-15 08:00:00",
      }),
    ).toThrow();
  });

  test("widgetHtml stays <30KB, plainTextBoard carries evidence + scope, artifact is self-contained", () => {
    const chart = castMeihuaChart({
      question: "牡丹占",
      method: "numbers",
      numbers: [25, 29, 29],
      castTime: "2026-03-15 08:00:00",
      longitude: 120,
      useTrueSolarTime: false,
    });
    const widget = renderMeihuaWidgetHtml(chart);
    expect(Buffer.byteLength(widget, "utf8")).toBeLessThan(30 * 1024);
    expect(widget).toContain("天风姤");
    expect(widget).toContain("乾为天");
    expect(widget).toContain("火风鼎");
    expect(widget).toContain("用克体");
    expect(widget).toContain("皇极观物心易");
    expect(widget).toContain("范围声明");
    expect(widget).toContain("未实现");

    const plain = renderMeihuaPlainText(chart);
    expect(plain).toContain("【梅花体用排盘】");
    expect(plain).toContain("用克体");
    expect(plain).toContain("《周易·姤卦·九五》");
    expect(plain).toContain("《皇极观物心易》");
    expect(plain).toContain("先天策数");
    expect(plain).toContain("故不写入引擎");

    const artifact = renderMeihuaArtifactHtml(chart);
    expect(artifact).toContain("<!doctype html>");
    expect(artifact).toContain("天风姤");
    expect(artifact).not.toMatch(/localStorage|indexedDB|https?:\/\//i);
  });
});
