import { Solar } from "lunar-javascript";
import type {
  DaliurenLessonItem,
  DaliurenNianMingInfo,
  DaliurenNobleRule,
  DaliurenPalaceCell,
  DaliurenYueJiangMode,
  EarthlyBranch,
  FiveElement,
  FourPillarsInfo,
  Gender,
  HeavenlyGeneralName,
  HeavenlyGeneralShort,
  HeavenlyStem,
  MonthGeneralName,
  MonthStrength,
  SixRelative,
  YinYang,
} from "../../types";
import { computeMonthStrength, computeXunKong } from "../liuyao/relations";

export const HEAVENLY_STEMS: readonly HeavenlyStem[] = [
  "甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸",
];

export const EARTHLY_BRANCHES: readonly EarthlyBranch[] = [
  "子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥",
];

export const STEM_ELEMENTS: Record<HeavenlyStem, FiveElement> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

export const BRANCH_ELEMENTS: Record<EarthlyBranch, FiveElement> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火",
  午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水",
};

export const STEM_YINYANG: Record<HeavenlyStem, YinYang> = {
  甲: "阳", 乙: "阴", 丙: "阳", 丁: "阴", 戊: "阳",
  己: "阴", 庚: "阳", 辛: "阴", 壬: "阳", 癸: "阴",
};

export const BRANCH_YINYANG: Record<EarthlyBranch, YinYang> = {
  子: "阳", 丑: "阴", 寅: "阳", 卯: "阴", 辰: "阳", 巳: "阴",
  午: "阳", 未: "阴", 申: "阳", 酉: "阴", 戌: "阳", 亥: "阴",
};

/** 十干寄宫诀：甲课寅兮乙课辰，丙戊课巳不需论，丁己课未庚申上，辛戌壬亥是其真，癸课原来丑宫坐 */
export const DAY_STEM_JI_GONG: Record<HeavenlyStem, EarthlyBranch> = {
  甲: "寅", 乙: "辰", 丙: "巳", 丁: "未", 戊: "巳",
  己: "未", 庚: "申", 辛: "戌", 壬: "亥", 癸: "丑",
};

/** 十二月将正名（太阳过宫） */
export const MONTH_GENERAL_NAMES: Record<EarthlyBranch, MonthGeneralName> = {
  亥: "登明", 戌: "河魁", 酉: "从魁", 申: "传送", 未: "小吉", 午: "胜光",
  巳: "太乙", 辰: "天罡", 卯: "太冲", 寅: "功曹", 丑: "大吉", 子: "神后",
};

/** 十二中气换月将映射表 */
export const ZHONGQI_TO_YUEJIANG: Record<string, EarthlyBranch> = {
  雨水: "亥", 春分: "戌", 谷雨: "酉", 小满: "申", 夏至: "未", 大暑: "午",
  处暑: "巳", 秋分: "辰", 霜降: "卯", 小雪: "寅", 冬至: "丑", 大寒: "子",
};

/** 十二天将固定序列（从贵人起 0..11） */
export const HEAVENLY_GENERALS_ORDER: readonly HeavenlyGeneralName[] = [
  "贵人", "螣蛇", "朱雀", "六合", "勾陈", "青龙",
  "天空", "白虎", "太常", "玄武", "太阴", "天后",
];

export const HEAVENLY_GENERAL_META: Record<
  HeavenlyGeneralName,
  {
    short: HeavenlyGeneralShort;
    element: FiveElement;
    auspice: "吉" | "凶" | "中";
    homeBranch: EarthlyBranch;
    meaning: string;
  }
