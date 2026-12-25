import { join } from "node:path";
import { ensurePluginDataDir, loadPluginConfig } from "../config";
import type {
  DivinationPluginConfig,
  DivinationProfile,
  Gender,
  LeapMonthMode,
} from "../types";
import { readTextFileIfExists, writeTextFileAtomic } from "./atomic";

const PROFILES_FILENAME = "profiles.json";
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;
const ID_RE = /^[A-Za-z0-9_.-]{1,64}$/;

export interface ProfilesFilePayload {
  version: 1;
  profiles: Record<string, DivinationProfile>;
}

export interface UpsertProfileInput {
  id?: string;
  name?: string;
  calendarType?: "solar" | "lunar";
  solarDate?: string;
  lunarDate?: string;
  isLeapMonth?: boolean;
  leapMonthMode?: LeapMonthMode;
  time: string;
  gender: Gender;
  longitude?: number;
  city?: string;
  notes?: string;
}

export interface ProfileStoreOptions {
  dataDir?: string;
  now?: () => Date;
}

function resolveProfilesPath(options?: ProfileStoreOptions): string {
  const dataDir = options?.dataDir
    ? ensurePluginDataDir({ pluginDataDir: options.dataDir })
    : ensurePluginDataDir();
  return join(dataDir, PROFILES_FILENAME);
}

