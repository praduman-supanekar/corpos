import { queueColdOutreachEmailApproval } from './inboundInquiryResponder.ts';
/**
 * CorpOS v4.7.0 Smart Omnichannel Client Outreach Handoff (`src/agency/omnichannelOutreach.ts`).
 *
 * Safe, zero-ban-risk Indian SMB channel router for leads discovered by Raghav:
 *   1. `EMAIL`: Valid email exists -> automated Gmail draft/send after Owner 1-Click Approval.
 *   2. `PHONE_WHATSAPP_DUAL`: No valid email, any phone/mobile exists (directly or extracted
 *      from social bio/snippet) -> ALWAYS returns BOTH together in the exact same Telegram HQ card:
 *        - Normalized E.164 WhatsApp pitch (`https://wa.me/91XXXXXXXXXX?text=...`) with
 *          inline button `[💬 Send on WhatsApp]`
 *        - Clickable phone number (`+91...`) + crisp 30-second Marathi/English `call_script`
 *          right inside the same card so the owner can call immediately if not on WhatsApp.
 *   3. `SOCIAL_DM_HANDOFF`: Neither email nor phone exists, Instagram `@handle`/URL or Facebook
 *      page URL exists -> scans bio/snippet for hidden phone/email first (auto-upgrades to
 *      `PHONE_WHATSAPP_DUAL` if phone found); otherwise generates copy-ready DM + Telegram HQ
 *      card with inline URL button `[📱 Open Profile & DM]`.
 */

import {
  AGENCY_POSITIONING_TAGLINE,
  FREE_HOSTING_DOMAIN_NOTE,
  PUBLIC_AGENCY_SHOWCASE_URL,
  formatInr,
  getPricingService,
  type AgencyServiceId,
} from '../core/pricingCatalog.ts';

export { PUBLIC_AGENCY_SHOWCASE_URL };
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import type {
  AgencyDeal,
  CrmLead,
  OmnichannelPrimaryChannel,
  TelegramInlineKeyboardMarkup,
} from '../core/types.ts';
import { nowIso } from '../core/crypto.ts';

export type OmnichannelLanguage = 'marathi' | 'hinglish' | 'english';

export interface OmnichannelLeadInput {
  leadId?: string | null;
  dealId?: string | null;
  clientName?: string | null;
  companyName?: string | null;
  contactName?: string | null;
  niche?: string | null;
  city?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  socialHandle?: string | null;
  socialUrl?: string | null;
  bio?: string | null;
  notes?: string | null;
  snippet?: string | null;
  previewUrl?: string | null;
}

export interface PrepareOmnichannelOptions {
  serviceId?: AgencyServiceId;
  language?: OmnichannelLanguage;
  previewUrl?: string | null;
  senderName?: string;
}

export interface OmnichannelOutreachPlan {
  ok: boolean;
  primary_channel: OmnichannelPrimaryChannel;
  clientName: string;
  contactName: string;
  niche: string;
  serviceId: AgencyServiceId;
  standardQuoteInr: number;
  email: string | null;
  whatsapp_e164: string | null;
  phone_e164: string | null;
  phone_display: string | null;
  wa_me_url: string | null;
  whatsapp_message: string | null;
  call_script: string | null;
  social_platform: 'instagram' | 'facebook' | null;
  social_handle: string | null;
  social_url: string | null;
  dm_text: string | null;
  email_subject: string | null;
  email_body: string | null;
  public_showcase_url: string;
  targeted_showcase_url: string;
  upgradedFromSocialBio: boolean;
  telegramCardText: string;
  replyMarkup: TelegramInlineKeyboardMarkup | null;
  error?: string;
}

/**
 * Resolves the live public agency showcase root URL:
 * uses `CORPOS_AGENCY_PUBLIC_URL` when configured (stripping trailing slashes cleanly),
 * falling back to `PUBLIC_AGENCY_SHOWCASE_URL`.
 */
