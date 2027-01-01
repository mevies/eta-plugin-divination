import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { loadPluginConfig } from "./config";
import { readKnowledge, searchKnowledge } from "./knowledge";
import { castBaziChart } from "./engines/bazi";
import { castDaliurenChart } from "./engines/daliuren";
import { castLiuyaoChart } from "./engines/liuyao";
import { castMeihuaChart } from "./engines/meihua";
import { buildZiweiChart } from "./engines/ziwei";
import { renderBaziArtifactHtml, renderBaziWidgetHtml } from "./render/bazi-html";
import { renderDaliurenArtifactHtml, renderDaliurenWidgetHtml } from "./render/daliuren-html";
import { renderLiuyaoArtifactHtml, renderLiuyaoWidgetHtml } from "./render/liuyao-html";
import { renderMeihuaArtifactHtml, renderMeihuaWidgetHtml } from "./render/meihua-html";
import {
  renderDaliurenPlainText,
  renderLiuyaoPlainText,
  renderMeihuaPlainText,
  renderZiweiPlainText,
} from "./render/text-summary";
import { renderZiweiArtifactHtml, renderZiweiWidgetHtml } from "./render/ziwei-html";
import { writeTextFileAtomic } from "./store/atomic";
import {
  appendHistoryRecord,
  getHistoryRecord,
  listHistoryRecords,
  recordHistoryFeedback,
} from "./store/history";
import {
  deleteProfile,
  getProfile,
  listProfiles,
  resolveProfileOrConfigFallback,
  upsertProfile,
} from "./store/profiles";
import type {
  BaziToolOutput,
  DaliurenToolOutput,
  DivinationPluginConfig,
  LiuyaoToolOutput,
  MeihuaToolOutput,
  ZiweiBirthInput,
  ZiweiToolOutput,
} from "./types";

const LiuyaoCastArgsSchema = z.object({
  question: z.string().min(1, "question 不能为空"),
  method: z
    .enum(["coin_random", "manual_lines", "numbers", "datetime"])
    .default("coin_random"),
  lines: z.array(z.number().int().min(6).max(9)).length(6).optional(),
  numbers: z.array(z.number().int().positive()).min(2).max(3).optional(),
  castTime: z.string().optional(),
  longitude: z.number().min(-180).max(180).optional(),
  saveHistory: z.boolean().default(true),
  includeWidget: z.boolean().optional(),
  artifactHtmlPath: z.string().optional(),
});

const MeihuaCastArgsSchema = z.object({
  question: z.string().min(1, "question 不能为空"),
  method: z.enum(["time", "numbers", "manual"]).default("time"),
  castTime: z.string().optional(),
  numbers: z.array(z.number().int().positive()).min(2).max(3).optional(),
  upperTrigram: z.enum(["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"]).optional(),
  lowerTrigram: z.enum(["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"]).optional(),
  movingPositions: z.array(z.number().int().min(1).max(6)).max(6).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  saveHistory: z.boolean().default(true),
  includeWidget: z.boolean().optional(),
  artifactHtmlPath: z.string().optional(),
});

const ZiweiBirthArgsSchema = z.object({
  name: z.string().optional(),
  calendarType: z.enum(["solar", "lunar"]).optional(),
  solarDate: z.string().optional(),
  lunarDate: z.string().optional(),
  isLeapMonth: z.boolean().optional(),
  leapMonthMode: z.enum(["split_mid", "current", "next_month"]).optional(),
  time: z.string(),
  gender: z.enum(["male", "female"]),
  longitude: z.number().min(-180).max(180).optional(),
});

const ZiweiChartArgsSchema = z.object({
  profileId: z.string().default("self"),
  birth: ZiweiBirthArgsSchema.optional(),
  targetDate: z.string().optional(),
  scope: z.enum(["natal", "yearly", "monthly", "daily", "hourly"]).default("daily"),
  saveHistory: z.boolean().default(false),
  includeWidget: z.boolean().optional(),
  artifactHtmlPath: z.string().optional(),
});

const DivinationProfilesArgsSchema = z.object({
  action: z.enum(["list", "upsert", "get", "delete"]),
  id: z.string().optional(),
  name: z.string().optional(),
  calendarType: z.enum(["solar", "lunar"]).optional(),
  solarDate: z.string().optional(),
  lunarDate: z.string().optional(),
  isLeapMonth: z.boolean().optional(),
  leapMonthMode: z.enum(["split_mid", "current", "next_month"]).optional(),
  time: z.string().optional(),
  gender: z.enum(["male", "female"]).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  city: z.string().optional(),
  notes: z.string().optional(),
});

