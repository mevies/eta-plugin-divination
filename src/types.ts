/**
 * Frozen Core Data Contracts for eta-plugin-divination.
 * Shared across deterministic engines (M1), persistence/renderers/MCP server (M2), and skills (M3).
 */

export type HeavenlyStem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
export type EarthlyBranch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";
export type FiveElement = "木" | "火" | "土" | "金" | "水";
export type YinYang = "阳" | "阴";

export type Gender = "male" | "female";
export type ZiHourMode = "split" | "next_day";
export type ZiweiAlgorithm = "default" | "zhongzhou";

/**
 * Leap month handling mode for ZiWei DouShu:
 * - "split_mid": days 1..15 count as current month, days 16..30 advance to next month (iztro fixLeap=true default)
 * - "current": whole leap month counts as current month (iztro fixLeap=false)
 * - "next_month": whole leap month counts as next lunar month
 */
export type LeapMonthMode = "split_mid" | "current" | "next_month";

export interface DivinationPluginConfig {
  pluginRoot: string;
  pluginDataDir: string;
  defaultBirthDate?: string;
  defaultBirthTime?: string;
  defaultGender: Gender;
  defaultLongitude: number;
  useTrueSolarTime: boolean;
  ziHourMode: ZiHourMode;
  ziweiAlgorithm: ZiweiAlgorithm;
}

// ============================================================================
// 1. True Solar Time & Calendar Contracts (src/engines/solar-time.ts)
// ============================================================================

export interface ClockDateTimeInput {
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM or HH:MM:SS (24-hour clock) */
  time: string;
  /** Geographic longitude in degrees (East positive, range [-180, 180], default 120) */
  longitude?: number;
  /** Standard meridian for the clock timezone in degrees (default 120 for UTC+8) */
  standardMeridian?: number;
  /** Enable True Solar Time correction (longitude + Equation of Time), default true */
  useTrueSolarTime?: boolean;
  /** Early/Late Zi hour boundary rule (23:00-23:59), default "split" */
  ziHourMode?: ZiHourMode;
}

export interface TrueSolarTimeResult {
  /** Original clock date YYYY-MM-DD */
  clockDate: string;
  /** Original clock time HH:MM:SS */
  clockTime: string;
  /** Longitude used for calculation */
  longitude: number;
  /** Standard meridian used for calculation (120 for UTC+8) */
  standardMeridian: number;
  /** Whether True Solar Time correction was applied */
  useTrueSolarTime: boolean;
  /** Zi hour mode applied */
  ziHourMode: ZiHourMode;
  /** Mean solar time offset from longitude in minutes: (lon - meridian) * 4 */
  longitudeOffsetMinutes: number;
  /** Spencer / NOAA Equation of Time in minutes (apparent minus mean solar time) */
  equationOfTimeMinutes: number;
  /** Total correction applied in minutes (0 when useTrueSolarTime is false) */
  totalOffsetMinutes: number;
  /** Corrected true solar civil date YYYY-MM-DD (before next_day 23:00 roll) */
  trueSolarDate: string;
  /** Corrected true solar time HH:MM:SS */
  trueSolarTime: string;
  /** Effective solar date YYYY-MM-DD for Pillar / Astrolabe day calculation (advances +1 day if 23:00-23:59 and ziHourMode === "next_day") */
  effectiveSolarDate: string;
  /** Day shift between clockDate and trueSolarDate (-1, 0, +1) */
  civilDayDelta: number;
  /** True when corrected time falls in 23:00:00 - 23:59:59 */
  isLateZi: boolean;
  /** True when corrected time falls in 00:00:00 - 00:59:59 */
  isEarlyZi: boolean;
  /** Earthly branch of the double-hour (子..亥) */
  hourBranch: EarthlyBranch;
  /** Traditional Chinese double-hour label (早子时, 丑时, ..., 亥时, 晚子时) */
  chineseHourName: string;
  /**
   * iztro-compatible timeIndex (0..12):
   * - 0: 早子时 (00:00-00:59, or 23:00-23:59 rolled to next day when ziHourMode === "next_day")
   * - 1..11: 丑时(01:00-02:59) .. 亥时(21:00-22:59)
   * - 12: 晚子时 (23:00-23:59 when ziHourMode === "split")
   */
  iztroTimeIndex: number;
  /** Corrected components on trueSolarDate / trueSolarTime */
  trueSolarComponents: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  };
}

// ============================================================================
// 2. LiuYao Jingfang Najia Contracts (src/engines/liuyao/*)
// ============================================================================