> = {
  贵人: { short: "贵", element: "土", auspice: "吉", homeBranch: "丑", meaning: "百神之主，主尊长、上司、批文、提携与解厄" },
  螣蛇: { short: "蛇", element: "火", auspice: "凶", homeBranch: "巳", meaning: "主虚惊、怪异、反复纠缠、思虑焦虑与突发波动" },
  朱雀: { short: "雀", element: "火", auspice: "凶", homeBranch: "午", meaning: "主文书、信息、口舌是非、宣讲谈判与考试音信" },
  六合: { short: "合", element: "木", auspice: "吉", homeBranch: "卯", meaning: "主合作、交易、媒妁婚姻、签约撮合与团队协同" },
  勾陈: { short: "勾", element: "土", auspice: "凶", homeBranch: "辰", meaning: "主田土房产、制度牵制、拖延滞留、争执与旧事勾连" },
  青龙: { short: "龙", element: "木", auspice: "吉", homeBranch: "寅", meaning: "主财帛喜庆、升迁获利、正财进益与文书吉庆" },
  天空: { short: "空", element: "土", auspice: "凶", homeBranch: "戌", meaning: "主虚言、空头承诺、契约漏洞、文书创意与有名无实" },
  白虎: { short: "虎", element: "金", auspice: "凶", homeBranch: "申", meaning: "主威权果断、急迫压力、疾痛伤损、道路奔波与刚烈变革" },
  太常: { short: "常", element: "土", auspice: "吉", homeBranch: "未", meaning: "主衣禄宴饮、日常俸禄、礼仪职称与平稳安泰" },
  玄武: { short: "玄", element: "水", auspice: "凶", homeBranch: "子", meaning: "主暗昧耗散、遗失盗耗、私下运作与信息不透明" },
  太阴: { short: "阴", element: "金", auspice: "吉", homeBranch: "酉", meaning: "主阴私暗助、幕后策划、女贵扶持与周密筹谋" },
  天后: { short: "后", element: "水", auspice: "吉", homeBranch: "亥", meaning: "主恩泽庇护、慈爱怀柔、内助福利与阴私休养" },
};

/** 明清正统《大六壬指南》通行口诀：甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸蛇兔藏，六辛逢马虎 */
const NOBLE_TABLE_JIA_WU_GENG: Record<HeavenlyStem, { day: EarthlyBranch; night: EarthlyBranch }> = {
  甲: { day: "丑", night: "未" },
  戊: { day: "丑", night: "未" },
  庚: { day: "丑", night: "未" },
  乙: { day: "子", night: "申" },
  己: { day: "子", night: "申" },
  丙: { day: "亥", night: "酉" },
  丁: { day: "亥", night: "酉" },
  壬: { day: "巳", night: "卯" },
  癸: { day: "巳", night: "卯" },
  辛: { day: "午", night: "寅" },
};

/** 《壬归》/宋传古法口诀：甲羊戊庚牛，乙己鼠猴乡，丙丁猪鸡位，壬兔癸蛇游，六辛逢马虎 */
const NOBLE_TABLE_JIA_YANG_WU_GENG: Record<HeavenlyStem, { day: EarthlyBranch; night: EarthlyBranch }> = {
  甲: { day: "未", night: "丑" },
  戊: { day: "丑", night: "未" },
  庚: { day: "丑", night: "未" },
  乙: { day: "子", night: "申" },
  己: { day: "子", night: "申" },
  丙: { day: "亥", night: "酉" },
  丁: { day: "亥", night: "酉" },
  壬: { day: "卯", night: "巳" },
  癸: { day: "巳", night: "卯" },
  辛: { day: "午", night: "寅" },
};

export function stemIndex(stem: HeavenlyStem): number {
  return HEAVENLY_STEMS.indexOf(stem);
}

export function branchIndex(branch: EarthlyBranch): number {
  return EARTHLY_BRANCHES.indexOf(branch);
}

export function elementProduces(a: FiveElement, b: FiveElement): boolean {
  return (
    (a === "木" && b === "火") ||
    (a === "火" && b === "土") ||
    (a === "土" && b === "金") ||
    (a === "金" && b === "水") ||
    (a === "水" && b === "木")
  );
}

