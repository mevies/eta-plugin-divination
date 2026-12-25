import type {
  LiuyaoChartResult,
  LiuyaoLineDetail,
  ZiweiChartResult,
  ZiweiPalaceInfo,
} from "../types";

function padRightDisplay(text: string, targetWidth: number): string {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    width += code > 0x2e7f ? 2 : 1;
  }
  const pad = Math.max(0, targetWidth - width);
  return text + " ".repeat(pad);
}

function formatYaoBar(yinYang: "阳" | "阴"): string {
  return yinYang === "阳" ? "━━━━━" : "━━ ━━";
}

function formatMovingSymbol(line: LiuyaoLineDetail): string {
  if (!line.isMoving) return "  ";
  return line.rawValue === 9 ? "○→" : "×→";
}

/**
 * Render a compact, monospaced plain-text Jingfang Najia board for LLM consumption and IM channels (WeChat / Telegram / Discord).
 */
export function renderLiuyaoPlainText(chart: LiuyaoChartResult): string {
  const fp = chart.fourPillars;
  const p = chart.primaryHexagram;
  const c = chart.changedHexagram;

  const linesOut: string[] = [];
  linesOut.push(`【六爻排盘】占事：${chart.question}`);
  linesOut.push(
    `时间：${fp.solarDateText}${chart.solarTime?.useTrueSolarTime ? ` (真太阳时 ${chart.solarTime.trueSolarTime})` : ""} | 农历：${fp.lunarDateText}`,
  );
  linesOut.push(
    `四柱：${fp.year}年  ${fp.month}月(月建:${fp.monthBranch})  ${fp.day}日(日辰:${fp.dayBranch})  ${fp.hour}时 | 旬空：${fp.xunKong.join("")}`,
  );
  if (fp.prevJieQi || fp.nextJieQi) {
    linesOut.push(
      `节气：${fp.prevJieQi}${fp.prevJieQiTime ? `(${fp.prevJieQiTime})` : ""} -> ${fp.nextJieQi}${fp.nextJieQiTime ? `(${fp.nextJieQiTime})` : ""}`,
    );
  }

  const hexTitle = c
    ? `本卦：${p.fullName}（${p.palace}宫${p.palaceElement}·${p.generation}）  之  变卦：${c.fullName}（${c.palace}宫${c.palaceElement}·${c.generation}）`
    : `本卦：${p.fullName}（${p.palace}宫${p.palaceElement}·${p.generation}·六静卦）`;
  linesOut.push(hexTitle);
  linesOut.push(`本卦象传：卦辞「${p.judgment}」 | 《大象传》「${p.greatImage}」`);
  if (c) {
    linesOut.push(`之卦象传：卦辞「${c.judgment}」 | 《大象传》「${c.greatImage}」`);
  }

  if (chart.hexagramTags.length > 0 || chart.missingRelatives.length > 0) {
    const parts: string[] = [];
    if (chart.hexagramTags.length > 0) parts.push(`卦象标记：${chart.hexagramTags.join(" / ")}`);
    if (chart.missingRelatives.length > 0) {
      parts.push(`本卦缺亲：${chart.missingRelatives.join("、")}（已挂伏神）`);
    }
    linesOut.push(parts.join(" | "));
  }

  linesOut.push("--------------------------------------------------------------------------------");
  linesOut.push("爻位  六神  伏神(飞伏)          本卦纳甲          世应  动  变爻纳甲      状态与生克");
  linesOut.push("--------------------------------------------------------------------------------");

  // Print top-to-bottom: 上爻 (index 5) down to 初爻 (index 0)
  for (let i = 5; i >= 0; i--) {
    const l = chart.lines[i]!;
    const fuText = l.fuShen
      ? `伏:${l.fuShen.relative}${l.fuShen.stemBranch}${l.fuShen.element}(${l.fuShen.flyHiddenRelation})`
      : "";
    const primaryText = `${l.relative}${l.stemBranch}${l.element} ${formatYaoBar(l.yinYang)}`;
    const syText = l.isShi ? "世" : l.isYing ? "应" : "  ";
    const mvText = formatMovingSymbol(l);

    let changedText = "";
    if (l.changed) {
      const changedYinYang = l.yinYang === "阳" ? "阴" : "阳";
      changedText = `${formatYaoBar(changedYinYang)} ${l.changed.relative}${l.changed.stemBranch}${l.changed.element}`;
    } else if (c) {
      changedText = `${formatYaoBar(l.yinYang)} (静)`;
    }

    const statusParts = Array.from(
      new Set([
        `月${l.relations.monthStrength}`,
        l.relations.dayEffect,
        ...l.tags.filter((t) => t !== "世" && t !== "应" && !t.startsWith("伏")),
      ]),
    );

    const row = [
      padRightDisplay(l.positionLabel, 6),
      padRightDisplay(l.spirit, 6),
      padRightDisplay(fuText, 20),
      padRightDisplay(primaryText, 18),
      padRightDisplay(syText, 4),
      padRightDisplay(mvText, 4),
      padRightDisplay(changedText, 18),
      statusParts.join("·"),
    ].join("");
    linesOut.push(row.trimEnd());
  }

  linesOut.push("--------------------------------------------------------------------------------");
  if (chart.classicalNotes.length > 0) {
    linesOut.push("【原典经传与断诀命中】");
    for (const note of chart.classicalNotes) {
      linesOut.push(`- ${note.source}：「${note.quote}」（触发：${note.trigger}）`);
    }
    linesOut.push("--------------------------------------------------------------------------------");
  }
  return linesOut.join("\n");
}

