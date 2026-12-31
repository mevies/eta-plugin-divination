import type {
  HexagramMeta,
  MeihuaChartResult,
  MeihuaLineDetail,
  MeihuaRelationItem,
  MeihuaRelationLevel,
} from "../types";
import {
  BASE_DIVINATION_CSS,
  escapeHtml,
  safeInlineJson,
  wrapStandaloneArtifactHtml,
} from "./theme";

const MEIHUA_CSS = `
${BASE_DIVINATION_CSS}
.mh-card{border:1px solid var(--dv-border);background:var(--dv-bg)}
.mh-head{padding:10px 12px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;background:var(--dv-surface)}
.mh-title{font-size:13px;line-height:18px;font-weight:600}
.mh-meta{font-size:11px;color:var(--dv-muted);font-family:var(--dv-mono)}
.mh-strip{padding:7px 12px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;gap:6px;font-size:11px}
.mh-pill{font-family:var(--dv-mono);padding:1px 6px;border:1px solid var(--dv-border);background:var(--dv-surface)}
.mh-pill strong{font-weight:600}
.mh-scope{padding:8px 12px;border-bottom:1px solid var(--dv-border);font-size:11px;line-height:16px;color:var(--dv-muted);background:var(--dv-surface)}
.mh-scope b{color:var(--dv-warn-fg)}
.mh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid var(--dv-border)}
.mh-col{padding:8px 10px;min-width:0}
.mh-col+.mh-col{border-left:1px solid var(--dv-border)}
.mh-col-head{display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:11px;color:var(--dv-muted);margin-bottom:4px}
.mh-hex-name{font-size:13px;font-weight:600;margin-bottom:2px}
.mh-trigrams{font-size:10px;color:var(--dv-muted);line-height:15px;margin-bottom:5px}
.mh-lines{display:grid;gap:2px}
.mh-line{display:grid;grid-template-columns:30px 1fr 22px;align-items:center;gap:4px;height:14px;font-family:var(--dv-mono);font-size:10px;color:var(--dv-muted)}
.mh-bar{display:flex;align-items:center;height:8px}
.mh-yang{width:100%;height:4px;background:var(--dv-fg)}
.mh-yin{display:flex;justify-content:space-between;width:100%;height:4px}
.mh-yin span{width:42%;height:4px;background:var(--dv-fg)}
.mh-line.is-moving .mh-yang,.mh-line.is-moving .mh-yin span{background:var(--dv-warn-fg)}
.mh-move{font-size:9px;color:var(--dv-warn-fg);text-align:right}
.mh-judge{font-size:10px;line-height:15px;color:var(--dv-muted);margin-top:5px}
.mh-bu{padding:10px 12px;border-bottom:1px solid var(--dv-border)}
.mh-sec-title{font-size:11px;font-weight:600;letter-spacing:.02em;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.mh-bu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.mh-bu-cell{border:1px solid var(--dv-border);background:var(--dv-surface);padding:6px 8px;min-width:0}
.mh-cap{display:block;font-size:10px;color:var(--dv-muted);margin-bottom:2px}
.mh-bu-cell strong{font-size:12px;font-weight:600}
.mh-bu-cell small{display:block;font-size:10px;line-height:15px;color:var(--dv-muted);margin-top:2px}
.mh-relations{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
.mh-rel{display:inline-flex;align-items:center;gap:4px;font-size:10px;line-height:15px;border:1px solid var(--dv-border);padding:1px 5px;background:var(--dv-bg)}
.mh-notes{margin:7px 0 0;padding-left:16px;font-size:10px;line-height:16px;color:var(--dv-muted)}
.mh-notes li{margin:1px 0}
.mh-details{border-bottom:1px solid var(--dv-border);padding:7px 12px;font-size:11px}
.mh-details:last-child{border-bottom:none}
.mh-details summary{cursor:pointer;color:var(--dv-muted);font-size:11px;font-weight:600;outline:none}
.mh-detail-list{margin:7px 0 0;padding:0;list-style:none;display:grid;gap:5px}
.mh-detail-list li{font-size:10px;line-height:16px;color:var(--dv-muted);border-left:2px solid var(--dv-border);padding-left:6px}
.mh-detail-list b{color:var(--dv-fg);font-weight:600}
.mh-detail-list .mh-q{color:var(--dv-fg)}
.mh-reading{margin:0;padding-left:17px;font-size:10px;line-height:17px;color:var(--dv-muted)}
@media (max-width:520px){.mh-grid{grid-template-columns:1fr}.mh-col+.mh-col{border-left:none;border-top:1px solid var(--dv-border)}.mh-bu-grid{grid-template-columns:1fr}}
`.trim();

