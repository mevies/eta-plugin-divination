import type {
  SurroundedPalacesSummary,
  ZiweiClassicalNote,
  ZiweiPalaceInfo,
  ZiweiPatternHit,
} from "../../types";

export interface ZiweiMajorStarClassics {
  star: string;
  /** 《紫微斗数全书·诸星问答论》核心赋文 */
  wenDaQuote: string;
  wenDaSource: string;
  /** 《太微赋》/《骨髓赋》/《女命骨髓赋》补充赋文 */
  fuQuote: string;
  fuSource: string;
}

/**
 * 《紫微斗数全书》（明·罗洪先辑，陈希夷传本）十四主星权威赋文库，
 * 涵盖《诸星问答论》《太微赋》《骨髓赋》《女命骨髓赋》。
 */
export const ZIWEI_MAJOR_STAR_CLASSICS: Record<string, ZiweiMajorStarClassics> = {
  紫微: {
    star: "紫微",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "紫微属土，乃中天之尊星，为帝座，主掌造化枢机，人生主宰；在命为人厚重，专作吉断。",
    fuSource: "《紫微斗数全书·太微赋》",
    fuQuote: "紫微帝座，以辅弼为佐贰，无辅弼则为孤君；会吉星则福泽隆昌。",
  },
  天机: {
    star: "天机",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "天机属木，南斗第三星也，化善，为兄弟主；其性灵动好学，多计谋，善筹划。",
    fuSource: "《紫微斗数全书·骨髓赋》",
    fuQuote: "机梁善谈兵，会昌曲而文章盖世；天机加恶煞同宫，谨防心神耗散。",
  },
  太阳: {
    star: "太阳",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "太阳属火，日之精也，乃造化之表仪，在数主人有贵气，为官禄主；喜昼生及春夏庙旺之地。",
    fuSource: "《紫微斗数全书·太微赋》 / 《女命骨髓赋》",
    fuQuote: "太阳居午谓之日丽中天，有专权之贵，敌国之富；女命端正太阳星，早配贤夫信可凭。",
  },
  武曲: {
    star: "武曲",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "武曲属金，北斗第六星也，乃财帛宫主；性刚果决，有决断而重实绩，喜与禄存天府同会。",
    fuSource: "《紫微斗数全书·骨髓赋》",
    fuQuote: "武曲庙垣，威名赫奕；武曲闲宫多手艺，贪狼同度晚年成。",
  },
  天同: {
    star: "天同",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "天同属水，南斗第四星也，化福，为福德宫之主；为人谦逊温和，禀性仁慈，无亢激之偏。",
    fuSource: "《紫微斗数全书·太微赋》 / 《女命骨髓赋》",
    fuQuote: "天同福星，遇吉曜而寿元绵永，逢煞冲而反激自强；女命天同必是贤。",
  },
  廉贞: {
    star: "廉贞",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "廉贞属火，北斗第五星也，在数司品秩权令，化气为囚，在官禄为官禄主，在身命为次桃花。",
    fuSource: "《紫微斗数全书·太微赋》",
    fuQuote: "廉贞清白能相守；遇文昌好礼乐，逢禄存主富贵，见煞忌则防官非词讼。",
  },
  天府: {
    star: "天府",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "天府属土，南斗令星也，司掌财帛田宅之库，延寿解厄；在命为人持重宽厚，善守成统筹。",
    fuSource: "《紫微斗数全书·太微赋》",
    fuQuote: "天府临戌有星扶，腰金衣紫；府库逢空则虚而不实，得禄存相佐则仓廪充盈。",
  },
  太阴: {
    star: "太阴",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "太阴属水，月之精也，化富，与日为配，为财帛田宅主；禀性温良聪慧，喜夜生及秋冬庙旺。",
    fuSource: "《紫微斗数全书·骨髓赋》 / 《女命骨髓赋》",
    fuQuote: "太阴居子号曰水澄桂萼，得清要之职，忠谏之材；太阴同文曲于妻宫，蟾宫折桂。",
  },
  贪狼: {
    star: "贪狼",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "贪狼属水木，北斗第一星也，化桃花杀，主祸福枢机；善交际应酬，多才艺而好求变。",
    fuSource: "《紫微斗数全书·太微赋》",
    fuQuote: "贪狼遇火铃于四墓，豪富家资侯伯贵；贪会旺宫，终身鼠窃，逢吉制化反成大器。",
  },
  巨门: {
    star: "巨门",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "巨门属水金，北斗第二星也，化暗，主是非口舌与精细思辨；入庙化权禄则口才出众，以言立业。",
    fuSource: "《紫微斗数全书·骨髓赋》",
    fuQuote: "巨日同宫，官封三代；巨门辰戌为陷地，化权化禄反为奇，最忌羊陀加化忌。",
  },
  天相: {
    star: "天相",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "天相属水，南斗第五星也，化印，司爵禄文书印信，为官禄主；言行谨慎，重契约与公正调停。",
    fuSource: "《紫微斗数全书·太微赋》 / 《女命骨髓赋》",
    fuQuote: "天相掌印，逢府看相，喜财荫夹印，忌刑忌夹印；右弼天相福来临。",
  },
  天梁: {
    star: "天梁",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "天梁属土，南斗第二星也，司寿化荫，主清贵名望与排难解纷；逢凶化吉，有长者风范。",
    fuSource: "《紫微斗数全书·骨髓赋》",
    fuQuote: "梁同机月寅申位，一生利业聪明；天梁居午官资清显，见禄太重则防招非议。",
  },
  七杀: {
    star: "七杀",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "七杀属火金，南斗第六星也，乃斗中之上将，实成败之孤辰；主肃杀威权，勇猛果决，能独当一面。",
    fuSource: "《紫微斗数全书·骨髓赋》",
    fuQuote: "七杀寅申子午，一生爵禄荣昌；七杀朝斗，爵禄荣昌，唯经历艰辛而后大成。",
  },
  破军: {
    star: "破军",
    wenDaSource: "《紫微斗数全书·诸星问答论》",
    wenDaQuote: "破军属水，北斗第七星也，司夫妻子女奴仆，化耗，为杀气先锋；主先破后立、革故鼎新。",
    fuSource: "《紫微斗数全书·太微赋》",
    fuQuote: "破军一曜性难明，入庙得禄权则英星入庙、开创宏图，失陷遇煞则奔波劳碌。",
  },
};

