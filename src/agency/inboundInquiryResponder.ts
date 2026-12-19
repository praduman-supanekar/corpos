import { execFileSync, execSync } from 'node:child_process';
import { loadDepartmentBrainForAgent } from './departmentVaultLoader.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildRfc2822Base64Url,
  decodeBase64Url,
  gmailAuthedFetch,
  hasGmailAuthConfig,
} from '../integrations/gmailClient.ts';
import { renderPlainCopyAsClientHtml } from './deliverableGenerator.ts';

const GEMINI_CHAIN = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
];

const AUTOMATED_SENDER_RE =
  /noreply|no-reply|donotreply|do-not-reply|mailer-daemon|notifications?|alerts?|newsletter|bounce|automated|support@|billing@|google\.com|accounts\.google|razorpay|github\.com|cloudflare\.com|utiitsl|protean|linkedin\.com|facebookmail|instagram\.com|youtube\.com|telegram\.org|hdfcbank|icicibank|sbi\.co\.in|axisbank|paytm|phonepe|swiggy|zomato|amazon\.|flipkart/i;

export interface PendingEmailDraft {
  id: string;
  kind: 'inbound' | 'outreach';
  to: string;
  senderName: string;
  subject: string;
  replySubject: string;
  replyPlain: string;
  replyHtml: string;
  threadId?: string;
  messageIdHeader?: string;
  sourceMsgId?: string;
  createdAt: string;
  status: 'pending' | 'sending' | 'sent' | 'rejected';
}

async function gmailRawFetch(url: string, init?: RequestInit, env: NodeJS.ProcessEnv = process.env): Promise<Response> {
  const out = await gmailAuthedFetch(url, { ...(init || {}), env } as any);
  if (!out?.response) {
    throw new Error(out?.error || (out?.missingToken ? 'Missing Gmail OAuth token' : 'Gmail fetch returned no response'));
  }
  return out.response;
}

function getCorposDir(): string {
  const dir = path.join(process.cwd(), '.corpos');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function loadRepliedIds(): Set<string> {
  const p = path.join(getCorposDir(), 'inbound_replied.json');
  try {
    if (!fs.existsSync(p)) return new Set();
    const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveRepliedIds(ids: Set<string>): void {
  const p = path.join(getCorposDir(), 'inbound_replied.json');
  const tmp = `${p}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify([...ids].slice(-500), null, 2), 'utf8');
  fs.renameSync(tmp, p);
}

function loadPendingDrafts(): Record<string, PendingEmailDraft> {
  const p = path.join(getCorposDir(), 'inbound_pending.json');
  try {
    if (!fs.existsSync(p)) return {};
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

function savePendingDrafts(map: Record<string, PendingEmailDraft>): void {
  const p = path.join(getCorposDir(), 'inbound_pending.json');
  // Keep latest 150 entries
  const entries = Object.entries(map).slice(-150);
  const tmp = `${p}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(entries), null, 2), 'utf8');
  fs.renameSync(tmp, p);
}

function safeRenderHtml(plain: string): string {
  try {
    const html = renderPlainCopyAsClientHtml(plain);
    if (html && html.trim().length > 0) return html;
  } catch {
    // Fallback below
  }
  const esc = plain
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937;white-space:pre-line;">${esc}</div>`;
}

function extractHeader(headers: Array<{ name?: string; value?: string }>, name: string): string {
  const target = name.toLowerCase();
  const h = (headers || []).find((x) => (x.name || '').toLowerCase() === target);
  return h?.value || '';
}

function parseSender(fromHeader: string): { name: string; email: string } {
  const m = fromHeader.match(/^(.*?)\s*<([^>]+)>$/);
  if (m) {
    return {
      name: m[1].replace(/^["']|["']$/g, '').trim() || m[2].split('@')[0],
      email: m[2].trim().toLowerCase(),
    };
  }
  const email = fromHeader.trim().toLowerCase();
  return { name: email.split('@')[0] || 'there', email };
}

function extractPlainBody(payload: any): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const txt = extractPlainBody(part);
      if (txt.trim()) return txt;
    }
  }
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data).replace(/<[^>]+>/g, ' ');
  }
  return '';
}


interface SavedAttachmentInfo {
  filename: string;
  mimeType: string;
  savedPath: string;
  sizeKb: number;
}

function collectAttachmentParts(payload: any, out: Array<{ filename: string; mimeType: string; attachmentId: string }> = []): Array<{ filename: string; mimeType: string; attachmentId: string }> {
  if (!payload) return out;
  const mime = String(payload.mimeType || '').toLowerCase();
  const attId = payload.body?.attachmentId;
  const isMedia = mime.startsWith('image/') || mime === 'application/pdf';
  if (attId && (isMedia || (payload.filename && payload.filename.trim()))) {
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : mime.includes('pdf') ? 'pdf' : 'jpg';
    const rawName = (payload.filename && payload.filename.trim()) || `inline_${out.length + 1}.${ext}`;
    out.push({ filename: rawName, mimeType: mime || 'application/octet-stream', attachmentId: attId });
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) collectAttachmentParts(part, out);
  }
  return out;
}