export function resolvePublicAgencyShowcaseBaseUrl(
  envOverride?: Record<string, string | undefined>,
): string {
  const env =
    envOverride ??
    (typeof process !== 'undefined' && process.env
      ? (process.env as Record<string, string | undefined>)
      : {});
  const rawOverride = String(env.CORPOS_AGENCY_PUBLIC_URL || '').trim();
  if (rawOverride && /^https?:\/\/[^\s"'<>]+$/i.test(rawOverride)) {
    return rawOverride.replace(/\/+$/, '');
  }
  return PUBLIC_AGENCY_SHOWCASE_URL;
}

/**
 * Builds a mobile-first targeted showcase URL with `?niche=<slug>` deep-link
 * so prospects opening a WhatsApp, Email, or DM link immediately land on their
 * exact industry live demo & pre-selected rate card on `agency.html` (or live Cloudflare Workers URL).
 */
export function buildTargetedAgencyShowcaseUrl(
  nicheOrServiceId?: string | null,
  envOverride?: Record<string, string | undefined>,
): string {
  const baseUrl = resolvePublicAgencyShowcaseBaseUrl(envOverride);
  const raw = String(nicheOrServiceId || '').trim().toLowerCase();
  if (!raw) return baseUrl;

  if (
    raw === 'solar' ||
    /\b(?:solar|rooftop\s*solar|photovoltaic|inverter|surya)\b/.test(raw)
  ) {
    return `${baseUrl}?niche=solar`;
  }
  if (
    raw === 'interior' ||
    /\b(?:interior|modular\s*kitchen|architect|architecture|tiles|granite|furniture\s*studio)\b/.test(raw)
  ) {
    return `${baseUrl}?niche=interior`;
  }
  if (
    raw === 'hotel' ||
    raw === 'hotel_qr_menu' ||
    /\b(?:hotel|restaurant|cafe|café|dhaba|bistro|bakery|kitchen|dining|cloud\s*kitchen|biryani|thali|food|sweet\s*mart|hospitality)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=hotel`;
  }
  if (
    raw === 'clinic' ||
    raw === 'clinic_qr_token' ||
    /\b(?:clinic|dental|dentist|doctor|hospital|pathology|lab|diagnostic|physio|dermatology|skin|eyecare|ayurveda|healthcare|medical)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=clinic`;
  }
  if (
    raw === 'salon' ||
    raw === 'salon_gym_qr_booking' ||
    /\b(?:salon|spa|gym|fitness|turf|parlour|parlor|barber|unisex|yoga|pilates|wellness|grooming)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=salon`;
  }
  if (
    raw === 'coaching' ||
    raw === 'coaching_qr_admission' ||
    /\b(?:coaching|class|classes|academy|tuition|institute|tutorial|jee|neet|cet|upsc|school|education|training)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=coaching`;
  }
  if (
    raw === 'midc' ||
    raw === 'midc_qr_catalog' ||
    /\b(?:midc|factory|manufacturing|manufacturer|cnc|industrial|engineering|precision|wholesale|hardware|retail|shop|store|distributor|dealer|b2b)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=midc`;
  }
  if (
    raw === 'realestate' ||
    raw === 'real_estate' ||
    raw === 'realestate_qr_showcase' ||
    /\b(?:real\s*estate|realestate|builder|developer|flat|flats|property|properties|broker|housing|township|villa|plot|plots|apartment|apartments)\b/.test(
      raw,
    )
  ) {
    return `${baseUrl}?niche=realestate`;
  }
  return baseUrl;
}

const PLACEHOLDER_EMAIL_REGEX =
  /^(?:no-?email|none|null|n\/a|unknown|na|test|example|placeholder)@|@example\.(?:com|org|net)$|@(?:placeholder|noemail|none)\./i;

const STRICT_EMAIL_REGEX =
  /\b([a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,120}\.[a-zA-Z]{2,14})\b/;

export function isValidLeadEmail(email: string | null | undefined): boolean {
  const trimmed = String(email || '').trim().toLowerCase();
  if (!trimmed || trimmed.includes(' ')) return false;
  if (!STRICT_EMAIL_REGEX.test(trimmed)) return false;
  if (PLACEHOLDER_EMAIL_REGEX.test(trimmed)) return false;
  return true;
}

/**
 * Normalizes an Indian mobile / phone string into E.164 digits for `wa.me` (`91XXXXXXXXXX`)
 * plus `+91 XXXXX XXXXX` clickable display format.
 */
export function normalizeIndianMobileE164(
  raw: string | null | undefined,
): { digits: string; e164: string; display: string } | null {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return null;

  const digitsOnly = cleaned.replace(/\D+/g, '');
  if (!digitsOnly) return null;

  // 10-digit Indian mobile (starts with 6, 7, 8, or 9)
  if (/^[6-9]\d{9}$/.test(digitsOnly)) {
    const e164Digits = `91${digitsOnly}`;
    return {
      digits: e164Digits,
      e164: `+${e164Digits}`,
      display: `+91 ${digitsOnly.slice(0, 5)} ${digitsOnly.slice(5)}`,
    };
  }

  // 11-digit with leading 0 (09876543210)
  if (/^0[6-9]\d{9}$/.test(digitsOnly)) {
    const core = digitsOnly.slice(1);
    const e164Digits = `91${core}`;
    return {
      digits: e164Digits,
      e164: `+${e164Digits}`,
      display: `+91 ${core.slice(0, 5)} ${core.slice(5)}`,
    };
  }

  // 12-digit with 91 prefix (919876543210)
  if (/^91[6-9]\d{9}$/.test(digitsOnly)) {
    const core = digitsOnly.slice(2);
    return {
      digits: digitsOnly,
      e164: `+${digitsOnly}`,
      display: `+91 ${core.slice(0, 5)} ${core.slice(5)}`,
    };
  }

  // 13-digit with 091 prefix
  if (/^091[6-9]\d{9}$/.test(digitsOnly)) {
    const core = digitsOnly.slice(3);
    const e164Digits = `91${core}`;
    return {
      digits: e164Digits,
      e164: `+${e164Digits}`,
      display: `+91 ${core.slice(0, 5)} ${core.slice(5)}`,
    };
  }

  // Generic international E.164 when explicitly prefixed with '+' (10-15 digits)
  if (cleaned.startsWith('+') && digitsOnly.length >= 10 && digitsOnly.length <= 15) {
    return {
      digits: digitsOnly,
      e164: `+${digitsOnly}`,
      display: `+${digitsOnly}`,
    };
  }

  return null;
}

/**
 * Scans social bios, notes, or snippets for hidden email addresses and Indian mobile numbers.
 */
export function extractContactsFromBio(text: string | null | undefined): {
  email: string | null;
  phone: { digits: string; e164: string; display: string } | null;
} {
  const raw = String(text || '');
  if (!raw.trim()) return { email: null, phone: null };

  let email: string | null = null;
  const emailMatches = raw.match(/[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,120}\.[a-zA-Z]{2,14}/g) || [];
  for (const candidate of emailMatches) {
    if (isValidLeadEmail(candidate)) {
      email = candidate.toLowerCase();
      break;
    }
  }

  let phone: { digits: string; e164: string; display: string } | null = null;
  const phoneCandidates =
    raw.match(/(?:\+?91[\s.-]?)?(?:0[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}|(?:\+?91[\s.-]?)?[6-9]\d{2}[\s.-]?\d{3}[\s.-]?\d{4}/g) ||
    [];
  for (const cand of phoneCandidates) {
    const parsed = normalizeIndianMobileE164(cand);
    if (parsed) {
      phone = parsed;
      break;
    }
  }

  return { email, phone };
}

function normalizeSocialProfile(lead: OmnichannelLeadInput): {
  platform: 'instagram' | 'facebook' | null;
  handle: string | null;
  url: string | null;
} {
  const igRaw = String(lead.instagram || '').trim();
  const fbRaw = String(lead.facebook || '').trim();
  const genericHandle = String(lead.socialHandle || '').trim();
  const genericUrl = String(lead.socialUrl || '').trim();

  const parseInstagram = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const urlMatch =
      /(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-zA-Z0-9._]{1,40})\/?/i.exec(trimmed);
    if (urlMatch && urlMatch[1]) {
      const h = urlMatch[1].replace(/^@+/, '');
      return {
        platform: 'instagram' as const,
        handle: `@${h}`,
        url: `https://instagram.com/${h}`,
      };
    }
    if (/^@?[a-zA-Z0-9._]{2,40}$/.test(trimmed)) {
      const h = trimmed.replace(/^@+/, '');
      return {
        platform: 'instagram' as const,
        handle: `@${h}`,
        url: `https://instagram.com/${h}`,
      };
    }
    return null;
  };

  const parseFacebook = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const fbMatch =
      /(?:https?:\/\/)?(?:www\.|m\.)?(?:facebook\.com|fb\.com)\/([a-zA-Z0-9._/?=&-]{2,120})/i.exec(
        trimmed,
      );
    if (fbMatch && fbMatch[1]) {
      const slug = fbMatch[1].replace(/\/+$/, '');
      const cleanHandle = slug.split(/[/?]/)[0] || slug;
      return {
        platform: 'facebook' as const,
        handle: cleanHandle.startsWith('@') ? cleanHandle : `fb/${cleanHandle}`,
        url: `https://facebook.com/${slug}`,
      };
    }
    return null;
  };

  if (igRaw) {
    const parsed = parseInstagram(igRaw);
    if (parsed) return parsed;
  }
  if (fbRaw) {
    const parsed = parseFacebook(fbRaw);
    if (parsed) return parsed;
  }
  if (genericUrl) {
    const igFromUrl = parseInstagram(genericUrl);
    if (igFromUrl) return igFromUrl;
    const fbFromUrl = parseFacebook(genericUrl);
    if (fbFromUrl) return fbFromUrl;
  }
  if (genericHandle) {
    const fbFromHandle = parseFacebook(genericHandle);
    if (fbFromHandle) return fbFromHandle;
    const igFromHandle = parseInstagram(genericHandle);
    if (igFromHandle) return igFromHandle;
  }

  // Also check bio/notes for inline instagram.com/facebook.com URLs or labeled Instagram @handles
  const combinedText = [lead.bio, lead.notes, lead.snippet].filter(Boolean).join(' ');
  const igInline = parseInstagram(combinedText);
  if (igInline) return igInline;
  const igLabeledMatch =
    /(?:instagram|insta|\big\b)\s*[:|-]?\s*@([a-zA-Z0-9._]{2,40})\b/i.exec(combinedText);
  if (igLabeledMatch && igLabeledMatch[1]) {
    const h = igLabeledMatch[1].replace(/^@+/, '');
    return {
      platform: 'instagram',
      handle: `@${h}`,
      url: `https://instagram.com/${h}`,
    };
  }
  const fbInline = parseFacebook(combinedText);
  if (fbInline) return fbInline;

  return { platform: null, handle: null, url: null };
}