export interface ZiweiPatternClassics {
  code: string;
  name: string;
  source: string;
  quote: string;
}

/**
 * 十大核心紫微斗数格局权威赋文映射（《太微赋》《骨髓赋》《女命骨髓赋》）
 */
export const ZIWEI_PATTERN_CLASSICS: Record<string, ZiweiPatternClassics> = {
  zi_fu_tong_gong: {
    code: "zi_fu_tong_gong",
    name: "紫府同宫格",
    source: "《紫微斗数全书·骨髓赋》",
    quote: "同宫紫府贵生人，天地清明万象新；寅申相会加吉曜，终身福厚位公卿。",
  },
  zi_fu_chao_yuan: {
    code: "zi_fu_chao_yuan",
    name: "紫府朝垣格",
    source: "《紫微斗数全书·太微赋》",
    quote: "紫府朝垣，活禄逢迎，食禄万钟，终身福厚。",
  },
  fu_xiang_chao_yuan: {
    code: "fu_xiang_chao_yuan",
    name: "府相朝垣格",
    source: "《紫微斗数全书·太微赋》",
    quote: "天府天相乃为衣禄之神，为仕为官定主亨通之兆；府相朝垣，千钟食禄。",
  },
  ji_yue_tong_liang: {
    code: "ji_yue_tong_liang",
    name: "机月同梁格",
    source: "《紫微斗数全书·骨髓赋》",
    quote: "机月同梁作吏人，寅申加吉喜相逢；刀笔公门多显达，筹谋策划佐明公。",
  },
  sha_po_lang: {
    code: "sha_po_lang",
    name: "杀破狼格",
    source: "《紫微斗数全书·太微赋》",
    quote: "七杀破军专依羊铃之虐，诸星吉多亦发财官；杀破贪狼会三方，动中创业见兴亡。",
  },
  ri_yue_bing_ming: {
    code: "ri_yue_bing_ming",
    name: "日月并明格",
    source: "《紫微斗数全书·太微赋》",
    quote: "日月并明，佐九重于尧殿；三方明朗，早遂青云之志。",
  },
  huo_tan: {
    code: "huo_tan",
    name: "火贪格",
    source: "《紫微斗数全书·太微赋》 / 《骨髓赋》",
    quote: "贪狼火铃四墓宫，豪富家资侯伯贵；火贪同行，威名赫奕，主突发横成。",
  },
  ling_tan: {
    code: "ling_tan",
    name: "铃贪格",
    source: "《紫微斗数全书·太微赋》 / 《骨髓赋》",
    quote: "铃星贪狼同宫庙旺，名振诸邦，主奇计突围、意外建功。",
  },
  lu_ma_jiao_chi: {
    code: "lu_ma_jiao_chi",
    name: "禄马交驰格",
    source: "《紫微斗数全书·骨髓赋》",
    quote: "禄马最喜交驰，发财远郡；天马逢禄同乡或冲照，奔走经营而获厚利。",
  },
  yang_tuo_jia_ji: {
    code: "yang_tuo_jia_ji",
    name: "羊陀夹忌格",
    source: "《紫微斗数全书·太微赋》",
    quote: "羊陀夹忌为败局，纵有吉曜亦多掣肘；孤贫刑克宜守静，妄动强求反招损。",
  },
};

