import type {
  BinaryBit,
  EarthlyBranch,
  FiveElement,
  FourPillarsInfo,
  HexagramMeta,
  MeihuaBodyStrength,
  MeihuaBodyUseInfo,
  MeihuaBookReference,
  MeihuaCastInput,
  MeihuaCastMethod,
  MeihuaChartResult,
  MeihuaClassicalNote,
  MeihuaLineDetail,
  MeihuaRelationItem,
  MeihuaRelationKind,
  MeihuaRelationLevel,
  MeihuaTrigramPosition,
  MeihuaTrigramRef,
  TrigramName,
  YaoValue,
  ZiHourMode,
} from "../../types";
import { parseFlexibleDateTime, resolveTrueSolarTime } from "../solar-time";
import { buildFourPillars } from "../liuyao";
import { castByDateTime, castByNumbers, XIANTIAN_TRIGRAMS } from "../liuyao/cast";
import { getZhouyiYaoCi } from "../liuyao/classics";
import {
  bitsToBinaryString,
  elementOvercomes,
  elementProduces,
  getHexagramByBinary,
  TRIGRAM_ELEMENT,
  TRIGRAM_NAME_TO_BITS,
} from "../liuyao/najia";
import type { CastRawResult } from "../../types";

const POSITION_LABELS = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"] as const;
const POSITION_NUMERALS = ["", "二", "三", "四", "五", ""] as const;
const TRIGRAM_NAMES: readonly TrigramName[] = ["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"];

const YAO_NUMBER: Record<TrigramName, number> = {
  乾: 1,
  兑: 2,
  离: 3,
  震: 4,
  巽: 5,
  坎: 6,
  艮: 7,
  坤: 8,
};

const METHOD_LABELS: Record<MeihuaCastMethod, string> = {
  time: "时间起卦（农历年支数+月+日取上卦，加时支数取下卦与动爻）",
  numbers: "数字起卦（先天数：上卦 a%8、下卦 b%8、动爻 (a+b)%6 或 c%6）",
  manual: "手动指定起卦（上卦、下卦与动爻）",
};

const SEASON_BY_BRANCH: Record<
  EarthlyBranch,
  {
    season: MeihuaBodyStrength["season"];
    states: Record<FiveElement, MeihuaBodyStrength["strength"]>;
    basis: string;
  }
> = {
  寅: { season: "春", states: { 木: "旺", 火: "相", 水: "休", 金: "囚", 土: "死" }, basis: "春（寅卯月）：木旺、火相、水休、金囚、土死" },
  卯: { season: "春", states: { 木: "旺", 火: "相", 水: "休", 金: "囚", 土: "死" }, basis: "春（寅卯月）：木旺、火相、水休、金囚、土死" },
  巳: { season: "夏", states: { 火: "旺", 土: "相", 木: "休", 水: "囚", 金: "死" }, basis: "夏（巳午月）：火旺、土相、木休、水囚、金死" },
  午: { season: "夏", states: { 火: "旺", 土: "相", 木: "休", 水: "囚", 金: "死" }, basis: "夏（巳午月）：火旺、土相、木休、水囚、金死" },
  申: { season: "秋", states: { 金: "旺", 水: "相", 土: "休", 火: "囚", 木: "死" }, basis: "秋（申酉月）：金旺、水相、土休、火囚、木死" },
  酉: { season: "秋", states: { 金: "旺", 水: "相", 土: "休", 火: "囚", 木: "死" }, basis: "秋（申酉月）：金旺、水相、土休、火囚、木死" },
  亥: { season: "冬", states: { 水: "旺", 木: "相", 金: "休", 土: "囚", 火: "死" }, basis: "冬（亥子月）：水旺、木相、金休、土囚、火死" },
  子: { season: "冬", states: { 水: "旺", 木: "相", 金: "休", 土: "囚", 火: "死" }, basis: "冬（亥子月）：水旺、木相、金休、土囚、火死" },
  辰: { season: "四季土", states: { 土: "旺", 金: "相", 火: "休", 木: "囚", 水: "死" }, basis: "四季月（辰戌丑未）：土旺、金相、火休、木囚、水死" },
  戌: { season: "四季土", states: { 土: "旺", 金: "相", 火: "休", 木: "囚", 水: "死" }, basis: "四季月（辰戌丑未）：土旺、金相、火休、木囚、水死" },
  丑: { season: "四季土", states: { 土: "旺", 金: "相", 火: "休", 木: "囚", 水: "死" }, basis: "四季月（辰戌丑未）：土旺、金相、火休、木囚、水死" },
  未: { season: "四季土", states: { 土: "旺", 金: "相", 火: "休", 木: "囚", 水: "死" }, basis: "四季月（辰戌丑未）：土旺、金相、火休、木囚、水死" },
};

