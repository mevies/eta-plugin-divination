/**
 * Design Tokens & HTML Escaping Utilities aligned with Eta DESIGN.md & Minimalist Taste:
 * - Zero border-radius (0px) everywhere
 * - 60ms linear transitions
 * - Monospace tabular alignment for heavenly stems, earthly branches, ages, and numbers
 * - Host CSS variable priority (show_widget & shadcn/Eta tokens) with light/dark standalone fallbacks
 * - Zero external CDN / font / storage dependencies
 */

export function escapeHtml(raw: unknown): string {
  const str = String(raw ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Safely serialize JSON for inline <script> embedding without breaking </script> or U+2028/U+2029.
 */
export function safeInlineJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Base CSS variables & reset scoped to `.eta-div-root`.
 * Bridges Eta widget frame tokens (`--color-*`) and Eta client tokens (`--background`, `--foreground`, `--muted`, `--border`)
 * with standalone light & `prefers-color-scheme: dark` fallbacks.
 */
export const BASE_DIVINATION_CSS = `
.eta-div-root, .eta-div-root *, .eta-div-root *::before, .eta-div-root *::after {
  box-sizing: border-box;
  border-radius: 0px !important;
}
.eta-div-root {
  --dv-bg: var(--color-background-primary, var(--background, #ffffff));
  --dv-surface: var(--color-background-secondary, var(--muted, #fafafa));
  --dv-selected: var(--accent, #f2f2f2);
  --dv-fg: var(--color-text-primary, var(--foreground, #111111));
  --dv-muted: var(--color-text-secondary, var(--muted-foreground, #6e6e6e));
  --dv-subtle: var(--color-text-tertiary, #8c8c8c);
  --dv-border: var(--color-border-tertiary, var(--border, #e5e5e5));
  --dv-border-strong: var(--color-border-secondary, #cccccc);
  --dv-active: var(--color-text-primary, var(--foreground, #111111));

  --dv-info-fg: var(--color-text-info, #006cb5);
  --dv-info-bg: var(--color-background-info, #e0eff8);
  --dv-ok-fg: var(--color-text-success, #008035);
  --dv-ok-bg: var(--color-background-success, #e8f2eb);
  --dv-warn-fg: var(--color-text-warning, #955a00);
  --dv-warn-bg: var(--color-background-warning, #f7efdf);
  --dv-err-fg: var(--color-text-danger, #c61623);
  --dv-err-bg: var(--color-background-danger, #fce9eb);

  --dv-sans: var(--font-sans, "Geist", "Inter", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif);
  --dv-mono: var(--font-mono, "Geist Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);

  background: var(--dv-bg);
  color: var(--dv-fg);
  font-family: var(--dv-sans);
  font-size: 12px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  width: 100%;
  max-width: 60rem;
  margin: 0 auto;
}
@media (prefers-color-scheme: dark) {
  .eta-div-standalone {
    --dv-bg: #0a0a0a;
    --dv-surface: #111111;
    --dv-selected: #1a1a1a;
    --dv-fg: #fafafa;
    --dv-muted: #a3a3a3;
    --dv-subtle: #737373;
    --dv-border: #292929;
    --dv-border-strong: #4a4a4a;
    --dv-active: #fafafa;
    --dv-info-fg: #65b7f0;
    --dv-info-bg: #0b2538;
    --dv-ok-fg: #52bb81;
    --dv-ok-bg: #0d291a;
    --dv-warn-fg: #e0aa53;
    --dv-warn-bg: #2d200a;
    --dv-err-fg: #ff6874;
    --dv-err-bg: #331014;
  }
}
.eta-div-root button {
  font-family: inherit;
  font-size: 11px;
  line-height: 15px;
  color: var(--dv-fg);
  background: transparent;
  border: 1px solid var(--dv-border-strong);
  padding: 3px 8px;
  cursor: pointer;
  transition: background-color 60ms linear, border-color 60ms linear, color 60ms linear;
}
.eta-div-root button:hover {
  background: var(--dv-surface);
  border-color: var(--dv-active);
}
.eta-div-root button[aria-pressed="true"],
.eta-div-root button.is-active {
  background: var(--dv-fg);
  color: var(--dv-bg);
  border-color: var(--dv-fg);
  font-weight: 600;
}
.eta-div-mono {
  font-family: var(--dv-mono);
  font-variant-numeric: tabular-nums;
}
.eta-div-badge {
  display: inline-flex;
  align-items: center;
  padding: 0 4px;
  height: 16px;
  font-size: 10px;
  line-height: 14px;
  border: 1px solid var(--dv-border);
  background: var(--dv-surface);
  color: var(--dv-muted);
  white-space: nowrap;
}
.eta-div-badge--info { color: var(--dv-info-fg); background: var(--dv-info-bg); border-color: var(--dv-info-fg); }
.eta-div-badge--ok { color: var(--dv-ok-fg); background: var(--dv-ok-bg); border-color: var(--dv-ok-fg); }
.eta-div-badge--warn { color: var(--dv-warn-fg); background: var(--dv-warn-bg); border-color: var(--dv-warn-fg); }
.eta-div-badge--err { color: var(--dv-err-fg); background: var(--dv-err-bg); border-color: var(--dv-err-fg); }
`.trim();

/**
 * Wrap a self-contained widget fragment into a standalone sandbox-safe `index.html` page
 * suitable for `publish_artifact` (zero external links, zero storage APIs).
 */
export function wrapStandaloneArtifactHtml(params: {
  title: string;
  fragmentHtml: string;
  extraPayloadJson?: string;
}): string {
  const { title, fragmentHtml, extraPayloadJson } = params;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #111111;
  }
  @media (prefers-color-scheme: dark) {
    html, body {
      background: #0a0a0a;
      color: #fafafa;
    }
  }
  .eta-artifact-shell {
    padding: 16px;
    max-width: 64rem;
    margin: 0 auto;
  }
</style>
</head>
<body>
<main class="eta-artifact-shell eta-div-standalone">
${fragmentHtml}
</main>
${extraPayloadJson ? `<script type="application/json" id="eta-divination-chart-data">${extraPayloadJson}</script>` : ""}
</body>
</html>
`;
}