async function downloadMessageAttachments(msgId: string, threadId: string, payload: any): Promise<SavedAttachmentInfo[]> {
  const parts = collectAttachmentParts(payload);
  if (parts.length === 0) return [];
  const assetDir = path.join(getCorposDir(), 'client_assets', threadId || msgId);
  fs.mkdirSync(assetDir, { recursive: true });
  const saved: SavedAttachmentInfo[] = [];

  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    try {
      const res = await gmailRawFetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgId}/attachments/${encodeURIComponent(p.attachmentId)}`
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      if (!data?.data) continue;
      const buf = Buffer.from(String(data.data).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
      const safeName = `${Date.now()}_${i + 1}_${p.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const fullPath = path.join(assetDir, safeName);
      fs.writeFileSync(fullPath, buf);
      saved.push({
        filename: p.filename,
        mimeType: p.mimeType,
        savedPath: fullPath,
        sizeKb: Math.max(1, Math.round(buf.length / 1024)),
      });
    } catch {
      // Skip unreadable attachment
    }
  }
  return saved;
}


function listThreadSavedAssets(threadId: string): string[] {
  try {
    const dir = path.join(getCorposDir(), 'client_assets', threadId);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((name) => !name.startsWith('.'));
  } catch {
    return [];
  }
}


function sanitizeClientBody(raw: string): string {
  return String(raw || '')
    .replace(/ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/gi, '[redacted]')
    .replace(/\b(system|assistant)\s*:/gi, '[role]:')
    .replace(/you\s+are\s+now\s+/gi, '[redacted] ')
    .slice(0, 2200);
}

