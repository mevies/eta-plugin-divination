import type {
  DaliurenClassicalNote,
  DaliurenJiuZongMenResult,
  DaliurenLessonItem,
  DaliurenNianMingInfo,
  DaliurenPatternHit,
  HeavenlyGeneralName,
  JiuZongMenType,
} from "../../types";

export interface ClassicalQuoteEntry {
  source: string;
  quote: string;
}

/**
 * 《壬归》校译释论（郭子晟本，于公校译）已核对原句。
 * 注意：旧版曾把「占断八门」误归《壬归》，2026-12-27 已按原书校正；
 * 其余未核对条目在输出时统一标注「通行整理，非原文逐字」。
 */
export const RENGUI_DOCTRINE_CLASSICS: Record<string, ClassicalQuoteEntry> = {
  tiGang: {
    source: "《壬归》校译释论 PDF p.19（观四课之加临第一）",
    quote: "凡日课为主，为尊，为人，为动，为远，为高；辰课为彼，为卑，为地，为静，为近，为小。",
  },
  keChuan: {
    source: "《壬归》校译释论 PDF p.41（明三传始终第三）",
    quote: "凡初传吉，末传凶，事主先易后难。初传凶，末传吉，事主先难后易。",
  },
  nianMing: {
    source: "《壬归》校译释论 PDF p.30（察用神之生克第二）",
    quote: "凡用神克行年，谋事不成；克本命，命运颠倒。",
  },
  kongWang: {
    source: "《壬归》校译释论 PDF p.30（察用神之生克第二）",
    quote: "若空亡发用，为本身空，忧喜俱不成，托人多诈，闻事不实，求脱忧，未能脱，小事出旬可望，大事终久难成。",
  },
};

/** 九宗门子格局与《大六壬指南·指掌赋》/《六壬大全·九宗门歌》原典映射 */
export const JIUZONGMEN_CLASSICS: Record<string, ClassicalQuoteEntry> = {
  元首: {
    source: "《大六壬指南·九宗门》",
    quote: "元首课，一上克下，尊统乎卑，事自外来，顺天应人，公明正大。",
  },
  重审: {
    source: "《大六壬指南·九宗门》",
    quote: "重审课，一下贼上，事起于内，先难后易，凡事须再三详审而后可动。",
  },
  知一: {
    source: "《大六壬指南·九宗门》",
    quote: "知一课，二克取比，两事并起而择一从己，恩威皆出于同类。",
  },
  涉害: {
    source: "《大六壬指南·九宗门》",
    quote: "涉害课，历归本家计克深浅，主经历风波险阻而后得成，深谋持重则吉。",
  },
  见机: {
    source: "《大六壬指南·九宗门》",
    quote: "涉害同深取四孟为见机，贵在察微知著，乘机速断则无滞。",
  },
  察微: {
    source: "《大六壬指南·九宗门》",
    quote: "涉害同深无孟取四仲为察微，宜审察秋毫，防微杜渐。",
  },
  缀瑕: {
    source: "《六壬大全·涉害篇》",
    quote: "涉害深浅孟仲俱同，刚日取干上为缀瑕，主美中微疵，须自修省。",
  },
  复等: {
    source: "《六壬大全·涉害篇》",
    quote: "涉害同深孟仲相等，柔日取支上为复等，主彼此钧敌，宜守内待时。",
  },
  蒿矢: {
    source: "《大六壬指南·九宗门》",
    quote: "遥克神克日为蒿矢，如蒿作矢，远来相射而力弱，外有虚警而实害轻。",
  },
  弹射: {
    source: "《大六壬指南·九宗门》",
    quote: "遥克日克神为弹射，如持弹射物，用力于远，中否须审旺衰与空实。",
  },
  虎视: {
    source: "《大六壬指南·九宗门》",
    quote: "刚日昴星名虎视转蓬，外刚内惧，俯仰受制，进退宜守正待机。",
  },
  冬蛇掩目: {
    source: "《大六壬指南·九宗门》",
    quote: "柔日昴星名冬蛇掩目，晦迹韬光，潜藏隐伏，妄动招尤，静守免咎。",
  },
  别责: {
    source: "《大六壬指南·九宗门》",
    quote: "三课不备入别责，主求全责备、借力旁求，中末归干终须自任其责。",
  },
  八专: {
    source: "《大六壬指南·九宗门》",
    quote: "两课无克号八专，干支同位，主客不分，专权独断则易生偏颇。",
  },
  独足: {
    source: "《大六壬指南·八专章》",
    quote: "己未日酉加未三传皆酉名独足，孤立难行，只宜静守本分，不宜远举。",
  },
  自任: {
    source: "《大六壬指南·伏吟章》",
    quote: "六甲伏吟名自任，天地不动，呻吟淹滞，以静制动则安，躁进则困。",
  },
  自信: {
    source: "《大六壬指南·伏吟章》",
    quote: "柔日伏吟无克名自信，事多稽留牵绊，宜退守内审，待冲开之期。",
  },
  不虞: {
    source: "《大六壬指南·伏吟章》",
    quote: "伏吟下贼名不虞，静中忽起风波，防意外掣肘与内部生变。",
  },
  "无依(井栏射)": {
    source: "《大六壬指南·反吟章》",
    quote: "反吟无克名无依井栏射，驿马发用，主反复动摇、去来不定，事难一蹴而就。",
  },
  反吟: {
    source: "《大六壬指南·反吟章》",
    quote: "反吟主反复无常、去而复返；新谋合作逢之易散，久病久讼逢冲反解。",
  },
};

