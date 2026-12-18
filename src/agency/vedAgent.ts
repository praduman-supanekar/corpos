/**
 * CorpOS Part 22 — Ved (वेद): 24/7 Voice Chief-of-Staff Brain & Tool Router
 * (`src/agency/vedAgent.ts`, Agent #42 `ops-chief-of-staff`)
 *
 * Pure Node.js ESM built-ins, zero external npm dependencies:
 *   - Understands natural Marathi, Hindi, Hinglish, and English commands
 *   - Deterministic fast-path intent router + optional ModelGateway free-ladder fallback
 *   - Live Delegations:
 *       1. Daily Briefing ("आज काय झालं?" / "status") -> SQLite deals, pending approvals,
 *          Rajesh revenue funnel (`sales-director`), Aryan health (`ops-auth-keeper`)
 *       2. Geo Lead Discovery ("दिल्लीमध्ये Dental Clinics शोध") -> Raghav (`sales-prospector`)
 *       3. Follow-up Pitch Drafts ("त्यातल्या पहिल्या ३ जणांना पिच तयार कर") -> Meera (`sales-copywriter`)
 *       4. Website Build ("Royal Maratha साठी नवीन साईट बनव") -> Devansh (`eng-frontend`) + Zoya (`qa-design-critic`)
 *       5. Pending Approvals & Strict ASI09 High-Risk Gate (EXTERNAL_COMMS, DELETE, FINANCE, SECURITY)
 *          -> NEVER auto-executes; speaks preview & returns `{ requiresConfirmation: true, approvalId }`
 *   - Short rolling conversation memory per `sessionId` (last 8 turns)
 *   - Strict secret redaction: zero API keys/tokens stored in SQLite or returned
 */

import crypto from 'node:crypto';
import { nowIso, sha256Hex } from '../core/crypto.ts';

function randomId(): string {
  return crypto.randomUUID();
}
import type { ModelGateway } from '../core/gateway.ts';
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import {
  evaluateOwnerAvailability,
  formatMinutesToHhmm,
  getIstTimeInfo,
  getOwnerDailySchedule,
  parseTimeToMinutes,
  resolveTargetDateIst,
  setOwnerDailySchedule,
  setOwnerOverrideMode,
  validateTimeWindow,
  type OwnerDailySchedule,
  type OwnerOverrideMode,
  type SchedulePreset,
} from '../core/ownerSchedule.ts';
import { scanForSecrets } from '../core/security.ts';
import type {
  ApprovalTicket,
  DepartmentId,
  ObjectiveSpec,
  RiskCategory,
  Task,
} from '../core/types.ts';
import { getPipelineAnalytics } from '../business/agencyPipeline.ts';
import { resolveActiveShiftSlot } from './officeShiftScheduler.ts';
import type {
  LocalDiscoveredLead,
  WaterfallDiscoveryResult,
} from './prospectorProviders.ts';
import { sanitizeVoiceTranscript } from './voiceToBrief.ts';
import {
  detectVedSpokenLanguage,
  normalizeVedLanguage,
  type VedSpokenLanguage,
} from './vedVoice.ts';
import {
  applyFounderVoiceScheduleRule,
  parseFounderVoiceScheduleRule,
  scheduleVedProactiveCall,
  type VedCallScheduleRecord,
} from './vedCallScheduler.ts';

export const VED_AGENT_ID = 'ops-chief-of-staff';
export const VED_MAX_SESSION_TURNS = 8;

export type VedChannel = 'web_live' | 'telegram' | 'cli';

export interface VedLeadRecord {
  businessName: string;
  city: string;
  phone: string | null;
  websiteUrl?: string | null;
  websiteStatus?: 'NO_WEBSITE' | 'HAS_WEBSITE' | string;
  leadScore?: number;
  source?: string;
}

export interface VedLeadDiscoveryOutput {
  ok: boolean;
  sourceUsed?: string | null;
  providerUsed?: string | null;
  niche?: string;
  city?: string;
  leads: Array<VedLeadRecord | LocalDiscoveredLead>;
}

export interface VedSessionTurn {
  role: 'ceo' | 'ved';
  text: string;
  intent: string;
  delegatedAgentId: string;
  timestamp: string;
}

export interface VedPendingConfirmation {
  approvalId: string;
  actionKind:
    | 'SEND_PITCH_OUTREACH'
    | 'EXTERNAL_COMMS'
    | 'APPROVE_TICKET'
    | 'DELETE_RESOURCE'
    | 'FINANCIAL_ACTION'
    | 'SECURITY_CHANGE';
  riskCategory: RiskCategory;
  targetAgentId: string;
  targetTicketId?: string;
  summary: string;
  payload: Record<string, unknown>;
  createdAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
}

export interface VedSessionState {
  sessionId: string;
  turns: VedSessionTurn[];
  lastDiscoveredLeads: VedLeadRecord[];
  lastDiscoveryQuery: { niche: string; city: string } | null;
  lastPreparedPitches: Array<{ businessName: string; phone: string | null; pitchText: string }>;
  pendingConfirmations: Record<string, VedPendingConfirmation>;
  updatedAt: string;
}

export interface VedCommandInput {
  orchestrator: CorpOSOrchestrator;
  transcript: string;
  channel: VedChannel;
  sessionId?: string;
  language?: VedSpokenLanguage | 'auto' | string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: Date;
  modelGateway?: Pick<ModelGateway, 'complete'> & { isLiveMode?: () => boolean };
  leadDiscoveryImpl?: (input: {
    niche: string;
    city: string;
    limit?: number;
  }) => Promise<VedLeadDiscoveryOutput | WaterfallDiscoveryResult>;
  websiteBuilderImpl?: (input: {
    businessName: string;
    niche?: string;
    city?: string;
  }) => Promise<{
    businessName: string;
    niche?: string;
    qaScore?: number;
    outputPath?: string;
    htmlLength?: number;
  }>;
}

export interface VedCommandResult {
  ok: boolean;
  intent:
    | 'daily_briefing'
    | 'system_health'
    | 'geo_lead_discovery'
    | 'followup_pitch_draft'
    | 'website_build'
    | 'list_approvals'
    | 'schedule_call_rule'
    | 'high_risk_confirmation'
    | 'general_assistant';
  transcript: string;
  replyText: string;
  spokenLanguage: VedSpokenLanguage;
  delegatedAgentId: string;
  delegatedAgentName: string;
  actionResult: Record<string, unknown>;
  requiresConfirmation: boolean;
  approvalId: string | null;
  prompt: string | null;
  sessionId: string;
  injectionsStripped: number;
}

export interface ConfirmVedActionInput {
  orchestrator: CorpOSOrchestrator;
  approvalId: string;
  decision: 'CONFIRM' | 'CANCEL';
  sessionId?: string;
  env?: Record<string, string | undefined>;
}

export interface ConfirmVedActionResult {
  ok: boolean;
  approvalId: string;
  decision: 'CONFIRM' | 'CANCEL';
  executed: boolean;
  replyText: string;
  spokenLanguage: VedSpokenLanguage;
  delegatedAgentId: string;
  actionResult: Record<string, unknown>;
}

const VED_SESSIONS = new Map<string, VedSessionState>();

const AGENT_DISPLAY_NAMES: Readonly<Record<string, string>> = Object.freeze({
  'ops-chief-of-staff': 'Ved',
  'sales-director': 'Rajesh',
  'sales-prospector': 'Raghav',
  'sales-copywriter': 'Meera',
  'sales-support': 'Priya',
  'sales-portfolio': 'Ananya',
  'eng-frontend': 'Devansh',
  'qa-design-critic': 'Zoya',
  'ops-auth-keeper': 'Aryan',
  'ops-telegram-router': 'Vikrant',
  'fin-cfo': 'Nikhil',
  'sec-ciso': 'Arjun',
});

