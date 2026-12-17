import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const HTTPS = 'https:' + '//';
const WA_BASE = HTTPS + 'wa.me/';
const TG_BASE = HTTPS + 'api.telegram.org/bot';
const SITE_URL = HTTPS + 'corpos-studio.pages.dev';
const STUDIO_EMAIL = 'praduman.studio@gmail.com';

const BIG_CORP_OR_SEED_RE =
  /\b(belrise|badve|physics\s*wallah|career\s*launcher|t\.?i\.?m\.?e\.?|walter\s*pack|astemo|vaishali\s*restaurant|persian\s*darbar|savya\s*rasa|sassy\s*spoon|the\s*mills|thyme\s*&\s*whisk|kestrel\s*edge|northstar\s*oss)\b/i;

const BAD_EMAIL_RE =
  /(noreply|no-reply|donotreply|sentry|wixpress|example\.com|test@|@sentry|\.png$|\.jpg$|\.webp$|\.svg$)/i;

function findDb() {
  const candidates = [
    process.env.CORPOS_DB_PATH,
    'data/corpos.sqlite',
    'data/corpos.db',
    '.corpos/corpos.sqlite',
    '.corpos/corpos.db',
    'corpos.sqlite',
    'corpos.db',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  for (const dir of ['.', 'data', '.corpos']) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (/\.(sqlite|sqlite3|db)$/i.test(f)) return path.join(dir, f);
    }
  }
  throw new Error('SQLite DB not found');
}

function cleanDigits(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 10) d = '91' + d;
  if (d.startsWith('0') && d.length === 11) d = '91' + d.slice(1);
  return d.length >= 10 && d.length <= 15 ? d : null;
}

function shortName(name) {
  return String(name || '')
    .split(/[|—–-]/)[0]
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 36);
}

function pickDemoUrl(name) {
  const n = String(name || '').toLowerCase();
  if (/dental|dentist|tooth|clinic|dr\.?\s|hospital|medical|health/.test(n)) {
    return `${SITE_URL}/demos/clinic-token-pass.html`;
  }
  if (/gym|fitness|salon|spa|studio|velocity|workout/.test(n)) {
    return `${SITE_URL}/demos/salon-gym-booking.html`;
  }
  if (/class|coach|academy|institute|education|jee|neet|upsc|mpsc|school/.test(n)) {
    return `${SITE_URL}/demos/coaching-admission.html`;
  }
  if (/hotel|cafe|restaurant|kitchen|dining|bakery|food|bar/.test(n)) {
    return `${SITE_URL}/demos/hotel-qr-menu.html`;
  }
  if (/real\s*estate|builder|property|housing|infra|constructions/.test(n)) {
    return `${SITE_URL}/demos/real-estate-showcase.html`;
  }
  return `${SITE_URL}/demos/midc-digital-catalog.html`;
}

function buildProWhatsAppMessage(cleanName, fullName) {
  const demoUrl = pickDemoUrl(fullName);
  return [
    `नमस्कार *${cleanName}* Team 👋`,
    ``,
    `मी *Praduman* — *CorpOS Digital Studio, Pune* मधून.`,
    `तुमच्या business साठी आम्ही fast, mobile-ready custom website & QR system तयार करतो ✨`,
    ``,
    `✅ *Plans & Features:*`,
    `• Mobile-first custom design + fast speed`,
    `• Managed Care: ₹499 setup + ₹299/mo`,
    `• One-Time: ₹699-₹2,499 (₹0/mo)`,
    ``,
    `🎯 *Live Demo (Tumchya Business Sathi):*`,
    demoUrl,
    ``,
    `🌐 *Booking & Itar Brands che Websites / Review Pahanyasathi (Main Website):*`,
    SITE_URL,
    ``,
    `⚡ *लवकर Reply साठी Email वरच Contact करा* (WhatsApp वर late reply होऊ शकतो):`,
    `📧 ${STUDIO_EMAIL}`,
    ``,
    `तुमच्यासाठी free sample preview पाठवू का?`,
    `— *Praduman* | CorpOS Digital Studio, Pune`,
    `📧 ${STUDIO_EMAIL}`,
  ].join('\n');
}

async function tryExtractEmail(website) {
  if (!website) return null;
  let url = String(website).trim();
  if (!/^https?:\/\//i.test(url)) url = HTTPS + url;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'CorpOS-LeadEnricher/1.0' },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 50000);
    const matches = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    for (const m of matches) {
      if (!BAD_EMAIL_RE.test(m)) return m.toLowerCase();
    }
  } catch {
    return null;
  }
  return null;
}