function inferSalesNicheProfile(clientName: string, rawNiche: string): {
  key: string;
  label: string;
  demoUrl: string;
  painPoint: string;
} {
  const hay = `${clientName} ${rawNiche}`.toLowerCase();
  const base = 'https://corpos-studio.pages.dev/demos';
  if (/(solar|rooftop\s*solar|surya|photovoltaic|inverter)/.test(hay)) {
    return {
      key: 'solar',
      label: 'Solar Panel Installer',
      demoUrl: `${base}/solar-savings-calculator.html`,
      painPoint: 'Customers roz phone par kW size, PM Surya Ghar subsidy aur kharch puchte hain — online Solar Savings Calculator hone se sirf serious WhatsApp leads aate hain',
    };
  }
  if (/(interior|modular\s*kitchen|architect|tiles|granite|furniture\s*showroom)/.test(hay)) {
    return {
      key: 'interior',
      label: 'Interior & Modular Kitchen Studio',
      demoUrl: `${base}/interior-cost-estimator.html`,
      painPoint: 'Timepass calls ke bajay online 2BHK/3BHK Cost Estimator hone se sirf genuine budget wale clients WhatsApp par site visit book karte hain',
    };
  }
  if (/(chartered\s*accountant|ca\s*firm|tax\s*consultant|gst|bookkeeping)/.test(hay)) {
    return {
      key: 'ca',
      label: 'CA & Tax Consultancy',
      demoUrl: `${base}/midc-digital-catalog.html`,
      painPoint: 'Clients ko GST/ITR documents aur appointment booking ke liye ek clean online portal hone se phone follow-up ka samay bachta hai',
    };
  }
  if (/(gym|fitness|workout|crossfit|salon|spa|beauty|unisex|parlour)/.test(hay)) {
    return {
      key: 'gym',
      label: 'Gym & Fitness Studio',
      demoUrl: `${base}/salon-gym-booking.html`,
      painPoint: 'Google par log search karte hain par dedicated website na hone se direct free-trial passes aur membership enquiries miss ho jaati hain',
    };
  }
  if (/(coach|academy|class|education|institute|tuition|school|jee|neet|upsc|mpsc)/.test(hay)) {
    return {
      key: 'coaching',
      label: 'Coaching Institute',
      demoUrl: `${base}/coaching-admission.html`,
      painPoint: 'Parents & students Google par batch timings, results aur fees dekhte hain — website na hone se admission leads competitors ko chali jaati hain',
    };
  }
  if (/(hotel|restaurant|cafe|kitchen|bar|bistro|dine|food|biryani|sweet|bakery)/.test(hay)) {
    return {
      key: 'hotel',
      label: 'Restaurant & Cafe',
      demoUrl: `${base}/hotel-qr-menu.html`,
      painPoint: 'Aggregator apps heavy commission lete hain aur bina QR digital menu / website ke direct table bookings & repeat orders miss hote hain',
    };
  }
  if (/(clinic|dental|dentist|doctor|hospital|physio|ayurved|ortho|skin|care)/.test(hay)) {
    return {
      key: 'clinic',
      label: 'Clinic & Healthcare',
      demoUrl: `${base}/clinic-token-pass.html`,
      painPoint: 'Patients Google par doctor profile aur instant appointment booking dhundhte hain — clean website se trust aur direct bookings badhti hain',
    };
  }
  if (/(midc|industr|manufactur|mech|engineer|metal|auto|process|fabricat|factory|pvt|ltd)/.test(hay)) {
    return {
      key: 'midc',
      label: 'Manufacturing & Industrial Unit',
      demoUrl: `${base}/midc-digital-catalog.html`,
      painPoint: 'B2B buyers aur procurement teams supplier verify karne ke liye digital product catalog dekhte hain — bina website ke bade RFQs miss hote hain',
    };
  }
  if (/(real estate|builder|property|properties|infra|realtor|housing)/.test(hay)) {
    return {
      key: 'realestate',
      label: 'Real Estate & Builders',
      demoUrl: `${base}/real-estate-showcase.html`,
      painPoint: 'Homebuyers site visit se pehle floor plans, amenities aur location online check karte hain',
    };
  }
  return {
    key: 'general',
    label: rawNiche && rawNiche !== 'local business' ? rawNiche : 'Local Business',
    demoUrl: 'corpos-studio.pages.dev',
    painPoint: 'Google par customers search karte hain — fast mobile website hone se direct WhatsApp enquiries aur trust dono badhte hain',
  };
}

export function resolveBestWhatsAppTiming(niche: string, clientName = ''): {
  windowIst: string;
  batchLabel: string;
  reason: string;
} {
  const hay = (niche + ' ' + clientName).toLowerCase();
  if (/clinic|dental|dentist|doctor|dr\.|hospital|physio|ayurved|medical/.test(hay)) {
    return { windowIst: 'दुपारी 3:00 – 4:45 PM IST (किंवा रात्री 8:30 – 9:30 PM)', batchLabel: 'Afternoon / Evening Batch', reason: 'OPD Break' };
  }
  if (/gym|fitness|yoga|crossfit|pilates|zumba/.test(hay)) {
    return { windowIst: 'दुपारी 12:30 – 3:30 PM IST', batchLabel: 'Afternoon Batch', reason: 'Between Workout Batches' };
  }
  if (/coach|academy|class|tuition|institute|school|college|jee|neet/.test(hay)) {
    return { windowIst: 'दुपारी 1:00 – 3:30 PM IST', batchLabel: 'Afternoon Batch', reason: 'Between Student Batches' };
  }
  if (/salon|spa|parlour|parlor|beauty|makeup|hair|barber/.test(hay)) {
    return { windowIst: 'दुपारी 1:30 – 4:00 PM IST', batchLabel: 'Afternoon Batch', reason: 'Quiet Post-Lunch Slot' };
  }
  if (/solar|rooftop|interior|modular\s*kitchen|architect|tiles|granite|chartered|ca\s*firm|tax/.test(hay)) {
    return { windowIst: 'सकाळी 10:00 – 11:30 AM IST (किंवा दुपारी 2:30 – 4:30 PM)', batchLabel: 'Morning / Afternoon Batch', reason: 'Solar / Interior Morning Check' };
  }
  if (/hotel|restaurant|cafe|dhaba|bakery|sweet|food|kitchen|biryani|misal/.test(hay)) {
    return { windowIst: 'दुपारी 3:00 – 5:00 PM IST', batchLabel: 'Afternoon Batch', reason: 'Between Lunch & Dinner Rush' };
  }
  if (/real.?estate|plot|builder|developer|infra|property|housing|villa|flat/.test(hay)) {
    return { windowIst: 'सकाळी 10:00 – 11:30 AM IST', batchLabel: 'Morning Batch', reason: 'Before Site Visits' };
  }
  if (/midc|manufactur|industrial|factory|engineering|cnc|metal|hardware|b2b/.test(hay)) {
    return { windowIst: 'सकाळी 10:00 – 11:30 AM IST', batchLabel: 'Morning Batch', reason: 'Morning Desk Check' };
  }
  if (/wedding|marriage|mandap|lawn|banquet|photo|studio|event|decor/.test(hay)) {
    return { windowIst: 'सकाळी 10:30 AM – 12:00 PM IST', batchLabel: 'Morning Batch', reason: 'Before Event Meetings' };
  }
  if (/cater|tiffin|mess|thali/.test(hay)) {
    return { windowIst: 'सकाळी 10:30 AM – 12:00 PM IST', batchLabel: 'Morning Batch', reason: 'Before Lunch Prep Rush' };
  }
  return { windowIst: 'दुपारी 2:00 – 4:30 PM IST', batchLabel: 'Afternoon Batch', reason: 'Quiet Shop Hours' };
}