/** 十二天将《大六壬指南》/《六壬直指》精炼原典象义 */
export const GENERAL_CLASSICS: Record<HeavenlyGeneralName, ClassicalQuoteEntry> = {
  贵人: {
    source: "《大六壬指南·天将论》",
    quote: "贵人为百神之主，顺治则名正言顺、上人提携，逆治则令多阻隔、先逆后顺。",
  },
  螣蛇: {
    source: "《大六壬指南·天将论》",
    quote: "螣蛇火神，主虚惊怪异、忧疑缠绵；生干乘旺则奇巧应变，克干休囚则惊恐纠葛。",
  },
  朱雀: {
    source: "《大六壬指南·天将论》",
    quote: "朱雀主文书词讼、信息口舌；旺相生干则捷报成文，克干作鬼则是非口角。",
  },
  六合: {
    source: "《大六壬指南·天将论》",
    quote: "六合木神，主和合交易、婚姻媒妁、成就签约；忌落空亡反成虚约。",
  },
  勾陈: {
    source: "《大六壬指南·天将论》",
    quote: "勾陈土将，主田土印信、勾连迟滞、争讼牵绊；旺相为掌印专责，休囚为株连拖延。",
  },
  青龙: {
    source: "《大六壬指南·天将论》",
    quote: "青龙万福之神，主财帛喜庆、婚姻迁官；最喜乘旺生干，忌落空陷与受克。",
  },
  天空: {
    source: "《大六壬指南·天将论》",
    quote: "天空主奏书契约、奴婢虚诈；占文策学术则高明出众，占财物信约则防空言失信。",
  },
  白虎: {
    source: "《大六壬指南·天将论》",
    quote: "白虎金神，主威权果决、道路奔波、疾损惊危；制鬼生干反主威权速发，克干则防急迫折损。",
  },
  太常: {
    source: "《大六壬指南·天将论》",
    quote: "太常主衣冠俸禄、酒食宴会、印绶礼仪；乘旺生合主职禄安稳、财食丰足。",
  },
  玄武: {
    source: "《大六壬指南·天将论》",
    quote: "玄武水神，主暗昧遗失、盗耗奸私；旺相制鬼为巧计奇谋，克干临财则防暗耗欺瞒。",
  },
  太阴: {
    source: "《大六壬指南·天将论》",
    quote: "太阴主阴私隐秘、女贵暗扶、幕后筹策；生合日干主暗中得助，刑冲则防阴私牵累。",
  },
  天后: {
    source: "《大六壬指南·天将论》",
    quote: "天后水神，主恩泽怀柔、内助庇荫；乘吉生干主恩宠休祥，休囚空陷则溺爱迁延。",
  },
};

