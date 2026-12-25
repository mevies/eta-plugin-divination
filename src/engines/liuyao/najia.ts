import type {
  BinaryBit,
  EarthlyBranch,
  FiveElement,
  FuShenInfo,
  HeavenlyStem,
  HexagramMeta,
  PalaceGeneration,
  SixRelative,
  TrigramName,
} from "../../types";
import { getZhouyiGreatImage } from "./classics";

export const TRIGRAM_BITS_TO_NAME: Record<string, TrigramName> = {
  "111": "乾",
  "110": "兑",
  "101": "离",
  "100": "震",
  "011": "巽",
  "010": "坎",
  "001": "艮",
  "000": "坤",
};

export const TRIGRAM_NAME_TO_BITS: Record<TrigramName, string> = {
  乾: "111",
  兑: "110",
  离: "101",
  震: "100",
  巽: "011",
  坎: "010",
  艮: "001",
  坤: "000",
};

export const TRIGRAM_ELEMENT: Record<TrigramName, FiveElement> = {
  乾: "金",
  兑: "金",
  离: "火",
  震: "木",
  巽: "木",
  坎: "水",
  艮: "土",
  坤: "土",
};

export const BRANCH_ELEMENT: Record<EarthlyBranch, FiveElement> = {
  子: "水",
  丑: "土",
  寅: "木",
  卯: "木",
  辰: "土",
  巳: "火",
  午: "火",
  未: "土",
  申: "金",
  酉: "金",
  戌: "土",
  亥: "水",
};

/**
 * Huntian Jiazi (浑天甲子) Trigram Stem-Branch mapping according to 《卜筮正宗》:
 *   乾: inner 甲 (子寅辰), outer 壬 (午申戌)
 *   坎: inner 戊 (寅辰午), outer 戊 (申戌子)
 *   艮: inner 丙 (辰午申), outer 丙 (戌子寅)
 *   震: inner 庚 (子寅辰), outer 庚 (午申戌)
 *   巽: inner 辛 (丑亥酉), outer 辛 (未巳卯)
 *   离: inner 己 (卯丑亥), outer 己 (酉未巳)
 *   坤: inner 乙 (未巳卯), outer 癸 (丑亥酉)
 *   兑: inner 丁 (巳卯丑), outer 丁 (亥酉未)
 */
export const TRIGRAM_NAJIA: Record<
  TrigramName,
  {
    innerStem: HeavenlyStem;
    innerBranches: [EarthlyBranch, EarthlyBranch, EarthlyBranch];
    outerStem: HeavenlyStem;
    outerBranches: [EarthlyBranch, EarthlyBranch, EarthlyBranch];
  }
> = {
  乾: {
    innerStem: "甲",
    innerBranches: ["子", "寅", "辰"],
    outerStem: "壬",
    outerBranches: ["午", "申", "戌"],
  },
  坎: {
    innerStem: "戊",
    innerBranches: ["寅", "辰", "午"],
    outerStem: "戊",
    outerBranches: ["申", "戌", "子"],
  },
  艮: {
    innerStem: "丙",
    innerBranches: ["辰", "午", "申"],
    outerStem: "丙",
    outerBranches: ["戌", "子", "寅"],
  },
  震: {
    innerStem: "庚",
    innerBranches: ["子", "寅", "辰"],
    outerStem: "庚",
    outerBranches: ["午", "申", "戌"],
  },
  巽: {
    innerStem: "辛",
    innerBranches: ["丑", "亥", "酉"],
    outerStem: "辛",
    outerBranches: ["未", "巳", "卯"],
  },
  离: {
    innerStem: "己",
    innerBranches: ["卯", "丑", "亥"],
    outerStem: "己",
    outerBranches: ["酉", "未", "巳"],
  },
  坤: {
    innerStem: "乙",
    innerBranches: ["未", "巳", "卯"],
    outerStem: "癸",
    outerBranches: ["丑", "亥", "酉"],
  },
  兑: {
    innerStem: "丁",
    innerBranches: ["巳", "卯", "丑"],
    outerStem: "丁",
    outerBranches: ["亥", "酉", "未"],
  },
};

const PRODUCES: Record<FiveElement, FiveElement> = {
  木: "火",
  火: "土",
  土: "金",
  金: "水",
  水: "木",
};