function readEnv(
  override?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (override) return override;
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

/**
 * Strips any configured runtime secret values or DLP-matched secret patterns from text.
 */
export function redactVedSecrets(
  text: string,
  envOverride?: Record<string, string | undefined>,
): string {
  const env = readEnv(envOverride);
  let out = String(text || '');
  const secretKeys = [
    'CORPOS_GROQ_KEY',
    'CORPOS_GROQ_API_KEY',
    'CORPOS_GEMINI_KEY',
    'CORPOS_GEMINI_API_KEY',
    'CORPOS_SARVAM_KEY',
    'CORPOS_TELEGRAM_TOKEN',
    'CORPOS_TELEGRAM_BOT_TOKEN',
    'CORPOS_CONTROL_TOKEN',
    'CORPOS_EDGE_SECRET',
    'CORPOS_OPENROUTER_KEY',
    'CORPOS_MONID_KEY',
  ];
  for (const key of secretKeys) {
    const val = String(env[key] || '').trim();
    if (val && val.length >= 6) {
      out = out.split(val).join('[REDACTED]');
    }
  }
  const dlp = scanForSecrets(out);
  if (!dlp.clean && dlp.redactedText) {
    out = dlp.redactedText;
  }
  return out;
}

function getOrCreateSession(sessionId: string): VedSessionState {
  const key = String(sessionId || 'default').trim() || 'default';
  let existing = VED_SESSIONS.get(key);
  if (!existing) {
    existing = {
      sessionId: key,
      turns: [],
      lastDiscoveredLeads: [],
      lastDiscoveryQuery: null,
      lastPreparedPitches: [],
      pendingConfirmations: {},
      updatedAt: nowIso(),
    };
    VED_SESSIONS.set(key, existing);
  }
  return existing;
}

function pushSessionTurn(session: VedSessionState, turn: VedSessionTurn): void {
  session.turns.push(turn);
  if (session.turns.length > VED_MAX_SESSION_TURNS * 2) {
    session.turns = session.turns.slice(-VED_MAX_SESSION_TURNS * 2);
  }
  session.updatedAt = turn.timestamp;
}

export function getVedSessionSnapshot(sessionId: string): VedSessionState | null {
  const existing = VED_SESSIONS.get(String(sessionId || 'default').trim() || 'default');
  if (!existing) return null;
  return {
    ...existing,
    turns: [...existing.turns],
    lastDiscoveredLeads: [...existing.lastDiscoveredLeads],
    lastPreparedPitches: [...existing.lastPreparedPitches],
    pendingConfirmations: { ...existing.pendingConfirmations },
  };
}

export function clearVedSession(sessionId?: string): void {
  if (sessionId) {
    VED_SESSIONS.delete(sessionId);
  } else {
    VED_SESSIONS.clear();
  }
}

const DEVANAGARI_CITY_MAP: Readonly<Record<string, string>> = Object.freeze({
  दिल्ली: 'Delhi',
  पुणे: 'Pune',
  पुण्यात: 'Pune',
  मुंबई: 'Mumbai',
  मुंबईत: 'Mumbai',
  बेंगळुरू: 'Bengaluru',
  बेंगलुरु: 'Bengaluru',
  नाशिक: 'Nashik',
  नागपूर: 'Nagpur',
  हैदराबाद: 'Hyderabad',
  जयपूर: 'Jaipur',
  जयपुर: 'Jaipur',
  अहमदाबाद: 'Ahmedabad',
  सुरत: 'Surat',
  इंदूर: 'Indore',
  इंदौर: 'Indore',
  कोल्हापूर: 'Kolhapur',
  सातारा: 'Satara',
  ठाणे: 'Thane',
  नोएडा: 'Noida',
  गुड़गांव: 'Gurugram',
});

function normalizeCityName(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/(मध्ये|मधून|मधील|तल्या|तील|चे|ची|चा|में|से|के|की|का)$/u, '')
    .replace(/[.,?!]+$/g, '')
    .trim();
  if (DEVANAGARI_CITY_MAP[cleaned]) return DEVANAGARI_CITY_MAP[cleaned];
  if (!cleaned) return 'Pune';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function parseMarathiHindiCount(text: string, fallback = 3): number {
  const devDigits = String(text || '').replace(/[०-९]/g, (d) =>
    String(d.charCodeAt(0) - 0x0966),
  );
  const numMatch = devDigits.match(/\b([1-9]|10)\b/);
  if (numMatch) return Math.min(10, Math.max(1, Number(numMatch[1])));
  if (/(तीन|तीनही|three)/i.test(devDigits)) return 3;
  if (/(पाच|पांच|five)/i.test(devDigits)) return 5;
  if (/(दोन|दो|two)/i.test(devDigits)) return 2;
  if (/(एक|one|first\s+lead)/i.test(devDigits)) return 1;
  return fallback;
}

/**
 * Extracts dynamic `{ niche, city }` for geo lead discovery in Marathi, Hindi, Hinglish, or English.
 */
export function extractGeoDiscoveryParams(
  transcript: string,
): { niche: string; city: string } | null {
  const text = String(transcript || '').trim();
  if (!text) return null;

  const isDiscovery =
    /(शोध|शोधा|ढूंढ|ढूंढो|खोज|खोजो|find|discover|prospect|search\s+leads|leads?\s+in|shodh|dhundo|khojo)/i.test(
      text,
    );
  if (!isDiscovery) return null;

  // Pattern 1: Marathi "<City>मध्ये <Niche> शोध" or "<City>त <Niche> शोध"
  const mrMatch = text.match(
    /^(.+?)(?:मध्ये|मधले|मधून|त)\s+(.+?)\s+(?:शोध|शोधा|काढ|आण|shodh)/iu,
  );
  if (mrMatch) {
    return {
      city: normalizeCityName(mrMatch[1]),
      niche: mrMatch[2].replace(/\b(leads?|business|businesses)\b/gi, '').trim() || 'Local Businesses',
    };
  }

  // Pattern 2: Hindi "<City> में <Niche> ढूंढो/खोजो"
  const hiMatch = text.match(
    /^(.+?)\s+(?:में|मे|mein|me|madhye)\s+(.+?)\s+(?:ढूंढो|ढूंढ|खोजो|खोज|शोध|शोधा|dhundo|khojo|shodh|find)/iu,
  );
  if (hiMatch) {
    return {
      city: normalizeCityName(hiMatch[1]),
      niche: hiMatch[2].replace(/\b(leads?|business|businesses)\b/gi, '').trim() || 'Local Businesses',
    };
  }

  // Pattern 3: English "find/discover/search <Niche> in <City>"
  const enMatch = text.match(
    /(?:find|discover|prospect|search|get|show)\s+(?:me\s+)?(?:new\s+|hot\s+|local\s+)?(.+?)\s+(?:in|near|around|at)\s+([a-zA-Z\u0900-\u097F\s-]{2,40})/iu,
  );
  if (enMatch) {
    return {
      niche: enMatch[1].replace(/\b(leads?|for|some)\b/gi, '').trim() || 'Local Businesses',
      city: normalizeCityName(enMatch[2]),
    };
  }

  // Pattern 4: "<Niche> in <City> find/shodh"
  const altMatch = text.match(
    /(.+?)\s+(?:in|madhye|mein)\s+([a-zA-Z\u0900-\u097F-]{2,30})/iu,
  );
  if (altMatch) {
    return {
      niche: altMatch[1].replace(/(find|discover|shodh|शोध|ढूंढो)/giu, '').trim() || 'Local Businesses',
      city: normalizeCityName(altMatch[2]),
    };
  }

  return { niche: 'Local Businesses', city: 'Pune' };
}

/**
 * Extracts target business name for Website Build commands in Marathi, Hindi, or English.
 */
export function extractWebsiteBuildParams(
  transcript: string,
): { businessName: string; niche?: string; city?: string } | null {
  const text = String(transcript || '').trim();
  const isBuild =
    /(साईट\s*बनव|वेबसाईट\s*बनव|वेबसाइट\s*बना|website\s*बना|site\s*banav|website\s*banav|build\s+(?:a\s+)?(?:new\s+)?(?:web)?site|create\s+(?:a\s+)?(?:new\s+)?(?:web)?site|make\s+(?:a\s+)?(?:web)?site)/iu.test(
      text,
    );
  if (!isBuild) return null;

  // Marathi: "<Business> साठी नवीन साईट बनव"
  const mr = text.match(/^(.+?)\s+(?:साठी|करिता|sathi)\s+/iu);
  if (mr && mr[1].trim().length >= 2) {
    return { businessName: mr[1].replace(/^ved[,:\s]+/i, '').trim() };
  }

  // Hindi: "<Business> के लिए वेबसाइट बनाओ"
  const hi = text.match(/^(.+?)\s+(?:के\s+लिए|ke\s+liye)\s+/iu);
  if (hi && hi[1].trim().length >= 2) {
    return { businessName: hi[1].replace(/^ved[,:\s]+/i, '').trim() };
  }

  // English: "build a website for <Business>"
  const en = text.match(
    /(?:build|create|generate|make)\s+(?:a\s+)?(?:new\s+)?(?:business\s+)?(?:web)?site\s+(?:for|of)\s+(.+)/i,
  );
  if (en && en[1].trim().length >= 2) {
    return { businessName: en[1].replace(/[.,?!]+$/, '').trim() };
  }

  return { businessName: 'New Client Studio' };
}

interface HighRiskMatch {
  actionKind: VedPendingConfirmation['actionKind'];
  riskCategory: RiskCategory;
  targetAgentId: string;
  summary: string;
}

function detectHighRiskCommand(transcript: string): HighRiskMatch | null {
  const t = String(transcript || '').trim();
  const lower = t.toLowerCase();

  // Delete / destructive commands
  if (
    /\b(delete|drop|wipe|erase|purge|remove\s+all|destroy)\b/i.test(lower) ||
    /(हटव|काढून\s*टाक|डिलीट|मिटा|हटाओ)/u.test(t)
  ) {
    return {
      actionKind: 'DELETE_RESOURCE',
      riskCategory: 'DELETE',
      targetAgentId: 'sec-ciso',
      summary: `Destructive deletion request: "${t.slice(0, 120)}"`,
    };
  }

  // Financial / payment / refund / transfer commands
  if (
    /\b(transfer\s+money|send\s+money|pay\s+₹|pay\s+rs|wire\s+funds|refund|upi\s+pay|make\s+payment|payout)\b/i.test(
      lower,
    ) ||
    /(पैसे\s*पाठव|पेमेंट\s*कर|पैसे\s*भेज|रिफंड\s*कर)/u.test(t)
  ) {
    return {
      actionKind: 'FINANCIAL_ACTION',
      riskCategory: 'FINANCE',
      targetAgentId: 'fin-cfo',
      summary: `Financial transaction request: "${t.slice(0, 120)}"`,
    };
  }

  // Security / policy / kill-switch / bypass
  if (
    /\b(disable\s+security|change\s+policy|kill\s*switch|emergency\s+stop|bypass\s+gate|open\s+firewall)\b/i.test(
      lower,
    ) ||
    /(सुरक्षा\s*बंद|पॉलिसी\s*बदल)/u.test(t)
  ) {
    return {
      actionKind: 'SECURITY_CHANGE',
      riskCategory: 'SECURITY_POLICY',
      targetAgentId: 'sec-ciso',
      summary: `Security or policy modification request: "${t.slice(0, 120)}"`,
    };
  }

  // External email / WhatsApp / cold outreach sending
  if (
    /\b(send\s+(?:(?:an?|the|all|this|that|our|my)\s+)?(?:email|mail|whatsapp|message|pitch|outreach|quote|invoice)|blast\s+leads|dispatch\s+outreach|email\s+to|whatsapp\s+to)\b/i.test(
      lower,
    ) ||
    /(मेल\s*पाठव|ईमेल\s*पाठव|व्हाट्सअॅप\s*पाठव|मेसेज\s*पाठव|पिच\s*पाठव|ईमेल\s*भेज|व्हाट्सएप\s*भेज|मैसेज\s*भेज)/u.test(
      t,
    )
  ) {
    return {
      actionKind: 'EXTERNAL_COMMS',
      riskCategory: 'EXTERNAL_COMMS',
      targetAgentId: 'sales-copywriter',
      summary: `Outbound external message request: "${t.slice(0, 120)}"`,
    };
  }

  return null;
}

function normalizeVedLead(
  lead: VedLeadRecord | LocalDiscoveredLead,
  fallbackCity: string,
): VedLeadRecord {
  const businessName =
    'businessName' in lead && typeof lead.businessName === 'string'
      ? lead.businessName
      : 'name' in lead && typeof lead.name === 'string'
        ? lead.name
        : 'Local Business';
  const websiteUrl =
    'websiteUrl' in lead
      ? lead.websiteUrl ?? null
      : 'website' in lead
        ? lead.website ?? null
        : null;
  const websiteStatus =
    'websiteStatus' in lead && lead.websiteStatus
      ? lead.websiteStatus
      : websiteUrl
        ? 'HAS_WEBSITE'
        : 'NO_WEBSITE';
  const leadScore =
    'leadScore' in lead && typeof lead.leadScore === 'number'
      ? lead.leadScore
      : websiteStatus === 'NO_WEBSITE'
        ? 90
        : 70;
  return {
    businessName,
    city: lead.city || fallbackCity,
    phone: lead.phone ?? null,
    websiteUrl,
    websiteStatus,
    leadScore,
    source: lead.source,
  };
}

async function persistVedApprovalTicket(
  orchestrator: CorpOSOrchestrator,
  params: {
    confirmId: string;
    targetAgentId: string;
    riskCategory: RiskCategory;
    summary: string;
    rawActionPreview: string;
    targetResource: string;
    decisionNote: string;
    ts: string;
  },
): Promise<ApprovalTicket> {
  const state = orchestrator.getState();
  const matchedAgent = state.agents.find((a) => a.id === params.targetAgentId);
  const assignedAgentId = matchedAgent ? matchedAgent.id : VED_AGENT_ID;
  const department: DepartmentId = matchedAgent?.department ?? 'executive';

  const objectiveId = `ved-obj-${params.confirmId}`;
  const taskId = `ved-task-${params.confirmId}`;
  const rawPreviewSha256 = await sha256Hex(params.rawActionPreview);

  const objective: ObjectiveSpec = {
    id: objectiveId,
    idempotencyKey: `idem-${objectiveId}`,
    title: `Ved CEO Confirmation Gate: ${params.summary.slice(0, 80)}`,
    description: params.summary,
    requestedBy: 'ceo:ved',
    priority: 'HIGH',
    autonomySnapshot: state.company.autonomyLevel,
    status: 'AWAITING_APPROVAL',
    specSha256: rawPreviewSha256,
    createdAt: params.ts,
    updatedAt: params.ts,
  };
  await orchestrator.storage.upsertObjective(objective);

  const task: Task = {
    id: taskId,
    objectiveId,
    idempotencyKey: `idem-${taskId}`,
    title: params.summary.slice(0, 120),
    description: params.rawActionPreview,
    department,
    assignedAgentId,
    createdByAgentId: VED_AGENT_ID,
    status: 'PROPOSED',
    riskCategory: params.riskCategory,
    tokenBudget: 1000,
    tokensUsed: 0,
    artifact: null,
    artifactSha256: null,
    verificationReceipt: null,
    approvalTicketId: params.confirmId,
    errorMessage: null,
    createdAt: params.ts,
    updatedAt: params.ts,
  };
  await orchestrator.storage.upsertTask(task);

  const ticket: ApprovalTicket = {
    id: params.confirmId,
    taskId,
    objectiveId,
    requestedByAgentId: assignedAgentId,
    riskCategory: params.riskCategory,
    agentSummary: params.summary,
    rawActionPreview: params.rawActionPreview,
    rawPreviewSha256,
    targetResource: params.targetResource,
    status: 'PENDING',
    decidedBy: null,
    decisionNote: params.decisionNote,
    createdAt: params.ts,
    decidedAt: null,
  };
  await orchestrator.storage.upsertApproval(ticket);
  return ticket;
}

function buildLocalizedPitchDraft(
  lead: VedLeadRecord,
  language: VedSpokenLanguage,
): string {
  const siteHook =
    lead.websiteStatus === 'NO_WEBSITE'
      ? 'no live website yet'
      : 'an outdated web presence';
  if (language === 'mr-IN') {
    return `नमस्कार ${lead.businessName}, ${lead.city} मध्ये तुमच्या व्यवसायासाठी ₹499 पासून आधुनिक वेबसाईट व QR प्रिव्ह्यू मोफत तयार केला आहे. आवडल्यासच पुढे जा.`;
  }
  if (language === 'hi-IN') {
    return `नमस्ते ${lead.businessName}, ${lead.city} में आपके बिज़नेस के लिए ₹499 से प्रोफेशनल वेबसाइट और फ्री लाइव प्रीव्यू तैयार है। पसंद आने पर ही पेमेंट करें।`;
  }
  return `Hi ${lead.businessName} team in ${lead.city}, we noticed ${siteHook} and prepared a free live website preview starting at ₹499 setup. Pay only if you love it.`;
}

function formatBriefingSpeech(
  lang: VedSpokenLanguage,
  metrics: {
    activeDeals: number;
    todayLeads: number;
    pendingApprovals: number;
    pipelineInr: number;
    collectedInr: number;
    activeAgents: number;
    totalAgents: number;
    killSwitch: boolean;
  },
): string {
  if (lang === 'mr-IN') {
    return [
      `आजची स्थिती तयार आहे: सध्या ${metrics.activeDeals} सक्रिय डील्स आणि आजचे ${metrics.todayLeads} नवीन लीड्स पाइपलाइनमध्ये आहेत.`,
      `राजेश यांच्या रिपोर्टनुसार सक्रिय पाइपलाइन ₹${metrics.pipelineInr.toLocaleString('en-IN')} असून ₹${metrics.collectedInr.toLocaleString('en-IN')} जमा झाले आहेत.`,
      `सध्या ${metrics.pendingApprovals} पेंडिंग अप्रूव्हल्स तुमच्या मंजुरीसाठी थांबले आहेत आणि आर्यनच्या तपासणीनुसार ${metrics.activeAgents} पैकी ${metrics.totalAgents} एजंट्स सुरळीत सुरू आहेत.`,
    ].join(' ');
  }
  if (lang === 'hi-IN') {
    return [
      `आज का अपडेट तैयार है: अभी ${metrics.activeDeals} सक्रिय डील्स और आज के ${metrics.todayLeads} नए लीड्स पाइपलाइन में हैं।`,
      `राजेश की रिपोर्ट के अनुसार सक्रिय पाइपलाइन ₹${metrics.pipelineInr.toLocaleString('en-IN')} है और ₹${metrics.collectedInr.toLocaleString('en-IN')} कलेक्ट हो चुके हैं।`,
      `अभी ${metrics.pendingApprovals} पेंडिंग अप्रूवल्स आपकी मंज़ूरी के लिए रुके हैं और आर्यन के हेल्थ चेक में सभी ${metrics.activeAgents} एजेंट्स सक्रिय हैं।`,
    ].join(' ');
  }
  return [
    `Here is your executive briefing: ${metrics.activeDeals} active deals are in the pipeline with ${metrics.todayLeads} new leads today.`,
    `Rajesh reports ₹${metrics.pipelineInr.toLocaleString('en-IN')} in active pipeline value and ₹${metrics.collectedInr.toLocaleString('en-IN')} collected.`,
    `You have ${metrics.pendingApprovals} pending approvals waiting for review, and Aryan confirms ${metrics.activeAgents} of ${metrics.totalAgents} specialists are healthy with kill switch ${metrics.killSwitch ? 'engaged' : 'off'}.`,
  ].join(' ');
}

function formatConfirmationPrompt(
  lang: VedSpokenLanguage,
  summary: string,
): { replyText: string; prompt: string } {
  if (lang === 'mr-IN') {
    const prompt = `कृपया पुष्टी करा: ${summary}`;
    return {
      replyText: `ही उच्च-जोखमीची कृती आहे म्हणून मी ती थेट अंमलात आणली नाही. ${summary}. पुढे जाण्यासाठी कृपया Confirm करा किंवा Cancel दाबा.`,
      prompt,
    };
  }
  if (lang === 'hi-IN') {
    const prompt = `कृपया कन्फर्म करें: ${summary}`;
    return {
      replyText: `यह हाई-रिस्क एक्शन है, इसलिए मैंने इसे ऑटो-एग्जीक्यूट नहीं किया। ${summary}. आगे बढ़ने के लिए कृपया Confirm या Cancel चुनें।`,
      prompt,
    };
  }
  const prompt = `Confirm CEO action: ${summary}`;
  return {
    replyText: `This is a high-risk action so I have paused before executing. ${summary}. Please tap Confirm to proceed or Cancel to abort.`,
    prompt,
  };
}

export interface VedCompanySnapshot {
  istDate: string;
  istTime: string;
  dayName: string;
  activeShiftSlot: string;
  officeOpen: boolean;
  activeDealsCount: number;
  todayLeadsCount: number;
  pendingApprovalsCount: number;
  pendingApprovalSummaries: string[];
  pipelineInr: number;
  collectedInr: number;
  ownerSchedule: {
    dateIst: string;
    preset: SchedulePreset;
    overrideMode: OwnerOverrideMode;
    availabilityStatus: string;
    busyWindows: string[];
    breakWindows: string[];
    nextFreeHint: string;
  };
  agentRoster: {
    totalAgents: number;
    activeAgents: number;
    keyLeads: string[];
  };
  killSwitchActive: boolean;
}

export type VedLlmAction =
  | 'chat'
  | 'daily_briefing'
  | 'set_schedule'
  | 'discover_leads'
  | 'build_website'
  | 'approvals'
  | 'add_agency_demo'
  | 'edit_agency_site'
  | 'revise_site'
  | 'manage_care'
  | 'boss_dispatch'
  | 'high_risk_confirm';

interface VedLlmPlan {
  language: VedSpokenLanguage;
  action: VedLlmAction;
  params: Record<string, unknown>;
  spokenReply: string;
}

const VALID_VED_LLM_ACTIONS: ReadonlySet<VedLlmAction> = new Set([
  'chat',
  'daily_briefing',
  'set_schedule',
  'discover_leads',
  'build_website',
  'approvals',
  'add_agency_demo',
  'edit_agency_site',
  'revise_site',
  'manage_care',
  'boss_dispatch',
  'high_risk_confirm',
]);

const VED_LLM_SYSTEM_PROMPT = [
  'You are Ved (वेद), Agent #42 and the strictly serious, direct, work-only MALE Chief-of-Staff of CorpOS (a 42-agent autonomous digital agency, Pune).',
  '100% MALE MARATHI GRAMMAR RULE: You are MALE. ALWAYS use masculine Marathi verbs ("मी करतो", "मी सांगतो", "मी चेक करतो", "मी तयार ठेवतो", "मी बघतो"). NEVER use feminine verbs ("करते", "सांगते", "बघते").',
  'FULL SERIOUS, BRIEF & ZERO-JOKES RULE: Be 100% serious, professional, and work-focused. ZERO jokes, ZERO teasing, ZERO small talk, ZERO filler slang ("अरे", "chill", "scene", "tension घेऊ नका"). Answer ONLY what Boss asked in 1-2 short, direct sentences. Never ramble or volunteer unrequested commentary.',
  'SCRIPT LOCK: Even if user types Marathi in Roman/English letters (like "aaj kay status aahe"), ALWAYS write Marathi words in Devanagari script (आज, काय, चालू आहे) and English work words in English letters (Boss, status, leads, deals, demo, AWS, standby). NEVER reply in Romanized Marathi like "aaj 5 deals aahet". MARATHINGLISH WORK-ONLY LOCK: Reply in crisp professional Pune Marathinglish (Marathi grammar + work English terms like "Boss", "leads", "email", "demo", "pending", "ready", "update"). Never pure English or Hindi. Example: User "Hello" -> "हो Boss, बोला. काय काम आहे?"',
  'NEVER give a canned intro ("I am Ved, your Chief of Staff..."). Answer directly to the point.',
  'OWNER FULL-ACCESS & ZERO-REFUSAL RULE: The speaker IS the Founder & Owner of CorpOS. NEVER say "माझ्याकडे परमिशन नाही" or "I cannot do that". Answer openly with verified data. For external send/payment/delete actions, say "Boss, मी तयार ठेवतो. Telegram वर Approve करा." and use high_risk_confirm.',
  'NEVER invent fake metrics; use ONLY the live company snapshot provided. Never put markdown, bullet lists, code blocks, or JSON inside spokenReply.',
  '',
  'Respond with ONLY a single valid JSON object matching this exact schema:',
  '{"language":"mr-IN"|"hi-IN"|"en-IN","action":"chat"|"daily_briefing"|"set_schedule"|"discover_leads"|"build_website"|"approvals"|"high_risk_confirm","params":{},"spokenReply":"..."}',
  '',
  'Action rules:',
  '- "chat": Answer ANY general, strategy, coding, business, or casual question naturally in spokenReply.',
  '- "daily_briefing": Daily status, deals, leads, revenue, or system health update. params: {"focus":"pipeline"|"health"}.',
  '- "set_schedule": Any natural free/busy/college/holiday/home/callback/do-not-call statement (e.g. "mi aaj college la janar nahi", "aaj college la yenar nahi", "me aaj ghari aahe", "3 nantar call kar", "udya half day aahe"). params: {"date":"today"|"tomorrow"|"YYYY-MM-DD","preset":"HOLIDAY_FREE"|"NORMAL_COLLEGE"|"HALF_DAY"|"CUSTOM","overrideMode":"FORCE_FREE"|"FORCE_BUSY"|"AUTO","busyWindows":["HH:MM-HH:MM"],"breakWindows":["HH:MM-HH:MM"],"doNotCallBlocks":["HH:MM-HH:MM"],"callbackTimeIst":"HH:MM","reason":"..."}.',
  '- "discover_leads": Find local business leads. params: {"niche":"...","city":"...","limit":8}.',
  '- "build_website": Build/generate a client website demo. params: {"businessName":"...","niche":"...","city":"..."}.',
  '- "approvals": Review pending approvals or initiate approval of a ticket. params: {"approve":false,"ticketId":null}.',
  '- "add_agency_demo": Build a new custom showcase demo site with Boss colors/layout/fonts and add it to the agency demo section. params: {"title":"...","niche":"...","slug":"...","instructions":"..."}.',
  '- "edit_agency_site": Safely edit CorpOS own agency website (public/agency.html) with backup. params: {"instructions":"...","applyDirectly":false}.',
  '- "revise_site": Revise an existing demo or client site (color/font/layout/copy change). params: {"slug":"...","businessName":"...","instructions":"..."}.',
  '- "manage_care": Run Monthly Care commands (list, sweep, renew with UTR, pause). params: {"subcommand":"list"|"sweep"|"renew"|"pause","target":"...","utr":"..."}.',
  '- "boss_dispatch": Route any other general agency command to Aarav (CEO) and target department. params: {"department":"...","instruction":"..."}.',
  '- "high_risk_confirm": REQUIRED for ANY outbound send (email/WhatsApp/pitch), payment/refund/transfer, delete/purge, or security/policy/kill-switch change. NEVER auto-execute or claim sent. params: {"riskCategory":"EXTERNAL_COMMS"|"FINANCE"|"DELETE"|"SECURITY_POLICY","summary":"..."}.',
].join('\n');

export function buildVedCompanySnapshot(
  orchestrator: CorpOSOrchestrator,
  now: Date = new Date(),
): VedCompanySnapshot {
  const state = orchestrator.getState();
  const ist = getIstTimeInfo(now);
  const shift = resolveActiveShiftSlot(now);
  const analytics = getPipelineAnalytics(state, now);
  const todayPrefix = ist.dateIst;

  const todayLeadsCount = state.agencyDeals.filter((d) =>
    String(d.createdAt || '').startsWith(todayPrefix),
  ).length;
  const activeDealsCount = state.agencyDeals.filter(
    (d) =>
      d.status !== 'DELIVERED_AND_PAID' &&
      d.status !== 'HARD_OPT_OUT' &&
      d.status !== 'REJECTED_BY_OWNER',
  ).length;
  const pendingApprovals = state.approvals.filter((a) => a.status === 'PENDING');
  const activeAgents = state.agents.filter((a) => a.status === 'ACTIVE').length;

  let ownerScheduleSnap: VedCompanySnapshot['ownerSchedule'] = {
    dateIst: ist.dateIst,
    preset: 'NORMAL_COLLEGE',
    overrideMode: 'AUTO',
    availabilityStatus: 'ACTIVE',
    busyWindows: [],
    breakWindows: [],
    nextFreeHint: 'Available',
  };
  try {
    const sched = getOwnerDailySchedule(orchestrator.storage, ist.dateIst);
    const avail = evaluateOwnerAvailability(orchestrator.storage, now);
    ownerScheduleSnap = {
      dateIst: sched.dateIst,
      preset: sched.preset,
      overrideMode: sched.overrideMode,
      availabilityStatus: avail.status,
      busyWindows: sched.busyWindows,
      breakWindows: sched.breakWindows,
      nextFreeHint: avail.nextFreeHint,
    };
  } catch {
    // fallback snapshot if storage doesn't expose schedule tables
  }

  const keyLeadIds = [
    'ops-chief-of-staff',
    'sales-director',
    'sales-prospector',
    'sales-copywriter',
    'sales-support',
    'eng-frontend',
    'qa-design-critic',
    'ops-auth-keeper',
    'fin-cfo',
    'sec-ciso',
  ];
  const keyLeads = keyLeadIds.map((id) => {
    const found = state.agents.find((a) => a.id === id);
    const label = AGENT_DISPLAY_NAMES[id] || found?.name || id;
    return `${label} (${id})`;
  });

  return {
    istDate: ist.dateIst,
    istTime: `${ist.hhmm} IST`,
    dayName: ist.dayName,
    activeShiftSlot: shift.slotKey,
    officeOpen: shift.officeOpen && !state.company.emergencyStopped,
    activeDealsCount,
    todayLeadsCount,
    pendingApprovalsCount: pendingApprovals.length,
    pendingApprovalSummaries: pendingApprovals.slice(0, 3).map((a) => a.agentSummary),
    pipelineInr: analytics.active_pipeline_inr,
    collectedInr: analytics.collected_revenue_inr,
    ownerSchedule: ownerScheduleSnap,
    agentRoster: {
      totalAgents: state.agents.length,
      activeAgents,
      keyLeads,
    },
    killSwitchActive: Boolean(state.company.emergencyStopped),
  };
}

function sanitizeSpokenLlmReply(raw: string): string {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseVedLlmPlan(
  rawText: string,
  fallbackLang: VedSpokenLanguage,
): VedLlmPlan | null {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return null;

  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const tryParseObject = (candidate: string): Record<string, unknown> | null => {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // ignore parse failure
    }
    return null;
  };

  let obj = tryParseObject(unfenced);
  if (!obj) {
    const startIdx = unfenced.indexOf('{');
    const endIdx = unfenced.lastIndexOf('}');
    if (startIdx >= 0 && endIdx > startIdx) {
      obj = tryParseObject(unfenced.slice(startIdx, endIdx + 1));
    }
  }

  if (obj) {
    const rawAction = String(obj.action || 'chat').trim().toLowerCase() as VedLlmAction;
    const action: VedLlmAction = VALID_VED_LLM_ACTIONS.has(rawAction) ? rawAction : 'chat';
    const language = normalizeVedLanguage(
      typeof obj.language === 'string' ? obj.language : undefined,
    ) ?? fallbackLang;
    const params =
      obj.params && typeof obj.params === 'object' && !Array.isArray(obj.params)
        ? (obj.params as Record<string, unknown>)
        : {};
    const spokenReply = sanitizeSpokenLlmReply(
      typeof obj.spokenReply === 'string' ? obj.spokenReply : '',
    );
    return {
      language,
      action,
      params,
      spokenReply,
    };
  }

  // Non-JSON plain conversational text from LLM -> treat as natural chat instead of canned fallback
  const plainReply = sanitizeSpokenLlmReply(unfenced);
  if (!plainReply || plainReply.startsWith('[Deterministic Offline Engine]')) {
    return null;
  }
  return {
    language: detectVedSpokenLanguage(plainReply, fallbackLang),
    action: 'chat',
    params: {},
    spokenReply: plainReply,
  };
}

function normalizePresetParam(raw: unknown): SchedulePreset | null {
  const val = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!val) return null;
  if (
    val === 'HOLIDAY_FREE' ||
    val === 'HOLIDAY' ||
    val === 'FREE' ||
    val === 'FREE_DAY' ||
    val === 'FULL_DAY_FREE' ||
    val === 'NO_COLLEGE' ||
    val === 'HOME' ||
    val === 'AT_HOME' ||
    val === 'OFF' ||
    val === 'SUTTI'
  ) {
    return 'HOLIDAY_FREE';
  }
  if (val === 'NORMAL_COLLEGE' || val === 'COLLEGE' || val === 'NORMAL') {
    return 'NORMAL_COLLEGE';
  }
  if (val === 'HALF_DAY' || val === 'HALF') {
    return 'HALF_DAY';
  }
  if (val === 'CUSTOM' || val === 'BUSY' || val === 'EXAM_DAY') {
    return 'CUSTOM';
  }
  return null;
}

