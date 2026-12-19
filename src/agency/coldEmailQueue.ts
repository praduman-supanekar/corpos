/**
 * CorpOS — Cold Email 1-Click Telegram Approval Queue (`src/agency/coldEmailQueue.ts`)
 * Filters `crm_leads` for leads with a valid email + (NO website OR weak/poor website),
 * skips opted-out / already-queued emails, and dispatches 1-click ✅ Approve & Send cards
 * strictly to the Owner's Telegram chat (ASI09 compliant: NEVER auto-sends emails).
 */

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  isValidLeadEmail,
  prepareOmnichannelOutreach,
} from './omnichannelOutreach.ts';
import { dispatchOwnerTelegramCard } from '../integrations/telegramDispatch.ts';

export interface ColdEmailQueueResult {
  ok: boolean;
  totalEmailLeads: number;
  qualifiedCount: number;
  sentCards: number;
  failedCards: number;
  clients: string[];
  error?: string;
}

export async function dispatchColdEmailApprovalCardsForLeads(options: {
  rootDir?: string;
  limit?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
} = {}): Promise<ColdEmailQueueResult> {
  const rootDir = options.rootDir || process.cwd();
  const limit = Math.max(1, Math.min(40, Number(options.limit || 25)));
  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');

  if (!fs.existsSync(dbPath)) {
    return { ok: false, totalEmailLeads: 0, qualifiedCount: 0, sentCards: 0, failedCards: 0, clients: [], error: 'SQLite DB not found.' };
  }

  let rows: Array<Record<string, unknown>> = [];
  const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
  db.exec('PRAGMA busy_timeout = 5000;');
  try {
    rows = db
      .prepare(`
        SELECT lead_id, company_name, contact_name, stage, score, notes, email, phone, website, website_status, opted_out
        FROM crm_leads
        WHERE COALESCE(opted_out, 0) = 0
          AND stage NOT IN ('CLOSED')
          AND email IS NOT NULL AND TRIM(email) != ''
        ORDER BY score DESC, rowid DESC
      `)
      .all() as Array<Record<string, unknown>>;
  } finally {
    db.close();
  }

  const alreadyQueued = new Set<string>();
  try {
    const pendingPath = path.join(rootDir, '.corpos', 'inbound_pending.json');
    if (fs.existsSync(pendingPath)) {
      const pMap = JSON.parse(fs.readFileSync(pendingPath, 'utf8')) as Record<string, { to?: string; status?: string }>;
      for (const v of Object.values(pMap)) {
        if (v?.to && (v.status === 'pending' || v.status === 'sending' || v.status === 'sent')) {
          alreadyQueued.add(String(v.to).trim().toLowerCase());
        }
      }
    }
  } catch {}
  const coldQueuedPath = path.join(rootDir, '.corpos', 'cold_email_queued.json');
  const coldQueuedMap: Record<string, { queuedAt: string; company: string }> = {};
  try {
    if (fs.existsSync(coldQueuedPath)) {
      const parsed = JSON.parse(fs.readFileSync(coldQueuedPath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          const norm = k.trim().toLowerCase();
          alreadyQueued.add(norm);
          coldQueuedMap[norm] = v as { queuedAt: string; company: string };
        }
      }
    }
  } catch {}

  const qualified = rows
    .filter((r) => {
      const email = String(r.email || '').trim().toLowerCase();
      if (!isValidLeadEmail(email) || alreadyQueued.has(email)) return false;

      const site = String(r.website || '').trim();
      const status = String(r.website_status || '').trim().toUpperCase();
      const notes = String(r.notes || '').toLowerCase();

      const noWebsite = !site || status === 'NO_WEBSITE' || status === 'NONE';
      const badWebsite =
        !noWebsite &&
        status !== 'GOOD_WEBSITE' &&
        status !== 'STRONG_WEBSITE' &&
        (status.includes('WEAK') ||
          status.includes('POOR') ||
          status.includes('BAD') ||
          status.includes('SLOW') ||
          status.includes('OUTDATED') ||
          status.includes('BROKEN') ||
          status.includes('NEEDS') ||
          status === 'HAS_WEBSITE' ||
          status === '' ||
          /slow|outdated|poor|weak|no ssl|not mobile|broken|redesign/.test(notes));

      return noWebsite || badWebsite;
    })
    .slice(0, limit);

  let sentCards = 0;
  let failedCards = 0;
  const clients: string[] = [];

  for (const lead of qualified) {
    const companyName = String(lead.company_name || 'Client').trim();
    const email = String(lead.email || '').trim();
    const plan = prepareOmnichannelOutreach({
      clientName: companyName,
      contactName: String(lead.contact_name || 'Team').trim(),
      niche: String(lead.notes || 'local business').slice(0, 80),
      email,
      phone: lead.phone ? String(lead.phone) : undefined,
      website: lead.website ? String(lead.website) : undefined,
      notes: lead.notes ? String(lead.notes) : undefined,
    });

    if (plan.channel !== 'EMAIL' || !plan.replyMarkup) continue;

    const tag = !lead.website ? 'NO_WEBSITE' : String(lead.website_status || 'WEAK_WEBSITE');
    const res = await dispatchOwnerTelegramCard(
      `Cold Email Approval — ${companyName} [${tag}]`,
      plan.telegramCardText,
      plan.replyMarkup,
      { env: options.env, fetchImpl: options.fetchImpl },
    );

    if (res.sent) {
      sentCards += 1;
      clients.push(companyName);
      const normEmail = email.trim().toLowerCase();
      coldQueuedMap[normEmail] = { queuedAt: new Date().toISOString(), company: companyName };
      try {
        fs.mkdirSync(path.dirname(coldQueuedPath), { recursive: true });
        const tmp = `${coldQueuedPath}.tmp.${process.pid}`;
        fs.writeFileSync(tmp, JSON.stringify(coldQueuedMap, null, 2), 'utf8');
        fs.renameSync(tmp, coldQueuedPath);
      } catch {}
    } else {
      failedCards += 1;
    }

    if (!options.fetchImpl) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  return {
    ok: true,
    totalEmailLeads: rows.length,
    qualifiedCount: qualified.length,
    sentCards,
    failedCards,
    clients,
  };
}
