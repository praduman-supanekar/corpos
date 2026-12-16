/**
 * CorpOS — Vedika Continuous Live Pulse Brain (10-Minute Background Company Analyzer)
 * Collects live telemetry across all 12 departments (CRM, Inbound Gmail, Approvals,
 * Shift Rotation, Ops/DLQ, Stitch Demos, Git) and writes an atomic snapshot to
 * `.corpos/ved_live_pulse.json` so Vedika answers Boss INSTANTLY with zero lag.
 * Cost: ₹0/month (pure local SQLite + filesystem aggregation, 0 LLM calls).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

export interface VedLivePulseSnapshot {
  version: number;
  updatedAt: string;
  updatedAtIst: string;
  intervalMinutes: number;
  sales: {
    activeDeals: number;
    totalLeads: number;
    pipelineInr: number;
    collectedInr: number;
    recentDeals: string[];
    recentLeads: string[];
  };
  inbox: {
    pendingReplies: number;
    pendingClients: string[];
    repliedCount: number;
    clientAssetFolders: number;
  };
  ops: {
    pendingApprovals: number;
    dlqOpen: number;
    killSwitchActive: boolean;
    activeShiftSlot: string;
    nextTerritory: string;
    nextNiche: string;
  };
  tech: {
    demoCount: number;
    latestCommit: string;
  };
  delta: string[];
  instantBriefMr: string;
  instantBriefEn: string;
}

export const VED_LIVE_PULSE_REL_PATH = path.join('.corpos', 'ved_live_pulse.json');

function formatIstTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function safeJsonRead<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function safeLatestCommit(rootDir: string): string {
  try {
    return execSync('git log --oneline -n 1', {
      cwd: rootDir,
      encoding: 'utf8',
      timeout: 2000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unavailable';
  }
}

export function readVedLivePulse(
  rootDir = process.cwd(),
  maxAgeMs = 20 * 60 * 1000,
): VedLivePulseSnapshot | null {
  const pulsePath = path.join(rootDir, VED_LIVE_PULSE_REL_PATH);
  const parsed = safeJsonRead<VedLivePulseSnapshot | null>(pulsePath, null);
  if (!parsed || !parsed.updatedAt) return null;
  const ageMs = Date.now() - new Date(parsed.updatedAt).getTime();
  if (!Number.isFinite(ageMs) || ageMs > maxAgeMs) return null;
  return parsed;
}

export function refreshVedLivePulse(
  rootDir = process.cwd(),
  intervalMinutes = 10,
): VedLivePulseSnapshot {
  const now = new Date();
  const pulsePath = path.join(rootDir, VED_LIVE_PULSE_REL_PATH);
  const prev = safeJsonRead<VedLivePulseSnapshot | null>(pulsePath, null);

  let activeDeals = 0;
  let totalLeads = 0;
  let pipelineInr = 0;
  let collectedInr = 0;
  let recentDeals: string[] = [];
  let recentLeads: string[] = [];
  let pendingApprovals = 0;
  let dlqOpen = 0;
  let killSwitchActive = false;
  let activeShiftSlot = 'ACTIVE';
  let nextTerritory = 'Baner, Pune';
  let nextNiche = 'Dental Clinic';

  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
  if (fs.existsSync(dbPath)) {
    let db: DatabaseSync | null = null;
    try {
      db = new DatabaseSync(dbPath, { open: true, readOnly: true });
      const tables = new Set(
        (db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as Array<{ name: string }>).map(
          (r) => String(r.name),
        ),
      );

      if (tables.has('agency_deals')) {
        const rows = db
          .prepare('SELECT client_name, status, amount_inr FROM agency_deals ORDER BY rowid DESC LIMIT 50')
          .all() as Array<{ client_name?: string; status?: string; amount_inr?: number }>;
        for (const r of rows) {
          const st = String(r.status || '');
          const amt = Number(r.amount_inr || 0);
          if (st === 'DELIVERED_PAID' || st === 'PAID') {
            collectedInr += amt;
          } else if (st !== 'HARD_OPT_OUT' && st !== 'REJECTED_BY_OWNER' && st !== 'LOST') {
            activeDeals += 1;
            pipelineInr += amt;
            if (recentDeals.length < 8) {
              recentDeals.push(`${r.client_name || 'Client'} (${st})`);
            }
          }
        }
      }

      if (tables.has('crm_leads')) {
        totalLeads = Number(
          (db.prepare('SELECT COUNT(*) AS cnt FROM crm_leads').get() as { cnt?: number } | undefined)?.cnt || 0,
        );
        const leadRows = db
          .prepare('SELECT company_name, status FROM crm_leads ORDER BY rowid DESC LIMIT 8')
          .all() as Array<{ company_name?: string; status?: string }>;
        recentLeads = leadRows
          .map((r) => (r.company_name ? `${r.company_name}${r.status ? ` (${r.status})` : ''}` : ''))
          .filter(Boolean);
      }

      if (tables.has('approvals')) {
        pendingApprovals = Number(
          (
            db.prepare("SELECT COUNT(*) AS cnt FROM approvals WHERE status = 'PENDING'").get() as
              | { cnt?: number }
              | undefined
          )?.cnt || 0,
        );
      }

      if (tables.has('dead_letter_queue')) {
        dlqOpen = Number(
          (
            db.prepare("SELECT COUNT(*) AS cnt FROM dead_letter_queue WHERE status = 'PENDING'").get() as
              | { cnt?: number }
              | undefined
          )?.cnt || 0,
        );
      }

      if (tables.has('system_state')) {
        const ks = db
          .prepare("SELECT value FROM system_state WHERE key = 'kill_switch'")
          .get() as { value?: string } | undefined;
        killSwitchActive = ks?.value === '1' || ks?.value === 'true';

        const rot = db
          .prepare("SELECT value FROM system_state WHERE key = 'shift_rotation_cursor'")
          .get() as { value?: string } | undefined;
        if (rot?.value) {
          try {
            const parsedRot = JSON.parse(rot.value) as { territory?: string; niche?: string };
            if (parsedRot.territory) nextTerritory = parsedRot.territory;
            if (parsedRot.niche) nextNiche = parsedRot.niche;
          } catch {}
        }
      }
    } catch {
      // keep safe defaults
    } finally {
      try {
        db?.close();
      } catch {}
    }
  }

  const pendingMap = safeJsonRead<Record<string, { status?: string; from?: string; subject?: string }>>(
    path.join(rootDir, '.corpos', 'inbound_pending.json'),
    {},
  );
  const pendingEntries = Object.values(pendingMap).filter(
    (v) => v && (v.status === 'pending' || v.status === 'sending'),
  );
  const pendingClients = pendingEntries
    .slice(0, 6)
    .map((e) => `${e.from || 'Client'}: ${String(e.subject || '').slice(0, 40)}`);

  const repliedArr = safeJsonRead<unknown[]>(path.join(rootDir, '.corpos', 'inbound_replied.json'), []);
  const assetsDir = path.join(rootDir, '.corpos', 'client_assets');
  let clientAssetFolders = 0;
  try {
    if (fs.existsSync(assetsDir)) {
      clientAssetFolders = fs.readdirSync(assetsDir).filter((x) => !x.startsWith('.')).length;
    }
  } catch {}

  let demoCount = 0;
  const demosDir = path.join(rootDir, 'public', 'demos');
  try {
    if (fs.existsSync(demosDir)) {
      demoCount = fs.readdirSync(demosDir).filter((x) => x.endsWith('.html')).length;
    }
  } catch {}
  const latestCommit = safeLatestCommit(rootDir);

  const delta: string[] = [];
  if (prev) {
    const dLeads = totalLeads - (prev.sales?.totalLeads || 0);
    const dDeals = activeDeals - (prev.sales?.activeDeals || 0);
    const dInbox = pendingEntries.length - (prev.inbox?.pendingReplies || 0);
    const dAppr = pendingApprovals - (prev.ops?.pendingApprovals || 0);
    if (dLeads !== 0) delta.push(`${dLeads > 0 ? '+' : ''}${dLeads} leads`);
    if (dDeals !== 0) delta.push(`${dDeals > 0 ? '+' : ''}${dDeals} active deals`);
    if (dInbox !== 0) delta.push(`${dInbox > 0 ? '+' : ''}${dInbox} pending inbound emails`);
    if (dAppr !== 0) delta.push(`${dAppr > 0 ? '+' : ''}${dAppr} approvals`);
  }

  const updatedAtIst = formatIstTimestamp(now);
  const deltaMr = delta.length ? ` मागच्या ${intervalMinutes} मिनिटांत बदल: ${delta.join(', ')}.` : '';
  const instantBriefMr =
    `Boss, ${updatedAtIst} पर्यंत ${activeDeals} active deals (₹${pipelineInr.toLocaleString('en-IN')} pipeline), ${totalLeads} leads, ${pendingEntries.length} pending client emails आणि ${pendingApprovals} approvals आहेत.${deltaMr}`;
  const instantBriefEn =
    `Boss, as of ${updatedAtIst}: ${activeDeals} active deals (₹${pipelineInr.toLocaleString('en-IN')} pipeline), ${totalLeads} leads, ${pendingEntries.length} pending client emails, and ${pendingApprovals} approvals.${delta.length ? ` Recent changes: ${delta.join(', ')}.` : ''}`;

  const snapshot: VedLivePulseSnapshot = {
    version: 1,
    updatedAt: now.toISOString(),
    updatedAtIst,
    intervalMinutes,
    sales: { activeDeals, totalLeads, pipelineInr, collectedInr, recentDeals, recentLeads },
    inbox: {
      pendingReplies: pendingEntries.length,
      pendingClients,
      repliedCount: Array.isArray(repliedArr) ? repliedArr.length : 0,
      clientAssetFolders,
    },
    ops: { pendingApprovals, dlqOpen, killSwitchActive, activeShiftSlot, nextTerritory, nextNiche },
    tech: { demoCount, latestCommit },
    delta,
    instantBriefMr,
    instantBriefEn,
  };

  try {
    fs.mkdirSync(path.dirname(pulsePath), { recursive: true });
    const tmp = `${pulsePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.renameSync(tmp, pulsePath);
  } catch {}

  return snapshot;
}
