import type {
  EarthlyBranch,
  HeavenlyStem,
  MutagenChainItem,
  MutagenType,
  PalaceDigest,
  SurroundedPalacesSummary,
  ZiweiFocusSummary,
  ZiweiMutagenStarHit,
  ZiweiPalaceInfo,
  ZiweiPatternHit,
  ZiweiTransitLayer,
  ZiweiTransitScope,
} from "../../types";
import { buildZiweiClassicalNotes, getZiweiPatternClassics } from "./classics";

export const MUTAGEN_ORDER: readonly [MutagenType, MutagenType, MutagenType, MutagenType] = [
  "禄",
  "权",
  "科",
  "忌",
];

/**
 * Standard 10-Heavenly-Stem Four-Mutagen Table (十干四化表: [禄, 权, 科, 忌])
 */
export const STEM_MUTAGEN_TABLE: Record<
  HeavenlyStem,
  readonly [string, string, string, string]
> = {
  甲: ["廉贞", "破军", "武曲", "太阳"],
  乙: ["天机", "天梁", "紫微", "太阴"],
  丙: ["天同", "天机", "文昌", "廉贞"],
  丁: ["太阴", "天同", "天机", "巨门"],
  戊: ["贪狼", "太阴", "右弼", "天机"],
  己: ["武曲", "贪狼", "天梁", "文曲"],
  庚: ["太阳", "武曲", "太阴", "天同"],
  辛: ["巨门", "太阳", "文曲", "文昌"],
  壬: ["天梁", "紫微", "左辅", "武曲"],
  癸: ["破军", "巨门", "太阴", "贪狼"],
};

const SCOPE_LABELS: Record<ZiweiTransitScope, string> = {
  natal: "本命盘",
  yearly: "流年运限",
  monthly: "流月运限",
  daily: "流日运限",
  hourly: "流时运限",
};

const LAYER_LABELS: Record<ZiweiTransitLayer["layer"], string> = {
  decadal: "大限",
  yearly: "流年",
  monthly: "流月",
  daily: "流日",
  hourly: "流时",
};

export function oppositePalaceIndex(idx: number): number {
  return (idx + 6) % 12;
}

export function trinePalaceIndices(idx: number): {
  target: number;
  opposite: number;
  trineA: number;
  trineB: number;
} {
  return {
    target: idx,
    opposite: (idx + 6) % 12,
    trineA: (idx + 4) % 12,
    trineB: (idx + 8) % 12,
  };
}

export function findStarPalaceIndex(
  palaces: readonly ZiweiPalaceInfo[],
  starName: string,
): number {
  for (const p of palaces) {
    if (
      p.majorStars.some((s) => s.name === starName) ||
      p.minorStars.some((s) => s.name === starName) ||
      p.adjectiveStars.some((s) => s.name === starName)
    ) {
      return p.index;
    }
  }
  return -1;
}

function normalizePalaceTitle(name: string): string {
  return name.endsWith("宫") ? name : `${name}宫`;
}

/**
 * Map a transit layer's 4 mutagen stars onto the 12 natal palaces and all active transit palace rings.
 */
export function buildMutagenHits(params: {
  mutagenStars: readonly string[];
  palaces: readonly ZiweiPalaceInfo[];
  decadalNames?: readonly string[];
  yearlyNames?: readonly string[];
  monthlyNames?: readonly string[];
  dailyNames?: readonly string[];
  hourlyNames?: readonly string[];
}): ZiweiMutagenStarHit[] {
  const {
    mutagenStars,
    palaces,
    decadalNames,
    yearlyNames,
    monthlyNames,
    dailyNames,
    hourlyNames,
  } = params;

  const hits: ZiweiMutagenStarHit[] = [];

  for (let i = 0; i < 4; i++) {
    const mutagen = MUTAGEN_ORDER[i]!;
    const starName = mutagenStars[i];
    if (!starName) continue;

    const pIdx = findStarPalaceIndex(palaces, starName);
    if (pIdx < 0) continue;

    const palace = palaces[pIdx]!;
    const oppIdx = oppositePalaceIndex(pIdx);
    const oppPalace = palaces[oppIdx]!;

    hits.push({
      mutagen,
      starName,
      palaceIndex: pIdx,
      earthlyBranch: palace.earthlyBranch,
      natalPalaceName: normalizePalaceTitle(palace.name),
      decadalPalaceName: decadalNames?.[pIdx]
        ? normalizePalaceTitle(decadalNames[pIdx]!)
        : undefined,
      yearlyPalaceName: yearlyNames?.[pIdx]
        ? normalizePalaceTitle(yearlyNames[pIdx]!)
        : undefined,
      monthlyPalaceName: monthlyNames?.[pIdx]
        ? normalizePalaceTitle(monthlyNames[pIdx]!)
        : undefined,
      dailyPalaceName: dailyNames?.[pIdx]
        ? normalizePalaceTitle(dailyNames[pIdx]!)
        : undefined,
      hourlyPalaceName: hourlyNames?.[pIdx]
        ? normalizePalaceTitle(hourlyNames[pIdx]!)
        : undefined,
      oppositePalaceIndex: oppIdx,
      oppositeNatalPalaceName: normalizePalaceTitle(oppPalace.name),
    });
  }

  return hits;
}

