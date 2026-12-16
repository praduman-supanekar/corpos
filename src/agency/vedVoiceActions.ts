/**
 * CorpOS — Vedika Voice Superpowers (`src/agency/vedVoiceActions.ts`)
 *   1. sendTelegramLeadsReport()      — Full numbered leads list (Name, Phone, Email, Website ✅/❌, Counts) -> Telegram
 *   2. runVoiceLeadSearchAndNotify()  — Waterfall local search (Satara, Karad, or any city + niche) -> SQLite + Telegram
 *   3. reprioritizeClientDeals()      — Pause Client A (FOLLOW_UP_LATER) & Prioritize Client B (WORK_IN_PROGRESS) -> SQLite + Telegram
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { discoverLocalLeads } from './prospectorProviders.ts';
import { refreshVedLivePulse } from './vedLivePulse.ts';

async function sendOwnerTelegramText(
  text: string,
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<{ sent: boolean; error?: string }> {
  const token = String(env.CORPOS_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.CORPOS_TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return { sent: false, error: 'Missing Telegram bot token or chat ID.' };
  const res = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
  return { sent: res.ok, ...(res.ok ? {} : { error: `HTTP ${res.status}` }) };
}

export async function sendTelegramLeadsReport(options: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
} = {}) {
  const rootDir = options.rootDir || process.cwd();
  const env = options.env || (process.env as Record<string, string | undefined>);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
  if (!fs.existsSync(dbPath)) return { ok: false, error: 'SQLite DB not found.' };

  const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
  let rows: Array<Record<string, unknown>> = [];
  try {
    rows = db
      .prepare(`
        SELECT company_name, contact_name, stage, score, phone, whatsapp_e164, email, website, website_status
        FROM crm_leads
        WHERE COALESCE(opted_out, 0) = 0
        ORDER BY score DESC, rowid DESC
        LIMIT 80
      `)
      .all() as Array<Record<string, unknown>>;
  } finally {
    db.close();
  }

  let withSite = 0;
  let noSite = 0;
  let withPhone = 0;
  let withEmail = 0;
  let remaining = 0;

  const lines = rows.map((r, i) => {
    const site = String(r.website || '').trim();
    const hasSite = Boolean(site) && String(r.website_status || '').toUpperCase() !== 'NO_WEBSITE';
    const phone = String(r.whatsapp_e164 || r.phone || '').trim();
    const email = String(r.email || '').trim();
    const stage = String(r.stage || 'NEW');
    if (hasSite) withSite += 1;
    else noSite += 1;
    if (phone) withPhone += 1;
    if (email) withEmail += 1;
    if (stage !== 'CLOSED') remaining += 1;
    return `${i + 1}. ${r.company_name} | ${hasSite ? '🌐 Website ✅' : '❌ No Site'}${phone ? ` | 📞 ${phone}` : ''}${email ? ` | ✉️ ${email}` : ''} [${stage}]`;
  });

  const header = [
    `📋 Vedika — Full CRM Leads Report (${rows.length} leads)`,
    `• शिल्लक (Remaining): ${remaining} | 🌐 Website आहे: ${withSite} | ❌ Website नाही: ${noSite}`,
    `• 📞 Mobile आहेत: ${withPhone} | ✉️ Email आहेत: ${withEmail}`,
    '',
  ].join('\n');

  const chunks: string[] = [];
  let cur = header;
  for (const line of lines) {
    if ((cur + line + '\n').length > 3700) {
      chunks.push(cur.trim());
      cur = '';
    }
    cur += line + '\n';
  }
  if (cur.trim()) chunks.push(cur.trim());

  let messagesSent = 0;
  for (const chunk of chunks) {
    const r = await sendOwnerTelegramText(chunk, env, fetchImpl);
    if (r.sent) messagesSent += 1;
  }

  return { ok: true, total: rows.length, remaining, withSite, noSite, withPhone, withEmail, messagesSent };
}

export async function runVoiceLeadSearchAndNotify(options: {
  city: string;
  niche: string;
  limit?: number;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}) {
  const rootDir = options.rootDir || process.cwd();
  const env = options.env || (process.env as Record<string, string | undefined>);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const city = String(options.city || 'Satara').trim();
  const niche = String(options.niche || 'Local Business').trim();
  const limit = Math.max(3, Math.min(20, Number(options.limit || 12)));

  const disc = await discoverLocalLeads({ city, niche, limit, env, fetchImpl });
  const leads = Array.isArray(disc.leads) ? disc.leads : [];

  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
  let inserted = 0;
  if (fs.existsSync(dbPath) && leads.length > 0) {
    const db = new DatabaseSync(dbPath);
    try {
      const existing = new Set(
        (db.prepare('SELECT LOWER(company_name) AS n FROM crm_leads').all() as Array<{ n: string }>).map((r) => r.n),
      );
      const insertStmt = db.prepare(`
        INSERT INTO crm_leads (
          lead_id, company_name, contact_name, stage, score, notes, draft_outreach,
          consent_granted, opted_out, primary_channel, phone, website, website_status, discovery_source, created_at, updated_at
        ) VALUES (?, ?, ?, 'NEW', ?, ?, '', 0, 0, ?, ?, ?, ?, ?, ?, ?)
      `);
      const now = new Date().toISOString();
      for (const l of leads) {
        const name = String(l.businessName || '').trim();
        if (!name || existing.has(name.toLowerCase())) continue;
        existing.add(name.toLowerCase());
        const site = String(l.website || '').trim();
        const phone = String(l.phone || '').trim();
        const status = site ? 'HAS_WEBSITE' : 'NO_WEBSITE';
        const score = site ? 65 : 88;
        insertStmt.run(
          `lead_${crypto.randomBytes(5).toString('hex')}`,
          name,
          'Owner',
          score,
          `${niche} — ${city}${l.address ? ` (${l.address})` : ''}`,
          phone ? 'WHATSAPP' : 'EMAIL',
          phone || null,
          site || null,
          status,
          disc.sourceUsed || 'vedika-voice',
          now,
          now,
        );
        inserted += 1;
      }
    } finally {
      db.close();
    }
    try {
      refreshVedLivePulse(rootDir, 10);
    } catch {}
  }

  const noSiteCount = leads.filter((l) => !String(l.website || '').trim()).length;
  const preview = leads
    .slice(0, 12)
    .map(
      (l, i) =>
        `${i + 1}. ${l.businessName} | ${l.website ? '🌐 Website ✅' : '❌ No Site'}${l.phone ? ` | 📞 ${l.phone}` : ''}`,
    )
    .join('\n');

  await sendOwnerTelegramText(
    [
      `🔍 Vedika Lead Search — ${niche} (${city})`,
      `सापडले: ${leads.length} | नवीन सेव्ह: ${inserted} | ❌ No Website: ${noSiteCount}`,
      '',
      preview || 'या एरियात सध्या नवीन रिझल्ट्स मिळाले नाहीत.',
    ].join('\n'),
    env,
    fetchImpl,
  );

  return { ok: true, city, niche, found: leads.length, inserted, noSiteCount, source: disc.sourceUsed };
}

export async function reprioritizeClientDeals(options: {
  pauseClient?: string;
  prioritizeClient?: string;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}) {
  const rootDir = options.rootDir || process.cwd();
  const env = options.env || (process.env as Record<string, string | undefined>);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
  if (!fs.existsSync(dbPath)) return { ok: false, error: 'SQLite DB not found.' };

  const now = new Date().toISOString();
  const paused: string[] = [];
  const prioritized: string[] = [];

  const db = new DatabaseSync(dbPath);
  try {
    if (options.pauseClient && options.pauseClient.trim().length >= 2) {
      const q = `%${options.pauseClient.trim()}%`;
      const matches = db
        .prepare('SELECT deal_id, client_name, requirements_text FROM agency_deals WHERE LOWER(client_name) LIKE LOWER(?)')
        .all(q) as Array<{ deal_id: string; client_name: string; requirements_text: string }>;
      for (const m of matches) {
        const reqText = m.requirements_text.includes('[PAUSED_BY_OWNER]')
          ? m.requirements_text
          : `[PAUSED_BY_OWNER ${now.slice(0, 10)}] ${m.requirements_text}`;
        db.prepare("UPDATE agency_deals SET status = 'FOLLOW_UP_LATER', requirements_text = ?, updated_at = ? WHERE deal_id = ?").run(
          reqText,
          now,
          m.deal_id,
        );
        paused.push(m.client_name);
      }
    }

    if (options.prioritizeClient && options.prioritizeClient.trim().length >= 2) {
      const q = `%${options.prioritizeClient.trim()}%`;
      const matches = db
        .prepare('SELECT deal_id, client_name, requirements_text FROM agency_deals WHERE LOWER(client_name) LIKE LOWER(?)')
        .all(q) as Array<{ deal_id: string; client_name: string; requirements_text: string }>;
      for (const m of matches) {
        const reqText = m.requirements_text.includes('[TOP_PRIORITY_BY_OWNER]')
          ? m.requirements_text
          : `[TOP_PRIORITY_BY_OWNER ${now.slice(0, 10)}] ${m.requirements_text}`;
        db.prepare("UPDATE agency_deals SET status = 'WORK_IN_PROGRESS', requirements_text = ?, updated_at = ? WHERE deal_id = ?").run(
          reqText,
          now,
          m.deal_id,
        );
        prioritized.push(m.client_name);
      }
    }
  } finally {
    db.close();
  }

  try {
    refreshVedLivePulse(rootDir, 10);
  } catch {}

  const summary = [
    '⚡ Vedika — Client Priority Updated',
    paused.length ? `⏸️ Paused (On Hold): ${paused.join(', ')}` : '',
    prioritized.length ? `🚀 Top Priority (Active Now): ${prioritized.join(', ')}` : '',
    !paused.length && !prioritized.length ? 'दिलेल्या नावाचा active deal SQLite मध्ये सापडला नाही.' : '',
  ]
    .filter(Boolean)
    .join('\n');

  await sendOwnerTelegramText(summary, env, fetchImpl);
  return { ok: true, paused, prioritized, summary };
}