export type LiuyaoCastMethod = "coin_random" | "manual_lines" | "numbers" | "datetime";

/**
 * Raw Yao value:
 * - 6: 老阴 (Old Yin, moving -> Yang, "×")
 * - 7: 少阳 (Young Yang, static, "━")
 * - 8: 少阴 (Young Yin, static, "╍")
 * - 9: 老阳 (Old Yang, moving -> Yin, "○")
 */
export type YaoValue = 6 | 7 | 8 | 9;
export type BinaryBit = 0 | 1; // 1 = Yang, 0 = Yin

export type TrigramName = "乾" | "兑" | "离" | "震" | "巽" | "坎" | "艮" | "坤";
export type PalaceGeneration =
  | "本宫"
  | "一世"
  | "二世"
  | "三世"
  | "四世"
  | "五世"
  | "游魂"
  | "归魂";

export type SixRelative = "父母" | "兄弟" | "子孙" | "妻财" | "官鬼";
export type SixSpirit = "青龙" | "朱雀" | "勾陈" | "腾蛇" | "白虎" | "玄武";
export type MonthStrength = "旺" | "相" | "休" | "囚" | "死";

export interface FourPillarsInfo {
  year: string;
  yearStem: HeavenlyStem;
  yearBranch: EarthlyBranch;
  month: string;
  monthStem: HeavenlyStem;
  monthBranch: EarthlyBranch;
  day: string;
  dayStem: HeavenlyStem;
  dayBranch: EarthlyBranch;
  hour: string;
  hourStem: HeavenlyStem;
  hourBranch: EarthlyBranch;
  /** Two empty branches of the Day Pillar's 10-day cycle (旬空), e.g. ["寅", "卯"] */
  xunKong: [EarthlyBranch, EarthlyBranch];
  /** Previous / current solar term (节气) governing the month pillar */
  prevJieQi: string;
  prevJieQiTime?: string;
  nextJieQi: string;
  nextJieQiTime?: string;
  lunarDateText: string;
  solarDateText: string;
}

export interface CastRawResult {
  method: LiuyaoCastMethod;
  /** Length 6, bottom (初爻, index 0) to top (上爻, index 5) */
  lines: [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue];
  /** 1-based moving line positions, e.g. [2, 5] */
  movingPositions: number[];
  /** Audit details of how the lines were derived (numbers remainder, lunar sum, coin tosses, etc.) */
  castDetail: string;
}

export interface HexagramMeta {
  /** King Wen sequence number (1..64) */
  kingWenNumber: number;
  /** Short name, e.g. "乾" or "大有" */
  name: string;
  /** Full traditional title, e.g. "乾为天" or "火天大有" */
  fullName: string;
  /** Concise classical judgment text (卦辞摘要) */
  judgment: string;
  /** Canonical 《周易·大象传》 text for this hexagram */
  greatImage: string;
  /** Bottom-to-top binary string, e.g. "111111" for 乾, "100000" for 复 */
  binary: string;
  lowerTrigram: TrigramName;
  upperTrigram: TrigramName;
  /** Jingfang 8-Palace house (八宫归属) */
  palace: TrigramName;
  /** Five element of the Jingfang palace */
  palaceElement: FiveElement;
  /** Generation within the palace (本宫/一世..五世/游魂/归魂) */
  generation: PalaceGeneration;
  /** 1-based World line position (世爻: 1..6) */
  shiPosition: number;
  /** 1-based Response line position (应爻: 1..6) */
  yingPosition: number;
  isSixClash: boolean;
  isSixHarmony: boolean;
  isYouHun: boolean;
  isGuiHun: boolean;
}

export interface FuShenInfo {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemBranch: string;
  element: FiveElement;
  relative: SixRelative;
  /** Source pure-palace hexagram name, e.g. "乾为天" */
  sourceHexagram: string;
  /** Pre-computed relation between Flying line (飞神) and Hidden line (伏神), e.g. "飞生伏" | "飞克伏" | "伏生飞" | "伏克飞" | "飞伏比和" */
  flyHiddenRelation: "飞生伏" | "飞克伏" | "伏生飞" | "伏克飞" | "飞伏比和";
}

export interface ChangedYaoInfo {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemBranch: string;
  element: FiveElement;
  /** Six Relative always evaluated against the PRIMARY hexagram's palace element */
  relative: SixRelative;
  isXunKong: boolean;
  isMonthBroken: boolean;
  isDayClash: boolean;
}