const OVERCOMES: Record<FiveElement, FiveElement> = {
  木: "土",
  土: "水",
  水: "火",
  火: "金",
  金: "木",
};

export function elementProduces(a: FiveElement, b: FiveElement): boolean {
  return PRODUCES[a] === b;
}

export function elementOvercomes(a: FiveElement, b: FiveElement): boolean {
  return OVERCOMES[a] === b;
}

/**
 * Determine Six Relative (六亲) of a line's branch element relative to the Hexagram Palace element (我).
 */
export function resolveSixRelative(
  palaceElement: FiveElement,
  lineElement: FiveElement,
): SixRelative {
  if (palaceElement === lineElement) return "兄弟";
  if (elementProduces(lineElement, palaceElement)) return "父母"; // 生我者父母
  if (elementProduces(palaceElement, lineElement)) return "子孙"; // 我生者子孙
  if (elementOvercomes(palaceElement, lineElement)) return "妻财"; // 我克者妻财
  return "官鬼"; // 克我者官鬼
}

/**
 * Complete 64 Hexagrams canonical dictionary (indexed by bottom-to-top 6-bit binary string).
 * Includes King Wen sequence number, short name, full traditional name, and concise classical judgment.
 */
interface RawHexagramDictEntry {
  kingWenNumber: number;
  name: string;
  fullName: string;
  judgment: string;
}