function getActiveLayerForScope(
  scope: ZiweiTransitScope,
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  },
): ZiweiTransitLayer | undefined {
  switch (scope) {
    case "natal":
      return undefined;
    case "yearly":
      return layers.yearly;
    case "monthly":
      return layers.monthly;
    case "daily":
      return layers.daily;
    case "hourly":
      return layers.hourly ?? layers.daily;
  }
}

function findPalaceIndexByRoleName(
  palaceNames: readonly string[],
  roleTarget: "命" | "迁" | "财" | "官",
): number {
  for (let i = 0; i < palaceNames.length; i++) {
    const n = palaceNames[i]!;
    if (roleTarget === "命" && n.startsWith("命")) return i;
    if (roleTarget === "迁" && n.startsWith("迁")) return i;
    if (roleTarget === "财" && n.startsWith("财")) return i;
    if (roleTarget === "官" && (n.startsWith("官") || n.startsWith("事"))) return i;
  }
  return 0;
}

function collectActiveMutagenBadgesAtPalace(
  palaceIndex: number,
  palace: ZiweiPalaceInfo,
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  },
  scope: ZiweiTransitScope,
): string[] {
  const badges: string[] = [];

  for (const s of [...palace.majorStars, ...palace.minorStars]) {
    if (s.natalMutagen) {
      badges.push(`生年${s.name}化${s.natalMutagen}`);
    }
  }

  const orderedLayers: ZiweiTransitLayer[] = [layers.decadal, layers.yearly];
  if (scope === "monthly" || scope === "daily" || scope === "hourly") {
    orderedLayers.push(layers.monthly);
  }
  if (scope === "daily" || scope === "hourly") {
    orderedLayers.push(layers.daily);
  }
  if (scope === "hourly" && layers.hourly) {
    orderedLayers.push(layers.hourly);
  }

  if (scope !== "natal") {
    for (const layer of orderedLayers) {
      const prefix = LAYER_LABELS[layer.layer];
      for (const hit of layer.mutagens) {
        if (hit.palaceIndex === palaceIndex) {
          badges.push(`${prefix}${hit.starName}化${hit.mutagen}`);
        } else if (hit.oppositePalaceIndex === palaceIndex && hit.mutagen === "忌") {
          badges.push(`${prefix}${hit.starName}化忌对宫冲照`);
        }
      }
    }
  }

  return badges;
}

function buildPalaceDigest(params: {
  role: PalaceDigest["role"];
  palaceIndex: number;
  palaces: readonly ZiweiPalaceInfo[];
  scopePalaceNames: readonly string[];
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  };
  scope: ZiweiTransitScope;
}): PalaceDigest {
  const { role, palaceIndex, palaces, scopePalaceNames, layers, scope } = params;
  const p = palaces[palaceIndex]!;
  const opp = palaces[oppositePalaceIndex(palaceIndex)]!;

  const formatMajor = (stars: readonly ZiweiPalaceInfo["majorStars"][number][]) =>
    stars.map((s) => {
      const bright = s.brightness ? `(${s.brightness})` : "";
      const mut = s.natalMutagen ? `[生年${s.natalMutagen}]` : "";
      return `${s.name}${bright}${mut}`;
    });

  const isEmptyMajor = p.majorStars.length === 0;
  const majorStarsText = formatMajor(p.majorStars);
  const borrowedOppositeMajorStars = isEmptyMajor
    ? formatMajor(opp.majorStars)
    : undefined;

  const minorAndShaStars = p.minorStars.map((s) => {
    const bright = s.brightness ? `(${s.brightness})` : "";
    const mut = s.natalMutagen ? `[生年${s.natalMutagen}]` : "";
    return `${s.name}${bright}${mut}`;
  });

  const activeLayer = getActiveLayerForScope(scope, layers);
  const transitStars = activeLayer?.transitStarsByPalace[palaceIndex] ?? [];
  const combinedMinor = [
    ...minorAndShaStars,
    ...transitStars.map((ts) => `[流]${ts}`),
  ];

  return {
    role,
    palaceIndex,
    earthlyBranch: p.earthlyBranch,
    stemBranch: p.stemBranch,
    natalPalaceName: normalizePalaceTitle(p.name),
    scopePalaceName: normalizePalaceTitle(scopePalaceNames[palaceIndex] ?? p.name),
    isEmptyMajor,
    majorStarsText,
    borrowedOppositeMajorStars,
    minorAndShaStars: combinedMinor,
    activeMutagens: collectActiveMutagenBadgesAtPalace(
      palaceIndex,
      p,
      layers,
      scope,
    ),
  };
}