function badgeClass(level: MeihuaRelationLevel): string {
  if (level === "吉" || level === "偏吉") return "eta-div-badge eta-div-badge--ok";
  if (level === "凶") return "eta-div-badge eta-div-badge--err";
  if (level === "耗") return "eta-div-badge eta-div-badge--warn";
  return "eta-div-badge";
}

function barHtml(yinYang: "阳" | "阴"): string {
  return yinYang === "阳"
    ? `<span class="mh-bar"><span class="mh-yang"></span></span>`
    : `<span class="mh-bar"><span class="mh-yin"><span></span><span></span></span></span>`;
}

function renderHexColumn(
  title: string,
  meta: HexagramMeta,
  options: {
    lines?: readonly MeihuaLineDetail[];
    roleUpper?: "体" | "用";
    roleLower?: "体" | "用";
    note?: string;
  } = {},
): string {
  const bits = meta.binary.split("");
  const rows: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const yinYang = bits[i] === "1" ? "阳" : "阴";
    const line = options.lines?.find((l) => l.position === i + 1);
    const isMoving = Boolean(line?.isMoving);
    const label = line?.yaoLabel ?? ["初", "二", "三", "四", "五", "上"][i]!;
    rows.push(
      `<div class="mh-line${isMoving ? " is-moving" : ""}"><span>${escapeHtml(label)}</span>${barHtml(yinYang)}<span class="mh-move">${isMoving ? "动" : ""}</span></div>`,
    );
  }
  const roleUpper = options.roleUpper ? ` · ${options.roleUpper}` : "";
  const roleLower = options.roleLower ? ` · ${options.roleLower}` : "";
  return `<div class="mh-col">
    <div class="mh-col-head"><span>${escapeHtml(title)}</span>${options.note ? `<span class="eta-div-badge">${escapeHtml(options.note)}</span>` : ""}</div>
    <div class="mh-hex-name">${escapeHtml(meta.fullName)}</div>
    <div class="mh-trigrams">上卦 ${escapeHtml(meta.upperTrigram)}${roleUpper} · 下卦 ${escapeHtml(meta.lowerTrigram)}${roleLower}</div>
    <div class="mh-lines">${rows.join("")}</div>
    <div class="mh-judge">卦辞：${escapeHtml(meta.judgment)}</div>
  </div>`;
}

function relationChip(item: MeihuaRelationItem): string {
  return `<span class="mh-rel"><span>${escapeHtml(item.label)}</span><span class="${badgeClass(item.level)}">${escapeHtml(item.relationLabel)}</span><span>${escapeHtml(item.detail)}</span></span>`;
}

function renderBodyUse(chart: MeihuaChartResult): string {
  const bu = chart.bodyUse;
  const head = `<div class="mh-sec-title">体用 · ${escapeHtml(bu.statusLabel)}</div>`;
  if (bu.status !== "defined" || !bu.body || !bu.use) {
    return `<section class="mh-bu">${head}<ul class="mh-notes">${bu.notes
      .map((n) => `<li>${escapeHtml(n)}</li>`)
      .join("")}</ul></section>`;
  }
  const pr = bu.primaryRelation!;
  const bs = bu.bodyStrength!;
  const strengthText = bs
    ? `月建${bs.monthBranch} · ${bs.season} · ${bs.element}${bs.strength}${bs.isProsperous ? "（得令）" : "（失令）"}`
    : "";
  const strengthCell = bs
    ? `<div class="mh-bu-cell"><span class="mh-cap">体卦月令旺衰</span><strong>${escapeHtml(bs.strength)}${bs.isProsperous ? " · 得令" : " · 失令"}</strong><small>${escapeHtml(strengthText)}</small></div>`
    : "";
  return `<section class="mh-bu">
    ${head}
    <div class="mh-bu-grid">
      <div class="mh-bu-cell"><span class="mh-cap">体卦（静）</span><strong>${escapeHtml(bu.body.positionLabel)} ${escapeHtml(bu.body.trigram)}${escapeHtml(bu.body.element)}</strong><small>先天数 ${bu.body.xiantianNumber} · 主体 / 己身</small></div>
      <div class="mh-bu-cell"><span class="mh-cap">用卦（动）</span><strong>${escapeHtml(bu.use.positionLabel)} ${escapeHtml(bu.use.trigram)}${escapeHtml(bu.use.element)}</strong><small>先天数 ${bu.use.xiantianNumber} · 应事</small></div>
      ${strengthCell}
    </div>
    <div class="mh-relations">
      <span class="mh-rel"><b>本卦体用</b><span class="${badgeClass(pr.level)}">${escapeHtml(pr.relationLabel)}</span><span>${escapeHtml(pr.detail)}</span></span>
      ${bu.mutualRelations.map(relationChip).join("")}
      ${bu.changedRelations.map(relationChip).join("")}
    </div>
    <ul class="mh-notes">${bu.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
  </section>`;
}