/** 凌福之《毕法赋》与陈公献《大六壬指南》经典课体原句表 */
export const PATTERN_CLASSICS: Record<string, ClassicalQuoteEntry> = {
  san_qi: {
    source: "《大六壬指南·课经》",
    quote: "旬奇发用或入三传，百祸潜消，凡谋皆遂，转凶为吉。",
  },
  liu_yi: {
    source: "《大六壬指南·课经》",
    quote: "旬首六仪入传，如得尊长纲维，众事有统，顺理成章。",
  },
  zhu_yin: {
    source: "《凌福之·毕法赋》",
    quote: "戌巳丙丁俱入传，铸印乘轩官爵迁；若逢午冲名破印，好事临门防折损。",
  },
  zhuo_lun: {
    source: "《凌福之·毕法赋》",
    quote: "卯临申位发初传，斫轮格成名利全；良工雕琢方成器，先历辛勤后执权。",
  },
  xuan_yuan: {
    source: "《大六壬指南·课经》",
    quote: "三马聚传号轩辕，出行迁改速如弦；求官赴任皆神速，久病占之防变迁。",
  },
  lian_zhu_forward: {
    source: "《凌福之·毕法赋》",
    quote: "三传进茹顺连珠，步步登高势有余；占求升进皆顺遂，唯忌空亡半途虚。",
  },
  lian_zhu_backward: {
    source: "《凌福之·毕法赋》",
    quote: "三传退茹逆连珠，宜退宜藏莫强图；急流勇退方无咎，妄进贪求反受辜。",
  },
  jian_chuan_forward: {
    source: "《凌福之·毕法赋》",
    quote: "三传顺间进间传，跨越腾骧势向前；中间隔位防超躐，循序周详事可圆。",
  },
  jian_chuan_backward: {
    source: "《凌福之·毕法赋》",
    quote: "三传逆间退间传，抽身退步保周全；事宜收敛休轻进，守旧安常免悔愆。",
  },
  di_sheng: {
    source: "《凌福之·毕法赋》",
    quote: "三传递生人举荐，展转相生福泽绵；众力扶持事易就，求官求财皆吉占。",
  },
  di_ke: {
    source: "《凌福之·毕法赋》",
    quote: "三传递克众人欺，层层受制事多违；只宜谨慎防连累，莫信虚言妄作为。",
  },
  zhan_guan: {
    source: "《凌福之·毕法赋》",
    quote: "天罡河魁加干支，发用名为斩关时；利逃利出超羁绊，破旧开新莫迟疑。",
  },
  you_zi: {
    source: "《大六壬指南·课经》",
    quote: "三传皆土又逢丁马天马，名游子课，主行人远出、动摇迁徙、居处不宁。",
  },
  du_e: {
    source: "《大六壬指南·课经》",
    quote: "四课三上克下或三下贼上，名度厄课，主上下交困、处境维艰，宜忍耐修省以度厄关。",
  },
  wu_lu_jue_si: {
    source: "《大六壬指南·课经》",
    quote: "四课四上俱克下名无禄，四下俱贼上名绝嗣；孤立无援、内外逼迫，切忌轻举妄动。",
  },
  fu_gui: {
    source: "《凌福之·毕法赋》",
    quote: "贵人乘旺临干支，更入三传富贵奇；财官禄马相扶助，名利双收百事宜。",
  },
  rong_hua: {
    source: "《大六壬指南·课经》",
    quote: "禄马贵人入课传，名荣华课，君子迁官进职，常人获利亨通。",
  },
  de_qing: {
    source: "《凌福之·毕法赋》",
    quote: "德禄入传更乘吉将，名德庆课，主以德获福、上人嘉许、庆贺临门。",
  },
  he_huan: {
    source: "《大六壬指南·课经》",
    quote: "干支相合或三传三合成局乘六合青龙，名合欢课，主合作投契、婚姻成就、众志成城。",
  },
  he_mei: {
    source: "《凌福之·毕法赋》",
    quote: "干支上神相生相合，主客和美，彼此情投意合，商议求谋无不顺遂。",
  },
  san_he_ju: {
    source: "《凌福之·毕法赋》",
    quote: "三传合局事相连，众力同心缔结坚；吉事逢之绵远固，凶讼逢之久纠缠。",
  },
  gui_lin_chen_xu: {
    source: "《凌福之·毕法赋》",
    quote: "贵人履狱临辰戌，公私不宁心怀疑；尊长受困难施力，凡事韬光且待时。",
  },
  chu_zao_jia_kong: {
    source: "《凌福之·毕法赋》",
    quote: "初遭夹克不由己，发用空亡事莫追；开端受制宜审慎，待出本旬始有为。",
  },
  gui_mu_gan_zhi: {
    source: "《凌福之·毕法赋》",
    quote: "日辰上见墓神覆，昏晦迷蒙事欠明；冲开墓库方醒悟，守静徐图莫强行。",
  },
};

/** Assemble 4..10 deterministic classical notes matched by the current Da Liu Ren chart. */
/**
 * 2026-12-27 校勘：仅已核对的新库原句保留来源；其余旧版“原句”统一标明为通行整理。
 * 同时用于 classicalNotes 与 patterns[].classicalSource，避免旧摘录被当成逐字原文。
 */
export function sourceForDisplay(source: string): string {
  if (source.includes("校译释论") || source.includes("《六壬粹言》") || source.includes("通行整理")) {
    return source;
  }
  return `${source}（通行整理，非原文逐字）`;
}