async function sendTelegram(text, inlineKeyboard = null) {
  const token = process.env.CORPOS_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.CORPOS_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, reason: 'missing_tg_env' };
  const body = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  if (inlineKeyboard && inlineKeyboard.length) {
    body.reply_markup = { inline_keyboard: inlineKeyboard };
  }
  const res = await fetch(`${TG_BASE}${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function main() {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const istDate = istNow.toISOString().slice(0, 10);
  const maxEmailPerBatch = Number(process.env.CORPOS_DAILY_EMAIL_BATCH || 5);
  const maxWaPerBatch = Number(process.env.CORPOS_DAILY_WA_BATCH || 5);

  const db = new DatabaseSync(findDb());
  const rows = db
    .prepare(
      `SELECT lead_id, company_name, contact_name, stage, notes, opted_out, email, whatsapp_e164, phone, website
       FROM crm_leads
       WHERE opted_out = 0
       ORDER BY score DESC, updated_at DESC`,
    )
    .all();

  const updateOptOut = db.prepare(
    `UPDATE crm_leads SET opted_out = 1, notes = ?, updated_at = ? WHERE lead_id = ?`,
  );
  const updateEmail = db.prepare(
    `UPDATE crm_leads SET email = ?, primary_channel = 'email', updated_at = ? WHERE lead_id = ?`,
  );
  const updateNotes = db.prepare(
    `UPDATE crm_leads SET notes = ?, updated_at = ? WHERE lead_id = ?`,
  );

  let filteredCount = 0;
  let enrichedCount = 0;
  const emailReady = [];
  const waReady = [];
  const nowIso = new Date().toISOString();

  for (const r of rows) {
    const name = String(r.company_name || r.contact_name || r.lead_id).trim();
    const notes = String(r.notes || '');
    let email = r.email && String(r.email).includes('@') ? String(r.email).trim() : null;
    const digits = cleanDigits(r.whatsapp_e164 || r.phone);

    if (BIG_CORP_OR_SEED_RE.test(name) || (!email && !digits && !r.website)) {
      updateOptOut.run(`${notes} [AUTO_FILTERED_${istDate}]`.trim(), nowIso, r.lead_id);
      filteredCount++;
      continue;
    }

    if (!email && r.website && enrichedCount < 10) {
      const found = await tryExtractEmail(r.website);
      if (found) {
        email = found;
        updateEmail.run(found, nowIso, r.lead_id);
        enrichedCount++;
      }
    }

    if (email) {
      if (!notes.includes('[EMAIL_DIGEST_SENT')) {
        emailReady.push({ ...r, fullName: name, cleanName: shortName(name), email });
      }
    } else if (digits) {
      if (!notes.includes('[WA_DIGEST_SENT')) {
        waReady.push({ ...r, fullName: name, cleanName: shortName(name), digits });
      }
    } else {
      updateOptOut.run(`${notes} [AUTO_FILTERED_NO_CONTACT_${istDate}]`.trim(), nowIso, r.lead_id);
      filteredCount++;
    }
  }

  const emailBatch = emailReady.slice(0, maxEmailPerBatch);
  const waBatch = waReady.slice(0, maxWaPerBatch);

  if (emailBatch.length > 0) {
    const lines = [
      `📧 CorpOS Email-Ready Leads (${istDate} · Batch ${emailBatch.length}/${emailReady.length})`,
      '',
      ...emailBatch.map((l, i) => `${i + 1}. ${l.cleanName}`),
      '',
      `यांच्यासाठी ईमेल ड्राफ्ट तयार आहेत — Telegram वर /approvals दाबून १-क्लिक Approve करा.`,
      `📩 Official Reply Email: ${STUDIO_EMAIL}`,
    ];
    const sent = await sendTelegram(lines.join('\n'));
    if (sent?.ok) {
      for (const l of emailBatch) {
        updateNotes.run(`${l.notes || ''} [EMAIL_DIGEST_SENT_${istDate}]`.trim(), nowIso, l.lead_id);
      }
    }
  }

  if (waBatch.length > 0) {
    const buttons = waBatch.map((l, i) => {
      const msg = buildProWhatsAppMessage(l.cleanName, l.fullName);
      return [
        {
          text: `💬 ${i + 1}. ${l.cleanName}`,
          url: `${WA_BASE}${l.digits}?text=${encodeURIComponent(msg)}`,
        },
      ];
    });

    const waText =
      `📱 CorpOS Pro WhatsApp Ready-to-Send (${istDate} · Batch ${waBatch.length}/${waReady.length})\n` +
      `प्रत्येक बटनात त्या बिझनेसचा Live Demo + Main Website + Fast Reply Email (${STUDIO_EMAIL}) आधीच सेट आहे.\n` +
      `टॅप करा → तपासून Send दाबा! (उर्वरित ${Math.max(0, waReady.length - waBatch.length)} लीड्स पुढच्या बॅचमध्ये येतील.)`;

    const sent = await sendTelegram(waText, buttons);
    if (sent?.ok) {
      for (const l of waBatch) {
        updateNotes.run(`${l.notes || ''} [WA_DIGEST_SENT_${istDate}]`.trim(), nowIso, l.lead_id);
      }
    }
  }

  db.close();
  console.log(
    JSON.stringify({
      status: 'AUTO_LEAD_ROUTER_PRO_OK',
      istDate,
      autoFilteredDeadOrBigCorp: filteredCount,
      autoEnrichedEmails: enrichedCount,
      emailSentThisBatch: emailBatch.length,
      emailRemaining: Math.max(0, emailReady.length - emailBatch.length),
      waSentThisBatch: waBatch.length,
      waRemaining: Math.max(0, waReady.length - waBatch.length),
    }),
  );
}

main().catch((err) => {
  console.error('[autoLeadRouter] Fatal:', err?.message || err);
  process.exit(1);
});
