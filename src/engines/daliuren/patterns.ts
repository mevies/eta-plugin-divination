import type {
  DaliurenJiuZongMenResult,
  DaliurenLessonItem,
  DaliurenPalaceCell,
  DaliurenPatternHit,
  DaliurenShenShaItem,
  EarthlyBranch,
  FiveElement,
  FourPillarsInfo,
} from "../../types";
import {
  branchIndex,
  elementOvercomes,
  elementProduces,
  sixHarmonyBranch,
  STEM_ELEMENTS,
} from "./board";
import { PATTERN_CLASSICS } from "./classics";
import { computeDayDe, DAY_LU_MAP } from "./shensha";

/** 旬奇（三奇）：甲戌甲子旬在丑，甲申甲午旬在子，甲辰甲寅旬在亥（《大六壬指南》六甲旬奇：戌子丑、申午子、辰寅亥） */
const XUN_QI_BRANCH: Record<EarthlyBranch, EarthlyBranch> = {
  戌: "丑", 子: "丑",
  申: "子", 午: "子",
  辰: "亥", 寅: "亥",
  // fallback for completeness
  丑: "丑", 卯: "亥", 巳: "子", 未: "子", 酉: "子", 亥: "丑",
};

const DAY_TOMB_BRANCH: Record<FiveElement, EarthlyBranch> = {
  木: "未", 火: "戌", 金: "丑", 水: "辰", 土: "辰",
};

function isTrineSet(branches: readonly [EarthlyBranch, EarthlyBranch, EarthlyBranch]): string | null {
  const s = new Set(branches);
  if (s.size !== 3) return null;
  if (s.has("申") && s.has("子") && s.has("辰")) return "申子辰水局";
  if (s.has("亥") && s.has("卯") && s.has("未")) return "亥卯未木局";
  if (s.has("寅") && s.has("午") && s.has("戌")) return "寅午戌火局";
  if (s.has("巳") && s.has("酉") && s.has("丑")) return "巳酉丑金局";
  return null;
}