export function elementOvercomes(a: FiveElement, b: FiveElement): boolean {
  return (
    (a === "木" && b === "土") ||
    (a === "土" && b === "水") ||
    (a === "水" && b === "火") ||
    (a === "火" && b === "金") ||
    (a === "金" && b === "木")
  );
}

export function computeSixRelative(dayStemElement: FiveElement, targetElement: FiveElement): SixRelative {
  if (dayStemElement === targetElement) return "兄弟";
  if (elementProduces(dayStemElement, targetElement)) return "子孙";
  if (elementOvercomes(dayStemElement, targetElement)) return "妻财";
  if (elementOvercomes(targetElement, dayStemElement)) return "官鬼";
  return "父母";
}

export function clashBranch(b: EarthlyBranch): EarthlyBranch {
  return EARTHLY_BRANCHES[(branchIndex(b) + 6) % 12]!;
}

export function sixHarmonyBranch(b: EarthlyBranch): EarthlyBranch {
  const map: Record<EarthlyBranch, EarthlyBranch> = {
    子: "丑", 丑: "子", 寅: "亥", 亥: "寅", 卯: "戌", 戌: "卯",
    辰: "酉", 酉: "辰", 巳: "申", 申: "巳", 午: "未", 未: "午",
  };
  return map[b];
}

export function stemCombinePartner(s: HeavenlyStem): HeavenlyStem {
  return HEAVENLY_STEMS[(stemIndex(s) + 5) % 10]!;
}

export function punishBranch(b: EarthlyBranch): EarthlyBranch {
  const map: Record<EarthlyBranch, EarthlyBranch> = {
    寅: "巳", 巳: "申", 申: "寅",
    丑: "戌", 戌: "未", 未: "丑",
    子: "卯", 卯: "子",
    辰: "辰", 午: "午", 酉: "酉", 亥: "亥",
  };
  return map[b];
}

export function computeYiMa(branch: EarthlyBranch): EarthlyBranch {
  if (branch === "申" || branch === "子" || branch === "辰") return "寅";
  if (branch === "寅" || branch === "午" || branch === "戌") return "申";
  if (branch === "巳" || branch === "酉" || branch === "丑") return "亥";
  return "巳";
}

export function nextTrineBranch(branch: EarthlyBranch): EarthlyBranch {
  return EARTHLY_BRANCHES[(branchIndex(branch) + 4) % 12]!;
}

export function isDefaultDaytimeBranch(zhanShi: EarthlyBranch): boolean {
  const idx = branchIndex(zhanShi);
  return idx >= 3 && idx <= 8;
}

export function computeSolarEclipticLongitude(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): number {
  const utcMs = Date.UTC(year, month - 1, day, hour - 8, minute, second);
  const jd = utcMs / 86_400_000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparent = trueLong - 0.00569 - 0.00478 * Math.sin((omega * Math.PI) / 180);
  return ((apparent % 360) + 360) % 360;
}

const ECLIPTIC_SECTOR_TO_YUEJIANG: readonly EarthlyBranch[] = [
  "戌", "酉", "申", "未", "午", "巳", "辰", "卯", "寅", "丑", "子", "亥",
];