async function generateUniqueSalesWhatsAppPitch(args: {
  clientName: string;
  nicheLabel: string;
  painPoint: string;
  demoUrl: string;
  quoteStr: string;
  language: OmnichannelLanguage;
  env: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<string | null> {
  const apiKey = String(args.env.CORPOS_GEMINI_KEY || args.env.CORPOS_GEMINI_API_KEY || '').trim();
  if (!apiKey || (args.env.CORPOS_OFFLINE_ONLY === '1' && !args.fetchImpl)) return null;
  const fetcher = args.fetchImpl ?? fetch;

  const langRule =
    args.language === 'english'
      ? 'Write in warm, natural Indian English.'
      : 'Write in natural, polite everyday Marathi (Devanagari script) keeping common English words like Google, mobile, demo, booking in English or simple Marathi.';

  const prompt = [
    'Write a super-short, 100% natural, human-sounding STEP-1 WhatsApp opener (ONLY 1 to 2 short sentences, max 24 words) for a local Maharashtra business owner.',
    `Business Name: ${args.clientName}`,
    `Industry: ${args.nicheLabel}`,
    '',
    'CRITICAL ANTI-SPAM RULES:',
    `- ${langRule}`,
    '- The first 6-8 words (WhatsApp notification preview) MUST sound like a genuine local person reaching out — NEVER start with "Founder", "CorpOS", "Digital Studio", "Team", or a sales pitch.',
    '- ZERO links/URLs, ZERO prices (no ₹), ZERO emojis, ZERO bullet points, ZERO "AI" or "bot" mentions.',
    '- Honestly ask permission to share a quick free mobile demo made for their type of business (e.g. "नमस्कार सर, Google वर [Business] बघितलं — तुमच्या बिझनेससाठी एक छोटा फ्री मोबाईल डेमो बनवलाय, पाठवू का बघायला?").',
    '- Vary the phrasing slightly so it never feels copy-pasted or robotic.',
    '- Return ONLY the 1-2 line WhatsApp text (no quotes, no explanation).',
  ].join('\n');

  const envModel = String(args.env.CORPOS_GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9._-]/g, '');
  const modelChain = Array.from(
    new Set([
      ...(envModel && envModel !== 'gemini-2.5-flash' ? [envModel] : []),
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
    ]),
  );

  for (const model of modelChain) {
    try {
      const res = await fetcher(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.85, maxOutputTokens: 120 },
          }),
          signal: AbortSignal.timeout(12000),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
        const text = data?.candidates?.[0]?.content?.parts?.map((pt) => pt?.text || '').join('').trim() || '';
        const hasForbidden = /https?:\/\/|corpos|founder|₹|team\b/i.test(text);
        if (text.length >= 25 && text.length <= 240 && !hasForbidden) {
          return text;
        }
      }
      if (![404, 429, 500, 502, 503, 504].includes(res.status)) break;
    } catch {
      // fall down to next model
    }
  }
  return null;
}

async function generateUniqueSalesEmailPitch(args: {
  clientName: string;
  nicheLabel: string;
  painPoint: string;
  demoUrl: string;
  quoteStr: string;
  language: OmnichannelLanguage;
  env: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<{ subject: string; body: string } | null> {
  const apiKey = String(args.env.CORPOS_GEMINI_KEY || args.env.CORPOS_GEMINI_API_KEY || '').trim();
  if (!apiKey || (args.env.CORPOS_OFFLINE_ONLY === '1' && !args.fetchImpl)) return null;
  const fetcher = args.fetchImpl ?? fetch;

  const prompt = [
    'You are Meera, Client Manager at CorpOS Digital Studio (Pune, Maharashtra).',
    'Write ONE crisp, executive, trustworthy, unique B2B/SMB outreach email for this specific business.',
    `Business Name: ${args.clientName}`,
    `Industry: ${args.nicheLabel}`,
    `Core Need / Pain Point: ${args.painPoint}`,
    `Live Industry Demo URL (MUST include verbatim): ${args.demoUrl}`,
    `Official Studio Showcase (display WITHOUT https://): corpos-studio.pages.dev`,
    '- SCRIPT & TONE RULE: For Marathi leads, write warm everyday Marathi in Devanagari script, keeping common English words strictly in English letters (e.g. Website, Live Demo, QR Menu, Online Booking, Design, Preview — NEVER transliterate English words into Devanagari). For Hindi leads, write warm everyday Hinglish with common English words in English letters. For English/B2B leads, write crisp friendly English.',
    '- CLEAN LINK & EMOJI RULE: Put the direct niche demo link FIRST near the top WITHOUT "https://" (e.g. corpos-studio.pages.dev/demos/...) and put our main studio website cleanly at the bottom as "corpos-studio.pages.dev" (NO "https://"). Use only 1-2 tasteful emojis so the message looks clean, friendly, and lands in Primary inbox.',
    `Offer: Founding Client rate ${args.quoteStr}, ₹0 monthly Cloudflare global hosting, FREE custom live preview built in 24-48 hours — pay only if you love it.`,
    '',
    'Strict Rules:',
    '- Write in polished, warm, confident professional business English (natural for Maharashtra/India business owners).',
    '- Sound like an established, trusted studio serving growing businesses across Maharashtra with fast websites and reliable ₹0 Cloudflare hosting — NEVER invent fake client numbers or fake metrics, and NEVER mention "AI agent" or "bot".',
    '- Include 3 crisp bullet points tailored to this specific industry.',
    '- Sign off strictly as:',
    'Warm regards,',
    'Meera',
    'Client Manager, CorpOS Digital Studio',
    'corpos-studio.pages.dev',
    '- Return STRICT JSON only: {"subject":"...","body":"..."} (under 150 words for body).',
  ].join('\n');

  const envModel = String(args.env.CORPOS_GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9._-]/g, '');
  const modelChain = Array.from(
    new Set([
      ...(envModel && envModel !== 'gemini-2.5-flash' ? [envModel] : []),
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
    ]),
  );

  for (const model of modelChain) {
    try {
      const res = await fetcher(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 500, responseMimeType: 'application/json' },
          }),
          signal: AbortSignal.timeout(12000),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
        const raw = data?.candidates?.[0]?.content?.parts?.map((pt) => pt?.text || '').join('').trim() || '';
        const parsed = JSON.parse(raw);
        const subject = String(parsed?.subject || '').trim();
        const body = String(parsed?.body || '').trim();
        if (subject.length >= 10 && body.length >= 80 && body.includes(args.demoUrl)) {
          return { subject, body };
        }
      }
      if (![404, 429, 500, 502, 503, 504].includes(res.status)) break;
    } catch {
      // fall down to next weaker model
    }
  }
  return null;
}

function buildWhatsAppPitch(input: {
  clientName: string;
  contactName: string;
  niche: string;
  standardQuoteInr: number;
  serviceName: string;
  previewUrl: string | null;
  targetedShowcaseUrl: string;
  language: OmnichannelLanguage;
  senderName: string;
}): string {
  const hay = (input.niche + ' ' + input.clientName).toLowerCase();
  const greeting = /clinic|dental|dentist|doctor|dr\./.test(hay) ? 'नमस्कार डॉक्टर' : 'नमस्कार सर';
  if (input.language === 'english') {
    return `Hi, I saw ${input.clientName} on Google — made a quick free mobile demo for your business. Can I share the link to check?`;
  }
  return `${greeting}, Google वर ${input.clientName} बघितलं — तुमच्या बिझनेससाठी एक छोटा फ्री मोबाईल डेमो बनवलाय, पाठवू का बघायला?`;
}

function buildWhatsAppStep2Reply(input: {
  clientName: string;
  niche: string;
  previewUrl: string | null;
  targetedShowcaseUrl: string;
  language: OmnichannelLanguage;
  senderName: string;
}): string {
  const demoLink = input.previewUrl || input.targetedShowcaseUrl;
  if (input.language === 'english') {
    return (
      `Thank you! Here is the quick sample demo (opens cleanly on phone):\n` +
      `${demoLink}\n\n` +
      `I am ${input.senderName} from CorpOS Digital Studio (Maharashtra). I can create a 100% custom FREE preview with ${input.clientName}'s real photos & details — pay only if you love it (₹0 otherwise). Shall I prepare it?`
    );
  }
  return (
    `धन्यवाद सर! हा छोटा सॅम्पल डेमो आहे (फोनवर १ मिनिटात उघडतो):\n` +
    `${demoLink}\n\n` +
    `मी ${input.senderName} (CorpOS Digital Studio, Maharashtra). ${input.clientName} च्या नावाने, खऱ्या फोटोंनी आणि वेळेनुसार असाच 100% custom FREE preview बनवून देतो — आवडला तरच पुढे जाऊया, नाहीतर ₹0 खर्च. बनवू का?`
  );
}