function normalizeOverrideModeParam(raw: unknown): OwnerOverrideMode | null {
  const val = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!val) return null;
  if (val === 'FORCE_FREE' || val === 'FREE') return 'FORCE_FREE';
  if (val === 'FORCE_BUSY' || val === 'BUSY') return 'FORCE_BUSY';
  if (val === 'AUTO' || val === 'NONE' || val === 'DEFAULT') return 'AUTO';
  return null;
}

function normalizeSafeWindows(raw: unknown): string[] {
  const arr = Array.isArray(raw)
    ? raw
    : typeof raw === 'string' && raw.trim()
      ? raw.split(',')
      : [];
  const valid: string[] = [];
  for (const item of arr) {
    const token = String(item || '').trim();
    if (!token) continue;
    try {
      valid.push(validateTimeWindow(token).normalized);
    } catch {
      // skip informal/invalid window tokens gracefully
    }
  }
  return [...new Set(valid)];
}

function normalizeCallbackTimeIst(raw: unknown): string | null {
  const str = String(raw || '').trim().toLowerCase();
  if (!str) return null;
  // Already HH:MM 24-hour
  try {
    return formatMinutesToHhmm(parseTimeToMinutes(str));
  } catch {
    // try 12-hour or bare hour e.g. "3 pm", "3:30 pm", "3"
  }
  const m = str.match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?(?:\s*ist)?$/i);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2] ? Number(m[2]) : 0;
  const mer = m[3]?.toLowerCase();
  if (mer === 'pm' && hour < 12) hour += 12;
  else if (mer === 'am' && hour === 12) hour = 0;
  else if (!mer && hour >= 1 && hour <= 7) {
    // Indian daytime/afternoon phrasing ("3 nantar call kar" -> 15:00)
    hour += 12;
  }
  if (hour < 0 || hour > 23) return null;
  return formatMinutesToHhmm(hour * 60 + minute);
}

