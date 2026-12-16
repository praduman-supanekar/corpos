/**
 * CorpOS Monthly Care Auto-Deploy, 30-Day Renewal, Grace & Auto-Pause Engine.
 * - Auto-tags deals as MANAGED_LIVE (₹199-₹399/mo) vs ONE_TIME_HTML (₹0/mo).
 * - Auto-deploys Managed Live sites to Cloudflare Pages when CORPOS_CF_ACCOUNT_ID & CORPOS_CF_TOKEN are set.
 * - Expiry+30 math on early/on-time renewal; Reactivation+30 math after Day 34 auto-pause.
 * - Reminders at D-7, D-2, D-1, D0, D+1, D+2, D+3 + Day 34 auto-pause + auto-restore.
 * - Supports Amount + 12-digit UTR reply (now) and Razorpay Payment Links (when RAZORPAY_KEY_ID/SECRET are set).
 */

import fs from 'node:fs';
import path from 'node:path';
import type { AgencyDeal } from '../core/types.ts';
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import {
  deployDirectoryToCloudflarePages,
  validateCloudflareProjectSlug,
} from '../integrations/cloudflarePages.ts';
import { fetchClientRepliesFromGmail, hasGmailAuthConfig, sendAuthorizedEmail } from '../integrations/gmailClient.ts';
import { dispatchOwnerTelegramCard, hasTelegramOwnerConfig } from '../integrations/telegramDispatch.ts';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const _safeCwd = () => (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.');
const _safeResolve = (...p: string[]) => (typeof path?.resolve === 'function' ? path.resolve(...p) : p.join('/'));
const STORE_PATH = _safeResolve(_safeCwd(), '.corpos', 'monthly-care.json');
const SITES_DIR = _safeResolve(_safeCwd(), '.corpos', 'sites');

export type CarePlanMode = 'MANAGED_LIVE' | 'ONE_TIME_HTML';
export type CareSubscriptionStatus = 'ACTIVE' | 'GRACE' | 'PAUSED' | 'CANCELLED';

export interface MonthlyCareSubscription {
  dealId: string;
  clientName: string;
  contactName: string;
  contactEmail: string;
  niche: string;
  planMode: CarePlanMode;
  monthlyFeeInr: number;
  projectSlug: string;
  liveUrl: string;
  siteDir: string;
  status: CareSubscriptionStatus;
  activatedAt: string;
  expiresAt: string;
  pausedAt: string | null;
  lastRenewedAt: string | null;
  lastPaymentRef: string | null;
  remindersSent: string[];
  seenUtrMessageIds?: string[];
  deployedLive: boolean;
  updatedAt: string;
}

interface CareStoreFile {
  version: number;
  subscriptions: MonthlyCareSubscription[];
}

function readCareStore(): CareStoreFile {
  try {
    if (!fs.existsSync(STORE_PATH)) return { version: 1, subscriptions: [] };
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    if (Array.isArray(parsed?.subscriptions)) return parsed as CareStoreFile;
  } catch {
    // fall through
  }
  return { version: 1, subscriptions: [] };
}

function writeCareStore(store: CareStoreFile): void {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  const tmp = `${STORE_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, STORE_PATH);
}

export function listMonthlyCareSubscriptions(): MonthlyCareSubscription[] {
  return readCareStore().subscriptions;
}

export function detectCarePlanForDeal(deal: AgencyDeal): { planMode: CarePlanMode; monthlyFeeInr: number } {
  const blob = `${deal.requirementsText || ''} ${deal.outreachBody || ''} ${deal.outreachSubject || ''}`.toLowerCase();
  if (/(one[\s-]?time\s+html|html\s+file\s+only|self[\s-]?host|₹0\/mo|0\/mo\s+only)/i.test(blob)) {
    return { planMode: 'ONE_TIME_HTML', monthlyFeeInr: 0 };
  }
  const feeMatch = blob.match(/₹\s*(199|299|399)\s*\/\s*mo/i);
  const monthlyFeeInr = feeMatch ? Number(feeMatch[1]) : 299;
  return { planMode: 'MANAGED_LIVE', monthlyFeeInr };
}

export function calculateNextRenewalDueAt(
  sub: Pick<MonthlyCareSubscription, 'status' | 'expiresAt'>,
  now: Date = new Date(),
): string {
  // Early or on-time renewal (before Day 34 pause): Existing Expiry + 30 days (zero days lost)
  // Late reactivation (after Day 34 pause): Reactivation Date + 30 days
  const baseMs =
    sub.status === 'PAUSED'
      ? now.getTime()
      : Math.max(now.getTime(), Date.parse(sub.expiresAt) || now.getTime());
  return new Date(baseMs + 30 * MS_PER_DAY).toISOString();
}

function buildPausedHtml(clientName: string, contactEmail: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${clientName} — Website Temporarily Paused</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f17;color:#eef2f7;font-family:system-ui,sans-serif;padding:24px}
.box{max-width:480px;background:#121926;border:1px solid #233046;border-radius:16px;padding:28px;text-align:center}
h1{font-size:1.35rem;margin:0 0 10px} p{color:#a8b8cf;line-height:1.6;font-size:0.95rem}
a{color:#82f5c1}
</style>
</head>
<body>
<div class="box">
  <h1>${clientName}</h1>
  <p>This website is temporarily paused pending Monthly Care renewal.</p>
  <p>Site owner: please reply to our renewal email at <a href="mailto:praduman.studio@gmail.com">praduman.studio@gmail.com</a> to restore your live website immediately.</p>
</div>
</body>
</html>`;
}

async function ensureCloudflareProjectExists(
  slug: string,
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch,
): Promise<void> {
  const accountId = String(env.CORPOS_CF_ACCOUNT_ID || '').trim();
  const apiToken = String(env.CORPOS_CF_TOKEN || '').trim();
  if (!accountId || !apiToken) return;
  try {
    await fetchImpl(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/pages/projects`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: slug, production_branch: 'main' }),
      },
    );
  } catch {
    // Project may already exist; deploy step will report real errors
  }
}

async function deploySiteDirSafe(
  siteDir: string,
  projectSlug: string,
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch,
): Promise<{ ok: boolean; liveUrl: string; error?: string }> {
  const liveUrl = `https://${projectSlug}.pages.dev`;
  if (!env.CORPOS_CF_ACCOUNT_ID || !env.CORPOS_CF_TOKEN) {
    return { ok: false, liveUrl, error: 'Cloudflare credentials (CORPOS_CF_ACCOUNT_ID / CORPOS_CF_TOKEN) not set in .env' };
  }
  try {
    await ensureCloudflareProjectExists(projectSlug, env, fetchImpl);
    const res = await deployDirectoryToCloudflarePages({
      dirPath: siteDir,
      projectSlug,
      env,
      fetchImpl,
    });
    return { ok: res.ok, liveUrl: res.liveUrl || liveUrl, error: res.error };
  } catch (err) {
    return { ok: false, liveUrl, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function createRazorpayPaymentLinkIfConfigured(
  sub: MonthlyCareSubscription,
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<string | null> {
  const keyId = String(env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) return null;
  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const resp = await fetchImpl('https://api.razorpay.com/v1/payment_links', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(sub.monthlyFeeInr * 100),
        currency: 'INR',
        description: `Monthly Care Renewal — ${sub.clientName} (30 Days)`,
        customer: { name: sub.contactName || sub.clientName, email: sub.contactEmail },
        notify: { sms: false, email: true },
        notes: { dealId: sub.dealId, projectSlug: sub.projectSlug, type: 'MONTHLY_CARE_RENEWAL' },
      }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { short_url?: string };
    return typeof data?.short_url === 'string' ? data.short_url : null;
  } catch {
    return null;
  }
}

export async function activateManagedLiveSubscription(
  orchestrator: CorpOSOrchestrator,
  deal: AgencyDeal,
  finalHtmlContent: string,
  options?: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; now?: Date },
): Promise<{
  planMode: CarePlanMode;
  subscription: MonthlyCareSubscription | null;
  deployedLive: boolean;
  liveUrl: string | null;
  deployError?: string;
}> {
  const env = options?.env ?? process.env;
  const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  const now = options?.now ?? new Date();
  const { planMode, monthlyFeeInr } = detectCarePlanForDeal(deal);

  if (planMode !== 'MANAGED_LIVE') {
    return { planMode: 'ONE_TIME_HTML', subscription: null, deployedLive: false, liveUrl: null };
  }

  const rawSlug = `corpos-${deal.clientName}-${deal.dealId.slice(-4)}`;
  const projectSlug = validateCloudflareProjectSlug(rawSlug);
  const siteDir = path.join(SITES_DIR, projectSlug);
  fs.mkdirSync(siteDir, { recursive: true });
  fs.writeFileSync(path.join(siteDir, 'index.html'), finalHtmlContent, 'utf8');
  fs.writeFileSync(path.join(siteDir, 'live-backup.html'), finalHtmlContent, 'utf8');

  const deployRes = await deploySiteDirSafe(siteDir, projectSlug, env, fetchImpl);
  const ts = now.toISOString();
  const expiresAt = new Date(now.getTime() + 30 * MS_PER_DAY).toISOString();

  const sub: MonthlyCareSubscription = {
    dealId: deal.dealId,
    clientName: deal.clientName,
    contactName: deal.contactName,
    contactEmail: deal.contactEmail,
    niche: deal.niche,
    planMode: 'MANAGED_LIVE',
    monthlyFeeInr,
    projectSlug,
    liveUrl: deployRes.liveUrl,
    siteDir,
    status: 'ACTIVE',
    activatedAt: ts,
    expiresAt,
    pausedAt: null,
    lastRenewedAt: ts,
    lastPaymentRef: deal.invoiceId || deal.dealId,
    remindersSent: [],
    deployedLive: deployRes.ok,
    updatedAt: ts,
  };

  const store = readCareStore();
  store.subscriptions = store.subscriptions.filter((s) => s.dealId !== deal.dealId);
  store.subscriptions.push(sub);
  writeCareStore(store);

  await orchestrator.appendAudit({
    actorId: 'eng-devops',
    eventType: 'MANAGED_CARE_ACTIVATED',
    targetId: deal.dealId,
    outcome: deployRes.ok ? 'ALLOW' : 'DEGRADED',
    details: `Managed Live Care activated for ${deal.clientName} (${sub.liveUrl}, ₹${monthlyFeeInr}/mo, expires ${expiresAt.slice(0, 10)}, deployedLive=${deployRes.ok}${deployRes.error ? `, note=${deployRes.error}` : ''}).`,
  });

  if (hasTelegramOwnerConfig(env)) {
    const statusLine = deployRes.ok
      ? `✅ Auto-Deployed Live: ${sub.liveUrl}`
      : `⚠️ Local bundle saved (add CORPOS_CF_ACCOUNT_ID + CORPOS_CF_TOKEN to auto-deploy): ${deployRes.error}`;
    await dispatchOwnerTelegramCard(
      orchestrator,
      {
        text: `🌐 Monthly Care Started: ${deal.clientName}\nPlan: ₹${monthlyFeeInr}/mo | Next Renewal: ${expiresAt.slice(0, 10)}\n${statusLine}`,
      },
      { env, fetchImpl },
    ).catch(() => {});
  }

  return {
    planMode: 'MANAGED_LIVE',
    subscription: sub,
    deployedLive: deployRes.ok,
    liveUrl: deployRes.liveUrl,
    deployError: deployRes.error,
  };
}

export async function confirmMonthlyCareRenewal(
  orchestrator: CorpOSOrchestrator,
  idOrSlug: string,
  paymentRef: string = 'OWNER_CONFIRMED',
  options?: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; now?: Date },
): Promise<{ ok: boolean; message: string; subscription?: MonthlyCareSubscription }> {
  const env = options?.env ?? process.env;
  const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  const now = options?.now ?? new Date();
  const store = readCareStore();
  const sub = store.subscriptions.find((s) => s.dealId === idOrSlug || s.projectSlug === idOrSlug);
  if (!sub) return { ok: false, message: `No Monthly Care subscription found for "${idOrSlug}".` };

  const wasPaused = sub.status === 'PAUSED';
  const nextExpiresAt = calculateNextRenewalDueAt(sub, now);

  if (wasPaused) {
    const backupFile = path.join(sub.siteDir, 'live-backup.html');
    if (fs.existsSync(backupFile)) {
      fs.copyFileSync(backupFile, path.join(sub.siteDir, 'index.html'));
      const restoreRes = await deploySiteDirSafe(sub.siteDir, sub.projectSlug, env, fetchImpl);
      sub.deployedLive = restoreRes.ok;
    }
  }

  sub.status = 'ACTIVE';
  sub.pausedAt = null;
  sub.expiresAt = nextExpiresAt;
  sub.lastRenewedAt = now.toISOString();
  sub.lastPaymentRef = paymentRef;
  sub.remindersSent = [];
  sub.updatedAt = now.toISOString();
  writeCareStore(store);

  if (hasGmailAuthConfig(env) && sub.contactEmail) {
    await sendAuthorizedEmail(
      orchestrator,
      {
        to: sub.contactEmail,
        subject: `Renewal Confirmed — ${sub.clientName} Live Website Active Till ${nextExpiresAt.slice(0, 10)}`,
        body: [
          `Hi ${sub.contactName || sub.clientName},`,
          '',
          `Thank you! Your Monthly Care renewal (₹${sub.monthlyFeeInr}, Ref: ${paymentRef}) is confirmed.`,
          wasPaused
            ? `Your website (${sub.liveUrl}) has been restored and is active for the next 30 days.`
            : `Your website (${sub.liveUrl}) remains live with zero interruption.`,
          `Valid Until: ${nextExpiresAt.slice(0, 10)}`,
          '',
          'Whenever you need text, price, or photo updates, simply reply to this email.',
          '',
          'Warm regards,',
          'Meera',
          'Client Manager, CorpOS Digital Studio',
          'praduman.studio@gmail.com',
        ].join('\n'),
        actorId: 'fin-cfo',
        ownerApproved: true,
        contactRecord: { email: sub.contactEmail, consentGranted: true, optedOut: false },
      },
      { env, fetchImpl, now },
    ).catch(() => {});
  }

  return {
    ok: true,
    subscription: sub,
    message: `Renewed ${sub.clientName} (${sub.projectSlug}) -> Active till ${nextExpiresAt.slice(0, 10)}${wasPaused ? ' (Restored from pause)' : ''}.`,
  };
}

export async function pauseMonthlyCareSite(
  orchestrator: CorpOSOrchestrator,
  idOrSlug: string,
  options?: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; now?: Date },
): Promise<{ ok: boolean; message: string }> {
  const env = options?.env ?? process.env;
  const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  const now = options?.now ?? new Date();
  const store = readCareStore();
  const sub = store.subscriptions.find((s) => s.dealId === idOrSlug || s.projectSlug === idOrSlug);
  if (!sub) return { ok: false, message: `No Monthly Care subscription found for "${idOrSlug}".` };

  fs.mkdirSync(sub.siteDir, { recursive: true });
  const liveFile = path.join(sub.siteDir, 'index.html');
  const backupFile = path.join(sub.siteDir, 'live-backup.html');
  if (fs.existsSync(liveFile) && !fs.existsSync(backupFile)) {
    fs.copyFileSync(liveFile, backupFile);
  }
  fs.writeFileSync(liveFile, buildPausedHtml(sub.clientName, sub.contactEmail), 'utf8');
  await deploySiteDirSafe(sub.siteDir, sub.projectSlug, env, fetchImpl);

  sub.status = 'PAUSED';
  sub.pausedAt = now.toISOString();
  sub.updatedAt = now.toISOString();
  writeCareStore(store);

  if (hasTelegramOwnerConfig(env)) {
    await dispatchOwnerTelegramCard(
      orchestrator,
      {
        text: `⏸️ Auto-Paused (Day 34 Unpaid): ${sub.clientName}\nURL: ${sub.liveUrl}\nTo restore after payment: node cli.mjs care renew ${sub.projectSlug} <UTR>`,
      },
      { env, fetchImpl },
    ).catch(() => {});
  }

  return { ok: true, message: `Paused ${sub.clientName} (${sub.projectSlug}).` };
}


function parseUtrPaymentReply(text: string, fallbackSender: string): {
  utr: string | null;
  amount: string | null;
  payerName: string;
} {
  const utrMatch = text.match(/\b(\d{12})\b/);
  const amtMatch = text.match(/(?:amount|paid|rs\.?|inr|₹)\s*[:=-]?\s*₹?\s*([0-9,]{2,7})/i);
  const nameMatch = text.match(/(?:upi\s*name|payer\s*name|paid\s*by|account\s*name|name)\s*[:=-]\s*([^\n\r]{2,60})/i);
  const cleanFrom = String(fallbackSender || '').replace(/<[^>]+>/g, '').replace(/"/g, '').trim();
  const payerName = (nameMatch ? nameMatch[1].trim() : '') || cleanFrom || 'Not mentioned in reply';
  return {
    utr: utrMatch ? utrMatch[1] : null,
    amount: amtMatch ? amtMatch[1].replace(/,/g, '') : null,
    payerName,
  };
}

export async function runMonthlyCareRenewalSweep(
  orchestrator: CorpOSOrchestrator,
  options?: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; now?: Date },
): Promise<{ checked: number; remindersSent: number; autoPaused: number }> {
  const env = options?.env ?? process.env;
  const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  const now = options?.now ?? new Date();
  const store = readCareStore();
  const upiId = String(env.CORPOS_UPI_ID || 'pradumansup@ptyes').trim();

  let remindersSent = 0;
  let autoPaused = 0;
  let dirty = false;

  for (const sub of store.subscriptions) {
    if (sub.status === 'CANCELLED' || sub.status === 'PAUSED') continue;

    const daysLeft = Math.ceil((Date.parse(sub.expiresAt) - now.getTime()) / MS_PER_DAY);
    const cycleTag = sub.expiresAt.slice(0, 10);

    // Day 34+ (daysLeft <= -4): Auto-Pause
    if (daysLeft <= -4) {
      await pauseMonthlyCareSite(orchestrator, sub.dealId, { env, fetchImpl, now });
      autoPaused++;
      continue;
    }

    if (daysLeft <= 0 && sub.status === 'ACTIVE') {
      sub.status = 'GRACE';
      dirty = true;
    }

    let milestone: string | null = null;
    let headline = '';
    if (daysLeft === 7) {
      milestone = `${cycleTag}:D-7`;
      headline = `Your Monthly Care plan renews in 7 days (${cycleTag}). Paying early extends your validity by 30 days from ${cycleTag} — zero days lost.`;
    } else if (daysLeft === 2) {
      milestone = `${cycleTag}:D-2`;
      headline = `Friendly reminder: Your Monthly Care plan renews in 2 days (${cycleTag}).`;
    } else if (daysLeft === 1) {
      milestone = `${cycleTag}:D-1`;
      headline = `Your Monthly Care plan expires tomorrow (${cycleTag}). Renew now to keep ${sub.liveUrl} live without interruption.`;
    } else if (daysLeft <= 0 && daysLeft >= -3) {
      milestone = `${cycleTag}:GRACE_${Math.abs(daysLeft)}`;
      const daysUntilPause = 4 + daysLeft;
      headline = `Your Monthly Care plan expired on ${cycleTag}. You are in the 3-day grace window — please renew within ${daysUntilPause} day(s) to avoid automatic pause on Day 34.`;
    }

    if (!milestone || sub.remindersSent.includes(milestone)) continue;

    const rzpLink = await createRazorpayPaymentLinkIfConfigured(sub, env, fetchImpl);
    const paymentBlock = rzpLink
      ? `Pay securely in 1 tap (UPI / Card / NetBanking):\n${rzpLink}`
      : `UPI ID: ${upiId}\nAmount: ₹${sub.monthlyFeeInr}\n\nAfter paying, simply reply to this email with just three lines (no screenshot needed):\nAmount: ₹${sub.monthlyFeeInr}\nUTR: <your 12-digit UTR number>\nUPI Name: <name on the UPI account used>`;

    if (hasGmailAuthConfig(env) && sub.contactEmail) {
      const sent = await sendAuthorizedEmail(
        orchestrator,
        {
          to: sub.contactEmail,
          subject: `Monthly Care Renewal Reminder — ${sub.clientName} (Due ${cycleTag})`,
          body: [
            `Hi ${sub.contactName || sub.clientName},`,
            '',
            headline,
            '',
            `Live Website: ${sub.liveUrl}`,
            `Monthly Care Fee: ₹${sub.monthlyFeeInr} / 30 days`,
            '',
            paymentBlock,
            '',
            'Warm regards,',
            'Meera',
            'Client Manager, CorpOS Digital Studio',
            'praduman.studio@gmail.com',
          ].join('\n'),
          actorId: 'fin-cfo',
          ownerApproved: true,
          contactRecord: { email: sub.contactEmail, consentGranted: true, optedOut: false },
        },
        { env, fetchImpl, now },
      ).catch(() => ({ ok: false }));

      if (sent.ok) {
        sub.remindersSent.push(milestone);
        sub.updatedAt = now.toISOString();
        remindersSent++;
        dirty = true;
      }
    }

    if (hasTelegramOwnerConfig(env)) {
      await dispatchOwnerTelegramCard(
        orchestrator,
        {
          text: `🔔 Renewal Reminder (${milestone}) sent to ${sub.clientName} (₹${sub.monthlyFeeInr}).\nWhen paid, confirm via: node cli.mjs care renew ${sub.projectSlug} <UTR>`,
        },
        { env, fetchImpl },
      ).catch(() => {});
    }
  }

  // Check Gmail replies from Monthly Care clients for UTR + UPI Payer Name + Amount
  if (hasGmailAuthConfig(env)) {
    for (const sub of store.subscriptions) {
      if (sub.status === 'CANCELLED' || !sub.contactEmail) continue;
      const seen = Array.isArray(sub.seenUtrMessageIds) ? sub.seenUtrMessageIds : [];
      const replies = await fetchClientRepliesFromGmail(sub.contactEmail, {
        env,
        fetchImpl,
        now,
        maxResults: 3,
        orchestrator,
      }).catch(() => ({ ok: false, messages: [] as Array<{ messageId: string; from: string; subject: string; bodyText: string }> }));
      if (!replies.ok || !Array.isArray(replies.messages)) continue;
      for (const msg of replies.messages) {
        if (seen.includes(msg.messageId)) continue;
        const parsed = parseUtrPaymentReply(`${msg.subject || ''}\n${msg.bodyText || ''}`, msg.from);
        if (!parsed.utr) continue;
        seen.push(msg.messageId);
        sub.seenUtrMessageIds = seen.slice(-20);
        sub.updatedAt = now.toISOString();
        dirty = true;
        if (hasTelegramOwnerConfig(env)) {
          await dispatchOwnerTelegramCard(
            orchestrator,
            {
              text: [
                `💸 Monthly Care Payment Reply Received!`,
                `🏢 Business: ${sub.clientName}`,
                `👤 UPI Payer Name: ${parsed.payerName}`,
                `💰 Amount: ₹${parsed.amount || sub.monthlyFeeInr}`,
                `🔢 UTR: ${parsed.utr}`,
                `📧 Email: ${sub.contactEmail}`,
                `✅ Confirm & Extend 30 Days:\nnode cli.mjs care renew ${sub.projectSlug} ${parsed.utr}`,
              ].join('\n'),
            },
            { env, fetchImpl },
          ).catch(() => {});
        }
      }
    }
  }

  if (dirty) writeCareStore(store);
  return { checked: store.subscriptions.length, remindersSent, autoPaused };
}