function loadProfilesPayload(filePath: string): ProfilesFilePayload {
  const raw = readTextFileIfExists(filePath);
  if (!raw || raw.trim() === "") {
    return { version: 1, profiles: {} };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `Failed to parse profiles.json at ${filePath}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  if (!parsed || typeof parsed !== "object") {
    return { version: 1, profiles: {} };
  }
  const obj = parsed as Record<string, unknown>;
  const rawProfiles = obj.profiles;
  if (!rawProfiles || typeof rawProfiles !== "object" || Array.isArray(rawProfiles)) {
    return { version: 1, profiles: {} };
  }
  const profiles: Record<string, DivinationProfile> = {};
  for (const [k, v] of Object.entries(rawProfiles as Record<string, unknown>)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      profiles[k] = v as DivinationProfile;
    }
  }
  return { version: 1, profiles };
}

function saveProfilesPayload(filePath: string, payload: ProfilesFilePayload): void {
  const serialized = `${JSON.stringify(payload, null, 2)}\n`;
  writeTextFileAtomic(filePath, serialized);
}

export function validateProfileInput(input: UpsertProfileInput): {
  normalizedId: string;
  calendarType: "solar" | "lunar";
} {
  const normalizedId = (input.id?.trim() || "self");
  if (!ID_RE.test(normalizedId)) {
    throw new Error(
      `Invalid profile id "${normalizedId}". Use 1-64 ASCII letters, digits, '_', '-', or '.'.`,
    );
  }

  const calendarType = input.calendarType ?? "solar";
  if (calendarType === "solar") {
    if (!input.solarDate || !DATE_RE.test(input.solarDate.trim())) {
      throw new Error(
        `solarDate is required in YYYY-MM-DD format when calendarType is "solar" (got "${input.solarDate ?? ""}").`,
      );
    }
  } else if (calendarType === "lunar") {
    if (!input.lunarDate || !DATE_RE.test(input.lunarDate.trim())) {
      throw new Error(
        `lunarDate is required in YYYY-MM-DD format when calendarType is "lunar" (got "${input.lunarDate ?? ""}").`,
      );
    }
  } else {
    throw new Error(`Unsupported calendarType "${String(calendarType)}".`);
  }

  if (!input.time || !TIME_RE.test(input.time.trim())) {
    throw new Error(`Invalid birth time "${input.time ?? ""}". Expected HH:MM or HH:MM:SS (24h).`);
  }

  if (input.gender !== "male" && input.gender !== "female") {
    throw new Error(`Invalid gender "${String(input.gender)}". Expected "male" or "female".`);
  }

  if (input.longitude !== undefined) {
    if (!Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180) {
      throw new Error(`Invalid longitude ${String(input.longitude)}. Expected number within [-180, 180].`);
    }
  }

  return { normalizedId, calendarType };
}

export function listProfiles(options?: ProfileStoreOptions): DivinationProfile[] {
  const filePath = resolveProfilesPath(options);
  const payload = loadProfilesPayload(filePath);
  const list = Object.values(payload.profiles);
  return list.sort((a, b) => {
    if (a.id === "self" && b.id !== "self") return -1;
    if (b.id === "self" && a.id !== "self") return 1;
    return a.id.localeCompare(b.id);
  });
}

export function getProfile(
  id: string,
  options?: ProfileStoreOptions,
): DivinationProfile | undefined {
  const normalizedId = id.trim();
  if (!normalizedId) return undefined;
  const filePath = resolveProfilesPath(options);
  const payload = loadProfilesPayload(filePath);
  return payload.profiles[normalizedId];
}

export function upsertProfile(
  input: UpsertProfileInput,
  options?: ProfileStoreOptions,
): DivinationProfile {
  const { normalizedId, calendarType } = validateProfileInput(input);
  const filePath = resolveProfilesPath(options);
  const payload = loadProfilesPayload(filePath);
  const existing = payload.profiles[normalizedId];
  const nowIso = (options?.now ? options.now() : new Date()).toISOString();

  const profile: DivinationProfile = {
    id: normalizedId,
    name: input.name?.trim() || existing?.name || (normalizedId === "self" ? "本人" : normalizedId),
    calendarType,
    ...(calendarType === "solar"
      ? { solarDate: input.solarDate!.trim() }
      : {
          lunarDate: input.lunarDate!.trim(),
          ...(input.isLeapMonth !== undefined
            ? { isLeapMonth: input.isLeapMonth }
            : existing?.isLeapMonth !== undefined
              ? { isLeapMonth: existing.isLeapMonth }
              : {}),
          ...(input.leapMonthMode !== undefined
            ? { leapMonthMode: input.leapMonthMode }
            : existing?.leapMonthMode !== undefined
              ? { leapMonthMode: existing.leapMonthMode }
              : {}),
        }),
    time: input.time.trim(),
    gender: input.gender,
    ...(input.longitude !== undefined
      ? { longitude: input.longitude }
      : existing?.longitude !== undefined
        ? { longitude: existing.longitude }
        : {}),
    ...(input.city !== undefined
      ? input.city.trim()
        ? { city: input.city.trim() }
        : {}
      : existing?.city
        ? { city: existing.city }
        : {}),
    ...(input.notes !== undefined
      ? input.notes.trim()
        ? { notes: input.notes.trim() }
        : {}
      : existing?.notes
        ? { notes: existing.notes }
        : {}),
    updatedAt: nowIso,
  };

  payload.profiles[normalizedId] = profile;
  saveProfilesPayload(filePath, payload);
  return profile;
}

export function deleteProfile(
  id: string,
  options?: ProfileStoreOptions,
): { deleted: boolean; id: string } {
  const normalizedId = id.trim();
  if (!normalizedId) {
    throw new Error("Profile id is required for delete.");
  }
  const filePath = resolveProfilesPath(options);
  const payload = loadProfilesPayload(filePath);
  if (!(normalizedId in payload.profiles)) {
    return { deleted: false, id: normalizedId };
  }
  delete payload.profiles[normalizedId];
  saveProfilesPayload(filePath, payload);
  return { deleted: true, id: normalizedId };
}

/**
 * Resolve birth profile for ZiWei chart:
 * 1.Stored profile matching `profileId`
 * 2. When `profileId === "self"` and no saved profile exists, fallback to plugin default birth config env
 */
export function resolveProfileOrConfigFallback(
  profileId = "self",
  config: Pick<
    DivinationPluginConfig,
    | "pluginDataDir"
    | "defaultBirthDate"
    | "defaultBirthTime"
    | "defaultGender"
    | "defaultLongitude"
  > &
    Partial<DivinationPluginConfig> = loadPluginConfig(),
): DivinationProfile | undefined {
  const saved = getProfile(profileId, { dataDir: config.pluginDataDir });
  if (saved) return saved;

  if (profileId === "self" && config.defaultBirthDate && config.defaultBirthTime) {
    return {
      id: "self",
      name: "默认命主",
      calendarType: "solar",
      solarDate: config.defaultBirthDate,
      time: config.defaultBirthTime,
      gender: config.defaultGender,
      longitude: config.defaultLongitude,
      updatedAt: new Date(0).toISOString(),
    };
  }
  return undefined;
}
