import type {
  MutagenType,
  ZiweiChartResult,
  ZiweiPalaceInfo,
  ZiweiTransitLayer,
} from "../types";
import {
  BASE_DIVINATION_CSS,
  escapeHtml,
  safeInlineJson,
  wrapStandaloneArtifactHtml,
} from "./theme";

/**
 * Grid placement (1-based CSS grid-row / grid-column) for each iztro palace index 0..11:
 * 0=寅(4,1), 1=卯(3,1), 2=辰(2,1), 3=巳(1,1), 4=午(1,2), 5=未(1,3),
 * 6=申(1,4), 7=酉(2,4), 8=戌(3,4), 9=亥(4,4), 10=子(4,3), 11=丑(4,2)
 */
const PALACE_GRID_POS: readonly [row: number, col: number, cx: number, cy: number][] = [
  [4, 1, 100, 300], // 0: 寅 (bottom-left) -> inner corner (100, 300)
  [3, 1, 100, 250], // 1: 卯
  [2, 1, 100, 150], // 2: 辰
  [1, 1, 100, 100], // 3: 巳 (top-left)
  [1, 2, 150, 100], // 4: 午
  [1, 3, 250, 100], // 5: 未
  [1, 4, 300, 100], // 6: 申 (top-right)
  [2, 4, 300, 150], // 7: 酉
  [3, 4, 300, 250], // 8: 戌
  [4, 4, 300, 300], // 9: 亥 (bottom-right)
  [4, 3, 250, 300], // 10: 子
  [4, 2, 150, 300], // 11: 丑
];

const ZIWEI_CSS = `
${BASE_DIVINATION_CSS}
.zw-card{border:1px solid var(--dv-border);background:var(--dv-bg)}
.zw-bar{padding:8px 10px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;background:var(--dv-surface)}
.zw-title{font-size:13px;font-weight:600}
.zw-tabs{display:flex;flex-wrap:wrap;gap:4px}
.zw-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(108px,auto));border-bottom:1px solid var(--dv-border)}
.zw-cell{border:1px solid var(--dv-border);margin:-0.5px;padding:6px;display:flex;flex-direction:column;justify-content:space-between;gap:4px;cursor:pointer;position:relative;background:var(--dv-bg);transition:background-color 60ms linear,border-color 60ms linear}
.zw-cell:hover{background:var(--dv-surface)}
.zw-cell[data-rel="self"]{background:var(--dv-selected);outline:2px solid var(--dv-active);outline-offset:-2px;z-index:3}
.zw-cell[data-rel="opp"]{background:var(--dv-warn-bg);outline:1px dashed var(--dv-warn-fg);outline-offset:-1px;z-index:2}
.zw-cell[data-rel="trine"]{background:var(--dv-info-bg);outline:1px solid var(--dv-info-fg);outline-offset:-1px;z-index:2}
.zw-rel-tag{display:none;font-size:10px;font-family:var(--dv-mono);padding:0 3px;border:1px solid currentColor}
.zw-cell[data-rel="self"] .zw-rel-tag{display:inline-block;color:var(--dv-fg);font-weight:600}
.zw-cell[data-rel="opp"] .zw-rel-tag{display:inline-block;color:var(--dv-warn-fg)}
.zw-cell[data-rel="trine"] .zw-rel-tag{display:inline-block;color:var(--dv-info-fg)}
.zw-top{display:flex;flex-direction:column;gap:2px}
.zw-majors{display:flex;flex-wrap:wrap;gap:2px 5px}
.zw-star-maj{font-size:12px;font-weight:600;color:var(--dv-fg);display:inline-flex;align-items:center;gap:2px}
.zw-bright{font-size:10px;font-weight:400;color:var(--dv-muted)}
.zw-minors{display:flex;flex-wrap:wrap;gap:2px 4px;font-size:10px;line-height:13px;color:var(--dv-muted)}
.zw-mut-row{display:flex;flex-wrap:wrap;gap:2px;margin-top:2px}
.zw-mut{display:inline-flex;align-items:center;padding:0 3px;height:14px;font-size:10px;line-height:12px;font-family:var(--dv-mono);border:1px solid var(--dv-border)}
.zw-mut[data-m="禄"]{color:var(--dv-ok-fg);background:var(--dv-ok-bg);border-color:var(--dv-ok-fg)}
.zw-mut[data-m="权"]{color:var(--dv-warn-fg);background:var(--dv-warn-bg);border-color:var(--dv-warn-fg)}
.zw-mut[data-m="科"]{color:var(--dv-info-fg);background:var(--dv-info-bg);border-color:var(--dv-info-fg)}
.zw-mut[data-m="忌"]{color:var(--dv-err-fg);background:var(--dv-err-bg);border-color:var(--dv-err-fg)}
.zw-card[data-layer="natal"] .zw-mut[data-lv="decadal"],
.zw-card[data-layer="natal"] .zw-mut[data-lv="yearly"],
.zw-card[data-layer="natal"] .zw-mut[data-lv="daily"]{display:none}
.zw-card[data-layer="decadal"] .zw-mut[data-lv="yearly"],
.zw-card[data-layer="decadal"] .zw-mut[data-lv="daily"]{display:none}
.zw-card[data-layer="yearly"] .zw-mut[data-lv="daily"]{display:none}
.zw-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:4px;border-top:1px solid var(--dv-border);padding-top:3px;margin-top:2px}
.zw-pname{font-size:11px;font-weight:600;display:flex;flex-direction:column;gap:1px}
.zw-ov-name{font-size:10px;font-weight:600;color:var(--dv-info-fg)}
.zw-sb{font-family:var(--dv-mono);font-size:10px;color:var(--dv-muted);text-align:right}
.zw-center{grid-row:2/4;grid-column:2/4;border:1px solid var(--dv-border);margin:-0.5px;padding:10px;position:relative;display:flex;flex-direction:column;justify-content:space-between;background:var(--dv-surface);overflow:hidden}
.zw-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.85}
.zw-meta-box{position:relative;z-index:1;display:grid;gap:3px;font-size:11px}
.zw-meta-row{display:flex;flex-wrap:wrap;gap:6px;color:var(--dv-muted)}
.zw-meta-row strong{color:var(--dv-fg);font-weight:600}
.zw-focus{padding:8px 10px;font-size:11px;display:grid;gap:4px;background:var(--dv-bg)}
.zw-focus-line{font-family:var(--dv-mono);color:var(--dv-fg)}
.zw-classics{padding:8px 10px;border-top:1px solid var(--dv-border);font-size:11px;display:grid;gap:4px;background:var(--dv-surface)}
.zw-classic-item{line-height:16px;color:var(--dv-fg)}
.zw-classic-src{font-family:var(--dv-mono);color:var(--dv-info-fg);font-weight:600}
@media (max-width:540px){
  .zw-grid{grid-template-rows:repeat(4,minmax(94px,auto))}
  .zw-cell{padding:4px}
  .zw-star-maj{font-size:11px}
}
`.trim();