export interface LineRelations {
  monthStrength: MonthStrength;
  isMonthBroken: boolean;
  isMonthHarmony: boolean;
  dayEffect: "日生" | "日克" | "日扶" | "泄气" | "耗气";
  isDayClash: boolean;
  isDayHarmony: boolean;
  /** 暗动: static line that is strong/supported and clashed by Day Branch */
  isDarkMove: boolean;
  /** 日破: static line that is weak/exhausted and clashed by Day Branch */
  isDayBroken: boolean;
  isXunKong: boolean;
  /** Empty status hint: "不空" | "假空（动空/旺空待冲填实）" | "真空（休囚静空）" */
  xunKongStatus: "不空" | "假空" | "真空";
  /** Moving->Changed relation tags when the line is moving */
  movingRelations: string[];
  isReturnProduce: boolean;
  isReturnOvercome: boolean;
  isAdvanceGod: boolean;
  isRetreatGod: boolean;
  isIntoTomb: boolean;
  isIntoExtinction: boolean;
  isFanYin: boolean;
  isFuYin: boolean;
}


export interface LiuyaoLineDetail {
  /** 1-based line position (1=初爻 .. 6=上爻) */
  position: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classical position label: "初爻".."上爻" */
  positionLabel: string;
  rawValue: YaoValue;
  yinYang: YinYang;
  isMoving: boolean;
  /** Symbol: "○" (9), "×" (6), "━━━━━" (7), "━━ ━━" (8) */
  mark: "○" | "×" | "—" | "--";
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemBranch: string;
  element: FiveElement;
  relative: SixRelative;
  spirit: SixSpirit;
  isShi: boolean;
  isYing: boolean;
  fuShen?: FuShenInfo;
  changed?: ChangedYaoInfo;
  relations: LineRelations;
  /** Canonical 《周易》 line text (爻辞, e.g. "初九：潜龙勿用。") */
  yaoCi: string;
  /** Concise human/LLM-readable summary tags for this line (e.g. ["世", "暗动", "旬空(假空)", "化回头生"]) */
  tags: string[];
}

export interface LiuyaoClassicalNote {
  /** Authoritative classical book & chapter attribution */
  source: string;
  /** Exact classical quote */
  quote: string;
  /** Deterministic board condition that triggered this note */
  trigger: string;
}

export interface LiuyaoCastInput {
  question: string;
  method?: LiuyaoCastMethod;
  /** Required when method === "manual_lines", length 6 from bottom to top (6|7|8|9) */
  lines?: number[];
  /** Required when method === "numbers", 2 or 3 positive integers */
  numbers?: number[];
  /** ISO 8601 or "YYYY-MM-DD HH:MM[:SS]" string; defaults to current system time */
  castTime?: string;
  /** Optional longitude for true solar time pillar calculation */
  longitude?: number;
  useTrueSolarTime?: boolean;
  ziHourMode?: ZiHourMode;
}

export interface LiuyaoChartResult {
  question: string;
  castTimeIso: string;
  solarTime?: TrueSolarTimeResult;
  method: LiuyaoCastMethod;
  castDetail: string;
  fourPillars: FourPillarsInfo;
  primaryHexagram: HexagramMeta;
  changedHexagram?: HexagramMeta;
  movingPositions: number[];
  /** Hexagram-level interaction flags (e.g. 卦变反吟, 卦变伏吟, 六冲变六合) */
  hexagramTags: string[];
  /** Missing six relatives in the primary hexagram */
  missingRelatives: SixRelative[];
  /** Deterministically triggered classical scriptures & piths (《周易》/《黄金策》/《卜筮正宗》/《增删卜易》) */
  classicalNotes: LiuyaoClassicalNote[];
  /** Length 6, index 0 is 初爻 (position 1), index 5 is 上爻 (position 6) */
  lines: [
    LiuyaoLineDetail,
    LiuyaoLineDetail,
    LiuyaoLineDetail,
    LiuyaoLineDetail,
    LiuyaoLineDetail,
    LiuyaoLineDetail,
  ];
}

// ============================================================================
// 3. ZiWei DouShu & Transit Focus Contracts (src/engines/ziwei/*)
// ============================================================================

export type ZiweiTransitScope = "natal" | "yearly" | "monthly" | "daily" | "hourly";
export type MutagenType = "禄" | "权" | "科" | "忌";