const SCOPE_NOTICE =
  "本工具是「通行梅花体用排盘层」：时间/数字/手动起卦→本卦、互卦、变卦、体用生克、月令旺衰与《周易》卦爻辞，并附《皇极观物心易》体用、十应、三要原文索引。未实现该书独有的先天策数、后天轨数、元会运世、测字、外应自动采集；策数/轨数表 OCR 有残误且未经逐条校验，故不写入引擎。";

const READING_ORDER = [
  "先定问：一事一占，明确对象与时间范围；非疑不占、非义不占（《皇极观物心易》p84「观物存诚」）。",
  "看体用：以静卦为体、动卦为用；体为己身/所问主体，用为应事之端。先看本卦体用生克与体卦月令旺衰（体宜旺、宜受生）。",
  "看互变：互卦为事之中间，变卦为事之终验；互变生体为助，克体为阻，体生为泄耗，体克为费力而制。",
  "参卦象与卦辞：卦名、卦象、动爻爻辞与所问是否相应；『卦辞协卜』与『卦断拾遗』允许理盛处不拘体用。",
  "参十应三要：起卦当下的时间、方位、人物、动静、言语、声音、颜色等外应，与体卦生克；体用为骨架，十应三要才成全术。",
  "定应期与行动：应期从体用生克、旺衰、卦数、动静迟速与当下外应综合；不机械套公式，给出条件式判断与观察窗口。",
] as const;

function isTrigramName(v: unknown): v is TrigramName {
  return typeof v === "string" && (TRIGRAM_NAMES as readonly string[]).includes(v);
}

function trigramRef(position: MeihuaTrigramPosition, trigram: TrigramName): MeihuaTrigramRef {
  return {
    position,
    positionLabel: position === "upper" ? "上卦" : "下卦",
    trigram,
    element: TRIGRAM_ELEMENT[trigram],
    xiantianNumber: YAO_NUMBER[trigram],
  };
}

function relationKind(bodyEl: FiveElement, otherEl: FiveElement): MeihuaRelationKind {
  if (otherEl === bodyEl) return "比和";
  if (elementProduces(otherEl, bodyEl)) return "生体";
  if (elementProduces(bodyEl, otherEl)) return "体生";
  if (elementOvercomes(otherEl, bodyEl)) return "克体";
  return "体克";
}

const RELATION_LEVEL: Record<MeihuaRelationKind, MeihuaRelationLevel> = {
  生体: "吉",
  比和: "吉",
  体克: "偏吉",
  体生: "耗",
  克体: "凶",
};

function relationLabel(kind: MeihuaRelationKind, scope: MeihuaRelationItem["scope"]): string {
  if (scope === "本卦体用") {
    switch (kind) {
      case "生体":
        return "用生体";
      case "体生":
        return "体生用";
      case "克体":
        return "用克体";
      case "体克":
        return "体克用";
      case "比和":
        return "比和";
    }
  }
  if (scope === "互卦") {
    switch (kind) {
      case "生体":
        return "互生体";
      case "体生":
        return "体生互";
      case "克体":
        return "互克体";
      case "体克":
        return "体克互";
      case "比和":
        return "互比和";
    }
  }
  switch (kind) {
    case "生体":
      return "变生体";
    case "体生":
      return "体生变";
    case "克体":
      return "变克体";
    case "体克":
      return "体克变";
    case "比和":
      return "变比和";
  }
}