/**
 * Extract SanFang-SiZheng (三方四正: 命宫、迁移宫、财帛宫、官禄宫) for the requested transit scope.
 */
export function extractSurroundedSummary(params: {
  scope: ZiweiTransitScope;
  palaces: readonly ZiweiPalaceInfo[];
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  };
}): SurroundedPalacesSummary {
  const { scope, palaces, layers } = params;
  const activeLayer = getActiveLayerForScope(scope, layers);
  const scopePalaceNames = activeLayer
    ? activeLayer.palaceNames
    : palaces.map((p) => p.name);

  const soulIdx = findPalaceIndexByRoleName(scopePalaceNames, "命");
  const oppIdx = findPalaceIndexByRoleName(scopePalaceNames, "迁");
  const wealthIdx = findPalaceIndexByRoleName(scopePalaceNames, "财");
  const careerIdx = findPalaceIndexByRoleName(scopePalaceNames, "官");

  return {
    scope,
    scopeLabel: SCOPE_LABELS[scope],
    target: buildPalaceDigest({
      role: "本宫(命)",
      palaceIndex: soulIdx,
      palaces,
      scopePalaceNames,
      layers,
      scope,
    }),
    opposite: buildPalaceDigest({
      role: "对宫(迁)",
      palaceIndex: oppIdx,
      palaces,
      scopePalaceNames,
      layers,
      scope,
    }),
    wealth: buildPalaceDigest({
      role: "三合(财)",
      palaceIndex: wealthIdx,
      palaces,
      scopePalaceNames,
      layers,
      scope,
    }),
    career: buildPalaceDigest({
      role: "三合(官)",
      palaceIndex: careerIdx,
      palaces,
      scopePalaceNames,
      layers,
      scope,
    }),
  };
}

/**
 * Build Four-Mutagen Overlap & Trigger Chains (四化叠宫引动链 + 自化/飞冲检测).
 */
