import { describe, expect, test } from "bun:test";
import vm from "node:vm";
import { castBaziChart } from "../src/engines/bazi";
import { castDaliurenChart } from "../src/engines/daliuren";
import { castLiuyaoChart } from "../src/engines/liuyao";
import { buildZiweiChart } from "../src/engines/ziwei";
import { renderBaziArtifactHtml, renderBaziWidgetHtml } from "../src/render/bazi-html";
import { renderDaliurenArtifactHtml, renderDaliurenWidgetHtml } from "../src/render/daliuren-html";
import { renderLiuyaoArtifactHtml, renderLiuyaoWidgetHtml } from "../src/render/liuyao-html";
import {
  renderDaliurenPlainText,
  renderLiuyaoPlainText,
  renderZiweiPlainText,
} from "../src/render/text-summary";
import { renderZiweiArtifactHtml, renderZiweiWidgetHtml } from "../src/render/ziwei-html";

interface MockNode {
  tagName: string;
  attrs: Map<string, string>;
  classes: Set<string>;
  children: MockNode[];
  textContent: string;
  listeners: Map<string, Array<() => void>>;
  setAttribute(k: string, v: string): void;
  getAttribute(k: string): string | null;
  removeAttribute(k: string): void;
  addEventListener(ev: string, fn: () => void): void;
  click(): void;
  querySelector(sel: string): MockNode | null;
  querySelectorAll(sel: string): MockNode[];
  classList: {
    add(c: string): void;
    remove(c: string): void;
    contains(c: string): boolean;
  };
}

function parseMinimalDom(html: string): {
  getElementById(id: string): MockNode | null;
  allNodes: MockNode[];
  scripts: string[];
} {
  const scripts: string[] = [];
  const scriptRe = /<script(?![^>]*type=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/gi;
  let sm: RegExpExecArray | null;
  while ((sm = scriptRe.exec(html)) !== null) {
    scripts.push(sm[1]!);
  }

  const stripped = html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "");

  const makeNode = (tagName: string, attrStr: string): MockNode => {
    const attrs = new Map<string, string>();
    const classes = new Set<string>();
    const attrRe = /([a-zA-Z0-9_:-]+)(?:="([^"]*)")?/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(attrStr)) !== null) {
      const k = am[1]!;
      const v = am[2] ?? "";
      attrs.set(k, v);
      if (k === "class") {
        for (const c of v.split(/\s+/).filter(Boolean)) classes.add(c);
      }
    }
    const listeners = new Map<string, Array<() => void>>();
    const node: MockNode = {
      tagName: tagName.toLowerCase(),
      attrs,
      classes,
      children: [],
      textContent: "",
      listeners,
      setAttribute(k, v) {
        attrs.set(k, v);
        if (k === "class") {
          classes.clear();
          for (const c of v.split(/\s+/).filter(Boolean)) classes.add(c);
        }
      },
      getAttribute(k) {
        return attrs.has(k) ? attrs.get(k)! : null;
      },
      removeAttribute(k) {
        attrs.delete(k);
      },
      addEventListener(ev, fn) {
        const arr = listeners.get(ev) ?? [];
        arr.push(fn);
        listeners.set(ev, arr);
      },
      click() {
        for (const fn of listeners.get("click") ?? []) fn();
      },
      classList: {
        add(c) {
          classes.add(c);
        },
        remove(c) {
          classes.delete(c);
        },
        contains(c) {
          return classes.has(c);
        },
      },
      querySelector(sel) {
        return node.querySelectorAll(sel)[0] ?? null;
      },
      querySelectorAll(sel) {
        const res: MockNode[] = [];
        const matchSel = (n: MockNode): boolean => {
          if (sel.startsWith(".")) return n.classes.has(sel.slice(1));
          const attrValMatch = /^\[([a-zA-Z0-9_:-]+)="([^"]*)"\]$/.exec(sel);
          if (attrValMatch) {
            return n.getAttribute(attrValMatch[1]!) === attrValMatch[2];
          }
          const attrHasMatch = /^\[([a-zA-Z0-9_:-]+)\]$/.exec(sel);
          if (attrHasMatch) {
            return n.attrs.has(attrHasMatch[1]!);
          }
          return n.tagName === sel.toLowerCase();
        };
        const walk = (cur: MockNode) => {
          for (const ch of cur.children) {
            if (matchSel(ch)) res.push(ch);
            walk(ch);
          }
        };
        walk(node);
        return res;
      },
    };
    return node;
  };

  const root = makeNode("document", "");
  const stack: MockNode[] = [root];
  const allNodes: MockNode[] = [];
  const voidTags = new Set(["meta", "link", "br", "hr", "img", "input"]);

  const tagRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*?)(\/?)>/g;
  let tm: RegExpExecArray | null;
  while ((tm = tagRe.exec(stripped)) !== null) {
    const isClose = tm[1] === "/";
    const tag = tm[2]!.toLowerCase();
    const attrStr = tm[3] ?? "";
    const selfClose = tm[4] === "/" || voidTags.has(tag);

    if (tag === "!doctype") continue;
    if (isClose) {
      while (stack.length > 1 && stack[stack.length - 1]!.tagName !== tag) {
        stack.pop();
      }
      if (stack.length > 1) stack.pop();
    } else {
      const node = makeNode(tag, attrStr);
      allNodes.push(node);
      stack[stack.length - 1]!.children.push(node);
      if (!selfClose) stack.push(node);
    }
  }

  return {
    getElementById(id: string) {
      return allNodes.find((n) => n.getAttribute("id") === id) ?? null;
    },
    allNodes,
    scripts,
  };
}