function relationDetail(
  kind: MeihuaRelationKind,
  bodyEl: FiveElement,
  otherEl: FiveElement,
): string {
  switch (kind) {
    case "生体":
      return `${otherEl}生${bodyEl}，生入体卦（得助）`;
    case "体生":
      return `体${bodyEl}生${otherEl}，泄气于外（耗）`;
    case "克体":
      return `${otherEl}克${bodyEl}，克入体卦（受制）`;
    case "体克":
      return `体${bodyEl}克${otherEl}，克出（制彼而费力）`;
    case "比和":
      return `同属${bodyEl}，比和（同气）`;
  }
}

function makeRelation(
  scope: MeihuaRelationItem["scope"],
  label: string,
  counterpart: string,
  bodyEl: FiveElement,
  otherEl: FiveElement,
): MeihuaRelationItem {
  const relation = relationKind(bodyEl, otherEl);
  return {
    scope,
    label,
    counterpart,
    relation,
    relationLabel: relationLabel(relation, scope),
    level: RELATION_LEVEL[relation],
    detail: relationDetail(relation, bodyEl, otherEl),
  };
}

function bodyStrengthFor(monthBranch: EarthlyBranch, bodyEl: FiveElement): MeihuaBodyStrength {
  const season = SEASON_BY_BRANCH[monthBranch];
  const strength = season.states[bodyEl];
  return {
    monthBranch,
    season: season.season,
    element: bodyEl,
    strength,
    isProsperous: strength === "旺" || strength === "相",
    basis: `月建${monthBranch}（${season.season}）：${bodyEl}${strength}。${season.basis}。旺相为得令，休囚死为失令；《皇极观物心易》p89 以春震巽、秋乾兑、夏离、冬坎、四季坤艮为盛。`,
  };
}

function yaoLabel(position: number, yinYang: "阳" | "阴"): string {
  const yao = yinYang === "阳" ? "九" : "六";
  if (position === 1) return `初${yao}`;
  if (position === 6) return `上${yao}`;
  return `${yao}${POSITION_NUMERALS[position - 1]!}`;
}

function manualRaw(
  upperTrigram: TrigramName,
  lowerTrigram: TrigramName,
  movingPositions: readonly number[],
): CastRawResult {
  const bits = `${TRIGRAM_NAME_TO_BITS[lowerTrigram]}${TRIGRAM_NAME_TO_BITS[upperTrigram]}`
    .split("")
    .map((c) => Number(c) as BinaryBit);
  const lines = bits.map((bit, idx) => {
    const moving = movingPositions.includes(idx + 1);
    if (moving) return bit === 1 ? 9 : 6;
    return bit === 1 ? 7 : 8;
  }) as [YaoValue, YaoValue, YaoValue, YaoValue, YaoValue, YaoValue];
  return {
    method: "manual_lines",
    lines,
    movingPositions: [...movingPositions],
    castDetail: `手动指定：上卦${upperTrigram}（先天数${YAO_NUMBER[upperTrigram]}）、下卦${lowerTrigram}（先天数${YAO_NUMBER[lowerTrigram]}），动爻：${
      movingPositions.length > 0 ? movingPositions.join("、") : "无（六爻安静）"
    }`,
  };
}

function normalizeMovingPositions(raw: readonly number[]): number[] {
  const cleaned: number[] = [];
  for (const n of raw) {
    if (!Number.isInteger(n) || n < 1 || n > 6) {
      throw new Error(`movementPositions 必须是 1..6 的整数，收到 ${String(n)}`);
    }
    if (cleaned.includes(n)) {
      throw new Error(`movementPositions 不能重复，收到 ${n}`);
    }
    cleaned.push(n);
  }
  return cleaned.sort((a, b) => a - b);
}

function mutualBits(primaryBits: readonly BinaryBit[]): BinaryBit[] {
  // 互卦：下互取本卦二三四爻，上互取本卦三四五爻（初爻为 index 0）。
  return [
    primaryBits[1]!,
    primaryBits[2]!,
    primaryBits[3]!,
    primaryBits[2]!,
    primaryBits[3]!,
    primaryBits[4]!,
  ];
}

