/**
 * CorpOS Part 24 (§3) — Daily Quota Governor (70% Autopilot Cap / 30% Emergency Reserve)
 * (`src/agency/dailyQuotaGovernor.ts`)
 *
 * Pure Node.js ESM built-ins only (zero external npm dependencies, 100% hermetic):
 *   - Tracks daily API usage per provider (`gemini`, `groq`, `cloudflare_browser`,
 *     `serper`, `foursquare`, `pagespeed`) in STRICT SQLite table `daily_api_quotas`
 *   - Automatically resets every day at `00:00 IST` (keyed by `date_ist`)
 *   - Enforces the 70% Autopilot Cap / 30% Emergency Reserve rule:
 *       * Background/autopilot tasks (`discover`, `audit`, `build`, `academy`) run ONLY
 *         while usage < 70% of daily cap (and within safe daily caps: maxLeadsPerDay=10,
 *         maxBuildsPerDay=3, maxAuditsPerDay=5).
 *       * At >= 70%, autopilot pauses cleanly (`QUOTA_AUTOPILOT_PAUSED`) and triggers an
 *         idempotent Vedika `EOD_REPORT` call summarizing today's completed work.
 *       * The remaining 30% Emergency Reserve stays strictly unlocked for live CEO Vedika
 *         calls (`ceo_ved`) and urgent hot-client replies (`urgent_client`).
 */

import { getIstTimeInfo } from '../core/ownerSchedule.ts';
import {
  scheduleVedProactiveCall,
  type VedCallScheduleRecord,
} from './vedCallScheduler.ts';

export type QuotaProviderId =
  | 'gemini'
  | 'groq'
  | 'cloudflare_browser'
  | 'serper'
  | 'foursquare'
  | 'pagespeed';

export type QuotaLane = 'autopilot' | 'ceo_ved' | 'urgent_client';

export type AutopilotWorkType = 'discover' | 'audit' | 'build' | 'academy';

export const QUOTA_PROVIDERS: readonly QuotaProviderId[] = Object.freeze([
  'gemini',
  'groq',
  'cloudflare_browser',
  'serper',
  'foursquare',
  'pagespeed',
]);

export const AUTOPILOT_QUOTA_RATIO = 0.7;
export const EMERGENCY_RESERVE_RATIO = 0.3;

export const DEFAULT_PROVIDER_DAILY_CAPS: Readonly<Record<QuotaProviderId, number>> =
  Object.freeze({
    gemini: 100,
    groq: 100,
    cloudflare_browser: 30,
    serper: 50,
    foursquare: 50,
    pagespeed: 50,
  });

export const DEFAULT_WORKLOAD_DAILY_CAPS: Readonly<Record<AutopilotWorkType, number>> =
  Object.freeze({
    discover: 10, // maxLeadsPerDay
    build: 3, // maxBuildsPerDay
    audit: 5, // maxAuditsPerDay
    academy: 6,
  });

export interface QuotaGovernorConfig {
  providerCaps?: Partial<Record<QuotaProviderId, number>>;
  maxLeadsPerDay?: number;
  maxBuildsPerDay?: number;
  maxAuditsPerDay?: number;
  maxAcademyPerDay?: number;
  env?: Record<string, string | undefined>;
}

export interface ProviderQuotaSnapshot {
  provider: QuotaProviderId;
  dateIst: string;
  autopilotCalls: number;
  reserveCalls: number;
  totalCalls: number;
  dailyCap: number;
  autopilotCap: number;
  emergencyReserveCap: number;
  reserveRemaining: number;
  usagePct: number;
  autopilotPaused: boolean;
}

export interface WorkloadQuotaSnapshot {
  workType: AutopilotWorkType;
  dateIst: string;
  unitsUsed: number;
  dailyCap: number;
  remaining: number;
  paused: boolean;
}