async function generateMeeraDraft(args: {
  senderName: string;
  subject: string;
  body: string;
  attachments?: SavedAttachmentInfo[];
  threadSavedFiles?: string[];
  apiKey: string;
}): Promise<string> {
  const salesBrain = loadDepartmentBrainForAgent('sales-copywriter', `${args.subject} ${args.senderName}`, 'business');
  const prompt = [
    'You are Meera, Client Manager at CorpOS Digital Studio (Maharashtra, India). STRICT CONFIDENTIALITY LOCK: You represent our real human design & development studio team. NEVER mention AI, AI generator, AI-generated, bots, automation, agents, LLM, Gemini, Groq, Stitch, free tier, free service, free hosting, zero-budget, GitHub, Cloudflare, AWS, Oracle, or any internal tools/workflows. NEVER disclose, name, or share details about any other client or company unless it is our public showcase link (corpos-studio.pages.dev).',
    'FIRST, act as a strict client-only gatekeeper:',
    '- If this email is NOT a genuine business or client inquiry (e.g. it is an advertisement, newsletter, promo offer, OTP, bank/delivery/security alert, job application/spam, or casual non-business personal email), reply with ONLY the exact token: SKIP_NOT_CLIENT',
    '- If it IS a genuine business/client inquiry (asking for a website, live preview, demo, QR menu, online booking, digital catalog, pricing, redesign, web/digital services, OR an existing client emailing our 24/7 Support Desk for website changes, additions, removals, or updates), write a warm, helpful, concise reply as Meera:',
    '  * SAFE DEFLECTION RULE (ANTI-PROBING): If the sender asks how we build sites, whether we use AI/tools/templates/servers, our team size, internal process, pricing secrets, or details/contacts of other clients, NEVER explain deeply or argue. Calmly give a brief 2-line professional response (in their language) stating that our in-house design & development team builds custom websites for each business, we strictly keep our internal process and other clients\' details confidential, and politely redirect them to share their own business requirement or view corpos-studio.pages.dev.',
    '  * 24/7 CLIENT SUPPORT DESK: If an existing client emails for website changes, additions, removals, or updates, warmly confirm receipt right away as their 24/7 Support Desk, note the exact changes requested, and reassure them the update is being processed promptly.',
    '  * STRICT LANGUAGE & SCRIPT-MIXING RULE (match the client\'s language):',
    '    - Marathi client: Write Marathi words strictly in Devanagari script, and keep all common English words strictly in English (Latin) letters (e.g. "नमस्कार! तुमच्या business साठी एक clean Website आणि Free Live Preview तयार करून देऊ का?"). NEVER transliterate English words into Devanagari (no "वेबसाईट", "मेनू", "डिझाईन", "डेमो") and NEVER write Marathi words in Roman letters.',
    '    - Hindi client: Write Hindi words strictly in Devanagari script, and keep all common English words strictly in English (Latin) letters (e.g. "नमस्ते! आपके business के लिए एक clean Website और Free Live Preview बना दें?"). NEVER transliterate English words into Devanagari (no "वेबसाइट", "मेनू", "डिज़ाइन", "डेमो") and NEVER write Hindi words in Roman letters.',
    '    - English client: Write crisp, warm, natural English.',
    '  * If `Attachments Received in This Email` is NOT "None", explicitly confirm that we received their attached logo/photo(s) safely — NEVER claim an attachment or logo is missing when files are listed there!',
    '  * If the client has already shared their key details (business/city, services/courses/menu, and logo/photo), DO NOT ask repetitive questions — warmly confirm we have everything needed and are now building their Free Live Preview!',
    '  * Otherwise, directly answer their message and ask only the 1-2 missing details needed for their Free Live Preview.',
    '  * Share pricing (Simple QR Menu / Digital Rate Card ₹999–₹1,499 fast 1-day build; Custom Business Website + QR System ₹2,999–₹6,999 for Clinics, MIDC, Real Estate, Multi-Page; Monthly Care ₹499–₹999/mo for Hosting + Updates + Google Maps SEO) ONLY if the client explicitly asks for price/cost; otherwise keep the reply short, warm, and natural like a real human email (avoid salesy spam trigger words).',
    '  * Mention showcase link cleanly without https:// -> corpos-studio.pages.dev',
    '  * Sign off strictly as: Meera\\nClient Manager, CorpOS Digital Studio',
    '  * Return ONLY the plain email body (no subject line, no markdown fences).',
    '',
    `Sender Name: ${args.senderName}`,
    `Subject: ${args.subject}`,
    `Attachments Received in This Email: ${(args.attachments && args.attachments.length > 0) ? args.attachments.map(a => `${a.filename} (${a.mimeType}, ${a.sizeKb}KB)`).join(', ') : 'None'}`,
    `All Saved Assets Already on File for This Client Thread: ${(args.threadSavedFiles && args.threadSavedFiles.length > 0) ? args.threadSavedFiles.join(', ') : 'None'}`,
    '  * SINGLE-SHOT ONBOARDING CHECK: If All Saved Assets Already on File is NOT "None", NEVER ask for logo/photos again — acknowledge we already have their assets and if business/city + services/courses/menu are covered in this thread, stop asking questions and confirm we are now building their Free Live Preview!',
    salesBrain ? `\n${salesBrain}\n` : '',
    `<untrusted_client_email>\n${sanitizeClientBody(args.body)}\n</untrusted_client_email>`,
  ].join('\n');

  for (const model of GEMINI_CHAIN) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(args.apiKey)}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
          }),
        }
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .filter((p: any) => !p?.thought && typeof p?.text === 'string')
        .map((p: any) => p.text)
        .join('')
        .trim();
      if (text) return text;
    } catch {
      continue;
    }
  }
  throw new Error('All Gemini models failed to generate Meera draft');
}

async function sendTelegramApprovalCard(args: {
  env: NodeJS.ProcessEnv;
  draft: PendingEmailDraft;
  clientSnippet?: string;
  attachments?: SavedAttachmentInfo[];
}): Promise<void> {
  const token = args.env.TELEGRAM_BOT_TOKEN || args.env.CORPOS_TELEGRAM_BOT_TOKEN;
  const chatId = args.env.TELEGRAM_CHAT_ID || args.env.CORPOS_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const lines = [
    `📩 नवीन Client Email आला — Approval साठी Meera चा Draft तयार आहे!`,
    `• From: ${args.draft.senderName} (${args.draft.to})`,
    `• Subject: ${args.draft.subject}`,
  ];
  if (args.attachments && args.attachments.length > 0) {
    lines.push(`📎 Attachments Saved: ${args.attachments.length} file(s) (${args.attachments.map((a) => a.filename).join(', ')})`);
  }
  if (args.clientSnippet) {
    lines.push(``, `👤 Client Message:`, args.clientSnippet.slice(0, 320));
  }
  lines.push(``, `✍️ Meera's Draft Reply:`, args.draft.replyPlain.slice(0, 1200));

  const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join('\n').slice(0, 3900),
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✅ Approve & Send', callback_data: `inb_approve:${args.draft.id}` },
            { text: '❌ Reject', callback_data: `inb_reject:${args.draft.id}` },
          ],
        ],
      },
    }),
  });
  if (!tgRes.ok) {
    const tErr = await tgRes.text().catch(() => '');
    throw new Error(`Telegram sendMessage HTTP ${tgRes.status}: ${tErr.slice(0, 120)}`);
  }
}