const BRANCH_ENUM = z.enum(["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]);

const DaliurenCastArgsSchema = z.object({
  question: z.string().min(1, "question 不能为空"),
  method: z.enum(["time", "number", "manual"]).default("time"),
  castTime: z.string().optional(),
  number: z.number().int().positive().optional(),
  hourBranchOverride: BRANCH_ENUM.optional(),
  yueJiangOverride: BRANCH_ENUM.optional(),
  yueJiangMode: z.enum(["zhongqi", "solar_longitude"]).optional(),
  yearPillarOverride: z.string().optional(),
  monthPillarOverride: z.string().optional(),
  dayPillarOverride: z.string().optional(),
  hourPillarOverride: z.string().optional(),
  nobleRule: z.enum(["jia_wu_geng", "jia_yang_wu_geng"]).optional(),
  isDayNoble: z.boolean().optional(),
  sheHaiMode: z.enum(["guijia", "mengzhongji"]).optional(),
  profileId: z.string().optional(),
  birthYear: z.number().int().min(1900).max(2100).optional(),
  gender: z.enum(["male", "female"]).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  saveHistory: z.boolean().default(true),
  includeWidget: z.boolean().optional(),
  artifactHtmlPath: z.string().optional(),
});

const BaziBirthArgsSchema = z.object({
  name: z.string().optional(),
  calendarType: z.enum(["solar", "lunar"]).optional(),
  solarDate: z.string().optional(),
  lunarDate: z.string().optional(),
  isLeapMonth: z.boolean().optional(),
  leapMonthMode: z.enum(["split_mid", "current", "next_month"]).optional(),
  time: z.string(),
  gender: z.enum(["male", "female"]),
  longitude: z.number().min(-180).max(180).optional(),
  dstAdjustMinutes: z.number().int().min(-180).max(180).optional(),
  ziHourMode: z.enum(["split", "next_day"]).optional(),
});

const BaziChartArgsSchema = z.object({
  profileId: z.string().default("self"),
  birth: BaziBirthArgsSchema.optional(),
  targetYear: z.number().int().min(1900).max(2100).optional(),
  saveHistory: z.boolean().default(false),
  includeWidget: z.boolean().optional(),
  artifactHtmlPath: z.string().optional(),
});

const DivinationHistoryArgsSchema = z.object({
  action: z.enum(["list", "get", "record_feedback"]),
  recordId: z.string().optional(),
  type: z.enum(["liuyao", "meihua", "ziwei", "daliuren", "bazi"]).optional(),
  profileId: z.string().optional(),
  query: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  limit: z.number().int().min(1).max(200).default(20),
  includePayload: z.boolean().default(false),
  feedback: z.string().optional(),
  outcome: z.enum(["accurate", "partial", "inaccurate", "pending"]).optional(),
});

const KnowledgeSearchArgsSchema = z.object({
  query: z.string().min(1, "query 不能为空"),
  system: z.enum(["all", "daliuren", "ziwei", "bazi", "liuyao", "meihua"]).default("all"),
  book: z.string().optional(),
  limit: z.number().int().min(1).max(20).default(8),
  context: z.number().int().min(20).max(600).default(140),
  regex: z.boolean().default(false),
});

const KnowledgeReadArgsSchema = z.object({
  file: z.string().min(1, "file 不能为空"),
  page: z.number().int().min(1).optional(),
  maxChars: z.number().int().min(200).max(20000).default(6000),
});

export const DIVINATION_TOOLS: readonly Tool[] = [
  {
    name: "liuyao_cast",
    title: "六爻起卦与京房纳甲排盘",
    description:
      "100% 确定性六爻京房纳甲排盘工具（支持三枚铜钱加密随机 coin_random、指定六爻 manual_lines、报数 numbers、时间起卦 datetime）。返回四柱节气旬空、本变卦八宫世应与《周易》卦辞/大象传/384爻辞、浑天甲子六亲六神伏神、月破暗动回头生克标签、真实命中的《黄金策》《增删卜易》原典断诀（classicalNotes）、纯文本盘面与 <30KB show_widget HTML 片段，并可直写独立 Artifact HTML。",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "所测事项（例如：今日日运与行事宜忌（日家卦））" },
        method: {
          type: "string",
          enum: ["coin_random", "manual_lines", "numbers", "datetime"],
          default: "coin_random",
          description: "起卦方式：coin_random(默认三枚铜钱1:3:3:1) | manual_lines | numbers | datetime",
        },
        lines: {
          type: "array",
          items: { type: "integer", minimum: 6, maximum: 9 },
          minItems: 6,
          maxItems: 6,
          description: "method='manual_lines' 时必填：初爻至上爻 6 个数值（6=老阴,7=少阳,8=少阴,9=老阳）",
        },
        numbers: {
          type: "array",
          items: { type: "integer", minimum: 1 },
          minItems: 2,
          maxItems: 3,
          description: "method='numbers' 时必填：2 或 3 个正整数",
        },
        castTime: {
          type: "string",
          description: "起卦时间（ISO 8601 或 YYYY-MM-DD HH:MM[:SS]，默认当前系统时间）",
        },
        longitude: {
          type: "number",
          minimum: -180,
          maximum: 180,
          description: "可选起卦地经度（东经为正，不传则使用插件默认经度）",
        },
        saveHistory: {
          type: "boolean",
          default: true,
          description: "是否自动写入 PLUGIN_DATA/history.jsonl（默认 true）",
        },
        includeWidget: {
          type: "boolean",
          description: "是否在返回 JSON 中附带 <30KB widgetHtml（默认跟随 DIVINATION_INCLUDE_WIDGET，未设置时为 true；无 Widget 的 CLI 宿主可传 false 节省上下文）",
        },
        artifactHtmlPath: {
          type: "string",
          description: "可选路径（如 './artifact/index.html'）：直接把独立无外链交互式 HTML 写入该路径供 publish_artifact 发布",
        },
      },
      required: ["question"],
    },
  },
  {
    name: "meihua_cast",
    title: "梅花体用排盘（主参考《皇极观物心易》）",
    description:
      "100% 确定性梅花体用排盘工具（支持时间 time、数字 numbers、手动 manual 三种起卦）。返回本卦、互卦、变卦，体卦/用卦与本卦体用生克、体卦月令旺衰、互变生克、动爻、《周易》卦辞/大象/爻辞，并附《皇极观物心易》体用总诀、十应总诀、三要、观物存诚等原文索引（现代整理本 PDF 页码）与范围声明。主参考为《皇极观物心易》（明李学诗纂，现代整理本），但工具只实现通行梅花体用层；该书独有的先天策数、后天轨数、元会运世、测字与外应自动采集未实现，不可把本工具输出当作策数/轨数断。返回 plainTextBoard 与 <30KB HTML，可直写 artifactHtmlPath。",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "所测事项（一事一占；写清对象与时间范围）" },
        method: {
          type: "string",
          enum: ["time", "numbers", "manual"],
          default: "time",
          description: "起卦方式：time=农历年支数+月+日取上卦，加时支数取下卦与动爻；numbers=报数；manual=手动指定上下卦与动爻",
        },
        castTime: {
          type: "string",
          description: "起卦时间（ISO 8601 或 YYYY-MM-DD HH:MM[:SS]，默认当前系统时间；用于时间起卦、四柱月令与记录）",
        },
        numbers: {
          type: "array",
          items: { type: "integer", minimum: 1 },
          minItems: 2,
          maxItems: 3,
          description: "method='numbers' 时必填：2 个正整数 [a,b] → 上=a%8、下=b%8、动=(a+b)%6；3 个 [a,b,c] → 动=c%6",
        },
        upperTrigram: {
          type: "string",
          enum: ["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"],
          description: "method='manual' 时必填：上卦",
        },
        lowerTrigram: {
          type: "string",
          enum: ["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"],
          description: "method='manual' 时必填：下卦",
        },
        movingPositions: {
          type: "array",
          items: { type: "integer", minimum: 1, maximum: 6 },
          maxItems: 6,
          description: "method='manual' 时的动爻位（1=初爻…6=上爻）；省略或空数组为六爻安静。上下卦皆有动爻时体用不纯，工具会如实标注",
        },
        longitude: {
          type: "number",
          minimum: -180,
          maximum: 180,
          description: "可选起卦地经度（东经为正；不传则使用插件默认经度）",
        },
        saveHistory: {
          type: "boolean",
          default: true,
          description: "是否写入 PLUGIN_DATA/history.jsonl（默认 true；记录前缀 mh_）",
        },
        includeWidget: {
          type: "boolean",
          description: "是否在返回 JSON 中附带 <30KB widgetHtml；CLI 宿主可传 false 节省上下文",
        },
        artifactHtmlPath: {
          type: "string",
          description: "可选路径（如 './chart-meihua/index.html'）：写出独立无外链 HTML",
        },
      },
      required: ["question"],
    },
  },
  {
    name: "ziwei_chart",
    title: "紫微斗数本命与运限排盘",
    description:
      "100% 确定性紫微斗数排盘与运限聚焦工具（支持真太阳时校正、早晚子时切分、闰月容错、本命/大限/流年/流月/流日/流时四化叠宫、三方四正提取及《紫微斗数全书·太微赋/骨髓赋/诸星问答论》主星与格局原典赋文映射）。优先使用临时 birth 参数，否则读取 profileId 档案或插件默认生辰配置。",
    inputSchema: {
      type: "object",
      properties: {
        profileId: {
          type: "string",
          default: "self",
          description: "已保存的人物档案 ID（默认 'self'；未建档时回退读取插件默认生辰配置）",
        },
        birth: {
          type: "object",
          description: "临时排盘生辰参数（传入时优先级高于 profileId）",
          properties: {
            name: { type: "string", description: "命主姓名或称谓" },
            calendarType: { type: "string", enum: ["solar", "lunar"], default: "solar" },
            solarDate: { type: "string", description: "公历出生日期 YYYY-MM-DD" },
            lunarDate: { type: "string", description: "农历出生日期 YYYY-MM-DD" },
            isLeapMonth: { type: "boolean", description: "农历出生月是否为闰月" },
            leapMonthMode: { type: "string", enum: ["split_mid", "current", "next_month"] },
            time: { type: "string", description: "24小时制出生时间 HH:MM" },
            gender: { type: "string", enum: ["male", "female"] },
            longitude: { type: "number", minimum: -180, maximum: 180 },
          },
          required: ["time", "gender"],
        },
        targetDate: {
          type: "string",
          description: "运限目标日期/时间（YYYY-MM-DD 或 YYYY-MM-DD HH:MM，默认当前系统时间）",
        },
        scope: {
          type: "string",
          enum: ["natal", "yearly", "monthly", "daily", "hourly"],
          default: "daily",
          description: "聚焦提取的运限层级",
        },
        saveHistory: {
          type: "boolean",
          default: false,
          description: "是否将本次紫微推运记录写入 history.jsonl（默认 false）",
        },
        includeWidget: {
          type: "boolean",
          description: "是否在返回 JSON 中附带 <30KB widgetHtml（默认跟随 DIVINATION_INCLUDE_WIDGET，未设置时为 true）",
        },
        artifactHtmlPath: {
          type: "string",
          description: "可选路径（如 './chart-ziwei/index.html'）：直接写出完整交互式十二宫独立 HTML",
        },
      },
    },
  },
  {
    name: "divination_profiles",
    title: "生辰档案管理",
    description:
      "管理持久化在 PLUGIN_DATA/profiles.json 中的多人物生辰档案（如 'self'、家人、朋友），支持 list / upsert / get / delete 原子读写操作。",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["list", "upsert", "get", "delete"], description: "操作类型" },
        id: { type: "string", description: "档案唯一标识（默认 'self'）" },
        name: { type: "string", description: "档案显示名称" },
        calendarType: { type: "string", enum: ["solar", "lunar"] },
        solarDate: { type: "string", description: "公历出生日期 YYYY-MM-DD" },
        lunarDate: { type: "string", description: "农历出生日期 YYYY-MM-DD" },
        isLeapMonth: { type: "boolean" },
        leapMonthMode: { type: "string", enum: ["split_mid", "current", "next_month"] },
        time: { type: "string", description: "出生时间 HH:MM（upsert 时必填）" },
        gender: { type: "string", enum: ["male", "female"], description: "性别（upsert 时必填）" },
        longitude: { type: "number", minimum: -180, maximum: 180 },
        city: { type: "string" },
        notes: { type: "string" },
      },
      required: ["action"],
    },
  },
  {
    name: "daliuren_cast",
    title: "大六壬起课与九宗门式盘",
    description:
      "100% 确定性大六壬排盘工具（支持正时 time、报数活时 number、指定干支/月将/占时 manual）。内置精确中气换月将、十干寄宫四课、九宗门发三传（含归家计克涉害/八专/伏吟/反吟）、十二天将双贵人口诀、25 项实战神煞、本命行年；《壬归》校译释论已核对原句 + 其余标注「通行整理，非原文逐字」的课义参考，输出 <30KB 传统十二宫交互方盘 HTML。",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "所占事项（如：近期重点客户签约推进与阻碍点）" },
        method: {
          type: "string",
          enum: ["time", "number", "manual"],
          default: "time",
          description: "起课方式：time(正时起课) | number(报数1..12活时起课) | manual(手动指定干支/月将/占时)",
        },
        castTime: {
          type: "string",
          description: "起课时间（ISO 8601 或 YYYY-MM-DD HH:MM[:SS]，默认当前系统时间）",
        },
        number: {
          type: "integer",
          minimum: 1,
          description: "method='number' 时必填：报数正整数（1..12 对应子..亥活时，大于 12 自动取余）",
        },
        hourBranchOverride: {
          type: "string",
          enum: ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"],
          description: "手动指定占时/活时地支（子..亥）",
        },
        yueJiangOverride: {
          type: "string",
          enum: ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"],
          description: "手动覆写月将地支（如 '戌'=河魁，不传则按中气精确交节时刻自动定将）",
        },
        yueJiangMode: {
          type: "string",
          enum: ["zhongqi", "solar_longitude"],
          description: "换月将规则覆写：zhongqi(中气交节，默认) | solar_longitude(太阳视黄经)",
        },
        yearPillarOverride: { type: "string", description: "可选手动指定年柱干支（如 '丙午'）" },
        monthPillarOverride: { type: "string", description: "可选手动指定月柱干支（如 '辛卯'）" },
        dayPillarOverride: { type: "string", description: "可选手动指定日柱干支（如 '甲午'）" },
        hourPillarOverride: { type: "string", description: "可选手动指定时柱干支（如 '己巳'）" },
        nobleRule: {
          type: "string",
          enum: ["jia_wu_geng", "jia_yang_wu_geng"],
          description: "贵人口诀：jia_wu_geng(甲戊庚牛羊，默认) | jia_yang_wu_geng(《壬归》甲羊戊庚牛)",
        },
        isDayNoble: {
          type: "boolean",
          description: "手动指定昼贵(true)或夜贵(false)；不传则按占时卯~申昼贵、酉~寅夜贵",
        },
        sheHaiMode: {
          type: "string",
          enum: ["guijia", "mengzhongji"],
          description: "涉害深浅法：guijia(归家计克法，默认) | mengzhongji(孟仲季直取法)",
        },
        profileId: {
          type: "string",
          description: "可选人物档案 ID（如 'self'）：自动提取出生年与性别计算真太岁本命与行年",
        },
        birthYear: {
          type: "integer",
          minimum: 1900,
          maximum: 2100,
          description: "可选直接传入占人出生公历年份（用于计算本命与行年）",
        },
        gender: {
          type: "string",
          enum: ["male", "female"],
          description: "占人性别（男一岁起丙寅顺行、女一岁起壬申逆行计算行年）",
        },
        longitude: {
          type: "number",
          minimum: -180,
          maximum: 180,
          description: "可选起课地经度（东经为正，用于真太阳时校正）",
        },
        saveHistory: {
          type: "boolean",
          default: true,
          description: "是否自动写入 PLUGIN_DATA/history.jsonl（默认 true，记录前缀 lr_）",
        },
        includeWidget: {
          type: "boolean",
          description: "是否在返回 JSON 中附带 <30KB widgetHtml（默认跟随 DIVINATION_INCLUDE_WIDGET，未设置时为 true）",
        },
        artifactHtmlPath: {
          type: "string",
          description: "可选路径（如 './chart-daliuren/index.html'）：直接写出独立交互式大六壬方盘 HTML",
        },
      },
      required: ["question"],
    },
  },
  {
    name: "bazi_chart",
    title: "八字四柱与岁运排盘",
    description:
      "100% 确定性八字四柱与岁运排盘工具（真太阳时、节气月令、四柱、藏干十神、五行与旺衰参考、穷通调候速查、大运/起运/流年流月、命宫身宫胎元胎息、滴天髓十干体象）。输出结构化 JSON、纯文本盘面与 <30KB 交互式四柱大运 HTML 盘面，并支持直写独立 Artifact HTML。格局与用神由 bazi-reading 技能按流派综合判断，不写死唯一答案。",
    inputSchema: {
      type: "object",
      properties: {
        profileId: {
          type: "string",
          default: "self",
          description: "已保存的人物档案 ID（默认 'self'；未建档时回退读取插件默认生辰配置）",
        },
        birth: {
          type: "object",
          description: "临时排盘生辰参数（传入时优先级高于 profileId）",
          properties: {
            name: { type: "string", description: "命主姓名或称谓" },
            calendarType: { type: "string", enum: ["solar", "lunar"], default: "solar" },
            solarDate: { type: "string", description: "公历出生日期 YYYY-MM-DD" },
            lunarDate: { type: "string", description: "农历出生日期 YYYY-MM-DD" },
            isLeapMonth: { type: "boolean", description: "农历出生月是否为闰月" },
            leapMonthMode: { type: "string", enum: ["split_mid", "current", "next_month"] },
            time: { type: "string", description: "24小时制出生时间 HH:MM" },
            gender: { type: "string", enum: ["male", "female"] },
            longitude: { type: "number", minimum: -180, maximum: 180 },
            dstAdjustMinutes: {
              type: "integer",
              minimum: -180,
              maximum: 180,
              description: "可选：钟表时处于夏令时时传入 +60（会先减掉 60 分钟再校真太阳时）",
            },
            ziHourMode: {
              type: "string",
              enum: ["split", "next_day"],
              description: "可选：本命单独覆盖早晚子时口径；split(默认) 晚子时日柱归当日，next_day 日时一起滚入次日",
            },
          },
          required: ["time", "gender"],
        },
        targetYear: {
          type: "integer",
          minimum: 1900,
          maximum: 2100,
          description: "目标流年（默认当前年份；用于定位大运、交运提醒与流年流月）",
        },
        saveHistory: {
          type: "boolean",
          default: false,
          description: "是否将本次八字记录写入 history.jsonl（默认 false）",
        },
        includeWidget: {
          type: "boolean",
          description: "是否在返回 JSON 中附带 <30KB widgetHtml（默认跟随 DIVINATION_INCLUDE_WIDGET，未设置时为 true）",
        },
        artifactHtmlPath: {
          type: "string",
          description: "可选路径（如 './chart-bazi/index.html'）：直接写出独立无外链交互式八字四柱 HTML",
        },
      },
    },
  },
  {
    name: "divination_history",
    title: "历史卦例查询与应验反馈",
    description:
      "查询 PLUGIN_DATA/history.jsonl 中的历史六爻、梅花、紫微推运、大六壬课例与八字命盘记录，或对指定 recordId 记录事后实际应验结果（record_feedback）。",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["list", "get", "record_feedback"], description: "操作类型" },
        recordId: { type: "string", description: "get 或 record_feedback 时的目标记录 ID" },
        type: { type: "string", enum: ["liuyao", "meihua", "ziwei", "daliuren", "bazi"] },
        profileId: { type: "string" },
        query: { type: "string", description: "关键词检索（匹配占问、卦名摘要或应验反馈）" },
        startDate: { type: "string", description: "起始日期 YYYY-MM-DD" },
        endDate: { type: "string", description: "结束日期 YYYY-MM-DD" },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
        includePayload: { type: "boolean", default: false },
        feedback: { type: "string", description: "record_feedback 时的应验反馈内容" },
        outcome: { type: "string", enum: ["accurate", "partial", "inaccurate", "pending"] },
      },
      required: ["action"],
    },
  },
  {
    name: "knowledge_search",
    title: "命理知识库全文检索",
    description:
      "在随插件分发的知识库（knowledge/，含三书库 254 件、《巾箱秘术》11 册、六爻 48 件〔《六爻心源》+王虎应资料〕与《皇极观物心易》1 件，共 314 件书的 OCR/全文、校读/案例笔记、实战纪要）中按关键词或正则检索。返回文件、PDF 页、行号与上下文片段；用于引用原书原文、查找课例/卦例/格局/命例。OCR 为原始识别，逐字引用前用 knowledge_read 查看上下文或回看校读笔记。六爻以《六爻心源》为核心、王虎应资料为现代实战辅助；梅花以《皇极观物心易》为主参考（现代整理本；其策数/轨数未入引擎）。",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "检索关键词；regex=true 时为 JavaScript 正则" },
        system: { type: "string", enum: ["all", "daliuren", "ziwei", "bazi", "liuyao", "meihua"], default: "all" },
        book: { type: "string", description: "可选书名/文件名过滤（子串匹配）" },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 8 },
        context: { type: "integer", minimum: 20, maximum: 600, default: 140, description: "命中前后保留的上下文字符数" },
        regex: { type: "boolean", default: false },
      },
      required: ["query"],
    },
  },
  {
    name: "knowledge_read",
    title: "读取知识库页面或笔记",
    description:
      "读取 knowledge/ 下某个文件的内容。传 page 时只返回该 PDF 页的 OCR/原文（页标记 === PDF p.N ===）；不传则返回文件开头，最多 maxChars 字符。file 必须是 knowledge/ 下相对路径（如 extracted/meihua/meihua_001.txt、extracted/liuyao/liuyao_001.txt 或 curated/meihua/meihua_method_hierarchy.md）。",
    inputSchema: {
      type: "object",
      properties: {
        file: { type: "string", description: "knowledge/ 下相对路径，如 extracted/daliuren/xxx.txt" },
        page: { type: "integer", minimum: 1, description: "可选 PDF 页码（与 knowledge_search 返回的 page 对应）" },
        maxChars: { type: "integer", minimum: 200, maximum: 20000, default: 6000 },
      },
      required: ["file"],
    },
  },
];

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(err: unknown) {
  let message: string;
  if (err instanceof z.ZodError) {
    message = err.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ");
  } else if (err instanceof Error) {
    message = err.message;
  } else {
    message = String(err);
  }
  return {
    isError: true as const,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ error: message }, null, 2),
      },
    ],
  };
}