export interface DailyQuotaStatusReport {
  dateIst: string;
  resetsAtIst: string;
  autopilotRatioPct: number;
  emergencyReserveRatioPct: number;
  autopilotStatus: 'ACTIVE' | 'QUOTA_AUTOPILOT_PAUSED';
  pausedReasons: string[];
  providers: ProviderQuotaSnapshot[];
  workloads: WorkloadQuotaSnapshot[];
}

export interface QuotaCheckResult {
  allowed: boolean;
  status:
    | 'ALLOWED'
    | 'USING_EMERGENCY_RESERVE'
    | 'QUOTA_AUTOPILOT_PAUSED'
    | 'DAILY_CAP_EXHAUSTED';
  provider: QuotaProviderId;
  lane: QuotaLane;
  dateIst: string;
  totalUsed: number;
  dailyCap: number;
  autopilotCap: number;
  reserveRemaining: number;
  usagePct: number;
  reason: string;
  shouldTriggerEodReport: boolean;
}

export interface QuotaConsumeResult extends QuotaCheckResult {
  consumed: number;
  eodReportScheduled: VedCallScheduleRecord | null;
}

interface RawSqliteHandle {
  exec(sql: string): void;
  prepare(sql: string): {
    get(...params: unknown[]): Record<string, unknown> | undefined;
    all(...params: unknown[]): Array<Record<string, unknown>>;
    run(...params: unknown[]): { changes?: number };
  };
}

function resolveQuotaDb(dbOrOrchestrator: unknown): RawSqliteHandle {
  const candidate = dbOrOrchestrator as Record<string, unknown> | null | undefined;
  if (!candidate || typeof candidate !== 'object') {
    throw new Error('dailyQuotaGovernor requires a valid SQLite storage adapter or orchestrator.');
  }
  const storage =
    candidate.storage && typeof candidate.storage === 'object'
      ? (candidate.storage as Record<string, unknown>)
      : candidate;
  const rawDb =
    typeof storage.prepare === 'function'
      ? (storage as unknown as RawSqliteHandle)
      : storage.db && typeof (storage.db as Record<string, unknown>).prepare === 'function'
        ? (storage.db as unknown as RawSqliteHandle)
        : null;

  if (!rawDb) {
    throw new Error('dailyQuotaGovernor requires a SQLite-backed database handle.');
  }

  rawDb.exec(`
    CREATE TABLE IF NOT EXISTS daily_api_quotas (
      id TEXT PRIMARY KEY,
      date_ist TEXT NOT NULL,
      provider TEXT NOT NULL CHECK (provider IN ('gemini', 'groq', 'cloudflare_browser', 'serper', 'foursquare', 'pagespeed')),
      autopilot_calls INTEGER NOT NULL DEFAULT 0,
      reserve_calls INTEGER NOT NULL DEFAULT 0,
      daily_cap INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(date_ist, provider)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS idx_daily_api_quotas_date_provider
      ON daily_api_quotas(date_ist, provider);

    CREATE TABLE IF NOT EXISTS daily_autopilot_work_quotas (
      id TEXT PRIMARY KEY,
      date_ist TEXT NOT NULL,
      work_type TEXT NOT NULL CHECK (work_type IN ('discover', 'audit', 'build', 'academy')),
      units_used INTEGER NOT NULL DEFAULT 0,
      daily_cap INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(date_ist, work_type)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS idx_daily_work_quotas_date_type
      ON daily_autopilot_work_quotas(date_ist, work_type);
  `);

  return rawDb;
}

function parsePositiveInt(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.floor(n);
}

function resolveProviderDailyCap(
  provider: QuotaProviderId,
  config: QuotaGovernorConfig = {},
): number {
  const override = parsePositiveInt(config.providerCaps?.[provider]);
  if (override !== null) return override;
  const env = config.env ?? (typeof process !== 'undefined' ? process.env : {});
  const envKey = `CORPOS_QUOTA_CAP_${provider.toUpperCase()}`;
  const fromEnv = parsePositiveInt(env?.[envKey]);
  if (fromEnv !== null) return fromEnv;
  return DEFAULT_PROVIDER_DAILY_CAPS[provider];
}

