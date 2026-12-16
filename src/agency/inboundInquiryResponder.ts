import fs from 'node:fs';
import path from 'node:path';
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import {
  buildRfc2822Base64Url,
  decodeBase64Url,
  gmailAuthedFetch,
  hasGmailAuthConfig,
} from '../integrations/gmailClient.ts';

async function gmailRawFetch(url: string, init?: RequestInit): Promise<Response> {
  const out = await gmailAuthedFetch(url, init);
  if (!out?.response) {
    throw new Error(out?.error || (out?.missingToken ? 'Missing Gmail OAuth token' : 'Gmail fetch returned no response'));
  }
  return out.response;
}
import { renderPlainCopyAsClientHtml } from './deliverableGenerator.ts';

const GEMINI_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

const AUTOMATED_SENDER_RE =
  /noreply|no-reply|donotreply|mailer-daemon|notifications?|alerts?|newsletter|bounce|automated|google\.com|accounts\.google|razorpay|github\.com|cloudflare\.com|utiitsl|protean|linkedin\.com|facebookmail|instagram\.com|youtube\.com|telegram\.org/i;

function loadRepliedIds(storePath: string): Set<string> {
  try {
    if (!fs.existsSync(storePath)) return new Set();
    const arr = JSON.parse(fs.readFileSync(storePath, 'utf8') || '[]');
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

function saveRepliedIds(storePath: string, ids: Set<string>): void {
  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  fs.writeFileSync(storePath, JSON.stringify([...ids].slice(-500), null, 2), 'utf8');
}

function extractHeader(headers: Array<{ name?: string; value?: string }>, name: string): string {
  const target = name.toLowerCase();
  const h = (headers || []).find((x) => String(x?.name || '').toLowerCase() === target);
  return String(h?.value || '').trim();
}

function parseEmailAddress(fromHeader: string): { name: string; email: string } {
  const m = fromHeader.match(/^(.*?)\s*<([^>]+)>$/);
  if (m) {
    return { name: m[1].replace(/^["']|["']$/g, '').trim(), email: m[2].trim().toLowerCase() };
  }
  const email = fromHeader.trim().toLowerCase();
  return { name: email.split('@')[0] || 'there', email };
}

function extractPlainTextBody(payload: any): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const t = extractPlainTextBody(part);
      if (t) return t;
    }
  }
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data).replace(/<[^>]+>/g, ' ');
  }
  return '';
}

async function generateMeeraInboundReply(args: {
  senderName: string;
  subject: string;
  bodyText: string;
  env: Record<string, string | undefined>;
}): Promise<string> {
  const apiKey = String(
    args?.env.CORPOS_GEMINI_KEY ||
      args?.env.GEMINI_API_KEY ||
      args?.env.CORPOS_GEMINI_API_KEY ||
      args?.env.GOOGLE_API_KEY ||
      '',
  ).trim();

  const fallback = `नमस्कार ${args?.senderName},\n\nCorpOS Digital Studio ला email केल्याबद्दल धन्यवाद! तुमचा message मिळाला.\n\nआम्ही Maharashtra मधील businesses साठी fast, mobile-friendly Websites बनवतो:\n• Managed Live Care Plan: ₹399–₹1,499 setup + ₹199–₹399/month (hosting + updates सह)\n• One-Time HTML File Plan: ₹699–₹2,499 one-time (₹0/month)\n\nतुमच्या business चा free custom Website preview तयार करण्यासाठी फक्त तुमचं Business Name, City आणि तुमच्या services बद्दल २ ओळी reply मध्ये पाठवा.\n\nधन्यवाद,\nMeera — Client Manager, CorpOS Digital Studio\ncorpos-studio.pages.dev`;

  if (!apiKey) return fallback;

  const prompt = [
    'You are Meera, Client Manager at CorpOS Digital Studio (Pune, Maharashtra).',
    'Write a warm, concise, natural human reply (80-130 words) to this incoming client email.',
    'STRICT RULES:',
    '- NEVER mention AI, bot, automation, or agent. You are a real Client Manager named Meera.',
    '- Match the sender language naturally:',
    '  * If Marathi: write warm conversational Marathi in Devanagari, keeping simple English words strictly in English letters (Website, Live Demo, Preview, Price, Hosting, Design).',
    '  * If Hindi: write warm conversational Hinglish with English words in English letters.',
    '  * If English: write crisp, friendly English.',
    '- Directly answer their question. Mention our verified pricing briefly if relevant: Managed Live Care (₹399–₹1,499 setup + ₹199–₹399/mo) or One-Time HTML File (₹699–₹2,499 one-time, ₹0/mo).',
    '- Invite them to share their Business Name, City, and 2 lines about their work for a FREE custom Website preview.',
    '- Sign off strictly as: Meera — Client Manager, CorpOS Digital Studio, and on the last line write ONLY "corpos-studio.pages.dev" (WITHOUT https://).',
    '- Return ONLY the plain email body (no Subject line, no markdown code fences).',
    '',
    `Sender Name: ${args?.senderName}`,
    `Subject: ${args?.subject}`,
    `Incoming Message:\n${args?.bodyText.slice(0, 1500)}`,
  ].join('\n');

  for (const model of GEMINI_CHAIN) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
          }),
          signal: AbortSignal.timeout(20_000),
        },
      );
      if (!resp.ok) continue;
      const data: any = await resp.json().catch(() => ({}));
      const txt = (data?.candidates?.[0]?.content?.parts || [])
        .map((p: any) => p.text || '')
        .join('')
        .trim();
      if (txt.length > 40) return txt;
    } catch {
      // try next model
    }
  }
  return fallback;
}

