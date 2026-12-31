import { describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: number | string;
  result?: any;
  error?: { code: number; message: string; data?: unknown };
}

class RawStdioJsonRpcClient {
  private proc;
  private buffer = "";
  private pending = new Map<
    number,
    { resolve: (res: JsonRpcResponse) => void; reject: (err: Error) => void }
  >();
  private nextId = 1;
  public stderrText = "";

  constructor(opts: { cwd: string; scriptPath: string; env: NodeJS.ProcessEnv }) {
    this.proc = spawn("node", [opts.scriptPath], {
      cwd: opts.cwd,
      env: opts.env,
      stdio: ["pipe", "pipe", "pipe"],
    });

    this.proc.stdout.setEncoding("utf8");
    this.proc.stdout.on("data", (chunk: string) => {
      this.buffer += chunk;
      while (true) {
        const nl = this.buffer.indexOf("\n");
        if (nl === -1) break;
        const line = this.buffer.slice(0, nl).replace(/\r$/, "").trim();
        this.buffer = this.buffer.slice(nl + 1);
        if (!line) continue;
        const msg = JSON.parse(line) as JsonRpcResponse;
        if (msg.id !== undefined && typeof msg.id === "number") {
          const waiter = this.pending.get(msg.id);
          if (waiter) {
            this.pending.delete(msg.id);
            waiter.resolve(msg);
          }
        }
      }
    });

    this.proc.stderr.setEncoding("utf8");
    this.proc.stderr.on("data", (chunk: string) => {
      this.stderrText += chunk;
    });

    this.proc.on("exit", (code, signal) => {
      for (const [, waiter] of this.pending) {
        waiter.reject(
          new Error(
            `MCP server exited unexpectedly (code=${code}, signal=${signal}). stderr=${this.stderrText}`,
          ),
        );
      }
      this.pending.clear();
    });
  }

  request(method: string, params?: Record<string, unknown>, timeoutMs = 15000): Promise<JsonRpcResponse> {
    const id = this.nextId++;
    const payload = JSON.stringify({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) });
    return new Promise((resolveReq, rejectReq) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rejectReq(new Error(`JSON-RPC timeout on ${method} (id=${id}). stderr=${this.stderrText}`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (res) => {
          clearTimeout(timer);
          resolveReq(res);
        },
        reject: (err) => {
          clearTimeout(timer);
          rejectReq(err);
        },
      });
      this.proc.stdin.write(`${payload}\n`);
    });
  }

  notify(method: string, params?: Record<string, unknown>): void {
    const payload = JSON.stringify({ jsonrpc: "2.0", method, ...(params ? { params } : {}) });
    this.proc.stdin.write(`${payload}\n`);
  }

  async close(): Promise<void> {
    return new Promise((res) => {
      if (this.proc.exitCode !== null) {
        res();
        return;
      }
      const killTimer = setTimeout(() => {
        this.proc.kill();
      }, 1500);
      this.proc.once("exit", () => {
        clearTimeout(killTimer);
        res();
      });
      this.proc.stdin.end();
    });
  }
}

