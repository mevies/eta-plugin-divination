import type { LiuyaoChartResult, LiuyaoLineDetail } from "../types";
import {
  BASE_DIVINATION_CSS,
  escapeHtml,
  safeInlineJson,
  wrapStandaloneArtifactHtml,
} from "./theme";

const LIUYAO_CSS = `
${BASE_DIVINATION_CSS}
.ly-card{border:1px solid var(--dv-border);background:var(--dv-bg)}
.ly-head{padding:10px 12px;border-bottom:1px solid var(--dv-border);display:grid;gap:6px;background:var(--dv-surface)}
.ly-title-row{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}
.ly-q{font-size:13px;line-height:18px;font-weight:600;color:var(--dv-fg)}
.ly-meta{font-size:11px;color:var(--dv-muted);font-family:var(--dv-mono)}
.ly-strip{padding:8px 12px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px}
.ly-pillar{font-family:var(--dv-mono);padding:1px 6px;border:1px solid var(--dv-border);background:var(--dv-surface)}
.ly-pillar strong{font-weight:600;color:var(--dv-fg)}
.ly-toolbar{padding:6px 12px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.ly-hex-pair{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--dv-border)}
.ly-hex-col{padding:8px 12px}
.ly-hex-col+.ly-hex-col{border-left:1px solid var(--dv-border)}
.ly-hex-name{font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ly-hex-sub{font-size:11px;color:var(--dv-muted);margin-top:2px}
.ly-rows{display:grid}
.ly-row{border-bottom:1px solid var(--dv-border);transition:background-color 60ms linear}
.ly-row:last-child{border-bottom:none}
.ly-row.is-moving{background:var(--dv-surface)}
.ly-row.is-selected{outline:1px solid var(--dv-active);outline-offset:-1px}
.ly-row-main{display:grid;grid-template-columns:40px 38px 1fr 28px 1fr;align-items:center;gap:6px;padding:7px 12px;cursor:pointer}
.ly-pos{font-family:var(--dv-mono);font-size:11px;color:var(--dv-muted)}
.ly-sp{font-size:11px;color:var(--dv-muted)}
.ly-side{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.ly-najia{font-family:var(--dv-mono);font-size:12px;white-space:nowrap;display:flex;align-items:center;gap:4px}
.ly-bar{display:inline-flex;align-items:center;width:56px;height:10px;flex-shrink:0}
.ly-bar-yang{width:100%;height:4px;background:var(--dv-fg)}
.ly-bar-yin{display:flex;justify-content:space-between;width:100%;height:4px}
.ly-bar-yin span{width:42%;height:4px;background:var(--dv-fg)}
.ly-row.is-moving .ly-bar-pri .ly-bar-yang,.ly-row.is-moving .ly-bar-pri .ly-bar-yin span{background:var(--dv-warn-fg)}
.ly-mv{font-family:var(--dv-mono);font-size:12px;font-weight:600;text-align:center;color:var(--dv-warn-fg)}
.ly-tags{padding:0 12px 6px 84px;display:flex;flex-wrap:wrap;gap:4px}
.ly-fushen{display:none;padding:5px 12px 6px 84px;border-top:1px dashed var(--dv-border);background:var(--dv-surface);font-family:var(--dv-mono);font-size:11px;color:var(--dv-info-fg)}
.eta-div-root[data-show-fushen="1"] .ly-fushen.has-fu{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ly-row[data-fu-open="1"] .ly-fushen.has-fu{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ly-classics{padding:8px 12px;border-top:1px solid var(--dv-border);display:grid;gap:4px;font-size:11px;background:var(--dv-bg)}
.ly-classic-item{line-height:16px;color:var(--dv-fg)}
.ly-classic-src{font-family:var(--dv-mono);color:var(--dv-info-fg);font-weight:600}
.ly-classic-trig{color:var(--dv-muted)}
.ly-detail{padding:8px 12px;border-top:1px solid var(--dv-border);background:var(--dv-surface);font-size:11px;color:var(--dv-fg);font-family:var(--dv-mono)}
@media (max-width:520px){
  .ly-row-main{grid-template-columns:34px 32px 1fr 22px 1fr;padding:6px 8px;gap:4px}
  .ly-bar{width:40px}
  .ly-tags,.ly-fushen{padding-left:8px}
}
`.trim();