function formatPalaceLine(p: ZiweiPalaceInfo): string {
  const majors =
    p.majorStars.length > 0
      ? p.majorStars
          .map(
            (s) =>
              `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.natalMutagen ? `[生年${s.natalMutagen}]` : ""}`,
          )
          .join(" ")
      : "（空宫）";
  const minors = p.minorStars
    .map((s) => `${s.name}${s.natalMutagen ? `[生年${s.natalMutagen}]` : ""}`)
    .join(" ");
  const bodyTag = p.isBodyPalace ? "[身]" : "";
  return `[${p.stemBranch}·${padRightDisplay(p.name + bodyTag, 8)} 大限${p.decadalRange[0]}-${p.decadalRange[1]}] 主星：${majors}${minors ? ` | 辅煞：${minors}` : ""}`;
}

/**
 * Render a compact plain-text ZiWei DouShu summary board for LLM consumption and external IM channels.
 */
export function renderZiweiPlainText(chart: ZiweiChartResult): string {
  const meta = chart.astrolabeMeta;
  const tr = chart.transit;
  const focus = chart.focusSummary;

  const out: string[] = [];
  out.push(
    `【紫微斗数命盘】${meta.name} | ${meta.genderLabel} | ${meta.fiveElementsClass} | 命主:${meta.soulStar} 身主:${meta.bodyStar}`,
  );
  out.push(
    `生辰：${meta.calendarType === "lunar" ? "农历" : "公历"} ${meta.inputDate} ${meta.inputTime}${meta.solarTime?.useTrueSolarTime ? ` -> 真太阳时 ${meta.solarTime.trueSolarDate} ${meta.solarTime.trueSolarTime} (${meta.chineseHourName})` : ` (${meta.chineseHourName})`}`,
  );
  out.push(
    `四柱：${meta.chineseFourPillars} | 农历：${meta.lunarDateText} | 命宫:${meta.soulPalaceBranch} 身宫:${meta.bodyPalaceBranch}`,
  );
  out.push(
    `推运目标：${tr.targetSolarDate}（农历 ${tr.targetLunarDate}，虚岁 ${tr.nominalAge}） | 聚焦层级：${focus.surrounded.scopeLabel}`,
  );
  out.push(
    `运限叠宫：${tr.decadal.label}命在${tr.decadal.soulEarthlyBranch}(${tr.decadal.natalPalaceAtSoul}) | ${tr.yearly.label}命在${tr.yearly.soulEarthlyBranch}(${tr.yearly.natalPalaceAtSoul}) | ${tr.daily.label}命在${tr.daily.soulEarthlyBranch}(${tr.daily.natalPalaceAtSoul})`,
  );

  out.push("--------------------------------------------------------------------------------");
  out.push(`【${focus.surrounded.scopeLabel} · 三方四正聚焦】`);
  for (const d of [
    focus.surrounded.target,
    focus.surrounded.opposite,
    focus.surrounded.wealth,
    focus.surrounded.career,
  ]) {
    const majorDesc = d.isEmptyMajor
      ? `空宫(借对宫:${(d.borrowedOppositeMajorStars ?? []).join("/") || "无"})`
      : d.majorStarsText.join(" ");
    const mutDesc = d.activeMutagens.length > 0 ? ` | 四化:${d.activeMutagens.join("、")}` : "";
    out.push(
      `- ${d.role} [${d.stemBranch} ${d.scopePalaceName} / 本命${d.natalPalaceName}]：${majorDesc}${d.minorAndShaStars.length > 0 ? ` | 辅煞:${d.minorAndShaStars.join(" ")}` : ""}${mutDesc}`,
    );
  }

  if (focus.mutagenChains.length > 0) {
    out.push("【四化叠宫引动链】");
    for (const item of focus.mutagenChains.slice(0, 12)) {
      out.push(`- ${item.narrative}`);
    }
  }

  if (focus.keyAlerts.length > 0) {
    out.push(`【关键冲照与共振】${focus.keyAlerts.join("；")}`);
  }

  if (focus.patterns.length > 0) {
    out.push(
      `【命中格局】${focus.patterns
        .map((p) =>
          p.classicalQuote
            ? `${p.name}（${p.evidence} | ${p.classicalSource}：「${p.classicalQuote}」）`
            : `${p.name}(${p.evidence})`,
        )
        .join("；")}`,
    );
  }

  if (focus.classicalNotes.length > 0) {
    out.push("【古籍赋文命中】");
    for (const n of focus.classicalNotes) {
      out.push(`- ${n.source}【${n.target}】：「${n.quote}」`);
    }
  }

  out.push("--------------------------------------------------------------------------------");
  out.push("【本命十二宫全览】");
  for (const p of chart.palaces) {
    out.push(formatPalaceLine(p));
  }
  out.push("--------------------------------------------------------------------------------");
  return out.join("\n");
}
