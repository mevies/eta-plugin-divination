import type {
  DaliurenLessonItem,
  DaliurenPalaceCell,
  DaliurenShenShaItem,
  DaliurenTransmissionItem,
  EarthlyBranch,
  FourPillarsInfo,
  HeavenlyStem,
} from "../../types";
import {
  branchIndex,
  clashBranch,
  computeYiMa,
  DAY_STEM_JI_GONG,
  EARTHLY_BRANCHES,
  stemCombinePartner,
} from "./board";

/** 日禄（十干临官禄位）：甲禄在寅，乙禄在卯，丙戊禄在巳，丁己禄在午，庚禄在申，辛禄在酉，壬禄在亥，癸禄在子 */
export const DAY_LU_MAP: Record<HeavenlyStem, EarthlyBranch> = {
  甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳",
  己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子",
};

/** 日德（五阳干取本禄，五阴干取五合阳干之禄：甲寅、乙申、丙巳、丁亥、戊巳、己寅、庚申、辛巳、壬亥、癸巳） */
export function computeDayDe(dayStem: HeavenlyStem): EarthlyBranch {
  const yangStems: readonly HeavenlyStem[] = ["甲", "丙", "戊", "庚", "壬"];
  if (yangStems.includes(dayStem)) {
    return DAY_LU_MAP[dayStem];
  }
  const partner = stemCombinePartner(dayStem);
  return DAY_STEM_JI_GONG[partner];
}

/** 天马（月将神煞：正月起午顺行六阳支 -> 寅申月午、卯酉月申、辰戌月戌、巳亥月子、子午月寅、丑未月辰） */
export function computeTianMa(monthBranch: EarthlyBranch): EarthlyBranch {
  const map: Record<EarthlyBranch, EarthlyBranch> = {
    寅: "午", 卯: "申", 辰: "戌", 巳: "子", 午: "寅", 未: "辰",
    申: "午", 酉: "申", 戌: "戌", 亥: "子", 子: "寅", 丑: "辰",
  };
  return map[monthBranch];
}

/** 丁马（旬中丁神所落支：甲子旬卯、甲戌旬丑、甲申旬亥、甲午旬酉、甲辰旬未、甲寅旬巳） */
export function computeDingMa(xunShouBranch: EarthlyBranch): EarthlyBranch {
  return EARTHLY_BRANCHES[(branchIndex(xunShouBranch) + 3) % 12]!;
}

/** 四季分类：春(寅卯辰)、夏(巳午未)、秋(申酉戌)、冬(亥子丑) */
function getSeason(monthBranch: EarthlyBranch): "春" | "夏" | "秋" | "冬" {
  if (monthBranch === "寅" || monthBranch === "卯" || monthBranch === "辰") return "春";
  if (monthBranch === "巳" || monthBranch === "午" || monthBranch === "未") return "夏";
  if (monthBranch === "申" || monthBranch === "酉" || monthBranch === "戌") return "秋";
  return "冬";
}

/** 皇恩：寅申月戌、卯酉月丑、辰戌月寅、巳亥月巳、子午月酉、丑未月未（《大六壬大全》神煞赋：正月在戌二月丑，三月寅兮四月巳，五月酉兮六月未，七戌八丑九寅是，十月巳兮十一酉，十二未上皇恩至） */
function computeHuangEn(monthBranch: EarthlyBranch): EarthlyBranch {
  const map: Record<EarthlyBranch, EarthlyBranch> = {
    寅: "戌", 卯: "丑", 辰: "寅", 巳: "巳", 午: "酉", 未: "未",
    申: "戌", 酉: "丑", 戌: "寅", 亥: "巳", 子: "酉", 丑: "未",
  };
  return map[monthBranch];
}

/** 破碎煞（红纱/破碎）：孟月（寅申巳亥）在酉，仲月（子午卯酉）在巳，季月（辰戌丑未）在丑 */
function computePoSui(monthBranch: EarthlyBranch): EarthlyBranch {
  if (monthBranch === "寅" || monthBranch === "申" || monthBranch === "巳" || monthBranch === "亥") {
    return "酉";
  }
  if (monthBranch === "子" || monthBranch === "午" || monthBranch === "卯" || monthBranch === "酉") {
    return "巳";
  }
  return "丑";
}