export function extractMutagenChains(params: {
  scope: ZiweiTransitScope;
  yearStem: HeavenlyStem;
  palaces: readonly ZiweiPalaceInfo[];
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  };
}): { chains: MutagenChainItem[]; keyAlerts: string[] } {
  const { scope, yearStem, palaces, layers } = params;
  const activeLayer = getActiveLayerForScope(scope, layers);
  const scopePalaceNames = activeLayer
    ? activeLayer.palaceNames
    : palaces.map((p) => p.name);

  const chains: MutagenChainItem[] = [];
  const keyAlerts: string[] = [];

  // Helper to append a layer's 4 mutagens into the chain list
  const pushLayerMutagens = (
    sourceLayer: MutagenChainItem["sourceLayer"],
    sourceLabel: string,
    stem: HeavenlyStem,
    hits: readonly ZiweiMutagenStarHit[],
  ) => {
    for (const hit of hits) {
      const targetPalace = palaces[hit.palaceIndex]!;
      const palaceOwnMutagens = STEM_MUTAGEN_TABLE[targetPalace.heavenlyStem];
      const ownStarForSameMutagen =
        palaceOwnMutagens[MUTAGEN_ORDER.indexOf(hit.mutagen)];
      const isSelfMutagen = ownStarForSameMutagen === hit.starName;

      // Does targetPalace's own stem send the same mutagen type into its opposite palace?
      const ownTargetPalaceIdx = ownStarForSameMutagen
        ? findStarPalaceIndex(palaces, ownStarForSameMutagen)
        : -1;
      const fliesToOpposite = ownTargetPalaceIdx === hit.oppositePalaceIndex;

      const scopePalaceName = normalizePalaceTitle(
        scopePalaceNames[hit.palaceIndex] ?? targetPalace.name,
      );
      const decadalPart =
        hit.decadalPalaceName && sourceLayer !== "natal"
          ? ` / 大限${hit.decadalPalaceName}`
          : "";
      const scopePart =
        scope !== "natal" && sourceLayer !== "natal"
          ? `（当前${SCOPE_LABELS[scope].slice(0, 2)}${scopePalaceName}）`
          : "";
      const selfNote = isSelfMutagen
        ? ` [逢本宫${targetPalace.heavenlyStem}干自化${hit.mutagen}]`
        : fliesToOpposite
          ? ` [宫干${targetPalace.heavenlyStem}化${hit.mutagen}飞入对宫${hit.oppositeNatalPalaceName}]`
          : "";

      const clashNote =
        hit.mutagen === "忌"
          ? ` -> 冲照对宫【本命${hit.oppositeNatalPalaceName}】`
          : "";

      const narrative = `${sourceLabel}天干【${stem}】引动【${hit.starName}化${hit.mutagen}】-> 落入【本命${hit.natalPalaceName}${decadalPart}】(${hit.earthlyBranch}宫)${scopePart}${clashNote}${selfNote}`;

      chains.push({
        sourceLayer,
        sourceLabel,
        heavenlyStem: stem,
        mutagen: hit.mutagen,
        starName: hit.starName,
        palaceIndex: hit.palaceIndex,
        earthlyBranch: hit.earthlyBranch,
        natalPalaceName: hit.natalPalaceName,
        scopePalaceName,
        oppositeNatalPalaceName: hit.oppositeNatalPalaceName,
        isSelfMutagen,
        fliesToOpposite,
        narrative,
      });
    }
  };

  // Order chains so the focused scope comes FIRST, followed by supporting layers & natal baseline
  if (scope === "hourly" && layers.hourly) {
    pushLayerMutagens("hourly", "流时", layers.hourly.heavenlyStem, layers.hourly.mutagens);
  }
  if (scope === "daily" || scope === "hourly") {
    pushLayerMutagens("daily", "流日", layers.daily.heavenlyStem, layers.daily.mutagens);
  }
  if (scope === "monthly" || scope === "daily" || scope === "hourly") {
    pushLayerMutagens("monthly", "流月", layers.monthly.heavenlyStem, layers.monthly.mutagens);
  }
  if (scope !== "natal") {
    pushLayerMutagens("yearly", "流年", layers.yearly.heavenlyStem, layers.yearly.mutagens);
    pushLayerMutagens("decadal", "大限", layers.decadal.heavenlyStem, layers.decadal.mutagens);
  }

  // Natal mutagens
  const natalHits: ZiweiMutagenStarHit[] = [];
  for (const mut of MUTAGEN_ORDER) {
    for (const p of palaces) {
      const hitStar = [...p.majorStars, ...p.minorStars].find(
        (s) => s.natalMutagen === mut,
      );
      if (hitStar) {
        const oppIdx = oppositePalaceIndex(p.index);
        natalHits.push({
          mutagen: mut,
          starName: hitStar.name,
          palaceIndex: p.index,
          earthlyBranch: p.earthlyBranch,
          natalPalaceName: normalizePalaceTitle(p.name),
          decadalPalaceName: normalizePalaceTitle(
            layers.decadal.palaceNames[p.index] ?? p.name,
          ),
          oppositePalaceIndex: oppIdx,
          oppositeNatalPalaceName: normalizePalaceTitle(palaces[oppIdx]!.name),
        });
      }
    }
  }
  pushLayerMutagens("natal", "生年", yearStem, natalHits);

  // Detect high-signal resonance alerts (叠忌/冲忌、叠禄、禄忌交战) across active layers
  const jiByPalace = new Map<number, string[]>();
  const luByPalace = new Map<number, string[]>();

  for (const c of chains) {
    if (c.mutagen === "忌") {
      const arr = jiByPalace.get(c.palaceIndex) ?? [];
      arr.push(`${c.sourceLabel}${c.starName}化忌`);
      jiByPalace.set(c.palaceIndex, arr);
    } else if (c.mutagen === "禄") {
      const arr = luByPalace.get(c.palaceIndex) ?? [];
      arr.push(`${c.sourceLabel}${c.starName}化禄`);
      luByPalace.set(c.palaceIndex, arr);
    }
  }

  for (let idx = 0; idx < 12; idx++) {
    const p = palaces[idx]!;
    const opp = palaces[oppositePalaceIndex(idx)]!;
    const pLabel = `${p.earthlyBranch}宫(本命${normalizePalaceTitle(p.name)})`;
    const oppLabel = `${opp.earthlyBranch}宫(本命${normalizePalaceTitle(opp.name)})`;

    const jis = jiByPalace.get(idx) ?? [];
    const oppJis = jiByPalace.get(oppositePalaceIndex(idx)) ?? [];
    const lus = luByPalace.get(idx) ?? [];

    if (jis.length >= 2) {
      keyAlerts.push(`【叠忌聚守】${pLabel}同时汇聚 ${jis.join(" + ")}，冲照${oppLabel}，宜谨防该领域压力或反复。`);
    } else if (jis.length >= 1 && oppJis.length >= 1 && idx < oppositePalaceIndex(idx)) {
      keyAlerts.push(`【对宫忌冲】${pLabel}(${jis.join("/")}) 与 ${oppLabel}(${oppJis.join("/")}) 形成双忌互冲一线。`);
    }

    if (lus.length >= 2) {
      keyAlerts.push(`【双禄叠吉】${pLabel}汇聚 ${lus.join(" + ")}，资源与顺遂度显著增强。`);
    }

    if (lus.length >= 1 && jis.length >= 1) {
      keyAlerts.push(`【禄忌同宫】${pLabel}同时出现 ${lus.join("/")} 与 ${jis.join("/")}，吉凶并见，得中有失或先顺后紧。`);
    }
  }

  return { chains, keyAlerts };
}