export const HEXAGRAM_DICT: Record<string, RawHexagramDictEntry> = {
  // 乾宫八卦 (金)
  "111111": { kingWenNumber: 1, name: "乾", fullName: "乾为天", judgment: "元亨利贞。" },
  "011111": { kingWenNumber: 44, name: "姤", fullName: "天风姤", judgment: "女壮，勿用取女。" },
  "001111": { kingWenNumber: 33, name: "遁", fullName: "天山遁", judgment: "亨，小利贞。" },
  "000111": { kingWenNumber: 12, name: "否", fullName: "天地否", judgment: "否之匪人，不利君子贞，大往小来。" },
  "000011": { kingWenNumber: 20, name: "观", fullName: "风地观", judgment: "盥而不荐，有孚颙若。" },
  "000001": { kingWenNumber: 23, name: "剥", fullName: "山地剥", judgment: "不利有攸往。" },
  "000101": { kingWenNumber: 35, name: "晋", fullName: "火地晋", judgment: "康侯用锡马蕃庶，昼日三接。" },
  "111101": { kingWenNumber: 14, name: "大有", fullName: "火天大有", judgment: "元亨。" },

  // 兑宫八卦 (金)
  "110110": { kingWenNumber: 58, name: "兑", fullName: "兑为泽", judgment: "亨，利贞。" },
  "010110": { kingWenNumber: 47, name: "困", fullName: "泽水困", judgment: "亨，贞，大人吉，无咎；有言不信。" },
  "000110": { kingWenNumber: 45, name: "萃", fullName: "泽地萃", judgment: "亨，王假有庙，利见大人，亨，利贞。" },
  "001110": { kingWenNumber: 31, name: "咸", fullName: "泽山咸", judgment: "亨，利贞，取女吉。" },
  "001010": { kingWenNumber: 39, name: "蹇", fullName: "水山蹇", judgment: "利西南，不利东北；利见大人，贞吉。" },
  "001000": { kingWenNumber: 15, name: "谦", fullName: "地山谦", judgment: "亨，君子有终。" },
  "001100": { kingWenNumber: 62, name: "小过", fullName: "雷山小过", judgment: "亨，利贞；可小事，不可大事。" },
  "110100": { kingWenNumber: 54, name: "归妹", fullName: "雷泽归妹", judgment: "征凶，无攸利。" },

  // 离宫八卦 (火)
  "101101": { kingWenNumber: 30, name: "离", fullName: "离为火", judgment: "利贞，亨；畜牝牛，吉。" },
  "001101": { kingWenNumber: 56, name: "旅", fullName: "火山旅", judgment: "小亨，旅贞吉。" },
  "011101": { kingWenNumber: 50, name: "鼎", fullName: "火风鼎", judgment: "元吉，亨。" },
  "010101": { kingWenNumber: 64, name: "未济", fullName: "火水未济", judgment: "亨，小狐汔济，濡其尾，无攸利。" },
  "010001": { kingWenNumber: 4, name: "蒙", fullName: "山水蒙", judgment: "亨。匪我求童蒙，童蒙求我。" },
  "010011": { kingWenNumber: 59, name: "涣", fullName: "风水涣", judgment: "亨，王假有庙，利涉大川，利贞。" },
  "010111": { kingWenNumber: 6, name: "讼", fullName: "天水讼", judgment: "有孚，窒惕，中吉，终凶。" },
  "101111": { kingWenNumber: 13, name: "同人", fullName: "天火同人", judgment: "同人于野，亨，利涉大川，利君子贞。" },

  // 震宫八卦 (木)
  "100100": { kingWenNumber: 51, name: "震", fullName: "震为雷", judgment: "亨。震来虩虩，笑言哑哑。" },
  "000100": { kingWenNumber: 16, name: "豫", fullName: "雷地豫", judgment: "利建侯行师。" },
  "010100": { kingWenNumber: 40, name: "解", fullName: "雷水解", judgment: "利西南，无所往，其来复吉。" },
  "011100": { kingWenNumber: 32, name: "恒", fullName: "雷风恒", judgment: "亨，无咎，利贞，利有攸往。" },
  "011000": { kingWenNumber: 46, name: "升", fullName: "地风升", judgment: "元亨，用见大人，勿恤，南征吉。" },
  "011010": { kingWenNumber: 48, name: "井", fullName: "水风井", judgment: "改邑不改井，无丧无得。" },
  "011110": { kingWenNumber: 28, name: "大过", fullName: "泽风大过", judgment: "栋桡，利有攸往，亨。" },
  "100110": { kingWenNumber: 17, name: "随", fullName: "泽雷随", judgment: "元亨利贞，无咎。" },

  // 巽宫八卦 (木)
  "011011": { kingWenNumber: 57, name: "巽", fullName: "巽为风", judgment: "小亨，利有攸往，利见大人。" },
  "111011": { kingWenNumber: 9, name: "小畜", fullName: "风天小畜", judgment: "亨，密云不雨，自我西郊。" },
  "101011": { kingWenNumber: 37, name: "家人", fullName: "风火家人", judgment: "利女贞。" },
  "100011": { kingWenNumber: 42, name: "益", fullName: "风雷益", judgment: "利有攸往，利涉大川。" },
  "100111": { kingWenNumber: 25, name: "无妄", fullName: "天雷无妄", judgment: "元亨利贞；其匪正有眚，不利有攸往。" },
  "100101": { kingWenNumber: 21, name: "噬嗑", fullName: "火雷噬嗑", judgment: "亨，利用狱。" },
  "100001": { kingWenNumber: 27, name: "颐", fullName: "山雷颐", judgment: "贞吉；观颐，自求口实。" },
  "011001": { kingWenNumber: 18, name: "蛊", fullName: "山风蛊", judgment: "元亨，利涉大川。" },

  // 坎宫八卦 (水)
  "010010": { kingWenNumber: 29, name: "坎", fullName: "坎为水", judgment: "习坎，有孚，维心亨，行有尚。" },
  "110010": { kingWenNumber: 60, name: "节", fullName: "水泽节", judgment: "亨，苦节不可贞。" },
  "100010": { kingWenNumber: 3, name: "屯", fullName: "水雷屯", judgment: "元亨利贞，勿用有攸往，利建侯。" },
  "101010": { kingWenNumber: 63, name: "既济", fullName: "水火既济", judgment: "亨小，利贞；初吉终乱。" },
  "101110": { kingWenNumber: 49, name: "革", fullName: "泽火革", judgment: "巳日乃孚，元亨利贞，悔亡。" },
  "101100": { kingWenNumber: 55, name: "丰", fullName: "雷火丰", judgment: "亨，王假之，勿忧，宜日中。" },
  "101000": { kingWenNumber: 36, name: "明夷", fullName: "地火明夷", judgment: "利艰贞。" },
  "010000": { kingWenNumber: 7, name: "师", fullName: "地水师", judgment: "贞，丈人吉，无咎。" },

  // 艮宫八卦 (土)
  "001001": { kingWenNumber: 52, name: "艮", fullName: "艮为山", judgment: "艮其背，不获其身；行其庭，不见其人，无咎。" },
  "101001": { kingWenNumber: 22, name: "贲", fullName: "山火贲", judgment: "亨，小利有攸往。" },
  "111001": { kingWenNumber: 26, name: "大畜", fullName: "山天大畜", judgment: "利贞，不家食吉，利涉大川。" },
  "110001": { kingWenNumber: 41, name: "损", fullName: "山泽损", judgment: "有孚，元吉，无咎，可贞，利有攸往。" },
  "110101": { kingWenNumber: 38, name: "睽", fullName: "火泽睽", judgment: "小事吉。" },
  "110111": { kingWenNumber: 10, name: "履", fullName: "天泽履", judgment: "履虎尾，不咥人，亨。" },
  "110011": { kingWenNumber: 61, name: "中孚", fullName: "风泽中孚", judgment: "豚鱼吉，利涉大川，利贞。" },
  "001011": { kingWenNumber: 53, name: "渐", fullName: "风山渐", judgment: "女归吉，利贞。" },

  // 坤宫八卦 (土)
  "000000": { kingWenNumber: 2, name: "坤", fullName: "坤为地", judgment: "元亨，利牝马之贞。" },
  "100000": { kingWenNumber: 24, name: "复", fullName: "地雷复", judgment: "亨，出入无疾，朋来无咎。" },
  "110000": { kingWenNumber: 19, name: "临", fullName: "地泽临", judgment: "元亨利贞，至于八月有凶。" },
  "111000": { kingWenNumber: 11, name: "泰", fullName: "天地泰", judgment: "小往大来，吉亨。" },
  "111100": { kingWenNumber: 34, name: "大壮", fullName: "雷天大壮", judgment: "利贞。" },
  "111110": { kingWenNumber: 43, name: "夬", fullName: "泽天夬", judgment: "扬于王庭，孚号有厉。" },
  "111010": { kingWenNumber: 5, name: "需", fullName: "水天需", judgment: "有孚，光亨，贞吉，利涉大川。" },
  "000010": { kingWenNumber: 8, name: "比", fullName: "水地比", judgment: "吉。原筮，元永贞，无咎。" },
};