function buildDualCallScript(input: {
  clientName: string;
  contactName: string;
  niche: string;
  standardQuoteInr: number;
  serviceName: string;
  targetedShowcaseUrl: string;
  senderName: string;
}): string {
  return [
    `[100% Message-Only Preview-First Closer — No Calls, ₹0 Advance]`,
    `• Opener: "नमस्कार सर/मॅडम, ${input.clientName} चं काम पाहिलं. तुमच्या ${input.niche} साठी एक फास्ट Cost Calculator + WhatsApp Inquiry प्रिव्ह्यू बनवलाय — लिंक पाठवू का?"`,
    `• Preview-First Close: "कोणताही अ‍ॅडव्हान्स (₹0) नाही — आधी तुमची वेबसाईट कशी दिसणार ते प्रिव्ह्यू लिंकवर बघा. १००% आवडली आणि तुम्ही हो म्हटलं, तरच पेमेंट करून लगेच लाईव्ह करूया."`,
    `• If asked for call: "सर, कॉलेज व प्रोजेक्ट्समुळे दिवसा कॉल घेता येत नाही, पण सगळे डिटेल्स WhatsApp वर पाठवले की लगेच काम सुरू करतो — सगळं लेखी रेकॉर्डमध्येही राहतं."`,
    `• Targeted Demo Link: ${input.targetedShowcaseUrl}`,
  ].join('\n');
}

function buildSocialDmText(input: {
  clientName: string;
  contactName: string;
  niche: string;
  standardQuoteInr: number;
  previewUrl: string | null;
  targetedShowcaseUrl: string;
  senderName: string;
}): string {
  const quoteStr = `₹${formatInr(input.standardQuoteInr)}`;
  const previewBit = input.previewUrl
    ? ` Made a quick preview concept here: ${input.previewUrl} (Full ${input.niche} demo: ${input.targetedShowcaseUrl})`
    : ` Live ${input.niche} demo & rates: ${input.targetedShowcaseUrl} — happy to build a zero-risk custom live preview first!`;
  return (
    `Hi ${input.contactName}! Loved ${input.clientName}'s page. ` +
    `We build custom mobile websites + interactive cost/booking tools for ${input.niche} businesses — ₹0 advance, pay only after you love your custom live preview.` +
    `${previewBit} Can I share a quick preview link? — ${input.senderName}`
  );
}

/**
 * Clean 1-link services showcase reply for Kabir (`sales-director`) & Priya (`sales-support`)
 * whenever a prospect asks "What other services do you offer?" or requests the full rate card.
 */
export function buildOtherServicesCatalogReply(input: {
  contactName?: string | null;
  clientName?: string | null;
  language?: OmnichannelLanguage;
  senderName?: string;
}): {
  showcaseUrl: string;
  subject: string;
  message: string;
} {
  const name = String(input.contactName || 'there').trim();
  const biz = String(input.clientName || 'your business').trim();
  const sender = String(input.senderName || 'Priya').trim();
  const lang = input.language ?? 'english';
  const subject = `All 13 Local Impulse-Buy Services & Rate Card — ${biz}`;

  if (lang === 'marathi') {
    return {
      showcaseUrl: PUBLIC_AGENCY_SHOWCASE_URL,
      subject,
      message: [
        `Namaskar ${name}!`,
        `Amchya 13 services (Simple QR Menu / Digital Rate Card ₹999–₹1,499 (1-day build), Custom Business Website + QR System ₹2,999–₹6,999 (Clinics, MIDC, Real Estate, Multi-Page), aani Monthly Care ₹499–₹999/mo (Hosting + Updates + Google Maps SEO) — Hotel Table Menu, Clinic Token Pass, Salon/Turf Booking, Coaching Demo Pass, MIDC Bulk Catalog, Real Estate EMI Showcase) yancha purna Rate Card ithe baghu shakta:`,
        PUBLIC_AGENCY_SHOWCASE_URL,
        `Kuthlihi service aavadli tar reply kara — aadhi free live preview pathavto!`,
        `— ${sender}`,
      ].join('\n'),
    };
  }

  if (lang === 'hinglish') {
    return {
      showcaseUrl: PUBLIC_AGENCY_SHOWCASE_URL,
      subject,
      message: [
        `Namaskar ${name}!`,
        `${biz} ke liye humari saari 13 Local Impulse-Buy services (Simple QR Menu / Digital Rate Card ₹999–₹1,499 (fast 1-day build), Custom Business Website + QR System ₹2,999–₹6,999 (Clinics, MIDC, Real Estate, Multi-Page), aur Monthly Care ₹499–₹999/mo (Hosting + Updates + Google Maps SEO)) ka live Rate Card yahan dekh sakte hain:`,
        PUBLIC_AGENCY_SHOWCASE_URL,
        `Jo bhi pasand aaye bas reply kar dijiye — pehle free live preview bhejenge!`,
        `— ${sender}`,
      ].join('\n'),
    };
  }

  return {
    showcaseUrl: PUBLIC_AGENCY_SHOWCASE_URL,
    subject,
    message: [
      `Hi ${name},`,
      '',
      `Here is our full 1-link catalog & Local Impulse-Buy Rate Card covering all 13 services for ${biz} (Simple QR Menu / Digital Rate Card ₹999–₹1,499 (fast 1-day build), Custom Business Website + QR System ₹2,999–₹6,999 (Clinics, MIDC, Real Estate, Multi-Page), and Monthly Care ₹499–₹999/mo (Hosting + Updates + Google Maps SEO)):`,
      PUBLIC_AGENCY_SHOWCASE_URL,
      '',
      `Every service comes with a live preview first — just reply with whichever service fits best and we will prepare a preview for ${biz}.`,
      '',
      `Warm regards,`,
      sender,
    ].join('\n'),
  };
}

/**
 * Safe, zero-ban-risk omnichannel router:
 *   1. `EMAIL` -> Gmail draft/send after Owner 1-Click Approval
 *   2. `PHONE_WHATSAPP_DUAL` -> ALWAYS returns BOTH `[💬 Send on WhatsApp]` (`wa.me/91...`)
 *      AND clickable `+91...` + 30-second Marathi/English `call_script` in the SAME Telegram card
 *   3. `SOCIAL_DM_HANDOFF` -> Scans bio/snippet for hidden phone/email first (auto-upgrades to
 *      `PHONE_WHATSAPP_DUAL` if phone found); else returns copy-ready DM + `[📱 Open Profile & DM]`
 */