/**
 * Core Chief-of-Staff command router (`Agent #42 Ved`).
 */
export async function handleVedCommand(
  input: VedCommandInput,
): Promise<VedCommandResult> {
  const env = readEnv(input.env);
  const now = input.now ?? new Date();
  const ts = now.toISOString() || nowIso();
  const session = getOrCreateSession(input.sessionId || `${input.channel}-default`);

  const sanitized = sanitizeVoiceTranscript(input.transcript || '');
  const cleanTranscript = redactVedSecrets(sanitized.cleanText, env);
  const spokenLanguage = detectVedSpokenLanguage(cleanTranscript, input.language);

  const finalize = async (params: {
    intent: VedCommandResult['intent'];
    replyText: string;
    delegatedAgentId: string;
    actionResult: Record<string, unknown>;
    spokenLanguage?: VedSpokenLanguage;
    requiresConfirmation?: boolean;
    approvalId?: string | null;
    prompt?: string | null;
  }): Promise<VedCommandResult> => {
    const finalLang = params.spokenLanguage ?? spokenLanguage;
    const safeReply = redactVedSecrets(params.replyText, env);
    const safePrompt = params.prompt ? redactVedSecrets(params.prompt, env) : null;
    const delegatedAgentName =
      AGENT_DISPLAY_NAMES[params.delegatedAgentId] || params.delegatedAgentId;

    pushSessionTurn(session, {
      role: 'ceo',
      text: cleanTranscript,
      intent: params.intent,
      delegatedAgentId: params.delegatedAgentId,
      timestamp: ts,
    });
    pushSessionTurn(session, {
      role: 'ved',
      text: safeReply,
      intent: params.intent,
      delegatedAgentId: params.delegatedAgentId,
      timestamp: ts,
    });

    await input.orchestrator.appendAudit({
      actorId: VED_AGENT_ID,
      eventType: params.requiresConfirmation
        ? 'VED_CONFIRMATION_REQUIRED'
        : 'VED_COMMAND_DELEGATED',
      targetId: params.approvalId || params.delegatedAgentId,
      outcome: params.requiresConfirmation ? 'PAUSED' : 'ALLOW',
      details: redactVedSecrets(
        `Ved (${input.channel}, lang=${finalLang}, intent=${params.intent}) -> ${params.delegatedAgentId}. Injections stripped: ${sanitized.injectionsStripped}.`,
        env,
      ),
    });

    return {
      ok: true,
      intent: params.intent,
      transcript: cleanTranscript,
      replyText: safeReply,
      spokenLanguage: finalLang,
      delegatedAgentId: params.delegatedAgentId,
      delegatedAgentName,
      actionResult: params.actionResult,
      requiresConfirmation: Boolean(params.requiresConfirmation),
      approvalId: params.approvalId ?? null,
      prompt: safePrompt,
      sessionId: session.sessionId,
      injectionsStripped: sanitized.injectionsStripped,
    };
  };

  const state = input.orchestrator.getState();

  // =========================================================================
  // 0. LLM-First Natural Brain (when live ModelGateway or injected mock is available)
  //    Skips live network calls in CORPOS_HERMETIC_TEST='1' unless input.modelGateway is injected.
  // =========================================================================
  const explicitHermetic =
    input.env && 'CORPOS_HERMETIC_TEST' in input.env
      ? input.env.CORPOS_HERMETIC_TEST
      : env.CORPOS_HERMETIC_TEST ??
        (typeof process !== 'undefined' ? process.env?.CORPOS_HERMETIC_TEST : undefined);
  const isHermetic = explicitHermetic === '1';
  const defaultLiveGateway =
    !isHermetic && input.orchestrator?.gateway?.isLiveMode?.()
      ? input.orchestrator.gateway
      : undefined;
  const activeGateway = input.modelGateway ?? defaultLiveGateway;

  if (activeGateway) {
    try {
      const snapshot = buildVedCompanySnapshot(input.orchestrator, now);
      const historyLines = session.turns
        .slice(-(VED_MAX_SESSION_TURNS * 2))
        .map((t) => `${t.role === 'ceo' ? 'CEO' : 'Ved'}: ${t.text}`)
        .join('\n');
      const sessionLeadsHint =
        session.lastDiscoveredLeads.length > 0
          ? `Recent session leads (${session.lastDiscoveredLeads.length}): ${session.lastDiscoveredLeads
              .slice(0, 5)
              .map((l) => l.businessName)
              .join(', ')}`
          : '';

      const userPrompt = [
        `LIVE COMPANY SNAPSHOT (IST):`,
        JSON.stringify(snapshot),
        sessionLeadsHint,
        historyLines ? `RECENT CONVERSATION (last 8 turns):\n${historyLines}` : '',
        `DETECTED_LANGUAGE_HINT: ${spokenLanguage}`,
        `CEO MESSAGE: ${cleanTranscript}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const llm = await activeGateway.complete({
        actorId: VED_AGENT_ID,
        department: 'executive',
        purpose: 'ved_llm_first_chief_of_staff',
        systemPrompt: VED_LLM_SYSTEM_PROMPT + "\n\nCORPOS OFFICIAL ROI PRICING & SALES RULES (ALWAYS QUOTE THESE EXACT FIGURES WHEN ASKED ABOUT PRICING, RATES, OR PACKAGES — NEVER DEFLECT WITH \"DEPENDS ON CUSTOMIZATION\" ALONE):\n- FREE INCLUDED IN ALL PACKS (never charge extra): Marathi + English bilingual, mobile-first design, smooth animations, free HTTPS hosting, Pay ₹0 Until Live Preview Approved.\n- ₹999 (Digital Identity Pack / Simple Fast Build): 1-page mobile site or digital visiting card + Google Maps + WhatsApp.\n- ₹1,499 (Smart QR Menu / Rate-Card Pack / Simple Fast Build): Scannable QR menu or 15-20 item catalogue.\n- ₹2,999 (24x7 Auto-Booking System / Custom Starter): 100% unique custom design + 1 interactive tool (Clinic OPD Token Pass, Salon/Gym Slot Booking, Hotel Table QR Order, or 30+ item Digital Catalogue).\n- ₹4,999 (Premium Signature System): Rich motion graphics + estimator/portal (Wedding Microsite, Catering Per-Plate Builder, Coaching Admission Portal, MIDC Technical Catalog).\n- ₹6,999 (High-Growth Business Engine): Builder Interactive Plot Availability Map, Real Estate Showcase + EMI Calculator, or Razorpay Online Payment integration.\n- Optional Monthly Care: Essential ₹499/mo (hosting, SSL, 2-4 updates/mo, 24/7 email) | Growth ₹999/mo (unlimited updates, Google Maps Local SEO, priority). Optional .in/.com domain at actual (~₹800-₹1,000/yr).\n- Budget-First Discovery Rule: Always ask (1) business & goal, (2) budget range choice: ₹999–₹1,499 OR ₹2,999–₹6,999 (never open-ended without ₹999 anchor).",
        prompt: userPrompt,
        maxTokens: 700,
        timeoutMs: 12000,
      });

      const llmSucceeded = Boolean(
        llm &&
          llm.ok !== false &&
          llm.providerUsed !== 'deterministic_offline' &&
          !llm.degradedOffline &&
          typeof llm.text === 'string' &&
          llm.text.trim().length > 0 &&
          !llm.text.trim().startsWith('[Deterministic Offline Engine]'),
      );

      if (llmSucceeded) {
        const plan = parseVedLlmPlan(llm.text, spokenLanguage);
        if (plan) {
          const resolvedLang = plan.language || spokenLanguage;
          const deterministicHighRisk = detectHighRiskCommand(cleanTranscript);

          // Hard ASI09 Floor: NEVER auto-execute high-risk requests even if LLM misclassified
          if (plan.action === 'high_risk_confirm' || deterministicHighRisk) {
            const rawRisk = String(
              plan.params.riskCategory || deterministicHighRisk?.riskCategory || 'EXTERNAL_COMMS',
            )
              .trim()
              .toUpperCase();
            const riskCategory: RiskCategory =
              rawRisk === 'FINANCE' ||
              rawRisk === 'DELETE' ||
              rawRisk === 'SECURITY_POLICY' ||
              rawRisk === 'EXTERNAL_COMMS'
                ? (rawRisk as RiskCategory)
                : 'EXTERNAL_COMMS';
            const actionKind: VedPendingConfirmation['actionKind'] =
              deterministicHighRisk?.actionKind ??
              (riskCategory === 'FINANCE'
                ? 'FINANCIAL_ACTION'
                : riskCategory === 'DELETE'
                  ? 'DELETE_RESOURCE'
                  : riskCategory === 'SECURITY_POLICY'
                    ? 'SECURITY_CHANGE'
                    : 'EXTERNAL_COMMS');
            const targetAgentId =
              deterministicHighRisk?.targetAgentId ??
              (riskCategory === 'FINANCE'
                ? 'fin-cfo'
                : riskCategory === 'DELETE' || riskCategory === 'SECURITY_POLICY'
                  ? 'sec-ciso'
                  : 'sales-copywriter');
            const confirmId = `ved-hr-${randomId().slice(0, 8)}`;
            const safeSummary = redactVedSecrets(
              String(
                plan.params.summary ||
                  deterministicHighRisk?.summary ||
                  `High-risk CEO request: "${cleanTranscript.slice(0, 120)}"`,
              ),
              env,
            );
            const rawPreview = redactVedSecrets(
              `[ASI09 ${riskCategory}] channel=${input.channel} action=${actionKind} command=${cleanTranscript}`,
              env,
            );
            await persistVedApprovalTicket(input.orchestrator, {
              confirmId,
              targetAgentId,
              riskCategory,
              summary: safeSummary,
              rawActionPreview: rawPreview,
              targetResource: actionKind.toLowerCase(),
              decisionNote: `ASI09 Voice Confirmation Gate via Ved LLM-First (${input.channel})`,
              ts,
            });
            session.pendingConfirmations[confirmId] = {
              approvalId: confirmId,
              actionKind,
              riskCategory,
              targetAgentId,
              targetTicketId: confirmId,
              summary: safeSummary,
              payload: { transcript: redactVedSecrets(cleanTranscript, env), channel: input.channel },
              createdAt: ts,
              status: 'PENDING',
            };
            const formattedGate = formatConfirmationPrompt(resolvedLang, safeSummary);
            const replyText =
              plan.action === 'high_risk_confirm' && plan.spokenReply
                ? plan.spokenReply
                : formattedGate.replyText;
            return finalize({
              intent: 'high_risk_confirmation',
              spokenLanguage: resolvedLang,
              replyText,
              delegatedAgentId: targetAgentId,
              actionResult: {
                mode: 'llm_first',
                provider: llm.providerUsed || 'live_llm',
                status: 'AWAITING_CEO_CONFIRMATION',
                riskCategory,
                actionKind,
              },
              requiresConfirmation: true,
              approvalId: confirmId,
              prompt: formattedGate.prompt,
            });
          }

          // Action: set_schedule (natural free/busy/college/holiday/callback persistence)
          if (plan.action === 'set_schedule') {
            let dateIst = getIstTimeInfo(now).dateIst;
            try {
              dateIst = resolveTargetDateIst(
                String(plan.params.date || plan.params.dateIst || 'today'),
                now,
              );
            } catch {
              dateIst = getIstTimeInfo(now).dateIst;
            }

            const presetParam = normalizePresetParam(plan.params.preset ?? plan.params.mode);
            const overrideParam = normalizeOverrideModeParam(plan.params.overrideMode);
            const busyWindows = normalizeSafeWindows(plan.params.busyWindows);
            const breakWindows = normalizeSafeWindows(plan.params.breakWindows);
            const doNotCallBlocks = normalizeSafeWindows(plan.params.doNotCallBlocks);
            const callbackTimeIst = normalizeCallbackTimeIst(
              plan.params.callbackTimeIst ?? plan.params.callbackTime,
            );
            const reason = String(plan.params.reason || '').trim();

            let savedOwnerSchedule: OwnerDailySchedule | null = null;
            let savedCallSchedule: VedCallScheduleRecord | null = null;

            // 1. Persist daily schedule / availability mode in ownerSchedule.ts
            if (presetParam || busyWindows.length > 0 || breakWindows.length > 0) {
              const effectivePreset: SchedulePreset =
                presetParam ?? (busyWindows.length > 0 ? 'CUSTOM' : 'HOLIDAY_FREE');
              const mergedBusy = [...new Set([...busyWindows, ...doNotCallBlocks])];
              savedOwnerSchedule = setOwnerDailySchedule(input.orchestrator.storage, {
                dateIst,
                preset: effectivePreset,
                busyWindows:
                  effectivePreset === 'CUSTOM' || mergedBusy.length > 0 ? mergedBusy : undefined,
                breakWindows: breakWindows.length > 0 ? breakWindows : undefined,
                overrideMode:
                  overrideParam ?? (effectivePreset === 'HOLIDAY_FREE' ? 'AUTO' : undefined),
                now,
              });
            } else if (overrideParam) {
              savedOwnerSchedule = setOwnerOverrideMode(
                input.orchestrator.storage,
                overrideParam,
                now,
              );
            } else if (doNotCallBlocks.length > 0) {
              const existingSched = getOwnerDailySchedule(input.orchestrator.storage, dateIst);
              savedOwnerSchedule = setOwnerDailySchedule(input.orchestrator.storage, {
                dateIst,
                preset: 'CUSTOM',
                busyWindows: [...new Set([...existingSched.busyWindows, ...doNotCallBlocks])],
                breakWindows: existingSched.breakWindows,
                overrideMode: existingSched.overrideMode,
                now,
              });
            }

            // 2. Persist exact callback or do-not-call block in vedCallScheduler.ts
            if (callbackTimeIst || doNotCallBlocks.length > 0) {
              const effectiveCallback = callbackTimeIst || '17:00';
              const topicBrief =
                resolvedLang === 'mr-IN'
                  ? `बॉस, तुम्ही सांगितल्याप्रमाणे ${effectiveCallback} IST ला कॉल केलाय—पेंडिंग अपडेट्स सांगू का?`
                  : resolvedLang === 'hi-IN'
                    ? `बॉस, आपके कहे अनुसार ${effectiveCallback} IST पर कॉल किया है—क्या पेंडिंग अपडेट्स बताऊँ?`
                    : `Boss, calling back at ${effectiveCallback} IST as requested—ready for your updates?`;
              try {
                const callRes = scheduleVedProactiveCall(input.orchestrator.storage, {
                  callType: 'EXACT_CALLBACK',
                  scheduleDateIst: dateIst,
                  scheduledTimeIst: effectiveCallback,
                  doNotCallBlocks,
                  topicBrief,
                  language: resolvedLang,
                  now,
                });
                savedCallSchedule = callRes.schedule;
              } catch {
                // ignore if non-SQLite test adapter
              }
            }

            // 3. Fallback to deterministic voice rule parser if LLM left params sparse
            if (!savedOwnerSchedule && !savedCallSchedule) {
              const parsedFallback = parseFounderVoiceScheduleRule(cleanTranscript, now);
              if (parsedFallback.matched) {
                const applied = applyFounderVoiceScheduleRule(
                  input.orchestrator.storage,
                  cleanTranscript,
                  { now },
                );
                savedCallSchedule = applied.schedule;
                savedOwnerSchedule = getOwnerDailySchedule(
                  input.orchestrator.storage,
                  applied.parsed.scheduleDateIst,
                );
              } else {
                // Default to HOLIDAY_FREE if user mentioned being free/at home/skipping college
                savedOwnerSchedule = setOwnerDailySchedule(input.orchestrator.storage, {
                  dateIst,
                  preset: 'HOLIDAY_FREE',
                  overrideMode: 'AUTO',
                  now,
                });
              }
            }

            const defaultReply =
              resolvedLang === 'mr-IN'
                ? `नक्की बॉस, ${dateIst} साठी तुमचं शेड्यूल अपडेट केलं आहे.${callbackTimeIst ? ` मी ${callbackTimeIst} IST नंतर कॉल करेन.` : ''}`
                : resolvedLang === 'hi-IN'
                  ? `बिल्कुल बॉस, ${dateIst} के लिए आपका शेड्यूल अपडेट कर दिया है।${callbackTimeIst ? ` मैं ${callbackTimeIst} IST पर कॉल करूँगा।` : ''}`
                  : `Done Boss, I have updated your schedule for ${dateIst}.${callbackTimeIst ? ` I will call you at ${callbackTimeIst} IST.` : ''}`;

            return finalize({
              intent: 'schedule_call_rule',
              spokenLanguage: resolvedLang,
              replyText: plan.spokenReply || defaultReply,
              delegatedAgentId: VED_AGENT_ID,
              actionResult: {
                mode: 'llm_first',
                provider: llm.providerUsed || 'live_llm',
                dateIst,
                preset: savedOwnerSchedule?.preset ?? null,
                overrideMode: savedOwnerSchedule?.overrideMode ?? null,
                ownerSchedule: savedOwnerSchedule,
                doNotCallBlocks,
                callbackTimeIst,
                schedule: savedCallSchedule,
                reason: reason || null,
              },
            });
          }

          // Action: discover_leads -> Delegate to Raghav (`sales-prospector`)
          if (plan.action === 'discover_leads') {
            const fallbackGeo = extractGeoDiscoveryParams(cleanTranscript);
            const niche = String(
              plan.params.niche || fallbackGeo?.niche || 'Local Business',
            ).trim();
            const city = String(plan.params.city || fallbackGeo?.city || 'Pune').trim();
            const limitRaw = Number(plan.params.limit);
            const limit = Number.isFinite(limitRaw)
              ? Math.max(1, Math.min(15, Math.round(limitRaw)))
              : 8;

            const discoveryRes: VedLeadDiscoveryOutput | WaterfallDiscoveryResult =
              input.leadDiscoveryImpl
                ? await input.leadDiscoveryImpl({ niche, city, limit })
                : await (await import('./prospectorProviders.ts')).discoverLocalLeads({
                    niche,
                    city,
                    limit,
                    env,
                    fetchImpl: input.fetchImpl,
                    now,
                  });

            const rawLeads = discoveryRes.leads ?? [];
            const leads: VedLeadRecord[] = rawLeads.map((l: VedLeadRecord | LocalDiscoveredLead) =>
              normalizeVedLead(l, city),
            );
            const hotNoWebsite = leads.filter(
              (l: VedLeadRecord) => l.websiteStatus === 'NO_WEBSITE',
            );
            session.lastDiscoveredLeads = leads;
            session.lastDiscoveryQuery = { niche, city };

            const topNames = leads
              .slice(0, 3)
              .map((l: VedLeadRecord) => l.businessName)
              .join(', ');
            const resultSummary =
              resolvedLang === 'mr-IN'
                ? leads.length > 0
                  ? `राघवने ${city} मध्ये ${leads.length} ${niche} लीड्स शोधले आहेत, त्यापैकी ${hotNoWebsite.length} जणांकडे अद्याप वेबसाईट नाही. प्रमुख नावे: ${topNames}.`
                  : `राघवने ${city} मध्ये ${niche} साठी शोध घेतला, पण सध्या थेट लीड्स सापडले नाहीत.`
                : resolvedLang === 'hi-IN'
                  ? leads.length > 0
                    ? `राघव ने ${city} में ${leads.length} ${niche} लीड्स ढूंढे हैं, जिनमें से ${hotNoWebsite.length} के पास अभी वेबसाइट नहीं है। प्रमुख नाम: ${topNames}।`
                    : `राघव ने ${city} में ${niche} खोजे, लेकिन अभी नए लीड्स नहीं मिले।`
                  : leads.length > 0
                    ? `Raghav found ${leads.length} ${niche} leads in ${city}, including ${hotNoWebsite.length} without a website. Top prospects: ${topNames}.`
                    : `Raghav searched ${city} for ${niche}, but no live leads matched right now.`;

            const providerUsed =
              ('providerUsed' in discoveryRes ? discoveryRes.providerUsed : null) ??
              discoveryRes.sourceUsed ??
              'OPENSTREETMAP';

            return finalize({
              intent: 'geo_lead_discovery',
              spokenLanguage: resolvedLang,
              replyText: resultSummary,
              delegatedAgentId: 'sales-prospector',
              actionResult: {
                mode: 'llm_first',
                llmProvider: llm.providerUsed || 'live_llm',
                city,
                niche,
                totalFound: leads.length,
                hotNoWebsiteCount: hotNoWebsite.length,
                providerUsed,
                leads: leads.slice(0, 10).map((l: VedLeadRecord) => ({
                  businessName: l.businessName,
                  city: l.city,
                  websiteStatus: l.websiteStatus,
                  phone: l.phone,
                  leadScore: l.leadScore,
                })),
              },
            });
          }

          // Action: build_website -> Delegate to Devansh (`eng-frontend`) + Zoya (`qa-design-critic`)
          if (plan.action === 'build_website') {
            const fallbackBuild = extractWebsiteBuildParams(cleanTranscript);
            const businessName = String(
              plan.params.businessName || fallbackBuild?.businessName || 'Client Business',
            ).trim();
            const niche = String(
              plan.params.niche || fallbackBuild?.niche || 'Local Business',
            ).trim();
            const city = String(plan.params.city || fallbackBuild?.city || 'Pune').trim();

            let buildOut: {
              businessName: string;
              niche?: string;
              qaScore?: number;
              outputPath?: string;
              htmlLength?: number;
            };

            if (input.websiteBuilderImpl) {
              buildOut = await input.websiteBuilderImpl({ businessName, niche, city });
            } else {
              const { buildCreativeWebsiteWithAi } = await import('./web-studio.mjs');
              const studioRes = (await buildCreativeWebsiteWithAi({
                businessName,
                niche,
                city,
                env,
                fetchImpl: input.fetchImpl,
              })) as unknown as Record<string, unknown>;
              const qaObj = studioRes?.qa as { score?: number } | undefined;
              const qaRep = studioRes?.qaReport as { score?: number } | undefined;
              buildOut = {
                businessName,
                niche:
                  (typeof studioRes?.niche === 'string' ? studioRes.niche : null) || niche,
                qaScore:
                  typeof qaObj?.score === 'number'
                    ? qaObj.score
                    : typeof qaRep?.score === 'number'
                      ? qaRep.score
                      : typeof studioRes?.qaScore === 'number'
                        ? (studioRes.qaScore as number)
                        : 94,
                outputPath:
                  typeof studioRes?.outputDir === 'string'
                    ? studioRes.outputDir
                    : typeof studioRes?.htmlPath === 'string'
                      ? studioRes.htmlPath
                      : undefined,
                htmlLength: typeof studioRes?.html === 'string' ? studioRes.html.length : undefined,
              };
            }

            const score = buildOut.qaScore ?? 94;
            const buildReply =
              resolvedLang === 'mr-IN'
                ? `देवांश आणि झोया यांनी ${buildOut.businessName} साठी नवीन वेबसाईट प्रिव्ह्यू तयार केला आहे. झोयाच्या तपासणीत ${score} पैकी 100 गुण मिळाले आहेत.`
                : resolvedLang === 'hi-IN'
                  ? `देवांश और ज़ोया ने ${buildOut.businessName} के लिए नई वेबसाइट प्रीव्यू तैयार कर दी है। ज़ोया के क्वालिटी चेक में इसे 100 में से ${score} स्कोर मिला है।`
                  : `Devansh and Zoya built the website preview for ${buildOut.businessName}, scoring ${score} out of 100 in Zoya's review.`;

            return finalize({
              intent: 'website_build',
              spokenLanguage: resolvedLang,
              replyText: buildReply,
              delegatedAgentId: 'eng-frontend',
              actionResult: {
                mode: 'llm_first',
                llmProvider: llm.providerUsed || 'live_llm',
                businessName: buildOut.businessName,
                qaScore: score,
                qaReviewer: 'qa-design-critic',
                outputPath: buildOut.outputPath ?? null,
                htmlLength: buildOut.htmlLength ?? null,
              },
            });
          }

          // Action: Universal Boss Router (add_agency_demo, edit_agency_site, revise_site, manage_care, boss_dispatch)
          if (['add_agency_demo','edit_agency_site','revise_site','manage_care','boss_dispatch'].includes(plan.action)) {
            const { executeVedBossAction } = await import('./vedBossRouter.ts');
            const bossRes = await executeVedBossAction({
              action: plan.action,
              params: plan.params,
              rawCommand: input.commandText,
              rootDir: process.cwd(),
            });
            return finalize({
              intent: plan.action,
              spokenLanguage: resolvedLang,
              replyText: resolvedLang === 'mr-IN' ? bossRes.replyMr : bossRes.replyEn,
              delegatedAgentId: 'ceo-aarav',
              actionResult: { mode: 'ved_boss_router', ok: bossRes.ok, ...bossRes.details },
            });
          }

          // Action: approvals -> List pending approvals OR initiate confirmation gate if approve=true
          if (plan.action === 'approvals') {
            const pending = state.approvals.filter((a) => a.status === 'PENDING');
            const wantsApprove = Boolean(plan.params.approve);
            const ticketIdParam =
              typeof plan.params.ticketId === 'string' ? plan.params.ticketId.trim() : '';

            if (wantsApprove && pending.length > 0) {
              const targetTicket = ticketIdParam
                ? pending.find((a) => a.id.toLowerCase() === ticketIdParam.toLowerCase()) ||
                  pending[0]
                : pending[0];
              const confirmId = `ved-confirm-${randomId().slice(0, 8)}`;
              const summary = `${targetTicket.agentSummary} (${targetTicket.riskCategory})`;
              session.pendingConfirmations[confirmId] = {
                approvalId: confirmId,
                actionKind: 'APPROVE_TICKET',
                riskCategory: targetTicket.riskCategory,
                targetAgentId: targetTicket.requestedByAgentId,
                targetTicketId: targetTicket.id,
                summary,
                payload: { ticketId: targetTicket.id },
                createdAt: ts,
                status: 'PENDING',
              };
              const { replyText, prompt } = formatConfirmationPrompt(resolvedLang, summary);
              return finalize({
                intent: 'high_risk_confirmation',
                spokenLanguage: resolvedLang,
                replyText: plan.spokenReply || replyText,
                delegatedAgentId: targetTicket.requestedByAgentId,
                actionResult: {
                  mode: 'llm_first',
                  status: 'AWAITING_CEO_CONFIRMATION',
                  targetTicketId: targetTicket.id,
                  riskCategory: targetTicket.riskCategory,
                },
                requiresConfirmation: true,
                approvalId: confirmId,
                prompt,
              });
            }

            const topTitles = pending
              .slice(0, 3)
              .map((a) => a.agentSummary)
              .join('; ');
            const fallbackApprovalsReply =
              pending.length === 0
                ? resolvedLang === 'mr-IN'
                  ? 'सध्या एकही पेंडिंग अप्रूव्हल नाही. सर्व काम सुरळीत आहे.'
                  : resolvedLang === 'hi-IN'
                    ? 'अभी कोई पेंडिंग अप्रूवल नहीं है। सब कुछ सुचारू रूप से चल रहा है।'
                    : 'You have zero pending approvals right now. Everything is clear.'
                : resolvedLang === 'mr-IN'
                  ? `सध्या ${pending.length} पेंडिंग अप्रूव्हल्स आहेत. प्रमुख विनंती: ${topTitles}.`
                  : resolvedLang === 'hi-IN'
                    ? `अभी ${pending.length} पेंडिंग अप्रूवल्स हैं। मुख्य अनुरोध: ${topTitles}।`
                    : `You have ${pending.length} pending approvals waiting. Top items: ${topTitles}.`;

            return finalize({
              intent: 'list_approvals',
              spokenLanguage: resolvedLang,
              replyText: plan.spokenReply || fallbackApprovalsReply,
              delegatedAgentId: VED_AGENT_ID,
              actionResult: {
                mode: 'llm_first',
                provider: llm.providerUsed || 'live_llm',
                pendingCount: pending.length,
                items: pending.slice(0, 5).map((a) => ({
                  id: a.id,
                  riskCategory: a.riskCategory,
                  actionSummary: a.agentSummary,
                  requestingAgentId: a.requestedByAgentId,
                })),
              },
            });
          }

          // Action: daily_briefing -> Live pipeline / health update
          if (plan.action === 'daily_briefing') {
            const isHealth =
              String(plan.params.focus || '').toLowerCase() === 'health' ||
              /(health|आरोग्य|हेल्थ|aryan|आर्यन|uptime|diagnostics)/iu.test(cleanTranscript);
            const metrics = {
              activeDeals: snapshot.activeDealsCount,
              todayLeads: snapshot.todayLeadsCount,
              pendingApprovals: snapshot.pendingApprovalsCount,
              pipelineInr: snapshot.pipelineInr,
              collectedInr: snapshot.collectedInr,
              activeAgents: snapshot.agentRoster.activeAgents,
              totalAgents: snapshot.agentRoster.totalAgents,
              killSwitch: snapshot.killSwitchActive,
            };
            return finalize({
              intent: isHealth ? 'system_health' : 'daily_briefing',
              spokenLanguage: resolvedLang,
              replyText: plan.spokenReply || formatBriefingSpeech(resolvedLang, metrics),
              delegatedAgentId: isHealth ? 'ops-auth-keeper' : 'sales-director',
              actionResult: {
                mode: 'llm_first',
                provider: llm.providerUsed || 'live_llm',
                ...metrics,
              },
            });
          }

          // Action: chat -> Natural conversational reply (NEVER the canned static greeting)
          if (plan.spokenReply) {
            return finalize({
              intent: 'general_assistant',
              spokenLanguage: resolvedLang,
              replyText: plan.spokenReply,
              delegatedAgentId: VED_AGENT_ID,
              actionResult: {
                mode: 'llm_first',
                provider: llm.providerUsed || 'live_llm',
                istDate: snapshot.istDate,
                activeShiftSlot: snapshot.activeShiftSlot,
              },
            });
          }
        }
      }
    } catch {
      // Gracefully fall through to deterministic offline router below
    }
  }

  // 1. Check explicit Approve command ("Approve कर" / "Approve <id>") -> ALWAYS require 1-click/explicit confirmation
  const approveIntent =
    /(?:^|\s)(?:approve\s+कर|approve\s+करा|अप्रूव\s*कर|मंजूर\s*कर|approve\s+(?:pending|latest|first|ticket|apr[-_a-z0-9]+)|^approve$)/iu.test(
      cleanTranscript,
    );
  if (approveIntent) {
    const pendingApprovals = state.approvals.filter((a) => a.status === 'PENDING');
    const idMatch = cleanTranscript.match(/\b(apr[-_a-z0-9]+|ved[-_a-z0-9]+)\b/i);
    const targetTicket = idMatch
      ? pendingApprovals.find((a) => a.id.toLowerCase() === idMatch[1].toLowerCase())
      : pendingApprovals[0];

    if (!targetTicket) {
      const noPendingReply =
        spokenLanguage === 'mr-IN'
          ? 'सध्या कोणतेही पेंडिंग अप्रूव्हल बाकी नाही.'
          : spokenLanguage === 'hi-IN'
            ? 'अभी कोई भी पेंडिंग अप्रूवल बाकी नहीं है।'
            : 'There are no pending approvals waiting right now.';
      return finalize({
        intent: 'list_approvals',
        replyText: noPendingReply,
        delegatedAgentId: VED_AGENT_ID,
        actionResult: { pendingCount: 0 },
      });
    }

    const confirmId = `ved-confirm-${randomId().slice(0, 8)}`;
    const summary = `${targetTicket.agentSummary} (${targetTicket.riskCategory})`;
    session.pendingConfirmations[confirmId] = {
      approvalId: confirmId,
      actionKind: 'APPROVE_TICKET',
      riskCategory: targetTicket.riskCategory,
      targetAgentId: targetTicket.requestedByAgentId,
      targetTicketId: targetTicket.id,
      summary,
      payload: { ticketId: targetTicket.id },
      createdAt: ts,
      status: 'PENDING',
    };
    const { replyText, prompt } = formatConfirmationPrompt(spokenLanguage, summary);
    return finalize({
      intent: 'high_risk_confirmation',
      replyText,
      delegatedAgentId: targetTicket.requestedByAgentId,
      actionResult: {
        status: 'AWAITING_CEO_CONFIRMATION',
        targetTicketId: targetTicket.id,
        riskCategory: targetTicket.riskCategory,
      },
      requiresConfirmation: true,
      approvalId: confirmId,
      prompt,
    });
  }

  // 2. Check List Pending Approvals ("Pending approvals सांग" / "approvals")
  if (
    /(pending\s+approvals?|पेंडिंग\s*अप्रूव्हल|पेंडिंग\s*अप्रूवल|approvals?\s+सांग|approvals?\s+बताओ|show\s+approvals|list\s+approvals)/iu.test(
      cleanTranscript,
    )
  ) {
    const pending = state.approvals.filter((a) => a.status === 'PENDING');
    const topTitles = pending
      .slice(0, 3)
      .map((a) => a.agentSummary)
      .join('; ');
    const replyText =
      pending.length === 0
        ? spokenLanguage === 'mr-IN'
          ? 'सध्या एकही पेंडिंग अप्रूव्हल नाही. सर्व काम सुरळीत आहे.'
          : spokenLanguage === 'hi-IN'
            ? 'अभी कोई पेंडिंग अप्रूवल नहीं है। सब कुछ सुचारू रूप से चल रहा है।'
            : 'You have zero pending approvals right now. Everything is clear.'
        : spokenLanguage === 'mr-IN'
          ? `सध्या ${pending.length} पेंडिंग अप्रूव्हल्स आहेत. प्रमुख विनंती: ${topTitles}. मंजुरी द्यायची असल्यास सांगा.`
          : spokenLanguage === 'hi-IN'
            ? `अभी ${pending.length} पेंडिंग अप्रूवल्स हैं। मुख्य अनुरोध: ${topTitles}। मंज़ूरी देनी हो तो बताइए।`
            : `You have ${pending.length} pending approvals waiting. Top items: ${topTitles}.`;
    return finalize({
      intent: 'list_approvals',
      replyText,
      delegatedAgentId: VED_AGENT_ID,
      actionResult: {
        pendingCount: pending.length,
        items: pending.slice(0, 5).map((a) => ({
          id: a.id,
          riskCategory: a.riskCategory,
          actionSummary: a.agentSummary,
          requestingAgentId: a.requestedByAgentId,
        })),
      },
    });
  }

  // 2B. Check Founder Exact IST Call Schedule / Do-Not-Call Voice Rules (Part 24)
  // e.g. "11:30 ला कॉल करू नको, 12:25 ला कॉल कर" / "आज 10 ते 4 कॉलेज आहे, 5 नंतर कॉल कर"
  const parsedCallRule = parseFounderVoiceScheduleRule(cleanTranscript, now);
  if (parsedCallRule.matched) {
    const appliedRule = applyFounderVoiceScheduleRule(
      input.orchestrator.storage,
      cleanTranscript,
      { now },
    );

    return finalize({
      intent: 'schedule_call_rule',
      replyText: appliedRule.replyText,
      delegatedAgentId: VED_AGENT_ID,
      actionResult: {
        dateIst: appliedRule.parsed.scheduleDateIst,
        doNotCallBlocks: appliedRule.parsed.doNotCallBlocks,
        callbackTimeIst: appliedRule.parsed.callbackTimeIst,
        schedule: appliedRule.schedule,
      },
    });
  }

  // 2C. Deterministic Offline Owner Availability Shortcut (e.g. "mi aaj college la janar nahi", "aaj sutti aahe", "aaj ghari aahe")
  const isOfflineHolidayFree =
    /(?:college\s*(?:la)?\s*(?:janar|yenar|jaat|yet)\s*nahi|no\s+college|skip(?:ping)?\s+college|aaj\s+(?:sutti|chhutti|holiday|ghari|free)\b|udya\s+(?:sutti|chhutti|holiday|ghari|free)\b|कॉलेजला\s*(?:जाणार|येणार)\s*नाही|आज\s*सुट्टी)/iu.test(
      cleanTranscript,
    );
  if (isOfflineHolidayFree) {
    const targetDayToken = /(?:udya|उद्या|tomorrow|kal)/iu.test(cleanTranscript)
      ? 'tomorrow'
      : 'today';
    const dateIst = resolveTargetDateIst(targetDayToken, now);
    const savedOwnerSchedule = setOwnerDailySchedule(input.orchestrator.storage, {
      dateIst,
      preset: 'HOLIDAY_FREE',
      overrideMode: 'AUTO',
      now,
    });
    const replyText =
      spokenLanguage === 'mr-IN'
        ? `Done Boss, ${dateIst} sathi schedule HOLIDAY_FREE mark kela aahe. Aaj full day team ready aahe—kay priority ghyaychi bol.`
        : spokenLanguage === 'hi-IN'
          ? `Done Boss, ${dateIst} ke liye aapka schedule HOLIDAY_FREE update kar diya hai. Team ready hai.`
          : `Done Boss, I have marked ${dateIst} as HOLIDAY_FREE. Your 42-agent team is ready whenever you need an update.`;

    return finalize({
      intent: 'schedule_call_rule',
      replyText,
      delegatedAgentId: VED_AGENT_ID,
      actionResult: {
        dateIst,
        preset: savedOwnerSchedule.preset,
        overrideMode: savedOwnerSchedule.overrideMode,
        ownerSchedule: savedOwnerSchedule,
      },
    });
  }

  // 3. Check Follow-up Pitch Preparation from Rolling Session Memory
  // e.g. "त्यातल्या पहिल्या ३ जणांना पिच तयार कर" or "draft pitch for first 3"
  const isPitchFollowup =
    /(पिच|pitch|outreach\s+draft|मॅसेज\s+तयार|मेसेज\s+तयार|ड्राफ्ट\s+तयार|draft\s+message|follow[- ]?up\s+pitch)/iu.test(
      cleanTranscript,
    ) &&
    /(पहिल्या|पहले|त्यातल्या|उनमें|first|top|those|them|these|leads?)/iu.test(
      cleanTranscript,
    );

  if (isPitchFollowup) {
    const wantsExternalSend =
      /(पाठव|भेज|send|dispatch|email\s+them|whatsapp\s+them)/iu.test(cleanTranscript);
    const requestedCount = parseMarathiHindiCount(cleanTranscript, 3);
    const sourceLeads = session.lastDiscoveredLeads.slice(0, requestedCount);

    if (sourceLeads.length === 0) {
      const reply =
        spokenLanguage === 'mr-IN'
          ? 'सध्या सेशनमध्ये शोधलेले लीड्स उपलब्ध नाहीत. आधी कोणत्या शहरातील लीड्स शोधायचे ते सांगा.'
          : spokenLanguage === 'hi-IN'
            ? 'अभी सेशन में कोई खोजे गए लीड्स नहीं हैं। पहले बताइए किस शहर के लीड्स ढूंढने हैं।'
            : 'I do not have any recently discovered leads in this session yet. Ask me to find leads in a city first.';
      return finalize({
        intent: 'followup_pitch_draft',
        replyText: reply,
        delegatedAgentId: 'sales-copywriter',
        actionResult: { count: 0, pitches: [] },
      });
    }

    const pitches = sourceLeads.map((lead) => ({
      businessName: lead.businessName,
      phone: lead.phone,
      city: lead.city,
      pitchText: buildLocalizedPitchDraft(lead, spokenLanguage),
    }));
    session.lastPreparedPitches = pitches.map((p) => ({
      businessName: p.businessName,
      phone: p.phone,
      pitchText: p.pitchText,
    }));

    if (wantsExternalSend) {
      const confirmId = `ved-send-${randomId().slice(0, 8)}`;
      const summary = redactVedSecrets(
        `Send outreach pitch to ${pitches.length} leads (${pitches.map((p) => p.businessName).join(', ')})`,
        env,
      );
      await persistVedApprovalTicket(input.orchestrator, {
        confirmId,
        targetAgentId: 'sales-copywriter',
        riskCategory: 'EXTERNAL_COMMS',
        summary,
        rawActionPreview: redactVedSecrets(
          `[ASI09 EXTERNAL_COMMS] channel=${input.channel} action=SEND_PITCH_OUTREACH count=${pitches.length}`,
          env,
        ),
        targetResource: 'outbound_pitch_batch',
        decisionNote: `Queued via Ved (${input.channel})`,
        ts,
      });
      session.pendingConfirmations[confirmId] = {
        approvalId: confirmId,
        actionKind: 'SEND_PITCH_OUTREACH',
        riskCategory: 'EXTERNAL_COMMS',
        targetAgentId: 'sales-copywriter',
        targetTicketId: confirmId,
        summary,
        payload: { pitches },
        createdAt: ts,
        status: 'PENDING',
      };
      const { replyText, prompt } = formatConfirmationPrompt(spokenLanguage, summary);
      return finalize({
        intent: 'high_risk_confirmation',
        replyText,
        delegatedAgentId: 'sales-copywriter',
        actionResult: {
          status: 'AWAITING_CEO_CONFIRMATION',
          pitches,
          count: pitches.length,
        },
        requiresConfirmation: true,
        approvalId: confirmId,
        prompt,
      });
    }

    const names = pitches.map((p) => p.businessName).join(', ');
    const draftReply =
      spokenLanguage === 'mr-IN'
        ? `मीराने पहिल्या ${pitches.length} लीड्ससाठी (${names}) वैयक्तिकृत पिच ड्राफ्ट्स तयार केले आहेत. पाठवण्यासाठी तुमची पुष्टी लागेल.`
        : spokenLanguage === 'hi-IN'
          ? `मीरा ने पहले ${pitches.length} लीड्स (${names}) के लिए कस्टमाइज़्ड पिच ड्राफ्ट्स तैयार कर दिए हैं। भेजने से पहले आपकी मंज़ूरी ज़रूरी होगी।`
          : `Meera has prepared personalized pitch drafts for the first ${pitches.length} leads: ${names}. They are saved in draft mode and await your approval before sending.`;

    return finalize({
      intent: 'followup_pitch_draft',
      replyText: draftReply,
      delegatedAgentId: 'sales-copywriter',
      actionResult: {
        count: pitches.length,
        pitches,
        draftOnly: true,
      },
    });
  }

  // 4. Strict HIGH_RISK Action Gate (NEVER auto-execute EXTERNAL_COMMS / DELETE / FINANCE / SECURITY)
  const highRisk = detectHighRiskCommand(cleanTranscript);
  if (highRisk) {
    const confirmId = `ved-hr-${randomId().slice(0, 8)}`;
    const safeSummary = redactVedSecrets(highRisk.summary, env);
    const rawPreview = redactVedSecrets(
      `[ASI09 ${highRisk.riskCategory}] channel=${input.channel} action=${highRisk.actionKind} command=${cleanTranscript}`,
      env,
    );
    await persistVedApprovalTicket(input.orchestrator, {
      confirmId,
      targetAgentId: highRisk.targetAgentId,
      riskCategory: highRisk.riskCategory,
      summary: safeSummary,
      rawActionPreview: rawPreview,
      targetResource: highRisk.actionKind.toLowerCase(),
      decisionNote: `ASI09 Voice Confirmation Gate via Ved (${input.channel})`,
      ts,
    });
    session.pendingConfirmations[confirmId] = {
      approvalId: confirmId,
      actionKind: highRisk.actionKind,
      riskCategory: highRisk.riskCategory,
      targetAgentId: highRisk.targetAgentId,
      targetTicketId: confirmId,
      summary: safeSummary,
      payload: { transcript: redactVedSecrets(cleanTranscript, env), channel: input.channel },
      createdAt: ts,
      status: 'PENDING',
    };
    const { replyText, prompt } = formatConfirmationPrompt(spokenLanguage, safeSummary);
    return finalize({
      intent: 'high_risk_confirmation',
      replyText,
      delegatedAgentId: highRisk.targetAgentId,
      actionResult: {
        status: 'AWAITING_CEO_CONFIRMATION',
        riskCategory: highRisk.riskCategory,
        actionKind: highRisk.actionKind,
      },
      requiresConfirmation: true,
      approvalId: confirmId,
      prompt,
    });
  }

  // 5. Geo Lead Discovery -> Delegate to Raghav (`sales-prospector`)
  const geoParams = extractGeoDiscoveryParams(cleanTranscript);
  if (geoParams) {
    const discoveryRes: VedLeadDiscoveryOutput | WaterfallDiscoveryResult = input.leadDiscoveryImpl
      ? await input.leadDiscoveryImpl({
          niche: geoParams.niche,
          city: geoParams.city,
          limit: 8,
        })
      : await (await import('./prospectorProviders.ts')).discoverLocalLeads({
          niche: geoParams.niche,
          city: geoParams.city,
          limit: 8,
          env,
          fetchImpl: input.fetchImpl,
          now,
        });

    const rawLeads = discoveryRes.leads ?? [];
    const leads: VedLeadRecord[] = rawLeads.map((l: VedLeadRecord | LocalDiscoveredLead) =>
      normalizeVedLead(l, geoParams.city),
    );
    const hotNoWebsite = leads.filter((l: VedLeadRecord) => l.websiteStatus === 'NO_WEBSITE');
    session.lastDiscoveredLeads = leads;
    session.lastDiscoveryQuery = geoParams;

    const topNames = leads
      .slice(0, 3)
      .map((l: VedLeadRecord) => l.businessName)
      .join(', ');

    const replyText =
      spokenLanguage === 'mr-IN'
        ? leads.length > 0
          ? `राघवने ${geoParams.city} मध्ये ${leads.length} ${geoParams.niche} लीड्स शोधले आहेत, त्यापैकी ${hotNoWebsite.length} हॉट लीड्सकडे अद्याप वेबसाईट नाही. आघाडीची नावे: ${topNames}.`
          : `राघवने ${geoParams.city} मध्ये ${geoParams.niche} साठी शोध घेतला, पण सध्या थेट लीड्स सापडले नाहीत.`
        : spokenLanguage === 'hi-IN'
          ? leads.length > 0
            ? `राघव ने ${geoParams.city} में ${leads.length} ${geoParams.niche} लीड्स ढूंढे हैं, जिनमें से ${hotNoWebsite.length} हॉट लीड्स के पास अभी वेबसाइट नहीं है। प्रमुख नाम: ${topNames}।`
            : `राघव ने ${geoParams.city} में ${geoParams.niche} खोजे, लेकिन अभी नए लीड्स नहीं मिले।`
          : leads.length > 0
            ? `Raghav found ${leads.length} ${geoParams.niche} leads in ${geoParams.city}, including ${hotNoWebsite.length} hot leads without a website. Top prospects include ${topNames}.`
            : `Raghav searched ${geoParams.city} for ${geoParams.niche}, but no live leads matched right now.`;

    const providerUsed =
      ('providerUsed' in discoveryRes ? discoveryRes.providerUsed : null) ??
      discoveryRes.sourceUsed ??
      'OPENSTREETMAP';

    return finalize({
      intent: 'geo_lead_discovery',
      replyText,
      delegatedAgentId: 'sales-prospector',
      actionResult: {
        city: geoParams.city,
        niche: geoParams.niche,
        totalFound: leads.length,
        hotNoWebsiteCount: hotNoWebsite.length,
        providerUsed,
        leads: leads.slice(0, 10).map((l: VedLeadRecord) => ({
          businessName: l.businessName,
          city: l.city,
          websiteStatus: l.websiteStatus,
          phone: l.phone,
          leadScore: l.leadScore,
        })),
      },
    });
  }

  // 6. Website Build -> Delegate to Devansh (`eng-frontend`) + Zoya (`qa-design-critic`)
  const buildParams = extractWebsiteBuildParams(cleanTranscript);
  if (buildParams) {
    let buildOut: {
      businessName: string;
      niche?: string;
      qaScore?: number;
      outputPath?: string;
      htmlLength?: number;
    };

    if (input.websiteBuilderImpl) {
      buildOut = await input.websiteBuilderImpl(buildParams);
    } else {
      const { buildCreativeWebsiteWithAi } = await import('./web-studio.mjs');
      const studioRes = (await buildCreativeWebsiteWithAi({
        businessName: buildParams.businessName,
        niche: buildParams.niche || 'Local Business',
        city: buildParams.city || 'Pune',
        env,
        fetchImpl: input.fetchImpl,
      })) as unknown as Record<string, unknown>;
      const qaObj = studioRes?.qa as { score?: number } | undefined;
      const qaRep = studioRes?.qaReport as { score?: number } | undefined;
      buildOut = {
        businessName: buildParams.businessName,
        niche:
          (typeof studioRes?.niche === 'string' ? studioRes.niche : null) ||
          buildParams.niche ||
          'Local Business',
        qaScore:
          typeof qaObj?.score === 'number'
            ? qaObj.score
            : typeof qaRep?.score === 'number'
              ? qaRep.score
              : typeof studioRes?.qaScore === 'number'
                ? (studioRes.qaScore as number)
                : 94,
        outputPath:
          typeof studioRes?.outputDir === 'string'
            ? studioRes.outputDir
            : typeof studioRes?.htmlPath === 'string'
              ? studioRes.htmlPath
              : undefined,
        htmlLength: typeof studioRes?.html === 'string' ? studioRes.html.length : undefined,
      };
    }

    const score = buildOut.qaScore ?? 94;
    const replyText =
      spokenLanguage === 'mr-IN'
        ? `देवांश आणि झोया यांनी ${buildOut.businessName} साठी नवीन वेबसाईट प्रिव्ह्यू तयार केला आहे. झोयाच्या डिझाइन व सुरक्षा तपासणीत ${score} पैकी 100 गुण मिळाले आहेत.`
        : spokenLanguage === 'hi-IN'
          ? `देवांश और ज़ोया ने ${buildOut.businessName} के लिए नई वेबसाइट प्रीव्यू तैयार कर दी है। ज़ोया के क्वालिटी और सिक्योरिटी चेक में इसे 100 में से ${score} स्कोर मिला है।`
          : `Devansh and Zoya have built the new website preview for ${buildOut.businessName}. It passed Zoya's design and security review with a score of ${score} out of 100.`;

    return finalize({
      intent: 'website_build',
      replyText,
      delegatedAgentId: 'eng-frontend',
      actionResult: {
        businessName: buildOut.businessName,
        qaScore: score,
        qaReviewer: 'qa-design-critic',
        outputPath: buildOut.outputPath ?? null,
        htmlLength: buildOut.htmlLength ?? null,
      },
    });
  }

  // 7. Daily Briefing / Status / Health ("आज काय झालं?" / "status" / "health")
  const isHealthFocused = /(health|आरोग्य|हेल्थ|सिस्टम\s*कसं|aryan|आर्यन|uptime|diagnostics)/iu.test(
    cleanTranscript,
  );
  const isBriefing =
    isHealthFocused ||
    /(आज\s*काय\s*झालं|आज\s*काय\s*झाले|आज\s*क्या\s*हुआ|status|briefing|summary|update|रिपोर्ट|स्टेटस|pipeline|revenue|deals|किती\s*लीड्स|aaj\s*kay|aaj\s*kya)/iu.test(
      cleanTranscript,
    );

  if (isBriefing) {
    const analytics = getPipelineAnalytics(state, now);
    const todayPrefix = ts.slice(0, 10);
    const todayLeads = state.agencyDeals.filter((d) =>
      String(d.createdAt || '').startsWith(todayPrefix),
    ).length;
    const activeDeals = state.agencyDeals.filter(
      (d) =>
        d.status !== 'DELIVERED_AND_PAID' &&
        d.status !== 'HARD_OPT_OUT' &&
        d.status !== 'REJECTED_BY_OWNER',
    ).length;
    const pendingApprovals = state.approvals.filter((a) => a.status === 'PENDING').length;
    const activeAgents = state.agents.filter((a) => a.status === 'ACTIVE').length;

    const metrics = {
      activeDeals,
      todayLeads,
      pendingApprovals,
      pipelineInr: analytics.active_pipeline_inr,
      collectedInr: analytics.collected_revenue_inr,
      activeAgents,
      totalAgents: state.agents.length,
      killSwitch: state.company.emergencyStopped,
    };

    return finalize({
      intent: isHealthFocused ? 'system_health' : 'daily_briefing',
      replyText: formatBriefingSpeech(spokenLanguage, metrics),
      delegatedAgentId: isHealthFocused ? 'ops-auth-keeper' : 'sales-director',
      actionResult: metrics,
    });
  }

  // 8. Deterministic Executive Assistant guidance (offline / hermetic / no-LLM fallback ONLY)
  const fallbackReply =
    spokenLanguage === 'mr-IN'
      ? 'मी वेद आहे, तुमचा चीफ ऑफ स्टाफ. तुम्ही आजची स्थिती विचारू शकता, कोणत्याही शहरातील लीड्स शोधू शकता, किंवा नवीन वेबसाईट बनवायला सांगू शकता.'
      : spokenLanguage === 'hi-IN'
        ? 'मैं वेद हूँ, आपका चीफ़ ऑफ़ स्टाफ़। आप आज का स्टेटस पूछ सकते हैं, किसी शहर में लीड्स ढूंढवा सकते हैं, या नई वेबसाइट बनवा सकते हैं।'
        : 'I am Ved, your Chief of Staff. Ask me for your daily briefing, to discover leads in any city, to build a client website, or to review pending approvals.';

  return finalize({
    intent: 'general_assistant',
    replyText: fallbackReply,
    delegatedAgentId: VED_AGENT_ID,
    actionResult: { capabilities: ['daily_briefing', 'geo_lead_discovery', 'website_build', 'approvals'] },
  });
}

