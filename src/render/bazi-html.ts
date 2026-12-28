import type { BaziChartResult, BaziDaYunInfo, BaziPillarInfo } from "../engines/bazi";
import {
  BASE_DIVINATION_CSS,
  escapeHtml,
  safeInlineJson,
  wrapStandaloneArtifactHtml,
} from "./theme";

const BAZI_CSS = `
${BASE_DIVINATION_CSS}
.bz-card{border:1px solid var(--dv-border);background:var(--dv-bg)}
.bz-head{padding:10px 12px;border-bottom:1px solid var(--dv-border);display:grid;gap:4px;background:var(--dv-surface)}
.bz-title-row{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}
.bz-title{font-size:13px;line-height:18px;font-weight:600;color:var(--dv-fg)}
.bz-meta{font-size:11px;color:var(--dv-muted);font-family:var(--dv-mono)}
.bz-strip{padding:7px 12px;border-bottom:1px solid var(--dv-border);display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px}
.bz-chip{font-family:var(--dv-mono);padding:1px 6px;border:1px solid var(--dv-border);background:var(--dv-surface)}
.bz-chip strong{font-weight:600;color:var(--dv-fg)}
.bz-pillars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-bottom:1px solid var(--dv-border)}
.bz-col{padding:8px 10px;display:grid;gap:6px;cursor:pointer;transition:background-color 60ms linear;align-content:start}
.bz-col+.bz-col{border-left:1px solid var(--dv-border)}
.bz-col:hover{background:var(--dv-surface)}
.bz-col[data-active="true"]{background:var(--dv-selected);outline:1px solid var(--dv-active);outline-offset:-1px}
.bz-col-hd{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:11px;color:var(--dv-muted)}
.bz-tengod{font-size:11px;font-weight:600;color:var(--dv-fg);min-height:16px;display:flex;align-items:center;gap:4px}
.bz-gz{display:grid;gap:4px;padding:4px 0;border-top:1px dashed var(--dv-border);border-bottom:1px dashed var(--dv-border)}
.bz-glyph-row{display:flex;align-items:baseline;justify-content:space-between;gap:6px}
.bz-glyph{font-size:20px;line-height:24px;font-weight:700;font-family:var(--dv-sans)}
.bz-hidden{display:grid;gap:2px;font-size:11px;font-family:var(--dv-mono);min-height:48px;align-content:start}
.bz-hidden-item{display:flex;align-items:center;justify-content:space-between;gap:4px}
.bz-submeta{display:grid;gap:2px;font-size:10px;color:var(--dv-muted);font-family:var(--dv-mono);padding-top:2px;border-top:1px dotted var(--dv-border)}
.bz-el-wood{color:var(--dv-ok-fg)}
.bz-el-fire{color:var(--dv-err-fg)}
.bz-el-earth{color:var(--dv-warn-fg)}
.bz-el-metal{color:var(--dv-fg)}
.bz-el-water{color:var(--dv-info-fg)}
.bz-grid2{display:grid;grid-template-columns:1.1fr 1fr;border-bottom:1px solid var(--dv-border)}
.bz-pane{padding:8px 12px;display:grid;gap:6px;align-content:start}
.bz-pane+.bz-pane{border-left:1px solid var(--dv-border)}
.bz-sec-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;font-weight:600;color:var(--dv-fg)}
.bz-bars{display:grid;gap:4px}
.bz-bar-row{display:grid;grid-template-columns:28px 1fr 74px;align-items:center;gap:6px;font-size:11px;font-family:var(--dv-mono)}
.bz-track{height:8px;background:var(--dv-surface);border:1px solid var(--dv-border);position:relative;overflow:hidden}
.bz-fill{height:100%}
.bz-fill-wood{background:var(--dv-ok-fg)}
.bz-fill-fire{background:var(--dv-err-fg)}
.bz-fill-earth{background:var(--dv-warn-fg)}
.bz-fill-metal{background:var(--dv-muted)}
.bz-fill-water{background:var(--dv-info-fg)}
.bz-note{font-size:11px;line-height:16px;color:var(--dv-muted)}
.bz-luck{padding:8px 12px;border-bottom:1px solid var(--dv-border);display:grid;gap:6px}
.bz-dayun-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:4px}
.bz-dy{padding:5px 6px;border:1px solid var(--dv-border);background:var(--dv-bg);cursor:pointer;display:grid;gap:2px;font-family:var(--dv-mono);transition:background-color 60ms linear,border-color 60ms linear}
.bz-dy:hover{background:var(--dv-surface);border-color:var(--dv-border-strong)}
.bz-dy[data-current="true"]{border-color:var(--dv-info-fg);background:var(--dv-info-bg)}
.bz-dy[data-active="true"]{outline:1px solid var(--dv-active);outline-offset:-1px;background:var(--dv-selected)}
.bz-dy-gz{font-size:13px;font-weight:700;color:var(--dv-fg);display:flex;align-items:center;justify-content:space-between}
.bz-dy-sub{font-size:10px;color:var(--dv-muted)}
.bz-liuyue{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;padding-top:4px}
.bz-ly-cell{padding:3px 5px;border:1px solid var(--dv-border);background:var(--dv-surface);font-family:var(--dv-mono);font-size:10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer}
.bz-ly-cell[data-active="true"]{outline:1px solid var(--dv-active);background:var(--dv-selected)}
.bz-classics{padding:8px 12px;border-bottom:1px solid var(--dv-border);display:grid;gap:4px;font-size:11px}
.bz-classic-src{font-family:var(--dv-mono);color:var(--dv-info-fg);font-weight:600}
.bz-insp{padding:7px 12px;background:var(--dv-surface);font-size:11px;font-family:var(--dv-mono);color:var(--dv-fg)}
@media (max-width:600px){
  .bz-pillars{grid-template-columns:repeat(2,minmax(0,1fr))}
  .bz-col:nth-child(3){border-left:none;border-top:1px solid var(--dv-border)}
  .bz-col:nth-child(4){border-top:1px solid var(--dv-border)}
  .bz-grid2{grid-template-columns:1fr}
  .bz-pane+.bz-pane{border-left:none;border-top:1px solid var(--dv-border)}
  .bz-liuyue{grid-template-columns:repeat(3,minmax(0,1fr))}
}
`.trim();

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