export function resolveYueJiang(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  mode: DaliurenYueJiangMode;
  override?: EarthlyBranch;
}): {
  yueJiang: EarthlyBranch;
  yueJiangName: MonthGeneralName;
  detail: string;
} {
  if (params.override) {
    return {
      yueJiang: params.override,
      yueJiangName: MONTH_GENERAL_NAMES[params.override],
      detail: "手动指定月将：" + params.override + "（" + MONTH_GENERAL_NAMES[params.override] + "）",
    };
  }
  const solar = Solar.fromYmdHms(
    params.year,
    params.month,
    params.day,
    params.hour,
    params.minute,
    params.second,
  );
  const lunar = solar.getLunar();
  if (params.mode === "solar_longitude") {
    const lon = computeSolarEclipticLongitude(
      params.year,
      params.month,
      params.day,
      params.hour,
      params.minute,
      params.second,
    );
    const sector = Math.floor(lon / 30) % 12;
    const yj = ECLIPTIC_SECTOR_TO_YUEJIANG[sector]!;
    return {
      yueJiang: yj,
      yueJiangName: MONTH_GENERAL_NAMES[yj],
      detail: "太阳视黄经 " + lon.toFixed(2) + "° 过宫定将：" + yj + "（" + MONTH_GENERAL_NAMES[yj] + "）",
    };
  }
  const prevQi = lunar.getPrevQi(false);
  const nextQi = lunar.getNextQi(false);
  const qiName = prevQi ? prevQi.getName() : "春分";
  const qiTime = prevQi ? prevQi.getSolar().toYmdHms() : "";
  const nextName = nextQi ? nextQi.getName() : "";
  const nextTime = nextQi ? nextQi.getSolar().toYmdHms() : "";
  const yj = ZHONGQI_TO_YUEJIANG[qiName] ?? "戌";
  return {
    yueJiang: yj,
    yueJiangName: MONTH_GENERAL_NAMES[yj],
    detail:
      "中气换将：已交" +
      qiName +
      "（" +
      qiTime +
      "）用" +
      yj +
      "将" +
      MONTH_GENERAL_NAMES[yj] +
      (nextName ? "，未交" + nextName + "（" + nextTime + "）" : ""),
  };
}

export function heavenBranchAtEarth(
  earthBranch: EarthlyBranch,
  yueJiang: EarthlyBranch,
  zhanShi: EarthlyBranch,
): EarthlyBranch {
  const shift = (branchIndex(yueJiang) - branchIndex(zhanShi) + 12) % 12;
  return EARTHLY_BRANCHES[(branchIndex(earthBranch) + shift) % 12]!;
}

export function earthBranchUnderHeaven(
  heavenBranch: EarthlyBranch,
  yueJiang: EarthlyBranch,
  zhanShi: EarthlyBranch,
): EarthlyBranch {
  const shift = (branchIndex(yueJiang) - branchIndex(zhanShi) + 12) % 12;
  return EARTHLY_BRANCHES[(branchIndex(heavenBranch) - shift + 12) % 12]!;
}

export function computeXunAndDunGan(
  dayStem: HeavenlyStem,
  dayBranch: EarthlyBranch,
): {
  xunName: string;
  xunShou: HeavenlyStem;
  xunShouBranch: EarthlyBranch;
  xunKong: [EarthlyBranch, EarthlyBranch];
  dunGanByBranch: Record<EarthlyBranch, HeavenlyStem | null>;
} {
  const sIdx = stemIndex(dayStem);
  const bIdx = branchIndex(dayBranch);
  const xunStartBranchIdx = (bIdx - sIdx + 12) % 12;
  const xunShouBranch = EARTHLY_BRANCHES[xunStartBranchIdx]!;
  const xunKong = computeXunKong(dayStem, dayBranch);

  // 旬遁干与五鼠遁：大六壬课传配干以日柱所在甲子旬遁干为正宗（甲子旬子起甲…戌亥空无干），
  // 同时提供 getWuShuDunStem(dayStem, branch) 供需要五鼠遁时干之处调用。
  const dunGanByBranch = {} as Record<EarthlyBranch, HeavenlyStem | null>;
  for (const b of EARTHLY_BRANCHES) {
    dunGanByBranch[b] = null;
  }
  for (let i = 0; i < 10; i++) {
    const branch = EARTHLY_BRANCHES[(xunStartBranchIdx + i) % 12]!;
    dunGanByBranch[branch] = HEAVENLY_STEMS[i]!;
  }

  return {
    xunName: "甲" + xunShouBranch + "旬",
    xunShou: "甲",
    xunShouBranch,
    xunKong,
    dunGanByBranch,
  };
}