describe("Standalone single-file dist/server.mjs MCP stdio JSON-RPC smoke test (zero node_modules)", () => {
  test("node dist/server.mjs runs from isolated temp dir without node_modules and passes MCP handshake + all 9 tools + artifactHtmlPath writes", async () => {
    const repoRoot = resolve(import.meta.dir, "..");
    const bundleSrc = join(repoRoot, "dist", "server.mjs");
    expect(existsSync(bundleSrc)).toBe(true);

    // Create an isolated temp directory OUTSIDE the repo tree so Node cannot resolve any parent node_modules
    const isolatedBase = mkdtempSync(join(tmpdir(), "eta-div-isolated-mcp-"));
    const pluginDir = join(isolatedBase, "plugin");
    const dataDir = join(isolatedBase, "plugin-data");
    const workCwd = join(isolatedBase, "routine-cwd");

    mkdirSync(join(pluginDir, "dist"), { recursive: true });
    mkdirSync(dataDir, { recursive: true });
    mkdirSync(workCwd, { recursive: true });
    const knowledgeFixture = join(isolatedBase, "knowledge-fixture");
    mkdirSync(join(knowledgeFixture, "extracted", "daliuren"), { recursive: true });
    mkdirSync(join(knowledgeFixture, "curated", "bazi"), { recursive: true });
    writeFileSync(
      join(knowledgeFixture, "extracted", "daliuren", "sample.txt"),
      "# 测试书\n# system: daliuren\n\n=== PDF p.1 ===\n三传递生人举荐，三传互克众人欺。\n",
      "utf8",
    );
    writeFileSync(
      join(knowledgeFixture, "curated", "bazi", "note.md"),
      "# 测试校读笔记\n\n戊土固重，水润物生，火燥物病。\n",
      "utf8",
    );

    // Copy ONLY plugin.json, mcp.json, and dist/server.mjs
    copyFileSync(join(repoRoot, "plugin.json"), join(pluginDir, "plugin.json"));
    copyFileSync(join(repoRoot, "mcp.json"), join(pluginDir, "mcp.json"));
    copyFileSync(bundleSrc, join(pluginDir, "dist", "server.mjs"));

    expect(readdirSync(pluginDir).sort()).toEqual(["dist", "mcp.json", "plugin.json"]);
    expect(existsSync(join(pluginDir, "node_modules"))).toBe(false);
    expect(existsSync(join(isolatedBase, "node_modules"))).toBe(false);

    // Mount via directory Junction (Windows) / symlink (POSIX) to match ~/.eta/plugins/divination real-world mounting!
    const mountedPluginDir = join(isolatedBase, "mounted-junction-plugin");
    symlinkSync(pluginDir, mountedPluginDir, "junction");

    const client = new RawStdioJsonRpcClient({
      cwd: workCwd,
      scriptPath: join(mountedPluginDir, "dist", "server.mjs"),
      env: {
        ...process.env,
        PLUGIN_ROOT: pluginDir,
        PLUGIN_DATA: dataDir,
        DIVINATION_DEFAULT_LONGITUDE: "104.1",
        DIVINATION_USE_TRUE_SOLAR_TIME: "true",
        DIVINATION_ZI_HOUR_MODE: "split",
        DIVINATION_ZIWEI_ALGORITHM: "default",
        DIVINATION_KNOWLEDGE_DIR: knowledgeFixture,
      },
    });

    try {
      // 1. MCP Handshake: initialize + notifications/initialized + tools/list
      const initRes = await client.request("initialize", {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "eta-smoke-tester", version: "1.0.0" },
      });
      expect(initRes.error).toBeUndefined();
      expect(initRes.result?.serverInfo?.name).toBe("divination");

      client.notify("notifications/initialized");

      const listRes = await client.request("tools/list");
      expect(listRes.error).toBeUndefined();
      const toolNames = (listRes.result?.tools ?? []).map((t: { name: string }) => t.name);
      expect(toolNames).toEqual([
        "liuyao_cast",
        "meihua_cast",
        "ziwei_chart",
        "divination_profiles",
        "daliuren_cast",
        "bazi_chart",
        "divination_history",
        "knowledge_search",
        "knowledge_read",
      ]);

      // 2. Tool 3: divination_profiles (upsert self + family, list, get, delete)
      const upsertSelfRes = await client.request("tools/call", {
        name: "divination_profiles",
        arguments: {
          action: "upsert",
          id: "self",
          name: "测试命主",
          calendarType: "solar",
          solarDate: "1995-08-16",
          time: "14:35",
          gender: "male",
          longitude: 104.1,
          city: "成都",
        },
      });
      expect(upsertSelfRes.result?.isError).toBeUndefined();
      const upsertSelfJson = JSON.parse(upsertSelfRes.result.content[0].text);
      expect(upsertSelfJson.saved).toBe(true);
      expect(upsertSelfJson.profile.id).toBe("self");

      await client.request("tools/call", {
        name: "divination_profiles",
        arguments: {
          action: "upsert",
          id: "partner",
          name: "合作伙伴",
          solarDate: "1993-11-08",
          time: "08:20",
          gender: "female",
          longitude: 121.5,
        },
      });

      const listProfilesRes = await client.request("tools/call", {
        name: "divination_profiles",
        arguments: { action: "list" },
      });
      const listProfilesJson = JSON.parse(listProfilesRes.result.content[0].text);
      expect(listProfilesJson.count).toBe(2);
      expect(listProfilesJson.profiles.map((p: { id: string }) => p.id)).toEqual(["self", "partner"]);

      const getPartnerRes = await client.request("tools/call", {
        name: "divination_profiles",
        arguments: { action: "get", id: "partner" },
      });
      expect(JSON.parse(getPartnerRes.result.content[0].text).found).toBe(true);

      const delPartnerRes = await client.request("tools/call", {
        name: "divination_profiles",
        arguments: { action: "delete", id: "partner" },
      });
      expect(JSON.parse(delPartnerRes.result.content[0].text).deleted).toBe(true);

      // 3. Tool 2: ziwei_chart (reads saved "self" profile + writes standalone artifactHtmlPath)
      const zwRes = await client.request("tools/call", {
        name: "ziwei_chart",
        arguments: {
          profileId: "self",
          targetDate: "2026-03-15 10:30",
          scope: "daily",
          artifactHtmlPath: "./chart-ziwei/index.html",
        },
      });
      expect(zwRes.result?.isError).toBeUndefined();
      const zwJson = JSON.parse(zwRes.result.content[0].text);
      expect(zwJson.astrolabeMeta.name).toBe("测试命主");
      expect(zwJson.palaces.length).toBe(12);
      expect(Array.isArray(zwJson.focusSummary.classicalNotes)).toBe(true);
      expect(zwJson.focusSummary.classicalNotes.length).toBeGreaterThan(0);
      expect(Buffer.byteLength(zwJson.widgetHtml, "utf8")).toBeLessThan(30 * 1024);

      const zwArtifactPath = join(workCwd, "chart-ziwei", "index.html");
      expect(existsSync(zwArtifactPath)).toBe(true);
      const zwArtifactHtml = readFileSync(zwArtifactPath, "utf8");
      expect(zwArtifactHtml).toContain("<!doctype html>");
      expect(zwArtifactHtml).not.toMatch(/localStorage|indexedDB|https?:\/\//i);

      // 4. Tool 1: liuyao_cast (saves history + writes standalone artifactHtmlPath)
      const lyRes = await client.request("tools/call", {
        name: "liuyao_cast",
        arguments: {
          question: "今日日运与行事宜忌（日家卦）",
          method: "coin_random",
          castTime: "2026-03-15 08:00:00",
          saveHistory: true,
          artifactHtmlPath: "./chart-liuyao/index.html",
        },
      });
      expect(lyRes.result?.isError).toBeUndefined();
      const lyJson = JSON.parse(lyRes.result.content[0].text);
      expect(lyJson.recordId).toMatch(/^ly_/);
      expect(lyJson.lines.length).toBe(6);
      expect(typeof lyJson.primaryHexagram.greatImage).toBe("string");
      expect(lyJson.primaryHexagram.greatImage.length).toBeGreaterThan(5);
      expect(typeof lyJson.lines[0].yaoCi).toBe("string");
      expect(Array.isArray(lyJson.classicalNotes)).toBe(true);
      expect(lyJson.classicalNotes.length).toBeGreaterThan(0);
      expect(Buffer.byteLength(lyJson.widgetHtml, "utf8")).toBeLessThan(30 * 1024);

      const lyArtifactPath = join(workCwd, "chart-liuyao", "index.html");
      expect(existsSync(lyArtifactPath)).toBe(true);
      const lyArtifactHtml = readFileSync(lyArtifactPath, "utf8");
      expect(lyArtifactHtml).toContain("<!doctype html>");
      expect(lyArtifactHtml).not.toMatch(/localStorage|indexedDB|https?:\/\//i);

      // 4a. Tool 2: meihua_cast (reproduces 牡丹占; saves mh_ history + writes standalone artifactHtmlPath)
      const mhRes = await client.request("tools/call", {
        name: "meihua_cast",
        arguments: {
          question: "牡丹占复现：此花亦有数乎？",
          method: "numbers",
          numbers: [25, 29, 29],
          castTime: "2026-03-15 08:00:00",
          longitude: 120,
          saveHistory: true,
          artifactHtmlPath: "./chart-meihua/index.html",
        },
      });
      expect(mhRes.result?.isError).toBeUndefined();
      const mhJson = JSON.parse(mhRes.result.content[0].text);
      expect(mhJson.recordId).toMatch(/^mh_/);
      expect(mhJson.primaryHexagram.fullName).toBe("天风姤");
      expect(mhJson.mutualHexagram.fullName).toBe("乾为天");
      expect(mhJson.changedHexagram.fullName).toBe("火风鼎");
      expect(mhJson.movingPositions).toEqual([5]);
      expect(mhJson.bodyUse.status).toBe("defined");
      expect(mhJson.bodyUse.body.trigram).toBe("巽");
      expect(mhJson.bodyUse.use.trigram).toBe("乾");
      expect(mhJson.bodyUse.primaryRelation.relationLabel).toBe("用克体");
      expect(mhJson.bodyUse.mutualRelations.map((r: { relationLabel: string }) => r.relationLabel)).toEqual([
        "互克体",
        "互克体",
      ]);
      expect(Array.isArray(mhJson.zhouyiNotes)).toBe(true);
      expect(mhJson.zhouyiNotes.some((n: { quote: string }) => n.quote.includes("以杞包瓜"))).toBe(true);
      expect(mhJson.bookReferences.some((r: { page: number; quote: string }) => r.page === 14 && r.quote.includes("与《梅花易数》思路迥异"))).toBe(true);
      expect(mhJson.scopeNotice).toContain("先天策数");
      expect(mhJson.scopeNotice).toContain("未实现");
      expect(Buffer.byteLength(mhJson.widgetHtml, "utf8")).toBeLessThan(30 * 1024);
      expect(mhJson.plainTextBoard).toContain("【梅花体用排盘】");
      expect(mhJson.plainTextBoard).toContain("用克体");

      const mhArtifactPath = join(workCwd, "chart-meihua", "index.html");
      expect(existsSync(mhArtifactPath)).toBe(true);
      const mhArtifactHtml = readFileSync(mhArtifactPath, "utf8");
      expect(mhArtifactHtml).toContain("<!doctype html>");
      expect(mhArtifactHtml).not.toMatch(/localStorage|indexedDB|https?:\/\//i);

      const mhHistRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: { action: "list", type: "meihua" },
      });
      const mhHistJson = JSON.parse(mhHistRes.result.content[0].text);
      expect(mhHistJson.count).toBe(1);
      expect(mhHistJson.records[0].recordId).toBe(mhJson.recordId);

      // 4b. Tool 5: daliuren_cast (reads saved "self" profile + writes standalone artifactHtmlPath + saves lr_ history)
      const lrRes = await client.request("tools/call", {
        name: "daliuren_cast",
        arguments: {
          question: "季度渠道商年度框架签约评估",
          method: "number",
          number: 6,
          castTime: "2026-03-21 10:30:00",
          profileId: "self",
          saveHistory: true,
          artifactHtmlPath: "./chart-daliuren/index.html",
        },
      });
      expect(lrRes.result?.isError).toBeUndefined();
      const lrJson = JSON.parse(lrRes.result.content[0].text);
      expect(lrJson.recordId).toMatch(/^lr_/);
      expect(lrJson.palaces.length).toBe(12);
      expect(lrJson.fourLessons.length).toBe(4);
      expect(lrJson.jiuZongMen.transmissions.length).toBe(3);
      expect(lrJson.nianMing?.benMingStemBranch).toBe("乙亥");
      expect(lrJson.classicalNotes.length).toBeGreaterThanOrEqual(4);
      expect(Buffer.byteLength(lrJson.widgetHtml, "utf8")).toBeLessThan(30 * 1024);

      const lrArtifactPath = join(workCwd, "chart-daliuren", "index.html");
      expect(existsSync(lrArtifactPath)).toBe(true);
      const lrArtifactHtml = readFileSync(lrArtifactPath, "utf8");
      expect(lrArtifactHtml).toContain("<!doctype html>");
      expect(lrArtifactHtml).not.toMatch(/localStorage|indexedDB|https?:\/\//i);

      // Verify divination_history type="daliuren" filter works seamlessly alongside liuyao records
      const lrHistRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: { action: "list", type: "daliuren" },
      });
      const lrHistJson = JSON.parse(lrHistRes.result.content[0].text);
      expect(lrHistJson.count).toBe(1);
      expect(lrHistJson.records[0].recordId).toBe(lrJson.recordId);

      // 4c. Tool 6: bazi_chart (reads saved "self" profile, returns deterministic pillars + corrected classics + saves bz_ history)
      const bzRes = await client.request("tools/call", {
        name: "bazi_chart",
        arguments: { profileId: "self", targetYear: 2026, saveHistory: true },
      });
      expect(bzRes.result?.isError).toBeUndefined();
      const bzJson = JSON.parse(bzRes.result.content[0].text);
      expect(bzJson.recordId).toMatch(/^bz_/);
      expect(bzJson.solarTime.trueSolarTime).toBe("13:26:45");
      expect(bzJson.fourPillars.year.ganZhi).toBe("乙亥");
      expect(bzJson.fourPillars.month.ganZhi).toBe("甲申");
      expect(bzJson.fourPillars.day.ganZhi).toBe("己卯");
      expect(bzJson.fourPillars.hour.ganZhi).toBe("辛未");
      expect(bzJson.luck.targetLiuNian?.ganZhi).toBe("丙午");
      expect(
        bzJson.classicalNotes.some(
          (n: { source: string; quote: string }) =>
            n.source === "《滴天髓·寒暖燥湿》" && n.quote.includes("发育万物，人道行之"),
        ),
      ).toBe(true);

      const bzHistRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: { action: "list", type: "bazi" },
      });
      const bzHistJson = JSON.parse(bzHistRes.result.content[0].text);
      expect(bzHistJson.count).toBe(1);
      expect(bzHistJson.records[0].recordId).toBe(bzJson.recordId);

      // 5. Tool 4: divination_history (list, record_feedback, get)
      const histListRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: { action: "list", query: "日家卦" },
      });
      const histListJson = JSON.parse(histListRes.result.content[0].text);
      expect(histListJson.count).toBe(1);
      expect(histListJson.records[0].recordId).toBe(lyJson.recordId);

      const fbRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: {
          action: "record_feedback",
          recordId: lyJson.recordId,
          feedback: "当日午后沟通顺畅，应验准确。",
          outcome: "accurate",
        },
      });
      expect(fbRes.result?.isError).toBeUndefined();
      expect(JSON.parse(fbRes.result.content[0].text).updated).toBe(true);

      const histGetRes = await client.request("tools/call", {
        name: "divination_history",
        arguments: { action: "get", recordId: lyJson.recordId },
      });
      const histGetJson = JSON.parse(histGetRes.result.content[0].text);
      expect(histGetJson.found).toBe(true);
      expect(histGetJson.record.feedback.outcome).toBe("accurate");

      // 6. Knowledge tools: search bundled corpus fixture + read the matched page.
      const ksRes = await client.request("tools/call", {
        name: "knowledge_search",
        arguments: { query: "三传递生", system: "daliuren" },
      });
      expect(ksRes.result?.isError).toBeUndefined();
      const ksJson = JSON.parse(ksRes.result.content[0].text);
      expect(ksJson.count).toBe(1);
      expect(ksJson.results[0].file).toBe("extracted/daliuren/sample.txt");
      expect(ksJson.results[0].page).toBe(1);
      expect(ksJson.results[0].snippet).toContain("三传递生人举荐");

      const krRes = await client.request("tools/call", {
        name: "knowledge_read",
        arguments: { file: "extracted/daliuren/sample.txt", page: 1 },
      });
      expect(krRes.result?.isError).toBeUndefined();
      const krJson = JSON.parse(krRes.result.content[0].text);
      expect(krJson.page).toBe(1);
      expect(krJson.text).toContain("三传互克众人欺");

      const krCuratedRes = await client.request("tools/call", {
        name: "knowledge_read",
        arguments: { file: "curated/bazi/note.md" },
      });
      const krCuratedJson = JSON.parse(krCuratedRes.result.content[0].text);
      expect(krCuratedJson.text).toContain("水润物生");

      // Verify atomic persistence files in PLUGIN_DATA and zero .tmp leftovers
      expect(readdirSync(dataDir).sort()).toEqual(["history.jsonl", "profiles.json"]);
      expect(client.stderrText).toBe("");
    } finally {
      await client.close();
      rmSync(isolatedBase, { recursive: true, force: true });
    }
  });
});