export interface ZiweiResonanceClassics {
  code: "shuang_lu" | "die_ji" | "lu_ji_jiao_zhan" | "kong_gong_jie_xing";
  target: string;
  source: string;
  quote: string;
}

/**
 * 四化共振与空宫借星古赋映射
 */
export const ZIWEI_RESONANCE_CLASSICS: Record<
  ZiweiResonanceClassics["code"],
  ZiweiResonanceClassics
> = {
  shuang_lu: {
    code: "shuang_lu",
    target: "双禄交流 / 叠禄",
    source: "《紫微斗数全书·太微赋》 / 《骨髓赋》",
    quote: "双禄重逢，终身富贵；合禄拱禄，定为巨擘之臣，财源顺遂相资。",
  },
  die_ji: {
    code: "die_ji",
    target: "叠忌聚守 / 对宫忌冲",
    source: "《紫微斗数全书·太微赋》",
    quote: "化忌如华盖破耗，重逢冲照如逆水行舟；诸星临忌多留滞，对宫冲破最宜防。",
  },
  lu_ji_jiao_zhan: {
    code: "lu_ji_jiao_zhan",
    target: "禄忌同宫 / 禄忌交战",
    source: "《紫微斗数全书·太微赋》",
    quote: "禄逢冲破，吉处藏凶；化禄还逢化忌同，得失参半宜知止。",
  },
  kong_gong_jie_xing: {
    code: "kong_gong_jie_xing",
    target: "命无正曜 / 空宫借星",
    source: "《紫微斗数全书·太微赋》",
    quote: "命无正曜，必借对宫太阳太阴诸星照耀以为依归；三方吉拱亦能发福，唯性随境迁。",
  },
};

export function getZiweiPatternClassics(
  code: string,
): ZiweiPatternClassics | undefined {
  return ZIWEI_PATTERN_CLASSICS[code];
}

export function getZiweiMajorStarClassics(
  starName: string,
): ZiweiMajorStarClassics | undefined {
  return ZIWEI_MAJOR_STAR_CLASSICS[starName];
}