async function notifyTelegram(env: Record<string, string | undefined>, text: string): Promise<void> {
  const token = String(env.CORPOS_TELEGRAM_BOT_TOKEN || env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.CORPOS_TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 3800) }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    // ignore telegram errors
  }
}

export async function processNewInboundInquiries(args: {
  orchestrator?: CorpOSOrchestrator;
  env?: Record<string, string | undefined>;
  rootDir?: string;
}): Promise<{ checked: number; replied: number; skipped: number; errors: string[] }> {
  const env = args?.env || (process.env as Record<string, string | undefined>);
  const rootDir = path.resolve(args?.rootDir || process.cwd());
  const summary = { checked: 0, replied: 0, skipped: 0, errors: [] as string[] };
  if (!hasGmailAuthConfig(env)) return summary;

  const storePath = path.join(rootDir, '.corpos', 'inbound-replied-ids.json');
  const repliedIds = loadRepliedIds(storePath);

  const knownDealEmails = new Set<string>();
  try {
    const deals = args?.orchestrator?.getState?.()?.agencyDeals || [];
    for (const d of deals) {
      if (d?.clientEmail) knownDealEmails.add(String(d.clientEmail).trim().toLowerCase());
    }
  } catch {
    // ignore
  }

  const q = 'in:inbox -category:promotions -category:social -category:updates -category:forums is:unread category:primary -from:me newer_than:2d';
  const listRes = await gmailRawFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(q)}&maxResults=8`,
    { method: 'GET' },
    { env },
  );
  if (!listRes.ok) {
    summary.errors.push(`Gmail list HTTP ${listRes.status}`);
    return summary;
  }
  const listJson: any = await listRes.json().catch(() => ({}));
  const messages: Array<{ id: string; threadId?: string }> = Array.isArray(listJson?.messages)
    ? listJson.messages
    : [];

  for (const m of messages) {
    summary.checked += 1;
    if (!m?.id || repliedIds.has(m.id)) {
      summary.skipped += 1;
      continue;
    }

    try {
      const msgRes = await gmailRawFetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=full`,
        { method: 'GET' },
        { env },
      );
      if (!msgRes.ok) continue;
      const msgData: any = await msgRes.json().catch(() => ({}));
      const headers = msgData?.payload?.headers || [];
      const fromRaw = extractHeader(headers, 'From');
      const subject = extractHeader(headers, 'Subject') || 'Website Inquiry';
      const listUnsub = extractHeader(headers, 'List-Unsubscribe');
      const autoSub = extractHeader(headers, 'Auto-Submitted');
      const precedence = extractHeader(headers, 'Precedence');
      const { name: senderName, email: senderEmail } = parseEmailAddress(fromRaw);

      if (
        !senderEmail ||
        senderEmail === 'praduman.studio@gmail.com' ||
        AUTOMATED_SENDER_RE.test(senderEmail) ||
        Boolean(listUnsub) ||
        (autoSub && autoSub.toLowerCase() !== 'no') ||
        /bulk|list|junk/i.test(precedence) ||
        knownDealEmails.has(senderEmail)
      ) {
        summary.skipped += 1;
        continue;
      }

      const bodyText = extractPlainTextBody(msgData?.payload) || String(msgData?.snippet || '');
      const replyBody = await generateMeeraInboundReply({ senderName, subject, bodyText, env });
      const htmlBody = renderPlainCopyAsClientHtml(replyBody);
      const replySubject = /^re:/i.test(subject) ? subject : `Re: ${subject}`;
      const raw = buildRfc2822Base64Url({
        to: senderEmail,
        subject: replySubject,
        body: replyBody,
        htmlBody,
      });

      const sendRes = await gmailRawFetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ raw, threadId: msgData?.threadId || m.threadId }),
        },
        { env },
      );

      if (sendRes.ok) {
        repliedIds.add(m.id);
        saveRepliedIds(storePath, repliedIds);
        // Mark message as read so it isn't re-fetched
        await gmailRawFetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}/modify`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ removeLabelIds: ['UNREAD'] }),
          },
          { env },
        ).catch(() => {});

        summary.replied += 1;
        await notifyTelegram(
          env,
          `📩 नवीन Client Email आला → Meera ने रिप्लाय दिला!\n• From: ${senderName} (${senderEmail})\n• Subject: ${subject}\n\n💬 Meera's Reply:\n${replyBody.slice(0, 500)}`,
        );
      } else {
        summary.errors.push(`Send failed for ${senderEmail}: HTTP ${sendRes.status}`);
      }
    } catch (err: any) {
      summary.errors.push(err?.message || String(err));
    }
  }
  return summary;
}