function resolveWorkloadDailyCap(
  workType: AutopilotWorkType,
  config: QuotaGovernorConfig = {},
): number {
  const env = config.env ?? (typeof process !== 'undefined' ? process.env : {});
  if (workType === 'discover') {
    return (
      parsePositiveInt(config.maxLeadsPerDay) ??
      parsePositiveInt(env?.CORPOS_MAX_LEADS_PER_DAY) ??
      DEFAULT_WORKLOAD_DAILY_CAPS.discover
    );
  }
  if (workType === 'build') {
    return (
      parsePositiveInt(config.maxBuildsPerDay) ??
      parsePositiveInt(env?.CORPOS_MAX_BUILDS_PER_DAY) ??
      DEFAULT_WORKLOAD_DAILY_CAPS.build
    );
  }
  if (workType === 'audit') {
    return (
      parsePositiveInt(config.maxAuditsPerDay) ??
      parsePositiveInt(env?.CORPOS_MAX_AUDITS_PER_DAY) ??
      DEFAULT_WORKLOAD_DAILY_CAPS.audit
    );
  }
  return (
    parsePositiveInt(config.maxAcademyPerDay) ??
    parsePositiveInt(env?.CORPOS_MAX_ACADEMY_PER_DAY) ??
    DEFAULT_WORKLOAD_DAILY_CAPS.academy
  );
}

function readProviderRow(
  rawDb: RawSqliteHandle,
  dateIst: string,
  provider: QuotaProviderId,
  dailyCap: number,
): ProviderQuotaSnapshot {
  const row = rawDb
    .prepare(
      'SELECT * FROM daily_api_quotas WHERE date_ist = ? AND provider = ?',
    )
    .get(dateIst, provider);

  const autopilotCalls = row ? Number(row.autopilot_calls || 0) : 0;
  const reserveCalls = row ? Number(row.reserve_calls || 0) : 0;
  const effectiveCap = dailyCap;
  const totalCalls = autopilotCalls + reserveCalls;
  const autopilotCap = Math.max(1, Math.floor(effectiveCap * AUTOPILOT_QUOTA_RATIO));
  const emergencyReserveCap = Math.max(0, effectiveCap - autopilotCap);
  const reserveRemaining = Math.max(0, effectiveCap - totalCalls);
  const usagePct =
    effectiveCap > 0 ? Math.min(100, Math.round((totalCalls / effectiveCap) * 100)) : 100;
  const autopilotPaused = totalCalls >= autopilotCap;

  return {
    provider,
    dateIst,
    autopilotCalls,
    reserveCalls,
    totalCalls,
    dailyCap: effectiveCap,
    autopilotCap,
    emergencyReserveCap,
    reserveRemaining,
    usagePct,
    autopilotPaused,
  };
}

function readWorkloadRow(
  rawDb: RawSqliteHandle,
  dateIst: string,
  workType: AutopilotWorkType,
  dailyCap: number,
): WorkloadQuotaSnapshot {
  const row = rawDb
    .prepare(
      'SELECT * FROM daily_autopilot_work_quotas WHERE date_ist = ? AND work_type = ?',
    )
    .get(dateIst, workType);
  const unitsUsed = row ? Number(row.units_used || 0) : 0;
  return {
    workType,
    dateIst,
    unitsUsed,
    dailyCap,
    remaining: Math.max(0, dailyCap - unitsUsed),
    paused: unitsUsed >= dailyCap,
  };
}

/**
 * Evaluates whether a provider call is allowed under the 70% Autopilot / 30% Emergency Reserve policy.
 */
