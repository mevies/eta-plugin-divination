import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type {
  DaliurenNobleRule,
  DaliurenYueJiangMode,
  DivinationPluginConfig,
  Gender,
  ZiHourMode,
  ZiweiAlgorithm,
} from "./types";

export * from "./types";

const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;

function parseBooleanEnv(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined || raw.trim() === "") return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") return true;
  if (normalized === "false" || normalized === "0" || normalized === "no") return false;
  return fallback;
}

function parseLongitudeEnv(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const num = Number(raw.trim());
  if (!Number.isFinite(num) || num < -180 || num > 180) return fallback;
  return num;
}

function parseGenderEnv(raw: string | undefined, fallback: Gender): Gender {
  if (raw === "male" || raw === "female") return raw;
  return fallback;
}

function parseZiHourModeEnv(raw: string | undefined, fallback: ZiHourMode): ZiHourMode {
  if (raw === "split" || raw === "next_day") return raw;
  return fallback;
}

function parseZiweiAlgorithmEnv(
  raw: string | undefined,
  fallback: ZiweiAlgorithm,
): ZiweiAlgorithm {
  if (raw === "default" || raw === "zhongzhou") return raw;
  return fallback;
}

function parseDaliurenNobleRuleEnv(
  raw: string | undefined,
  fallback: DaliurenNobleRule,
): DaliurenNobleRule {
  if (raw === "jia_wu_geng" || raw === "jia_yang_wu_geng") return raw;
  return fallback;
}

function parseDaliurenYueJiangModeEnv(
  raw: string | undefined,
  fallback: DaliurenYueJiangMode,
): DaliurenYueJiangMode {
  if (raw === "zhongqi" || raw === "solar_longitude") return raw;
  return fallback;
}

/**
 * Load runtime configuration from environment variables injected by Eta's plugin launcher
 * (or fallback defaults when running standalone / in tests).
 */
export function loadPluginConfig(
  env: Record<string, string | undefined> = process.env,
): DivinationPluginConfig {
  const pluginRoot = env.PLUGIN_ROOT
    ? resolve(env.PLUGIN_ROOT)
    : resolve(process.cwd());

  const pluginDataDir = env.PLUGIN_DATA
    ? resolve(env.PLUGIN_DATA)
    : join(homedir(), ".eta", "plugins", "data", "divination");

  const rawBirthDate = env.DIVINATION_DEFAULT_BIRTH_DATE?.trim();
  const defaultBirthDate =
    rawBirthDate && DATE_RE.test(rawBirthDate) ? rawBirthDate : undefined;

  const rawBirthTime = env.DIVINATION_DEFAULT_BIRTH_TIME?.trim();
  const defaultBirthTime =
    rawBirthTime && TIME_RE.test(rawBirthTime) ? rawBirthTime : undefined;

  return {
    pluginRoot,
    pluginDataDir,
    defaultBirthDate,
    defaultBirthTime,
    defaultGender: parseGenderEnv(env.DIVINATION_DEFAULT_GENDER?.trim(), "male"),
    defaultLongitude: parseLongitudeEnv(env.DIVINATION_DEFAULT_LONGITUDE, 120),
    useTrueSolarTime: parseBooleanEnv(env.DIVINATION_USE_TRUE_SOLAR_TIME, true),
    ziHourMode: parseZiHourModeEnv(env.DIVINATION_ZI_HOUR_MODE?.trim(), "split"),
    ziweiAlgorithm: parseZiweiAlgorithmEnv(
      env.DIVINATION_ZIWEI_ALGORITHM?.trim(),
      "default",
    ),
    daliurenNobleRule: parseDaliurenNobleRuleEnv(
      env.DIVINATION_DALIUREN_NOBLE_RULE?.trim(),
      "jia_wu_geng",
    ),
    daliurenYueJiangMode: parseDaliurenYueJiangModeEnv(
      env.DIVINATION_DALIUREN_YUEJIANG_MODE?.trim(),
      "zhongqi",
    ),
    includeWidget: parseBooleanEnv(env.DIVINATION_INCLUDE_WIDGET, true),
  };
}

/**
 * Ensure `${PLUGIN_DATA}` directory exists on disk and return its resolved path.
 */
export function ensurePluginDataDir(
  config: Pick<DivinationPluginConfig, "pluginDataDir"> = loadPluginConfig(),
): string {
  mkdirSync(config.pluginDataDir, { recursive: true });
  return config.pluginDataDir;
}