interface PalaceMutagenTag {
  level: "natal" | "decadal" | "yearly" | "daily";
  prefix: "生" | "限" | "年" | "日";
  star: string;
  mutagen: MutagenType;
}

function collectPalaceMutagenTags(
  palace: ZiweiPalaceInfo,
  layers: {
    decadal: ZiweiTransitLayer;
    yearly: ZiweiTransitLayer;
    daily: ZiweiTransitLayer;
  },
): PalaceMutagenTag[] {
  const tags: PalaceMutagenTag[] = [];
  for (const s of [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars]) {
    if (s.natalMutagen) {
      tags.push({ level: "natal", prefix: "生", star: s.name, mutagen: s.natalMutagen });
    }
  }
  for (const hit of layers.decadal.mutagens) {
    if (hit.palaceIndex === palace.index) {
      tags.push({ level: "decadal", prefix: "限", star: hit.starName, mutagen: hit.mutagen });
    }
  }
  for (const hit of layers.yearly.mutagens) {
    if (hit.palaceIndex === palace.index) {
      tags.push({ level: "yearly", prefix: "年", star: hit.starName, mutagen: hit.mutagen });
    }
  }
  for (const hit of layers.daily.mutagens) {
    if (hit.palaceIndex === palace.index) {
      tags.push({ level: "daily", prefix: "日", star: hit.starName, mutagen: hit.mutagen });
    }
  }
  return tags;
}

function shortOverlayName(prefix: string, rawName: string | undefined): string {
  if (!rawName) return "";
  const clean = rawName.replace(/宫$/, "");
  return `${prefix}${clean}`;
}