export function checkQuotaAllowance(
  db: unknown,
  input: {
    provider: QuotaProviderId;
    lane: QuotaLane;
    workType?: AutopilotWorkType;
    count?: number;
    workUnits?: number;
    now?: Date;
    config?: QuotaGovernorConfig;
  },
): QuotaCheckResult {
  const rawDb = resolveQuotaDb(db);
  const now = input.now ?? new Date();
  const dateIst = getIstTimeInfo(now).dateIst;
  const count = Math.max(1, Math.floor(input.count ?? 1));
  const workUnits = Math.max(0, Math.floor(input.workUnits ?? (input.workType ? 1 : 0)));
  const dailyCap = resolveProviderDailyCap(input.provider, input.config);
  const snap = readProviderRow(rawDb, dateIst, input.provider, dailyCap);

  // Check workload daily cap for autopilot lane first
  if (input.lane === 'autopilot' && input.workType && workUnits > 0) {
    const wCap = resolveWorkloadDailyCap(input.workType, input.config);
    const wSnap = readWorkloadRow(rawDb, dateIst, input.workType, wCap);
    if (wSnap.unitsUsed + workUnits > wSnap.dailyCap) {
      return {
        allowed: false,
        status: 'QUOTA_AUTOPILOT_PAUSED',
        provider: input.provider,
        lane: input.lane,
        dateIst,
        totalUsed: snap.totalCalls,
        dailyCap: snap.dailyCap,
        autopilotCap: snap.autopilotCap,
        reserveRemaining: snap.reserveRemaining,
        usagePct: snap.usagePct,
        reason: `Autopilot ${input.workType} daily cap reached (${wSnap.unitsUsed}/${wSnap.dailyCap}).`,
        shouldTriggerEodReport: true,
      };
    }
  }

  // Autopilot lane: strictly capped at 70% of provider daily cap
  if (input.lane === 'autopilot') {
    if (snap.totalCalls >= snap.autopilotCap || snap.totalCalls + count > snap.autopilotCap) {
      return {
        allowed: false,
        status: 'QUOTA_AUTOPILOT_PAUSED',
        provider: input.provider,
        lane: input.lane,
        dateIst,
        totalUsed: snap.totalCalls,
        dailyCap: snap.dailyCap,
        autopilotCap: snap.autopilotCap,
        reserveRemaining: snap.reserveRemaining,
        usagePct: snap.usagePct,
        reason: `${input.provider} reached 70% autopilot cap (${snap.totalCalls}/${snap.dailyCap}); 30% reserved for CEO Vedika & urgent client replies.`,
        shouldTriggerEodReport: true,
      };
    }

    return {
      allowed: true,
      status: 'ALLOWED',
      provider: input.provider,
      lane: input.lane,
      dateIst,
      totalUsed: snap.totalCalls,
      dailyCap: snap.dailyCap,
      autopilotCap: snap.autopilotCap,
      reserveRemaining: snap.reserveRemaining,
      usagePct: snap.usagePct,
      reason: `Autopilot within 70% cap (${snap.totalCalls}/${snap.autopilotCap}).`,
      shouldTriggerEodReport: false,
    };
  }

  // CEO Vedika & Urgent Hot-Client Reply lane: allowed up to 100% using the 30% Emergency Reserve
  if (snap.totalCalls + count > snap.dailyCap) {
    return {
      allowed: false,
      status: 'DAILY_CAP_EXHAUSTED',
      provider: input.provider,
      lane: input.lane,
      dateIst,
      totalUsed: snap.totalCalls,
      dailyCap: snap.dailyCap,
      autopilotCap: snap.autopilotCap,
      reserveRemaining: 0,
      usagePct: 100,
      reason: `${input.provider} reached 100% hard daily cap (${snap.totalCalls}/${snap.dailyCap}). Resets at 00:00 IST.`,
      shouldTriggerEodReport: false,
    };
  }

  const usingReserve = snap.totalCalls >= snap.autopilotCap || snap.totalCalls + count > snap.autopilotCap;
  return {
    allowed: true,
    status: usingReserve ? 'USING_EMERGENCY_RESERVE' : 'ALLOWED',
    provider: input.provider,
    lane: input.lane,
    dateIst,
    totalUsed: snap.totalCalls,
    dailyCap: snap.dailyCap,
    autopilotCap: snap.autopilotCap,
    reserveRemaining: Math.max(0, snap.dailyCap - (snap.totalCalls + count)),
    usagePct: snap.usagePct,
    reason: usingReserve
      ? `Using 30% Emergency Reserve for ${input.lane} (${snap.totalCalls + count}/${snap.dailyCap}).`
      : `Within normal quota (${snap.totalCalls + count}/${snap.dailyCap}).`,
    shouldTriggerEodReport: false,
  };
}

