import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const HTTPS = 'https:' + '//';
const WA_BASE = HTTPS + 'wa.me/';
const TG_BASE = HTTPS + 'api.telegram.org/bot';
const GEMINI_BASE = HTTPS + 'generativelanguage.googleapis.com/v1beta/models/';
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
    .slice(0, 38).replace(/\s+\S*$/, '');
}

function detectNicheInfo(name) {
  const n = String(name || '').toLowerCase();
  if (/dental|dentist|tooth|clinic|dr\.?\s|hospital|medical|health/.test(n)) {
    return {
      niche: 'Dental / Medical Clinic',
      demoUrl: `${SITE_URL}/demos/clinic-token-pass.html`,
      fallbackHook: 'Tumchya clinic sathi online appointment booking ani QR token pass system mule patients cha waiting time kami hoto.',
    };
  }
  if (/gym|fitness|salon|spa|studio|velocity|workout/.test(n)) {
    return {
      niche: 'Gym / Fitness Studio',
      demoUrl: `${SITE_URL}/demos/salon-gym-booking.html`,
      fallbackHook: 'Tumchya gym sathi membership plans, free trial booking ani fast mobile website mule navin inquiries direct yetat.',
    };
  }
  if (/class|coach|academy|institute|education|jee|neet|upsc|mpsc|school/.test(n)) {
    return {
      niche: 'Coaching / Education Institute',
      demoUrl: `${SITE_URL}/demos/coaching-admission.html`,
      fallbackHook: 'Tumchya classes sathi batch timetable, results showcase ani online admission inquiry form asleli fast website banavta yete.',
    };
  }
  if (/hotel|cafe|restaurant|kitchen|dining|bakery|food|bar/.test(n)) {
    return {
      niche: 'Hotel / Cafe / Restaurant',
      demoUrl: `${SITE_URL}/demos/hotel-qr-menu.html`,
      fallbackHook: 'Tumchya restaurant sathi table QR digital menu ani direct table booking site mule customer experience fast hoto.',
    };
  }
  if (/wedding|karyalaya|lawn|mangal|banquet|event\s*plan|photographer|lagna|card\s*print/.test(n)) {
    return {
      niche: 'Wedding Venue / B2B Partner',
      demoUrl: `${SITE_URL}/demos/wedding-microsite.html`,
      fallbackHook: 'Tumchya wedding clients sathi PDF patrika ऐवजी luxury animated wedding micro-site (timeline, Google Map, RSVP) add karun extra revenue milavta yeto.',
    };
  }
  if (/cater|bhojan|thali|dining\s*hall/.test(n)) {
    return {
      niche: 'Caterers / Event Food',
      demoUrl: `${SITE_URL}/demos/catering-menu-builder.html`,
      fallbackHook: 'Tumchya catering clients sathi interactive per-plate menu builder mule quote kadhne 2 mintat hote ani direct booking yete.',
    };
  }
  if (/saree|cloth|garment|vastra|textile|furniture|tile|ceramic|granite|marble|electr|tv\s*repair|sound\s*system|hardware|showroom|sales\s*and\s*service/.test(n)) {
    return {
      niche: 'Retail / Digital Catalogue',
      demoUrl: `${SITE_URL}/demos/digital-catalogue.html`,
      fallbackHook: 'WhatsApp var 50 photo pathvanya ऐवजी ekach clean Digital Catalogue + 1-tap WhatsApp order link mule customers lagech pasand kartat.',
    };
  }
  if (/real\s*estate|builder|property|housing|infra|constructions|plot|layout|developer/.test(n)) {
    return {
      niche: 'Real Estate / Builder',
      demoUrl: `${SITE_URL}/demos/plot-availability-map.html`,
      fallbackHook: 'Tumchya projects sathi clickable SVG plot/flat availability map (Available/Booked) ani live EMI calculator direct site-visit leads dete.',
    };
  }
  return {
    niche: 'Manufacturing / Industrial / Local Business',
    demoUrl: `${SITE_URL}/demos/midc-digital-catalog.html`,
    fallbackHook: 'Tumchya company sathi digital product catalog ani direct B2B quote inquiry website mule navin clients milayla madat hote.',
  };
}


function loadSalesVaultRulesText() {
  try {
    const raw = fs.readFileSync('skills/department-vaults/sales-outreach-vault.json', 'utf8');
    const v = JSON.parse(raw);
    const tones = (v.toneRules || []).slice(0, 4).join(' | ');
    const banned = (v.wordsToAvoid || []).slice(0, 8).join(', ');
    return [tones ? 'Tone Rules: ' + tones : '', banned ? 'AVOID WORDS: ' + banned : ''].filter(Boolean).join('\n');
  } catch { return ''; }
}