/** 五鼠遁起时干（甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸何方发，壬子是真途） */
export function computeWuShuDunStem(dayStem: HeavenlyStem, branch: EarthlyBranch): HeavenlyStem {
  const startStemIdx = ((stemIndex(dayStem) % 5) * 2) % 10;
  return HEAVENLY_STEMS[(startStemIdx + branchIndex(branch)) % 10]!;
}

export function buildHeavenlyGeneralsMap(params: {
  dayStem: HeavenlyStem;
  zhanShi: EarthlyBranch;
  yueJiang: EarthlyBranch;
  nobleRule: DaliurenNobleRule;
  isDayNobleOverride?: boolean;
}): {
  isDayNoble: boolean;
  nobleHeavenBranch: EarthlyBranch;
  nobleEarthBranch: EarthlyBranch;
  nobleDirection: "顺行" | "逆行";
  generalByHeavenBranch: Record<EarthlyBranch, HeavenlyGeneralName>;
} {
  const isDayNoble =
    params.isDayNobleOverride !== undefined
      ? params.isDayNobleOverride
      : isDefaultDaytimeBranch(params.zhanShi);

  const table =
    params.nobleRule === "jia_yang_wu_geng"
      ? NOBLE_TABLE_JIA_YANG_WU_GENG
      : NOBLE_TABLE_JIA_WU_GENG;

  const entry = table[params.dayStem];
  const nobleHeavenBranch = isDayNoble ? entry.day : entry.night;
  const nobleEarthBranch = earthBranchUnderHeaven(
    nobleHeavenBranch,
    params.yueJiang,
    params.zhanShi,
  );

  const earthIdx = branchIndex(nobleEarthBranch);
  const isClockwise = earthIdx === 11 || (earthIdx >= 0 && earthIdx <= 4);
  const nobleDirection: "顺行" | "逆行" = isClockwise ? "顺行" : "逆行";

  const generalByHeavenBranch = {} as Record<EarthlyBranch, HeavenlyGeneralName>;
  const nobleHeavenIdx = branchIndex(nobleHeavenBranch);

  for (let offset = 0; offset < 12; offset++) {
    const hIdx = isClockwise
      ? (nobleHeavenIdx + offset) % 12
      : (nobleHeavenIdx - offset + 12) % 12;
    const hb = EARTHLY_BRANCHES[hIdx]!;
    generalByHeavenBranch[hb] = HEAVENLY_GENERALS_ORDER[offset]!;
  }

  return {
    isDayNoble,
    nobleHeavenBranch,
    nobleEarthBranch,
    nobleDirection,
    generalByHeavenBranch,
  };
}

export const HOSTED_STEMS_BY_EARTH_BRANCH: Record<EarthlyBranch, HeavenlyStem[]> = (() => {
  const map = {} as Record<EarthlyBranch, HeavenlyStem[]>;
  for (const b of EARTHLY_BRANCHES) map[b] = [];
  for (const s of HEAVENLY_STEMS) {
    map[DAY_STEM_JI_GONG[s]].push(s);
  }
  return map;
})();

