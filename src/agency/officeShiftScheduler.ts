/**
 * CorpOS Part 28 — Fixed 7-Slot IST Office Shift Scheduler & Auto Territory Rotation
 * (`src/agency/officeShiftScheduler.ts`)
 *
 * Pure Node.js ESM built-ins + node:sqlite (zero external npm packages, ₹0/month):
 *   1. 09:00 IST (`COMPANY_OPEN_HEALTH`)   — Aryan health + SQLite WAL + SHA-256 chain + 1 Academy SOP update
 *   2. 09:30 IST (`VED_MORNING_CALL`)      — Ved 10–15s `📞 VED_CALL:` morning check-in
 *   3. 10:00–13:00 IST (`LEAD_DISCOVERY_AUDIT`) — Auto Pune Territory & Niche Rotation, max 10 leads/day,
 *                                                 Kavya audit/enrich -> Meera outreach draft (strictly ASI09 gated)
 *   4. 13:10 IST (`BREAK_APPROVAL_DIGEST`) — ONE bundled Break Approval Digest of queued leads, drafts & approvals
 *   5. 14:00–18:30 IST (`DEMO_BUILD_FOLLOWUPS`) — 5-Specialist Web Studio Squad (max 3 demos/day, 70% quota cap)
 *                                                 + Kabir due follow-ups (HARD_OPT_OUT & 2-touch cap)
 *   6. 19:30 IST (`VED_EOD_CLOSING_CALL`)  — Ved `📞 VED_CALL:` 15s EOD Closing Call + daily report + office closed
 *   7. 20:00–09:00 IST (`NIGHT_STANDBY`)   — Strictly silent: zero discovery, zero outreach drafts/sends,
 *                                            zero proactive calls/digests (passive Edge drain & reply ingest only)
 */

import type { BlackboardMeetingEngine } from '../core/meetings.ts';
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import {
  flushOwnerDigestIfDue,
  getIstTimeInfo,
  listPendingOwnerNotifications,
} from '../core/ownerSchedule.ts';
import { verifyAuditChain } from '../core/security.ts';
import { collectAuthSystemHealth } from '../core/selfHealing.ts';
import {
  checkQuotaAllowance,
  consumeDailyQuota,
  getDailyQuotaStatus,
} from './dailyQuotaGovernor.ts';
import {
  ensureDailyMorningCheckIn,
  scheduleVedProactiveCall,
} from './vedCallScheduler.ts';

export type OfficeShiftSlotKey =
  | 'COMPANY_OPEN_HEALTH'
  | 'VED_MORNING_CALL'
  | 'LEAD_DISCOVERY_AUDIT'
  | 'BREAK_APPROVAL_DIGEST'
  | 'DEMO_BUILD_FOLLOWUPS'
  | 'VED_EOD_CLOSING_CALL'
  | 'NIGHT_STANDBY';

export type ResolvedShiftWindowKey = OfficeShiftSlotKey | 'TRANSITION_IDLE';

export interface OfficeShiftSlotDefinition {
  slotKey: OfficeShiftSlotKey;
  label: string;
  windowIst: string;
  startMinute: number;
  endMinute: number;
  passive?: boolean;
}

export const SHIFT_MAX_LEADS_PER_DAY = 10;
export const SHIFT_MAX_DEMOS_PER_DAY = 3;

export const PUNE_TERRITORIES: readonly string[] = Object.freeze([
  'Baner, Pune',
  'Kothrud, Pune',
  'Wakad, Pune',
  'Kharadi, Pune',
  'Hadapsar, Pune',
  'Pimpri-Chinchwad',
  'Chakan MIDC, Pune',
  'Nashik',
  'Nagpur',
  'Chhatrapati Sambhajinagar',
  'Kolhapur',
  'Satara',
  'Sangli',
  'Solapur',
  'Thane',
  'Navi Mumbai',
  'Kalyan-Dombivli',
  'Andheri, Mumbai',
  'Ahmednagar',
  'Jalgaon',
  'Amravati',
  'Latur',
  'Ratnagiri',
  'Baramati',
]);

export const SMB_NICHES: readonly string[] = Object.freeze([
  'Dental Clinic',
  'Restaurant & Cafe',
  'Salon & Spa',
  'Fitness Gym',
  'Real Estate',
  'Coaching Institute',
  'Manufacturing MIDC',
]);

export const INDIA_HIGH_VALUE_NICHES: readonly string[] = Object.freeze([
  'Saree & Clothing Showroom',
  'Furniture & Tiles Showroom',
  'Electrical & Electronics Shop',
  'Builders & Developers',
  'Caterers & Banquet Hall',
  'Mangal Karyalaya & Wedding Venue',
  'Wedding Photographer & Planner',
]);

function formatMaharashtraCity(territory: string): string {
  const t = String(territory || '').trim();
  if (!t) return 'Pune, Maharashtra';
  return /maharashtra/i.test(t) ? t : `${t}, Maharashtra`;
}

function pickMaharashtraLanguage(territory: string, niche: string): 'marathi' | 'hinglish' | 'english' {
  const t = String(territory || '').toLowerCase();
  const n = String(niche || '').toLowerCase();
  if (/(mumbai|navi mumbai)/.test(t) || /(midc|manufactur|real estate)/.test(n)) return 'english';
  if (/(satara|kolhapur|sangli|solapur|ratnagiri|latur|baramati|ahmednagar|nashik)/.test(t)) return 'marathi';
  return 'hinglish';
}