/**
 * Render an interactive-style static MeiHua HTML widget fragment strictly < 30KB.
 * No external resources, no storage APIs; safe for Eta `show_widget` and sandbox.
 */
export function renderMeihuaWidgetHtml(chart: MeihuaChartResult): string {
  const fp = chart.fourPillars;
  const p = chart.primaryHexagram;
  const m = chart.mutualHexagram;
  const c = chart.changedHexagram;
  const bu = chart.bodyUse;
  const bodyLower = bu.body?.position === "lower";
  const useLower = bu.use?.position === "lower";

  const primaryLines = renderHexColumn("本卦", p, {
    lines: chart.lines,
    roleUpper: bu.status === "defined" ? (bodyLower ? "用" : "体") : undefined,
    roleLower: bu.status === "defined" ? (useLower ? "用" : "体") : undefined,
  });
  const mutualLines = renderHexColumn("互卦（事之中间）", m, {
    note: "动前之象",
  });
  const changedLines = c
    ? renderHexColumn("变卦（事之终验）", c, {
        note: `动爻 ${chart.movingPositions.join("、")}`,
      })
    : `<div class="mh-col"><div class="mh-col-head"><span>变卦</span></div><div class="mh-hex-name">六爻安静</div><div class="mh-judge">无动爻则无变卦；以本卦、互卦与当下外应参看。</div></div>`;

  const zhouyiItems = chart.zhouyiNotes
    .map(
      (n) =>
        `<li><b>${escapeHtml(n.source)}</b>「<span class="mh-q">${escapeHtml(n.quote)}</span>」<span>（${escapeHtml(n.trigger)}）</span></li>`,
    )
    .join("");
  const bookItems = chart.bookReferences
    .map(
      (r) =>
        `<li><b>${escapeHtml(r.topic)}</b> · ${escapeHtml(r.source)} · PDF p.${r.page}${r.pageEnd ? `–${r.pageEnd}` : ""}<br><span class="mh-q">「${escapeHtml(r.quote)}」</span><br>${escapeHtml(r.use)}</li>`,
    )
    .join("");
  const readingItems = chart.readingOrder.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
  const rootId = `eta-mh-${Math.abs(hashCode(chart.castTimeIso + chart.question))}`;

  return `<style>${MEIHUA_CSS}</style>
<div class="eta-div-root mh-card" id="${rootId}">
  <div class="mh-head">
    <div class="mh-title">梅花体用盘 · ${escapeHtml(chart.question)}</div>
    <div class="mh-meta">${escapeHtml(fp.solarDateText)} · ${escapeHtml(fp.lunarDateText)}</div>
  </div>
  <div class="mh-strip">
    <span class="mh-pill">年 <strong>${escapeHtml(fp.year)}</strong></span>
    <span class="mh-pill">月建 <strong>${escapeHtml(fp.month)}</strong></span>
    <span class="mh-pill">日 <strong>${escapeHtml(fp.day)}</strong></span>
    <span class="mh-pill">时 <strong>${escapeHtml(fp.hour)}</strong></span>
    <span class="mh-pill">起卦 <strong>${escapeHtml(chart.methodLabel.split("（")[0]!)}</strong></span>
  </div>
  <div class="mh-scope"><b>范围声明：</b>${escapeHtml(chart.scopeNotice)}</div>
  <div class="mh-grid">
    ${primaryLines}
    ${mutualLines}
    ${changedLines}
  </div>
  ${renderBodyUse(chart)}
  <details class="mh-details" open>
    <summary>《周易》卦辞 · 大象 · 动爻辞（参考层，${chart.zhouyiNotes.length} 条）</summary>
    <ul class="mh-detail-list">${zhouyiItems}</ul>
  </details>
  <details class="mh-details">
    <summary>《皇极观物心易》体用 / 十应 / 三要原文索引（${chart.bookReferences.length} 条；现代整理本）</summary>
    <ul class="mh-detail-list">${bookItems}</ul>
  </details>
  <details class="mh-details">
    <summary>断法次序（先体用，再互变，再卦辞十应；不可拘执）</summary>
    <ol class="mh-reading">${readingItems}</ol>
  </details>
</div>`;
}

/**
 * Render a standalone sandbox-safe `index.html` for `artifactHtmlPath` / `publish_artifact`.
 */
export function renderMeihuaArtifactHtml(chart: MeihuaChartResult): string {
  const fragmentHtml = renderMeihuaWidgetHtml(chart);
  const title = `梅花排盘 · ${chart.primaryHexagram.fullName}${chart.changedHexagram ? ` 之 ${chart.changedHexagram.fullName}` : ""} · ${chart.question}`;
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