function renderYaoSvgOrBar(yinYang: "阳" | "阴", extraClass: string): string {
  if (yinYang === "阳") {
    return `<span class="ly-bar ${extraClass}" aria-label="阳爻 ━━━━━"><span class="ly-bar-yang"></span></span>`;
  }
  return `<span class="ly-bar ${extraClass}" aria-label="阴爻 ━━ ━━"><span class="ly-bar-yin"><span></span><span></span></span></span>`;
}

function classifyTagBadge(tag: string): string {
  if (tag === "月破" || tag === "日破" || tag.includes("回头克") || tag.includes("化墓") || tag.includes("化绝") || tag.includes("反吟")) {
    return "eta-div-badge eta-div-badge--err";
  }
  if (tag === "暗动" || tag.startsWith("动(") || tag.includes("旬空") || tag.includes("伏吟") || tag.includes("退神")) {
    return "eta-div-badge eta-div-badge--warn";
  }
  if (tag.includes("回头生") || tag.includes("进神") || tag === "月合" || tag === "日合") {
    return "eta-div-badge eta-div-badge--ok";
  }
  if (tag === "世" || tag === "应") {
    return "eta-div-badge eta-div-badge--info";
  }
  return "eta-div-badge";
}

function renderLineRow(line: LiuyaoLineDetail, hasChangedHexagram: boolean): string {
  const syBadge = line.isShi
    ? `<span class="eta-div-badge eta-div-badge--info">世</span>`
    : line.isYing
      ? `<span class="eta-div-badge">应</span>`
      : "";

  const mvSym = line.isMoving ? (line.rawValue === 9 ? "○" : "×") : "·";
  const changedYinYang: "阳" | "阴" = line.isMoving
    ? line.yinYang === "阳"
      ? "阴"
      : "阳"
    : line.yinYang;

  const changedCell = line.changed
    ? `<div class="ly-side">
        ${renderYaoSvgOrBar(changedYinYang, "ly-bar-chg")}
        <span class="ly-najia">${escapeHtml(line.changed.relative)}${escapeHtml(line.changed.stemBranch)}${escapeHtml(line.changed.element)}</span>
      </div>`
    : hasChangedHexagram
      ? `<div class="ly-side">
          ${renderYaoSvgOrBar(changedYinYang, "ly-bar-chg")}
          <span class="ly-najia" style="color:var(--dv-subtle)">${escapeHtml(line.relative)}${escapeHtml(line.stemBranch)} (静)</span>
        </div>`
      : `<div class="ly-side"><span class="ly-najia" style="color:var(--dv-subtle)">静爻无变</span></div>`;

  const displayTags = Array.from(
    new Set([
      `月${line.relations.monthStrength}`,
      line.relations.dayEffect,
      ...line.tags.filter((t) => t !== "世" && t !== "应" && !t.startsWith("伏")),
      ...(line.fuShen ? [`伏:${line.fuShen.relative}${line.fuShen.stemBranch}`] : []),
    ]),
  );

  const fuRow = line.fuShen
    ? `<div class="ly-fushen has-fu">
        <span>[伏神] ${escapeHtml(line.fuShen.relative)}${escapeHtml(line.fuShen.stemBranch)}(${escapeHtml(line.fuShen.element)})</span>
        <span>来源：${escapeHtml(line.fuShen.sourceHexagram)}</span>
        <span>飞伏关系：<strong>${escapeHtml(line.fuShen.flyHiddenRelation)}</strong></span>
      </div>`
    : `<div class="ly-fushen"></div>`;

  const detailSummary = [
    `${line.positionLabel}(${line.spirit})`,
    `爻辞:${line.yaoCi}`,
    `本爻:${line.relative}${line.stemBranch}${line.element}`,
    line.isShi ? "持世" : line.isYing ? "临应" : "",
    line.changed ? `动变:${line.changed.relative}${line.changed.stemBranch}${line.changed.element}` : "静爻",
    `月建:${line.relations.monthStrength}${line.relations.isMonthBroken ? "/月破" : ""}`,
    `日辰:${line.relations.dayEffect}${line.relations.isDarkMove ? "/暗动" : ""}${line.relations.isDayBroken ? "/日破" : ""}`,
    line.relations.isXunKong ? `旬空:${line.relations.xunKongStatus}` : "不空",
    line.fuShen ? `伏神:${line.fuShen.relative}${line.fuShen.stemBranch}(${line.fuShen.flyHiddenRelation})` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  return `<div class="ly-row${line.isMoving ? " is-moving" : ""}" data-ly-pos="${line.position}" data-ly-detail="${escapeHtml(detailSummary)}">
    <div class="ly-row-main">
      <span class="ly-pos">${escapeHtml(line.positionLabel)}</span>
      <span class="ly-sp">${escapeHtml(line.spirit)}</span>
      <div class="ly-side">
        <span class="ly-najia">${escapeHtml(line.relative)}${escapeHtml(line.stemBranch)}${escapeHtml(line.element)} ${syBadge}</span>
        ${renderYaoSvgOrBar(line.yinYang, "ly-bar-pri")}
      </div>
      <span class="ly-mv" title="${line.isMoving ? (line.rawValue === 9 ? "老阳动 ○" : "老阴动 ×") : "静爻"}">${mvSym}</span>
      ${changedCell}
    </div>
    <div class="ly-tags">${displayTags.map((t) => `<span class="${classifyTagBadge(t)}">${escapeHtml(t)}</span>`).join("")}</div>
    ${fuRow}
  </div>`;
}

/**
 * Render an interactive LiuYao HTML widget fragment strictly < 30KB for Eta `show_widget`.
 */
export function renderLiuyaoWidgetHtml(chart: LiuyaoChartResult): string {
  const fp = chart.fourPillars;
  const p = chart.primaryHexagram;
  const c = chart.changedHexagram;

  // Quick alert summary chips for top bar (暗动 / 月破 / 日破 / 旬空)
  const darkMoves = chart.lines.filter((l) => l.relations.isDarkMove).map((l) => `${l.positionLabel}${l.branch}`);
  const monthBroken = chart.lines.filter((l) => l.relations.isMonthBroken).map((l) => `${l.positionLabel}${l.branch}`);
  const dayBroken = chart.lines.filter((l) => l.relations.isDayBroken).map((l) => `${l.positionLabel}${l.branch}`);
  const xunKongLines = chart.lines
    .filter((l) => l.relations.isXunKong)
    .map((l) => `${l.positionLabel}${l.branch}(${l.relations.xunKongStatus})`);
  const fuCount = chart.lines.filter((l) => Boolean(l.fuShen)).length;

  const quickChips: string[] = [];
  if (darkMoves.length > 0) {
    quickChips.push(`<span class="eta-div-badge eta-div-badge--warn">暗动:${escapeHtml(darkMoves.join("/"))}</span>`);
  }
  if (monthBroken.length > 0) {
    quickChips.push(`<span class="eta-div-badge eta-div-badge--err">月破:${escapeHtml(monthBroken.join("/"))}</span>`);
  }
  if (dayBroken.length > 0) {
    quickChips.push(`<span class="eta-div-badge eta-div-badge--err">日破:${escapeHtml(dayBroken.join("/"))}</span>`);
  }
  if (xunKongLines.length > 0) {
    quickChips.push(`<span class="eta-div-badge eta-div-badge--warn">逢空:${escapeHtml(xunKongLines.join("/"))}</span>`);
  }
  for (const ht of chart.hexagramTags) {
    quickChips.push(`<span class="eta-div-badge eta-div-badge--info">${escapeHtml(ht)}</span>`);
  }

  const rowsHtml: string[] = [];
  for (let i = 5; i >= 0; i--) {
    rowsHtml.push(renderLineRow(chart.lines[i]!, Boolean(c)));
  }

  const rootId = `eta-ly-${Math.abs(hashCode(chart.castTimeIso + chart.question))}`;

  return `<style>${LIUYAO_CSS}</style>
<div class="eta-div-root ly-card" id="${rootId}" data-show-fushen="${chart.missingRelatives.length > 0 ? "1" : "0"}">
  <div class="ly-head">
    <div class="ly-title-row">
      <div class="ly-q">六爻纳甲盘 · ${escapeHtml(chart.question)}</div>
      <div class="ly-meta">${escapeHtml(fp.solarDateText)} · ${escapeHtml(fp.lunarDateText)}</div>
    </div>
  </div>
  <div class="ly-strip">
    <span class="ly-pillar">年 <strong>${escapeHtml(fp.year)}</strong></span>
    <span class="ly-pillar">月建 <strong>${escapeHtml(fp.month)}</strong></span>
    <span class="ly-pillar">日辰 <strong>${escapeHtml(fp.day)}</strong></span>
    <span class="ly-pillar">时 <strong>${escapeHtml(fp.hour)}</strong></span>
    <span class="ly-pillar">旬空 <strong>${escapeHtml(fp.xunKong.join(""))}</strong></span>
    ${fp.prevJieQi ? `<span class="ly-pillar">节气 <strong>${escapeHtml(fp.prevJieQi)}</strong></span>` : ""}
    ${quickChips.join("")}
  </div>
  <div class="ly-toolbar">
    <span style="font-size:11px;color:var(--dv-muted)">起卦：${escapeHtml(chart.method)}（动爻：${chart.movingPositions.length > 0 ? chart.movingPositions.join(",") : "无/静卦"}）${chart.missingRelatives.length > 0 ? ` · 缺${escapeHtml(chart.missingRelatives.join("、"))}` : ""}</span>
    <div style="display:flex;gap:6px">
      ${fuCount > 0 ? `<button type="button" data-action="toggle-fushen" aria-pressed="${chart.missingRelatives.length > 0 ? "true" : "false"}">伏神 (${fuCount})</button>` : ""}
    </div>
  </div>
  <div class="ly-hex-pair">
    <div class="ly-hex-col">
      <div class="ly-hex-name">
        <span>本卦：${escapeHtml(p.fullName)}</span>
        <span class="eta-div-badge">${escapeHtml(p.palace)}宫${escapeHtml(p.palaceElement)}·${escapeHtml(p.generation)}</span>
      </div>
      <div class="ly-hex-sub">卦辞：${escapeHtml(p.judgment)}</div>
      <div class="ly-hex-sub">大象传：${escapeHtml(p.greatImage)}</div>
    </div>
    <div class="ly-hex-col">
      ${
        c
          ? `<div class="ly-hex-name">
              <span>之卦：${escapeHtml(c.fullName)}</span>
              <span class="eta-div-badge">${escapeHtml(c.palace)}宫${escapeHtml(c.palaceElement)}·${escapeHtml(c.generation)}</span>
            </div>
            <div class="ly-hex-sub">卦辞：${escapeHtml(c.judgment)}</div>
            <div class="ly-hex-sub">大象传：${escapeHtml(c.greatImage)}</div>`
          : `<div class="ly-hex-name"><span style="color:var(--dv-muted)">之卦：六爻安静（无变卦）</span></div>
            <div class="ly-hex-sub">以本卦卦辞、世爻爻辞及用神旺衰参断</div>`
      }
    </div>
  </div>
  <div class="ly-rows">
    ${rowsHtml.join("\n")}
  </div>
  ${
    chart.classicalNotes.length > 0
      ? `<div class="ly-classics" data-role="ly-classics">${chart.classicalNotes
          .map(
            (n) =>
              `<div class="ly-classic-item"><span class="ly-classic-src">${escapeHtml(n.source)}</span>：${escapeHtml(n.quote)} <span class="ly-classic-trig">[${escapeHtml(n.trigger)}]</span></div>`,
          )
          .join("")}</div>`
      : ""
  }
  <div class="ly-detail" data-role="ly-inspector">点击任意一爻可查看该爻完整《周易》爻辞、纳甲生克与飞伏摘要。</div>
</div>
<script>
(function(){
  var root = document.getElementById("${rootId}");
  if (!root) return;
  var fuBtn = root.querySelector('[data-action="toggle-fushen"]');
  if (fuBtn) {
    fuBtn.addEventListener("click", function(){
      var next = root.getAttribute("data-show-fushen") === "1" ? "0" : "1";
      root.setAttribute("data-show-fushen", next);
      fuBtn.setAttribute("aria-pressed", next === "1" ? "true" : "false");
    });
  }
  var inspector = root.querySelector('[data-role="ly-inspector"]');
  var rows = root.querySelectorAll(".ly-row");
  for (var i = 0; i < rows.length; i++) {
    (function(row){
      row.addEventListener("click", function(){
        for (var j = 0; j < rows.length; j++) rows[j].classList.remove("is-selected");
        row.classList.add("is-selected");
        var open = row.getAttribute("data-fu-open") === "1" ? "0" : "1";
        row.setAttribute("data-fu-open", open);
        if (inspector) {
          inspector.textContent = row.getAttribute("data-ly-detail") || "";
        }
      });
    })(rows[i]);
  }
})();
</script>`;
}

/**
 * Render a standalone sandbox-safe `index.html` for `publish_artifact` / `artifactHtmlPath`.
 */
export function renderLiuyaoArtifactHtml(chart: LiuyaoChartResult): string {
  const fragmentHtml = renderLiuyaoWidgetHtml(chart);
  const title = `六爻排盘 · ${chart.primaryHexagram.fullName}${chart.changedHexagram ? ` 之 ${chart.changedHexagram.fullName}` : ""} · ${chart.question}`;
  return wrapStandaloneArtifactHtml({
    title,
    fragmentHtml,
    extraPayloadJson: safeInlineJson(chart),
  });
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return h;
}