function renderPalaceCell(
  palace: ZiweiPalaceInfo,
  chart: ZiweiChartResult,
): string {
  const pos = PALACE_GRID_POS[palace.index]!;
  const tr = chart.transit;

  const decName = shortOverlayName("限·", tr.decadal.palaceNames[palace.index]);
  const yrName = shortOverlayName("年·", tr.yearly.palaceNames[palace.index]);
  const dayName = shortOverlayName("日·", tr.daily.palaceNames[palace.index]);

  const majorsHtml =
    palace.majorStars.length > 0
      ? palace.majorStars
          .map(
            (s) =>
              `<span class="zw-star-maj">${escapeHtml(s.name)}${s.brightness ? `<span class="zw-bright">${escapeHtml(s.brightness)}</span>` : ""}</span>`,
          )
          .join("")
      : `<span class="zw-bright">空宫</span>`;

  const minorNames = [
    ...palace.minorStars.map((s) => s.name),
    ...palace.adjectiveStars.slice(0, 4).map((s) => s.name),
  ];
  const minorsHtml =
    minorNames.length > 0
      ? `<div class="zw-minors">${minorNames.map((n) => `<span>${escapeHtml(n)}</span>`).join("")}</div>`
      : "";

  const mutTags = collectPalaceMutagenTags(palace, {
    decadal: tr.decadal,
    yearly: tr.yearly,
    daily: tr.daily,
  });
  const mutHtml =
    mutTags.length > 0
      ? `<div class="zw-mut-row">${mutTags
          .map(
            (t) =>
              `<span class="zw-mut" data-lv="${t.level}" data-m="${t.mutagen}">${escapeHtml(t.prefix)}${escapeHtml(t.mutagen)}·${escapeHtml(t.star)}</span>`,
          )
          .join("")}</div>`
      : "";

  const natalTitle = palace.name.endsWith("宫") ? palace.name : `${palace.name}宫`;

  return `<div class="zw-cell" style="grid-row:${pos[0]};grid-column:${pos[1]}" data-pidx="${palace.index}" data-nname="${escapeHtml(natalTitle)}" data-dname="${escapeHtml(decName)}" data-yname="${escapeHtml(yrName)}" data-dayname="${escapeHtml(dayName)}"><div class="zw-top"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:2px"><div class="zw-majors">${majorsHtml}</div><span class="zw-rel-tag" data-role="rel-badge"></span></div>${minorsHtml}${mutHtml}</div><div class="zw-foot"><div class="zw-pname"><span>${escapeHtml(natalTitle)}${palace.isBodyPalace ? ` <span class="eta-div-badge" style="height:13px;padding:0 2px">身</span>` : ""}</span><span class="zw-ov-name" data-role="ov-label"></span></div><div class="zw-sb"><div>${escapeHtml(palace.decadalRange[0])}~${escapeHtml(palace.decadalRange[1])}</div><div><strong>${escapeHtml(palace.stemBranch)}</strong>·${escapeHtml(palace.changsheng12)}</div></div></div></div>`;
}

function resolveInitialLayer(chart: ZiweiChartResult): {
  layer: "natal" | "decadal" | "yearly" | "daily";
  soulIndex: number;
} {
  const scope = chart.focusSummary.scope;
  const natalSoulIdx = Math.max(
    0,
    chart.palaces.findIndex((p) => p.name.startsWith("命")),
  );
  if (scope === "natal") return { layer: "natal", soulIndex: natalSoulIdx };
  if (scope === "yearly") return { layer: "yearly", soulIndex: chart.transit.yearly.soulPalaceIndex };
  return { layer: "daily", soulIndex: chart.transit.daily.soulPalaceIndex };
}

/**
 * Render an interactive 4x4 ZiWei DouShu 12-Palace HTML fragment (< 30KB) for `show_widget`.
 */