export function detectDaliurenPatterns(params: {
  fourPillars: FourPillarsInfo;
  xunShouBranch: EarthlyBranch;
  nobleEarthBranch: EarthlyBranch;
  palaces: readonly DaliurenPalaceCell[];
  fourLessons: readonly [
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
  ];
  jiuZongMen: DaliurenJiuZongMenResult;
  shenSha: readonly DaliurenShenShaItem[];
}): DaliurenPatternHit[] {
  const {
    fourPillars,
    xunShouBranch,
    nobleEarthBranch,
    fourLessons,
    jiuZongMen,
    shenSha,
  } = params;
  const hits: DaliurenPatternHit[] = [];
  const [t1, t2, t3] = jiuZongMen.transmissions;
  const chuanBranches: [EarthlyBranch, EarthlyBranch, EarthlyBranch] = [
    t1.branch,
    t2.branch,
    t3.branch,
  ];
  const [l1, , l3] = fourLessons;

  function addHit(
    code: string,
    name: string,
    category: DaliurenPatternHit["category"],
    evidence: string,
  ) {
    const cls = PATTERN_CLASSICS[code];
    if (!cls) return;
    hits.push({
      code,
      name,
      category,
      evidence,
      classicalSource: cls.source,
      classicalQuote: cls.quote,
    });
  }

  // 1. 三奇格（旬奇入传或天干乙丙丁三奇齐见于三传遁干）
  const xunQi = XUN_QI_BRANCH[xunShouBranch];
  const dunStems = jiuZongMen.transmissions.map((t) => t.dunStem).filter(Boolean);
  const hasYiBingDing =
    dunStems.includes("乙") && dunStems.includes("丙") && dunStems.includes("丁");
  if (hasYiBingDing || chuanBranches.includes(xunQi)) {
    addHit(
      "san_qi",
      "三奇课",
      "指南课体",
      hasYiBingDing
        ? "三传遁干齐备乙、丙、丁三奇"
        : "本旬旬奇" + xunQi + "入三传（" + chuanBranches.join("-") + "）",
    );
  }

  // 2. 六仪格（旬首支入三传）
  if (chuanBranches.includes(xunShouBranch)) {
    addHit(
      "liu_yi",
      "六仪课",
      "指南课体",
      "本旬旬首六仪甲" + xunShouBranch + "入三传",
    );
  }

  // 3. 铸印课（戌加巳发用，或三传齐见戌、巳、卯/午铸印乘轩）
  if (
    (t1.branch === "戌" && t1.earthBranch === "巳") ||
    (chuanBranches.includes("戌") && chuanBranches.includes("巳"))
  ) {
    addHit(
      "zhu_yin",
      "铸印课",
      "毕法赋",
      "火神太乙巳与河魁戌同入传（天炉铸印）",
    );
  }

  // 4. 斫轮课（卯加申发用，或初传卯临申金）
  if (t1.branch === "卯" && (t1.earthBranch === "申" || t1.earthBranch === "酉")) {
    addHit(
      "zhuo_lun",
      "斫轮课",
      "毕法赋",
      "太冲卯木临地盘" + t1.earthBranch + "金发用（以金斫木成轮）",
    );
  }

  // 5. 轩辕课（驿马、天马、丁马三马聚于三传或两马入传并发用）
  const maSet = new Set(
    shenSha
      .filter((s) => s.name === "日马" || s.name === "天马" || s.name === "丁马")
      .map((s) => s.branch),
  );
  const chuanMaHits = chuanBranches.filter((b) => maSet.has(b));
  if (chuanMaHits.length >= 2 && maSet.size >= 2) {
    const distinctHitMa = new Set(chuanMaHits);
    if (distinctHitMa.size >= 2) {
      addHit(
        "xuan_yuan",
        "轩辕课",
        "指南课体",
        "驿马/天马/丁马多马聚于三传（" + Array.from(distinctHitMa).join("、") + "）",
      );
    }
  }

  // 6. 连珠课（进茹顺连珠 +1,+1；退茹逆连珠 -1,-1；或孟仲季顺连）
  const i1 = branchIndex(t1.branch);
  const i2 = branchIndex(t2.branch);
  const i3 = branchIndex(t3.branch);
  if ((i1 + 1) % 12 === i2 && (i2 + 1) % 12 === i3) {
    addHit(
      "lian_zhu_forward",
      "进茹连珠",
      "毕法赋",
      "三传" + chuanBranches.join("→") + "顺次进茹相连",
    );
  } else if ((i1 + 11) % 12 === i2 && (i2 + 11) % 12 === i3) {
    addHit(
      "lian_zhu_backward",
      "退茹连珠",
      "毕法赋",
      "三传" + chuanBranches.join("→") + "逆次退茹相连",
    );
  }

  // 7. 间传课（顺间传 +2,+2；逆间传 -2,-2）
  if ((i1 + 2) % 12 === i2 && (i2 + 2) % 12 === i3) {
    addHit(
      "jian_chuan_forward",
      "顺间传",
      "毕法赋",
      "三传" + chuanBranches.join("→") + "隔位顺间而进",
    );
  } else if ((i1 + 10) % 12 === i2 && (i2 + 10) % 12 === i3) {
    addHit(
      "jian_chuan_backward",
      "逆间传",
      "毕法赋",
      "三传" + chuanBranches.join("→") + "隔位逆间而退",
    );
  }

  // 8. 三传合局（申子辰/亥卯未/寅午戌/巳酉丑）
  const trineName = isTrineSet(chuanBranches);
  if (trineName) {
    addHit("san_he_ju", "三传合局", "毕法赋", "三传合成" + trineName);
  }

  // 9. 三传递生 / 三传递克
  if (
    (elementProduces(t1.element, t2.element) && elementProduces(t2.element, t3.element)) ||
    (elementProduces(t3.element, t2.element) && elementProduces(t2.element, t1.element))
  ) {
    addHit(
      "di_sheng",
      "三传递生",
      "毕法赋",
      "三传五行（" + t1.element + "→" + t2.element + "→" + t3.element + "）展转递相生扶",
    );
  }
  if (
    (elementOvercomes(t1.element, t2.element) && elementOvercomes(t2.element, t3.element)) ||
    (elementOvercomes(t3.element, t2.element) && elementOvercomes(t2.element, t1.element))
  ) {
    addHit(
      "di_ke",
      "三传递克",
      "毕法赋",
      "三传五行（" + t1.element + "→" + t2.element + "→" + t3.element + "）层层递克",
    );
  }

  // 10. 斩关课（辰天罡或戌河魁加临日干或日支并发初传）
  if (
    (t1.branch === "辰" || t1.branch === "戌") &&
    (l1.topBranch === t1.branch || l3.topBranch === t1.branch)
  ) {
    addHit(
      "zhan_guan",
      "斩关课",
      "毕法赋",
      (t1.branch === "辰" ? "天罡辰" : "河魁戌") + "加临干支发用",
    );
  }

  // 11. 游子课（三传皆土，且见丁马或天马入传）
  const dingMa = shenSha.find((s) => s.name === "丁马")?.branch;
  const tianMa = shenSha.find((s) => s.name === "天马")?.branch;
  if (
    t1.element === "土" &&
    t2.element === "土" &&
    t3.element === "土" &&
    ((dingMa && chuanBranches.includes(dingMa)) || (tianMa && chuanBranches.includes(tianMa)))
  ) {
    addHit(
      "you_zi",
      "游子课",
      "指南课体",
      "三传皆土（" + chuanBranches.join("-") + "）且会丁马/天马",
    );
  }

  // 12. 度厄课 & 无禄绝嗣课（四课上下全克或三克）
  const keCount = fourLessons.filter((l) => l.relation === "上克下").length;
  const zeiCount = fourLessons.filter((l) => l.relation === "下贼上").length;
  if (keCount === 4) {
    addHit("wu_lu_jue_si", "无禄课", "指南课体", "四课四上俱克下（无禄孤立）");
  } else if (zeiCount === 4) {
    addHit("wu_lu_jue_si", "绝嗣课", "指南课体", "四课四下俱贼上（绝嗣受侵）");
  } else if (keCount === 3 || zeiCount === 3) {
    addHit(
      "du_e",
      "度厄课",
      "指南课体",
      keCount === 3 ? "四课三上克下（度厄）" : "四课三下贼上（度厄）",
    );
  }

  // 13. 富贵课 & 荣华课 & 德庆课
  const dayLu = DAY_LU_MAP[fourPillars.dayStem];
  const dayDe = computeDayDe(fourPillars.dayStem);
  const dayYiMa = shenSha.find((s) => s.name === "日马")?.branch;
  const nobleInGanZhi = l1.general === "贵人" || l3.general === "贵人";
  const nobleInChuan = jiuZongMen.transmissions.some((t) => t.general === "贵人");
  const allLessonAndChuanBranches = new Set<EarthlyBranch>([
    l1.topBranch,
    l3.topBranch,
    ...chuanBranches,
  ]);

  if (nobleInGanZhi && nobleInChuan && !t1.isXunKong) {
    addHit(
      "fu_gui",
      "富贵课",
      "毕法赋",
      "天乙贵人临干支且入三传主事",
    );
  }
  if (
    allLessonAndChuanBranches.has(dayLu) &&
    dayYiMa !== undefined &&
    allLessonAndChuanBranches.has(dayYiMa) &&
    (nobleInGanZhi || nobleInChuan)
  ) {
    addHit(
      "rong_hua",
      "荣华课",
      "指南课体",
      "日禄（" + dayLu + "）、驿马（" + dayYiMa + "）与贵人同聚课传",
    );
  }
  const auspiciousGens = new Set(["贵人", "青龙", "六合", "太常", "太阴", "天后"]);
  if (
    (chuanBranches.includes(dayDe) || chuanBranches.includes(dayLu)) &&
    auspiciousGens.has(t1.general) &&
    !t1.isXunKong
  ) {
    addHit(
      "de_qing",
      "德庆课",
      "毕法赋",
      "日德/日禄（" + (chuanBranches.includes(dayDe) ? dayDe : dayLu) + "）入传且初传乘吉将" + t1.general,
    );
  }

  // 14. 合欢课 & 和美课
  if (
    trineName &&
    jiuZongMen.transmissions.some((t) => t.general === "六合" || t.general === "青龙")
  ) {
    addHit(
      "he_huan",
      "合欢课",
      "指南课体",
      "三传合" + trineName + "且乘六合/青龙吉将",
    );
  }
  const ganZhiTopHarmony = sixHarmonyBranch(l1.topBranch) === l3.topBranch;
  const ganZhiTopProduce =
    elementProduces(l1.topElement, l3.topElement) ||
    elementProduces(l3.topElement, l1.topElement);
  if (ganZhiTopHarmony || (ganZhiTopProduce && auspiciousGens.has(l1.general) && auspiciousGens.has(l3.general))) {
    addHit(
      "he_mei",
      "和美课",
      "毕法赋",
      ganZhiTopHarmony
        ? "干上" + l1.topBranch + "与支上" + l3.topBranch + "作六合和美"
        : "干上" + l1.topBranch + "(" + l1.general + ")与支上" + l3.topBranch + "(" + l3.general + ")相生乘吉",
    );
  }

  // 15. 贵人履狱（天乙贵人落入地盘辰罗戌网宫）
  if (nobleEarthBranch === "辰" || nobleEarthBranch === "戌") {
    addHit(
      "gui_lin_chen_xu",
      "贵人履狱",
      "毕法赋",
      "天乙贵人临地盘" + nobleEarthBranch + "（天罗地网之狱）",
    );
  }

  // 16. 发用空亡 / 墓神覆日
  if (t1.isXunKong) {
    addHit(
      "chu_zao_jia_kong",
      "发用旬空",
      "毕法赋",
      "初传" + t1.branch + "落本旬空亡",
    );
  }
  const dayTomb = DAY_TOMB_BRANCH[STEM_ELEMENTS[fourPillars.dayStem]];
  if (l1.topBranch === dayTomb) {
    addHit(
      "gui_mu_gan_zhi",
      "墓神覆日",
      "毕法赋",
      "日干" + fourPillars.dayStem + "（" + STEM_ELEMENTS[fourPillars.dayStem] + "）上见墓神" + dayTomb + "覆临",
    );
  }

  return hits;
}