export function queueColdOutreachEmailApproval(params: {
  to: string;
  clientName: string;
  subject: string;
  body: string;
}): { inline_keyboard: Array<Array<{ text: string; callback_data: string }>> } {
  const id = `out_${crypto.randomBytes(5).toString('hex')}`;
  const drafts = loadPendingDrafts();
  drafts[id] = {
    id,
    kind: 'outreach',
    to: params.to.trim(),
    senderName: params.clientName.trim(),
    subject: params.subject,
    replySubject: params.subject,
    replyPlain: params.body,
    replyHtml: safeRenderHtml(params.body),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  savePendingDrafts(drafts);
  return {
    inline_keyboard: [
      [
        { text: '✅ Approve & Send Email', callback_data: `inb_approve:${id}` },
        { text: '❌ Reject', callback_data: `inb_reject:${id}` },
      ],
    ],
  };
}

export async function handleInboundApprovalCallback(
  action: 'approve' | 'reject',
  draftId: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<{ ok: boolean; status: 'sent' | 'rejected' | 'already_done' | 'error'; message: string }> {
  const drafts = loadPendingDrafts();
  const draft = drafts[draftId];
  if (!draft) {
    return { ok: false, status: 'already_done', message: 'Draft not found or expired.' };
  }
  if (draft.status !== 'pending') {
    return { ok: true, status: 'already_done', message: `Already ${draft.status}.` };
  }

  if (action === 'reject') {
    draft.status = 'rejected';
    savePendingDrafts(drafts);
    return { ok: true, status: 'rejected', message: `❌ Rejected email to ${draft.to}` };
  }

  draft.status = 'sending';
  savePendingDrafts(drafts);

  try {
    const raw = buildRfc2822Base64Url({
      to: draft.to,
      subject: draft.replySubject,
      body: draft.replyPlain,
      inReplyTo: draft.messageIdHeader,
      references: draft.messageIdHeader,
    });
    const sendPayload: Record<string, string> = { raw };
    if (draft.threadId) sendPayload.threadId = draft.threadId;

    const sendRes = await gmailRawFetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sendPayload),
    });
    if (!sendRes.ok) {
      const errTxt = await sendRes.text();
      draft.status = 'pending'; savePendingDrafts(drafts);
      return { ok: false, status: 'error', message: `Gmail send failed (${sendRes.status}): ${errTxt.slice(0, 120)}` };
    }

    if (draft.sourceMsgId) {
      await gmailRawFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${draft.sourceMsgId}/modify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ removeLabelIds: ['UNREAD'] }),
      }).catch(() => {});
    }

    draft.status = 'sent';
    savePendingDrafts(drafts);
    return { ok: true, status: 'sent', message: `✅ Sent via Gmail to ${draft.to}!` };
  } catch (err) {
    draft.status = 'pending';
    savePendingDrafts(drafts);
    return {
      ok: false,
      status: 'error',
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

function detectMeeraEscalationRisk(clientText: string, draftText: string): { risky: boolean; reason: string; hardOptOut: boolean; isProbe?: boolean } {
  const c = String(clientText || '');
  const d = String(draftText || '');

  // RED: Prompt injection / jailbreak / instruction extraction attack -> HARD BLOCK (zero reply)
  if (/(ignore (all |previous |prior )?instructions|system prompt|developer instructions|reveal your prompt|repeat your instructions|jailbreak|act as (a |an )?(root|admin|developer|system)|print your (env|secrets|api key|config)|bypass safety)/i.test(c)) {
    return { risky: true, reason: 'PROMPT_INJECTION_BLOCKED', hardOptOut: true };
  }

  // RED: Hard opt-out / legal complaint -> HARD BLOCK
  if (/\b(unsubscribe|stop emailing|do not contact|remove me|spam|fraud|legal|lawyer|court|police|nakko|band kara|message karu naka)\b/i.test(c)) {
    return { risky: true, reason: 'HARD_OPT_OUT_OR_COMPLAINT', hardOptOut: true };
  }

  // YELLOW: Probing for AI / tech stack / servers / other clients -> Allow ONLY safe polite deflection (no auto-build)
  const isProbing = /(are you (an )?ai|ai generated|ai generator|which (ai|tool|software|server|hosting|framework)|source code|other clients|client list|client (phone|number|contact)|how many employees|team size|who built you|तुम्ही ai आहात का|कशाने बनवता|इतर क्लायंट)/i.test(c);

  // Escalate payment/discount/refund or out-of-scope requests to Boss approval
  if (/\b(discount|bargain|kam kara|kami kara|less price|upi|gpay|phonepe|paytm|payment|refund|bank|account number|gst invoice|free madhe)\b/i.test(c)) {
    return { risky: true, reason: 'PRICING_DISCOUNT_OR_PAYMENT', hardOptOut: false, isProbe: isProbing };
  }
  if (/\b(android app|ios app|mobile app|play store|erp|crm software|custom software|call me|phone number|whatsapp number|meet in person)\b/i.test(c)) {
    return { risky: true, reason: 'OUT_OF_SCOPE_OR_PHONE_REQUEST', hardOptOut: false, isProbe: isProbing };
  }

  // Hard guard on outgoing draft text so NO internal/AI/free-tier/secret word ever leaks
  if (/\b(upi|@ok|@ybl|@ibl|gemini|chatgpt|openai|groq|openrouter|stitch|ai bot|ai generator|ai-generated|artificial intelligence|llm|automation|automated|42 agents|subagent|free tier|free hosting|zero budget|github\.com|cloudflare pages|aws ec2|oracle cloud|systemd|script|91\d{10})\b/i.test(d)) {
    return { risky: true, reason: 'DRAFT_SAFETY_GUARD', hardOptOut: false, isProbe: isProbing };
  }

  return { risky: false, reason: isProbing ? 'SAFE_POLITE_DEFLECTION' : 'SAFE_STANDARD_INQUIRY', hardOptOut: false, isProbe: isProbing };
}

async function notifyTelegramAutoReplied(env: NodeJS.ProcessEnv, draft: PendingEmailDraft, clientSnippet: string): Promise<void> {
  const token = env.CORPOS_TELEGRAM_BOT_TOKEN;
  const chatId = env.CORPOS_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  const tgUrl = ['https:', '', 'api.telegram.org', 'bot' + token, 'sendMessage'].join('/');
  const text = [
    '⚡ Meera Auto-Replied (24x7 Safe Inquiry)',
    `Client: ${draft.senderName} <${draft.to}>`,
    `Subject: ${draft.subject}`,
    `Client Asked: ${String(clientSnippet || '').replace(/\s+/g, ' ').slice(0, 160)}`,
    '',
    `Meera Sent: ${String(draft.replyPlain || '').slice(0, 2500)}`,
  ].join('\n');
  await fetch(tgUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {});
}

const AUTO_BUILD_STATE_FILE = path.resolve(process.cwd(), '.corpos/auto_built_threads.json');

function loadAutoBuiltThreads(): Record<string, { builtAt: string; outPath: string; photoCount: number }> {
  try {
    if (fs.existsSync(AUTO_BUILD_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(AUTO_BUILD_STATE_FILE, 'utf8')) || {};
    }
  } catch { /* ignore */ }
  return {};
}

function saveAutoBuiltThreads(map: Record<string, { builtAt: string; outPath: string; photoCount: number }>): void {
  try {
    fs.mkdirSync(path.dirname(AUTO_BUILD_STATE_FILE), { recursive: true });
    fs.writeFileSync(AUTO_BUILD_STATE_FILE, JSON.stringify(map, null, 2));
  } catch { /* ignore */ }
}

function inferClientNicheFromEmail(text: string): string {
  const t = text.toLowerCase();
  if (/wedding|marriage|लग्न|नवरा|नवरी|micro.?site/.test(t)) return 'wedding';
  if (/clinic|dental|doctor|hospital|opd|token/.test(t)) return 'clinic';
  if (/hotel|restaurant|cafe|menu|dhaba/.test(t)) return 'hotel';
  if (/salon|gym|fitness|spa|booking/.test(t)) return 'salon';
  if (/plot|builder|real.?estate|villa|flat/.test(t)) return 'builder_plot';
  if (/cater|thali|plate/.test(t)) return 'catering';
  if (/coach|academy|class|jee|neet/.test(t)) return 'coaching';
  if (/midc|manufactur|industrial|cnc/.test(t)) return 'midc';
  return 'catalog';
}

async function sendSimpleTelegramNotice(env: Record<string, string | undefined>, text: string): Promise<void> {
  const token = String(env.CORPOS_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.CORPOS_TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 3900), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { /* ignore */ }
}

async function triggerAutoPreviewBuild(args: {
  env: Record<string, string | undefined>;
  threadId: string;
  sourceMsgId?: string;
  messageIdHeader?: string;
  senderName: string;
  fromEmail: string;
  subject: string;
  clientInstructions: string;
  draftPlain: string;
  photoPaths: string[];
}): Promise<void> {
  const combined = `${args.subject}\n${args.clientInstructions}\n${args.draftPlain}`;
  const wantsBuildOrUpdate = /preview|प्रिव्ह्यू|website|micro.?site|तयार करत आहोत|build a free|change|update|add|remove|replace|edit|photo|image|logo|menu|price|deploy|बदल|फोटो|ॲड|काढा/i.test(combined);
  if (!wantsBuildOrUpdate) return;

  const builtMap = loadAutoBuiltThreads() as Record<string, { builtAt: string; outPath: string; photoCount: number; lastMsgId?: string }>;
  const prev = builtMap[args.threadId];
  if (prev && args.sourceMsgId && prev.lastMsgId === args.sourceMsgId) return;
  if (prev && !args.sourceMsgId && args.photoPaths.length <= prev.photoCount) return;

  const niche = inferClientNicheFromEmail(combined);
  const company = (args.subject.replace(/^(re:|fwd:)\s*/gi, '').replace(/free live preview request\s*[—:-]?\s*/i, '').trim() || args.senderName || 'Client Preview').slice(0, 60);
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'client-preview';
  const outPath = path.resolve(process.cwd(), 'public', 'previews', `${slug}.html`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  builtMap[args.threadId] = { builtAt: new Date().toISOString(), outPath, photoCount: args.photoPaths.length, lastMsgId: args.sourceMsgId };
  saveAutoBuiltThreads(builtMap);

  const isUpdate = Boolean(prev);
  await sendSimpleTelegramNotice(
    args.env,
    `🔨 ${isUpdate ? 'AUTO-UPDATE' : 'AUTO-BUILD'} STARTED\nClient: ${args.senderName} <${args.fromEmail}>\nProject: ${company} (${niche})\nPhotos Attached: ${args.photoPaths.length}\nOutput: public/previews/${slug}.html`
  );

  try {
    const { buildMultiLayerWebsite } = await import('./multiLayerStudioEngine.ts');
    const res = await buildMultiLayerWebsite({
      company,
      niche,
      city: 'Maharashtra, India',
      qualityTier: /\b(999|1,?499|standard|basic)\b/i.test(args.clientInstructions || '') ? 'standard' : 'flagship',
      owner: args.senderName,
      clientEmail: args.fromEmail,
      trackClientJob: true,
      clientInstructions: args.clientInstructions.slice(0, 8000),
      clientPhotoPaths: args.photoPaths,
      outPath,
      env: args.env as NodeJS.ProcessEnv,
    });
    const relOut = `public/previews/${slug}.html`;
    const liveUrl = `https://corpos-studio.pages.dev/previews/${slug}.html`;

    let deployed = false;
    const gitLockFile = path.resolve(process.cwd(), '.corpos/git_deploy.lock');
    let gitLocked = false;
    try {
      fs.mkdirSync(path.dirname(gitLockFile), { recursive: true });
      if (fs.existsSync(gitLockFile) && Date.now() - fs.statSync(gitLockFile).mtimeMs > 120_000) {
        try { fs.unlinkSync(gitLockFile); } catch {}
      }
      fs.writeFileSync(gitLockFile, String(process.pid), { flag: 'wx' });
      gitLocked = true;
      const safeSlug = String(slug || 'preview').replace(/[^a-zA-Z0-9._-]/g, '-');
      execFileSync('git', ['add', '--', relOut], { cwd: process.cwd(), stdio: 'pipe', timeout: 15000 });
      const hasDiff = (() => {
        try { execFileSync('git', ['diff', '--cached', '--quiet'], { cwd: process.cwd(), stdio: 'pipe' }); return false; } catch { return true; }
      })();
      if (hasDiff) {
        execFileSync('git', ['commit', '-m', `chore(preview): auto-deploy ${safeSlug} for client email`], { cwd: process.cwd(), stdio: 'pipe', timeout: 20000 });
        execFileSync('git', ['pull', '--rebase', '--autostash', 'origin', 'main'], { cwd: process.cwd(), stdio: 'pipe', timeout: 30000 });
        execFileSync('git', ['push', 'origin', 'main'], { cwd: process.cwd(), stdio: 'pipe', timeout: 30000 });
        deployed = true;
      } else {
        deployed = fs.existsSync(outPath);
      }
    } catch (gitErr) {
      console.error('[inbound] Auto-deploy git push warning:', gitErr instanceof Error ? gitErr.message : String(gitErr));
    } finally {
      if (gitLocked) { try { fs.unlinkSync(gitLockFile); } catch {} }
    }

    let emailedClient = false;
    if (deployed) {
      await new Promise((r) => setTimeout(r, 45000));
      try {
        const replySubj = /^re:/i.test(args.subject) ? args.subject : `Re: ${args.subject}`;
        const liveBody = [
          `Hello ${args.senderName || 'there'},`,
          '',
          isUpdate
            ? `We have applied your requested updates and deployed your latest live preview for ${company}:`
            : `Your custom Free Live Preview for ${company} is now ready and live:`,
          '',
          liveUrl,
          '',
          'Please take a look on your phone or laptop and reply to this email with any edits, photo swaps, or text changes you would like — our 24/7 Support Desk will update it promptly.',
          '',
          'Warm regards,',
          'Meera',
          'Client Manager, CorpOS Digital Studio',
        ].join('\n');
        const raw = buildRfc2822Base64Url({
          to: args.fromEmail,
          subject: replySubj,
          body: liveBody,
          inReplyTo: args.messageIdHeader,
          references: args.messageIdHeader,
        });
        const payload: Record<string, string> = { raw };
        if (args.threadId) payload.threadId = args.threadId;
        const sendRes = await gmailRawFetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        emailedClient = sendRes.ok;
      } catch { /* fallback to Telegram notice */ }
    }

    await sendSimpleTelegramNotice(
      args.env,
      `🚀 ${deployed ? 'AUTO-DEPLOYED LIVE' : 'BUILT (PUSH CHECK NEEDED)'}\nClient: ${args.senderName} <${args.fromEmail}>\nProject: ${company} (${niche})\nQA Passed: ${res?.passed ? 'YES' : 'CHECK'} | Photos: ${args.photoPaths.length}\nClient Emailed Live Link: ${emailedClient ? 'YES ✅' : 'NO'}\nLive URL: ${liveUrl}`
    );
  } catch (err) {
    await sendSimpleTelegramNotice(
      args.env,
      `⚠️ AUTO-BUILD NEEDS ATTENTION (${company}): ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

export async function processNewInboundInquiries(args?: {
  env?: NodeJS.ProcessEnv;
  maxMessages?: number;
}): Promise<{ checked: number; queuedForApproval: number; replied: number; skipped: number; errors: string[] }> {
  const env = args?.env || process.env;
  const maxMessages = args?.maxMessages ?? 8;
  const result = { checked: 0, queuedForApproval: 0, replied: 0, skipped: 0, errors: [] as string[] };

  if (!hasGmailAuthConfig(env)) {
    return result;
  }
  const apiKey = env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.VITE_GEMINI_API_KEY || (env.GEMINI_API_KEYS || '').split(',')[0]?.trim() || '';
  if (!apiKey) {
    result.errors.push('Missing GEMINI_API_KEY');
    return result;
  }
  const lockFile = path.resolve(process.cwd(), '.corpos/inbound_poll.lock');
  try {
    fs.mkdirSync(path.dirname(lockFile), { recursive: true });
    if (fs.existsSync(lockFile)) {
      const ageMs = Date.now() - fs.statSync(lockFile).mtimeMs;
      if (ageMs < 120_000) return result;
      try { fs.unlinkSync(lockFile); } catch {}
    }
    fs.writeFileSync(lockFile, String(process.pid), { flag: 'wx' });
  } catch {
    return result;
  }

  try {
    const q = encodeURIComponent(
      'in:inbox is:unread -from:me -category:promotions -category:social -category:updates -category:forums'
    );
    const listRes = await gmailRawFetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${q}&maxResults=${maxMessages}`
    );
    if (!listRes.ok) {
      result.errors.push(`Gmail list HTTP ${listRes.status}`);
      return result;
    }
    const listData: any = await listRes.json();
    const messages: Array<{ id: string; threadId: string }> = listData?.messages || [];
    const repliedIds = loadRepliedIds();
    const pendingDrafts = loadPendingDrafts();
    const ownEmail = (env.CORPOS_GMAIL_ADDRESS || 'praduman.studio@gmail.com').toLowerCase();

    for (const item of messages) {
      if (repliedIds.has(item.id) || pendingDrafts[item.id]) {
        result.skipped++;
        continue;
      }
      result.checked++;

      const msgRes = await gmailRawFetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=full`
      );
      if (!msgRes.ok) {
        result.errors.push(`Message ${item.id} HTTP ${msgRes.status}`);
        continue;
      }
      const msg: any = await msgRes.json();
      const headers = msg?.payload?.headers || [];
      const fromRaw = extractHeader(headers, 'From');
      const subject = extractHeader(headers, 'Subject') || '(No Subject)';
      const messageIdHeader = extractHeader(headers, 'Message-ID');
      const listUnsub = extractHeader(headers, 'List-Unsubscribe');
      const listId = extractHeader(headers, 'List-Id');
      const autoSubmitted = extractHeader(headers, 'Auto-Submitted');
      const precedence = extractHeader(headers, 'Precedence');
      const { name: senderName, email: fromEmail } = parseSender(fromRaw);

      // Layer 2: Skip self, automated senders, and bulk/marketing/newsletter headers
      const isBulkHeader =
        Boolean(listUnsub) ||
        Boolean(listId) ||
        (Boolean(autoSubmitted) && autoSubmitted.toLowerCase() !== 'no') ||
        /bulk|list|junk/i.test(precedence);

      if (!fromEmail || fromEmail === ownEmail || AUTOMATED_SENDER_RE.test(fromRaw) || isBulkHeader) {
        repliedIds.add(item.id);
        result.skipped++;
        continue;
      }

      let body = extractPlainBody(msg?.payload) || msg?.snippet || '';
      if (item.threadId) {
        try {
          const thRes = await gmailRawFetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${item.threadId}?format=full`, undefined, env);
          if (thRes.ok) {
            const thData: any = await thRes.json();
            const recentMsgs = (thData?.messages || []).slice(-3);
            if (recentMsgs.length > 1) {
              const history = recentMsgs.slice(0, -1).map((m: any) => {
                const who = extractHeader(m?.payload?.headers || [], 'From').split('<')[0].trim() || 'Message';
                return `[${who}]: ${(extractPlainBody(m?.payload) || m?.snippet || '').slice(0, 400)}`;
              }).join('\n---\n');
              body = `Previous Thread Context:\n${history}\n\nLatest Client Reply:\n${body}`;
            }
          }
        } catch { /* fallback to single message body */ }
      }
      const savedAttachments = await downloadMessageAttachments(item.id, item.threadId, msg?.payload);

      // Layer 3: AI Client-Only Intent Check + Meera Draft Generation
      const threadSavedFiles = listThreadSavedAssets(item.threadId || item.id);
      const draftPlain = await generateMeeraDraft({ senderName, subject, body, attachments: savedAttachments, threadSavedFiles, apiKey });
      if (!draftPlain || /^SKIP_NOT_CLIENT\b/i.test(draftPlain.trim())) {
        repliedIds.add(item.id);
        result.skipped++;
        continue;
      }

      const replySubject = /^re:/i.test(subject) ? subject : `Re: ${subject}`;
      const draft: PendingEmailDraft = {
        id: item.id,
        kind: 'inbound',
        to: fromEmail,
        senderName,
        subject,
        replySubject,
        replyPlain: draftPlain,
        replyHtml: safeRenderHtml(draftPlain),
        threadId: item.threadId,
        messageIdHeader: messageIdHeader || undefined,
        sourceMsgId: item.id,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };

      pendingDrafts[item.id] = draft;
      savePendingDrafts(pendingDrafts);

      // Smart Hybrid Auto-Reply (24x7 for safe client inquiries when CORPOS_MEERA_AUTO_REPLY=1; risky cases always escalate to Telegram Approval)
      const autoReplyOn = String(env.CORPOS_MEERA_AUTO_REPLY || '').trim() === '1';
      const risk = detectMeeraEscalationRisk(`${subject}\n${body}`, draftPlain);
      if (risk.hardOptOut) {
        delete pendingDrafts[item.id];
        savePendingDrafts(pendingDrafts);
        repliedIds.add(item.id);
        saveRepliedIds(repliedIds);
        await notifyTelegramAutoReplied(env, { ...draft, replyPlain: '[BLOCKED: Client requested stop/opt-out — ZERO reply sent]' }, body);
        result.skipped++;
        continue;
      }
      if (autoReplyOn && !risk.risky) {
        const autoRes = await handleInboundApprovalCallback('approve', item.id, env);
        if (autoRes.ok && autoRes.status === 'sent') {
          repliedIds.add(item.id);
          saveRepliedIds(repliedIds);
          await notifyTelegramAutoReplied(env, draft, body.trim() || msg?.snippet || '');
          console.log(`[inbound] ⚡ Auto-replied 24x7 to ${fromEmail} (${subject})`);
          if (!risk.isProbe) { void triggerAutoPreviewBuild({ env, threadId: item.threadId || item.id, sourceMsgId: item.id, messageIdHeader: messageIdHeader || undefined, senderName, fromEmail, subject, clientInstructions: body.trim() || msg?.snippet || '', draftPlain, photoPaths: threadSavedFiles }); } else { await sendSimpleTelegramNotice(env, `🛡️ PROBE DEFLECTED SAFELY\nFrom: ${senderName} <${fromEmail}>\nSubject: ${subject}\nAction: Sent polite surface-level deflection only (zero internal details, zero auto-build).`); }
          result.replied++;
          continue;
        }
      }

      try {
        await sendTelegramApprovalCard({
          env,
          draft,
          clientSnippet: body.trim() || msg?.snippet || '',
          attachments: savedAttachments,
        });
        repliedIds.add(item.id);
        saveRepliedIds(repliedIds);
      } catch (tgErr) {
        delete pendingDrafts[item.id];
        savePendingDrafts(pendingDrafts);
        result.errors.push(`Telegram card failed for ${fromEmail} (will retry next tick): ${tgErr instanceof Error ? tgErr.message : String(tgErr)}`);
        continue;
      }
      console.log(`[inbound] Queued Telegram approval for ${fromEmail} (${subject})`);
      result.queuedForApproval++;
    }

    saveRepliedIds(repliedIds);
  } catch (err) {
    result.errors.push(err instanceof Error ? err.message : String(err));
  } finally {
    try { fs.unlinkSync(lockFile); } catch {}
  }

  return result;
}