export interface ZiweiBirthInput {
  /** Person display name */
  name?: string;
  /** Calendar type, defaults to "solar" */
  calendarType?: "solar" | "lunar";
  /** Solar date "YYYY-MM-DD" (required when calendarType is "solar" or omitted) */
  solarDate?: string;
  /** Lunar date "YYYY-MM-DD" (required when calendarType is "lunar") */
  lunarDate?: string;
  /** Whether the lunar birth month is a leap month (only used when calendarType === "lunar") */
  isLeapMonth?: boolean;
  /** Leap month handling strategy (default "split_mid") */
  leapMonthMode?: LeapMonthMode;
  /** Birth clock time "HH:MM" or "HH:MM:SS" */
  time: string;
  gender: Gender;
  /** Geographic longitude (default from plugin config, 120) */
  longitude?: number;
  useTrueSolarTime?: boolean;
  ziHourMode?: ZiHourMode;
  algorithm?: ZiweiAlgorithm;
}

export interface ZiweiChartInput {
  birth: ZiweiBirthInput;
  /** Target date/datetime for transit calculation: "YYYY-MM-DD" or "YYYY-MM-DD HH:MM", default now */
  targetDate?: string;
  /** Transit focus level, default "daily" */
  scope?: ZiweiTransitScope;
}

export interface ZiweiStarInfo {
  name: string;
  type: string;
  brightness?: string;
  /** Natal mutagen ("禄" | "权" | "科" | "忌") if any */
  natalMutagen?: MutagenType;
}

export interface ZiweiPalaceInfo {
  /** 0..11 fixed index in iztro (0=寅, 1=卯, ..., 11=丑) */
  index: number;
  /** Palace name (命宫, 兄弟, 夫妻, 子女, 财帛, 疾厄, 迁移, 仆役, 官禄, 田宅, 福德, 父母) */
  name: string;
  heavenlyStem: HeavenlyStem;
  earthlyBranch: EarthlyBranch;
  stemBranch: string;
  isBodyPalace: boolean;
  isOriginalPalace: boolean;
  majorStars: ZiweiStarInfo[];
  minorStars: ZiweiStarInfo[];
  adjectiveStars: ZiweiStarInfo[];
  changsheng12: string;
  boshi12: string;
  jiangqian12: string;
  suiqian12: string;
  decadalRange: [number, number];
  ages: number[];
}

export interface ZiweiMutagenStarHit {
  mutagen: MutagenType;
  starName: string;
  /** Index of the natal palace (0..11) where this star sits */
  palaceIndex: number;
  earthlyBranch: EarthlyBranch;
  natalPalaceName: string;
  decadalPalaceName?: string;
  yearlyPalaceName?: string;
  monthlyPalaceName?: string;
  dailyPalaceName?: string;
  hourlyPalaceName?: string;
  oppositePalaceIndex: number;
  oppositeNatalPalaceName: string;
}

export interface ZiweiTransitLayer {
  layer: "decadal" | "yearly" | "monthly" | "daily" | "hourly";
  label: string;
  /** Index of the palace (0..11) acting as this layer's 命宫 */
  soulPalaceIndex: number;
  soulEarthlyBranch: EarthlyBranch;
  /** Which natal palace this layer's 命宫 overlaps with */
  natalPalaceAtSoul: string;
  heavenlyStem: HeavenlyStem;
  earthlyBranch: EarthlyBranch;
  /** 12 palace names rotated for this transit layer (indexed 0..11 matching natal palace indices) */
  palaceNames: string[];
  /** Four mutagens [化禄, 化权, 化科, 化忌] with full palace overlap mapping */
  mutagens: ZiweiMutagenStarHit[];
  /** Active transit stars (流曜) per palace index */
  transitStarsByPalace: Record<number, string[]>;
}

export interface SurroundedPalacesSummary {
  scope: ZiweiTransitScope;
  scopeLabel: string;
  target: PalaceDigest;
  opposite: PalaceDigest;
  wealth: PalaceDigest;
  career: PalaceDigest;
}

export interface PalaceDigest {
  role: "本宫(命)" | "对宫(迁)" | "三合(财)" | "三合(官)";
  palaceIndex: number;
  earthlyBranch: EarthlyBranch;
  stemBranch: string;
  natalPalaceName: string;
  scopePalaceName: string;
  /** Whether empty of major stars (空宫借对宫) */
  isEmptyMajor: boolean;
  majorStarsText: string[];
  borrowedOppositeMajorStars?: string[];
  minorAndShaStars: string[];
  activeMutagens: string[];
}

