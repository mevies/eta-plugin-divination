import {
  GENERAL_CLASSICS,
  HEAVENLY_GENERAL_META,
  sourceForDisplay,
} from "../engines/daliuren";
import type {
  DaliurenChartResult,
  DaliurenPalaceCell,
  EarthlyBranch,
} from "../types";
import {
  BASE_DIVINATION_CSS,
  escapeHtml,
  safeInlineJson,
  wrapStandaloneArtifactHtml,
} from "./theme";

/**
 * Traditional Da Liu Ren outer 12-palace square grid coordinates (1-based row, col):
 * Top row (South):    巳(1,1)  午(1,2)  未(1,3)  申(1,4)
 * Middle rows:        辰(2,1)  [center 2..3, 2..3] 酉(2,4)
 *                     卯(3,1)                      戌(3,4)
 * Bottom row (North): 寅(4,1)  丑(4,2)  子(4,3)  亥(4,4)
 */
const EARTH_GRID_POS: Record<EarthlyBranch, [row: number, col: number]> = {
  巳: [1, 1],
  午: [1, 2],
  未: [1, 3],
  申: [1, 4],
  辰: [2, 1],
  酉: [2, 4],
  卯: [3, 1],
  戌: [3, 4],
  寅: [4, 1],
  丑: [4, 2],
  子: [4, 3],
  亥: [4, 4],
};

const DALIUREN_CSS = [
  BASE_DIVINATION_CSS,
  ".lr-card{border:1px solid var(--dv-border);background:var(--dv-bg)}",
  ".lr-bar{padding:8px 10px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;background:var(--dv-surface)}",
  ".lr-title{font-size:13px;font-weight:600}",
  ".lr-meta{padding:6px 10px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11px;color:var(--dv-muted)}",
  ".lr-meta b{color:var(--dv-fg);font-weight:600}",
  ".lr-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(88px,auto));border-bottom:1px solid var(--dv-border)}",
  ".lr-cell{border:1px solid var(--dv-border);margin:-0.5px;padding:6px;display:flex;flex-direction:column;justify-content:space-between;gap:4px;cursor:pointer;background:var(--dv-bg);transition:background-color 60ms linear,border-color 60ms linear}",
  ".lr-cell:hover{background:var(--dv-surface)}",
  ".lr-cell[data-active=\"true\"]{background:var(--dv-selected);outline:2px solid var(--dv-active);outline-offset:-2px;z-index:3}",
  ".lr-c-top{display:flex;align-items:center;justify-content:space-between;gap:4px}",
  ".lr-gen{font-size:11px;font-weight:600;padding:0 3px;border:1px solid var(--dv-border)}",
  ".lr-gen[data-aus=\"吉\"]{color:var(--dv-ok-fg);background:var(--dv-ok-bg);border-color:var(--dv-ok-fg)}",
  ".lr-gen[data-aus=\"凶\"]{color:var(--dv-err-fg);background:var(--dv-err-bg);border-color:var(--dv-err-fg)}",
  ".lr-c-mid{display:flex;align-items:baseline;justify-content:space-between;gap:4px}",
  ".lr-hb{font-size:16px;font-weight:700;font-family:var(--dv-mono);color:var(--dv-fg)}",
  ".lr-dun{font-size:11px;font-family:var(--dv-mono);color:var(--dv-muted)}",
  ".lr-c-bot{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:10px;color:var(--dv-muted);border-top:1px dashed var(--dv-border);padding-top:3px}",
  ".lr-eb{font-family:var(--dv-mono);font-weight:600}",
  ".lr-center{grid-row:2/4;grid-column:2/4;border:1px solid var(--dv-border);margin:-0.5px;padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;background:var(--dv-surface)}",
  ".lr-chuan-list{display:flex;flex-direction:column;gap:4px}",
  ".lr-chuan-row{display:grid;grid-template-columns:38px 34px 44px 42px 1fr;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--dv-border);background:var(--dv-bg);cursor:pointer;font-size:11px;transition:background-color 60ms linear}",
  ".lr-chuan-row:hover{background:var(--dv-selected)}",
  ".lr-chuan-row[data-active=\"true\"]{outline:2px solid var(--dv-active);outline-offset:-2px;background:var(--dv-selected)}",
  ".lr-sike{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}",
  ".lr-ke-col{border:1px solid var(--dv-border);background:var(--dv-bg);padding:4px 3px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;font-size:11px;transition:background-color 60ms linear}",
  ".lr-ke-col:hover{background:var(--dv-selected)}",
  ".lr-ke-col[data-active=\"true\"]{outline:2px solid var(--dv-active);outline-offset:-2px;background:var(--dv-selected)}",
  ".lr-ke-hd{font-size:10px;color:var(--dv-muted)}",
  ".lr-ke-br{font-family:var(--dv-mono);font-weight:700;font-size:13px}",
  ".lr-insp{padding:8px 10px;border-bottom:1px solid var(--dv-border);background:var(--dv-bg);font-size:11px;line-height:16px}",
  ".lr-classics{padding:8px 10px;display:flex;flex-direction:column;gap:4px;background:var(--dv-surface);font-size:11px;line-height:16px}",
  ".lr-citem{padding-left:6px;border-left:2px solid var(--dv-border-strong)}",
  ".lr-csrc{font-weight:600;color:var(--dv-fg)}",
  "@media (max-width:600px){.lr-center{grid-row:auto;grid-column:1/-1;order:-1}.lr-grid{grid-template-rows:auto}}",
].join("\n");