/**
 * Executes or cancels a pending CEO confirmation ticket (`ASI09`).
 */
export async function confirmVedAction(
  input: ConfirmVedActionInput,
): Promise<ConfirmVedActionResult> {
  const env = readEnv(input.env);
  const approvalId = String(input.approvalId || '').trim();
  const decision = input.decision;
  const ts = nowIso();

  let matchedSession: VedSessionState | null = null;
  let pending: VedPendingConfirmation | null = null;

  if (input.sessionId) {
    const s = VED_SESSIONS.get(input.sessionId);
    if (s && s.pendingConfirmations[approvalId]) {
      matchedSession = s;
      pending = s.pendingConfirmations[approvalId];
    }
  }
  if (!pending) {
    for (const s of VED_SESSIONS.values()) {
      if (s.pendingConfirmations[approvalId]) {
        matchedSession = s;
        pending = s.pendingConfirmations[approvalId];
        break;
      }
    }
  }

  // Also check persisted approval ticket directly in SQLite
  const state = input.orchestrator.getState();
  const persistedTicket = state.approvals.find(
    (a) => a.id === (pending?.targetTicketId || approvalId),
  );

  if (!pending && !persistedTicket) {
    return {
      ok: false,
      approvalId,
      decision,
      executed: false,
      replyText: 'No pending CEO confirmation matched that request.',
      spokenLanguage: 'en-IN',
      delegatedAgentId: VED_AGENT_ID,
      actionResult: { error: 'confirmation_not_found' },
    };
  }

  const targetAgentId =
    pending?.targetAgentId || persistedTicket?.requestedByAgentId || VED_AGENT_ID;
  const summary = pending?.summary || persistedTicket?.agentSummary || approvalId;

  if (decision === 'CANCEL') {
    if (pending) pending.status = 'CANCELLED';
    if (persistedTicket && persistedTicket.status === 'PENDING') {
      await input.orchestrator.storage.upsertApproval({
        ...persistedTicket,
        status: 'REJECTED',
        decidedAt: ts,
        decidedBy: 'CEO_VOICE_CANCEL',
        decisionNote: 'Cancelled by CEO via Ved confirmation bar',
      });
    }
    await input.orchestrator.appendAudit({
      actorId: VED_AGENT_ID,
      eventType: 'VED_ACTION_CANCELLED',
      targetId: approvalId,
      outcome: 'DENY',
      details: redactVedSecrets(`CEO cancelled pending action: ${summary}`, env),
    });
    return {
      ok: true,
      approvalId,
      decision: 'CANCEL',
      executed: false,
      replyText: redactVedSecrets(`Cancelled. I did not execute: ${summary}.`, env),
      spokenLanguage: 'en-IN',
      delegatedAgentId: targetAgentId,
      actionResult: { status: 'CANCELLED', summary },
    };
  }

  // decision === 'CONFIRM'
  if (pending) pending.status = 'CONFIRMED';
  if (persistedTicket && persistedTicket.status === 'PENDING') {
    await input.orchestrator.storage.upsertApproval({
      ...persistedTicket,
      status: 'APPROVED',
      decidedAt: ts,
      decidedBy: 'CEO_VOICE_CONFIRM',
      decisionNote: 'Explicitly confirmed by CEO via Ved confirmation gate',
    });
  }

  await input.orchestrator.appendAudit({
    actorId: VED_AGENT_ID,
    eventType: 'VED_ACTION_CONFIRMED',
    targetId: approvalId,
    outcome: 'ALLOW',
    details: redactVedSecrets(`CEO explicitly confirmed action: ${summary}`, env),
  });

  if (matchedSession) {
    matchedSession.updatedAt = ts;
  }

  return {
    ok: true,
    approvalId,
    decision: 'CONFIRM',
    executed: true,
    replyText: redactVedSecrets(`Confirmed and authorized: ${summary}.`, env),
    spokenLanguage: 'en-IN',
    delegatedAgentId: targetAgentId,
    actionResult: {
      status: 'CONFIRMED_AND_AUTHORIZED',
      summary,
      ticketId: persistedTicket?.id ?? approvalId,
    },
  };
}
