/**
 * Read-only access to the bundled / optional local knowledge corpus.
 *
 * The plugin repo ships `knowledge/` next to dist/server.mjs. During local DSH
 * development the corpus may live one level above the plugin (workspace/knowledge),
 * so both locations are supported. `DIVINATION_KNOWLEDGE_DIR` overrides both.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export interface KnowledgeSearchArgs {
  query: string;
  system?: "all" | "daliuren" | "ziwei" | "bazi" | "liuyao" | "meihua";
  book?: string;
  limit?: number;
  context?: number;
  regex?: boolean;
}

export interface KnowledgeSearchHit {
  system: string;
  file: string;
  title: string;
  page: number | null;
  line: number;
  snippet: string;
}

export interface KnowledgeSearchResult {
  query: string;
  system: string;
  knowledgeDir: string;
  count: number;
  results: KnowledgeSearchHit[];
}

export interface KnowledgeReadResult {
  file: string;
  title: string;
  system: string;
  page: number | null;
  chars: number;
  truncated: boolean;
  text: string;
}

export function resolveKnowledgeDir(pluginRoot: string): string | null {
  const envDir = process.env.DIVINATION_KNOWLEDGE_DIR?.trim();
  const moduleDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    envDir,
    // dist/server.mjs -> ../knowledge; src/knowledge.ts -> ../knowledge
    join(moduleDir, "..", "knowledge"),
    join(pluginRoot, "knowledge"),
    join(pluginRoot, "..", "knowledge"),
    join(process.cwd(), "knowledge"),
    join(process.cwd(), "..", "knowledge"),
  ].filter((x): x is string => Boolean(x));
  for (const cand of candidates) {
    const dir = resolve(cand);
    if (existsSync(join(dir, "extracted")) || existsSync(join(dir, "curated")) || existsSync(join(dir, "catalog.json"))) {
      return dir;
    }
  }
  return null;
}

function walkFiles(dir: string, exts: string[], out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walkFiles(p, exts, out);
    else if (exts.some((e) => name.toLowerCase().endsWith(e))) out.push(p);
  }
  return out;
}

function titleFor(text: string, fallback: string): string {
  const head = text.slice(0, 800);
  const m = head.match(/^#\s+(.+)$/m);
  return (m?.[1] ?? fallback).trim();
}

function systemFor(rel: string, text: string): string {
  const parts = rel.split("/");
  const candidate = parts[0] === "curated" || parts[0] === "extracted" ? parts[1] : parts[0];
  if (
    candidate === "daliuren" ||
    candidate === "ziwei" ||
    candidate === "bazi" ||
    candidate === "liuyao" ||
    candidate === "meihua"
  ) return candidate;
  const m = text.slice(0, 500).match(/^#\s*system:\s*(daliuren|ziwei|bazi|liuyao|meihua)\b/m);
  return m?.[1] ?? "general";
}

function collectFiles(knowledgeDir: string, system: string): { file: string; abs: string }[] {
  const roots = ["curated", "extracted"]
    .map((name) => join(knowledgeDir, name))
    .filter((p) => existsSync(p));
  const out: { file: string; abs: string }[] = [];
  for (const root of roots) {
    for (const abs of walkFiles(root, [".txt", ".md"])) {
      const rel = relative(knowledgeDir, abs).split(sep).join("/");
      const first = rel.split("/")[0];
      const sys = first === "curated" || first === "extracted" ? rel.split("/")[1] : "";
      if (system !== "all" && sys !== system) continue;
      out.push({ file: rel, abs });
    }
  }
  return out;
}

export function searchKnowledge(args: KnowledgeSearchArgs, pluginRoot: string): KnowledgeSearchResult {
  const knowledgeDir = resolveKnowledgeDir(pluginRoot);
  if (!knowledgeDir) {
    throw new Error(
      "未找到知识库目录。请确认插件目录下存在 knowledge/（extracted、curated 或 catalog.json）；也可用 DIVINATION_KNOWLEDGE_DIR 指向知识库。",
    );
  }
  const system = args.system ?? "all";
  const limit = Math.min(Math.max(args.limit ?? 8, 1), 20);
  const context = Math.min(Math.max(args.context ?? 140, 20), 600);
  let pat: RegExp;
  try {
    pat = new RegExp(args.regex ? args.query : args.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  } catch (e) {
    throw new Error(`query 正则无效：${e instanceof Error ? e.message : String(e)}`);
  }
  const book = args.book?.trim().toLowerCase();
  const bookNumPrefix = book?.match(/((?:bazi|daliuren|ziwei|liuyao|meihua)_\d{3})_/)?.[1];
  const bookZiyunKey = book?.match(/ziyun_xingqing_([^./\\]+)/)?.[1];
  const bookZiyunAlt = bookZiyunKey
    ? (LEGACY_ZIYUN_ALIAS[bookZiyunKey] ?? REVERSE_ZIYUN_ALIAS[bookZiyunKey])
    : undefined;
  const results: KnowledgeSearchHit[] = [];
  for (const { file, abs } of collectFiles(knowledgeDir, system)) {
    let text: string;
    try {
      text = readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const title = titleFor(text, file.split("/").pop() ?? file);
    const fileLc = file.toLowerCase();
    const titleLc = title.toLowerCase();
    if (
      book &&
      !fileLc.includes(book) &&
      !titleLc.includes(book) &&
      !(bookNumPrefix && fileLc.includes(bookNumPrefix)) &&
      !(bookZiyunAlt && (fileLc.includes(`ziyun_xingqing_${bookZiyunAlt}`) || titleLc.includes(bookZiyunAlt)))
    ) {
      continue;
    }
    const lines = text.split(/\r?\n/);
    let page: number | null = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? "";
      const pm = line.match(/^=== PDF p\.(\d+) ===$/);
      if (pm) {
        page = Number(pm[1]);
        continue;
      }
      pat.lastIndex = 0;
      const m = pat.exec(line);
      if (!m) continue;
      const start = Math.max(0, m.index - context);
      const end = Math.min(line.length, m.index + m[0].length + context);
      const snippet = (start > 0 ? "…" : "") + line.slice(start, end).trim() + (end < line.length ? "…" : "");
      results.push({
        system: systemFor(file, text),
        file,
        title,
        page,
        line: i + 1,
        snippet,
      });
      if (results.length >= limit) {
        return { query: args.query, system, knowledgeDir, count: results.length, results };
      }
    }
  }
  return { query: args.query, system, knowledgeDir, count: results.length, results };
}

const LEGACY_ZIYUN_ALIAS: Record<string, string> = {
  "七杀": "qisha",
  "其他": "qita",
  "四化": "sihua",
  "天同": "tiantong",
  "天府": "tianfu",
  "天机": "tianji",
  "天梁": "tianliang",
  "天相": "tianxiang",
  "太阳": "taiyang",
  "太阴": "taiyin",
  "巨门": "jumen",
  "廉贞": "lianzhen",
  "昌曲": "changqu",
  "武曲": "wuqu",
  "火铃": "huoling",
  "破军": "pojun",
  "禄存": "lucun",
  "空劫": "kongjie",
  "紫微": "ziwei",
  "羊陀": "yangtuo",
  "贪狼": "tanlang",
  "辅弼": "fubi",
  "魁钺": "kuiyue",
};

const REVERSE_ZIYUN_ALIAS: Record<string, string> = Object.fromEntries(
  Object.entries(LEGACY_ZIYUN_ALIAS).map(([zh, py]) => [py, zh]),
);

function resolveLegacyKnowledgeRel(rel: string, knowledgeDir: string): string {
  if (existsSync(resolve(knowledgeDir, rel))) return rel;
  // 1. Legacy Chinese filename -> new ASCII filename
  const numMatch = rel.match(/^(extracted\/(?:bazi|daliuren|ziwei|liuyao|meihua)\/(?:bazi|daliuren|ziwei|liuyao|meihua)_\d{3})_.+\.txt$/);
  if (numMatch) {
    const candidate = `${numMatch[1]}.txt`;
    if (existsSync(resolve(knowledgeDir, candidate))) return candidate;
  }
  // 2. New ASCII numbered filename -> external legacy Chinese directory (DIVINATION_KNOWLEDGE_DIR)
  const asciiNumMatch = rel.match(/^extracted\/(bazi|daliuren|ziwei|liuyao|meihua)\/((?:bazi|daliuren|ziwei|liuyao|meihua)_\d{3})\.txt$/);
  if (asciiNumMatch) {
    const sysDir = resolve(knowledgeDir, "extracted", asciiNumMatch[1]!);
    const prefix = `${asciiNumMatch[2]}_`;
    if (existsSync(sysDir)) {
      const hit = readdirSync(sysDir).find((n) => n.startsWith(prefix) && n.endsWith(".txt"));
      if (hit) return `extracted/${asciiNumMatch[1]}/${hit}`;
    }
  }
  // 3. Ziyun star files: bidirectional Chinese <-> pinyin fallback
  const zyMatch = rel.match(/^(extracted\/ziwei\/ziyun_xingqing_)(.+)\.txt$/);
  const starKey = zyMatch?.[2];
  const altKey = starKey ? (LEGACY_ZIYUN_ALIAS[starKey] ?? REVERSE_ZIYUN_ALIAS[starKey]) : undefined;
  if (zyMatch && altKey) {
    const candidate = `${zyMatch[1]}${altKey}.txt`;
    if (existsSync(resolve(knowledgeDir, candidate))) return candidate;
  }
  return rel;
}

export function readKnowledge(
  args: { file: string; page?: number; maxChars?: number },
  pluginRoot: string,
): KnowledgeReadResult {
  const knowledgeDir = resolveKnowledgeDir(pluginRoot);
  if (!knowledgeDir) {
    throw new Error(
      "未找到知识库目录。请确认插件目录下存在 knowledge/（extracted、curated 或 catalog.json）；也可用 DIVINATION_KNOWLEDGE_DIR 指向知识库。",
    );
  }
  const rawRel = args.file.replace(/\\/g, "/").replace(/^\/+/, "");
  if (rawRel.split("/").includes("..") || isAbsolute(rawRel)) {
    throw new Error("file 必须是 knowledge/ 下的相对路径，不能包含 .. 或绝对路径。");
  }
  const rel = resolveLegacyKnowledgeRel(rawRel, knowledgeDir);
  const abs = resolve(knowledgeDir, rel);
  const rootWithSep = knowledgeDir.endsWith(sep) ? knowledgeDir : knowledgeDir + sep;
  if (abs !== knowledgeDir && !abs.startsWith(rootWithSep)) {
    throw new Error("file 必须是 knowledge/ 下的相对路径。");
  }
  let text: string;
  try {
    if (!statSync(abs).isFile()) throw new Error("not a file");
    text = readFileSync(abs, "utf8");
  } catch {
    throw new Error(`未找到知识库文件：${rel}`);
  }
  const maxChars = Math.min(Math.max(args.maxChars ?? 6000, 200), 20000);
  const title = titleFor(text, rel.split("/").pop() ?? rel);
  const system = systemFor(rel, text);
  let page: number | null = null;
  let body = text;
  if (args.page !== undefined) {
    const marker = `=== PDF p.${args.page} ===`;
    const start = text.indexOf(marker);
    if (start < 0) {
      throw new Error(`文件 ${rel} 中未找到页标记 ${marker}（可能该书不是逐页 PDF/OCR，或页码不存在）。`);
    }
    page = args.page;
    const from = start + marker.length;
    const next = text.indexOf("\n=== PDF p.", from);
    body = text.slice(from, next < 0 ? undefined : next).trim();
  }
  const truncated = body.length > maxChars;
  return {
    file: rel,
    title,
    system,
    page,
    chars: body.length,
    truncated,
    text: truncated ? body.slice(0, maxChars) : body,
  };
}