function buildBodyUse(params: {
  primary: HexagramMeta;
  mutual: HexagramMeta;
  changed?: HexagramMeta;
  movingPositions: readonly number[];
  monthBranch: EarthlyBranch;
}): MeihuaBodyUseInfo {
  const { primary, mutual, changed, movingPositions, monthBranch } = params;
  const lowerMoves = movingPositions.filter((p) => p <= 3);
  const upperMoves = movingPositions.filter((p) => p >= 4);

  if (movingPositions.length === 0) {
    return {
      status: "no-moving",
      statusLabel: "六爻安静，体用未分",
      mutualRelations: [
        trigramRelationItem(mutual, "lower", "互卦"),
        trigramRelationItem(mutual, "upper", "互卦"),
      ],
      changedRelations: [],
      notes: [
        "六爻安静，无动爻。按《皇极观物心易》「动者为用，静者为体」（p88、p90），本卦不宜强分体用；以本卦卦象、卦辞、互卦与起卦当下的外应参看。",
        "若所问必须落到体用生克，可改用手动指定动爻，或用时间/数字起卦；不要为了凑体用而虚构动爻。",
      ],
    };
  }

  if (lowerMoves.length > 0 && upperMoves.length > 0) {
    return {
      status: "moving-in-both",
      statusLabel: "上下卦皆有动爻，体用不纯",
      mutualRelations: [
        trigramRelationItem(mutual, "lower", "互卦"),
        trigramRelationItem(mutual, "upper", "互卦"),
      ],
      changedRelations: changed
        ? [
            trigramRelationItem(changed, "lower", "变卦", "变卦下卦"),
            trigramRelationItem(changed, "upper", "变卦", "变卦上卦"),
          ]
        : [],
      notes: [
        `本卦动爻在第${movingPositions.join("、")}爻，上下两卦皆有动。按「动者为用，静者为体」，此时没有纯静的体卦，不强行指定体用。`,
        "处理：以动爻所在卦位分别观察，参本卦、互卦、变卦的上下卦五行与卦象；不要生造「体卦」来套生克。多动主变，动爻辞与卦辞权重上升。",
      ],
    };
  }

  const usePosition: MeihuaTrigramPosition = lowerMoves.length > 0 ? "lower" : "upper";
  const bodyPosition: MeihuaTrigramPosition = usePosition === "lower" ? "upper" : "lower";
  const body = trigramRef(
    bodyPosition,
    bodyPosition === "lower" ? primary.lowerTrigram : primary.upperTrigram,
  );
  const use = trigramRef(
    usePosition,
    usePosition === "lower" ? primary.lowerTrigram : primary.upperTrigram,
  );
  body.role = "体";
  use.role = "用";

  const primaryRelation = makeRelation(
    "本卦体用",
    `${body.positionLabel}${body.trigram}${body.element}（体） × ${use.positionLabel}${use.trigram}${use.element}（用）`,
    `${use.trigram}${use.element}`,
    body.element,
    use.element,
  );
  primaryRelation.detail = `${use.trigram}${use.element}（用）与${body.trigram}${body.element}（体）：${primaryRelation.detail}`;

  const mutualRelations = [
    trigramRelationItem(mutual, "lower", "互卦", "互卦下卦", body.element),
    trigramRelationItem(mutual, "upper", "互卦", "互卦上卦", body.element),
  ];

  const changedRelations: MeihuaRelationItem[] = [];
  if (changed) {
    changedRelations.push(
      trigramRelationItem(
        changed,
        usePosition,
        "变卦",
        `变卦用位（${usePosition === "lower" ? "下卦" : "上卦"}）`,
        body.element,
      ),
    );
  }

  const notes = [
    `体用按「动者为用，静者为体」：本卦第${movingPositions.join("、")}爻动，动在${usePosition === "lower" ? "下卦" : "上卦"}，故${body.positionLabel}${body.trigram}${body.element}为体，${use.positionLabel}${use.trigram}${use.element}为用。`,
  ];
  if (movingPositions.length > 1) {
    notes.push(
      `本卦有 ${movingPositions.length} 个动爻，均在同一经卦；体用仍按动静分，但多动主变，须以变卦、动爻辞与应期合参。`,
    );
  }
  notes.push(
    "体用生克给出的是结构信号：体宜旺、宜受生；用克体与体生用不利，体克用与比和为吉，但须合旺衰、互变、卦象、卦辞与外应，不可只凭一句生克定吉凶。",
  );

  return {
    status: "defined",
    statusLabel: "体用已分",
    body,
    use,
    primaryRelation,
    mutualRelations,
    changedRelations,
    bodyStrength: bodyStrengthFor(monthBranch, body.element),
    notes,
  };
}