function elClass(el: string): string {
  switch (el) {
    case "木":
      return "wood";
    case "火":
      return "fire";
    case "土":
      return "earth";
    case "金":
      return "metal";
    case "水":
      return "water";
    default:
      return "metal";
  }
}

function renderPillarCol(p: BaziPillarInfo, isDay: boolean, isMonth: boolean): string {
  const hiddenText = p.hiddenStems.map((h) => `${h.stem}(${h.element})·${h.tenGod}`).join(" / ");
  const detail = `${p.label} ${p.ganZhi}｜天干：${p.gan}(${p.ganElement}) [${isDay ? "日主" : p.stemTenGod}]｜地支：${p.zhi}(${p.zhiElement}) 藏干：${hiddenText}｜十二长生：${p.twelveStage}｜纳音：${p.naYin}｜${p.xun}(空${p.xunKong})`;
  const roleBadge = isDay
    ? `<span class="eta-div-badge eta-div-badge--info">日主</span>`
    : isMonth
      ? `<span class="eta-div-badge eta-div-badge--warn">月令</span>`
      : "";

  return `<div class="bz-col" data-bz-item="1" data-active="${isDay ? "true" : "false"}" data-detail="${escapeHtml(detail)}">
    <div class="bz-col-hd"><span>${escapeHtml(p.label)}</span>${roleBadge}</div>
    <div class="bz-tengod">${escapeHtml(isDay ? "日元(命主)" : p.stemTenGod)}</div>
    <div class="bz-gz">
      <div class="bz-glyph-row">
        <span class="bz-glyph bz-el-${elClass(p.ganElement)}">${escapeHtml(p.gan)}</span>
        <span class="eta-div-badge">${escapeHtml(p.ganElement)}</span>
      </div>
      <div class="bz-glyph-row">
        <span class="bz-glyph bz-el-${elClass(p.zhiElement)}">${escapeHtml(p.zhi)}</span>
        <span class="eta-div-badge">${escapeHtml(p.zhiElement)}</span>
      </div>
    </div>
    <div class="bz-hidden">
      ${p.hiddenStems
        .map(
          (h, idx) =>
            `<div class="bz-hidden-item"><span class="bz-el-${elClass(h.element)}">${idx === 0 ? "本" : idx === 1 ? "中" : "余"}·${escapeHtml(h.stem)}${escapeHtml(h.element)}</span><span>${escapeHtml(h.tenGod)}</span></div>`,
        )
        .join("")}
    </div>
    <div class="bz-submeta">
      <div>长生 ${escapeHtml(p.twelveStage)} · ${escapeHtml(p.naYin)}</div>
      <div>${escapeHtml(p.xun)} · 空${escapeHtml(p.xunKong)}</div>
    </div>
  </div>`;
}

