/**
 * CorpOS Part 24 (§1) — Vedika Exact IST Callback Memory, 9:30 AM Morning Check-In & Executive Brief Engine
 * (`src/agency/vedCallScheduler.ts`)
 *
 * Pure Node.js ESM built-ins only (zero external npm dependencies, 100% hermetic):
 *   - Persists schedules & do-not-call blocks in STRICT SQLite table `ved_call_schedules`
 *   - Parses natural Marathi / Hindi / Hinglish / English voice time rules deterministically
 *     (e.g., "11:30 ला कॉल करू नको, 12:25 ला कॉल कर" and "आज 10 ते 4 कॉलेज आहे, 5 नंतर कॉल कर")
 *   - Syncs quiet windows directly with `src/core/ownerSchedule.ts`
 *   - Idempotent 09:30 IST Daily Morning Check-In
 *   - Executive Brief Generator strictly capped at <= 3 spoken sentences and <= 45 words
 *   - Busy / Cut handling -> `BUSY_DEFERRED` (`PENDING_CEO_CALLBACK`) resurfaced at next free IST window
 */

import { generateId } from '../core/crypto.ts';
import {
  evaluateOwnerAvailability,
  formatMinutesToHhmm,
  getIstTimeInfo,
  getOwnerDailySchedule,
  parseTimeToMinutes,
  scrubSensitiveText,
  setOwnerDailySchedule,
  validateTimeWindow,
} from '../core/ownerSchedule.ts';
import { detectVedSpokenLanguage, type VedSpokenLanguage } from './vedVoice.ts';

export type VedCallType =
  | 'MORNING_CHECKIN'
  | 'EXACT_CALLBACK'
  | 'URGENT_ALERT'
  | 'EOD_REPORT';

export type VedCallStatus =
  | 'PENDING'
  | 'RINGING'
  | 'ANSWERED'
  | 'BUSY_DEFERRED'
  | 'COMPLETED';

export interface VedCallScheduleRecord {
  id: string;
  scheduleDateIst: string;
  callType: VedCallType;
  scheduledTimeIst: string;
  doNotCallBlocks: string[];
  topicBrief: string;
  status: VedCallStatus;
  createdAt: string;
}

export interface ParsedVoiceCallRule {
  matched: boolean;
  language: VedSpokenLanguage;
  scheduleDateIst: string;
  doNotCallBlocks: string[];
  ownerBusyWindows: string[];
  callbackTimeIst: string | null;
  reason: string;
}

export interface AppliedVoiceCallRuleResult {
  applied: boolean;
  parsed: ParsedVoiceCallRule;
  schedule: VedCallScheduleRecord | null;
  replyText: string;
}

export interface ExecutiveBriefInput {
  rawBrief: string;
  language?: VedSpokenLanguage;
  callType?: VedCallType;
  decisionPrompt?: boolean;
}

export interface ExecutiveBriefResult {
  brief: string;
  wordCount: number;
  sentenceCount: number;
  truncated: boolean;
}

export interface EvaluateDueVedCallsOptions {
  now?: Date;
  ensureMorningCheckIn?: boolean;
  onRing?: (call: VedCallScheduleRecord) => Promise<void> | void;
}

export interface EvaluateDueVedCallsResult {
  dateIst: string;
  hhmm: string;
  blocked: boolean;
  blockReason: string | null;
  triggeredCall: VedCallScheduleRecord | null;
  pendingCount: number;
  busyDeferredCount: number;
}

export interface DeferVedCallResult {
  ok: boolean;
  pendingStatus: 'PENDING_CEO_CALLBACK';
  call: VedCallScheduleRecord | null;
  nextCallTimeIst: string | null;
  replyText: string;
}

export interface AcceptVedCallResult {
  ok: boolean;
  call: VedCallScheduleRecord | null;
  replyText: string;
  spokenLanguage: VedSpokenLanguage;
  openLiveListening: boolean;
}

export const MORNING_CHECKIN_TIME_IST = '09:30';
export const MORNING_CHECKIN_PROMPT_MR =
  'गुड मॉर्निंग बॉस, आज कॉलेज आहे का आणि किती वाजेपर्यंत डिस्टर्ब करायचं नाही?';
export const MAX_EXECUTIVE_BRIEF_WORDS = 45;
export const MAX_EXECUTIVE_BRIEF_SENTENCES = 3;

const DEFAULT_POINT_BLOCK_DURATION_MIN = 15;

interface RawSqliteHandle {
  exec(sql: string): void;
  prepare(sql: string): {
    get(...params: unknown[]): Record<string, unknown> | undefined;
    all(...params: unknown[]): Array<Record<string, unknown>>;
    run(...params: unknown[]): { changes?: number };
  };
}

