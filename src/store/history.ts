import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { ensurePluginDataDir } from "../config";
import type {
  DivinationHistoryRecord,
  DivinationRecordPayload,
  DivinationRecordType,
} from "../types";
import { readTextFileIfExists, writeTextFileAtomic } from "./atomic";

const HISTORY_FILENAME = "history.jsonl";

export type FeedbackOutcome = "accurate" | "partial" | "inaccurate" | "pending";

export interface HistoryStoreOptions {
  dataDir?: string;
  now?: () => Date;
}

export interface AppendHistoryInput {
  recordId?: string;
  type: DivinationRecordType;
  question?: string;
  profileId?: string;
  summary: string;
  payload: DivinationRecordPayload;
}

export interface ListHistoryQuery {
  type?: DivinationRecordType;
  profileId?: string;
  /** Keyword filter (case-insensitive) matching question, summary, recordId, feedback content, or hexagram names */
  query?: string;
  /** Inclusive start date filter YYYY-MM-DD (matched against createdAt UTC/ISO prefix or timestamp) */
  startDate?: string;
  /** Inclusive end date filter YYYY-MM-DD */
  endDate?: string;
  /** Maximum records returned (newest first), default 20, max 200 */
  limit?: number;
  /** Include full payload in listed items (default false for compact list output) */
  includePayload?: boolean;
}

export type HistoryListItem = Omit<DivinationHistoryRecord, "payload"> & {
  payload?: DivinationRecordPayload;
};

function resolveHistoryPath(options?: HistoryStoreOptions): string {
  const dataDir = options?.dataDir
    ? ensurePluginDataDir({ pluginDataDir: options.dataDir })
    : ensurePluginDataDir();
  return join(dataDir, HISTORY_FILENAME);
}

export function generateHistoryRecordId(type: DivinationRecordType, now = new Date()): string {
  const compactDate = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  const rand = randomBytes(3).toString("hex");
  const prefix =
    type === "liuyao" ? "ly" :
    type === "meihua" ? "mh" :
    type === "ziwei" ? "zw" :
    type === "bazi" ? "bz" : "lr";
  return `${prefix}_${compactDate}_${rand}`;
}

function readAllHistoryRecords(filePath: string): DivinationHistoryRecord[] {
  const raw = readTextFileIfExists(filePath);
  if (!raw || raw.trim() === "") return [];

  const records: DivinationHistoryRecord[] = [];
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) continue;
    try {
      const parsed = JSON.parse(line) as DivinationHistoryRecord;
      if (parsed && typeof parsed === "object" && typeof parsed.recordId === "string") {
        records.push(parsed);
      }
    } catch (err) {
      throw new Error(
        `Corrupted history.jsonl at line ${i + 1} (${filePath}): ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
  return records;
}

function writeAllHistoryRecordsAtomic(
  filePath: string,
  records: readonly DivinationHistoryRecord[],
): void {
  const content =
    records.length === 0
      ? ""
      : `${records.map((rec) => JSON.stringify(rec)).join("\n")}\n`;
  writeTextFileAtomic(filePath, content);
}

export function appendHistoryRecord(
  input: AppendHistoryInput,
  options?: HistoryStoreOptions,
): DivinationHistoryRecord {
  const filePath = resolveHistoryPath(options);
  const now = options?.now ? options.now() : new Date();
  const existing = readAllHistoryRecords(filePath);

  const record: DivinationHistoryRecord = {
    recordId: input.recordId?.trim() || generateHistoryRecordId(input.type, now),
    type: input.type,
    createdAt: now.toISOString(),
    ...(input.question !== undefined ? { question: input.question } : {}),
    ...(input.profileId !== undefined ? { profileId: input.profileId } : {}),
    summary: input.summary,
    payload: input.payload,
  };

  existing.push(record);
  writeAllHistoryRecordsAtomic(filePath, existing);
  return record;
}

export function getHistoryRecord(
  recordId: string,
  options?: HistoryStoreOptions,
): DivinationHistoryRecord | undefined {
  const targetId = recordId.trim();
  if (!targetId) return undefined;
  const filePath = resolveHistoryPath(options);
  const records = readAllHistoryRecords(filePath);
  for (let i = records.length - 1; i >= 0; i--) {
    if (records[i]!.recordId === targetId) {
      return records[i];
    }
  }
  return undefined;
}

export function listHistoryRecords(
  filter: ListHistoryQuery = {},
  options?: HistoryStoreOptions,
): HistoryListItem[] {
  const filePath = resolveHistoryPath(options);
  const records = readAllHistoryRecords(filePath);
  const limit = Math.min(Math.max(filter.limit ?? 20, 1), 200);
  const q = filter.query?.trim().toLowerCase();
  const startPrefix = filter.startDate?.trim();
  const endPrefix = filter.endDate?.trim();

  const matched: HistoryListItem[] = [];
  for (let i = records.length - 1; i >= 0; i--) {
    const rec = records[i]!;
    if (filter.type && rec.type !== filter.type) continue;
    if (filter.profileId && rec.profileId !== filter.profileId) continue;

    const datePart = rec.createdAt.slice(0, 10);
    if (startPrefix && datePart < startPrefix) continue;
    if (endPrefix && datePart > endPrefix) continue;

    if (q) {
      const haystack = [
        rec.recordId,
        rec.question ?? "",
        rec.profileId ?? "",
        rec.summary,
        rec.feedback?.content ?? "",
        rec.feedback?.outcome ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) continue;
    }

    if (filter.includePayload) {
      matched.push(rec);
    } else {
      const { payload: _omit, ...rest } = rec;
      matched.push(rest);
    }

    if (matched.length >= limit) break;
  }

  return matched;
}

export function recordHistoryFeedback(
  params: {
    recordId: string;
    content: string;
    outcome?: FeedbackOutcome;
  },
  options?: HistoryStoreOptions,
): DivinationHistoryRecord {
  const targetId = params.recordId.trim();
  if (!targetId) {
    throw new Error("recordId is required to record feedback.");
  }
  const content = params.content.trim();
  if (!content) {
    throw new Error("feedback content cannot be empty.");
  }

  const filePath = resolveHistoryPath(options);
  const records = readAllHistoryRecords(filePath);
  const idx = records.findIndex((r) => r.recordId === targetId);
  if (idx < 0) {
    throw new Error(`History record "${targetId}" not found.`);
  }

  const nowIso = (options?.now ? options.now() : new Date()).toISOString();
  const updated: DivinationHistoryRecord = {
    ...records[idx]!,
    feedback: {
      recordedAt: nowIso,
      content,
      ...(params.outcome ? { outcome: params.outcome } : {}),
    },
  };

  records[idx] = updated;
  writeAllHistoryRecordsAtomic(filePath, records);
  return updated;
}