function renderDaYunCell(dy: BaziDaYunInfo, isCurrent: boolean): string {
  const detail = `大运第${dy.index}步 ${dy.ganZhi}（${dy.startAge}~${dy.endAge}岁 / ${dy.startYear}~${dy.endYear}年，${dy.startSolar} 交运）｜天干十神：${dy.stemTenGod}｜地支本气十神：${dy.branchMainQiTenGod}`;
  return `<div class="bz-dy" data-bz-item="1" data-current="${isCurrent ? "true" : "false"}" data-active="false" data-detail="${escapeHtml(detail)}">
    <div class="bz-dy-gz"><span>${escapeHtml(dy.ganZhi)}</span><span class="eta-div-badge">${escapeHtml(dy.stemTenGod)}</span></div>
    <div class="bz-dy-sub">${dy.startAge}-${dy.endAge}岁 · ${escapeHtml(dy.branchMainQiTenGod)}</div>
    <div class="bz-dy-sub">${dy.startYear}-${dy.endYear}</div>
  </div>`;
}

/**
 * Render an interactive BaZi Four Pillars HTML widget fragment strictly < 30KB for Eta `show_html` / `show_widget`.
 */
export function renderBaziWidgetHtml(chart: BaziChartResult): string {
  const fp = chart.fourPillars;
  const st = chart.solarTime;
  const rootId = `eta-bz-${Math.abs(hashCode(`${chart.name}|${chart.effectivePillarDate}|${chart.effectivePillarTime}|${chart.targetYear}`))}`;

  const offsetSign = st.totalOffsetMinutes >= 0 ? "+" : "";
  const timeMeta = st.useTrueSolarTime
    ? `真太阳时 ${st.trueSolarDate} ${st.trueSolarTime.slice(0, 5)}（钟表 ${chart.inputTime}，Δ${offsetSign}${st.totalOffsetMinutes.toFixed(1)}m）`
    : `钟表时 ${chart.inputDate} ${chart.inputTime}`;

  const elements: Array<"木" | "火" | "土" | "金" | "水"> = ["木", "火", "土", "金", "水"];
  const totalWeight =
    elements.reduce((acc, el) => acc + (chart.fiveElements.weightedScores[el] ?? 0), 0) || 1;

  const barsHtml = elements
    .map((el) => {
      const score = chart.fiveElements.weightedScores[el] ?? 0;
      const vis = chart.fiveElements.visibleCounts[el] ?? 0;
      const pct = Math.min(100, Math.round((score / totalWeight) * 100));
      const cls = elClass(el);
      return `<div class="bz-bar-row">
        <span class="bz-el-${cls}"><strong>${el}</strong></span>
        <div class="bz-track"><div class="bz-fill bz-fill-${cls}" style="width:${pct}%"></div></div>
        <span>${score.toFixed(1)} (${vis}显)</span>
      </div>`;
    })
    .join("");

  const strengthTone =
    chart.strengthHint.label === "中和"
      ? "eta-div-badge--ok"
      : chart.strengthHint.label === "身强" || chart.strengthHint.label === "身弱"
        ? "eta-div-badge--warn"
        : "eta-div-badge--info";

  const tenGodChips = Object.entries(chart.tenGodCounts)
    .filter(([, cnt]) => cnt > 0)
    .map(([name, cnt]) => `<span class="eta-div-badge">${escapeHtml(name)}×${cnt}</span>`)
    .join(" ");

  const targetDyIndex = chart.luck.targetDaYun?.index ?? -1;
  const daYunHtml = chart.luck.daYun
    .slice(0, 10)
    .map((dy) => renderDaYunCell(dy, dy.index === targetDyIndex))
    .join("");

  const ln = chart.luck.targetLiuNian;
  const liuYueHtml = ln
    ? `<div class="bz-note"><strong>${ln.year} ${escapeHtml(ln.ganZhi)}流年</strong>（虚岁 ${ln.age} · 旬空 ${escapeHtml(ln.xunKong)}）十二节气流月：</div>
      <div class="bz-liuyue">
        ${ln.liuYue
          .map((m) => {
            const detail = `${ln.year}年${m.month}：${m.ganZhi}（按节气交节分月）`;
            return `<div class="bz-ly-cell" data-bz-item="1" data-active="false" data-detail="${escapeHtml(detail)}"><span>${escapeHtml(m.month)}</span><strong>${escapeHtml(m.ganZhi)}</strong></div>`;
          })
          .join("")}
      </div>`
    : "";

  const defaultDetail = `日柱 ${fp.day.ganZhi}｜日主 ${chart.dayMaster.gan}${chart.dayMaster.yinYang}${chart.dayMaster.element} 生于${chart.monthOrder.zhi}月（${chart.monthOrder.season}·${chart.monthOrder.dayMasterState}），月令本气 ${chart.monthCommand.mainQi}(${chart.monthCommand.mainQiTenGod})｜点击任意四柱、大运或流月查看明细`;

  return `<style>${BAZI_CSS}</style>
<div class="eta-div-root bz-card" id="${rootId}">
  <div class="bz-head">
    <div class="bz-title-row">
      <div class="bz-title">八字四柱盘 · ${escapeHtml(chart.name)}（${escapeHtml(chart.genderLabel)} · 属${escapeHtml(chart.zodiac)}）</div>
      <div class="bz-meta">${escapeHtml(timeMeta)} · 农历${escapeHtml(chart.lunarDateText)}</div>
    </div>
  </div>
  <div class="bz-strip">
    <span class="bz-chip">日主 <strong>${escapeHtml(chart.dayMaster.gan)}${escapeHtml(chart.dayMaster.yinYang)}${escapeHtml(chart.dayMaster.element)}</strong></span>
    <span class="bz-chip">月令 <strong>${escapeHtml(chart.monthOrder.zhi)}${escapeHtml(chart.monthOrder.element)}（${escapeHtml(chart.monthOrder.season)}·${escapeHtml(chart.monthOrder.dayMasterState)}）</strong></span>
    <span class="bz-chip">胎元 <strong>${escapeHtml(chart.extras.taiYuan)}</strong></span>
    <span class="bz-chip">命宫 <strong>${escapeHtml(chart.extras.mingGong)}</strong></span>
    <span class="bz-chip">身宫 <strong>${escapeHtml(chart.extras.shenGong)}</strong></span>
    <span class="bz-chip">节气 <strong>${escapeHtml(chart.monthOrder.prevJie)} ${escapeHtml(chart.monthOrder.prevJieSolar.slice(5, 16))}</strong></span>
  </div>
  <div class="bz-pillars">
    ${renderPillarCol(fp.year, false, false)}
    ${renderPillarCol(fp.month, false, true)}
    ${renderPillarCol(fp.day, true, false)}
    ${renderPillarCol(fp.hour, false, false)}
  </div>
  <div class="bz-grid2">
    <div class="bz-pane">
      <div class="bz-sec-hd">
        <span>五行加权分布（初筛参考）</span>
        <span class="eta-div-badge ${strengthTone}">${escapeHtml(chart.strengthHint.label)} · 扶助${Math.round(chart.strengthHint.supportRatio * 100)}%</span>
      </div>
      <div class="bz-bars">${barsHtml}</div>
      <div class="bz-note">最旺：${escapeHtml(chart.fiveElements.strongest)}｜最弱：${escapeHtml(chart.fiveElements.weakest)}${chart.fiveElements.missing.length > 0 ? `｜四柱明字缺：${escapeHtml(chart.fiveElements.missing.join("、"))}` : "｜五行俱全"}</div>
    </div>
    <div class="bz-pane">
      <div class="bz-sec-hd">
        <span>《穷通宝鉴》调候参考（${escapeHtml(chart.tiaoHou.dayStem)}日${escapeHtml(chart.tiaoHou.monthBranch)}月）</span>
        <span>${chart.tiaoHou.stems.map((s) => `<span class="eta-div-badge eta-div-badge--info">先看 ${escapeHtml(s)}</span>`).join(" ")}</span>
      </div>
      <div class="bz-note">${escapeHtml(chart.tiaoHou.note)}</div>
      <div class="bz-sec-hd" style="margin-top:2px"><span>十神分布（干支主气+藏干）</span></div>
      <div style="display:flex;flex-wrap:wrap;gap:4px">${tenGodChips}</div>
    </div>
  </div>
  <div class="bz-luck">
    <div class="bz-sec-hd">
      <span>大运与流年（${escapeHtml(chart.luck.direction)} · ${escapeHtml(chart.luck.startText)} · ${escapeHtml(chart.luck.startSolar)} 起运）</span>
      ${chart.luck.jiaoYun ? `<span class="eta-div-badge eta-div-badge--warn">交运年：${escapeHtml(chart.luck.jiaoYun.date)} 换 ${escapeHtml(chart.luck.jiaoYun.to)}</span>` : `<span class="eta-div-badge">目标年 ${chart.targetYear}</span>`}
    </div>
    <div class="bz-dayun-grid">${daYunHtml}</div>
    ${liuYueHtml}
  </div>
  ${
    chart.classicalNotes.length > 0
      ? `<div class="bz-classics">${chart.classicalNotes
          .map(
            (n) =>
              `<div><span class="bz-classic-src">${escapeHtml(n.source)}</span> <span class="bz-note">[${escapeHtml(n.trigger)}]</span> ${escapeHtml(n.quote)}</div>`,
          )
          .join("")}</div>`
      : ""
  }
  <div class="bz-insp" data-role="bz-inspector">${escapeHtml(defaultDetail)}</div>
  <script>(function(){var r=document.getElementById(${safeInlineJson(rootId)});if(!r)return;var items=r.querySelectorAll("[data-bz-item]");var insp=r.querySelector('[data-role="bz-inspector"]');for(var i=0;i<items.length;i++){(function(el){el.addEventListener("click",function(){for(var j=0;j<items.length;j++){items[j].setAttribute("data-active",items[j]===el?"true":"false");}if(insp){insp.textContent=el.getAttribute("data-detail")||"";}});})(items[i]);}})();</script>
</div>`;
}

/**
 * Render a standalone sandbox-safe HTML document for `publish_artifact`.
 */
export function renderBaziArtifactHtml(chart: BaziChartResult): string {
  const fp = chart.fourPillars;
  const title = `八字四柱盘 · ${chart.name}（${fp.year.ganZhi} ${fp.month.ganZhi} ${fp.day.ganZhi} ${fp.hour.ganZhi}）`;
  return wrapStandaloneArtifactHtml({
    title,
    fragmentHtml: renderBaziWidgetHtml(chart),
    extraPayloadJson: safeInlineJson({
      name: chart.name,
      gender: chart.gender,
      fourPillars: chart.fourPillars,
      dayMaster: chart.dayMaster,
      targetYear: chart.targetYear,
    }),
  });
}