function resolveSqliteDb(dbOrOrchestrator: unknown): RawSqliteHandle {
  const candidate = dbOrOrchestrator as Record<string, unknown> | null | undefined;
  if (!candidate || typeof candidate !== 'object') {
    throw new Error('vedCallScheduler requires a valid SQLite storage adapter or orchestrator.');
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
    throw new Error('vedCallScheduler requires a SQLite-backed database handle.');
  }

  rawDb.exec(`
    CREATE TABLE IF NOT EXISTS ved_call_schedules (
      id TEXT PRIMARY KEY,
      schedule_date_ist TEXT NOT NULL,
      call_type TEXT NOT NULL CHECK (call_type IN ('MORNING_CHECKIN', 'EXACT_CALLBACK', 'URGENT_ALERT', 'EOD_REPORT')),
      scheduled_time_ist TEXT NOT NULL,
      do_not_call_blocks_json TEXT NOT NULL DEFAULT '[]',
      topic_brief TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('PENDING', 'RINGING', 'ANSWERED', 'BUSY_DEFERRED', 'COMPLETED')),
      created_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS idx_ved_call_schedules_date_status
      ON ved_call_schedules(schedule_date_ist, status, scheduled_time_ist);
  `);

  return rawDb;
}

function hydrateCallRow(row: Record<string, unknown>): VedCallScheduleRecord {
  let blocks: string[] = [];
  try {
    const parsed = JSON.parse(String(row.do_not_call_blocks_json || '[]'));
    if (Array.isArray(parsed)) {
      blocks = parsed.map((b) => String(b).trim()).filter(Boolean);
    }
  } catch {
    blocks = [];
  }
  return {
    id: String(row.id),
    scheduleDateIst: String(row.schedule_date_ist),
    callType: String(row.call_type) as VedCallType,
    scheduledTimeIst: String(row.scheduled_time_ist),
    doNotCallBlocks: blocks,
    topicBrief: String(row.topic_brief),
    status: String(row.status) as VedCallStatus,
    createdAt: String(row.created_at),
  };
}

function normalizeDevanagariDigits(text: string): string {
  const map: Record<string, string> = {
    '०': '0',
    '१': '1',
    '२': '2',
    '३': '3',
    '४': '4',
    '५': '5',
    '६': '6',
    '७': '7',
    '८': '8',
    '९': '9',
  };
  return String(text || '').replace(/[०-९]/g, (ch) => map[ch] ?? ch);
}

function to24HourMinutes(
  hourRaw: number,
  minuteRaw: number,
  meridiemHint?: string | null,
  referenceAfterMin?: number | null,
): number {
  let h = hourRaw;
  const m = Math.max(0, Math.min(59, minuteRaw));
  const hint = String(meridiemHint || '').trim().toLowerCase();

  if (hint === 'pm' || /दुपारी|संध्याकाळी|रात्री|शाम|दोपहर/.test(hint)) {
    if (h >= 1 && h <= 11) h += 12;
  } else if (hint === 'am' || /सकाळी|सुबह/.test(hint)) {
    if (h === 12) h = 0;
  } else if (
    referenceAfterMin !== null &&
    referenceAfterMin !== undefined &&
    h >= 1 &&
    h <= 11 &&
    h * 60 + m <= referenceAfterMin
  ) {
    h += 12;
  }

  return Math.max(0, Math.min(23 * 60 + 59, h * 60 + m));
}

function parseSingleTimeToken(
  token: string,
  meridiemHint?: string | null,
  referenceAfterMin?: number | null,
): { hhmm: string; minutes: number } | null {
  const cleaned = normalizeDevanagariDigits(token).trim();
  const m = cleaned.match(/^([01]?\d|2[0-3])(?::([0-5]\d))?\s*(am|pm)?$/i);
  if (!m) return null;
  const h = Number(m[1]);
  const min = m[2] !== undefined ? Number(m[2]) : 0;
  const mer = m[3] || meridiemHint || null;
  const minutes = to24HourMinutes(h, min, mer, referenceAfterMin);
  return { hhmm: formatMinutesToHhmm(minutes), minutes };
}

/**
 * Enforces Executive Brief brevity: max 2–3 spoken sentences AND <= 45 words.
 * Strips email essay headers and scrubs any secrets/UPI IDs.
 */