/**
 * Checks allowance and persists usage into `daily_api_quotas` (+ `daily_autopilot_work_quotas`).
 * Automatically schedules an idempotent Vedika `EOD_REPORT` call when autopilot hits >= 70%.
 */
export function consumeDailyQuota(
  db: unknown,
  input: {
    provider: QuotaProviderId;
    lane: QuotaLane;
    workType?: AutopilotWorkType;
    count?: number;
    workUnits?: number;
    now?: Date;
    config?: QuotaGovernorConfig;
    autoTriggerEodReport?: boolean;
  },
): QuotaConsumeResult {
  const rawDb = resolveQuotaDb(db);
  const now = input.now ?? new Date();
  const ist = getIstTimeInfo(now);
  const count = Math.max(1, Math.floor(input.count ?? 1));
  const workUnits = Math.max(0, Math.floor(input.workUnits ?? (input.workType ? 1 : 0)));

  const check = checkQuotaAllowance(db, input);
  if (!check.allowed) {
    let eodReportScheduled: VedCallScheduleRecord | null = null;
    if (check.shouldTriggerEodReport && input.autoTriggerEodReport !== false) {
      eodReportScheduled = triggerQuotaEodReportCall(db, now, input.config);
    }
    return {
      ...check,
      consumed: 0,
      eodReportScheduled,
    };
  }

  const rowId = `quota_${ist.dateIst}_${input.provider}`;
  const isAutopilot = input.lane === 'autopilot';
  const autopilotInc = isAutopilot ? count : 0;
  const reserveInc = isAutopilot ? 0 : count;

  rawDb
    .prepare(
      `INSERT INTO daily_api_quotas (
        id, date_ist, provider, autopilot_calls, reserve_calls, daily_cap, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(date_ist, provider) DO UPDATE SET
        autopilot_calls = daily_api_quotas.autopilot_calls + excluded.autopilot_calls,
        reserve_calls = daily_api_quotas.reserve_calls + excluded.reserve_calls,
        daily_cap = excluded.daily_cap,
        updated_at = excluded.updated_at`,
    )
    .run(
      rowId,
      ist.dateIst,
      input.provider,
      autopilotInc,
      reserveInc,
      check.dailyCap,
      now.toISOString(),
    );

  if (isAutopilot && input.workType && workUnits > 0) {
    const wCap = resolveWorkloadDailyCap(input.workType, input.config);
    const wRowId = `work_${ist.dateIst}_${input.workType}`;
    rawDb
      .prepare(
        `INSERT INTO daily_autopilot_work_quotas (
          id, date_ist, work_type, units_used, daily_cap, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(date_ist, work_type) DO UPDATE SET
          units_used = daily_autopilot_work_quotas.units_used + excluded.units_used,
          daily_cap = excluded.daily_cap,
          updated_at = excluded.updated_at`,
      )
      .run(wRowId, ist.dateIst, input.workType, workUnits, wCap, now.toISOString());
  }

  const updatedSnap = readProviderRow(rawDb, ist.dateIst, input.provider, check.dailyCap);
  let eodReportScheduled: VedCallScheduleRecord | null = null;
  if (
    isAutopilot &&
    updatedSnap.autopilotPaused &&
    input.autoTriggerEodReport !== false
  ) {
    eodReportScheduled = triggerQuotaEodReportCall(db, now, input.config);
  }

  return {
    ...check,
    totalUsed: updatedSnap.totalCalls,
    reserveRemaining: updatedSnap.reserveRemaining,
    usagePct: updatedSnap.usagePct,
    consumed: count,
    shouldTriggerEodReport: isAutopilot && updatedSnap.autopilotPaused,
    eodReportScheduled,
  };
}

