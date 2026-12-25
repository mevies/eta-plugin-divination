import type {
  DaliurenJiuZongMenResult,
  DaliurenLessonItem,
  DaliurenSheHaiMode,
  DaliurenTransmissionItem,
  EarthlyBranch,
  HeavenlyGeneralName,
  HeavenlyStem,
  JiuZongMenType,
} from "../../types";
import {
  BRANCH_ELEMENTS,
  BRANCH_YINYANG,
  branchIndex,
  clashBranch,
  computeSixRelative,
  computeYiMa,
  DAY_STEM_JI_GONG,
  EARTHLY_BRANCHES,
  earthBranchUnderHeaven,
  elementOvercomes,
  HEAVENLY_GENERAL_META,
  heavenBranchAtEarth,
  HOSTED_STEMS_BY_EARTH_BRANCH,
  MONTH_GENERAL_NAMES,
  nextTrineBranch,
  punishBranch,
  STEM_ELEMENTS,
  STEM_YINYANG,
  stemCombinePartner,
} from "./board";

export function getPalaceRank(branch: EarthlyBranch): {
  label: "孟" | "仲" | "季";
  score: 3 | 2 | 1;
} {
  if (branch === "寅" || branch === "申" || branch === "巳" || branch === "亥") {
    return { label: "孟", score: 3 };
  }
  if (branch === "子" || branch === "午" || branch === "卯" || branch === "酉") {
    return { label: "仲", score: 2 };
  }
  return { label: "季", score: 1 };
}

/** 归家计克法：天盘上神从所临地盘宫顺行归回本家（不含本家终点），逐宫累计地盘支与寄干相克次数 */
export function evaluateSheHaiGuiJia(
  lesson: DaliurenLessonItem,
  modeType: "zei" | "ke",
): { depth: number; trace: string } {
  const startIdx = branchIndex(lesson.earthPalace);
  const homeIdx = branchIndex(lesson.topBranch);
  const topElem = lesson.topElement;
  let depth = 0;
  const steps: string[] = [];
  let cur = startIdx;

  for (let step = 0; step < 12; step++) {
    if (cur === homeIdx && step > 0) break;
    const eb = EARTHLY_BRANCHES[cur]!;
    const hits: string[] = [];
    if (modeType === "zei") {
      if (elementOvercomes(BRANCH_ELEMENTS[eb], topElem)) {
        depth++;
        hits.push(eb);
      }
      for (const hs of HOSTED_STEMS_BY_EARTH_BRANCH[eb]) {
        if (elementOvercomes(STEM_ELEMENTS[hs], topElem)) {
          depth++;
          hits.push(hs);
        }
      }
    } else {
      if (elementOvercomes(topElem, BRANCH_ELEMENTS[eb])) {
        depth++;
        hits.push(eb);
      }
      for (const hs of HOSTED_STEMS_BY_EARTH_BRANCH[eb]) {
        if (elementOvercomes(topElem, STEM_ELEMENTS[hs])) {
          depth++;
          hits.push(hs);
        }
      }
    }
    if (hits.length > 0) {
      steps.push(eb + "(" + hits.join(",") + ")");
    }
    if (cur === homeIdx && step === 0) break;
    cur = (cur + 1) % 12;
    if (cur === homeIdx) break;
  }

  return {
    depth,
    trace: steps.length > 0 ? steps.join("→") : "归家零克",
  };
}