export function buildPalacesAndFourLessons(params: {
  fourPillars: FourPillarsInfo;
  yueJiang: EarthlyBranch;
  zhanShi: EarthlyBranch;
  dunGanByBranch: Record<EarthlyBranch, HeavenlyStem | null>;
  generalByHeavenBranch: Record<EarthlyBranch, HeavenlyGeneralName>;
}): {
  palaces: DaliurenPalaceCell[];
  fourLessons: [
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
    DaliurenLessonItem,
  ];
} {
  const { fourPillars, yueJiang, zhanShi, dunGanByBranch, generalByHeavenBranch } = params;
  const dayStem = fourPillars.dayStem;
  const dayBranch = fourPillars.dayBranch;
  const dayElem = STEM_ELEMENTS[dayStem];
  const monthBranch = fourPillars.monthBranch;
  const [kongA, kongB] = fourPillars.xunKong;

  const palaces: DaliurenPalaceCell[] = EARTHLY_BRANCHES.map((eb) => {
    const hb = heavenBranchAtEarth(eb, yueJiang, zhanShi);
    const hElem = BRANCH_ELEMENTS[hb];
    const gen = generalByHeavenBranch[hb];
    const genMeta = HEAVENLY_GENERAL_META[gen];
    const monthStrength: MonthStrength = computeMonthStrength(monthBranch, hElem);

    return {
      earthBranch: eb,
      earthElement: BRANCH_ELEMENTS[eb],
      heavenBranch: hb,
      heavenElement: hElem,
      monthGeneralName: MONTH_GENERAL_NAMES[hb],
      general: gen,
      generalShort: genMeta.short,
      generalElement: genMeta.element,
      generalAuspice: genMeta.auspice,
      dunStem: dunGanByBranch[hb],
      isHeavenXunKong: hb === kongA || hb === kongB,
      isEarthXunKong: eb === kongA || eb === kongB,
      monthStrength,
      relativeToDay: computeSixRelative(dayElem, hElem),
      hostedDayStems: [...HOSTED_STEMS_BY_EARTH_BRANCH[eb]],
      shenSha: [],
    };
  });

  function evaluateLessonRelation(
    topElem: FiveElement,
    bottomElem: FiveElement,
  ): DaliurenLessonItem["relation"] {
    if (elementOvercomes(bottomElem, topElem)) return "下贼上";
    if (elementOvercomes(topElem, bottomElem)) return "上克下";
    if (elementProduces(bottomElem, topElem)) return "下生上";
    if (elementProduces(topElem, bottomElem)) return "上生下";
    return "比和";
  }

  function makeLesson(
    index: 1 | 2 | 3 | 4,
    label: DaliurenLessonItem["label"],
    bottomLabel: HeavenlyStem | EarthlyBranch,
    bottomElement: FiveElement,
    earthPalace: EarthlyBranch,
  ): DaliurenLessonItem {
    const topBranch = heavenBranchAtEarth(earthPalace, yueJiang, zhanShi);
    const topElement = BRANCH_ELEMENTS[topBranch];
    const general = generalByHeavenBranch[topBranch];
    return {
      index,
      label,
      topBranch,
      topElement,
      bottomLabel,
      bottomElement,
      earthPalace,
      general,
      generalShort: HEAVENLY_GENERAL_META[general].short,
      dunStem: dunGanByBranch[topBranch],
      isXunKong: topBranch === kongA || topBranch === kongB,
      relativeToDay: computeSixRelative(dayElem, topElement),
      relation: evaluateLessonRelation(topElement, bottomElement),
    };
  }

  const jiGong = DAY_STEM_JI_GONG[dayStem];
  const l1 = makeLesson(1, "一课(干阳)", dayStem, dayElem, jiGong);
  const l2 = makeLesson(2, "二课(干阴)", l1.topBranch, l1.topElement, l1.topBranch);
  const l3 = makeLesson(3, "三课(支阳)", dayBranch, BRANCH_ELEMENTS[dayBranch], dayBranch);
  const l4 = makeLesson(4, "四课(支阴)", l3.topBranch, l3.topElement, l3.topBranch);

  return {
    palaces,
    fourLessons: [l1, l2, l3, l4],
  };
}

export function parseGanZhiPillar(
  raw: string,
  fieldLabel = "干支",
): {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  pillar: string;
} {
  const trimmed = raw.trim();
  if (trimmed.length !== 2) {
    throw new Error(fieldLabel + " \"" + raw + "\" 格式无效：应为 2 字六十甲子干支（如 \"甲子\"）");
  }
  const stem = trimmed[0] as HeavenlyStem;
  const branch = trimmed[1] as EarthlyBranch;
  const sIdx = stemIndex(stem);
  const bIdx = branchIndex(branch);
  if (sIdx < 0 || bIdx < 0) {
    throw new Error(fieldLabel + " \"" + raw + "\" 含非法天干或地支");
  }
  if (sIdx % 2 !== bIdx % 2) {
    throw new Error(fieldLabel + " \"" + raw + "\" 阴阳失配，不在六十甲子之列");
  }
  return { stem, branch, pillar: stem + branch };
}