/**
 * Canonical 10 Six-Clash Hexagrams (六冲卦):
 * Eight pure palatial hexagrams (八纯卦) + 天雷无妄 (100111) + 雷天大壮 (111100).
 */
const SIX_CLASH_BINARIES = new Set<string>([
  "111111", // 乾为天
  "110110", // 兑为泽
  "101101", // 离为火
  "100100", // 震为雷
  "011011", // 巽为风
  "010010", // 坎为水
  "001001", // 艮为山
  "000000", // 坤为地
  "100111", // 天雷无妄
  "111100", // 雷天大壮
]);

/**
 * Canonical 8 Six-Harmony Hexagrams (六合卦):
 * 天地否, 地天泰, 水泽节, 泽水困, 山火贲, 火山旅, 地雷复, 雷地豫.
 */
const SIX_HARMONY_BINARIES = new Set<string>([
  "000111", // 天地否
  "111000", // 天地泰 (地天泰)
  "110010", // 水泽节
  "010110", // 泽水困
  "101001", // 山火贲
  "001101", // 火山旅
  "100000", // 地雷复
  "000100", // 雷地豫
]);

// Fix fullName of 11 泰 to standard 地天泰!
HEXAGRAM_DICT["111000"] = {
  kingWenNumber: 11,
  name: "泰",
  fullName: "地天泰",
  judgment: "小往大来，吉亨。",
};

const PALACE_ORDER: readonly TrigramName[] = [
  "乾",
  "兑",
  "离",
  "震",
  "巽",
  "坎",
  "艮",
  "坤",
];

const GENERATION_STEPS: readonly {
  generation: PalaceGeneration;
  flipIndex?: number; // 0-based line to flip from previous step; undefined for 本宫; -1 for 归魂 (flip lower 3)
  shiPosition: number;
}[] = [
  { generation: "本宫", shiPosition: 6 },
  { generation: "一世", flipIndex: 0, shiPosition: 1 },
  { generation: "二世", flipIndex: 1, shiPosition: 2 },
  { generation: "三世", flipIndex: 2, shiPosition: 3 },
  { generation: "四世", flipIndex: 3, shiPosition: 4 },
  { generation: "五世", flipIndex: 4, shiPosition: 5 },
  { generation: "游魂", flipIndex: 3, shiPosition: 4 },
  { generation: "归魂", flipIndex: -1, shiPosition: 3 },
];