/** 孤辰寡宿（按太岁年支或月支：亥子丑方孤寅寡戌，寅卯辰方孤巳寡丑，巳午未方孤申寡辰，申酉戌方孤亥寡未） */
function computeGuChenGuaSu(branch: EarthlyBranch): { guChen: EarthlyBranch; guaSu: EarthlyBranch } {
  if (branch === "亥" || branch === "子" || branch === "丑") return { guChen: "寅", guaSu: "戌" };
  if (branch === "寅" || branch === "卯" || branch === "辰") return { guChen: "巳", guaSu: "丑" };
  if (branch === "巳" || branch === "午" || branch === "未") return { guChen: "申", guaSu: "辰" };
  return { guChen: "亥", guaSu: "未" };
}

/** 桃花（咸池）：申子辰在酉，寅午戌在卯，巳酉丑在午，亥卯未在子 */
function computeTaoHua(branch: EarthlyBranch): EarthlyBranch {
  if (branch === "申" || branch === "子" || branch === "辰") return "酉";
  if (branch === "寅" || branch === "午" || branch === "戌") return "卯";
  if (branch === "巳" || branch === "酉" || branch === "丑") return "午";
  return "子";
}

/** 劫煞：申子辰在巳，寅午戌在亥，巳酉丑在寅，亥卯未在申 */
function computeJieSha(branch: EarthlyBranch): EarthlyBranch {
  if (branch === "申" || branch === "子" || branch === "辰") return "巳";
  if (branch === "寅" || branch === "午" || branch === "戌") return "亥";
  if (branch === "巳" || branch === "酉" || branch === "丑") return "寅";
  return "申";
}

/** 亡神：申子辰在亥，寅午戌在巳，巳酉丑在申，亥卯未在寅 */
function computeWangShen(branch: EarthlyBranch): EarthlyBranch {
  if (branch === "申" || branch === "子" || branch === "辰") return "亥";
  if (branch === "寅" || branch === "午" || branch === "戌") return "巳";
  if (branch === "巳" || branch === "酉" || branch === "丑") return "申";
  return "寅";
}

/** 华盖（三合墓库）：申子辰在辰，寅午戌在戌，巳酉丑在丑，亥卯未在未 */
function computeHuaGai(branch: EarthlyBranch): EarthlyBranch {
  if (branch === "申" || branch === "子" || branch === "辰") return "辰";
  if (branch === "寅" || branch === "午" || branch === "戌") return "戌";
  if (branch === "巳" || branch === "酉" || branch === "丑") return "丑";
  return "未";
}