export function renderZiweiWidgetHtml(chart: ZiweiChartResult): string {
  const meta = chart.astrolabeMeta;
  const tr = chart.transit;
  const focus = chart.focusSummary;
  const natalSoulIdx = Math.max(
    0,
    chart.palaces.findIndex((p) => p.name.startsWith("命")),
  );
  const init = resolveInitialLayer(chart);
  const rootId = `eta-zw-${Math.abs(hashCode(meta.chineseFourPillars + tr.targetSolarDate + meta.name))}`;

  const cellsHtml = chart.palaces.map((p) => renderPalaceCell(p, chart)).join("");
  const soulCoords = PALACE_GRID_POS.map((c) => [c[2], c[3]]);
  const layerSouls = {
    natal: natalSoulIdx,
    decadal: tr.decadal.soulPalaceIndex,
    yearly: tr.yearly.soulPalaceIndex,
    daily: tr.daily.soulPalaceIndex,
  };

  const alertsHtml =
    focus.keyAlerts.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px">${focus.keyAlerts
          .slice(0, 5)
          .map((a) => `<span class="eta-div-badge eta-div-badge--warn">${escapeHtml(a)}</span>`)
          .join("")}</div>`
      : "";

  const patternsHtml =
    focus.patterns.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px">${focus.patterns
          .slice(0, 5)
          .map(
            (pt) =>
              `<span class="eta-div-badge eta-div-badge--info" title="${escapeHtml(pt.classicalQuote ? `${pt.classicalSource ?? ""}：${pt.classicalQuote}` : pt.evidence)}">${escapeHtml(pt.name)}</span>`,
          )
          .join("")}</div>`
      : "";

  return `<style>${ZIWEI_CSS}</style>
<div class="eta-div-root zw-card" id="${rootId}" data-layer="${init.layer}">
  <div class="zw-bar">
    <div class="zw-title">紫微斗数十二宫 · ${escapeHtml(meta.name)}（${escapeHtml(meta.fiveElementsClass)}）</div>
    <div class="zw-tabs" role="tablist" aria-label="叠宫视角切换">
      <button type="button" data-layer-btn="natal" aria-pressed="${init.layer === "natal" ? "true" : "false"}">本命</button>
      <button type="button" data-layer-btn="decadal" aria-pressed="${init.layer === "decadal" ? "true" : "false"}">大限</button>
      <button type="button" data-layer-btn="yearly" aria-pressed="${init.layer === "yearly" ? "true" : "false"}">流年</button>
      <button type="button" data-layer-btn="daily" aria-pressed="${init.layer === "daily" ? "true" : "false"}">流日</button>
    </div>
  </div>
  <div class="zw-grid">
    ${cellsHtml}
    <div class="zw-center">
      <svg class="zw-svg" viewBox="100 100 200 200" preserveAspectRatio="none" aria-hidden="true">
        <polygon data-role="trine-poly" points="100,300 250,100 300,250" fill="none" stroke="var(--dv-info-fg)" stroke-width="1.2" opacity="0.55"/>
        <line data-role="opp-line" x1="100" y1="300" x2="300" y2="100" stroke="var(--dv-warn-fg)" stroke-width="1.4" stroke-dasharray="4 3"/>
      </svg>
      <div class="zw-meta-box">
        <div class="zw-meta-row"><strong>${escapeHtml(meta.genderLabel)}</strong><span>四柱：<strong class="eta-div-mono">${escapeHtml(meta.chineseFourPillars)}</strong></span></div>
        <div class="zw-meta-row"><span>真太阳：<strong class="eta-div-mono">${escapeHtml(meta.solarTime ? `${meta.solarTime.trueSolarDate} ${meta.solarTime.trueSolarTime}` : `${meta.inputDate} ${meta.inputTime}`)}</strong> (${escapeHtml(meta.chineseHourName)})</span></div>
        <div class="zw-meta-row"><span>农历：${escapeHtml(meta.lunarDateText)}</span><span>命主：<strong>${escapeHtml(meta.soulStar)}</strong></span><span>身主：<strong>${escapeHtml(meta.bodyStar)}</strong></span></div>
        <div class="zw-meta-row"><span>推运：<strong class="eta-div-mono">${escapeHtml(tr.targetSolarDate)}</strong> (虚岁 ${escapeHtml(tr.nominalAge)})</span><span>${escapeHtml(tr.decadal.label)} · ${escapeHtml(tr.yearly.label)} · ${escapeHtml(tr.daily.label)}</span></div>
        ${patternsHtml}
        ${alertsHtml}
      </div>
      <div class="zw-meta-box" style="border-top:1px solid var(--dv-border);padding-top:4px">
        <div class="zw-focus-line" data-role="zw-inspector">当前高亮：点击任一宫位查看本宫、对宫冲照与三合财官。</div>
      </div>
    </div>
  </div>
  <div class="zw-focus">
    ${focus.mutagenChains
      .slice(0, 4)
      .map((c) => `<div class="zw-focus-line">· ${escapeHtml(c.narrative)}</div>`)
      .join("")}
  </div>
  ${
    focus.classicalNotes.length > 0
      ? `<div class="zw-classics" data-role="zw-classics">${focus.classicalNotes
          .slice(0, 6)
          .map(
            (n) =>
              `<div class="zw-classic-item"><span class="zw-classic-src">${escapeHtml(n.source)}</span>【${escapeHtml(n.target)}】：「${escapeHtml(n.quote)}」</div>`,
          )
          .join("")}</div>`
      : ""
  }
</div>
<script>
(function(){
  var root = document.getElementById("${rootId}");
  if (!root) return;
  var coords = ${JSON.stringify(soulCoords)};
  var souls = ${JSON.stringify(layerSouls)};
  var cells = root.querySelectorAll(".zw-cell");
  var btns = root.querySelectorAll("[data-layer-btn]");
  var poly = root.querySelector('[data-role="trine-poly"]');
  var line = root.querySelector('[data-role="opp-line"]');
  var inspector = root.querySelector('[data-role="zw-inspector"]');
  var activeLayer = root.getAttribute("data-layer") || "daily";
  var selectedIdx = souls[activeLayer] != null ? souls[activeLayer] : 0;

  function getOverlayLabel(cell, layer) {
    if (layer === "decadal") return cell.getAttribute("data-dname") || "";
    if (layer === "yearly") return cell.getAttribute("data-yname") || "";
    if (layer === "daily") return cell.getAttribute("data-dayname") || "";
    return "";
  }

  function renderState() {
    root.setAttribute("data-layer", activeLayer);
    for (var b = 0; b < btns.length; b++) {
      var lv = btns[b].getAttribute("data-layer-btn");
      btns[b].setAttribute("aria-pressed", lv === activeLayer ? "true" : "false");
    }
    var opp = (selectedIdx + 6) % 12;
    var trA = (selectedIdx + 4) % 12;
    var trB = (selectedIdx + 8) % 12;
    var selfName = "", oppName = "", trNames = [];

    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var idx = Number(cell.getAttribute("data-pidx"));
      var ovEl = cell.querySelector('[data-role="ov-label"]');
      var relEl = cell.querySelector('[data-role="rel-badge"]');
      var ovTxt = getOverlayLabel(cell, activeLayer);
      if (ovEl) ovEl.textContent = ovTxt;
      var fullTitle = (cell.getAttribute("data-nname") || "") + (ovTxt ? "(" + ovTxt + ")" : "");

      if (idx === selectedIdx) {
        cell.setAttribute("data-rel", "self");
        if (relEl) relEl.textContent = "本宫";
        selfName = fullTitle;
      } else if (idx === opp) {
        cell.setAttribute("data-rel", "opp");
        if (relEl) relEl.textContent = "对宫";
        oppName = fullTitle;
      } else if (idx === trA || idx === trB) {
        cell.setAttribute("data-rel", "trine");
        if (relEl) relEl.textContent = "三合";
        trNames.push(fullTitle);
      } else {
        cell.removeAttribute("data-rel");
        if (relEl) relEl.textContent = "";
      }
    }

    var p0 = coords[selectedIdx], pOpp = coords[opp], pA = coords[trA], pB = coords[trB];
    if (poly && p0 && pA && pB) {
      poly.setAttribute("points", p0[0]+","+p0[1]+" "+pA[0]+","+pA[1]+" "+pB[0]+","+pB[1]);
    }
    if (line && p0 && pOpp) {
      line.setAttribute("x1", String(p0[0]));
      line.setAttribute("y1", String(p0[1]));
      line.setAttribute("x2", String(pOpp[0]));
      line.setAttribute("y2", String(pOpp[1]));
    }
    if (inspector) {
      inspector.textContent = "三方四正 · 本宫[" + selfName + "] · 对宫[" + oppName + "] · 三合[" + trNames.join(" / ") + "]";
    }
  }

  for (var i = 0; i < btns.length; i++) {
    (function(btn){
      btn.addEventListener("click", function(){
        var lv = btn.getAttribute("data-layer-btn") || "natal";
        activeLayer = lv;
        if (souls[lv] != null) selectedIdx = souls[lv];
        renderState();
      });
    })(btns[i]);
  }

  for (var c = 0; c < cells.length; c++) {
    (function(cell){
      cell.addEventListener("click", function(){
        selectedIdx = Number(cell.getAttribute("data-pidx")) || 0;
        renderState();
      });
    })(cells[c]);
  }

  renderState();
})();
</script>`;
}

/**
 * Render a standalone sandbox-safe `index.html` for `publish_artifact` / `artifactHtmlPath`.
 */
export function renderZiweiArtifactHtml(chart: ZiweiChartResult): string {
  const fragmentHtml = renderZiweiWidgetHtml(chart);
  const title = `紫微斗数命盘 · ${chart.astrolabeMeta.name} · ${chart.transit.targetSolarDate} (${chart.focusSummary.surrounded.scopeLabel})`;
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