function flipBitChar(c: string): string {
  return c === "1" ? "0" : "1";
}

function flipBinaryAt(binary: string, idx: number): string {
  const chars = binary.split("");
  chars[idx] = flipBitChar(chars[idx]!);
  return chars.join("");
}

function flipLowerThree(binary: string): string {
  const chars = binary.split("");
  chars[0] = flipBitChar(chars[0]!);
  chars[1] = flipBitChar(chars[1]!);
  chars[2] = flipBitChar(chars[2]!);
  return chars.join("");
}

/**
 * Precomputed 64-hexagram lookup table generated strictly from Jingfang's 8-Palace mutation rules.
 */
const HEXAGRAM_TABLE: Map<string, HexagramMeta> = (() => {
  const map = new Map<string, HexagramMeta>();

  for (const palace of PALACE_ORDER) {
    const pureTrigramBits = TRIGRAM_NAME_TO_BITS[palace];
    let currentBinary = pureTrigramBits + pureTrigramBits;
    const palaceElement = TRIGRAM_ELEMENT[palace];

    for (const step of GENERATION_STEPS) {
      if (step.flipIndex !== undefined) {
        currentBinary =
          step.flipIndex === -1
            ? flipLowerThree(currentBinary)
            : flipBinaryAt(currentBinary, step.flipIndex);
      }

      const dictEntry = HEXAGRAM_DICT[currentBinary];
      if (!dictEntry) {
        throw new Error(`Missing dictionary entry for binary ${currentBinary}`);
      }

      const lowerBits = currentBinary.slice(0, 3);
      const upperBits = currentBinary.slice(3, 6);
      const lowerTrigram = TRIGRAM_BITS_TO_NAME[lowerBits]!;
      const upperTrigram = TRIGRAM_BITS_TO_NAME[upperBits]!;
      const shiPosition = step.shiPosition;
      const yingPosition = shiPosition <= 3 ? shiPosition + 3 : shiPosition - 3;

      map.set(currentBinary, {
        kingWenNumber: dictEntry.kingWenNumber,
        name: dictEntry.name,
        fullName: dictEntry.fullName,
        judgment: dictEntry.judgment,
        greatImage: getZhouyiGreatImage(dictEntry.kingWenNumber),
        binary: currentBinary,
        lowerTrigram,
        upperTrigram,
        palace,
        palaceElement,
        generation: step.generation,
        shiPosition,
        yingPosition,
        isSixClash: SIX_CLASH_BINARIES.has(currentBinary),
        isSixHarmony: SIX_HARMONY_BINARIES.has(currentBinary),
        isYouHun: step.generation === "游魂",
        isGuiHun: step.generation === "归魂",
      });
    }
  }

  return map;
})();

export function getAll64Hexagrams(): HexagramMeta[] {
  return [...HEXAGRAM_TABLE.values()];
}

export function getHexagramByBinary(binary: string): HexagramMeta {
  const meta = HEXAGRAM_TABLE.get(binary);
  if (!meta) {
    throw new Error(`Invalid 6-bit hexagram binary: "${binary}"`);
  }
  return meta;
}

export function bitsToBinaryString(bits: readonly BinaryBit[]): string {
  if (bits.length !== 6) {
    throw new Error(`Expected 6 binary bits, got ${bits.length}`);
  }
  return bits.join("");
}

export interface LineNajiaAssignment {
  position: 1 | 2 | 3 | 4 | 5 | 6;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemBranch: string;
  element: FiveElement;
  relative: SixRelative;
}

/**
 * Compute Huntian Jiazi (浑天甲子) stem, branch, element, and Six Relative for all 6 lines
 * of a hexagram, evaluated against `referencePalaceElement` (for changed hexagram, always pass
 * the PRIMARY hexagram's palace element!).
 */