export function computeNianMing(params: {
  birthYear: number;
  birthSolarDate?: string;
  gender: Gender;
  castYear: number;
  castYearStem: HeavenlyStem;
  castYearBranch: EarthlyBranch;
  yueJiang: EarthlyBranch;
  zhanShi: EarthlyBranch;
  generalByHeavenBranch: Record<EarthlyBranch, HeavenlyGeneralName>;
}): DaliurenNianMingInfo {
  const {
    birthYear,
    birthSolarDate,
    gender,
    yueJiang,
    zhanShi,
    generalByHeavenBranch,
  } = params;

  let benMingStem: HeavenlyStem;
  let benMingBranch: EarthlyBranch;
  let effectiveBirthTaiSuiYear = birthYear;

  if (birthSolarDate && /^\d{4}-\d{1,2}-\d{1,2}$/.test(birthSolarDate.trim())) {
    const parts = birthSolarDate.trim().split("-").map(Number);
    const solar = Solar.fromYmdHms(parts[0]!, parts[1]!, parts[2]!, 12, 0, 0);
    const ec = solar.getLunar().getEightChar();
    benMingStem = ec.getYearGan() as HeavenlyStem;
    benMingBranch = ec.getYearZhi() as EarthlyBranch;
    const stdStemIdx = ((parts[0]! - 4) % 10 + 10) % 10;
    if (stemIndex(benMingStem) !== stdStemIdx) {
      effectiveBirthTaiSuiYear = parts[0]! - 1;
    } else {
      effectiveBirthTaiSuiYear = parts[0]!;
    }
  } else {
    const sIdx = ((birthYear - 4) % 10 + 10) % 10;
    const bIdx = ((birthYear - 4) % 12 + 12) % 12;
    benMingStem = HEAVENLY_STEMS[sIdx]!;
    benMingBranch = EARTHLY_BRANCHES[bIdx]!;
  }

  let effectiveCastTaiSuiYear = params.castYear;
  const castStdStemIdx = ((params.castYear - 4) % 10 + 10) % 10;
  if (stemIndex(params.castYearStem) === ((castStdStemIdx - 1 + 10) % 10)) {
    effectiveCastTaiSuiYear = params.castYear - 1;
  } else if (stemIndex(params.castYearStem) === ((castStdStemIdx + 1) % 10)) {
    effectiveCastTaiSuiYear = params.castYear + 1;
  }

  const nominalAge = Math.max(1, effectiveCastTaiSuiYear - effectiveBirthTaiSuiYear + 1);
  const offset = nominalAge - 1;
  const jiaZiIdx =
    gender === "male"
      ? (2 + offset) % 60
      : (((8 - (offset % 60)) % 60) + 60) % 60;

  const xingNianStem = HEAVENLY_STEMS[jiaZiIdx % 10]!;
  const xingNianBranch = EARTHLY_BRANCHES[jiaZiIdx % 12]!;

  const benMingTopBranch = heavenBranchAtEarth(benMingBranch, yueJiang, zhanShi);
  const xingNianTopBranch = heavenBranchAtEarth(xingNianBranch, yueJiang, zhanShi);

  return {
    birthYear: effectiveBirthTaiSuiYear,
    gender,
    genderLabel: gender === "male" ? "男（乾造）" : "女（坤造）",
    nominalAge,
    benMingStemBranch: benMingStem + benMingBranch,
    benMingBranch,
    benMingTopBranch,
    benMingTopGeneral: generalByHeavenBranch[benMingTopBranch],
    xingNianStemBranch: xingNianStem + xingNianBranch,
    xingNianBranch,
    xingNianTopBranch,
    xingNianTopGeneral: generalByHeavenBranch[xingNianTopBranch],
  };
}