async function generateGeminiCustomHook(cleanName, fullName, nicheInfo) {
  const apiKey = process.env.CORPOS_GEMINI_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return nicheInfo.fallbackHook;

  const model = process.env.CORPOS_GEMINI_MODEL || 'gemini-2.5-flash';
  const prompt = [
    `Write a unique, crisp 2-line WhatsApp opening hook (MAX 140 characters total, Romanized Marathi + English Pune style, plain text only, NO links, NO prices, NO email, NO greeting) for this local Pune business:`,
    `Business: ${fullName}`,
    `Niche: ${nicheInfo.niche}`,
    `Goal: Mention ONE specific, practical benefit of a fast mobile website/QR system tailored specifically to "${cleanName}" so it feels genuinely custom-written for them. Keep it polite, natural, and under 140 characters.`,
  ].join('\n');

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const res = await fetch(
      `${GEMINI_BASE}${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: (prompt + '\n' + loadSalesVaultRulesText())}] }],
          generationConfig: { temperature: 0.85, maxOutputTokens: 120 },
        }),
      },
    );
    clearTimeout(timer);
    if (!res.ok) return nicheInfo.fallbackHook;
    const data = await res.json();
    const text = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      .replace(/[*_`#"]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 155);
    return text.length >= 25 ? text : nicheInfo.fallbackHook;
  } catch {
    return nicheInfo.fallbackHook;
  }
}

async function buildCustomWhatsAppMessage(cleanName, fullName) {
  const nicheInfo = detectNicheInfo(fullName);
  const customHook = await generateGeminiCustomHook(cleanName, fullName, nicheInfo);

  return [
    `नमस्कार *${cleanName}* Team 👋`,
    ``,
    `मी *Praduman* — *CorpOS Digital Studio, Pune* मधून ✨`,
    customHook,
    ``,
    `🎨 *100% Custom-Made (Tumchya Aavdinusar):*`,
    `• Khali dileli fakt demo site aahe — tumche real photos, pasantiche design, modern effects & tumchya approval nusar purna custom banavun deu.`,
    `• Plans: QR Menu / Rate Card ₹999–₹1,499 (1-day) | Custom Website + QR ₹2,999–₹6,999 | Monthly Care ₹499–₹999/mo (Hosting + Updates + Google Maps SEO)`,
    ``,
    `🎯 *Live Demo (${nicheInfo.niche}):* ${nicheInfo.demoUrl}`,
    `🌐 *Booking & Itar Brands Review:* ${SITE_URL}`,
    ``,
    `💬 *हवं असल्यास इथेच WhatsApp वर "Yes" किंवा "Demo" रिप्लाय करा* — मी स्वतः लगेच बोलतो!`,
    `🛠️ *(Website नंतर 24/7 Fast Support & Updates साठी Email Desk: ${STUDIO_EMAIL})*`,
    ``,
    `तुमच्यासाठी free sample preview पाठवू का?`,
    `— *Praduman* | CorpOS Digital Studio`,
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
  const maxEmailPerBatch = Number(process.env.CORPOS_DAILY_EMAIL_BATCH || 0);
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

    if (digits) {
      if (!notes.includes('[WA_DIGEST_SENT')) {
        waReady.push({ ...r, fullName: name, cleanName: shortName(name), digits });
      }
    } else if (maxEmailPerBatch > 0 && email) {
      if (!notes.includes('[EMAIL_DIGEST_SENT')) {
        emailReady.push({ ...r, fullName: name, cleanName: shortName(name), email });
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
      `Telegram वर /approvals दाबून १-क्लिक Approve करा.`,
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
    const buttons = [];
    for (let i = 0; i < waBatch.length; i++) {
      const l = waBatch[i];
      const msg = await buildCustomWhatsAppMessage(l.cleanName, l.fullName);
      buttons.push([
        {
          text: `💬 ${i + 1}. ${l.cleanName}`,
          url: `${WA_BASE}${l.digits}?text=${encodeURIComponent(msg)}`,
        },
      ]);
    }

    const waText =
      `📱 CorpOS Gemini-Custom WhatsApp Batch (${istDate} · ${waBatch.length}/${waReady.length})\n` +
      `प्रत्येक क्लायंटसाठी Gemini ने वेगळा कस्टम मेसेज + त्याचा Live Demo + Direct WhatsApp Reply CTA तयार केलाय.\n` +
      `टॅप करा → Send दाबा! (उर्वरित ${Math.max(0, waReady.length - waBatch.length)} लीड्स पुढच्या बॅचमध्ये येतील.)`;

    const sent = await sendTelegram(waText, buttons);
    if (sent?.ok) {
      for (const l of waBatch) {
        updateNotes.run(`${l.notes || ''} [WA_DIGEST_SENT_${istDate}]`.trim(), nowIso, l.lead_id);
      }
    } else {
      console.error('[autoLeadRouter] Telegram WA batch error:', JSON.stringify(sent));
    }
  }

  db.close();
  console.log(
    JSON.stringify({
      status: 'AUTO_LEAD_ROUTER_GEMINI_CUSTOM_OK',
      istDate,
      autoFilteredDeadOrBigCorp: filteredCount,
      autoEnrichedEmails: enrichedCount,
      emailSentThisBatch: emailBatch.length,
      waSentThisBatch: waBatch.length,
      waRemaining: Math.max(0, waReady.length - waBatch.length),
    }),
  );
}

main().catch((err) => {
  console.error('[autoLeadRouter] Fatal:', err?.message || err);
  process.exit(1);
});