export function renderDaliurenWidgetHtml(chart: DaliurenChartResult): string {
  const fp = chart.fourPillars;
  const jzm = chart.jiuZongMen;
  const nm = chart.nianMing;
  const rootId = "eta-lr-" + fp.dayStem + fp.dayBranch + "-" + chart.yueJiang + chart.zhanShi;

  const chuanSet = new Map<EarthlyBranch, string>();
  for (const t of jzm.transmissions) {
    if (!chuanSet.has(t.branch)) chuanSet.set(t.branch, t.label.slice(0, 1));
  }

  function renderPalaceCell(p: DaliurenPalaceCell): string {
    const [row, col] = EARTH_GRID_POS[p.earthBranch];
    const chuanBadge = chuanSet.get(p.heavenBranch);
    const nmMarks: string[] = [];
    if (nm?.benMingBranch === p.earthBranch) nmMarks.push("命");
    if (nm?.xingNianBranch === p.earthBranch) nmMarks.push("年");
    const genClassic = GENERAL_CLASSICS[p.general];
    const genMeta = HEAVENLY_GENERAL_META[p.general];
    const detail =
      "【" + p.heavenBranch + "临" + p.earthBranch + "宫】天盘" +
      (p.dunStem ?? "空") + p.heavenBranch + "(" + p.monthGeneralName + "·" + p.heavenElement + "·月" + p.monthStrength + "·" + p.relativeToDay + ")" +
      (p.isHeavenXunKong ? " [旬空]" : p.isEarthXunKong ? " [坐空]" : "") +
      " | 乘将：" + p.general + "(" + genMeta.meaning + ") | " +
      sourceForDisplay(genClassic.source) + "：「" + genClassic.quote + "」" +
      (p.shenSha.length > 0 ? " | 神煞：" + p.shenSha.join("、") : "");

    return `<div class="lr-cell" style="grid-row:${row};grid-column:${col}" tabindex="0" role="button" data-lr-item="palace-${escapeHtml(p.earthBranch)}" data-hb="${escapeHtml(p.heavenBranch)}" data-eb="${escapeHtml(p.earthBranch)}" data-detail="${escapeHtml(detail)}">` +
      `<div class="lr-c-top">` +
        `<span class="lr-gen" data-aus="${escapeHtml(p.generalAuspice)}">${escapeHtml(p.generalShort)}</span>` +
        `<span class="eta-div-mono" style="font-size:10px;color:var(--dv-muted)">${escapeHtml(p.relativeToDay.slice(0, 1))}${p.isHeavenXunKong ? "·空" : ""}</span>` +
      `</div>` +
      `<div class="lr-c-mid">` +
        `<span><span class="lr-dun">${escapeHtml(p.dunStem ?? "○")}</span><span class="lr-hb">${escapeHtml(p.heavenBranch)}</span></span>` +
        `<span>${chuanBadge ? `<span class="eta-div-badge eta-div-badge--info">${escapeHtml(chuanBadge)}传</span>` : ""}${nmMarks.length > 0 ? `<span class="eta-div-badge eta-div-badge--warn">${escapeHtml(nmMarks.join(""))}</span>` : ""}</span>` +
      `</div>` +
      `<div class="lr-c-bot">` +
        `<span class="lr-eb">地${escapeHtml(p.earthBranch)}${p.hostedDayStems.includes(fp.dayStem) ? "·干" : fp.dayBranch === p.earthBranch ? "·支" : ""}</span>` +
        `<span>${escapeHtml(p.monthStrength)}${p.shenSha[0] ? "·" + escapeHtml(p.shenSha[0]) : ""}</span>` +
      `</div>` +
    `</div>`;
  }

  // 四课传统右起一课、左至四课（网格从左到右排列：四课、三课、二课、一课）
  const [l1, l2, l3, l4] = chart.fourLessons;
  const sikeLeftToRight = [l4, l3, l2, l1];
  const sikeHtml = sikeLeftToRight
    .map((l) => {
      const genClassic = GENERAL_CLASSICS[l.general];
      const detail =
        "【" + l.label + "】上神" + (l.dunStem ?? "空") + l.topBranch +
        "(" + l.general + "·" + l.relativeToDay + (l.isXunKong ? "·旬空" : "") + ") 临下神" +
        l.bottomLabel + " -> " + l.relation + " | " + sourceForDisplay(genClassic.source) + "：「" + genClassic.quote + "」";
      const shortTitle = l.index === 1 ? "一课干" : l.index === 2 ? "二课阴" : l.index === 3 ? "三课支" : "四课阴";
      const relTone = l.relation === "下贼上" ? "eta-div-badge--err" : l.relation === "上克下" ? "eta-div-badge--warn" : "";
      return `<div class="lr-ke-col" tabindex="0" role="button" data-lr-item="ke-${l.index}" data-hb="${escapeHtml(l.topBranch)}" data-detail="${escapeHtml(detail)}">` +
        `<span class="lr-ke-hd">${shortTitle}</span>` +
        `<span style="font-size:10px;font-weight:600">${escapeHtml(l.generalShort)}</span>` +
        `<span class="lr-ke-br">${escapeHtml((l.dunStem ?? "○") + l.topBranch)}</span>` +
        `<span class="eta-div-mono" style="font-size:12px;color:var(--dv-muted)">${escapeHtml(l.bottomLabel)}</span>` +
        `<span class="eta-div-badge ${relTone}" style="font-size:9px;height:14px">${escapeHtml(l.relation)}</span>` +
      `</div>`;
    })
    .join("");

  const sanChuanHtml = jzm.transmissions
    .map((t, idx) => {
      const genClassic = GENERAL_CLASSICS[t.general];
      const nmTags: string[] = [];
      if (nm?.benMingBranch === t.branch) nmTags.push("本命");
      if (nm?.xingNianBranch === t.branch) nmTags.push("行年");
      const detail =
        "【" + t.label + "·" + t.gateName + "】" + t.relativeToDay + " " +
        (t.dunStem ?? "空") + t.branch + "(" + t.monthGeneralName + "·临地盘" + t.earthBranch + "·" + t.kongState + ") 乘" +
        t.general + (t.shenSha.length > 0 ? " | 神煞：" + t.shenSha.join("、") : "") +
        " | " + sourceForDisplay(genClassic.source) + "：「" + genClassic.quote + "」";
      return `<div class="lr-chuan-row" tabindex="0" role="button" data-lr-item="chuan-${t.step}" data-hb="${escapeHtml(t.branch)}" data-active="${idx === 0 ? "true" : "false"}" data-detail="${escapeHtml(detail)}">` +
        `<span style="font-weight:600">${escapeHtml(t.label)}</span>` +
        `<span style="color:var(--dv-muted)">${escapeHtml(t.relativeToDay)}</span>` +
        `<span class="eta-div-mono" style="font-weight:700;font-size:13px">${escapeHtml((t.dunStem ?? "○") + t.branch)}</span>` +
        `<span>${escapeHtml(t.general)}</span>` +
        `<span style="display:flex;flex-wrap:wrap;gap:2px;justify-content:flex-end">` +
          `${t.kongState !== "不空" ? `<span class="eta-div-badge eta-div-badge--err">${escapeHtml(t.kongState)}</span>` : ""}` +
          `${nmTags.map((m) => `<span class="eta-div-badge eta-div-badge--warn">${escapeHtml(m)}</span>`).join("")}` +
          `${t.shenSha.slice(0, 2).map((s) => `<span class="eta-div-badge">${escapeHtml(s)}</span>`).join("")}` +
        `</span>` +
      `</div>`;
    })
    .join("");

  const firstChuan = jzm.transmissions[0];
  const initDetail =
    "【初传·发端门】" + jzm.zongmen + "·" + jzm.subPattern + "：" + jzm.derivation +
    " | 初传" + (firstChuan.dunStem ?? "空") + firstChuan.branch + "乘" + firstChuan.general +
    "（" + GENERAL_CLASSICS[firstChuan.general].quote + "）";

  const patternBadges = chart.patterns
    .map((p) => `<span class="eta-div-badge eta-div-badge--info" title="${escapeHtml(p.evidence)}">${escapeHtml(p.name)}</span>`)
    .join("");

  return `<div class="eta-div-root lr-card" id="${escapeHtml(rootId)}">` +
    `<style>${DALIUREN_CSS}</style>` +
    `<div class="lr-bar">` +
      `<div class="lr-title">大六壬式盘 · ${escapeHtml(jzm.zongmen)}（${escapeHtml(jzm.subPattern)}）</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:4px">${patternBadges}<span class="eta-div-badge">${escapeHtml(chart.yueJiang)}将(${escapeHtml(chart.yueJiangName)})加${escapeHtml(chart.zhanShi)}时</span><span class="eta-div-badge">${chart.isDayNoble ? "昼贵" : "夜贵"}:${escapeHtml(chart.nobleHeavenBranch)}·${escapeHtml(chart.nobleDirection)}</span></div>` +
    `</div>` +
    `<div class="lr-meta">` +
      `<span>占问：<b>${escapeHtml(chart.question)}</b></span>` +
      `<span class="eta-div-mono">四柱：<b>${escapeHtml(fp.year)} ${escapeHtml(fp.month)} ${escapeHtml(fp.day)} ${escapeHtml(fp.hour)}</b></span>` +
      `<span>旬空：<b>${escapeHtml(fp.xunKong.join(""))}</b>（${escapeHtml(chart.xunName)}）</span>` +
      (nm
        ? `<span>本命：<b>${escapeHtml(nm.benMingStemBranch)}</b>(上:${escapeHtml(nm.benMingTopBranch)}${escapeHtml(HEAVENLY_GENERAL_META[nm.benMingTopGeneral].short)}) · 行年：<b>${escapeHtml(nm.xingNianStemBranch)}</b>(上:${escapeHtml(nm.xingNianTopBranch)}${escapeHtml(HEAVENLY_GENERAL_META[nm.xingNianTopGeneral].short)})</span>`
        : "") +
    `</div>` +
    `<div class="lr-grid">` +
      chart.palaces.map(renderPalaceCell).join("") +
      `<div class="lr-center">` +
        `<div class="lr-chuan-list">${sanChuanHtml}</div>` +
        `<div class="lr-sike">${sikeHtml}</div>` +
      `</div>` +
    `</div>` +
    `<div class="lr-insp" data-role="lr-inspector">${escapeHtml(initDetail)}</div>` +
    `<div class="lr-classics" data-role="lr-classics">` +
      chart.classicalNotes
        .slice(0, 7)
        .map(
          (n) =>
            `<div class="lr-citem"><span class="lr-csrc">${escapeHtml(n.source)}</span>【${escapeHtml(n.target)}】：「${escapeHtml(n.quote)}」</div>`,
        )
        .join("") +
    `</div>` +
    `<script>(function(){` +
      `var root=document.getElementById(${safeInlineJson(rootId)});` +
      `if(!root)return;` +
      `var items=root.querySelectorAll("[data-lr-item]");` +
      `var cells=root.querySelectorAll(".lr-cell");` +
      `var insp=root.querySelector('[data-role="lr-inspector"]');` +
      `function selectEl(el){` +
        `var hb=el.getAttribute("data-hb");` +
        `for(var i=0;i<items.length;i++){items[i].setAttribute("data-active",items[i]===el?"true":"false");}` +
        `for(var j=0;j<cells.length;j++){` +
          `if(cells[j]!==el&&cells[j].getAttribute("data-hb")===hb){cells[j].setAttribute("data-active","true");}` +
        `}` +
        `if(insp){insp.textContent=el.getAttribute("data-detail")||"";}` +
      `}` +
      `for(var k=0;k<items.length;k++){` +
        `(function(el){el.addEventListener("click",function(){selectEl(el);});})(items[k]);` +
      `}` +
    `})();</script>` +
  `</div>`;
}

export function renderDaliurenArtifactHtml(chart: DaliurenChartResult): string {
  const title =
    "大六壬式盘 · " +
    chart.fourPillars.day +
    "日 " +
    chart.yueJiang +
    "将" +
    chart.zhanShi +
    "时（" +
    chart.jiuZongMen.zongmen +
    "·" +
    chart.jiuZongMen.subPattern +
    "）";
  return wrapStandaloneArtifactHtml({
    title,
    fragmentHtml: renderDaliurenWidgetHtml(chart),
    extraPayloadJson: safeInlineJson({
      question: chart.question,
      fourPillars: chart.fourPillars,
      yueJiang: chart.yueJiang,
      zhanShi: chart.zhanShi,
      jiuZongMen: chart.jiuZongMen,
      patterns: chart.patterns,
    }),
  });
}