/**
 * Deterministic classical ZiWei DouShu pattern detector (常见格局命中检测):
 * - 紫府同宫格 (紫微+天府同守命宫/三方)
 * - 机月同梁格 (命宫三方四正齐会天机、太阴、天同、天梁)
 * - 杀破狼格 (命宫坐七杀/破军/贪狼，三方齐会杀破狼)
 * - 日月并明格 (太阳在巳/辰且太阴在酉/戌入庙旺，会照命宫三方四正)
 * - 火贪格 / 铃贪格 (贪狼与火星或铃星同宫于命/财/官/田)
 * - 禄马交驰格 (禄存或化禄与天马同宫或对宫会照于命宫三方四正)
 * - 羊陀夹忌格 (某宫坐化忌星，且前后邻宫分坐擎羊与陀罗夹制)
 * - 紫府朝垣格 / 府相朝垣格 (天府、天相在三方拱照命宫)
 */
export function detectClassicalPatterns(params: {
  palaces: readonly ZiweiPalaceInfo[];
  surrounded: SurroundedPalacesSummary;
  chains: readonly MutagenChainItem[];
}): ZiweiPatternHit[] {
  const { palaces, surrounded, chains } = params;
  const patterns: ZiweiPatternHit[] = [];

  const natalSoulIdx = palaces.findIndex((p) => p.name.startsWith("命"));
  const focusSoulIdx = surrounded.target.palaceIndex;

  const checkIndicesForPatterns = Array.from(
    new Set([natalSoulIdx >= 0 ? natalSoulIdx : 0, focusSoulIdx]),
  );

  const getPalaceAllStarNames = (idx: number): Set<string> => {
    const p = palaces[idx]!;
    return new Set([
      ...p.majorStars.map((s) => s.name),
      ...p.minorStars.map((s) => s.name),
      ...p.adjectiveStars.map((s) => s.name),
    ]);
  };

  const getSurroundedStarNames = (idx: number): Set<string> => {
    const { target, opposite, trineA, trineB } = trinePalaceIndices(idx);
    const out = new Set<string>();
    for (const i of [target, opposite, trineA, trineB]) {
      for (const name of getPalaceAllStarNames(i)) out.add(name);
    }
    return out;
  };

  // 1. 紫府同宫格 (紫微 + 天府 in same palace at 寅 or 申)
  for (const p of palaces) {
    const names = getPalaceAllStarNames(p.index);
    if (names.has("紫微") && names.has("天府")) {
      const isSoulOrFocus = checkIndicesForPatterns.includes(p.index);
      const inFocusTrine = [
        surrounded.target.palaceIndex,
        surrounded.opposite.palaceIndex,
        surrounded.wealth.palaceIndex,
        surrounded.career.palaceIndex,
      ].includes(p.index);
      if (isSoulOrFocus || inFocusTrine) {
        patterns.push({
          code: "zi_fu_tong_gong",
          name: "紫府同宫格",
          category: "auspicious",
          palacesInvolved: [`${p.earthlyBranch}宫(${normalizePalaceTitle(p.name)})`],
          evidence: `紫微、天府同坐${p.earthlyBranch}宫（本命${normalizePalaceTitle(p.name)}），主稳重持重、格局宏阔。`,
        });
      }
    }
  }

  // 1b. 紫府朝垣格 & 府相朝垣格 (紫微/天府 或 天府/天相 在三方四正朝拱命宫)
  for (const anchorIdx of checkIndicesForPatterns) {
    const anchorPalace = palaces[anchorIdx]!;
    const labelPrefix = anchorIdx === natalSoulIdx ? "本命命宫" : `${surrounded.scopeLabel}命宫`;
    const { opposite, trineA, trineB } = trinePalaceIndices(anchorIdx);
    const archIndices = [opposite, trineA, trineB];
    const ziPalace = palaces.find((p) => p.majorStars.some((s) => s.name === "紫微"));
    const fuPalace = palaces.find((p) => p.majorStars.some((s) => s.name === "天府"));
    const xiangPalace = palaces.find((p) => p.majorStars.some((s) => s.name === "天相"));

    // 紫府朝垣格：紫微与天府分居三方（财帛/官禄/迁移）朝拱命宫（非同坐命宫）
    if (
      ziPalace &&
      fuPalace &&
      ziPalace.index !== fuPalace.index &&
      archIndices.includes(ziPalace.index) &&
      archIndices.includes(fuPalace.index) &&
      !patterns.some((x) => x.code === "zi_fu_chao_yuan")
    ) {
      patterns.push({
        code: "zi_fu_chao_yuan",
        name: "紫府朝垣格",
        category: "auspicious",
        palacesInvolved: [
          `${anchorPalace.earthlyBranch}宫(${labelPrefix})`,
          `${ziPalace.earthlyBranch}宫(紫微)`,
          `${fuPalace.earthlyBranch}宫(天府)`,
        ],
        evidence: `紫微在${ziPalace.earthlyBranch}宫、天府在${fuPalace.earthlyBranch}宫于三方四正朝拱${labelPrefix}（${anchorPalace.earthlyBranch}宫），主平台稳固、爵禄丰厚。`,
      });
    }

    // 府相朝垣格：天府与天相分居三方（财帛/官禄/迁移）拱照命宫
    if (
      fuPalace &&
      xiangPalace &&
      fuPalace.index !== anchorIdx &&
      xiangPalace.index !== anchorIdx &&
      archIndices.includes(fuPalace.index) &&
      archIndices.includes(xiangPalace.index) &&
      !patterns.some((x) => x.code === "fu_xiang_chao_yuan")
    ) {
      patterns.push({
        code: "fu_xiang_chao_yuan",
        name: "府相朝垣格",
        category: "auspicious",
        palacesInvolved: [
          `${anchorPalace.earthlyBranch}宫(${labelPrefix})`,
          `${fuPalace.earthlyBranch}宫(天府)`,
          `${xiangPalace.earthlyBranch}宫(天相)`,
        ],
        evidence: `天府在${fuPalace.earthlyBranch}宫、天相在${xiangPalace.earthlyBranch}宫于三方拱照${labelPrefix}（${anchorPalace.earthlyBranch}宫），主衣禄宽裕、重信守诺、人脉得力。`,
      });
    }
  }

  // 2. 机月同梁格 & 杀破狼格 on Natal Soul and Focused Scope Soul
  for (const anchorIdx of checkIndicesForPatterns) {
    const anchorPalace = palaces[anchorIdx]!;
    const labelPrefix = anchorIdx === natalSoulIdx ? "本命命宫" : `${surrounded.scopeLabel}命宫`;
    const trineStars = getSurroundedStarNames(anchorIdx);
    const anchorStars = getPalaceAllStarNames(anchorIdx);

    if (
      ["天机", "太阴", "天同", "天梁"].every((s) => trineStars.has(s)) &&
      !patterns.some((x) => x.code === "ji_yue_tong_liang")
    ) {
      patterns.push({
        code: "ji_yue_tong_liang",
        name: "机月同梁格",
        category: "structural",
        palacesInvolved: [`${anchorPalace.earthlyBranch}宫(${labelPrefix})三方四正`],
        evidence: `${labelPrefix}（${anchorPalace.earthlyBranch}宫）三方四正齐会天机、太阴、天同、天梁，利策划、专业幕僚、制度化与公职体系。`,
      });
    }

    if (
      (["七杀", "破军", "贪狼"].some((s) => anchorStars.has(s)) ||
        ["七杀", "破军", "贪狼"].every((s) => trineStars.has(s))) &&
      ["七杀", "破军", "贪狼"].every((s) => trineStars.has(s)) &&
      !patterns.some((x) => x.code === "sha_po_lang")
    ) {
      patterns.push({
        code: "sha_po_lang",
        name: "杀破狼格",
        category: "structural",
        palacesInvolved: [`${anchorPalace.earthlyBranch}宫(${labelPrefix})三方四正`],
        evidence: `${labelPrefix}（${anchorPalace.earthlyBranch}宫）三方会齐七杀、破军、贪狼（竹箩三限/开创格局），主变动、开拓与破旧立新。`,
      });
    }
  }

  // 3. 日月并明格 (太阳入庙旺 + 太阴入庙旺 in SanFang-SiZheng of natal or focus soul)
  const sunPalace = palaces.find((p) => p.majorStars.some((s) => s.name === "太阳"));
  const moonPalace = palaces.find((p) => p.majorStars.some((s) => s.name === "太阴"));
  if (sunPalace && moonPalace) {
    const sunStar = sunPalace.majorStars.find((s) => s.name === "太阳")!;
    const moonStar = moonPalace.majorStars.find((s) => s.name === "太阴")!;
    const brightSet = new Set(["庙", "旺"]);
    if (
      sunStar.brightness &&
      moonStar.brightness &&
      brightSet.has(sunStar.brightness) &&
      brightSet.has(moonStar.brightness)
    ) {
      for (const anchorIdx of checkIndicesForPatterns) {
        const { target, opposite, trineA, trineB } = trinePalaceIndices(anchorIdx);
        const set4 = new Set([target, opposite, trineA, trineB]);
        if (set4.has(sunPalace.index) && set4.has(moonPalace.index)) {
          patterns.push({
            code: "ri_yue_bing_ming",
            name: "日月并明格",
            category: "auspicious",
            palacesInvolved: [
              `${sunPalace.earthlyBranch}宫(太阳${sunStar.brightness})`,
              `${moonPalace.earthlyBranch}宫(太阴${moonStar.brightness})`,
            ],
            evidence: `太阳在${sunPalace.earthlyBranch}(${sunStar.brightness})、太阴在${moonPalace.earthlyBranch}(${moonStar.brightness})俱居庙旺并会照命宫三方四正，主光明磊落、贵人提携。`,
          });
          break;
        }
      }
    }
  }

  // 4. 火贪格 / 铃贪格 (贪狼 + 火星/铃星 in same palace)
  for (const p of palaces) {
    const names = getPalaceAllStarNames(p.index);
    if (names.has("贪狼") && names.has("火星")) {
      patterns.push({
        code: "huo_tan",
        name: "火贪格",
        category: "auspicious",
        palacesInvolved: [`${p.earthlyBranch}宫(${normalizePalaceTitle(p.name)})`],
        evidence: `贪狼与火星同守${p.earthlyBranch}宫（本命${normalizePalaceTitle(p.name)}），主突发机遇或横发突破。`,
      });
    }
    if (names.has("贪狼") && names.has("铃星")) {
      patterns.push({
        code: "ling_tan",
        name: "铃贪格",
        category: "auspicious",
        palacesInvolved: [`${p.earthlyBranch}宫(${normalizePalaceTitle(p.name)})`],
        evidence: `贪狼与铃星同守${p.earthlyBranch}宫（本命${normalizePalaceTitle(p.name)}），主奇思突进与意外收获。`,
      });
    }
  }

  // 5. 禄马交驰格 (禄存 or active 化禄 + 天马 in same or opposite/trine palace)
  const luPalaceIndices = new Set<number>();
  for (const p of palaces) {
    const names = getPalaceAllStarNames(p.index);
    if (
      names.has("禄存") ||
      [...p.majorStars, ...p.minorStars].some((s) => s.natalMutagen === "禄")
    ) {
      luPalaceIndices.add(p.index);
    }
  }
  for (const c of chains) {
    if (c.mutagen === "禄") luPalaceIndices.add(c.palaceIndex);
  }
  for (const p of palaces) {
    const names = getPalaceAllStarNames(p.index);
    if (names.has("天马")) {
      const oppIdx = oppositePalaceIndex(p.index);
      if (luPalaceIndices.has(p.index) || luPalaceIndices.has(oppIdx)) {
        patterns.push({
          code: "lu_ma_jiao_chi",
          name: "禄马交驰格",
          category: "auspicious",
          palacesInvolved: [`${p.earthlyBranch}宫(${normalizePalaceTitle(p.name)})`],
          evidence: `天马居${p.earthlyBranch}宫（本命${normalizePalaceTitle(p.name)}）与禄星（禄存/化禄）同宫或对宫交驰，利远行、异地开拓与动中生财。`,
        });
      }
    }
  }

  // 6. 羊陀夹忌格 (Palace holds natal or active 化忌, flanked by 擎羊 & 陀罗 at (idx-1) and (idx+1))
  const jiPalaces = new Map<number, string[]>();
  for (const c of chains) {
    if (c.mutagen === "忌") {
      const list = jiPalaces.get(c.palaceIndex) ?? [];
      list.push(`${c.sourceLabel}${c.starName}化忌`);
      jiPalaces.set(c.palaceIndex, list);
    }
  }
  for (const [idx, jiLabels] of jiPalaces.entries()) {
    const prevIdx = (idx + 11) % 12;
    const nextIdx = (idx + 1) % 12;
    const prevStars = getPalaceAllStarNames(prevIdx);
    const nextStars = getPalaceAllStarNames(nextIdx);
    const flankedByYangTuo =
      (prevStars.has("擎羊") && nextStars.has("陀罗")) ||
      (prevStars.has("陀罗") && nextStars.has("擎羊"));
    if (flankedByYangTuo) {
      const p = palaces[idx]!;
      patterns.push({
        code: "yang_tuo_jia_ji",
        name: "羊陀夹忌格",
        category: "cautionary",
        palacesInvolved: [
          `${palaces[prevIdx]!.earthlyBranch}宫`,
          `${p.earthlyBranch}宫(${normalizePalaceTitle(p.name)})`,
          `${palaces[nextIdx]!.earthlyBranch}宫`,
        ],
        evidence: `${p.earthlyBranch}宫（本命${normalizePalaceTitle(p.name)}）坐 ${jiLabels.join("/")}，且被邻宫擎羊、陀罗相夹，主进退受制，宜守成避险。`,
      });
    }
  }

  return patterns.map((pt) => {
    const cls = getZiweiPatternClassics(pt.code);
    return cls
      ? {
          ...pt,
          classicalSource: cls.source,
          classicalQuote: cls.quote,
        }
      : pt;
  });
}