function writeArtifactHtmlIfRequested(
  artifactHtmlPath: string | undefined,
  html: string,
): string | undefined {
  const trimmed = artifactHtmlPath?.trim();
  if (!trimmed) return undefined;
  const resolvedPath = resolve(process.cwd(), trimmed);
  writeTextFileAtomic(resolvedPath, html);
  return resolvedPath;
}

export async function dispatchDivinationToolCall(
  toolName: string,
  rawArgs: unknown,
  cfg: DivinationPluginConfig,
) {
  switch (toolName) {
    case "liuyao_cast": {
      const args = LiuyaoCastArgsSchema.parse(rawArgs ?? {});
      const chart = castLiuyaoChart({
        question: args.question,
        method: args.method,
        lines: args.lines,
        numbers: args.numbers,
        castTime: args.castTime,
        longitude: args.longitude ?? cfg.defaultLongitude,
        useTrueSolarTime: cfg.useTrueSolarTime,
        ziHourMode: cfg.ziHourMode,
      });

      const shouldIncludeWidget = args.includeWidget ?? cfg.includeWidget ?? true;
      const plainTextBoard = renderLiuyaoPlainText(chart);
      const widgetHtml = shouldIncludeWidget ? renderLiuyaoWidgetHtml(chart) : undefined;
      const artifactWrittenTo = args.artifactHtmlPath
        ? writeArtifactHtmlIfRequested(args.artifactHtmlPath, renderLiuyaoArtifactHtml(chart))
        : undefined;

      let recordId: string | undefined;
      if (args.saveHistory !== false) {
        const summary = chart.changedHexagram
          ? `${chart.primaryHexagram.fullName} 之 ${chart.changedHexagram.fullName}（动爻:${chart.movingPositions.join(",")}）`
          : `${chart.primaryHexagram.fullName}（六静卦）`;
        const rec = appendHistoryRecord(
          {
            type: "liuyao",
            question: chart.question,
            summary,
            payload: chart,
          },
          { dataDir: cfg.pluginDataDir },
        );
        recordId = rec.recordId;
      }

      const output: LiuyaoToolOutput = {
        ...(recordId ? { recordId } : {}),
        ...chart,
        plainTextBoard,
        ...(widgetHtml !== undefined ? { widgetHtml } : {}),
        ...(artifactWrittenTo ? { artifactWrittenTo } : {}),
      };
      return jsonResult(output);
    }

    case "meihua_cast": {
      const args = MeihuaCastArgsSchema.parse(rawArgs ?? {});
      const chart = castMeihuaChart({
        question: args.question,
        method: args.method,
        castTime: args.castTime,
        numbers: args.numbers,
        upperTrigram: args.upperTrigram,
        lowerTrigram: args.lowerTrigram,
        movingPositions: args.movingPositions,
        longitude: args.longitude ?? cfg.defaultLongitude,
        useTrueSolarTime: cfg.useTrueSolarTime,
        ziHourMode: cfg.ziHourMode,
      });

      const shouldIncludeWidget = args.includeWidget ?? cfg.includeWidget ?? true;
      const plainTextBoard = renderMeihuaPlainText(chart);
      const widgetHtml = shouldIncludeWidget ? renderMeihuaWidgetHtml(chart) : undefined;
      const artifactWrittenTo = args.artifactHtmlPath
        ? writeArtifactHtmlIfRequested(args.artifactHtmlPath, renderMeihuaArtifactHtml(chart))
        : undefined;

      let recordId: string | undefined;
      if (args.saveHistory !== false) {
        const summary = chart.changedHexagram
          ? `${chart.primaryHexagram.fullName} 之 ${chart.changedHexagram.fullName}（动爻:${chart.movingPositions.join(",")}；体用:${chart.bodyUse.statusLabel}）`
          : `${chart.primaryHexagram.fullName}（六爻安静）`;
        const rec = appendHistoryRecord(
          {
            type: "meihua",
            question: chart.question,
            summary,
            payload: chart,
          },
          { dataDir: cfg.pluginDataDir },
        );
        recordId = rec.recordId;
      }

      const output: MeihuaToolOutput = {
        ...(recordId ? { recordId } : {}),
        ...chart,
        plainTextBoard,
        ...(widgetHtml !== undefined ? { widgetHtml } : {}),
        ...(artifactWrittenTo ? { artifactWrittenTo } : {}),
      };
      return jsonResult(output);
    }

    case "ziwei_chart": {
      const args = ZiweiChartArgsSchema.parse(rawArgs ?? {});
      let resolvedBirth: ZiweiBirthInput;
      let usedProfileId: string | undefined;

      if (args.birth) {
        resolvedBirth = {
          name: args.birth.name,
          calendarType: args.birth.calendarType ?? "solar",
          solarDate: args.birth.solarDate,
          lunarDate: args.birth.lunarDate,
          isLeapMonth: args.birth.isLeapMonth,
          leapMonthMode: args.birth.leapMonthMode,
          time: args.birth.time,
          gender: args.birth.gender,
          longitude: args.birth.longitude ?? cfg.defaultLongitude,
          useTrueSolarTime: cfg.useTrueSolarTime,
          ziHourMode: cfg.ziHourMode,
          algorithm: cfg.ziweiAlgorithm,
        };
      } else {
        const targetProfileId = args.profileId?.trim() || "self";
        const profile = resolveProfileOrConfigFallback(targetProfileId, cfg);
        if (!profile) {
          throw new Error(
            `未找到人物档案 "${targetProfileId}"，且插件尚未配置默认生辰（default_birth_date / default_birth_time）。请先调用 divination_profiles 创建档案，或在 ziwei_chart 中直接传入 birth 参数。`,
          );
        }
        usedProfileId = profile.id;
        resolvedBirth = {
          name: profile.name,
          calendarType: profile.calendarType ?? "solar",
          solarDate: profile.solarDate,
          lunarDate: profile.lunarDate,
          isLeapMonth: profile.isLeapMonth,
          leapMonthMode: profile.leapMonthMode,
          time: profile.time,
          gender: profile.gender,
          longitude: profile.longitude ?? cfg.defaultLongitude,
          useTrueSolarTime: cfg.useTrueSolarTime,
          ziHourMode: cfg.ziHourMode,
          algorithm: cfg.ziweiAlgorithm,
        };
      }

      const chart = buildZiweiChart({
        birth: resolvedBirth,
        targetDate: args.targetDate,
        scope: args.scope,
      });

      const shouldIncludeWidget = args.includeWidget ?? cfg.includeWidget ?? true;
      const plainTextBoard = renderZiweiPlainText(chart);
      const widgetHtml = shouldIncludeWidget ? renderZiweiWidgetHtml(chart) : undefined;
      const artifactWrittenTo = args.artifactHtmlPath
        ? writeArtifactHtmlIfRequested(args.artifactHtmlPath, renderZiweiArtifactHtml(chart))
        : undefined;

      let recordId: string | undefined;
      if (args.saveHistory) {
        const rec = appendHistoryRecord(
          {
            type: "ziwei",
            ...(usedProfileId ? { profileId: usedProfileId } : {}),
            summary: `${chart.astrolabeMeta.name} · ${chart.transit.targetSolarDate} ${chart.focusSummary.surrounded.scopeLabel}`,
            payload: chart,
          },
          { dataDir: cfg.pluginDataDir },
        );
        recordId = rec.recordId;
      }

      const output: ZiweiToolOutput = {
        ...(recordId ? { recordId } : {}),
        ...chart,
        plainTextBoard,
        ...(widgetHtml !== undefined ? { widgetHtml } : {}),
        ...(artifactWrittenTo ? { artifactWrittenTo } : {}),
      };
      return jsonResult(output);
    }

    case "bazi_chart": {
      const args = BaziChartArgsSchema.parse(rawArgs ?? {});
      let resolvedBirth: {
        name?: string;
        calendarType: "solar" | "lunar";
        solarDate?: string;
        lunarDate?: string;
        isLeapMonth?: boolean;
        leapMonthMode?: "split_mid" | "current" | "next_month";
        time: string;
        gender: "male" | "female";
        longitude?: number;
        dstAdjustMinutes?: number;
        useTrueSolarTime: boolean;
        ziHourMode: "split" | "next_day";
      };
      let usedProfileId: string | undefined;

      if (args.birth) {
        resolvedBirth = {
          name: args.birth.name,
          calendarType: args.birth.calendarType ?? "solar",
          solarDate: args.birth.solarDate,
          lunarDate: args.birth.lunarDate,
          isLeapMonth: args.birth.isLeapMonth,
          leapMonthMode: args.birth.leapMonthMode,
          time: args.birth.time,
          gender: args.birth.gender,
          longitude: args.birth.longitude ?? cfg.defaultLongitude,
          dstAdjustMinutes: args.birth.dstAdjustMinutes,
          useTrueSolarTime: cfg.useTrueSolarTime,
          ziHourMode: args.birth.ziHourMode ?? cfg.ziHourMode,
        };
      } else {
        const targetProfileId = args.profileId?.trim() || "self";
        const profile = resolveProfileOrConfigFallback(targetProfileId, cfg);
        if (!profile) {
          throw new Error(
            `未找到人物档案 "${targetProfileId}"，且插件尚未配置默认生辰（default_birth_date / default_birth_time）。请先调用 divination_profiles 创建档案，或在 bazi_chart 中直接传入 birth 参数。`,
          );
        }
        usedProfileId = profile.id;
        resolvedBirth = {
          name: profile.name,
          calendarType: profile.calendarType ?? "solar",
          solarDate: profile.solarDate,
          lunarDate: profile.lunarDate,
          isLeapMonth: profile.isLeapMonth,
          leapMonthMode: profile.leapMonthMode,
          time: profile.time,
          gender: profile.gender,
          longitude: profile.longitude ?? cfg.defaultLongitude,
          useTrueSolarTime: cfg.useTrueSolarTime,
          ziHourMode: cfg.ziHourMode,
        };
      }

      const chart = castBaziChart({
        birth: resolvedBirth,
        targetYear: args.targetYear ?? new Date().getFullYear(),
      });

      const shouldIncludeWidget = args.includeWidget ?? cfg.includeWidget ?? true;
      const widgetHtml = shouldIncludeWidget ? renderBaziWidgetHtml(chart) : undefined;
      const artifactWrittenTo = args.artifactHtmlPath
        ? writeArtifactHtmlIfRequested(args.artifactHtmlPath, renderBaziArtifactHtml(chart))
        : undefined;

      let recordId: string | undefined;
      if (args.saveHistory) {
        const rec = appendHistoryRecord(
          {
            type: "bazi",
            ...(usedProfileId ? { profileId: usedProfileId } : {}),
            summary: `${chart.fourPillars.year.ganZhi} ${chart.fourPillars.month.ganZhi} ${chart.fourPillars.day.ganZhi} ${chart.fourPillars.hour.ganZhi} · 日主${chart.dayMaster.gan}${chart.dayMaster.element} · ${chart.genderLabel}`,
            payload: chart,
          },
          { dataDir: cfg.pluginDataDir },
        );
        recordId = rec.recordId;
      }

      const output: BaziToolOutput = {
        ...(recordId ? { recordId } : {}),
        ...chart,
        ...(widgetHtml !== undefined ? { widgetHtml } : {}),
        ...(artifactWrittenTo ? { artifactWrittenTo } : {}),
      };
      return jsonResult(output);
    }

    case "daliuren_cast": {
      const args = DaliurenCastArgsSchema.parse(rawArgs ?? {});
      let birthYear = args.birthYear;
      let birthSolarDate: string | undefined;
      let gender = args.gender;
      let usedProfileId: string | undefined;

      if (birthYear === undefined && args.profileId?.trim()) {
        const prof = resolveProfileOrConfigFallback(args.profileId.trim(), cfg);
        if (prof) {
          usedProfileId = prof.id;
          gender = gender ?? prof.gender;
          const dateSource = prof.solarDate ?? prof.lunarDate;
          if (dateSource && /^\d{4}-/.test(dateSource)) {
            birthYear = Number(dateSource.slice(0, 4));
            if ((prof.calendarType ?? "solar") === "solar" && prof.solarDate) {
              birthSolarDate = prof.solarDate;
            }
          }
        }
      }

      const chart = castDaliurenChart({
        question: args.question,
        method: args.method,
        castTime: args.castTime,
        number: args.number,
        hourBranchOverride: args.hourBranchOverride,
        yueJiangOverride: args.yueJiangOverride,
        yueJiangMode: args.yueJiangMode ?? cfg.daliurenYueJiangMode,
        yearPillarOverride: args.yearPillarOverride,
        monthPillarOverride: args.monthPillarOverride,
        dayPillarOverride: args.dayPillarOverride,
        hourPillarOverride: args.hourPillarOverride,
        nobleRule: args.nobleRule ?? cfg.daliurenNobleRule,
        isDayNoble: args.isDayNoble,
        sheHaiMode: args.sheHaiMode,
        birthYear,
        birthSolarDate,
        gender: gender ?? cfg.defaultGender,
        longitude: args.longitude ?? cfg.defaultLongitude,
        useTrueSolarTime: cfg.useTrueSolarTime,
        ziHourMode: cfg.ziHourMode,
      });

      const shouldIncludeWidget = args.includeWidget ?? cfg.includeWidget ?? true;
      const plainTextBoard = renderDaliurenPlainText(chart);
      const widgetHtml = shouldIncludeWidget ? renderDaliurenWidgetHtml(chart) : undefined;
      const artifactWrittenTo = args.artifactHtmlPath
        ? writeArtifactHtmlIfRequested(args.artifactHtmlPath, renderDaliurenArtifactHtml(chart))
        : undefined;

      let recordId: string | undefined;
      if (args.saveHistory !== false) {
        const chuanStr = chart.jiuZongMen.transmissions.map((t) => t.branch).join("-");
        const summary = `${chart.fourPillars.day}日 ${chart.yueJiang}将${chart.zhanShi}时 · ${chart.jiuZongMen.zongmen}(${chart.jiuZongMen.subPattern}) 三传:${chuanStr}`;
        const rec = appendHistoryRecord(
          {
            type: "daliuren",
            question: chart.question,
            ...(usedProfileId ? { profileId: usedProfileId } : {}),
            summary,
            payload: chart,
          },
          { dataDir: cfg.pluginDataDir },
        );
        recordId = rec.recordId;
      }

      const output: DaliurenToolOutput = {
        ...(recordId ? { recordId } : {}),
        ...chart,
        plainTextBoard,
        ...(widgetHtml !== undefined ? { widgetHtml } : {}),
        ...(artifactWrittenTo ? { artifactWrittenTo } : {}),
      };
      return jsonResult(output);
    }

    case "divination_profiles": {
      const args = DivinationProfilesArgsSchema.parse(rawArgs ?? {});
      const opts = { dataDir: cfg.pluginDataDir };

      switch (args.action) {
        case "list": {
          const profiles = listProfiles(opts);
          return jsonResult({ count: profiles.length, profiles });
        }
        case "get": {
          const targetId = args.id?.trim() || "self";
          const profile = getProfile(targetId, opts);
          if (!profile) {
            return jsonResult({ found: false, id: targetId, profile: null });
          }
          return jsonResult({ found: true, id: targetId, profile });
        }
        case "upsert": {
          if (!args.time) {
            throw new Error("upsert 档案时必须提供出生时间 time（格式 HH:MM）。");
          }
          if (!args.gender) {
            throw new Error("upsert 档案时必须提供性别 gender（'male' 或 'female'）。");
          }
          const profile = upsertProfile(
            {
              id: args.id,
              name: args.name,
              calendarType: args.calendarType,
              solarDate: args.solarDate,
              lunarDate: args.lunarDate,
              isLeapMonth: args.isLeapMonth,
              leapMonthMode: args.leapMonthMode,
              time: args.time,
              gender: args.gender,
              longitude: args.longitude,
              city: args.city,
              notes: args.notes,
            },
            opts,
          );
          return jsonResult({ saved: true, profile });
        }
        case "delete": {
          const targetId = args.id?.trim();
          if (!targetId) {
            throw new Error("delete 档案时必须显式提供 id。");
          }
          const res = deleteProfile(targetId, opts);
          return jsonResult(res);
        }
      }
      break;
    }

    case "divination_history": {
      const args = DivinationHistoryArgsSchema.parse(rawArgs ?? {});
      const opts = { dataDir: cfg.pluginDataDir };

      switch (args.action) {
        case "list": {
          const records = listHistoryRecords(
            {
              type: args.type,
              profileId: args.profileId,
              query: args.query,
              startDate: args.startDate,
              endDate: args.endDate,
              limit: args.limit,
              includePayload: args.includePayload,
            },
            opts,
          );
          return jsonResult({ count: records.length, records });
        }
        case "get": {
          if (!args.recordId?.trim()) {
            throw new Error("get 历史记录时必须提供 recordId。");
          }
          const record = getHistoryRecord(args.recordId, opts);
          if (!record) {
            return jsonResult({ found: false, recordId: args.recordId, record: null });
          }
          return jsonResult({ found: true, recordId: record.recordId, record });
        }
        case "record_feedback": {
          if (!args.recordId?.trim()) {
            throw new Error("record_feedback 时必须提供 recordId。");
          }
          if (!args.feedback?.trim()) {
            throw new Error("record_feedback 时必须提供非空的 feedback 内容。");
          }
          const updated = recordHistoryFeedback(
            {
              recordId: args.recordId,
              content: args.feedback,
              outcome: args.outcome,
            },
            opts,
          );
          return jsonResult({
            updated: true,
            recordId: updated.recordId,
            feedback: updated.feedback,
          });
        }
      }
      break;
    }

    case "knowledge_search": {
      const args = KnowledgeSearchArgsSchema.parse(rawArgs ?? {});
      return jsonResult(searchKnowledge(args, cfg.pluginRoot));
    }

    case "knowledge_read": {
      const args = KnowledgeReadArgsSchema.parse(rawArgs ?? {});
      return jsonResult(readKnowledge(args, cfg.pluginRoot));
    }
  }

  throw new Error(`Unknown tool: "${toolName}"`);
}

