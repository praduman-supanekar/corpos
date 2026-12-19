/**
 * CorpOS Isolated Client Job Registry & Hydrogen Upgrade Queue (`src/agency/clientJobQueue.ts`)
 *
 * Pure Node.js ESM built-ins (`node:fs`, `node:path`, `node:crypto`), ZERO external npm dependencies.
 * Guarantees 100% isolation across 10-100+ concurrent clients (Wedding, Catalog, Plot Map, Catering, Website):
 *   - Every client gets its own folder: `data/client-jobs/<jobId>/`
 *     - `job.json` (client metadata, service type, prices, recipeId, status, paths)
 *     - `checkpoint.layer2.html` (verified Layer 2 working site)
 *     - `final.html` (polished output)
 *   - Master index at `data/hydrogen-polish-queue.json` lists all clients & statuses at a glance.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { StudioServiceCategory } from './layerSkillRouter.ts';

export type ClientJobStatus =
  | 'LAYER2_READY'
  | 'PENDING_HYDROGEN'
  | 'HYDROGEN_POLISHED'
  | 'DELIVERED';

export interface ClientJobRecord {
  jobId: string;
  company: string;
  niche: string;
  serviceCategory: StudioServiceCategory;
  city: string;
  clientEmail: string | null;
  clientWhatsapp: string | null;
  services: string[];
  recipeId: string;
  baseDesignSystem: string;
  status: ClientJobStatus;
  layer4ModelUsed: string | null;
  jobDir: string;
  checkpointPath: string;
  finalHtmlPath: string;
  publicOutPath: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  statusUpdateEmailDraft: {
    subject: string;
    body: string;
  };
}

export interface CreateClientJobOptions {
  company: string;
  niche: string;
  serviceCategory: StudioServiceCategory;
  city?: string;
  clientEmail?: string | null;
  clientWhatsapp?: string | null;
  services?: string[];
  recipeId: string;
  baseDesignSystem: string;
  publicOutPath?: string | null;
  workspaceRoot?: string;
}

function slugify(text: string): string {
  return (
    String(text || 'client')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'client'
  );
}

export function buildProfessionalClientUpdateDraft(input: {
  company: string;
  serviceCategory: StudioServiceCategory;
  status: ClientJobStatus;
}): { subject: string; body: string } {
  const serviceLabelMap: Record<StudioServiceCategory, string> = {
    wedding: 'Digital Wedding Micro-Site',
    catalog: 'Interactive Digital Catalogue & WhatsApp Checkout',
    builder_plot: 'Interactive Plot Availability Map & EMI Portal',
    catering: 'Interactive Per-Plate Menu Builder & Estimator',
    business_website: 'Custom Business Website',
  };
  const label = serviceLabelMap[input.serviceCategory] || 'Custom Website';

  if (input.status === 'HYDROGEN_POLISHED' || input.status === 'DELIVERED') {
    return {
      subject: `Ready for Preview: ${input.company} — ${label}`,
      body: [
        `Hello ${input.company} Team,`,
        ``,
        `Great news — your ${label} has completed our final design review, mobile responsiveness check, and interactive quality audit.`,
        `We are ready to share your live preview link. Please reply with any tweaks you would like before final handover.`,
        ``,
        `Warm regards,`,
        `Meera — Client Support Desk`,
        `CorpOS Digital Studio | praduman.studio@gmail.com`,
      ].join('\n'),
    };
  }

  return {
    subject: `Progress Update: ${input.company} — ${label} in Final Design & QA Polish`,
    body: [
      `Hello ${input.company} Team,`,
      ``,
      `Quick update on your ${label}: the core layout, grounded details, and interactive features are now built and verified.`,
      `Our senior design and quality review team is currently running the final visual polish and mobile experience pass to ensure everything looks crisp on every phone. We will share your live preview link as soon as this final pass is complete.`,
      ``,
      `Warm regards,`,
      `Meera — Client Support Desk`,
      `CorpOS Digital Studio | praduman.studio@gmail.com`,
    ].join('\n'),
  };
}

function getQueueIndexPath(workspaceRoot: string): string {
  return path.join(workspaceRoot, 'data', 'hydrogen-polish-queue.json');
}

function writeJsonAtomic(filePath: string, payload: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

function upsertQueueIndex(workspaceRoot: string, record: ClientJobRecord): void {
  const indexPath = getQueueIndexPath(workspaceRoot);
  let list: ClientJobRecord[] = [];
  if (fs.existsSync(indexPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  const idx = list.findIndex((item) => item.jobId === record.jobId);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  writeJsonAtomic(indexPath, list);
}

export function createClientJobRecord(options: CreateClientJobOptions): ClientJobRecord {
  const root = options.workspaceRoot || process.cwd();
  const datePart = new Date().toISOString().slice(0, 10);
  const rand = crypto.randomBytes(2).toString('hex');
  const jobId = `${datePart}_${slugify(options.company)}_${options.serviceCategory}_${rand}`;
  const jobDir = path.join(root, 'data', 'client-jobs', jobId);
  fs.mkdirSync(jobDir, { recursive: true });

  const now = new Date().toISOString();
  const record: ClientJobRecord = {
    jobId,
    company: options.company,
    niche: options.niche,
    serviceCategory: options.serviceCategory,
    city: options.city || 'Maharashtra, India',
    clientEmail: options.clientEmail || null,
    clientWhatsapp: options.clientWhatsapp || null,
    services: Array.isArray(options.services) ? options.services : [],
    recipeId: options.recipeId,
    baseDesignSystem: options.baseDesignSystem,
    status: 'LAYER2_READY',
    layer4ModelUsed: null,
    jobDir,
    checkpointPath: path.join(jobDir, 'checkpoint.layer2.html'),
    finalHtmlPath: path.join(jobDir, 'final.html'),
    publicOutPath: options.publicOutPath || null,
    lastError: null,
    createdAt: now,
    updatedAt: now,
    statusUpdateEmailDraft: buildProfessionalClientUpdateDraft({
      company: options.company,
      serviceCategory: options.serviceCategory,
      status: 'LAYER2_READY',
    }),
  };

  writeJsonAtomic(path.join(jobDir, 'job.json'), record);
  upsertQueueIndex(root, record);
  return record;
}

export function updateClientJobStatus(
  jobId: string,
  patch: Partial<
    Pick<
      ClientJobRecord,
      'status' | 'layer4ModelUsed' | 'lastError' | 'publicOutPath' | 'clientEmail' | 'clientWhatsapp'
    >
  >,
  workspaceRoot = process.cwd(),
): ClientJobRecord | null {
  if (!jobId || !/^[a-zA-Z0-9_-]+$/.test(jobId)) return null;
  const jobFile = path.join(workspaceRoot, 'data', 'client-jobs', jobId, 'job.json');
  if (!fs.existsSync(jobFile)) return null;
  let current: ClientJobRecord;
  try {
    current = JSON.parse(fs.readFileSync(jobFile, 'utf8')) as ClientJobRecord;
  } catch {
    return null;
  }
  const nextStatus = patch.status || current.status;
  const updated: ClientJobRecord = {
    ...current,
    ...patch,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
    statusUpdateEmailDraft: buildProfessionalClientUpdateDraft({
      company: current.company,
      serviceCategory: current.serviceCategory,
      status: nextStatus,
    }),
  };
  writeJsonAtomic(jobFile, updated);
  upsertQueueIndex(workspaceRoot, updated);
  return updated;
}

export function listClientJobs(
  workspaceRoot = process.cwd(),
  statusFilter?: ClientJobStatus,
): ClientJobRecord[] {
  const indexPath = getQueueIndexPath(workspaceRoot);
  if (!fs.existsSync(indexPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return statusFilter
      ? parsed.filter((item: ClientJobRecord) => item.status === statusFilter)
      : parsed;
  } catch {
    return [];
  }
}