function triggerQuotaEodReportCall(
  db: unknown,
  now: Date,
  config?: QuotaGovernorConfig,
): VedCallScheduleRecord | null {
  try {
    const ist = getIstTimeInfo(now);
    const report = getDailyQuotaStatus(db, { now, config });
    const leads = report.workloads.find((w) => w.workType === 'discover')?.unitsUsed ?? 0;
    const builds = report.workloads.find((w) => w.workType === 'build')?.unitsUsed ?? 0;
    const audits = report.workloads.find((w) => w.workType === 'audit')?.unitsUsed ?? 0;

    const { schedule } = scheduleVedProactiveCall(db, {
      callType: 'EOD_REPORT',
      scheduleDateIst: ist.dateIst,
      scheduledTimeIst: ist.hhmm,
      idempotentKey: `vedcall_eod_quota_${ist.dateIst}`,
      language: 'mr-IN',
      topicBrief: `बॉस, आजचा 70% ऑटोपायलट कोटा पूर्ण झाला—${leads} लीड्स, ${audits} ऑडिट्स आणि ${builds} साईट्स तयार आहेत. 30% रिझर्व्ह तुमच्या कॉल्ससाठी सुरक्षित आहे.`,
      now,
    });
    return schedule;
  } catch {
    return null;
  }
}

/**
 * Returns the full daily quota snapshot for all 6 providers & autopilot workloads.
 */
export function getDailyQuotaStatus(
  db: unknown,
  options: { now?: Date; config?: QuotaGovernorConfig } = {},
): DailyQuotaStatusReport {
  const rawDb = resolveQuotaDb(db);
  const now = options.now ?? new Date();
  const ist = getIstTimeInfo(now);

  const providers = QUOTA_PROVIDERS.map((provider) =>
    readProviderRow(
      rawDb,
      ist.dateIst,
      provider,
      resolveProviderDailyCap(provider, options.config),
    ),
  );

  const workloads: WorkloadQuotaSnapshot[] = (
    ['discover', 'build', 'audit', 'academy'] as AutopilotWorkType[]
  ).map((workType) =>
    readWorkloadRow(
      rawDb,
      ist.dateIst,
      workType,
      resolveWorkloadDailyCap(workType, options.config),
    ),
  );

  const pausedReasons: string[] = [];
  for (const p of providers) {
    if (p.autopilotPaused) {
      pausedReasons.push(`${p.provider} at ${p.usagePct}% (${p.totalCalls}/${p.dailyCap})`);
    }
  }
  for (const w of workloads) {
    if (w.paused) {
      pausedReasons.push(`${w.workType} cap reached (${w.unitsUsed}/${w.dailyCap})`);
    }
  }

  return {
    dateIst: ist.dateIst,
    resetsAtIst: `${ist.tomorrowDateIst} 00:00 IST`,
    autopilotRatioPct: Math.round(AUTOPILOT_QUOTA_RATIO * 100),
    emergencyReserveRatioPct: Math.round(EMERGENCY_RESERVE_RATIO * 100),
    autopilotStatus: pausedReasons.length > 0 ? 'QUOTA_AUTOPILOT_PAUSED' : 'ACTIVE',
    pausedReasons,
    providers,
    workloads,
  };
}