export interface MutagenChainItem {
  sourceLayer: "natal" | "decadal" | "yearly" | "monthly" | "daily" | "hourly";
  sourceLabel: string;
  heavenlyStem: HeavenlyStem;
  mutagen: MutagenType;
  starName: string;
  palaceIndex: number;
  earthlyBranch: EarthlyBranch;
  natalPalaceName: string;
  scopePalaceName: string;
  oppositeNatalPalaceName: string;
  /** True when the palace's own stem triggers a mutagen on a star inside the same palace (本宫自化) */
  isSelfMutagen: boolean;
  /** True when the palace's own stem triggers a mutagen into its opposite palace (飞入对宫) */
  fliesToOpposite: boolean;
  /** Formatted deterministic summary line for LLM consumption */
  narrative: string;
}

export interface ZiweiPatternHit {
  code: string;
  name: string;
  category: "auspicious" | "cautionary" | "structural";
  palacesInvolved: string[];
  evidence: string;
  /** Classical 《紫微斗数全书》 chapter attribution */
  classicalSource?: string;
  /** Classical 《紫微斗数全书》 verse quote */
  classicalQuote?: string;
}

export interface ZiweiClassicalNote {
  /** Authoritative 《紫微斗数全书》 chapter attribution */
  source: string;
  /** Target star, pattern, or resonance hit */
  target: string;
  /** Exact classical verse quote */
  quote: string;
}

export interface ZiweiFocusSummary {
  scope: ZiweiTransitScope;
  targetDate: string;
  targetLunarDate: string;
  surrounded: SurroundedPalacesSummary;
  /** Trigger chains ordered from focused scope up to natal resonances */
  mutagenChains: MutagenChainItem[];
  /** Clash / resonance highlights (e.g. 双忌冲照、禄忌交战、叠禄) */
  keyAlerts: string[];
  /** Detected classical patterns */
  patterns: ZiweiPatternHit[];
  /** Deterministically extracted classical notes for focused soul stars, hit patterns, and mutagen resonances */
  classicalNotes: ZiweiClassicalNote[];
}

export interface ZiweiAstrolabeMeta {
  name: string;
  gender: Gender;
  genderLabel: "男（乾造）" | "女（坤造）";
  calendarType: "solar" | "lunar";
  inputDate: string;
  inputTime: string;
  isLeapMonthInput: boolean;
  leapMonthMode: LeapMonthMode;
  leapMonthAdjustedNote?: string;
  solarTime?: TrueSolarTimeResult;
  effectiveSolarDate: string;
  iztroTimeIndex: number;
  chineseHourName: string;
  timeRange: string;
  lunarDateText: string;
  chineseFourPillars: string;
  fiveElementsClass: string;
  soulStar: string;
  bodyStar: string;
  soulPalaceBranch: EarthlyBranch;
  bodyPalaceBranch: EarthlyBranch;
  zodiac: string;
  sign: string;
  algorithm: ZiweiAlgorithm;
}

export interface ZiweiChartResult {
  astrolabeMeta: ZiweiAstrolabeMeta;
  palaces: ZiweiPalaceInfo[];
  transit: {
    targetSolarDate: string;
    targetLunarDate: string;
    nominalAge: number;
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  };
  focusSummary: ZiweiFocusSummary;
}

// ============================================================================
// 4. Persistence & MCP Tool Output Contracts (Frozen for M2)
// ============================================================================

export interface DivinationProfile {
  id: string;
  name: string;
  calendarType?: "solar" | "lunar";
  solarDate?: string;
  lunarDate?: string;
  isLeapMonth?: boolean;
  leapMonthMode?: LeapMonthMode;
  time: string;
  gender: Gender;
  longitude?: number;
  city?: string;
  notes?: string;
  updatedAt: string;
}

export interface DivinationHistoryRecord {
  recordId: string;
  type: "liuyao" | "ziwei";
  createdAt: string;
  question?: string;
  profileId?: string;
  summary: string;
  payload: LiuyaoChartResult | ZiweiChartResult;
  feedback?: {
    recordedAt: string;
    content: string;
    outcome?: "accurate" | "partial" | "inaccurate" | "pending";
  };
}

export interface LiuyaoToolOutput extends LiuyaoChartResult {
  recordId?: string;
  plainTextBoard: string;
  widgetHtml: string;
  artifactWrittenTo?: string;
}

export interface ZiweiToolOutput extends ZiweiChartResult {
  recordId?: string;
  plainTextBoard: string;
  widgetHtml: string;
  artifactWrittenTo?: string;
}
