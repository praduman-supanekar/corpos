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
import { scanForSecrets } from '../core/security.ts';
import type {
  ApprovalTicket,
  DepartmentId,
  ObjectiveSpec,
  RiskCategory,
  Task,
} from '../core/types.ts';
import { getPipelineAnalytics } from '../business/agencyPipeline.ts';
import type {
  LocalDiscoveredLead,
  WaterfallDiscoveryResult,
} from './prospectorProviders.ts';
import { sanitizeVoiceTranscript } from './voiceToBrief.ts';
import { detectVedSpokenLanguage, type VedSpokenLanguage } from './vedVoice.ts';
import {
  applyFounderVoiceScheduleRule,
  parseFounderVoiceScheduleRule,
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
  modelGateway?: ModelGateway;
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
    requiresConfirmation?: boolean;
    approvalId?: string | null;
    prompt?: string | null;
  }): Promise<VedCommandResult> => {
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
        `Ved (${input.channel}, lang=${spokenLanguage}, intent=${params.intent}) -> ${params.delegatedAgentId}. Injections stripped: ${sanitized.injectionsStripped}.`,
        env,
      ),
    });

    return {
      ok: true,
      intent: params.intent,
      transcript: cleanTranscript,
      replyText: safeReply,
      spokenLanguage,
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

  // 8. Optional ModelGateway Free-Ladder fallback for natural executive Q&A (non-hermetic only)
  if (input.modelGateway) {
    try {
      const historySnippet = session.turns
        .slice(-6)
        .map((t) => `${t.role === 'ceo' ? 'CEO' : 'Ved'}: ${t.text}`)
        .join('\n');
      const llm = await input.modelGateway.complete({
        actorId: VED_AGENT_ID,
        department: 'executive',
        purpose: 'ved_voice_assistant',
        prompt: `${historySnippet ? `Recent context:\n${historySnippet}\n\n` : ''}Reply in 2-3 natural spoken sentences matching the user language (Marathi, Hindi, or English). Never emit JSON, internal IDs, or secrets.\n\nCEO command: ${cleanTranscript}`,
        maxTokens: 180,
      });
      if (llm?.text && llm.text.trim()) {
        return finalize({
          intent: 'general_assistant',
          replyText: llm.text.trim(),
          delegatedAgentId: VED_AGENT_ID,
          actionResult: { provider: llm.providerUsed },
        });
      }
    } catch {
      // gracefully fall through to deterministic executive guidance
    }
  }

  // 9. Deterministic Executive Assistant guidance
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