/**
 * Create a configured MCP server instance registering the 9 MCP tools.
 */
export function createDivinationMcpServer(
  envOverride?: Record<string, string | undefined>,
): Server {
  const server = new Server(
    {
      name: "divination",
      version: "0.9.0",
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  const getRuntimeConfig = (): DivinationPluginConfig =>
    loadPluginConfig(envOverride ?? process.env);

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: [...DIVINATION_TOOLS] };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      const cfg = getRuntimeConfig();
      return await dispatchDivinationToolCall(
        request.params.name,
        request.params.arguments,
        cfg,
      );
    } catch (err) {
      return errorResult(err);
    }
  });

  return server;
}

export async function startStdioServer(): Promise<void> {
  const server = createDivinationMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function isEntryHrefMatch(metaUrl: string, argv1: string): boolean {
  if (metaUrl === pathToFileURL(resolve(argv1)).href) return true;
  try {
    return realpathSync(new URL(metaUrl)) === realpathSync(resolve(argv1));
  } catch {
    return false;
  }
}

const isDirectEntry =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  isEntryHrefMatch(import.meta.url, process.argv[1]!);

if (isDirectEntry) {
  startStdioServer().catch((err) => {
    process.stderr.write(
      `[eta-plugin-divination] fatal error starting MCP server: ${err instanceof Error ? err.stack || err.message : String(err)}\n`,
    );
    process.exit(1);
  });
}