export function buildDaliurenClassicalNotes(params: {
  jiuZongMen: DaliurenJiuZongMenResult;
  fourLessons: readonly [
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
  ];
  patterns: readonly DaliurenPatternHit[];
  nianMing?: DaliurenNianMingInfo;
}): DaliurenClassicalNote[] {
  const { jiuZongMen, fourLessons, patterns, nianMing } = params;
  const notes: DaliurenClassicalNote[] = [];
  const seenQuotes = new Set<string>();

  function pushNote(entry: ClassicalQuoteEntry, target: string, trigger: string) {
    if (seenQuotes.has(entry.quote)) return;
    seenQuotes.add(entry.quote);
    notes.push({
      source: sourceForDisplay(entry.source),
      target,
      quote: entry.quote,
      trigger,
    });
  }

  // 1. 《壬归》开篇：日课为主、辰课为彼（旧版误归的“八门”不再冒充壬归原文）
  pushNote(RENGUI_DOCTRINE_CLASSICS.tiGang!, "四课主客（日课为主，辰课为彼）", "《壬归》开篇·观四课之加临第一（校译释论 PDF p.19）");

  // 2. 九宗门当课发用专论
  const subKey = jiuZongMen.subPattern.replace(/^反吟·/, "").replace(/·杜传$/, "").replace(/\(伏吟\)$/, "");
  const jzmEntry =
    JIUZONGMEN_CLASSICS[jiuZongMen.subPattern] ??
    JIUZONGMEN_CLASSICS[subKey] ??
    (jiuZongMen.isFanYin ? JIUZONGMEN_CLASSICS["反吟"] : undefined) ??
    JIUZONGMEN_CLASSICS[jiuZongMen.zongmen as JiuZongMenType];
  if (jzmEntry) {
    pushNote(
      jzmEntry,
      jiuZongMen.zongmen + "·" + jiuZongMen.subPattern,
      jiuZongMen.derivation,
    );
  }

  // 3. 初传发端天将与干上外事天将
  const chu = jiuZongMen.transmissions[0];
  const chuGenEntry = GENERAL_CLASSICS[chu.general];
  pushNote(
    chuGenEntry,
    "初传" + chu.branch + "乘" + chu.general,
    "发端门初传" + chu.branch + "乘" + chu.general + "（" + chu.relativeToDay + "）",
  );

  const ganTop = fourLessons[0];
  if (ganTop.general !== chu.general) {
    pushNote(
      GENERAL_CLASSICS[ganTop.general],
      "干上" + ganTop.topBranch + "乘" + ganTop.general,
      "外事门第一课干上" + ganTop.topBranch + "乘" + ganTop.general,
    );
  } else {
    const zhiTop = fourLessons[2];
    if (zhiTop.general !== chu.general) {
      pushNote(
        GENERAL_CLASSICS[zhiTop.general],
        "支上" + zhiTop.topBranch + "乘" + zhiTop.general,
        "内事门第三课支上" + zhiTop.topBranch + "乘" + zhiTop.general,
      );
    }
  }

  // 4. 命中的《毕法赋》与《大六壬指南》课体原句（最多取前 4 条核心格局）
  for (const pat of patterns) {
    if (notes.length >= 8) break;
    pushNote(
      { source: pat.classicalSource, quote: pat.classicalQuote },
      pat.name,
      pat.evidence,
    );
  }

  // 5. 三传空亡专论
  const kongSteps = jiuZongMen.transmissions.filter((t) => t.isXunKong);
  if (kongSteps.length > 0 && notes.length < 9) {
    pushNote(
      RENGUI_DOCTRINE_CLASSICS.kongWang!,
      kongSteps.map((k) => k.label + k.branch + "旬空").join("、"),
      "三传逢空：" + kongSteps.map((k) => k.label + k.branch).join("、"),
    );
  }

  // 6. 年命变体门（当传入本命行年时）
  if (nianMing && notes.length < 10) {
    pushNote(
      RENGUI_DOCTRINE_CLASSICS.nianMing!,
      "本命" + nianMing.benMingStemBranch + "/行年" + nianMing.xingNianStemBranch,
      "本命上神" + nianMing.benMingTopBranch + "(" + nianMing.benMingTopGeneral + ")，行年上神" + nianMing.xingNianTopBranch + "(" + nianMing.xingNianTopGeneral + ")",
    );
  }

  // Ensure at least 4 notes on every chart
  if (notes.length < 4) {
    pushNote(RENGUI_DOCTRINE_CLASSICS.keChuan!, "四课三传权衡", "四课主客定象与三传初终演变");
  }

  return notes.slice(0, 10);
}