/**Compute 24 core Da Liu Ren ShenSha and attach hits onto Palaces & Three Transmissions.*/
export function computeAndAttachShenSha(params: {
  fourPillars: FourPillarsInfo;
  xunShouBranch: EarthlyBranch;
  palaces: DaliurenPalaceCell[];
  fourLessons: readonly [
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
  ];
  transmissions: readonly [
    DaliurenTransmissionItem,
    DaliurenTransmissionItem,
    DaliurenTransmissionItem,
  ];
}): DaliurenShenShaItem[] {
  const { fourPillars, xunShouBranch, palaces, fourLessons, transmissions } = params;
  const { yearBranch, monthBranch, dayStem, dayBranch } = fourPillars;
  const season = getSeason(monthBranch);
  const mIdx = branchIndex(monthBranch);
  const yIdx = branchIndex(yearBranch);

  const seasonHuangShu: Record<"春" | "夏" | "秋" | "冬", EarthlyBranch> = {
    春: "寅", 夏: "巳", 秋: "申", 冬: "亥",
  };
  const seasonTianXi: Record<"春" | "夏" | "秋" | "冬", EarthlyBranch> = {
    春: "戌", 夏: "丑", 秋: "辰", 冬: "未",
  };
  const seasonTianZhao: Record<"春" | "夏" | "秋" | "冬", EarthlyBranch> = {
    春: "亥", 夏: "寅", 秋: "巳", 冬: "申",
  };

  const shengQi = EARTHLY_BRANCHES[(mIdx - 2 + 12) % 12]!;
  const siQi = clashBranch(shengQi);
  const tianYi = EARTHLY_BRANCHES[(mIdx + 2) % 12]!;
  const diYi = clashBranch(tianYi);
  const sangMen = EARTHLY_BRANCHES[(yIdx + 2) % 12]!;
  const diaoKe = EARTHLY_BRANCHES[(yIdx - 2 + 12) % 12]!;
  const { guChen, guaSu } = computeGuChenGuaSu(monthBranch);
  const { guChen: suiGu, guaSu: suiGua } = computeGuChenGuaSu(yearBranch);

  const rawDefs: Array<{
    name: string;
    branch: EarthlyBranch;
    category: DaliurenShenShaItem["category"];
    description: string;
  }> = [
    { name: "日禄", branch: DAY_LU_MAP[dayStem], category: "吉神", description: "十干正禄，主俸禄、薪资、食神生养与职位根基" },
    { name: "日德", branch: computeDayDe(dayStem), category: "吉神", description: "日干德神，主化凶为吉、贵人扶助与正道解厄" },
    { name: "日马", branch: computeYiMa(dayBranch), category: "枢机", description: "日支驿马，主出行迁移、调动差旅与事态速动" },
    { name: "岁马", branch: computeYiMa(yearBranch), category: "枢机", description: "太岁驿马，主远行迁动、年度大变动与外埠机缘" },
    { name: "天马", branch: computeTianMa(monthBranch), category: "吉神", description: "月建天马，主升迁诏命、快速推进与文书速达" },
    { name: "丁马", branch: computeDingMa(xunShouBranch), category: "枢机", description: "旬中丁神，主突发变更、动摇迁移与财爻策动（三马聚会主大动）" },
    { name: "皇书", branch: seasonHuangShu[season], category: "吉神", description: "四时皇书，主官方批文、科名录用、合同证照与喜讯" },
    { name: "天诏", branch: seasonTianZhao[season], category: "吉神", description: "天诏飞魂，主上级征召、公文传唤与远方音信" },
    { name: "天喜", branch: seasonTianXi[season], category: "吉神", description: "四时天喜，主婚庆喜事、升职嘉奖与人际欢愉" },
    { name: "皇恩", branch: computeHuangEn(monthBranch), category: "吉神", description: "皇恩大赦，主上级宽宥、政策红利与化讼解忧" },
    { name: "生气", branch: shengQi, category: "吉神", description: "月建后二辰生气，主生机萌发、新项目启动与病体康复" },
    { name: "死气", branch: siQi, category: "凶煞", description: "生气对冲死气，主生机阻滞、旧事终结与进展僵化" },
    { name: "天医", branch: tianYi, category: "吉神", description: "月建前二辰天医，主医药得力、良医对症与纠偏修复" },
    { name: "地医", branch: diYi, category: "吉神", description: "天医对冲地医，主辅助调理、针药调养与基层修复" },
    { name: "丧门", branch: sangMen, category: "凶煞", description: "岁前二辰丧门，主孝服悲伤、情绪低落与器物损折" },
    { name: "吊客", branch: diaoKe, category: "凶煞", description: "岁后二辰吊客，主探病问丧、远方忧讯与奔波劳神" },
    { name: "破碎", branch: computePoSui(monthBranch), category: "凶煞", description: "月建破碎煞，主合作破裂、财物残损与半途分歧" },
    { name: "月孤", branch: guChen, category: "凶煞", description: "月建孤辰（旬孤），主独立无援、隔膜冷战与单打独斗" },
    { name: "月寡", branch: guaSu, category: "凶煞", description: "月建寡宿，主独守静待、伙伴缺位与配合迟缓" },
    { name: "岁孤", branch: suiGu, category: "凶煞", description: "太岁孤辰，主年度人际疏离或独立创业承压" },
    { name: "岁寡", branch: suiGua, category: "凶煞", description: "太岁寡宿，主清高自守、伴侣聚少离多" },
    { name: "桃花", branch: computeTaoHua(dayBranch), category: "枢机", description: "咸池桃花，主人缘魅力、婚恋应酬或感情风波" },
    { name: "劫煞", branch: computeJieSha(dayBranch), category: "凶煞", description: "日支劫煞，主突发截胡、额外破耗与竞争损耗" },
    { name: "亡神", branch: computeWangShen(dayBranch), category: "凶煞", description: "日支亡神，主心神消耗、城府谋略与暗中失算" },
    { name: "华盖", branch: computeHuaGai(dayBranch), category: "枢机", description: "三合墓库华盖，主学术思考、艺术宗教与孤高清贵" },
  ];

  const items: DaliurenShenShaItem[] = rawDefs.map((def) => {
    const hits: string[] = [];
    for (const l of fourLessons) {
      if (l.topBranch === def.branch) hits.push("第" + l.index + "课上神");
    }
    for (const t of transmissions) {
      if (t.branch === def.branch) hits.push(t.label);
    }
    return {
      ...def,
      hitsInChart: hits,
    };
  });

  // Attach onto palaces (by heavenBranch) and transmissions (by branch)
  for (const p of palaces) {
    p.shenSha = items.filter((s) => s.branch === p.heavenBranch).map((s) => s.name);
  }
  for (const t of transmissions) {
    t.shenSha = items.filter((s) => s.branch === t.branch).map((s) => s.name);
  }

  return items;
}