/**
 * Deterministically extract classical 《紫微斗数全书》 notes for the current chart & focused scope:
 * 1. Focused Soul Palace major stars (or borrowed opposite major stars + 空宫借星赋文 if empty)
 * 2. All detected classical patterns
 * 3. Triggered mutagen resonance alerts (双禄叠吉、叠忌/对宫忌冲、禄忌同宫)
 */
export function buildZiweiClassicalNotes(params: {
  palaces: readonly ZiweiPalaceInfo[];
  surrounded: SurroundedPalacesSummary;
  patterns: readonly ZiweiPatternHit[];
  keyAlerts: readonly string[];
}): ZiweiClassicalNote[] {
  const { palaces, surrounded, patterns, keyAlerts } = params;
  const notes: ZiweiClassicalNote[] = [];
  const seen = new Set<string>();

  const pushUnique = (note: ZiweiClassicalNote) => {
    const key = `${note.source}::${note.target}::${note.quote}`;
    if (seen.has(key)) return;
    seen.add(key);
    notes.push(note);
  };

  // 1. Focused Soul Palace major stars (or borrowed stars when empty)
  const targetPalace = palaces[surrounded.target.palaceIndex];
  const oppPalace = palaces[surrounded.opposite.palaceIndex];

  if (targetPalace) {
    if (targetPalace.majorStars.length > 0) {
      for (const s of targetPalace.majorStars) {
        const cls = ZIWEI_MAJOR_STAR_CLASSICS[s.name];
        if (!cls) continue;
        pushUnique({
          source: cls.wenDaSource,
          target: `${surrounded.scopeLabel}命宫主星·${s.name}${s.brightness ? `(${s.brightness})` : ""}`,
          quote: cls.wenDaQuote,
        });
      }
    } else {
      // 空宫借星
      const emptyRule = ZIWEI_RESONANCE_CLASSICS.kong_gong_jie_xing;
      pushUnique({
        source: emptyRule.source,
        target: `${surrounded.scopeLabel}命宫空宫借对宫`,
        quote: emptyRule.quote,
      });
      if (oppPalace) {
        for (const s of oppPalace.majorStars) {
          const cls = ZIWEI_MAJOR_STAR_CLASSICS[s.name];
          if (!cls) continue;
          pushUnique({
            source: cls.wenDaSource,
            target: `借对宫主星·${s.name}${s.brightness ? `(${s.brightness})` : ""}`,
            quote: cls.wenDaQuote,
          });
        }
      }
    }
  }

  // 2. Detected classical patterns
  for (const pt of patterns) {
    if (pt.classicalSource && pt.classicalQuote) {
      pushUnique({
        source: pt.classicalSource,
        target: pt.name,
        quote: pt.classicalQuote,
      });
    } else {
      const cls = ZIWEI_PATTERN_CLASSICS[pt.code];
      if (cls) {
        pushUnique({
          source: cls.source,
          target: pt.name,
          quote: cls.quote,
        });
      }
    }
  }

  // 3. Mutagen resonance alerts
  if (keyAlerts.some((a) => a.includes("双禄叠吉"))) {
    const r = ZIWEI_RESONANCE_CLASSICS.shuang_lu;
    pushUnique({ source: r.source, target: r.target, quote: r.quote });
  }
  if (keyAlerts.some((a) => a.includes("叠忌聚守") || a.includes("对宫忌冲"))) {
    const r = ZIWEI_RESONANCE_CLASSICS.die_ji;
    pushUnique({ source: r.source, target: r.target, quote: r.quote });
  }
  if (keyAlerts.some((a) => a.includes("禄忌同宫"))) {
    const r = ZIWEI_RESONANCE_CLASSICS.lu_ji_jiao_zhan;
    pushUnique({ source: r.source, target: r.target, quote: r.quote });
  }

  return notes;
}