export function deriveJiuZongMen(params: {
  dayStem: HeavenlyStem;
  dayBranch: EarthlyBranch;
  xunKong: [EarthlyBranch, EarthlyBranch];
  yueJiang: EarthlyBranch;
  zhanShi: EarthlyBranch;
  fourLessons: [
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
  ];
  dunGanByBranch: Record<EarthlyBranch, HeavenlyStem | null>;
  generalByHeavenBranch: Record<EarthlyBranch, HeavenlyGeneralName>;
  sheHaiMode?: DaliurenSheHaiMode;
}): DaliurenJiuZongMenResult {
  const {
    dayStem,
    dayBranch,
    xunKong,
    yueJiang,
    zhanShi,
    fourLessons,
    dunGanByBranch,
    generalByHeavenBranch,
  } = params;
  const sheHaiMode: DaliurenSheHaiMode = params.sheHaiMode ?? "guijia";
  const isYangDay = STEM_YINYANG[dayStem] === "阳";
  const dayElem = STEM_ELEMENTS[dayStem];
  const [kongA, kongB] = xunKong;
  const H = (eb: EarthlyBranch) => heavenBranchAtEarth(eb, yueJiang, zhanShi);
  const E = (hb: EarthlyBranch) => earthBranchUnderHeaven(hb, yueJiang, zhanShi);

  const isFuYin = yueJiang === zhanShi;
  const isFanYin = clashBranch(yueJiang) === zhanShi;

  // 备课数（以天盘上神与地盘宫对去重；因天地盘一一映射，等价于 distinct earthPalace 数）
  const distinctLessonCount = new Set(fourLessons.map((l) => l.topBranch)).size;

  const [l1, l2, l3, l4] = fourLessons;
  const zeiLessons = fourLessons.filter((l) => l.relation === "下贼上");
  const keLessons = fourLessons.filter((l) => l.relation === "上克下");

  function buildTransmissions(
    branches: [EarthlyBranch, EarthlyBranch, EarthlyBranch],
  ): [DaliurenTransmissionItem, DaliurenTransmissionItem, DaliurenTransmissionItem] {
    const labels: readonly ["初传", "中传", "末传"] = ["初传", "中传", "末传"];
    const gates: readonly ["发端门", "移易门", "归计门"] = ["发端门", "移易门", "归计门"];
    const items = branches.map((b, idx) => {
      const elem = BRANCH_ELEMENTS[b];
      const gen = generalByHeavenBranch[b];
      const eb = E(b);
      const isKong = b === kongA || b === kongB;
      const isEarthKong = eb === kongA || eb === kongB;
      const kongState: DaliurenTransmissionItem["kongState"] = isKong
        ? "旬空"
        : isEarthKong
          ? "陷空"
          : "不空";
      return {
        step: (idx + 1) as 1 | 2 | 3,
        label: labels[idx]!,
        gateName: gates[idx]!,
        branch: b,
        element: elem,
        monthGeneralName: MONTH_GENERAL_NAMES[b],
        general: gen,
        generalShort: HEAVENLY_GENERAL_META[gen].short,
        dunStem: dunGanByBranch[b],
        isXunKong: isKong,
        kongState,
        earthBranch: eb,
        relativeToDay: computeSixRelative(dayElem, elem),
        shenSha: [],
      };
    });
    return [items[0]!, items[1]!, items[2]!];
  }

  // 1. 伏吟课（月将与占时同支，天地盘十二支各归本位）
  if (isFuYin) {
    if (zeiLessons.length > 0 || keLessons.length > 0) {
      const hit = zeiLessons[0] ?? keLessons[0]!;
      const isZei = zeiLessons.length > 0;
      const chu = hit.topBranch;
      let zhong = punishBranch(chu);
      let usedClashZhong = false;
      if (zhong === chu) {
        zhong = clashBranch(chu);
        usedClashZhong = true;
      }
      let mo = punishBranch(zhong);
      if (mo === zhong || mo === chu) {
        mo = clashBranch(zhong);
      }
      return {
        zongmen: "伏吟",
        subPattern: isZei ? "不虞" : "元首(伏吟)",
        distinctLessonCount,
        isFuYin: true,
        isFanYin: false,
        sheHaiMode,
        derivation:
          "天地伏吟而第" +
          hit.index +
          "课有" +
          (isZei ? "下贼上（不虞）" : "上克下") +
          "，取" +
          chu +
          "发初传，" +
          (usedClashZhong ? "初传自刑取冲" : "初传三刑取") +
          zhong +
          "为中传，再取" +
          mo +
          "为末传。",
        transmissions: buildTransmissions([chu, zhong, mo]),
      };
    }

    // 无克伏吟：刚日自任（取干上发初传），柔日自信（取支上发初传）
    const chu = isYangDay ? l1.topBranch : l3.topBranch;
    let zhong = punishBranch(chu);
    let isDuChuan = false;
    if (zhong === chu) {
      // 初传自刑：刚日改取支上为中传，柔日改取干上为中传（杜传格）
      zhong = isYangDay ? l3.topBranch : l1.topBranch;
      isDuChuan = true;
    }
    let mo = punishBranch(zhong);
    if (mo === zhong || mo === chu) {
      mo = clashBranch(zhong);
    }
    const baseSub = isYangDay ? "自任" : "自信";
    const subPattern = isDuChuan ? baseSub + "·杜传" : baseSub;
    return {
      zongmen: "伏吟",
      subPattern,
      distinctLessonCount,
      isFuYin: true,
      isFanYin: false,
      sheHaiMode,
      derivation:
        "六甲伏吟无贼克，" +
        (isYangDay ? "刚日自任取干上" : "柔日自信取支上") +
        chu +
        "为初传；" +
        (isDuChuan
          ? "初传自刑杜传，改取" + (isYangDay ? "支上" : "干上") + zhong + "为中传"
          : "初传刑取" + zhong + "为中传") +
        "，末传取" +
        mo +
        "。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  // 辅助函数：从一组下贼上或上克下（或遥克）候选中按 [唯一 -> 比用 -> 涉害] 决出初传
  function resolveCandidates(
    rawCandidates: DaliurenLessonItem[],
    modeType: "zei" | "ke",
    originKind: "direct" | "yaoke",
  ): {
    zongmen: JiuZongMenType;
    subPattern: string;
    chu: EarthlyBranch;
    derivation: string;
    sheHaiDetails?: DaliurenJiuZongMenResult["sheHaiDetails"];
  } {
    // 上神相同时合并去重（按刚日干课优先、柔日支课优先保留代表课）
    const byTop = new Map<EarthlyBranch, DaliurenLessonItem>();
    const orderPref = isYangDay ? [1, 2, 3, 4] : [3, 4, 1, 2];
    for (const item of rawCandidates) {
      const existing = byTop.get(item.topBranch);
      if (!existing) {
        byTop.set(item.topBranch, item);
      } else if (orderPref.indexOf(item.index) < orderPref.indexOf(existing.index)) {
        byTop.set(item.topBranch, item);
      }
    }
    const candidates = Array.from(byTop.values());

    if (candidates.length === 1) {
      const only = candidates[0]!;
      const sub = modeType === "zei" ? "重审" : "元首";
      return {
        zongmen: isFanYin ? "反吟" : "贼克",
        subPattern: isFanYin ? "反吟·" + sub : sub,
        chu: only.topBranch,
        derivation:
          (modeType === "zei"
            ? "四课唯第" + only.index + "课下贼上（重审）"
            : "四课无下贼上，唯第" + only.index + "课上克下（元首）") +
          "，取" +
          only.topBranch +
          "发初传，顺取天盘上神为中末传。",
      };
    }

    // 比用（知一）：取与日干阴阳相同者
    const dayYY = STEM_YINYANG[dayStem];
    const biMatches = candidates.filter((c) => BRANCH_YINYANG[c.topBranch] === dayYY);
    if (biMatches.length === 1) {
      const chosen = biMatches[0]!;
      return {
        zongmen: isFanYin ? "反吟" : originKind === "yaoke" ? "遥克" : "比用",
        subPattern: isFanYin ? "反吟·知一" : "知一",
        chu: chosen.topBranch,
        derivation:
          "四课有" +
          candidates.length +
          "处" +
          (modeType === "zei" ? "下贼上" : "上克下") +
          "（" +
          candidates.map((c) => c.topBranch).join("、") +
          "），唯" +
          chosen.topBranch +
          "与日干" +
          dayStem +
          "同属" +
          dayYY +
          "（比用知一），发为初传。",
      };
    }

    // 涉害：俱比或俱不比
    const pool = biMatches.length >= 2 ? biMatches : candidates;
    const evaluated = pool.map((c) => {
      const gj = evaluateSheHaiGuiJia(c, modeType);
      const rk = getPalaceRank(c.earthPalace);
      return {
        lesson: c,
        depth: gj.depth,
        trace: gj.trace,
        rankLabel: rk.label,
        rankScore: rk.score,
      };
    });

    const sheHaiDetails: NonNullable<DaliurenJiuZongMenResult["sheHaiDetails"]> = evaluated.map(
      (e) => ({
        lessonIndex: e.lesson.index,
        topBranch: e.lesson.topBranch,
        earthPalace: e.lesson.earthPalace,
        depth: e.depth,
        palaceRank: e.rankLabel,
        trace: e.trace,
      }),
    );

    if (sheHaiMode === "guijia") {
      evaluated.sort((a, b) => b.depth - a.depth);
      const maxDepth = evaluated[0]!.depth;
      const topDepth = evaluated.filter((e) => e.depth === maxDepth);
      if (topDepth.length === 1) {
        const chosen = topDepth[0]!;
        return {
          zongmen: isFanYin ? "反吟" : "涉害",
          subPattern: isFanYin ? "反吟·涉害" : "涉害",
          chu: chosen.lesson.topBranch,
          sheHaiDetails,
          derivation:
            "多克" +
            (biMatches.length >= 2 ? "俱比" : "俱不比") +
            "入涉害（归家计克）：" +
            evaluated.map((e) => e.lesson.topBranch + "临" + e.lesson.earthPalace + "涉" + e.depth + "克").join("，") +
            "，取涉害最深之" +
            chosen.lesson.topBranch +
            "发初传。",
        };
      }

      // 涉害深浅相同 -> 先孟(见机)次仲(察微)
      topDepth.sort((a, b) => b.rankScore - a.rankScore);
      const maxRank = topDepth[0]!.rankScore;
      const topRank = topDepth.filter((e) => e.rankScore === maxRank);
      if (topRank.length === 1) {
        const chosen = topRank[0]!;
        const sub = maxRank === 3 ? "见机" : maxRank === 2 ? "察微" : "涉害";
        return {
          zongmen: isFanYin ? "反吟" : "涉害",
          subPattern: isFanYin ? "反吟·" + sub : sub,
          chu: chosen.lesson.topBranch,
          sheHaiDetails,
          derivation:
            "涉害同深（皆" +
            maxDepth +
            "克），" +
            chosen.lesson.topBranch +
            "临地盘四" +
            chosen.rankLabel +
            chosen.lesson.earthPalace +
            "宫（" +
            sub +
            "），发为初传。",
        };
      }

      // 俱孟或俱仲 -> 刚日取干上、柔日取支上（缀瑕 / 复等）
      topRank.sort(
        (a, b) => orderPref.indexOf(a.lesson.index) - orderPref.indexOf(b.lesson.index),
      );
      const chosen = topRank[0]!;
      const sub = isYangDay ? "缀瑕" : "复等";
      return {
        zongmen: isFanYin ? "反吟" : "涉害",
        subPattern: isFanYin ? "反吟·" + sub : sub,
        chu: chosen.lesson.topBranch,
        sheHaiDetails,
        derivation:
          "涉害深浅与孟仲俱同，依" +
          (isYangDay ? "刚日取干上（缀瑕）" : "柔日取支上（复等）") +
          "定" +
          chosen.lesson.topBranch +
          "为初传。",
      };
    }

    // mengzhongji（孟仲季直取法）：不计归家克数，直接按所临地盘先孟次仲，同级刚干柔支
    evaluated.sort((a, b) => b.rankScore - a.rankScore);
    const maxRank = evaluated[0]!.rankScore;
    const topRank = evaluated.filter((e) => e.rankScore === maxRank);
    if (topRank.length === 1) {
      const chosen = topRank[0]!;
      const sub = maxRank === 3 ? "见机" : maxRank === 2 ? "察微" : "涉害";
      return {
        zongmen: isFanYin ? "反吟" : "涉害",
        subPattern: isFanYin ? "反吟·" + sub : sub,
        chu: chosen.lesson.topBranch,
        sheHaiDetails,
        derivation:
          "孟仲季直取涉害法：取临地盘四" +
          chosen.rankLabel +
          chosen.lesson.earthPalace +
          "宫之" +
          chosen.lesson.topBranch +
          "（" +
          sub +
          "）发初传。",
      };
    }
    topRank.sort(
      (a, b) => orderPref.indexOf(a.lesson.index) - orderPref.indexOf(b.lesson.index),
    );
    const chosen = topRank[0]!;
    const sub = isYangDay ? "缀瑕" : "复等";
    return {
      zongmen: isFanYin ? "反吟" : "涉害",
      subPattern: isFanYin ? "反吟·" + sub : sub,
      chu: chosen.lesson.topBranch,
      sheHaiDetails,
      derivation:
        "孟仲季直取法同临四" +
        chosen.rankLabel +
        "，依" +
        (isYangDay ? "刚日取干上（缀瑕）" : "柔日取支上（复等）") +
        "定" +
        chosen.lesson.topBranch +
        "为初传。",
    };
  }

  // 2. 先取下贼上（重审 -> 比用 -> 涉害）
  if (zeiLessons.length > 0) {
    const res = resolveCandidates(zeiLessons, "zei", "direct");
    const zhong = H(res.chu);
    const mo = H(zhong);
    return {
      zongmen: res.zongmen,
      subPattern: res.subPattern,
      distinctLessonCount,
      isFuYin: false,
      isFanYin,
      sheHaiMode,
      derivation: res.derivation,
      ...(res.sheHaiDetails ? { sheHaiDetails: res.sheHaiDetails } : {}),
      transmissions: buildTransmissions([res.chu, zhong, mo]),
    };
  }

  // 3. 次取上克下（元首 -> 比用 -> 涉害）
  if (keLessons.length > 0) {
    const res = resolveCandidates(keLessons, "ke", "direct");
    const zhong = H(res.chu);
    const mo = H(zhong);
    return {
      zongmen: res.zongmen,
      subPattern: res.subPattern,
      distinctLessonCount,
      isFuYin: false,
      isFanYin,
      sheHaiMode,
      derivation: res.derivation,
      ...(res.sheHaiDetails ? { sheHaiDetails: res.sheHaiDetails } : {}),
      transmissions: buildTransmissions([res.chu, zhong, mo]),
    };
  }

  // 4. 反吟无贼克（六丑/未日丁丑、己丑、辛丑、丁未、己未、辛未反吟无克 -> 井栏射/无依，取日支驿马发初传，支上中传，干上末传）
  if (isFanYin) {
    const chu = computeYiMa(dayBranch);
    const zhong = l3.topBranch;
    const mo = l1.topBranch;
    return {
      zongmen: "反吟",
      subPattern: "无依(井栏射)",
      distinctLessonCount,
      isFuYin: false,
      isFanYin: true,
      sheHaiMode,
      derivation:
        "天地反吟而四课无克（井栏射/无依），取日支" +
        dayBranch +
        "之驿马" +
        chu +
        "为初传，支上" +
        zhong +
        "为中传，干上" +
        mo +
        "为末传。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  // 5. 八专课（干支同位两课无克：甲寅、庚申、丁未、己未；癸丑日若有克或伏吟反吟已在上方处理，不误入无克八专）
  const isBaZhuanDay = DAY_STEM_JI_GONG[dayStem] === dayBranch;
  if (isBaZhuanDay && distinctLessonCount === 2) {
    const chu = isYangDay
      ? EARTHLY_BRANCHES[(branchIndex(l1.topBranch) + 2) % 12]!
      : EARTHLY_BRANCHES[(branchIndex(l4.topBranch) - 2 + 12) % 12]!;
    const zhong = l1.topBranch;
    const mo = l1.topBranch;
    const isDuZu = chu === zhong;
    return {
      zongmen: "八专",
      subPattern: isDuZu ? "独足" : "八专",
      distinctLessonCount,
      isFuYin: false,
      isFanYin: false,
      sheHaiMode,
      derivation:
        dayStem +
        dayBranch +
        "日干支同位两课无克入八专，" +
        (isYangDay
          ? "刚日从干阳" + l1.topBranch + "顺数三神取" + chu
          : "柔日从支阴" + l4.topBranch + "逆数三神取" + chu) +
        "为初传，中末俱归干上" +
        zhong +
        (isDuZu ? "（三传皆酉名独足）" : "") +
        "。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  // 6. 遥克课（四课无上下贼克，二三四课上神遥克日干为蒿矢，日干遥克二三四课上神为弹射）
  const upperLessons = [l2, l3, l4];
  const haoShi = upperLessons.filter((l) => elementOvercomes(l.topElement, dayElem));
  const danShe = upperLessons.filter((l) => elementOvercomes(dayElem, l.topElement));
  if (haoShi.length > 0 || danShe.length > 0) {
    const isHaoShi = haoShi.length > 0;
    const rawYao = isHaoShi ? haoShi : danShe;
    const yaoName = isHaoShi ? "蒿矢" : "弹射";
    const byTop = new Map<EarthlyBranch, DaliurenLessonItem>();
    for (const item of rawYao) {
      if (!byTop.has(item.topBranch)) byTop.set(item.topBranch, item);
    }
    const uniqueYao = Array.from(byTop.values());
    let chu: EarthlyBranch;
    let tieNote = "";
    if (uniqueYao.length === 1) {
      chu = uniqueYao[0]!.topBranch;
    } else {
      const dayYY = STEM_YINYANG[dayStem];
      const bi = uniqueYao.filter((c) => BRANCH_YINYANG[c.topBranch] === dayYY);
      if (bi.length === 1) {
        chu = bi[0]!.topBranch;
        tieNote = "，复以比用取与日干同" + dayYY + "之" + chu;
      } else {
        const res = resolveCandidates(uniqueYao, "ke", "yaoke");
        chu = res.chu;
        tieNote = "，复经涉害取" + chu;
      }
    }
    const zhong = H(chu);
    const mo = H(zhong);
    return {
      zongmen: "遥克",
      subPattern: yaoName,
      distinctLessonCount,
      isFuYin: false,
      isFanYin: false,
      sheHaiMode,
      derivation:
        "四课无上下贼克，" +
        (isHaoShi ? "上神遥克日干（蒿矢）" : "日干遥克上神（弹射）") +
        tieNote +
        "，取" +
        chu +
        "发初传，顺取中传" +
        zhong +
        "、末传" +
        mo +
        "。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  // 7. 别责课（四课不全，三课备而无贼克无遥克：刚日取干合上神，柔日取支前三合，中末俱归干上）
  if (distinctLessonCount === 3) {
    let chu: EarthlyBranch;
    let detailPart: string;
    if (isYangDay) {
      const partnerStem = stemCombinePartner(dayStem);
      const partnerPalace = DAY_STEM_JI_GONG[partnerStem];
      chu = H(partnerPalace);
      detailPart =
        "刚日取日干" + dayStem + "五合之" + partnerStem + "（寄" + partnerPalace + "宫）上神" + chu;
    } else {
      chu = nextTrineBranch(dayBranch);
      detailPart = "柔日取日支" + dayBranch + "前一位三合支" + chu;
    }
    const zhong = l1.topBranch;
    const mo = l1.topBranch;
    return {
      zongmen: "别责",
      subPattern: "别责",
      distinctLessonCount,
      isFuYin: false,
      isFanYin: false,
      sheHaiMode,
      derivation:
        "三课备而无贼克无遥克入别责（不备），" +
        detailPart +
        "为初传，中末传俱归干上" +
        zhong +
        "。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  // 8. 昴星课（四课全备，无贼克无遥克：刚日仰视取地盘酉宫上神，中支末干；柔日俯视取天盘酉下地盘神，中干末支）
  if (isYangDay) {
    const chu = H("酉");
    const zhong = l3.topBranch;
    const mo = l1.topBranch;
    return {
      zongmen: "昴星",
      subPattern: "虎视",
      distinctLessonCount,
      isFuYin: false,
      isFanYin: false,
      sheHaiMode,
      derivation:
        "四课全备无贼克无遥克入昴星（虎视转蓬），刚日仰取地盘酉宫上神" +
        chu +
        "为初传，支上" +
        zhong +
        "为中传，干上" +
        mo +
        "为末传。",
      transmissions: buildTransmissions([chu, zhong, mo]),
    };
  }

  const chu = E("酉");
  const zhong = l1.topBranch;
  const mo = l3.topBranch;
  return {
    zongmen: "昴星",
    subPattern: "冬蛇掩目",
    distinctLessonCount,
    isFuYin: false,
    isFanYin: false,
    sheHaiMode,
    derivation:
      "四课全备无贼克无遥克入昴星（冬蛇掩目），柔日俯取天盘从魁酉下地盘" +
      chu +
      "为初传，干上" +
      zhong +
      "为中传，支上" +
      mo +
      "为末传。",
    transmissions: buildTransmissions([chu, zhong, mo]),
  };
}