export function assignHexagramNajia(
  binary: string,
  referencePalaceElement?: FiveElement,
): [
  LineNajiaAssignment,
  LineNajiaAssignment,
  LineNajiaAssignment,
  LineNajiaAssignment,
  LineNajiaAssignment,
  LineNajiaAssignment,
] {
  const meta = getHexagramByBinary(binary);
  const palaceElement = referencePalaceElement ?? meta.palaceElement;

  const lowerRule = TRIGRAM_NAJIA[meta.lowerTrigram];
  const upperRule = TRIGRAM_NAJIA[meta.upperTrigram];

  const out: LineNajiaAssignment[] = [];

  for (let i = 0; i < 3; i++) {
    const stem = lowerRule.innerStem;
    const branch = lowerRule.innerBranches[i]!;
    const element = BRANCH_ELEMENT[branch];
    out.push({
      position: (i + 1) as 1 | 2 | 3,
      stem,
      branch,
      stemBranch: `${stem}${branch}`,
      element,
      relative: resolveSixRelative(palaceElement, element),
    });
  }

  for (let i = 0; i < 3; i++) {
    const stem = upperRule.outerStem;
    const branch = upperRule.outerBranches[i]!;
    const element = BRANCH_ELEMENT[branch];
    out.push({
      position: (i + 4) as 4 | 5 | 6,
      stem,
      branch,
      stemBranch: `${stem}${branch}`,
      element,
      relative: resolveSixRelative(palaceElement, element),
    });
  }

  return out as [
    LineNajiaAssignment,
    LineNajiaAssignment,
    LineNajiaAssignment,
    LineNajiaAssignment,
    LineNajiaAssignment,
    LineNajiaAssignment,
  ];
}

export function computeFlyHiddenRelation(
  flyElement: FiveElement,
  hiddenElement: FiveElement,
): FuShenInfo["flyHiddenRelation"] {
  if (flyElement === hiddenElement) return "飞伏比和";
  if (elementProduces(flyElement, hiddenElement)) return "飞生伏";
  if (elementOvercomes(flyElement, hiddenElement)) return "飞克伏";
  if (elementProduces(hiddenElement, flyElement)) return "伏生飞";
  return "伏克飞";
}

const ALL_SIX_RELATIVES: readonly SixRelative[] = [
  "父母",
  "兄弟",
  "子孙",
  "妻财",
  "官鬼",
];

/**
 * Resolve Hidden Spirits (伏神) according to 《卜筮正宗》:
 * Any Six Relative absent from the 6 lines of the PRIMARY hexagram (本卦) is borrowed
 * from the corresponding line(s) of the Pure Palace Hexagram (本宫八纯首卦),
 * together with the Flying-vs-Hidden five-element interaction (飞神生克伏神).
 */
export function resolveFuShenMap(
  primaryMeta: HexagramMeta,
  primaryLines: readonly LineNajiaAssignment[],
): {
  missingRelatives: SixRelative[];
  fuShenByPosition: Map<number, FuShenInfo>;
} {
  const presentInPrimary = new Set<SixRelative>(
    primaryLines.map((line) => line.relative),
  );
  const missingRelatives = ALL_SIX_RELATIVES.filter(
    (rel) => !presentInPrimary.has(rel),
  );

  const fuShenByPosition = new Map<number, FuShenInfo>();
  if (missingRelatives.length === 0) {
    return { missingRelatives, fuShenByPosition };
  }

  const pureBits = TRIGRAM_NAME_TO_BITS[primaryMeta.palace];
  const pureBinary = pureBits + pureBits;
  const pureMeta = getHexagramByBinary(pureBinary);
  const pureLines = assignHexagramNajia(pureBinary, primaryMeta.palaceElement);

  const missingSet = new Set<SixRelative>(missingRelatives);

  for (let i = 0; i < 6; i++) {
    const pureLine = pureLines[i]!;
    if (missingSet.has(pureLine.relative)) {
      const flyLine = primaryLines[i]!;
      fuShenByPosition.set(pureLine.position, {
        stem: pureLine.stem,
        branch: pureLine.branch,
        stemBranch: pureLine.stemBranch,
        element: pureLine.element,
        relative: pureLine.relative,
        sourceHexagram: pureMeta.fullName,
        flyHiddenRelation: computeFlyHiddenRelation(
          flyLine.element,
          pureLine.element,
        ),
      });
    }
  }

  return { missingRelatives, fuShenByPosition };
}