function trigramRelationItem(
  hexagram: HexagramMeta,
  position: MeihuaTrigramPosition,
  scope: "互卦" | "变卦",
  labelPrefix?: string,
  bodyEl?: FiveElement,
): MeihuaRelationItem {
  const isLower = position === "lower";
  const trigram = isLower ? hexagram.lowerTrigram : hexagram.upperTrigram;
  const element = TRIGRAM_ELEMENT[trigram];
  const label = labelPrefix
    ? `${labelPrefix}·${trigram}${element}`
    : `${scope}${isLower ? "下卦" : "上卦"}·${trigram}${element}`;
  if (bodyEl) {
    return makeRelation(scope, label, `${trigram}${element}`, bodyEl, element);
  }
  return {
    scope,
    label,
    counterpart: `${trigram}${element}`,
    relation: "比和",
    relationLabel: "—",
    level: "平",
    detail: `未定体卦，仅列${scope}该位五行，供整体参看。`,
  };
}

function buildLines(
  primary: HexagramMeta,
  primaryBits: readonly BinaryBit[],
  movingPositions: readonly number[],
  usePosition: MeihuaTrigramPosition | undefined,
  bodyPosition: MeihuaTrigramPosition | undefined,
): MeihuaLineDetail[] {
  const lines: MeihuaLineDetail[] = [];
  for (let i = 0; i < 6; i++) {
    const position = (i + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const bit = primaryBits[i]!;
    const yinYang = bit === 1 ? "阳" : "阴";
    const isMoving = movingPositions.includes(position);
    const trigramPosition: MeihuaTrigramPosition = i < 3 ? "lower" : "upper";
    const trigram = trigramPosition === "lower" ? primary.lowerTrigram : primary.upperTrigram;
    let role: "体" | "用" | undefined;
    if (bodyPosition && trigramPosition === bodyPosition) role = "体";
    if (usePosition && trigramPosition === usePosition) role = "用";
    const label = yaoLabel(position, yinYang);
    const source = `《周易·${primary.name}卦·${label}》`;
    lines.push({
      position,
      positionLabel: POSITION_LABELS[i]!,
      yaoLabel: label,
      yinYang,
      isMoving,
      ...(isMoving ? { changedYinYang: yinYang === "阳" ? "阴" : "阳" } : {}),
      trigramPosition,
      trigram,
      element: TRIGRAM_ELEMENT[trigram],
      ...(role ? { role } : {}),
      yaoCi: getZhouyiYaoCi(primary.kingWenNumber, position),
      source,
    });
  }
  return lines;
}

function buildZhouyiNotes(
  primary: HexagramMeta,
  changed: HexagramMeta | undefined,
  lines: readonly MeihuaLineDetail[],
): MeihuaClassicalNote[] {
  const notes: MeihuaClassicalNote[] = [
    {
      source: `《周易·${primary.name}卦·卦辞》`,
      quote: primary.judgment,
      trigger: `本卦为${primary.fullName}`,
      layer: "周易",
    },
    {
      source: `《周易·${primary.name}卦·大象传》`,
      quote: primary.greatImage,
      trigger: `本卦为${primary.fullName}`,
      layer: "周易",
    },
  ];
  for (const line of lines) {
    if (!line.isMoving) continue;
    notes.push({
      source: `《周易·${primary.name}卦·${line.yaoLabel}》`,
      quote: line.yaoCi,
      trigger: `第${line.position}爻动`,
      layer: "周易",
    });
  }
  if (changed) {
    notes.push({
      source: `《周易·${changed.name}卦·卦辞》`,
      quote: changed.judgment,
      trigger: `变卦为${changed.fullName}`,
      layer: "周易",
    });
  }
  return notes;
}

function bookReferences(): MeihuaBookReference[] {
  return [
    {
      topic: "版本与三卷结构",
      source: "《皇极观物心易》整理本·序论（兰陵笑笑生乙巳年序）",
      page: 14,
      quote: "《皇极观物心易》系明万历间李学诗所纂，凡上、中、下三卷。上卷辑先天策数之法，中卷涵心易体用、内外卦及测字诸术，下卷则以后天轨数为主。",
      use: "定位：本书是明代李学诗纂、现代整理本；上卷策数、下卷轨数是本书特有层，不等于通行梅花体用。",
    },
    {
      topic: "与通行《梅花易数》的差异",
      source: "《皇极观物心易》整理本·序论",
      page: 14,
      quote: "然此书所载其断法，独具机杼，与《梅花易数》思路迥异。",
      use: "不能把本书当作通行《梅花易数》的复刻；本工具只承接其体用、十应、三要等与通行梅花相通的部分。",
    },
    {
      topic: "先天/后天用不用爻辞",
      source: "《皇极观物心易》上卷·先后天辨",
      page: 42,
      quote: "然先天专以宾主，而不用爻辞；后天以爻辞，而又兼宾主断者，何也？",
      use: "本书自身分先天、后天两法：先天重体用宾主，后天兼用《周易》爻辞。本工具将《周易》辞句单列为参考层，不与体用层混成一条规则。",
    },
    {
      topic: "体用总诀",
      source: "《皇极观物心易》上卷·体用总诀",
      page: 88,
      pageEnd: 89,
      quote: "大抵体用之说，体卦为主，用卦为事，互卦为事之中间，克应变为事之终验。体之卦气，宜盛不宜衰。",
      use: "体用分工与互变时序的总纲：体主、用事、互中间、变终验；体宜旺。",
    },
    {
      topic: "体用喜忌",
      source: "《皇极观物心易》上卷·体用总诀",
      page: 89,
      quote: "体宜受用卦之生，用宜见体卦之克。体盛则吉，衰则凶。用克体，固不宜；体生用，亦不利。",
      use: "生克喜忌的原文依据；同时提醒「体盛则吉，衰则凶」，不是看到吉关系就忽略旺衰。",
    },
    {
      topic: "不可拘执体用",
      source: "《皇极观物心易》上卷·卦断拾遗",
      page: 91,
      quote: "盖心易断卦，当于理盛处验之，不可拘执。",
      use: "体用是骨架，不是唯一判准；卦象、卦辞、外应之理更盛时，可破体用。",
    },
    {
      topic: "体用未足，须十应三要",
      source: "《皇极观物心易》中卷·心易寓物数论",
      page: 94,
      quote: "要在体用，得体用者，可以占卜，而未为全术也。复有十应三要，备之总诀，参详决断，方为全术而妙也。",
      use: "只算体用生克不够；必须合十应、三要，才符合本书「全术」的要求。",
    },
    {
      topic: "十应总诀",
      source: "《皇极观物心易》中卷·十应总诀",
      page: 94,
      quote: "十应并以体卦为主，应卦为用，而以内外卦参看。内卦不吉而外卦吉，可解其凶；内卦吉而外卦不吉，有破其吉，必内外全而吉凶不失矣。",
      use: "外应不是点缀：内卦与外卦可互解、互破，必须内外合看。",
    },
    {
      topic: "三要",
      source: "《皇极观物心易》中卷·三要玄机论",
      page: 102,
      quote: "三要者，耳、目、心也，玄机者灵妙而应验也。",
      use: "耳听、目视、心思是「三要」；三要灵应赋 p105 又总归为「事事相关，物物相应」。",
    },
    {
      topic: "占戒",
      source: "《皇极观物心易》中卷·观物心易论",
      page: 84,
      quote: "是以君子非义不占，非疑不占。非疑而占，谓之侮；非义而占，谓之欺。侮与欺，皆不应矣。",
      use: "不是有疑不问、不是义所当问，不必起卦；反复试探、拿卦替代决策，都不合本书「存诚」之戒。",
    },
  ];
}

/**
 * Deterministic standard MeiHua body/use chart.
 *
 * Scope: 通行梅花体用排盘（时间/数字/手动）→ 本卦、互卦、变卦、体用生克、月令旺衰、
 * 《周易》卦爻辞，并附《皇极观物心易》体用/十应/三要原文索引。
 * The book's unique 先天策数 / 后天轨数 / 元会运世 are intentionally NOT implemented here.
 */
export function castMeihuaChart(input: MeihuaCastInput): MeihuaChartResult {
  const question = input.question?.trim() || "未命名占问";
  const method: MeihuaCastMethod = input.method ?? "time";
  if (method !== "time" && method !== "numbers" && method !== "manual") {
    throw new Error(`Unsupported Meihua cast method: ${String(method)}`);
  }
  const ziHourMode: ZiHourMode = input.ziHourMode ?? "split";
  const parsedClock = parseFlexibleDateTime(input.castTime);
  const useTrueSolarTime = input.useTrueSolarTime ?? input.longitude !== undefined;
  const solarTime = resolveTrueSolarTime({
    date: parsedClock.date,
    time: parsedClock.time,
    longitude: input.longitude ?? 120,
    useTrueSolarTime,
    ziHourMode,
  });
  const dtComponents = solarTime.trueSolarComponents;

  let castRaw: CastRawResult;
  if (method === "time") {
    castRaw = castByDateTime({ ...dtComponents, ziHourMode });
  } else if (method === "numbers") {
    if (!input.numbers) {
      throw new Error("method='numbers' 时必须提供 numbers：2 或 3 个正整数");
    }
    castRaw = castByNumbers(input.numbers);
  } else {
    if (!isTrigramName(input.upperTrigram) || !isTrigramName(input.lowerTrigram)) {
      throw new Error("method='manual' 时必须提供合法的 upperTrigram 与 lowerTrigram（乾/兑/离/震/巽/坎/艮/坤）");
    }
    const moving = normalizeMovingPositions(input.movingPositions ?? []);
    castRaw = manualRaw(input.upperTrigram, input.lowerTrigram, moving);
  }

  const primaryBits = castRaw.lines.map((v) => (v === 7 || v === 9 ? 1 : 0) as BinaryBit);
  const primaryBinary = bitsToBinaryString(primaryBits);
  const primary = getHexagramByBinary(primaryBinary);
  const movingPositions = [...castRaw.movingPositions].sort((a, b) => a - b);
  const changedBits = primaryBits.map((bit, idx) =>
    movingPositions.includes(idx + 1) ? ((bit === 1 ? 0 : 1) as BinaryBit) : bit,
  );
  const changed = movingPositions.length > 0 ? getHexagramByBinary(bitsToBinaryString(changedBits)) : undefined;
  const mutual = getHexagramByBinary(bitsToBinaryString(mutualBits(primaryBits)));

  const fourPillars: FourPillarsInfo = buildFourPillars({
    ...dtComponents,
    ziHourMode,
  });

  const bodyUse = buildBodyUse({
    primary,
    mutual,
    changed,
    movingPositions,
    monthBranch: fourPillars.monthBranch,
  });
  const usePosition = bodyUse.use?.position;
  const bodyPosition = bodyUse.body?.position;
  const lines = buildLines(primary, primaryBits, movingPositions, usePosition, bodyPosition);
  const zhouyiNotes = buildZhouyiNotes(primary, changed, lines);

  return {
    question,
    method,
    methodLabel: METHOD_LABELS[method],
    castTimeIso: parsedClock.normalizedIso,
    solarTime,
    castDetail: castRaw.castDetail,
    fourPillars,
    primaryHexagram: primary,
    mutualHexagram: mutual,
    ...(changed ? { changedHexagram: changed } : {}),
    movingPositions,
    lines,
    bodyUse,
    zhouyiNotes,
    bookReferences: bookReferences(),
    readingOrder: [...READING_ORDER],
    scopeNotice: SCOPE_NOTICE,
  };
}

export { SCOPE_NOTICE, READING_ORDER, METHOD_LABELS };

// Keep a typed reference for the trigram table export used by renderer/tests.
export { TRIGRAM_ELEMENT, XIANTIAN_TRIGRAMS };