export function formatExecutiveCallBrief(
  input: ExecutiveBriefInput | string,
): ExecutiveBriefResult {
  const opts: ExecutiveBriefInput =
    typeof input === 'string' ? { rawBrief: input } : input;
  const language: VedSpokenLanguage =
    opts.language ?? detectVedSpokenLanguage(opts.rawBrief || '');

  let cleaned = scrubSensitiveText(String(opts.rawBrief || ''))
    .replace(/^(?:subject|from|to|cc|date)\s*:[^\n]*\n?/gim, ' ')
    .replace(/\b(?:dear\s+[^,.\n]+,|regards,[\s\S]*$|best\s+regards,[\s\S]*$|warm\s+regards,[\s\S]*$)/gi, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    cleaned =
      language === 'mr-IN'
        ? 'बॉस, नवीन अपडेट तयार आहे—आता सांगू की पेंडिंग ठेवू?'
        : language === 'hi-IN'
          ? 'बॉस, नया अपडेट तैयार है—अभी बताऊँ या पेंडिंग रखूँ?'
          : 'Boss, an urgent update is ready—approve, reject, or keep pending?';
  }

  // Split into sentences cleanly (supports Latin ., !, ? and Devanagari danda ।)
  const rawSentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let truncated = false;
  let selectedSentences = rawSentences.slice(0, MAX_EXECUTIVE_BRIEF_SENTENCES);
  if (rawSentences.length > MAX_EXECUTIVE_BRIEF_SENTENCES) {
    truncated = true;
  }

  let candidate = selectedSentences.join(' ').trim();
  const words = candidate.split(/\s+/).filter(Boolean);

  if (words.length > MAX_EXECUTIVE_BRIEF_WORDS) {
    truncated = true;
    const suffix =
      opts.decisionPrompt === false
        ? ''
        : language === 'mr-IN'
          ? 'मंजूर करू, नको म्हणू, की पेंडिंग ठेवू?'
          : language === 'hi-IN'
            ? 'मंज़ूर करूँ, मना करूँ, या पेंडिंग रखूँ?'
            : 'Approve, reject, or keep pending?';
    const suffixWords = suffix ? suffix.split(/\s+/).length : 0;
    const budget = Math.max(8, MAX_EXECUTIVE_BRIEF_WORDS - suffixWords);
    const maxBodySentences = suffix
      ? Math.max(1, MAX_EXECUTIVE_BRIEF_SENTENCES - 1)
      : MAX_EXECUTIVE_BRIEF_SENTENCES;
    const bodyBase = selectedSentences.slice(0, maxBodySentences).join(' ').trim();
    const bodyWords = bodyBase.split(/\s+/).filter(Boolean);
    const body = bodyWords
      .slice(0, budget)
      .join(' ')
      .replace(/[,;:\-—]+$/, '');
    candidate = suffix
      ? `${body}${/[.!?।]$/.test(body) ? '' : '.'} ${suffix}`
      : `${body}${/[.!?।]$/.test(body) ? '' : '.'}`;
  }

  const finalWords = candidate.split(/\s+/).filter(Boolean);
  const finalSentences = candidate
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    brief: candidate,
    wordCount: finalWords.length,
    sentenceCount: Math.max(1, finalSentences.length),
    truncated,
  };
}

/**
 * Deterministic natural-language parser for Marathi, Hindi, Hinglish & English
 * founder call/quiet-window instructions.
 */