export function prepareOmnichannelOutreach(
  lead: OmnichannelLeadInput,
  options: PrepareOmnichannelOptions = {},
): OmnichannelOutreachPlan {
  const serviceId: AgencyServiceId = options.serviceId ?? 'boutique_website';
  const service = getPricingService(serviceId) ?? getPricingService('boutique_website')!;
  const language: OmnichannelLanguage = options.language ?? 'hinglish';
  const senderName = (options.senderName || 'Praduman').trim();

  const clientName = String(
    lead.clientName || lead.companyName || 'Local Business',
  ).trim();
  const contactName = String(lead.contactName || 'Sir/Ma\'am').trim();
  const _salesProf = inferSalesNicheProfile(clientName, String(lead.niche || ''));
  const niche = String(lead.niche || _salesProf.label || 'local business').trim();
  const previewUrl =
    (options.previewUrl ?? lead.previewUrl ?? '').trim() || null;

  const combinedBioText = [lead.bio, lead.notes, lead.snippet]
    .filter((s) => typeof s === 'string' && s.trim().length > 0)
    .join('\n');
  const bioExtracted = extractContactsFromBio(combinedBioText);

  const directEmail = isValidLeadEmail(lead.email)
    ? String(lead.email).trim().toLowerCase()
    : null;
  const resolvedEmail = directEmail ?? bioExtracted.email;

  const directPhone =
    normalizeIndianMobileE164(lead.whatsapp) ??
    normalizeIndianMobileE164(lead.phone);
  const resolvedPhone = directPhone ?? bioExtracted.phone;
  const social = normalizeSocialProfile(lead);
  const publicBaseUrl = resolvePublicAgencyShowcaseBaseUrl();
  const serviceTargetedUrl = buildTargetedAgencyShowcaseUrl(serviceId);
  const targetedShowcaseUrl =
    serviceId !== 'boutique_website' &&
    serviceTargetedUrl !== publicBaseUrl
      ? serviceTargetedUrl
      : (_salesProf.demoUrl || buildTargetedAgencyShowcaseUrl(niche));

  // =========================================================================
  // CHANNEL 1: EMAIL (Valid email exists -> Gmail approval pipeline)
  // =========================================================================
  if (resolvedEmail) {
    const shortBizName = String(clientName || '').split(/\s+[-—|]\s+/)[0].trim().slice(0, 28) || 'your business';
    const emailSubject = `Preview idea — ${shortBizName}`.slice(0, 45);
    const emailBody = [
      `Hi ${contactName},`,
      '',
      `I came across ${clientName} (${niche}) and would love to build a custom mobile website with 1-click WhatsApp booking for you.`,
      `Because we operate as a ${AGENCY_POSITIONING_TAGLINE}, our Founding Client quote for ${service.serviceName} is ₹${formatInr(service.standardQuoteInr)} (${FREE_HOSTING_DOMAIN_NOTE}).`,
      previewUrl
        ? `Interactive live animated preview: ${previewUrl}`
        : `We send a live interactive animated preview first (never flat static mockups) — you only pay if you love it.`,
      '',
      `Would you like me to share a quick interactive preview for ${clientName}?`,
      `Live industry demo & rate card: ${targetedShowcaseUrl}`,
      '',
      `Warm regards,`,
      senderName,
    ].join('\n');

    const telegramCardText = [
      `📧 Omnichannel Outreach Ready — EMAIL`,
      `Business: ${clientName} (${niche})`,
      `Contact: ${contactName} <${resolvedEmail}>`,
      `Quote: ₹${formatInr(service.standardQuoteInr)} (${service.serviceName})`,
      `Targeted Demo: ${targetedShowcaseUrl}`,
      `Next Step: Route through Owner 1-Click Gmail Approval (Vikrant).`,
      ``,
      `Subject: ${emailSubject}`,
    ].join('\n');

    return {
      ok: true,
      primary_channel: 'EMAIL',
      clientName,
      contactName,
      niche,
      serviceId: service.serviceId,
      standardQuoteInr: service.standardQuoteInr,
      email: resolvedEmail,
      whatsapp_e164: resolvedPhone?.digits ?? null,
      phone_e164: resolvedPhone?.e164 ?? null,
      phone_display: resolvedPhone?.display ?? null,
      wa_me_url: null,
      whatsapp_message: null,
      call_script: null,
      social_platform: social.platform,
      social_handle: social.handle,
      social_url: social.url,
      dm_text: null,
      email_subject: emailSubject,
      email_body: emailBody,
      public_showcase_url: publicBaseUrl,
      targeted_showcase_url: targetedShowcaseUrl,
      upgradedFromSocialBio: false,
      telegramCardText,
      replyMarkup: queueColdOutreachEmailApproval({ to: resolvedEmail, clientName, subject: emailSubject, body: emailBody }),
    };
  }

  // =========================================================================
  // CHANNEL 2: PHONE_WHATSAPP_DUAL (No email, any phone/mobile exists — direct or extracted from bio)
  // ALWAYS provides BOTH wa.me button AND clickable phone + 30-sec calling script in SAME card!
  // =========================================================================
  if (resolvedPhone) {
    const upgradedFromSocialBio = !directPhone && Boolean(bioExtracted.phone);
    const whatsappMessage = buildWhatsAppPitch({
      clientName,
      contactName,
      niche,
      standardQuoteInr: service.standardQuoteInr,
      serviceName: service.serviceName,
      previewUrl,
      targetedShowcaseUrl,
      language,
      senderName,
    });
    const timing = resolveBestWhatsAppTiming(niche, clientName);
    const whatsappStep2 = buildWhatsAppStep2Reply({
      clientName,
      niche,
      previewUrl,
      targetedShowcaseUrl,
      language,
      senderName,
    });
    const waMeUrl = `https://wa.me/${resolvedPhone.digits}?text=${encodeURIComponent(whatsappMessage)}`;
    const waStep2Url = `https://wa.me/${resolvedPhone.digits}?text=${encodeURIComponent(whatsappStep2)}`;
    const callScript = buildDualCallScript({
      clientName,
      contactName,
      niche,
      standardQuoteInr: service.standardQuoteInr,
      serviceName: service.serviceName,
      targetedShowcaseUrl,
      senderName,
    });

    const buttons = [
      [
        {
          text: '💬 Step 1: Natural Opener',
          url: waMeUrl,
        },
      ],
      [
        {
          text: '🚀 Step 2: Send Demo (After Reply)',
          url: waStep2Url,
        },
      ],
    ];
    if (social.url) {
      buttons.push([
        {
          text: '📱 Open Profile',
          url: social.url,
        },
      ]);
    }
    const replyMarkup: TelegramInlineKeyboardMarkup = {
      inline_keyboard: buttons,
    };

    const telegramCardText = [
      `⏰ Best WhatsApp Time: ${timing.windowIst} (${timing.reason})`,
      `📲 Lead: ${clientName} (${niche})${upgradedFromSocialBio ? ' [Bio Phone]' : ''}`,
      `Phone: ${resolvedPhone.e164} (${resolvedPhone.display})`,
      social.handle ? `Social: ${social.handle}` : '',
      ``,
      `1️⃣ STEP 1 (आधी हा नॅचरल मेसेज पाठव — झिरो लिंक, झिरो "Founder"):`,
      whatsappMessage,
      ``,
      `2️⃣ STEP 2 (त्यांनी "हो / पाठवा" म्हटल्यावरच हा पाठव):`,
      whatsappStep2,
      ``,
      `📞 Call Backup (${resolvedPhone.e164}):`,
      callScript,
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');

    return {
      ok: true,
      primary_channel: 'PHONE_WHATSAPP_DUAL',
      clientName,
      contactName,
      niche,
      serviceId: service.serviceId,
      standardQuoteInr: service.standardQuoteInr,
      email: null,
      whatsapp_e164: resolvedPhone.digits,
      phone_e164: resolvedPhone.e164,
      phone_display: resolvedPhone.display,
      wa_me_url: waMeUrl,
      whatsapp_message: whatsappMessage,
      call_script: callScript,
      social_platform: social.platform,
      social_handle: social.handle,
      social_url: social.url,
      dm_text: null,
      email_subject: null,
      email_body: null,
      public_showcase_url: publicBaseUrl,
      targeted_showcase_url: targetedShowcaseUrl,
      upgradedFromSocialBio,
      telegramCardText,
      replyMarkup,
    };
  }

  // =========================================================================
  // CHANNEL 3: SOCIAL_DM_HANDOFF (No email, no phone -> Instagram / Facebook DM)
  // =========================================================================
  if (social.url && social.handle) {
    const dmText = buildSocialDmText({
      clientName,
      contactName,
      niche,
      standardQuoteInr: service.standardQuoteInr,
      previewUrl,
      targetedShowcaseUrl,
      senderName,
    });
    const replyMarkup: TelegramInlineKeyboardMarkup = {
      inline_keyboard: [
        [
          {
            text: '📱 Open Profile & DM',
            url: social.url,
          },
        ],
      ],
    };
    const telegramCardText = [
      `📱 Omnichannel Outreach Ready — SOCIAL DM HANDOFF (${social.platform === 'facebook' ? 'Facebook' : 'Instagram'})`,
      `Business: ${clientName} (${niche})`,
      `Profile: ${social.handle} (${social.url})`,
      `Quote: ₹${formatInr(service.standardQuoteInr)} (${service.serviceName})`,
      `Targeted Demo: ${targetedShowcaseUrl}`,
      ``,
      `Copy-Ready DM:`,
      dmText,
    ].join('\n');

    return {
      ok: true,
      primary_channel: 'SOCIAL_DM_HANDOFF',
      clientName,
      contactName,
      niche,
      serviceId: service.serviceId,
      standardQuoteInr: service.standardQuoteInr,
      email: null,
      whatsapp_e164: null,
      phone_e164: null,
      phone_display: null,
      wa_me_url: null,
      whatsapp_message: null,
      call_script: null,
      social_platform: social.platform,
      social_handle: social.handle,
      social_url: social.url,
      dm_text: dmText,
      email_subject: null,
      email_body: null,
      public_showcase_url: publicBaseUrl,
      targeted_showcase_url: targetedShowcaseUrl,
      upgradedFromSocialBio: false,
      telegramCardText,
      replyMarkup,
    };
  }

  return {
    ok: false,
    primary_channel: 'NONE',
    clientName,
    contactName,
    niche,
    serviceId: service.serviceId,
    standardQuoteInr: service.standardQuoteInr,
    email: null,
    whatsapp_e164: null,
    phone_e164: null,
    phone_display: null,
    wa_me_url: null,
    whatsapp_message: null,
    call_script: null,
    social_platform: null,
    social_handle: null,
    social_url: null,
    dm_text: null,
    email_subject: null,
    email_body: null,
    public_showcase_url: PUBLIC_AGENCY_SHOWCASE_URL,
    targeted_showcase_url: targetedShowcaseUrl,
    upgradedFromSocialBio: false,
    telegramCardText: `⚠️ No reachable email, phone/WhatsApp, or social profile found for ${clientName}.`,
    replyMarkup: null,
    error: `No valid email, phone/WhatsApp, or Instagram/Facebook profile found for "${clientName}".`,
  };
}

/**
 * Resolves a lead or deal from SQLite by ID, computes the optimal omnichannel outreach plan,
 * persists `primary_channel`, `whatsapp_e164`, and `social_handle` safely back to SQLite,
 * and optionally sends the Telegram HQ card via Vikrant.
 */
export async function prepareOutreachForLeadOrDeal(
  orchestrator: CorpOSOrchestrator,
  leadOrDealId: string,
  options: PrepareOmnichannelOptions & {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    sendTelegram?: boolean;
  } = {},
): Promise<{
  ok: boolean;
  targetType: 'deal' | 'lead' | null;
  targetId: string;
  plan: OmnichannelOutreachPlan | null;
  telegramSent: boolean;
  error?: string;
}> {
  if (typeof orchestrator.reloadFromStorage === 'function') {
    orchestrator.reloadFromStorage();
  }

  const id = String(leadOrDealId || '').trim();
  const state = orchestrator.getState();
  const deal: AgencyDeal | undefined = (state.agencyDeals || []).find(
    (d) => d.dealId === id || d.leadId === id,
  );
  const lead: CrmLead | undefined = (state.crmLeads || []).find(
    (l) => l.leadId === id,
  );

  if (!deal && !lead) {
    return {
      ok: false,
      targetType: null,
      targetId: id,
      plan: null,
      telegramSent: false,
      error: `Lead or deal not found: "${id}"`,
    };
  }

  const env =
    options.env ??
    (typeof process !== 'undefined' && process.env
      ? (process.env as Record<string, string | undefined>)
      : {});
  const senderName =
    options.senderName || String(env.CORPOS_PAYEE_NAME || '').trim() || 'Praduman';

  let plan: OmnichannelOutreachPlan;
  let targetType: 'deal' | 'lead';
  let targetId: string;

  if (deal) {
    targetType = 'deal';
    targetId = deal.dealId;
    plan = prepareOmnichannelOutreach(
      {
        dealId: deal.dealId,
        leadId: deal.leadId,
        clientName: deal.clientName,
        contactName: deal.contactName,
        niche: deal.niche,
        email: deal.contactEmail,
        whatsapp: deal.whatsappE164 || deal.clientBrief?.whatsapp_number || null,
        socialHandle: deal.socialHandle || null,
        notes: [deal.requirementsText, lead?.notes].filter(Boolean).join('\n'),
      },
      { ...options, senderName },
    );

    const updatedDeal: AgencyDeal = {
      ...deal,
      primaryChannel: plan.primary_channel,
      whatsappE164: plan.whatsapp_e164 ?? deal.whatsappE164 ?? null,
      socialHandle: plan.social_handle ?? deal.socialHandle ?? null,
      updatedAt: nowIso(),
    };
    await orchestrator.storage.upsertAgencyDeal(updatedDeal);
  } else {
    targetType = 'lead';
    targetId = lead!.leadId;
    plan = prepareOmnichannelOutreach(
      {
        leadId: lead!.leadId,
        companyName: lead!.companyName,
        contactName: lead!.contactName,
        whatsapp: lead!.whatsappE164 || null,
        socialHandle: lead!.socialHandle || null,
        notes: lead!.notes,
      },
      { ...options, senderName },
    );

    const updatedLead: CrmLead = {
      ...lead!,
      primaryChannel: plan.primary_channel,
      whatsappE164: plan.whatsapp_e164 ?? lead!.whatsappE164 ?? null,
      socialHandle: plan.social_handle ?? lead!.socialHandle ?? null,
      updatedAt: nowIso(),
    };
    await orchestrator.storage.upsertCrmLead(updatedLead);
  }

  if (plan.ok && plan.primary_channel === 'PHONE_WHATSAPP_DUAL' && plan.whatsapp_e164 && plan.whatsapp_message) {
    const prof = inferSalesNicheProfile(plan.clientName, plan.niche);
    const aiPitch = await generateUniqueSalesWhatsAppPitch({
      clientName: plan.clientName,
      nicheLabel: prof.label,
      painPoint: prof.painPoint,
      demoUrl: plan.targeted_showcase_url || prof.demoUrl,
      quoteStr: `₹${formatInr(plan.standardQuoteInr)}`,
      language: options.language ?? 'hinglish',
      env,
      fetchImpl: options.fetchImpl,
    });
    if (aiPitch) {
      const oldMsg = plan.whatsapp_message;
      const newWaUrl = `https://wa.me/${plan.whatsapp_e164}?text=${encodeURIComponent(aiPitch)}`;
      plan = {
        ...plan,
        whatsapp_message: aiPitch,
        wa_me_url: newWaUrl,
        telegramCardText: plan.telegramCardText.replace(oldMsg, aiPitch),
        replyMarkup: plan.replyMarkup
          ? {
              ...plan.replyMarkup,
              inline_keyboard: plan.replyMarkup.inline_keyboard.map((row) =>
                row.map((btn) =>
                  typeof btn.url === 'string' && btn.url.startsWith('https://wa.me/') && String(btn.text || '').includes('Step 1')
                    ? { ...btn, url: newWaUrl }
                    : btn,
                ),
              ),
            }
          : plan.replyMarkup,
      };
    }
  }

  if (plan.ok && plan.primary_channel === 'EMAIL' && plan.email) {
    const prof = inferSalesNicheProfile(plan.clientName, plan.niche);
    const aiEmail = await generateUniqueSalesEmailPitch({
      clientName: plan.clientName,
      nicheLabel: prof.label,
      painPoint: prof.painPoint,
      demoUrl: plan.targeted_showcase_url || prof.demoUrl,
      quoteStr: `₹${formatInr(plan.standardQuoteInr)}`,
      language: options.language ?? 'english',
      env,
      fetchImpl: options.fetchImpl,
    });
    if (aiEmail) {
      plan = {
        ...plan,
        email_subject: aiEmail.subject,
        email_body: aiEmail.body,
        telegramCardText: plan.telegramCardText.replace(
          `Subject: ${plan.email_subject}`,
          `Subject: ${aiEmail.subject}\n\n${aiEmail.body}`,
        ),
      };
    }
  }

  await orchestrator.appendAudit({
    actorId: 'sales-prospector',
    eventType: 'OMNICHANNEL_OUTREACH_PREPARED',
    targetId,
    outcome: plan.ok ? 'ALLOW' : 'INFO',
    details: `Prepared ${plan.primary_channel} outreach for ${plan.clientName} (${targetType}:${targetId}, wa=${plan.whatsapp_e164 ? 'yes' : 'no'}, social=${plan.social_handle ?? 'none'}).`,
  });

  let telegramSent = false;
  const botToken = String(env.CORPOS_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.CORPOS_TELEGRAM_CHAT_ID || '').trim();
  const offlineBlocked = env.CORPOS_OFFLINE_ONLY === '1' && !options.fetchImpl;
  if (options.sendTelegram && plan.ok && botToken && chatId && !offlineBlocked) {
    const fetchImpl = options.fetchImpl ?? fetch;
    try {
      const payload: Record<string, unknown> = {
        chat_id: chatId,
        text: plan.telegramCardText,
        disable_web_page_preview: true,
      };
      if (plan.replyMarkup) {
        payload.reply_markup = plan.replyMarkup;
      }
      const res = await fetchImpl(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      telegramSent = res.ok;
    } catch {
      telegramSent = false;
    }
  }

  return {
    ok: plan.ok,
    targetType,
    targetId,
    plan,
    telegramSent,
    error: plan.error,
  };
}

// ============================================================================
// CorpOS Master Upgrade — 2-Step Outreach Funnel: Step 1 (Meera Cold Outreach)
// ============================================================================

export interface Step1ColdOutreachInput {
  clientName: string;
  contactName?: string | null;
  niche: string;
  verifiedIssue?: string | null;
  previewUrl?: string | null;
  pageSpeedScore?: number | null;
  lcpSeconds?: number | null;
  senderName?: string;
  env?: Record<string, string | undefined>;
}

export const PREVIEW_DELIVERY_POLICY = Object.freeze({
  format: 'live_interactive_animated_preview' as const,
  forbidStaticScreenshots: true,
  policyLine:
    'Always pitch and seek sign-off with a live interactive animated preview link — never flat static screenshots or PDF mockups.',
});

export interface Step1ColdOutreachAudit {
  passed: boolean;
  questionCount: number;
  hasLivePreviewOrShowcaseLink: boolean;
  hasDataBackedHook: boolean;
  avoidsUpfrontAssetAsk: boolean;
  avoidsStaticMockupPitch: boolean;
  violations: string[];
}

export interface Step1ColdOutreachDraft {
  step: 1;
  subject: string;
  body: string;
  liveLink: string;
  previewFormat: 'live_interactive_animated_preview';
  startingPriceNote: string;
  audit: Step1ColdOutreachAudit;
}

/**
 * Transparent verified starting-price note grounded strictly in `src/core/pricingCatalog.ts`
 * so qualification naturally filters non-serious low-budget leads without inventing prices.
 */
export function buildStartingPriceQualificationNote(
  serviceId: AgencyServiceId = 'boutique_website',
): string {
  const service = getPricingService(serviceId) ?? getPricingService('boutique_website')!;
  return service.monthlyCareInr > 0
    ? `${service.serviceName} starts at ₹${formatInr(service.managedLiveSetupInr)} setup + ₹${formatInr(service.monthlyCareInr)}/mo Care (or ₹${formatInr(service.htmlFileOnlyInr)} one-time self-hosted).`
    : `${service.serviceName} starts at ₹${formatInr(service.managedLiveSetupInr)} one-time.`;
}

/**
 * Deterministic Step 1 Cold Outreach validator:
 *  - <= 1 low-friction yes/no CTA question
 *  - Includes a live interactive animated preview or `CORPOS_AGENCY_PUBLIC_URL` showcase link
 *  - Leads with a data-backed UX/PageSpeed hook
 *  - NEVER asks for logos, menus, or photos upfront in cold contact
 *  - NEVER pitches flat static screenshots / PDF mockups over interactive live previews
 */
export function auditStep1ColdOutreach(body: string): Step1ColdOutreachAudit {
  const text = String(body || '');
  const proseWithoutUrls = text.replace(/https?:\/\/\S+/gi, '');
  const questionCount = (proseWithoutUrls.match(/\?/g) || []).length;
  const hasLivePreviewOrShowcaseLink = /https?:\/\/\S+/i.test(text);
  const hasDataBackedHook =
    /PageSpeed|LCP|mobile\s+(?:speed|load|presence)|high-converting\s+UX/i.test(text);
  const avoidsUpfrontAssetAsk =
    !/(?:send|share|attach|email|provide)\s+(?:us\s+)?(?:your\s+)?(?:logo|menu|photos|images|pictures)/i.test(
      text,
    );
  const avoidsStaticMockupPitch =
    !/(?:attached?\s+(?:a\s+)?(?:static|flat)\s+(?:screenshot|mockup|image|pdf)|send\s+(?:you\s+)?(?:a\s+)?static\s+(?:mockup|screenshot|pdf))/i.test(
      text,
    );

  const violations: string[] = [];
  if (questionCount > 1 || questionCount === 0) {
    violations.push(`Step 1 cold outreach must ask exactly 1 low-friction yes/no question (found ${questionCount}).`);
  }
  if (!hasLivePreviewOrShowcaseLink) {
    violations.push('Step 1 cold outreach must include a live preview or showcase URL.');
  }
  if (!hasDataBackedHook) {
    violations.push('Step 1 cold outreach must include a data-backed UX/PageSpeed hook.');
  }
  if (!avoidsUpfrontAssetAsk) {
    violations.push('Step 1 cold outreach must NEVER ask for logos, menus, or photos upfront.');
  }
  if (!avoidsStaticMockupPitch) {
    violations.push('Step 1 cold outreach must pitch a live interactive animated preview, never flat static mockups.');
  }

  return {
    passed: violations.length === 0,
    questionCount,
    hasLivePreviewOrShowcaseLink,
    hasDataBackedHook,
    avoidsUpfrontAssetAsk,
    avoidsStaticMockupPitch,
    violations,
  };
}

/**
 * Builds a concise, human-tone Step 1 Cold Outreach email (Meera standard):
 * 1 verified issue + 1 live interactive animated preview / `CORPOS_AGENCY_PUBLIC_URL` +
 * data-backed hook + transparent verified starting price + 1 low-friction yes/no CTA.
 * Zero multi-question interrogation, zero upfront asset asks, and zero flat static mockups.
 */
export function buildStep1ColdOutreachEmail(
  input: Step1ColdOutreachInput & { serviceId?: AgencyServiceId },
): Step1ColdOutreachDraft {
  const client = String(input.clientName || 'your business').trim();
  const contact = String(input.contactName || 'there').trim().split(/\s+/)[0] || 'there';
  const niche = String(input.niche || 'local business').trim();
  const sender = String(input.senderName || 'Meera').trim();
  const showcaseUrl = buildTargetedAgencyShowcaseUrl(niche, input.env);
  const liveLink = String(input.previewUrl || '').trim() || showcaseUrl;
  const startingPriceNote = buildStartingPriceQualificationNote(input.serviceId ?? 'boutique_website');

  const speedSnippet =
    typeof input.pageSpeedScore === 'number' && Number.isFinite(input.pageSpeedScore)
      ? `Mobile PageSpeed scored ${Math.round(input.pageSpeedScore)}/100${
          typeof input.lcpSeconds === 'number' && Number.isFinite(input.lcpSeconds)
            ? ` (${input.lcpSeconds.toFixed(1)}s LCP)`
            : ''
        }.`
      : 'Mobile visitors currently hit extra steps before reaching your team.';

  const issueLine =
    String(input.verifiedIssue || '').trim() ||
    `I checked ${client}'s mobile presence in ${niche}: ${speedSnippet}`;

  const subject = `Quick live animated preview idea for ${client}`;
  const body = [
    `Hi ${contact},`,
    '',
    issueLine,
    `We combine proven high-converting UX patterns with live PageSpeed proof so local customers convert on 4G mobile — inspect a working interactive animated ${niche} preview here: ${liveLink} (${startingPriceNote}).`,
    '',
    `Note: That link is only a sample demo — we build 100% custom-made sites tailored with your real visuals, preferred designs, modern effects, and your final approval. Explore more brand websites or book directly on our main site: ${showcaseUrl} (reply directly to this email for the fastest response).`,
    '',
    `Reply YES if you would like to see a private interactive animated preview built for ${client} in 7 days?`,
    '',
    `Warm regards,`,
    sender,
  ].join('\n');

  return {
    step: 1,
    subject,
    body,
    liveLink,
    previewFormat: PREVIEW_DELIVERY_POLICY.format,
    startingPriceNote,
    audit: auditStep1ColdOutreach(body),
  };
}