/**
 * Build complete focused transit summary (三方四正 + 四化叠宫引动链 + 关键告警 + 常见格局 + 古籍原典赋文).
 */
export function buildZiweiFocusSummary(params: {
  scope: ZiweiTransitScope;
  targetDate: string;
  targetLunarDate: string;
  yearStem: HeavenlyStem;
  palaces: readonly ZiweiPalaceInfo[];
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    monthly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
    hourly?: ZiweiTransitLayer;
  };
}): ZiweiFocusSummary {
  const surrounded = extractSurroundedSummary({
    scope: params.scope,
    palaces: params.palaces,
    layers: params.layers,
  });

  const { chains, keyAlerts } = extractMutagenChains({
    scope: params.scope,
    yearStem: params.yearStem,
    palaces: params.palaces,
    layers: params.layers,
  });

  const patterns = detectClassicalPatterns({
    palaces: params.palaces,
    surrounded,
    chains,
  });

  const classicalNotes = buildZiweiClassicalNotes({
    palaces: params.palaces,
    surrounded,
    patterns,
    keyAlerts,
  });

  return {
    scope: params.scope,
    targetDate: params.targetDate,
    targetLunarDate: params.targetLunarDate,
    surrounded,
    mutagenChains: chains,
    keyAlerts,
    patterns,
    classicalNotes,
  };
}

// Re-export EarthlyBranch for type usage consistency
export type { EarthlyBranch };