export function parseFounderVoiceScheduleRule(
  transcript: string,
  now: Date = new Date(),
): ParsedVoiceCallRule {
  const ist = getIstTimeInfo(now);
  const normalized = normalizeDevanagariDigits(String(transcript || '')).trim();
  const language = detectVedSpokenLanguage(normalized);

  const wantsTomorrow = /\b(?:tomorrow|tmrw)\b|(?:उद्या|कल)/iu.test(normalized);
  const scheduleDateIst = wantsTomorrow ? ist.tomorrowDateIst : ist.dateIst;

  const doNotCallBlocks: string[] = [];
  const ownerBusyWindows: string[] = [];
  let callbackTimeIst: string | null = null;
  let lastBusyEndMin: number | null = null;

  // 1. Quiet Range Detection:
  //    "आज 10 ते 4 कॉलेज आहे" / "10 to 4 college" / "10 से 4 कॉलेज" / "10:00-16:00 busy"
  const rangeRegex =
    /(?:सकाळी|दुपारी|संध्याकाळी|रात्री|सुबह|दोपहर|शाम)?\s*([01]?\d|2[0-3])(?::([0-5]\d))?\s*(am|pm)?\s*(?:ते|से|to|se|[-–—])\s*(?:सकाळी|दुपारी|संध्याकाळी|रात्री|सुबह|दोपहर|शाम)?\s*([01]?\d|2[0-3])(?::([0-5]\d))?\s*(am|pm)?(?=\s|$|[,.;]|\s*(?:वाजेपर्यंत|बजे|कॉलेज|college|busy|मीटिंग|meeting|class|डिस्टर्ब|disturb|कॉल|call))/giu;

  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangeRegex.exec(normalized)) !== null) {
    const startH = Number(rangeMatch[1]);
    const startM = rangeMatch[2] !== undefined ? Number(rangeMatch[2]) : 0;
    const startMer = rangeMatch[3] || null;
    const endH = Number(rangeMatch[4]);
    const endM = rangeMatch[5] !== undefined ? Number(rangeMatch[5]) : 0;
    const endMer = rangeMatch[6] || null;

    const startMin = to24HourMinutes(startH, startM, startMer, null);
    const endMin = to24HourMinutes(endH, endM, endMer, startMin);

    if (endMin > startMin) {
      const win = `${formatMinutesToHhmm(startMin)}-${formatMinutesToHhmm(endMin)}`;
      if (!doNotCallBlocks.includes(win)) doNotCallBlocks.push(win);
      if (!ownerBusyWindows.includes(win)) ownerBusyWindows.push(win);
      lastBusyEndMin = Math.max(lastBusyEndMin ?? 0, endMin);
    }
  }

  // 2. Clause-level parsing for negative ("don't call at X") & positive ("call at Y" / "5 नंतर कॉल कर")
  const clauses = normalized
    .split(/[,;।]+|\band\b|\bbut\b|आणि|पण|और|लेकिन/iu)
    .map((c) => c.trim())
    .filter(Boolean);

  const negativeRe =
    /(?:करू\s*नको|नको|मत\s*कर|मत\s*करना|डिस्टर्ब\s*करू\s*नको|डिस्टर्ब\s*मत|don['’]?t\s*call|do\s*not\s*call|no\s*call|avoid\s*call|mat\s*kar|karu\s*nako|disturb\s*mat|busy)/iu;
  const positiveCallRe =
    /(?:कॉल\s*कर|कॉल\s*करना|फोन\s*कर|नंतर\s*कॉल|के\s*बाद\s*कॉल|call\s*(?:me\s*)?(?:at|after|back)|callback|call\s*kar|baad\s*call)/iu;

  for (const clause of clauses) {
    const isNeg = negativeRe.test(clause);
    const isPos = !isNeg && positiveCallRe.test(clause);

    // Match explicit time tokens like "11:30", "12:25", "5 pm", "5 नंतर", "5 वाजता"
    const timeMatches = [
      ...clause.matchAll(
        /(सकाळी|दुपारी|संध्याकाळी|रात्री|सुबह|दोपहर|शाम)?\s*\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm)?\b|(सकाळी|दुपारी|संध्याकाळी|रात्री|सुबह|दोपहर|शाम)?\s*\b([01]?\d|2[0-3])\s*(am|pm)?(?=\s*(?:वाजता|वाजेपर्यंत|नंतर|ला|बजे|के\s*बाद|ko|la|baje|pm|am|o'clock|nantar|after))/giu,
      ),
    ];

    if (isNeg) {
      // Skip if this clause already contributed a full quiet range
      const clauseHasRange =
        /([01]?\d|2[0-3])(?::[0-5]\d)?\s*(?:ते|से|to|se|[-–—])\s*([01]?\d|2[0-3])(?::[0-5]\d)?/iu.test(
          clause,
        );
      if (!clauseHasRange) {
        for (const tm of timeMatches) {
          const hint = tm[1] || tm[5] || tm[4] || tm[7] || null;
          const h = Number(tm[2] ?? tm[6]);
          const min = tm[3] !== undefined ? Number(tm[3]) : 0;
          const parsed = parseSingleTimeToken(
            `${h}:${String(min).padStart(2, '0')}`,
            hint,
            null,
          );
          if (parsed) {
            const endMin = Math.min(23 * 60 + 59, parsed.minutes + DEFAULT_POINT_BLOCK_DURATION_MIN);
            const windowStr = `${parsed.hhmm}-${formatMinutesToHhmm(endMin)}`;
            if (!doNotCallBlocks.includes(parsed.hhmm)) {
              doNotCallBlocks.push(parsed.hhmm);
            }
            if (!ownerBusyWindows.includes(windowStr)) {
              ownerBusyWindows.push(windowStr);
            }
          }
        }
      }
      continue;
    }

    if (isPos) {
      // Also support English "call after 5" / "call me at 12:25"
      const engAfterMatch = clause.match(
        /(?:after|at|around|by)\s+([01]?\d|2[0-3])(?::([0-5]\d))?\s*(am|pm)?\b/i,
      );
      if (engAfterMatch) {
        const h = Number(engAfterMatch[1]);
        const min = engAfterMatch[2] !== undefined ? Number(engAfterMatch[2]) : 0;
        const mer = engAfterMatch[3] || null;
        const parsedMin = to24HourMinutes(h, min, mer, lastBusyEndMin);
        callbackTimeIst = formatMinutesToHhmm(parsedMin);
        continue;
      }

      if (timeMatches.length > 0) {
        const last = timeMatches[timeMatches.length - 1];
        const hint = last[1] || last[5] || last[4] || last[7] || null;
        const h = Number(last[2] ?? last[6]);
        const min = last[3] !== undefined ? Number(last[3]) : 0;
        const parsedMin = to24HourMinutes(h, min, hint, lastBusyEndMin);
        callbackTimeIst = formatMinutesToHhmm(parsedMin);
      }
    }
  }

  const matched = doNotCallBlocks.length > 0 || callbackTimeIst !== null;
  const reasonParts: string[] = [];
  if (doNotCallBlocks.length > 0) {
    reasonParts.push(`DNC: ${doNotCallBlocks.join(', ')}`);
  }
  if (callbackTimeIst) {
    reasonParts.push(`Callback: ${callbackTimeIst} IST`);
  }

  return {
    matched,
    language,
    scheduleDateIst,
    doNotCallBlocks,
    ownerBusyWindows,
    callbackTimeIst,
    reason: reasonParts.join(' | ') || 'No call schedule rule detected',
  };
}

/**
 * Checks whether a given IST `minutesOfDay` falls inside any stored do-not-call block.
 * Supports both exact `HH:MM` blocks (15-min guard window) and `HH:MM-HH:MM` ranges.
 */
export function isMinutesBlockedByDncList(
  minutesOfDay: number,
  doNotCallBlocks: string[],
): string | null {
  for (const rawBlock of doNotCallBlocks) {
    const block = String(rawBlock || '').trim();
    if (!block) continue;
    if (block.includes('-')) {
      try {
        const parsed = validateTimeWindow(block);
        if (minutesOfDay >= parsed.startMin && minutesOfDay < parsed.endMin) {
          return parsed.normalized;
        }
      } catch {
        // ignore malformed block
      }
    } else if (/^([01]?\d|2[0-3]):([0-5]\d)$/.test(block)) {
      const startMin = parseTimeToMinutes(block);
      const endMin = Math.min(1440, startMin + DEFAULT_POINT_BLOCK_DURATION_MIN);
      if (minutesOfDay >= startMin && minutesOfDay < endMin) {
        return block;
      }
    }
  }
  return null;
}

export function listVedCallSchedules(
  db: unknown,
  options: { dateIst?: string; now?: Date; includeCompleted?: boolean } = {},
): {
  dateIst: string;
  schedules: VedCallScheduleRecord[];
  activeDoNotCallBlocks: string[];
  pendingCeoCallbackCount: number;
} {
  const rawDb = resolveSqliteDb(db);
  const now = options.now ?? new Date();
  const dateIst = options.dateIst ?? getIstTimeInfo(now).dateIst;

  const rows = rawDb
    .prepare(
      `SELECT * FROM ved_call_schedules
       WHERE schedule_date_ist = ?
       ORDER BY scheduled_time_ist ASC, created_at ASC`,
    )
    .all(dateIst)
    .map(hydrateCallRow);

  const activeDoNotCallBlocks = new Set<string>();
  for (const row of rows) {
    for (const blk of row.doNotCallBlocks) {
      activeDoNotCallBlocks.add(blk);
    }
  }

  const filtered =
    options.includeCompleted === false
      ? rows.filter((r) => r.status !== 'COMPLETED')
      : rows;

  const pendingCeoCallbackCount = rows.filter(
    (r) => r.status === 'BUSY_DEFERRED',
  ).length;

  return {
    dateIst,
    schedules: filtered,
    activeDoNotCallBlocks: [...activeDoNotCallBlocks],
    pendingCeoCallbackCount,
  };
}

/**
 * Idempotently queues one `09:30 IST` Morning Check-In call per IST calendar day.
 */
export function ensureDailyMorningCheckIn(
  db: unknown,
  now: Date = new Date(),
): { created: boolean; schedule: VedCallScheduleRecord } {
  const rawDb = resolveSqliteDb(db);
  const ist = getIstTimeInfo(now);

  const existing = rawDb
    .prepare(
      `SELECT * FROM ved_call_schedules
       WHERE schedule_date_ist = ? AND call_type = 'MORNING_CHECKIN'
       LIMIT 1`,
    )
    .get(ist.dateIst);

  if (existing) {
    return { created: false, schedule: hydrateCallRow(existing) };
  }

  const id = `vedcall_morning_${ist.dateIst}`;
  const createdAt = now.toISOString();
  const formatted = formatExecutiveCallBrief({
    rawBrief: MORNING_CHECKIN_PROMPT_MR,
    language: 'mr-IN',
    callType: 'MORNING_CHECKIN',
    decisionPrompt: false,
  });

  rawDb
    .prepare(
      `INSERT INTO ved_call_schedules (
        id, schedule_date_ist, call_type, scheduled_time_ist,
        do_not_call_blocks_json, topic_brief, status, created_at
      ) VALUES (?, ?, 'MORNING_CHECKIN', ?, '[]', ?, 'PENDING', ?)`,
    )
    .run(id, ist.dateIst, MORNING_CHECKIN_TIME_IST, formatted.brief, createdAt);

  const saved = rawDb
    .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
    .get(id)!;
  return { created: true, schedule: hydrateCallRow(saved) };
}

/**
 * Schedules any proactive Vedika call (`EXACT_CALLBACK`, `URGENT_ALERT`, `EOD_REPORT`)
 * with strict <= 45-word Executive Brief enforcement.
 */
export function scheduleVedProactiveCall(
  db: unknown,
  input: {
    callType: VedCallType;
    scheduledTimeIst?: string;
    scheduleDateIst?: string;
    doNotCallBlocks?: string[];
    topicBrief: string;
    language?: VedSpokenLanguage;
    idempotentKey?: string;
    now?: Date;
  },
): { created: boolean; schedule: VedCallScheduleRecord } {
  const rawDb = resolveSqliteDb(db);
  const now = input.now ?? new Date();
  const ist = getIstTimeInfo(now);
  const scheduleDateIst = input.scheduleDateIst ?? ist.dateIst;
  const scheduledTimeIst = input.scheduledTimeIst
    ? formatMinutesToHhmm(parseTimeToMinutes(input.scheduledTimeIst))
    : ist.hhmm;

  if (input.idempotentKey) {
    const existing = rawDb
      .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
      .get(input.idempotentKey);
    if (existing) {
      return { created: false, schedule: hydrateCallRow(existing) };
    }
  }

  const formatted = formatExecutiveCallBrief({
    rawBrief: input.topicBrief,
    language: input.language,
    callType: input.callType,
  });

  const id = input.idempotentKey || generateId('vedcall');
  const blocks = [...new Set((input.doNotCallBlocks ?? []).map((b) => String(b).trim()).filter(Boolean))];

  rawDb
    .prepare(
      `INSERT INTO ved_call_schedules (
        id, schedule_date_ist, call_type, scheduled_time_ist,
        do_not_call_blocks_json, topic_brief, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
    )
    .run(
      id,
      scheduleDateIst,
      input.callType,
      scheduledTimeIst,
      JSON.stringify(blocks),
      formatted.brief,
      now.toISOString(),
    );

  const saved = rawDb
    .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
    .get(id)!;
  return { created: true, schedule: hydrateCallRow(saved) };
}

/**
 * Parses a founder voice rule, persists quiet windows into `owner_daily_schedules`
 * (via `ownerSchedule.ts`) AND persists exact callbacks/DNC blocks into `ved_call_schedules`.
 */
export function applyFounderVoiceScheduleRule(
  db: unknown,
  transcript: string,
  options: { now?: Date; topicBrief?: string } = {},
): AppliedVoiceCallRuleResult {
  const now = options.now ?? new Date();
  const parsed = parseFounderVoiceScheduleRule(transcript, now);

  if (!parsed.matched) {
    return {
      applied: false,
      parsed,
      schedule: null,
      replyText:
        parsed.language === 'mr-IN'
          ? 'वेळेचा नियम स्पष्ट झाला नाही. कृपया उदाहरणार्थ सांगा: "11:30 ला कॉल करू नको, 12:25 ला कॉल कर".'
          : 'Could not detect a specific IST time rule. Try saying "Don\'t call at 11:30, call me at 12:25".',
    };
  }

  // 1. Sync quiet/DNC blocks into `ownerSchedule.ts`
  if (parsed.ownerBusyWindows.length > 0) {
    const existingOwnerSched = getOwnerDailySchedule(db, parsed.scheduleDateIst);
    const mergedBusy = [
      ...new Set([...existingOwnerSched.busyWindows, ...parsed.ownerBusyWindows]),
    ];
    setOwnerDailySchedule(db, {
      dateIst: parsed.scheduleDateIst,
      preset: 'CUSTOM',
      busyWindows: mergedBusy,
      breakWindows: existingOwnerSched.breakWindows,
      overrideMode: existingOwnerSched.overrideMode,
      now,
    });
  }

  // 2. Persist into `ved_call_schedules`
  const scheduledTimeIst = parsed.callbackTimeIst ?? '17:00';
  const defaultBrief =
    options.topicBrief ??
    (parsed.language === 'mr-IN'
      ? `बॉस, तुम्ही सांगितल्याप्रमाणे ${scheduledTimeIst} IST ला कॉल केलाय—पेंडिंग अपडेट्स सांगू का?`
      : parsed.language === 'hi-IN'
        ? `बॉस, आपके समय के अनुसार ${scheduledTimeIst} IST पर कॉल किया है—अपडेट बताऊँ?`
        : `Boss, calling back at ${scheduledTimeIst} IST as requested—ready for your quick brief?`);

  const { schedule } = scheduleVedProactiveCall(db, {
    callType: 'EXACT_CALLBACK',
    scheduleDateIst: parsed.scheduleDateIst,
    scheduledTimeIst,
    doNotCallBlocks: parsed.doNotCallBlocks,
    topicBrief: defaultBrief,
    language: parsed.language,
    now,
  });

  const dncText =
    parsed.doNotCallBlocks.length > 0 ? parsed.doNotCallBlocks.join(', ') : null;
  const replyText =
    parsed.language === 'mr-IN'
      ? dncText && parsed.callbackTimeIst
        ? `नक्की बॉस, ${dncText} IST ला मी शांत राहीन आणि बरोबर ${parsed.callbackTimeIst} IST ला तुम्हाला कॉल करेन.`
        : parsed.callbackTimeIst
          ? `ठीक आहे बॉस, ${parsed.callbackTimeIst} IST ला कॉल शेड्यूल केला आहे.`
          : `नक्की बॉस, ${dncText} IST दरम्यान मी तुम्हाला डिस्टर्ब करणार नाही.`
      : parsed.language === 'hi-IN'
        ? dncText && parsed.callbackTimeIst
          ? `जी बॉस, ${dncText} IST पर शांत रहूँगा और ठीक ${parsed.callbackTimeIst} IST पर कॉल करूँगा।`
          : parsed.callbackTimeIst
            ? `ठीक है बॉस, ${parsed.callbackTimeIst} IST के लिए कॉल शेड्यूल कर दिया है।`
            : `जी बॉस, ${dncText} IST के दौरान मैं डिस्टर्ब नहीं करूँगा।`
        : dncText && parsed.callbackTimeIst
          ? `Got it Boss—I will stay silent during ${dncText} IST and call you at ${parsed.callbackTimeIst} IST.`
          : parsed.callbackTimeIst
            ? `Scheduled your exact callback for ${parsed.callbackTimeIst} IST.`
            : `Blocked ${dncText} IST—I will stay silent during that window.`;

  return {
    applied: true,
    parsed,
    schedule,
    replyText,
  };
}

/**
 * Computes the next free IST `HH:MM` after `now` respecting both `do_not_call_blocks_json`
 * and `ownerSchedule.ts` busy windows (used when founder taps Decline / Busy).
 */
export function findNextFreeCallbackTimeIst(
  db: unknown,
  now: Date = new Date(),
  minDelayMinutes = 30,
): string {
  const ist = getIstTimeInfo(now);
  const { activeDoNotCallBlocks } = listVedCallSchedules(db, {
    dateIst: ist.dateIst,
    now,
  });
  const ownerSched = getOwnerDailySchedule(db, ist.dateIst);

  let candidateMin = Math.min(22 * 60 + 30, ist.minutesOfDay + minDelayMinutes);
  for (let guard = 0; guard < 16; guard += 1) {
    const dncHit = isMinutesBlockedByDncList(candidateMin, activeDoNotCallBlocks);
    if (dncHit) {
      if (dncHit.includes('-')) {
        candidateMin = validateTimeWindow(dncHit).endMin;
      } else {
        candidateMin = parseTimeToMinutes(dncHit) + DEFAULT_POINT_BLOCK_DURATION_MIN;
      }
      continue;
    }

    let movedByBusy = false;
    for (const bw of ownerSched.busyWindows) {
      try {
        const parsed = validateTimeWindow(bw);
        if (candidateMin >= parsed.startMin && candidateMin < parsed.endMin) {
          candidateMin = parsed.endMin;
          movedByBusy = true;
          break;
        }
      } catch {
        // ignore invalid window
      }
    }
    if (!movedByBusy) break;
  }

  return formatMinutesToHhmm(Math.min(22 * 60 + 30, candidateMin));
}

/**
 * Evaluates all due Vedika proactive calls for the current IST clock:
 *   - Auto-queues 09:30 IST Morning Check-In once per day
 *   - Strictly honors `do_not_call_blocks_json` (NEVER rings during blocked times)
 *   - Fires `EXACT_CALLBACK` at the exact scheduled IST minute
 *   - Resurfaces `BUSY_DEFERRED` (`PENDING_CEO_CALLBACK`) only once free
 */
export async function evaluateDueVedCalls(
  db: unknown,
  options: EvaluateDueVedCallsOptions = {},
): Promise<EvaluateDueVedCallsResult> {
  const rawDb = resolveSqliteDb(db);
  const now = options.now ?? new Date();
  const ist = getIstTimeInfo(now);

  if (options.ensureMorningCheckIn !== false) {
    ensureDailyMorningCheckIn(db, now);
  }

  const { schedules, activeDoNotCallBlocks, pendingCeoCallbackCount } =
    listVedCallSchedules(db, { dateIst: ist.dateIst, now });

  const pendingCount = schedules.filter((s) => s.status === 'PENDING').length;

  // Hard DNC Check: stay 100% silent during any explicit founder do-not-call block
  const dncHit = isMinutesBlockedByDncList(ist.minutesOfDay, activeDoNotCallBlocks);
  if (dncHit) {
    return {
      dateIst: ist.dateIst,
      hhmm: ist.hhmm,
      blocked: true,
      blockReason: `DO_NOT_CALL_BLOCK:${dncHit}`,
      triggeredCall: null,
      pendingCount,
      busyDeferredCount: pendingCeoCallbackCount,
    };
  }

  const ownerAvail = evaluateOwnerAvailability(db, now);
  if (ownerAvail.overrideMode === 'FORCE_BUSY') {
    return {
      dateIst: ist.dateIst,
      hhmm: ist.hhmm,
      blocked: true,
      blockReason: 'OWNER_FORCE_BUSY',
      triggeredCall: null,
      pendingCount,
      busyDeferredCount: pendingCeoCallbackCount,
    };
  }

  const priorityOrder: Record<VedCallType, number> = {
    EXACT_CALLBACK: 1,
    URGENT_ALERT: 2,
    MORNING_CHECKIN: 3,
    EOD_REPORT: 4,
  };

  const candidates = schedules
    .filter((s) => s.status === 'PENDING' || s.status === 'BUSY_DEFERRED')
    .filter((s) => {
      const schedMin = parseTimeToMinutes(s.scheduledTimeIst);
      if (ist.minutesOfDay < schedMin) return false;
      // Morning check-in stays relevant until 11:29 IST unless explicitly overdue
      if (s.callType === 'MORNING_CHECKIN' && ist.minutesOfDay >= 11 * 60 + 30) {
        return false;
      }
      // Explicit CEO EXACT_CALLBACK or URGENT_ALERT bypasses generic college preset
      // (already verified against explicit DNC blocks above); other calls respect BUSY_QUIET
      if (
        s.callType !== 'EXACT_CALLBACK' &&
        s.callType !== 'URGENT_ALERT' &&
        ownerAvail.status === 'BUSY_QUIET'
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const pDiff = priorityOrder[a.callType] - priorityOrder[b.callType];
      if (pDiff !== 0) return pDiff;
      return parseTimeToMinutes(a.scheduledTimeIst) - parseTimeToMinutes(b.scheduledTimeIst);
    });

  if (candidates.length === 0) {
    return {
      dateIst: ist.dateIst,
      hhmm: ist.hhmm,
      blocked: false,
      blockReason: null,
      triggeredCall: null,
      pendingCount,
      busyDeferredCount: pendingCeoCallbackCount,
    };
  }

  const winner = candidates[0];
  rawDb
    .prepare(`UPDATE ved_call_schedules SET status = 'RINGING' WHERE id = ?`)
    .run(winner.id);

  const ringingRow = hydrateCallRow(
    rawDb.prepare('SELECT * FROM ved_call_schedules WHERE id = ?').get(winner.id)!,
  );

  if (typeof options.onRing === 'function') {
    await options.onRing(ringingRow);
  }

  return {
    dateIst: ist.dateIst,
    hhmm: ist.hhmm,
    blocked: false,
    blockReason: null,
    triggeredCall: ringingRow,
    pendingCount: Math.max(0, pendingCount - (winner.status === 'PENDING' ? 1 : 0)),
    busyDeferredCount:
      winner.status === 'BUSY_DEFERRED'
        ? Math.max(0, pendingCeoCallbackCount - 1)
        : pendingCeoCallbackCount,
  };
}

/**
 * Handles founder tapping "Accept" on an incoming Vedika call.
 */
export function acceptVedCall(
  db: unknown,
  callId: string,
  options: { completeImmediately?: boolean } = {},
): AcceptVedCallResult {
  const rawDb = resolveSqliteDb(db);
  const existing = rawDb
    .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
    .get(callId);

  if (!existing) {
    return {
      ok: false,
      call: null,
      replyText: 'Call session not found.',
      spokenLanguage: 'en-IN',
      openLiveListening: false,
    };
  }

  const nextStatus: VedCallStatus = options.completeImmediately
    ? 'COMPLETED'
    : 'ANSWERED';
  rawDb
    .prepare('UPDATE ved_call_schedules SET status = ? WHERE id = ?')
    .run(nextStatus, callId);

  const updated = hydrateCallRow(
    rawDb.prepare('SELECT * FROM ved_call_schedules WHERE id = ?').get(callId)!,
  );
  const spokenLanguage = detectVedSpokenLanguage(updated.topicBrief);

  return {
    ok: true,
    call: updated,
    replyText: updated.topicBrief,
    spokenLanguage,
    openLiveListening: true,
  };
}

/**
 * Handles founder tapping "Decline / Busy" (or missed ring):
 * Marks call `BUSY_DEFERRED` (`PENDING_CEO_CALLBACK`) and schedules resurfacing
 * at the next free IST window.
 */
export function deferVedCallAsBusy(
  db: unknown,
  callId: string,
  options: { now?: Date; nextCallTimeIst?: string } = {},
): DeferVedCallResult {
  const rawDb = resolveSqliteDb(db);
  const now = options.now ?? new Date();
  const existing = rawDb
    .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
    .get(callId);

  if (!existing) {
    return {
      ok: false,
      pendingStatus: 'PENDING_CEO_CALLBACK',
      call: null,
      nextCallTimeIst: null,
      replyText: 'Call session not found.',
    };
  }

  const nextCallTimeIst = options.nextCallTimeIst
    ? formatMinutesToHhmm(parseTimeToMinutes(options.nextCallTimeIst))
    : findNextFreeCallbackTimeIst(db, now, 30);

  rawDb
    .prepare(
      `UPDATE ved_call_schedules
       SET status = 'BUSY_DEFERRED', scheduled_time_ist = ?
       WHERE id = ?`,
    )
    .run(nextCallTimeIst, callId);

  const updated = hydrateCallRow(
    rawDb.prepare('SELECT * FROM ved_call_schedules WHERE id = ?').get(callId)!,
  );

  return {
    ok: true,
    pendingStatus: 'PENDING_CEO_CALLBACK',
    call: updated,
    nextCallTimeIst,
    replyText: `Marked PENDING_CEO_CALLBACK. Vedika will resurface quietly at ${nextCallTimeIst} IST.`,
  };
}

export function completeVedCall(
  db: unknown,
  callId: string,
): VedCallScheduleRecord | null {
  const rawDb = resolveSqliteDb(db);
  const existing = rawDb
    .prepare('SELECT * FROM ved_call_schedules WHERE id = ?')
    .get(callId);
  if (!existing) return null;

  rawDb
    .prepare(`UPDATE ved_call_schedules SET status = 'COMPLETED' WHERE id = ?`)
    .run(callId);

  return hydrateCallRow(
    rawDb.prepare('SELECT * FROM ved_call_schedules WHERE id = ?').get(callId)!,
  );
}