function runInRestrictedSandbox(html: string) {
  const dom = parseMinimalDom(html);
  const forbiddenThrow = (api: string) => () => {
    throw new Error(`Sandbox violation: ${api} is forbidden`);
  };
  const sandbox: Record<string, unknown> = {
    document: {
      getElementById: (id: string) => dom.getElementById(id),
    },
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
  };
  for (const api of ["localStorage", "sessionStorage", "indexedDB", "fetch", "XMLHttpRequest"]) {
    Object.defineProperty(sandbox, api, {
      get: forbiddenThrow(api),
      enumerable: true,
    });
  }
  const ctx = vm.createContext(sandbox);
  for (const code of dom.scripts) {
    vm.runInContext(code, ctx, { timeout: 1000 });
  }
  return dom;
}

describe("Interactive HTML & Plain-Text Board Renderers (Eta DESIGN.md & Sandbox constraints)", () => {
  test("LiuYao widgetHtml (< 30KB), plainTextBoard, and standalone artifactHtml pass design & sandbox interaction checks", () => {
    const chart = castLiuyaoChart({
      question: "季度核心产品上线与团队协作风险评估",
      method: "manual_lines",
      lines: [6, 7, 9, 8, 9, 6],
      castTime: "2026-03-15 10:30:00",
    });

    const plain = renderLiuyaoPlainText(chart);
    expect(plain).toContain("【六爻排盘】占事：季度核心产品上线与团队协作风险评估");
    expect(plain).toContain("水风井");
    expect(plain).toContain("山泽损");
    expect(plain).toContain("伏:子孙庚午火");
    expect(plain).toContain("○→");
    expect(plain).toContain("×→");

    const widget = renderLiuyaoWidgetHtml(chart);
    const widgetBytes = Buffer.byteLength(widget, "utf8");
    expect(widgetBytes).toBeLessThan(30 * 1024);

    // Design checks: 0px radius, 60ms linear, host CSS vars, no doctype in widget
    expect(widget).toContain("border-radius: 0px");
    expect(widget).toContain("60ms linear");
    expect(widget).toContain("var(--color-background-primary");
    expect(widget).toContain("var(--background");
    expect(widget.toLowerCase()).not.toContain("<!doctype");

    const artifact = renderLiuyaoArtifactHtml(chart);
    expect(artifact.toLowerCase()).toContain("<!doctype html>");
    expect(artifact).toContain('id="eta-divination-chart-data"');
    // Zero forbidden storage / external network calls
    expect(artifact).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\//i);

    // Execute script in zero-network, storage-blocked sandbox and test interactions
    const dom = runInRestrictedSandbox(artifact);
    const fuBtn = dom.allNodes.find((n) => n.getAttribute("data-action") === "toggle-fushen");
    expect(fuBtn).toBeDefined();
    expect(fuBtn!.getAttribute("aria-pressed")).toBe("true");
    fuBtn!.click();
    expect(fuBtn!.getAttribute("aria-pressed")).toBe("false");
    fuBtn!.click();
    expect(fuBtn!.getAttribute("aria-pressed")).toBe("true");

    const rows = dom.allNodes.filter((n) => n.classes.has("ly-row"));
    expect(rows.length).toBe(6);
    rows[0]!.click();
    expect(rows[0]!.classList.contains("is-selected")).toBe(true);
    const inspector = dom.allNodes.find((n) => n.getAttribute("data-role") === "ly-inspector");
    expect(inspector?.textContent).toContain("上爻");
    expect(inspector?.textContent).toContain("爻辞:");
    expect(inspector?.textContent).toContain(chart.lines[5]!.yaoCi);
  });

  test("ZiWei 4x4 12-Palace widgetHtml (< 30KB), plainTextBoard, and artifactHtml support layer switching & SanFang-SiZheng click highlighting in sandbox", () => {
    const chart = buildZiweiChart({
      birth: {
        name: "测试命主",
        solarDate: "1995-08-16",
        time: "14:35",
        gender: "male",
        longitude: 104.1,
      },
      targetDate: "2026-03-15 10:30",
      scope: "daily",
    });

    const plain = renderZiweiPlainText(chart);
    expect(plain).toContain("【紫微斗数命盘】测试命主");
    expect(plain).toContain("【流日运限 · 三方四正聚焦】");
    expect(plain).toContain("【四化叠宫引动链】");
    expect(plain).toContain("【本命十二宫全览】");

    const widget = renderZiweiWidgetHtml(chart);
    const widgetBytes = Buffer.byteLength(widget, "utf8");
    expect(widgetBytes).toBeLessThan(30 * 1024);
    expect(widget).toContain("border-radius: 0px");
    expect(widget).toContain("60ms linear");
    expect(widget.toLowerCase()).not.toContain("<!doctype");

    const artifact = renderZiweiArtifactHtml(chart);
    expect(artifact.toLowerCase()).toContain("<!doctype html>");
    expect(artifact).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\//i);

    // Run in storage-blocked, networkless sandbox and verify 12-palace interactions
    const dom = runInRestrictedSandbox(artifact);
    const cells = dom.allNodes.filter((n) => n.classes.has("zw-cell"));
    expect(cells.length).toBe(12);

    // Initial state highlights daily soul palace + 1 opposite + 2 trine palaces
    const countRel = (rel: string) =>
      cells.filter((c) => c.getAttribute("data-rel") === rel).length;
    expect(countRel("self")).toBe(1);
    expect(countRel("opp")).toBe(1);
    expect(countRel("trine")).toBe(2);

    // Switch layer tabs: 本命 / 大限 / 流年 / 流日
    for (const lv of ["natal", "decadal", "yearly", "daily"] as const) {
      const btn = dom.allNodes.find((n) => n.getAttribute("data-layer-btn") === lv);
      expect(btn).toBeDefined();
      btn!.click();
      expect(btn!.getAttribute("aria-pressed")).toBe("true");
      expect(countRel("self")).toBe(1);
      expect(countRel("opp")).toBe(1);
      expect(countRel("trine")).toBe(2);
    }

    // Click every single palace 0..11 and assert exact SanFang-SiZheng geometry (self, +6 opp, +4/+8 trine)
    for (let idx = 0; idx < 12; idx++) {
      const targetCell = cells.find((c) => Number(c.getAttribute("data-pidx")) === idx)!;
      targetCell.click();
      expect(targetCell.getAttribute("data-rel")).toBe("self");

      const oppCell = cells.find((c) => Number(c.getAttribute("data-pidx")) === (idx + 6) % 12)!;
      const trACell = cells.find((c) => Number(c.getAttribute("data-pidx")) === (idx + 4) % 12)!;
      const trBCell = cells.find((c) => Number(c.getAttribute("data-pidx")) === (idx + 8) % 12)!;
      expect(oppCell.getAttribute("data-rel")).toBe("opp");
      expect(trACell.getAttribute("data-rel")).toBe("trine");
      expect(trBCell.getAttribute("data-rel")).toBe("trine");
    }
  });

  test("Da Liu Ren traditional 12-Palace square widgetHtml (< 30KB), plainTextBoard, and artifactHtml pass click inspector & sandbox checks", () => {
    const chart = castDaliurenChart({
      question: "核心合作签约推进与潜在风险评估",
      castTime: "2026-03-21 10:30:00",
      birthYear: 1995,
      birthSolarDate: "1995-08-16",
      gender: "male",
    });

    const plain = renderDaliurenPlainText(chart);
    expect(plain).toContain("【大六壬式盘】占事：核心合作签约推进与潜在风险评估");
    expect(plain).toContain("【三传（发端 / 移易 / 归计）】");
    expect(plain).toContain("【四课（右起一至四课");
    expect(plain).toContain("【天地盘十二宫方盘");

    const widget = renderDaliurenWidgetHtml(chart);
    const widgetBytes = Buffer.byteLength(widget, "utf8");
    expect(widgetBytes).toBeLessThan(30 * 1024);
    expect(widget).toContain("border-radius: 0px");
    expect(widget).toContain("60ms linear");
    expect(widget.toLowerCase()).not.toContain("<!doctype");

    const artifact = renderDaliurenArtifactHtml(chart);
    expect(artifact.toLowerCase()).toContain("<!doctype html>");
    expect(artifact).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\//i);

    const dom = runInRestrictedSandbox(artifact);
    const cells = dom.allNodes.filter((n) => n.classes.has("lr-cell"));
    expect(cells.length).toBe(12);
    const sikeCols = dom.allNodes.filter((n) => n.classes.has("lr-ke-col"));
    expect(sikeCols.length).toBe(4);
    const chuanRows = dom.allNodes.filter((n) => n.classes.has("lr-chuan-row"));
    expect(chuanRows.length).toBe(3);

    const inspector = dom.allNodes.find((n) => n.getAttribute("data-role") === "lr-inspector");
    expect(inspector).toBeDefined();

    // Click each palace, lesson, and transmission and verify active state & inspector update
    cells[0]!.click();
    expect(cells[0]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("宫】天盘");

    sikeCols[3]!.click(); // 一课干阳 (rightmost column)
    expect(sikeCols[3]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("【一课(干阳)】");

    chuanRows[2]!.click(); // 末传
    expect(chuanRows[2]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("【末传·归计门】");
  });

  test("BaZi Four-Pillars & DaYun widgetHtml (< 30KB) and artifactHtml pass sandbox click inspector checks", () => {
    const chart = castBaziChart({
      birth: {
        name: "测试乾造",
        solarDate: "1996-05-01",
        time: "06:00",
        gender: "male",
        longitude: 116.4,
      },
      targetYear: 2027,
    });

    const widget = renderBaziWidgetHtml(chart);
    const widgetBytes = Buffer.byteLength(widget, "utf8");
    expect(widgetBytes).toBeLessThan(30 * 1024);
    expect(widget).toContain("border-radius: 0px");
    expect(widget).toContain("60ms linear");
    expect(widget).toContain("八字四柱盘 · 测试乾造");
    expect(widget.toLowerCase()).not.toContain("<!doctype");

    const artifact = renderBaziArtifactHtml(chart);
    expect(artifact.toLowerCase()).toContain("<!doctype html>");
    expect(artifact).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\//i);

    const dom = runInRestrictedSandbox(artifact);
    const cols = dom.allNodes.filter((n) => n.classes.has("bz-col"));
    expect(cols.length).toBe(4);
    const dayuns = dom.allNodes.filter((n) => n.classes.has("bz-dy"));
    expect(dayuns.length).toBeGreaterThan(5);
    const liuyues = dom.allNodes.filter((n) => n.classes.has("bz-ly-cell"));
    expect(liuyues.length).toBe(12);

    const inspector = dom.allNodes.find((n) => n.getAttribute("data-role") === "bz-inspector");
    expect(inspector).toBeDefined();

    cols[1]!.click(); // 月柱
    expect(cols[1]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("月柱 壬辰");

    dayuns[2]!.click();
    expect(dayuns[2]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("大运第");

    liuyues[0]!.click();
    expect(liuyues[0]!.getAttribute("data-active")).toBe("true");
    expect(inspector?.textContent).toContain("2027年");
  });
});