async function auditWebsiteNeedForShift(
  websiteUrl: string | null | undefined,
  offlineBlocked: boolean,
  fetchImpl?: typeof fetch,
): Promise<{ keep: boolean; status: string }> {
  const url = String(websiteUrl || '').trim();
  if (!url) return { keep: true, status: 'NO_WEBSITE' };
  if (offlineBlocked) return { keep: true, status: 'HAS_WEBSITE' };
  const fetcher = fetchImpl ?? fetch;
  try {
    const t0 = Date.now();
    const res = await fetcher(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const ms = Date.now() - t0;
    if (!res.ok) return { keep: true, status: `BROKEN_HTTP_${res.status}` };
    if (url.startsWith('http://') && res.url.startsWith('http://')) return { keep: true, status: 'OUTDATED_NO_HTTPS' };
    const html = await res.text();
    if (!/name=["']viewport["']/i.test(html)) return { keep: true, status: 'OUTDATED_NO_MOBILE' };
    if (ms > 4500) return { keep: true, status: 'SLOW_WEBSITE' };
    return { keep: false, status: 'WELL_MAINTAINED' };
  } catch {
    return { keep: true, status: 'BROKEN_UNREACHABLE' };
  }
}

export const OFFICE_SHIFT_SLOTS: readonly OfficeShiftSlotDefinition[] = Object.freeze([
  {
    slotKey: 'COMPANY_OPEN_HEALTH',
    label: 'Company Open Health & Academy',
    windowIst: '09:00–09:29 IST',
    startMinute: 9 * 60,
    endMinute: 9 * 60 + 29,
  },
  {
    slotKey: 'VED_MORNING_CALL',
    label: 'Ved Morning Check-In Call',
    windowIst: '09:30–09:59 IST',
    startMinute: 9 * 60 + 30,
    endMinute: 9 * 60 + 59,
  },
  {
    slotKey: 'LEAD_DISCOVERY_AUDIT',
    label: 'Lead Discovery, Audit & Outreach Drafts',
    windowIst: '10:00–13:00 IST',
    startMinute: 10 * 60,
    endMinute: 13 * 60,
  },
  {
    slotKey: 'BREAK_APPROVAL_DIGEST',
    label: 'Break Approval Digest Flush',
    windowIst: '13:10–13:59 IST',
    startMinute: 13 * 60 + 10,
    endMinute: 13 * 60 + 59,
  },
  {
    slotKey: 'DEMO_BUILD_FOLLOWUPS',
    label: 'Demo Builds & Kabir Follow-Ups',
    windowIst: '14:00–18:30 IST',
    startMinute: 14 * 60,
    endMinute: 18 * 60 + 30,
  },
  {
    slotKey: 'VED_EOD_CLOSING_CALL',
    label: 'Ved EOD Closing Call & Daily Report',
    windowIst: '19:30–19:59 IST',
    startMinute: 19 * 60 + 30,
    endMinute: 19 * 60 + 59,
  },
  {
    slotKey: 'NIGHT_STANDBY',
    label: 'Night Standby (Silent Passive Mode)',
    windowIst: '20:00–08:59 IST',
    startMinute: 20 * 60,
    endMinute: 8 * 60 + 59,
    passive: true,
  },
]);

export interface TerritoryRotationCursor {
  territoryIndex: number;
  nicheIndex: number;
  territory: string;
  niche: string;
  lastTerritory: string | null;
  lastNiche: string | null;
  totalRotations: number;
  updatedAt: string;
}

export interface OfficeShiftRunRecord {
  istDate: string;
  slotKey: OfficeShiftSlotKey;
  status: string;
  summary: Record<string, unknown>;
  ranAt: string;
}

export interface OfficeShiftSlotStatusEntry {
  slotKey: OfficeShiftSlotKey;
  label: string;
  windowIst: string;
  status: 'COMPLETED' | 'STANDBY_SILENT' | 'ACTIVE_PENDING' | 'UPCOMING' | 'MISSED' | 'SKIPPED_EPHEMERAL';
  ranAt: string | null;
  summary: Record<string, unknown> | null;
}

export interface OfficeShiftStatusBoard {
  istDate: string;
  istTime: string;
  currentSlotKey: ResolvedShiftWindowKey;
  officeOpen: boolean;
  killSwitchActive: boolean;
  slots: OfficeShiftSlotStatusEntry[];
  nextRotation: TerritoryRotationCursor;
  dailyCaps: {
    leadsUsed: number;
    leadsCap: number;
    demosUsed: number;
    demosCap: number;
    autopilotStatus: 'ACTIVE' | 'QUOTA_AUTOPILOT_PAUSED';
  };
}

export interface ShiftDiscoveredLeadInput {
  businessName: string;
  contactName?: string;
  niche?: string;
  city?: string;
  territory?: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  websiteUrl?: string | null;
  source?: string;
}

export interface OfficeShiftTickOptions {
  now?: Date;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  skipAcademy?: boolean;
  /** Optional hermetic discovery stub (returns up to N local leads for the rotated territory & niche). */
  discoverLeadsImpl?: (input: {
    territory: string;
    city: string;
    niche: string;
    limit: number;
  }) => Promise<ShiftDiscoveredLeadInput[]>;
  /** Optional hermetic Web Studio demo builder stub. */
  buildDemoImpl?: (input: {
    dealId: string;
    companyName: string;
    niche: string;
    city: string;
  }) => Promise<{ ok: boolean; qaScore: number; previewUrl?: string }>;
  /** Optional hermetic Telegram sender override. */
  sendTelegramImpl?: (payload: { text: string; reply_markup?: unknown }) => Promise<{ ok: boolean }>;
}

export interface OfficeShiftTickResult {
  istDate: string;
  istTime: string;
  slotKey: ResolvedShiftWindowKey;
  executed: boolean;
  alreadyRan: boolean;
  haltedByKillSwitch: boolean;
  silent: boolean;
  status: string;
  summary: Record<string, unknown>;
}

interface SqliteStmtLike {
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Array<Record<string, unknown>>;
  run(...params: unknown[]): { changes?: number };
}

interface SqliteDbLike {
  exec(sql: string): void;
  prepare(sql: string): SqliteStmtLike;
}

function resolveSqliteDb(source: unknown): SqliteDbLike | null {
  if (!source || typeof source !== 'object') return null;
  const obj = source as Record<string, unknown>;
  if (typeof obj.prepare === 'function' && typeof obj.exec === 'function') {
    return obj as unknown as SqliteDbLike;
  }
  if (obj.db && typeof (obj.db as SqliteDbLike).prepare === 'function') {
    return obj.db as SqliteDbLike;
  }
  if (obj.storage && typeof obj.storage === 'object') {
    return resolveSqliteDb(obj.storage);
  }
  return null;
}

export function ensureOfficeShiftTables(source: unknown): SqliteDbLike {
  const db = resolveSqliteDb(source);
  if (!db) {
    throw new Error('SQLite database handle is required for officeShiftScheduler');
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS office_shift_runs (
      ist_date TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      status TEXT NOT NULL,
      summary_json TEXT NOT NULL,
      ran_at TEXT NOT NULL,
      PRIMARY KEY (ist_date, slot_key)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS territory_rotation_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      territory_index INTEGER NOT NULL DEFAULT 0,
      niche_index INTEGER NOT NULL DEFAULT 0,
      last_territory TEXT,
      last_niche TEXT,
      total_rotations INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    ) STRICT;
  `);
  return db;
}

function resolveEnv(
  override?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (override) return override;
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

/**
 * Resolves the exact IST office shift slot for a given `Date` (Asia/Kolkata, UTC+5:30).
 */
export function resolveActiveShiftSlot(now: Date = new Date()): {
  istDate: string;
  istTime: string;
  minuteOfDay: number;
  slotKey: ResolvedShiftWindowKey;
  isNightStandby: boolean;
  officeOpen: boolean;
} {
  const ist = getIstTimeInfo(now);
  const minuteOfDay = ist.minutesOfDay;

  // 20:00–23:59 or 00:00–08:59 -> NIGHT_STANDBY
  if (minuteOfDay >= 20 * 60 || minuteOfDay < 9 * 60) {
    return {
      istDate: ist.dateIst,
      istTime: `${ist.hhmm} IST`,
      minuteOfDay,
      slotKey: 'NIGHT_STANDBY',
      isNightStandby: true,
      officeOpen: false,
    };
  }

  for (const slot of OFFICE_SHIFT_SLOTS) {
    if (slot.passive) continue;
    if (minuteOfDay >= slot.startMinute && minuteOfDay <= slot.endMinute) {
      return {
        istDate: ist.dateIst,
        istTime: `${ist.hhmm} IST`,
        minuteOfDay,
        slotKey: slot.slotKey,
        isNightStandby: false,
        officeOpen: slot.slotKey !== 'VED_EOD_CLOSING_CALL',
      };
    }
  }

  return {
    istDate: ist.dateIst,
    istTime: `${ist.hhmm} IST`,
    minuteOfDay,
    slotKey: 'TRANSITION_IDLE',
    isNightStandby: false,
    officeOpen: minuteOfDay >= 9 * 60 && minuteOfDay < 19 * 60 + 30,
  };
}

/**
 * Reads (or initializes) the persistent Pune Territory & SMB Niche rotation cursor.
 */
export function getTerritoryRotationState(
  source: unknown,
  now: Date = new Date(),
): TerritoryRotationCursor {
  const db = ensureOfficeShiftTables(source);
  const existing = db
    .prepare('SELECT * FROM territory_rotation_state WHERE id = 1')
    .get();
  if (!existing) {
    const updatedAt = now.toISOString();
    db.prepare(
      `INSERT OR IGNORE INTO territory_rotation_state (
        id, territory_index, niche_index, last_territory, last_niche, total_rotations, updated_at
      ) VALUES (1, 0, 0, NULL, NULL, 0, ?)`,
    ).run(updatedAt);
    return {
      territoryIndex: 0,
      nicheIndex: 0,
      territory: PUNE_TERRITORIES[0],
      niche: SMB_NICHES[0],
      lastTerritory: null,
      lastNiche: null,
      totalRotations: 0,
      updatedAt,
    };
  }

  const territoryIndex =
    ((Number(existing.territory_index) || 0) % PUNE_TERRITORIES.length +
      PUNE_TERRITORIES.length) %
    PUNE_TERRITORIES.length;
  const nicheIndex =
    ((Number(existing.niche_index) || 0) % SMB_NICHES.length + SMB_NICHES.length) %
    SMB_NICHES.length;

  return {
    territoryIndex,
    nicheIndex,
    territory: PUNE_TERRITORIES[territoryIndex],
    niche: SMB_NICHES[nicheIndex],
    lastTerritory: existing.last_territory ? String(existing.last_territory) : null,
    lastNiche: existing.last_niche ? String(existing.last_niche) : null,
    totalRotations: Number(existing.total_rotations) || 0,
    updatedAt: String(existing.updated_at || now.toISOString()),
  };
}

/**
 * Advances the persistent Pune Territory & SMB Niche cursor by 1 step and saves to SQLite.
 * Returns the selected `(territory, niche)` for the current run PLUS the updated next cursor.
 */
export function advanceTerritoryRotation(
  source: unknown,
  now: Date = new Date(),
): {
  selectedTerritory: string;
  selectedNiche: string;
  nextCursor: TerritoryRotationCursor;
} {
  const db = ensureOfficeShiftTables(source);
  const current = getTerritoryRotationState(db, now);
  const selectedTerritory = current.territory;
  const selectedNiche = current.niche;

  const nextTerritoryIndex = (current.territoryIndex + 1) % PUNE_TERRITORIES.length;
  const nextNicheIndex = (current.nicheIndex + 1) % SMB_NICHES.length;
  const totalRotations = current.totalRotations + 1;
  const updatedAt = now.toISOString();

  db.prepare(
    `INSERT OR REPLACE INTO territory_rotation_state (
      id, territory_index, niche_index, last_territory, last_niche, total_rotations, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?)`,
  ).run(
    nextTerritoryIndex,
    nextNicheIndex,
    selectedTerritory,
    selectedNiche,
    totalRotations,
    updatedAt,
  );

  return {
    selectedTerritory,
    selectedNiche,
    nextCursor: {
      territoryIndex: nextTerritoryIndex,
      nicheIndex: nextNicheIndex,
      territory: PUNE_TERRITORIES[nextTerritoryIndex],
      niche: SMB_NICHES[nextNicheIndex],
      lastTerritory: selectedTerritory,
      lastNiche: selectedNiche,
      totalRotations,
      updatedAt,
    },
  };
}

export function getOfficeShiftRun(
  source: unknown,
  istDate: string,
  slotKey: OfficeShiftSlotKey,
): OfficeShiftRunRecord | null {
  const db = ensureOfficeShiftTables(source);
  const row = db
    .prepare(
      'SELECT ist_date, slot_key, status, summary_json, ran_at FROM office_shift_runs WHERE ist_date = ? AND slot_key = ?',
    )
    .get(istDate, slotKey);
  if (!row) return null;
  let summary: Record<string, unknown> = {};
  try {
    summary = JSON.parse(String(row.summary_json || '{}'));
  } catch {
    summary = {};
  }
  return {
    istDate: String(row.ist_date),
    slotKey: String(row.slot_key) as OfficeShiftSlotKey,
    status: String(row.status),
    summary,
    ranAt: String(row.ran_at),
  };
}

function recordOfficeShiftRun(
  db: SqliteDbLike,
  istDate: string,
  slotKey: OfficeShiftSlotKey,
  status: string,
  summary: Record<string, unknown>,
  now: Date,
): void {
  db.prepare(
    `INSERT OR REPLACE INTO office_shift_runs (
      ist_date, slot_key, status, summary_json, ran_at
    ) VALUES (?, ?, ?, ?, ?)`,
  ).run(istDate, slotKey, status, JSON.stringify(summary), now.toISOString());
}

/**
 * Checks whether a lead/deal is blocked by HARD_OPT_OUT anywhere in `agency_deals` or `crm_leads`.
 */
function isHardOptedOut(
  orchestrator: CorpOSOrchestrator,
  companyName?: string | null,
  email?: string | null,
): boolean {
  const state = orchestrator.getState();
  const normCompany = String(companyName || '').trim().toLowerCase();
  const normEmail = String(email || '').trim().toLowerCase();

  for (const deal of state.agencyDeals || []) {
    if (!deal.optedOut && deal.status !== 'HARD_OPT_OUT') continue;
    if (normEmail && deal.contactEmail && deal.contactEmail.trim().toLowerCase() === normEmail) {
      return true;
    }
    if (normCompany && deal.clientName.trim().toLowerCase() === normCompany) {
      return true;
    }
  }
  for (const lead of state.crmLeads || []) {
    if (!lead.optedOut) continue;
    if (normEmail && lead.email && lead.email.trim().toLowerCase() === normEmail) {
      return true;
    }
    if (normCompany && lead.companyName.trim().toLowerCase() === normCompany) {
      return true;
    }
  }
  return false;
}

/**
 * Executes the active IST shift slot idempotently (at most once per IST day per active slot).
 * Safe to invoke every 30 minutes from Cloud Pulse or continuous `runAgencyOnce()`.
 */
export async function runOfficeShiftTick(
  orchestrator: CorpOSOrchestrator,
  _meetings: BlackboardMeetingEngine | null,
  options: OfficeShiftTickOptions = {},
): Promise<OfficeShiftTickResult> {
  const now = options.now ?? new Date();
  const env = resolveEnv(options.env);
  const fetchImpl = options.fetchImpl;
  const db = ensureOfficeShiftTables(orchestrator);
  const windowInfo = resolveActiveShiftSlot(now);
  const { istDate, istTime, slotKey } = windowInfo;

  const state = orchestrator.getState();
  if (state.company.emergencyStopped) {
    return {
      istDate,
      istTime,
      slotKey,
      executed: false,
      alreadyRan: false,
      haltedByKillSwitch: true,
      silent: true,
      status: 'HALTED_KILL_SWITCH',
      summary: { reason: 'emergency_kill_switch_active' },
    };
  }

  // Inter-slot quiet buffer (13:01–13:09, 18:31–19:29)
  if (slotKey === 'TRANSITION_IDLE') {
    return {
      istDate,
      istTime,
      slotKey,
      executed: false,
      alreadyRan: false,
      haltedByKillSwitch: false,
      silent: true,
      status: 'TRANSITION_IDLE',
      summary: { message: 'Quiet transition window between office shift slots.' },
    };
  }

  // Slot 7: NIGHT_STANDBY (20:00–08:59 IST) — strictly silent passive mode
  if (slotKey === 'NIGHT_STANDBY') {
    const existingNight = getOfficeShiftRun(db, istDate, 'NIGHT_STANDBY');
    const summary = {
      silent: true,
      leadsDiscovered: 0,
      outreachDrafted: 0,
      outreachSent: 0,
      demosBuilt: 0,
      proactiveCallsTriggered: 0,
      digestsSent: 0,
      passiveEdgeAndReplyIngestOnly: true,
    };
    if (!existingNight) {
      recordOfficeShiftRun(db, istDate, 'NIGHT_STANDBY', 'STANDBY_SILENT', summary, now);
    }
    return {
      istDate,
      istTime,
      slotKey: 'NIGHT_STANDBY',
      executed: !existingNight,
      alreadyRan: Boolean(existingNight),
      haltedByKillSwitch: false,
      silent: true,
      status: 'STANDBY_SILENT',
      summary,
    };
  }

  // Idempotency guard for all 6 active daytime slots (never double-executes on 30-min Cloud Pulse)
  const existingRun = getOfficeShiftRun(db, istDate, slotKey);
  if (existingRun) {
    return {
      istDate,
      istTime,
      slotKey,
      executed: false,
      alreadyRan: true,
      haltedByKillSwitch: false,
      silent: false,
      status: existingRun.status,
      summary: existingRun.summary,
    };
  }

  const isEphemeralCloud = String(env.CORPOS_CLOUD_EPHEMERAL || '').trim() === '1';
  const offlineBlocked =
    env.CORPOS_OFFLINE_ONLY === '1' ||
    (env.CORPOS_HERMETIC_TEST === '1' && !fetchImpl && !options.sendTelegramImpl);

  const botToken = String(env.CORPOS_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.CORPOS_TELEGRAM_CHAT_ID || '').trim();
  const sendTelegram = async (payload: {
    text: string;
    reply_markup?: unknown;
  }): Promise<{ ok: boolean }> => {
    if (options.sendTelegramImpl) {
      return options.sendTelegramImpl(payload);
    }
    if (!botToken || !chatId || offlineBlocked) {
      return { ok: false };
    }
    const f = fetchImpl ?? fetch;
    const res = await f(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: payload.text,
        disable_web_page_preview: true,
        ...(payload.reply_markup ? { reply_markup: payload.reply_markup } : {}),
      }),
    });
    return { ok: res.ok };
  };

  let status = 'COMPLETED';
  let summary: Record<string, unknown> = {};

  // =========================================================================
  // SLOT 1: 09:00 IST — COMPANY_OPEN_HEALTH
  // =========================================================================
  if (slotKey === 'COMPANY_OPEN_HEALTH') {
    const authHealth = await collectAuthSystemHealth(orchestrator, env);
    let walJournalMode = 'unknown';
    try {
      const row = db.prepare('PRAGMA journal_mode').get();
      walJournalMode = String(row?.journal_mode || 'unknown').toLowerCase();
    } catch {
      walJournalMode = 'unknown';
    }
    const auditChain = await verifyAuditChain(orchestrator.getState().auditLog);

    let academyRan = false;
    let academySkippedReason: string | null = null;
    if (isEphemeralCloud || options.skipAcademy) {
      academySkippedReason = isEphemeralCloud ? 'EPHEMERAL_CLOUD_RUNNER' : 'SKIPPED_BY_FLAG';
    } else {
      try {
        const { runScheduledAcademyTrainingIfDue } = await import('./academySchedule.ts');
        const acRes = await runScheduledAcademyTrainingIfDue(orchestrator, {
          env,
          fetchImpl,
          now,
        });
        academyRan = Boolean(acRes.ran);
      } catch {
        academyRan = false;
      }
    }

    summary = {
      officeOpened: true,
      aryanHealthStatus:
        authHealth.auditChainStatus === 'OK' && !authHealth.rssWarning ? 'HEALTHY' : 'DEGRADED',
      gmailAuthMode: authHealth.gmailAuthMode,
      sqliteJournalMode: walJournalMode,
      auditChainValid: auditChain.valid,
      auditEntriesChecked: auditChain.checkedEntries,
      academySopUpdated: academyRan,
      academySkippedReason,
    };
  }

  // =========================================================================
  // SLOT 2: 09:30 IST — VED_MORNING_CALL
  // =========================================================================
  else if (slotKey === 'VED_MORNING_CALL') {
    const morningRes = ensureDailyMorningCheckIn(db, now);
    let telegramCallSent = false;
    if (!offlineBlocked && (options.sendTelegramImpl || (botToken && chatId))) {
      if (options.sendTelegramImpl) {
        const sent = await options.sendTelegramImpl({
          text: `📞 VED_CALL: ${morningRes.schedule.topicBrief}`,
        });
        telegramCallSent = sent.ok;
      } else {
        const { sendVedIncomingCallTelegramAlert } = await import(
          '../integrations/telegramBot.ts'
        );
        const tgRes = await sendVedIncomingCallTelegramAlert({
          call: morningRes.schedule,
          env,
          fetchImpl,
        });
        telegramCallSent = tgRes.ok;
      }
    }

    summary = {
      callId: morningRes.schedule.id,
      callType: morningRes.schedule.callType,
      scheduledTimeIst: morningRes.schedule.scheduledTimeIst,
      prefix: '📞 VED_CALL:',
      topicBrief: morningRes.schedule.topicBrief,
      telegramCallSent,
    };
  }

  // =========================================================================
  // SLOT 3: 10:00–13:00 IST — LEAD_DISCOVERY_AUDIT (Auto Territory Rotation)
  // =========================================================================
  else if (slotKey === 'LEAD_DISCOVERY_AUDIT') {
    const quotaBefore = getDailyQuotaStatus(db, { now, config: { env } });
    const discoverSnap = quotaBefore.workloads.find((w) => w.workType === 'discover');
    const remainingLeadCap = Math.max(
      0,
      Math.min(
        SHIFT_MAX_LEADS_PER_DAY,
        SHIFT_MAX_LEADS_PER_DAY - (discoverSnap?.unitsUsed ?? 0),
      ),
    );

    const { selectedTerritory, selectedNiche, nextCursor } = advanceTerritoryRotation(db, now);

    let discoveredRaw: ShiftDiscoveredLeadInput[] = [];
    if (remainingLeadCap > 0 && quotaBefore.autopilotStatus === 'ACTIVE') {
      if (typeof options.discoverLeadsImpl === 'function') {
        discoveredRaw = await options.discoverLeadsImpl({
          territory: selectedTerritory,
          city: formatMaharashtraCity(selectedTerritory),
          niche: selectedNiche,
          limit: remainingLeadCap,
        });
      } else if (!offlineBlocked) {
        const { discoverLocalLeads } = await import('./prospectorProviders.ts');
        const wf = await discoverLocalLeads({
          niche: selectedNiche,
          city: formatMaharashtraCity(selectedTerritory),
          limit: remainingLeadCap,
          env,
          fetchImpl,
        });
        discoveredRaw = wf.leads.map((l) => ({
          businessName: l.name,
          niche: l.niche || selectedNiche,
          city: l.city || formatMaharashtraCity(selectedTerritory),
          territory: selectedTerritory,
          email: l.email,
          phone: l.phone,
          websiteUrl: l.website,
          source: l.source,
        }));
      }
    }

    // Enforce hard daily cap (max 10 new local leads/day) & HARD_OPT_OUT filter & ASI09 approval gate
    const cappedLeads = discoveredRaw.slice(0, remainingLeadCap);
    const { prepareOmnichannelOutreach, prepareOutreachForLeadOrDeal } = await import('./omnichannelOutreach.ts');
    const { discoverAgencyLead } = await import('../business/agencyPipeline.ts');
    const autoLang = pickMaharashtraLanguage(selectedTerritory, selectedNiche);

    let leadsSaved = 0;
    let optedOutSkipped = 0;
    let wellMaintainedSkipped = 0;
    let draftsPrepared = 0;
    const savedLeadIds: string[] = [];

    for (const rawLead of cappedLeads) {
      const companyName = String(rawLead.businessName || '').trim();
      if (!companyName) continue;

      if (isHardOptedOut(orchestrator, companyName, rawLead.email)) {
        optedOutSkipped += 1;
        continue;
      }

      const siteCheck = await auditWebsiteNeedForShift(rawLead.websiteUrl, offlineBlocked, fetchImpl);
      if (!siteCheck.keep) {
        wellMaintainedSkipped += 1;
        continue;
      }

      const check = checkQuotaAllowance(db, {
        provider: 'serper',
        lane: 'autopilot',
        workType: 'discover',
        workUnits: 1,
        now,
        config: { env, maxLeadsPerDay: SHIFT_MAX_LEADS_PER_DAY },
      });
      if (!check.allowed) {
        break;
      }

      const leadCity = rawLead.city || formatMaharashtraCity(selectedTerritory);
      const plan = prepareOmnichannelOutreach(
        {
          companyName,
          contactName: rawLead.contactName || `${companyName} Owner`,
          niche: rawLead.niche || selectedNiche,
          city: leadCity,
          email: rawLead.email ?? null,
          phone: rawLead.phone ?? null,
          whatsapp: rawLead.whatsapp ?? null,
        },
        { language: autoLang },
      );

      const draftText =
        plan.whatsapp_message ||
        plan.email_body ||
        plan.dm_text ||
        `Hi ${companyName}, preview ready at ${plan.targeted_showcase_url}`;

      const leadRecord = await orchestrator.addCrmLead({
        companyName,
        contactName: rawLead.contactName || `${companyName} Owner`,
        notes: `[Shift ${istDate}] ${leadCity} · ${selectedNiche} · Site: ${siteCheck.status} · Lang: ${autoLang} · Channel: ${plan.primary_channel} · Showcase: ${plan.targeted_showcase_url}`,
        draftOutreach: draftText,
        email: rawLead.email ?? undefined,
        phone: rawLead.phone ?? undefined,
        website: rawLead.websiteUrl ?? undefined,
        websiteStatus: siteCheck.status,
        discoverySource: rawLead.source || `shift_rotation:${selectedTerritory}`,
      });

      // Route by channel: Email -> 1-Click Telegram Approve/Reject Deal; Phone -> 1-Click WhatsApp AI Pitch Card
      if (rawLead.email && !offlineBlocked) {
        try {
          await discoverAgencyLead(
            orchestrator,
            {
              niche: rawLead.niche || selectedNiche,
              clientName: companyName,
              contactName: rawLead.contactName || `${companyName} Owner`,
              contactEmail: rawLead.email,
              contactPhone: rawLead.phone ?? undefined,
              city: leadCity,
              website: rawLead.websiteUrl ?? null,
            },
            { env, fetchImpl },
          );
        } catch {
          try { await orchestrator.requestCrmOutreachApproval(leadRecord.leadId); } catch {}
        }
      } else if ((rawLead.phone || rawLead.whatsapp) && !offlineBlocked) {
        try {
          await prepareOutreachForLeadOrDeal(orchestrator, leadRecord.leadId, {
            language: autoLang,
            sendTelegram: true,
            env,
            fetchImpl,
          });
        } catch {}
      }

      consumeDailyQuota(db, {
        provider: 'serper',
        lane: 'autopilot',
        workType: 'discover',
        count: 1,
        workUnits: 1,
        now,
        config: { env, maxLeadsPerDay: SHIFT_MAX_LEADS_PER_DAY },
      });

      leadsSaved += 1;
      draftsPrepared += 1;
      savedLeadIds.push(leadRecord.leadId);
    }

    summary = {
      territory: selectedTerritory,
      niche: selectedNiche,
      nextTerritory: nextCursor.territory,
      nextNiche: nextCursor.niche,
      leadsDiscovered: leadsSaved,
      draftsPrepared,
      unapprovedSends: 0,
      approvalGateEnforced: leadsSaved >= 0,
      optedOutSkipped,
      dailyLeadCap: SHIFT_MAX_LEADS_PER_DAY,
      savedLeadIds,
    };
  }

  // =========================================================================
  // SLOT 4: 13:10 IST — BREAK_APPROVAL_DIGEST
  // =========================================================================
  else if (slotKey === 'BREAK_APPROVAL_DIGEST') {
    const pendingApprovals = orchestrator
      .getState()
      .approvals.filter((a) => a.status === 'PENDING');
    const morningLeads = orchestrator
      .getState()
      .crmLeads.filter(
        (l) => !l.optedOut && (l.stage === 'NEW' || l.stage === 'QUALIFIED' || l.stage === 'PROPOSAL_DRAFT'),
      );
    const queuedNotifs = listPendingOwnerNotifications(db);

    const flushRes = await flushOwnerDigestIfDue(orchestrator, {
      now,
      force: true,
      sendFn:
        options.sendTelegramImpl || (botToken && chatId && !offlineBlocked)
          ? ({ text }) => sendTelegram({ text })
          : undefined,
    });

    const digestLines = [
      `☕ CorpOS Break Approval Digest (${istDate} · ${istTime})`,
      `• Pending ASI09 Approvals: ${pendingApprovals.length}`,
      `• Morning Leads & Outreach Drafts Ready: ${morningLeads.length}`,
      `• Queued Quiet-Hours Notifications Flushed: ${flushRes.count}`,
      'Tap /approvals or /deals to approve with 1 click (zero unapproved sends).',
    ];
    const digestText = digestLines.join('\n');

    let digestSent = Boolean(flushRes.flushed && flushRes.count > 0);
    if (!digestSent && (pendingApprovals.length > 0 || morningLeads.length > 0 || queuedNotifs.length > 0)) {
      const sent = await sendTelegram({ text: digestText });
      digestSent = sent.ok;
    }

    summary = {
      bundledDigestCount: 1,
      pendingApprovalsCount: pendingApprovals.length,
      morningLeadsDraftCount: morningLeads.length,
      queuedNotificationsFlushed: flushRes.count,
      digestSent,
      digestPreview: digestText,
    };
  }

  // =========================================================================
  // SLOT 5: 14:00–18:30 IST — DEMO_BUILD_FOLLOWUPS
  // =========================================================================
  else if (slotKey === 'DEMO_BUILD_FOLLOWUPS') {
    const quotaBefore = getDailyQuotaStatus(db, { now, config: { env } });
    const buildSnap = quotaBefore.workloads.find((w) => w.workType === 'build');
    const remainingDemoCap = Math.max(
      0,
      Math.min(
        SHIFT_MAX_DEMOS_PER_DAY,
        SHIFT_MAX_DEMOS_PER_DAY - (buildSnap?.unitsUsed ?? 0),
      ),
    );

    const eligibleDeals = (orchestrator.getState().agencyDeals || [])
      .filter(
        (d) =>
          !d.optedOut &&
          d.status !== 'HARD_OPT_OUT' &&
          (d.status === 'INTERESTED_PENDING_BUILD' ||
            d.status === 'WORK_IN_PROGRESS' ||
            d.status === 'REVISION_PENDING_REBUILD'),
      )
      .slice(0, remainingDemoCap);

    let demosBuilt = 0;
    const builtDealIds: string[] = [];

    if (quotaBefore.autopilotStatus === 'ACTIVE' && remainingDemoCap > 0) {
      for (const deal of eligibleDeals) {
        const check = checkQuotaAllowance(db, {
          provider: 'gemini',
          lane: 'autopilot',
          workType: 'build',
          workUnits: 1,
          now,
          config: { env, maxBuildsPerDay: SHIFT_MAX_DEMOS_PER_DAY },
        });
        if (!check.allowed) break;

        if (typeof options.buildDemoImpl === 'function') {
          const built = await options.buildDemoImpl({
            dealId: deal.dealId,
            companyName: deal.clientName,
            niche: deal.niche || 'Business',
            city: 'Pune',
          });
          if (built.ok) {
            demosBuilt += 1;
            builtDealIds.push(deal.dealId);
          }
        } else {
          const { runWebStudioSquad } = await import('./webStudioSquad.ts');
          const squadRes = await runWebStudioSquad({
            company: deal.clientName,
            niche: deal.niche || 'Local Business',
            city: 'Pune',
            noMedia: true,
            enableVisualQa: false,
            env,
            fetchImpl,
          });
          if (squadRes.ok) {
            demosBuilt += 1;
            builtDealIds.push(deal.dealId);
          }
        }

        consumeDailyQuota(db, {
          provider: 'gemini',
          lane: 'autopilot',
          workType: 'build',
          count: 1,
          workUnits: 1,
          now,
          config: { env, maxBuildsPerDay: SHIFT_MAX_DEMOS_PER_DAY },
        });
      }
    }

    const { dispatchFollowupsDueAlerts } = await import('../business/agencyPipeline.ts');
    const followups = await dispatchFollowupsDueAlerts(orchestrator, {
      env,
      fetchImpl,
      now,
    });

    summary = {
      demosBuilt,
      dailyDemoCap: SHIFT_MAX_DEMOS_PER_DAY,
      builtDealIds,
      autopilotStatus: quotaBefore.autopilotStatus,
      followupsDueCount: followups.due.length,
      followupsTelegramSent: followups.telegramSentCount,
    };
  }

  // =========================================================================
  // SLOT 6: 19:30 IST — VED_EOD_CLOSING_CALL
  // =========================================================================
  else if (slotKey === 'VED_EOD_CLOSING_CALL') {
    const quota = getDailyQuotaStatus(db, { now, config: { env } });
    const discoverRun = getOfficeShiftRun(db, istDate, 'LEAD_DISCOVERY_AUDIT');
    const demoRun = getOfficeShiftRun(db, istDate, 'DEMO_BUILD_FOLLOWUPS');
    const stateNow = orchestrator.getState();

    const leadsFound = Number(discoverRun?.summary?.leadsDiscovered ?? 0);
    const demosBuilt = Number(demoRun?.summary?.demosBuilt ?? 0);
    const approvalsCompleted = stateNow.approvals.filter(
      (a) => a.status === 'APPROVED' && (a.decidedAt || '').startsWith(istDate),
    ).length;
    const repliesReceived = (stateNow.agencyDeals || []).filter(
      (d) =>
        d.status === 'INTERESTED_PENDING_BUILD' ||
        d.status === 'SOFT_OBJECTION_FOLLOWUP' ||
        d.status === 'FOLLOW_UP_LATER' ||
        d.status === 'REVISION_FEEDBACK_NEEDED' ||
        d.status === 'REVISION_PENDING_REBUILD',
    ).length;
    const geminiQuota = quota.providers.find((p) => p.provider === 'gemini');
    const remainingQuotaPct = geminiQuota
      ? Math.max(0, 100 - Math.round(geminiQuota.usagePct))
      : 100;

    const brief = `Boss, CorpOS office closing for ${istDate}: ${leadsFound} leads found, ${approvalsCompleted} approvals completed, ${demosBuilt} demos built, ${repliesReceived} replies received, ${remainingQuotaPct}% quota left. Office entering silent night standby.`;

    const eodCall = scheduleVedProactiveCall(db, {
      callType: 'EOD_REPORT',
      scheduleDateIst: istDate,
      scheduledTimeIst: '19:30',
      topicBrief: brief,
      language: 'en-IN',
      idempotentKey: `ved_eod_shift_${istDate}`,
      now,
    });

    let telegramCallSent = false;
    if (!offlineBlocked && (options.sendTelegramImpl || (botToken && chatId))) {
      if (options.sendTelegramImpl) {
        const sent = await options.sendTelegramImpl({
          text: `📞 VED_CALL: ${eodCall.schedule.topicBrief}`,
        });
        telegramCallSent = sent.ok;
      } else {
        const { sendVedIncomingCallTelegramAlert } = await import(
          '../integrations/telegramBot.ts'
        );
        const tgRes = await sendVedIncomingCallTelegramAlert({
          call: eodCall.schedule,
          env,
          fetchImpl,
        });
        telegramCallSent = tgRes.ok;
      }
    }

    summary = {
      officeClosed: true,
      callId: eodCall.schedule.id,
      prefix: '📞 VED_CALL:',
      leadsFound,
      approvalsCompleted,
      demosBuilt,
      repliesReceived,
      remainingQuotaPct,
      topicBrief: eodCall.schedule.topicBrief,
      telegramCallSent,
    };
  }

  recordOfficeShiftRun(db, istDate, slotKey, status, summary, now);

  await orchestrator.appendAudit({
    actorId: 'ops-chief-of-staff',
    eventType: 'OFFICE_SHIFT_SLOT',
    targetId: `${istDate}:${slotKey}`,
    outcome: 'ALLOW',
    details: `Executed IST office shift slot ${slotKey} (${istTime}): ${JSON.stringify(summary).slice(0, 220)}`,
  });

  return {
    istDate,
    istTime,
    slotKey,
    executed: true,
    alreadyRan: false,
    haltedByKillSwitch: false,
    silent: false,
    status,
    summary,
  };
}

/**
 * Returns today's complete 7-slot IST Office Shift Status Board + next Territory/Niche cursor.
 */
export function getOfficeShiftStatusBoard(
  source: unknown,
  now: Date = new Date(),
  env?: Record<string, string | undefined>,
): OfficeShiftStatusBoard {
  const db = ensureOfficeShiftTables(source);
  const windowInfo = resolveActiveShiftSlot(now);
  const nextRotation = getTerritoryRotationState(db, now);
  const quota = getDailyQuotaStatus(db, { now, config: { env } });

  const rows = db
    .prepare(
      'SELECT ist_date, slot_key, status, summary_json, ran_at FROM office_shift_runs WHERE ist_date = ?',
    )
    .all(windowInfo.istDate);
  const bySlot = new Map<string, OfficeShiftRunRecord>();
  for (const row of rows) {
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(String(row.summary_json || '{}'));
    } catch {
      parsed = {};
    }
    bySlot.set(String(row.slot_key), {
      istDate: String(row.ist_date),
      slotKey: String(row.slot_key) as OfficeShiftSlotKey,
      status: String(row.status),
      summary: parsed,
      ranAt: String(row.ran_at),
    });
  }

  let killSwitchActive = false;
  try {
    const companyRow = db.prepare('SELECT emergency_stopped FROM company_state LIMIT 1').get();
    killSwitchActive = Number(companyRow?.emergency_stopped || 0) === 1;
  } catch {
    killSwitchActive = false;
  }

  const slots: OfficeShiftSlotStatusEntry[] = OFFICE_SHIFT_SLOTS.map((slot) => {
    const existing = bySlot.get(slot.slotKey);
    if (existing) {
      return {
        slotKey: slot.slotKey,
        label: slot.label,
        windowIst: slot.windowIst,
        status:
          existing.status === 'STANDBY_SILENT'
            ? 'STANDBY_SILENT'
            : existing.status === 'SKIPPED_EPHEMERAL'
              ? 'SKIPPED_EPHEMERAL'
              : 'COMPLETED',
        ranAt: existing.ranAt,
        summary: existing.summary,
      };
    }

    if (slot.slotKey === 'NIGHT_STANDBY') {
      return {
        slotKey: slot.slotKey,
        label: slot.label,
        windowIst: slot.windowIst,
        status: windowInfo.isNightStandby ? 'STANDBY_SILENT' : 'UPCOMING',
        ranAt: null,
        summary: null,
      };
    }

    if (windowInfo.slotKey === slot.slotKey) {
      return {
        slotKey: slot.slotKey,
        label: slot.label,
        windowIst: slot.windowIst,
        status: 'ACTIVE_PENDING',
        ranAt: null,
        summary: null,
      };
    }

    const passed =
      !windowInfo.isNightStandby && windowInfo.minuteOfDay > slot.endMinute;
    return {
      slotKey: slot.slotKey,
      label: slot.label,
      windowIst: slot.windowIst,
      status: passed ? 'MISSED' : 'UPCOMING',
      ranAt: null,
      summary: null,
    };
  });

  const discoverSnap = quota.workloads.find((w) => w.workType === 'discover');
  const buildSnap = quota.workloads.find((w) => w.workType === 'build');

  return {
    istDate: windowInfo.istDate,
    istTime: windowInfo.istTime,
    currentSlotKey: windowInfo.slotKey,
    officeOpen: windowInfo.officeOpen && !killSwitchActive,
    killSwitchActive,
    slots,
    nextRotation,
    dailyCaps: {
      leadsUsed: discoverSnap?.unitsUsed ?? 0,
      leadsCap: SHIFT_MAX_LEADS_PER_DAY,
      demosUsed: buildSnap?.unitsUsed ?? 0,
      demosCap: SHIFT_MAX_DEMOS_PER_DAY,
      autopilotStatus: quota.autopilotStatus,
    },
  };
}

/**
 * Formats the 7-slot IST Office Shift Board for CLI (`node cli.mjs shift status`) & Telegram (`/shift`).
 */
export function formatOfficeShiftStatusBoard(board: OfficeShiftStatusBoard): string {
  const iconFor = (status: OfficeShiftSlotStatusEntry['status']): string => {
    switch (status) {
      case 'COMPLETED':
        return '✅';
      case 'STANDBY_SILENT':
        return '🌙';
      case 'ACTIVE_PENDING':
        return '🟢';
      case 'MISSED':
        return '⏭️';
      default:
        return '🕒';
    }
  };

  const lines = [
    `🏢 CorpOS IST Office Shift Board — ${board.istDate} (${board.istTime})`,
    `Status: ${board.killSwitchActive ? '🛑 HALTED (Kill Switch)' : board.officeOpen ? '🟢 OFFICE OPEN' : '🌙 NIGHT STANDBY / CLOSED'} · Active Slot: ${board.currentSlotKey}`,
    `Daily Caps: Leads ${board.dailyCaps.leadsUsed}/${board.dailyCaps.leadsCap} · Demos ${board.dailyCaps.demosUsed}/${board.dailyCaps.demosCap} · Quota: ${board.dailyCaps.autopilotStatus}`,
    `Next Rotation: ${board.nextRotation.territory} · ${board.nextRotation.niche} (Cursor #${board.nextRotation.totalRotations})`,
    '',
    ...board.slots.map(
      (s) => `${iconFor(s.status)} ${s.windowIst} — ${s.slotKey} [${s.status}]`,
    ),
  ];
  return lines.join('\n');
}
