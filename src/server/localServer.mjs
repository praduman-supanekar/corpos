/**
 * CorpOS v4.0.0 Termux Local Control Server (`node:http`).
 * - Strictly bound to 127.0.0.1 (never 0.0.0.0).
 * - Protects all `/api/*` endpoints with a constant-time verified Owner Bearer Token.
 * - Strict CORS allowlist (`http://localhost:*`, `http://127.0.0.1:*`, `https://praduman-supanekar.github.io`), never `*`.
 * - Exposes REST controls (Org, Objectives, Approvals, Meetings, CRM, Invoices, Marketing, Business Studios,
 *   Autonomous Ops, Connection Center, L0–L5 Policies, DLQ, Live Cited Research, GitHub Ops,
 *   Proactive CEO & Watchdog, Gmail & YouTube OAuth) + SSE stream.
 */

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { computeOperationalBiReport, runDataQualityAudit } from '../core/analytics.ts';
import { CORE_DEPARTMENTS } from '../core/registry.ts';
import { evaluateOwaspMatrix, verifyAuditChain } from '../core/security.ts';
import { ToolExecutionEngine } from '../core/toolEngine.ts';
import { handleVedVoiceToolRequest } from './vedVoiceTools.mjs';

const ALLOWED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const MAX_BODY_BYTES = 256 * 1024;
const MAX_VED_AUDIO_BYTES = 8 * 1024 * 1024;
const ALLOWED_AGENT_STATUSES = new Set(['ACTIVE', 'PAUSED', 'QUARANTINED']);

function isOriginAllowed(origin) {
  if (!origin) return true;
  if (
    origin === 'https://praduman-supanekar.github.io' ||
    origin === 'https://pancham2008.github.io'
  ) {
    return true;
  }
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function isLoopbackRemoteAddress(remoteAddress) {
  if (typeof remoteAddress !== 'string') return false;
  return (
    remoteAddress === '127.0.0.1' ||
    remoteAddress === '::1' ||
    remoteAddress === '::ffff:127.0.0.1'
  );
}

function isTrustedLoopbackVedProxyRequest(req, pathname) {
  const isVedOrSseRoute =
    pathname === '/api/events/stream' || pathname.startsWith('/api/ved/');
  if (!isVedOrSseRoute) return false;
  if (!isLoopbackRemoteAddress(req.socket?.remoteAddress || '')) return false;

  // Never bypass if an Authorization header was explicitly supplied (invalid tokens must 401)
  if (req.headers.authorization) return false;

  // Require explicit shared proxy secret when configured; never allow unauthenticated boss-command via spoofed Origin
  const proxySecret = String(process.env.CORPOS_INTERNAL_PROXY_SECRET || '').trim();
  if (proxySecret) {
    const providedProxySecret = String(req.headers['x-corpos-proxy-secret'] || '').trim();
    return Boolean(providedProxySecret && timingSafeTokenEqual(proxySecret, providedProxySecret));
  }
  if (pathname === '/api/ved/tool/boss-command') {
    return false;
  }
  const isViteProxy = String(req.headers['x-corpos-local-proxy'] || '').trim() === '1';
  const origin = String(req.headers.origin || '').trim();
  const isLoopbackFrontendOrigin =
    /^http:\/\/(localhost|127\.0\.0\.1):(3000|4173|5173|4317)$/.test(origin);
  return isViteProxy && isLoopbackFrontendOrigin;
}

function timingSafeTokenEqual(expected, provided) {
  if (typeof expected !== 'string' || typeof provided !== 'string') return false;
  const expectedHash = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const providedHash = crypto.createHash('sha256').update(provided, 'utf8').digest();
  return crypto.timingSafeEqual(expectedHash, providedHash);
}

function applyCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && isOriginAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  }
}

function sendJson(req, res, statusCode, payload) {
  applyCorsHeaders(req, res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readRawBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error(
          `Request payload exceeds ${Math.round(maxBytes / 1024)} KB limit.`,
        );
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  const raw = await readRawBody(req, maxBytes);
  if (raw.length === 0) return {};
  try {
    const parsed = JSON.parse(raw.toString('utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    const err = new Error('Malformed JSON request body.');
    err.statusCode = 400;
    throw err;
  }
}

/**
 * Lightweight zero-dependency multipart/form-data parser for audio uploads to `/api/ved/voice`.
 */
function parseMultipartVedBody(rawBuf, contentType) {
  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(String(contentType || ''));
  if (!boundaryMatch) {
    const err = new Error('Invalid multipart/form-data boundary.');
    err.statusCode = 400;
    throw err;
  }
  const boundary = `--${boundaryMatch[1] || boundaryMatch[2]}`;
  const boundaryBuf = Buffer.from(boundary, 'utf8');
  const fields = {};
  let audioBytes = null;
  let filename = 'ved-voice.webm';
  let audioMime = 'audio/webm';

  let pos = rawBuf.indexOf(boundaryBuf);
  while (pos !== -1) {
    const partStart = pos + boundaryBuf.length;
    if (rawBuf.subarray(partStart, partStart + 2).toString('utf8') === '--') break;
    const nextPos = rawBuf.indexOf(boundaryBuf, partStart);
    if (nextPos === -1) break;

    const part = rawBuf.subarray(partStart + 2, nextPos - 2); // strip leading/trailing CRLF
    const headerSep = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerSep !== -1) {
      const headerStr = part.subarray(0, headerSep).toString('utf8');
      const bodyPart = part.subarray(headerSep + 4);
      const nameMatch = /name="([^"]+)"/i.exec(headerStr);
      const fileMatch = /filename="([^"]+)"/i.exec(headerStr);
      const ctMatch = /content-type:\s*([^\r\n]+)/i.exec(headerStr);
      if (nameMatch) {
        if (fileMatch) {
          audioBytes = new Uint8Array(bodyPart.buffer, bodyPart.byteOffset, bodyPart.byteLength);
          filename = fileMatch[1];
          if (ctMatch) audioMime = ctMatch[1].trim();
        } else {
          fields[nameMatch[1]] = bodyPart.toString('utf8').trim();
        }
      }
    }
    pos = nextPos;
  }

  return { fields, audioBytes, filename, audioMime };
}

/**
 * Creates a strictly loopback-bound CorpOS Local Control Server.
 * @param {{
 *   storage: any;
 *   orchestrator: any;
 *   meetings: any;
 *   port?: number;
 *   host?: string;
 *   ownerToken?: string;
 *   backupDir?: string;
 * }} options
 */
export function createLocalControlServer(options) {
  const {
    storage,
    orchestrator,
    meetings,
    port = 4317,
    host = '127.0.0.1',
    backupDir = path.resolve('.corpos/backups'),
  } = options;

  if (!ALLOWED_LOOPBACK_HOSTS.has(host)) {
    throw new Error(
      `Refusing to bind CorpOS local server to non-loopback host "${host}". Only 127.0.0.1 is permitted.`,
    );
  }

  const ownerToken =
    options.ownerToken ||
    process.env.CORPOS_OWNER_TOKEN ||
    crypto.randomBytes(32).toString('hex');

  const toolEngine = options.toolEngine || new ToolExecutionEngine(orchestrator);

  /** @type {Set<import('node:http').ServerResponse>} */
  const sseClients = new Set();

  const broadcast = (event, data) => {
    const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(frame);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  const heartbeatTimer = setInterval(() => {
    for (const client of sseClients) {
      try {
        client.write(`: heartbeat ${Date.now()}\n\n`);
      } catch {
        sseClients.delete(client);
      }
    }
  }, 25000);
  if (typeof heartbeatTimer.unref === 'function') {
    heartbeatTimer.unref();
  }

  const buildOverviewPayload = async () => {
    const state = storage.getState();
    const auditEntries =
      typeof storage.readAuditLogFromDisk === 'function'
        ? storage.readAuditLogFromDisk()
        : state.auditLog;
    const chainStatus = await verifyAuditChain(auditEntries);
    const owaspMatrix = evaluateOwaspMatrix(state, chainStatus);
    const biReport = computeOperationalBiReport(state);
    const dataQuality = runDataQualityAudit(state);
    return {
      state,
      chainStatus,
      owaspMatrix,
      biReport,
      dataQuality,
      departments: CORE_DEPARTMENTS,
    };
  };

  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && !isOriginAllowed(origin)) {
      res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: `Origin "${origin}" is not in the CorpOS CORS allowlist.` }));
      return;
    }

    if (req.method === 'OPTIONS') {
      applyCorsHeaders(req, res);
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${host}:${port}`);
    const pathname = url.pathname;

    // Public PWA manifest endpoint (safe static read from public/manifest.json)
    if (req.method === 'GET' && pathname === '/manifest.json') {
      applyCorsHeaders(req, res);
      try {
        const manifestPath = path.resolve(process.cwd(), 'public', 'manifest.json');
        const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/manifest+json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        });
        res.end(manifestRaw);
      } catch {
        sendJson(req, res, 404, { error: 'PWA manifest.json not found' });
      }
      return;
    }

    // Require Bearer token on all /api/* routes
    if (!pathname.startsWith('/api/')) {
      sendJson(req, res, 404, { error: 'Not found' });
      return;
    }

    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    const providedToken = match ? match[1].trim() : '';
    const hasValidBearer = Boolean(
      providedToken && timingSafeTokenEqual(ownerToken, providedToken),
    );
    const hasTrustedLocalProxy =
      !authHeader.trim() && isTrustedLoopbackVedProxyRequest(req, pathname);
    if (!hasValidBearer && !hasTrustedLocalProxy) {
      sendJson(req, res, 401, {
        error: 'Unauthorized: valid Owner Bearer token required.',
      });
      return;
    }

    try {
      // GET /api/events/stream (SSE)
      if (req.method === 'GET' && pathname === '/api/events/stream') {
        applyCorsHeaders(req, res);
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        });
        res.write(
          `event: connected\ndata: ${JSON.stringify({
            connectedAt: new Date().toISOString(),
            companyName: storage.getState().company.companyName,
          })}\n\n`,
        );
        sseClients.add(res);
        req.on('close', () => {
          sseClients.delete(res);
        });
        return;
      }

      // GET /api/overview
      if (req.method === 'GET' && pathname === '/api/overview') {
        const overview = await buildOverviewPayload();
        sendJson(req, res, 200, overview);
        return;
      }

      // GET /api/org
      if (req.method === 'GET' && pathname === '/api/org') {
        const state = storage.getState();
        sendJson(req, res, 200, {
          departments: CORE_DEPARTMENTS,
          agents: state.agents,
          promptVersions: state.promptVersions,
          biReport: computeOperationalBiReport(state),
          dataQuality: runDataQualityAudit(state),
        });
        return;
      }

      // PATCH /api/agents/:id/status
      const agentStatusMatch = /^\/api\/agents\/([^/]+)\/status$/.exec(pathname);
      if (req.method === 'PATCH' && agentStatusMatch) {
        const agentId = decodeURIComponent(agentStatusMatch[1]);
        const body = await readJsonBody(req);
        if (!ALLOWED_AGENT_STATUSES.has(body.status)) {
          sendJson(req, res, 400, {
            error: 'Invalid status. Expected ACTIVE, PAUSED, or QUARANTINED.',
          });
          return;
        }
        const agent = await orchestrator.setAgentStatus(agentId, body.status);
        broadcast('state_updated', { kind: 'agent_status', agentId, status: agent.status });
        sendJson(req, res, 200, { agent });
        return;
      }

      // POST /api/agents/:id/prompt/rollback
      const rollbackMatch = /^\/api\/agents\/([^/]+)\/prompt\/rollback$/.exec(pathname);
      if (req.method === 'POST' && rollbackMatch) {
        const agentId = decodeURIComponent(rollbackMatch[1]);
        const body = await readJsonBody(req);
        const version = Number(body.version);
        if (!Number.isInteger(version) || version < 1) {
          sendJson(req, res, 400, { error: 'Valid positive integer prompt version is required.' });
          return;
        }
        const agent = await orchestrator.rollbackAgentPrompt(agentId, version);
        broadcast('state_updated', { kind: 'prompt_rollback', agentId, version });
        sendJson(req, res, 200, { agent });
        return;
      }

      // POST /api/objectives
      if (req.method === 'POST' && pathname === '/api/objectives') {
        const body = await readJsonBody(req);
        if (typeof body.title !== 'string' || !body.title.trim()) {
          sendJson(req, res, 400, { error: 'Objective title is required.' });
          return;
        }
        const resObj = await orchestrator.submitAndExecuteObjective({
          title: body.title,
          description: typeof body.description === 'string' ? body.description : body.title,
          priority: body.priority,
          idempotencyKey: body.idempotencyKey,
        });
        broadcast('state_updated', {
          kind: 'objective_submitted',
          objectiveId: resObj.objective.id,
        });
        sendJson(req, res, 201, resObj);
        return;
      }

      // GET /api/approvals
      if (req.method === 'GET' && pathname === '/api/approvals') {
        const approvals = storage.getState().approvals;
        sendJson(req, res, 200, {
          pending: approvals.filter((a) => a.status === 'PENDING'),
          resolved: approvals.filter((a) => a.status !== 'PENDING'),
          all: approvals,
        });
        return;
      }

      // POST /api/approvals/:id/decide
      const decideMatch = /^\/api\/approvals\/([^/]+)\/decide$/.exec(pathname);
      if (req.method === 'POST' && decideMatch) {
        const ticketId = decodeURIComponent(decideMatch[1]);
        const body = await readJsonBody(req);
        if (body.decision !== 'APPROVED' && body.decision !== 'REJECTED') {
          sendJson(req, res, 400, { error: 'Decision must be APPROVED or REJECTED.' });
          return;
        }
        const ticket = await orchestrator.decideApproval(
          ticketId,
          body.decision,
          typeof body.note === 'string' ? body.note : '',
        );
        broadcast('state_updated', {
          kind: 'approval_decided',
          ticketId: ticket.id,
          decision: ticket.status,
        });
        sendJson(req, res, 200, { ticket });
        return;
      }

      // POST /api/meetings/trigger
      if (req.method === 'POST' && pathname === '/api/meetings/trigger') {
        const body = await readJsonBody(req);
        const type =
          body.type === 'EXECUTIVE_REVIEW' ? 'EXECUTIVE_REVIEW' : 'DAILY_STANDUP';
        const meeting = await meetings.runMeeting(type);
        broadcast('state_updated', {
          kind: 'meeting_completed',
          meetingId: meeting.id,
          type,
        });
        sendJson(req, res, 201, { meeting });
        return;
      }

      // POST /api/system/autonomy
      if (req.method === 'POST' && pathname === '/api/system/autonomy') {
        const body = await readJsonBody(req);
        const level = Number(body.level);
        if (!Number.isInteger(level) || level < 0 || level > 5) {
          sendJson(req, res, 400, { error: 'Autonomy level must be an integer between 0 and 5.' });
          return;
        }
        await orchestrator.setAutonomyLevel(level);
        broadcast('state_updated', { kind: 'autonomy_changed', level });
        sendJson(req, res, 200, { autonomyLevel: level });
        return;
      }

      // POST /api/system/emergency-stop
      if (req.method === 'POST' && pathname === '/api/system/emergency-stop') {
        const body = await readJsonBody(req);
        const shouldStop =
          typeof body.stop === 'boolean'
            ? body.stop
            : !storage.getState().company.emergencyStopped;
        if (shouldStop) {
          await orchestrator.triggerKillSwitch(
            typeof body.reason === 'string' && body.reason.trim()
              ? body.reason.trim()
              : 'Owner triggered Emergency Kill Switch via Termux Control Server',
          );
        } else {
          await orchestrator.resumeFromKillSwitch(
            typeof body.reason === 'string' && body.reason.trim()
              ? body.reason.trim()
              : 'Owner resumed operations via Termux Control Server',
          );
        }
        broadcast('state_updated', {
          kind: 'emergency_stop',
          emergencyStopped: storage.getState().company.emergencyStopped,
        });
        sendJson(req, res, 200, {
          emergencyStopped: storage.getState().company.emergencyStopped,
          emergencyReason: storage.getState().company.emergencyReason,
        });
        return;
      }

      // GET /api/audit/verify
      if (req.method === 'GET' && pathname === '/api/audit/verify') {
        const entries =
          typeof storage.readAuditLogFromDisk === 'function'
            ? storage.readAuditLogFromDisk()
            : storage.getState().auditLog;
        const result = await verifyAuditChain(entries);
        sendJson(req, res, 200, result);
        return;
      }

      // POST /api/system/backup
      if (req.method === 'POST' && pathname === '/api/system/backup') {
        if (typeof storage.createEncryptedBackup !== 'function') {
          sendJson(req, res, 501, {
            error: 'Encrypted SQLite backup is only available on Node/Termux storage.',
          });
          return;
        }
        const outPath = path.join(
          backupDir,
          `corpos-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite.enc`,
        );
        const passphrase =
          (() => { const v = (process.env.CORPOS_BACKUP_PASSPHRASE || '').trim(); if (!v) throw new Error('CORPOS_BACKUP_PASSPHRASE is required in .env'); return v; })();
        const backup = storage.createEncryptedBackup(outPath, passphrase);
        await orchestrator.appendAudit({
          actorId: 'human-owner',
          eventType: 'BACKUP_CREATED',
          targetId: path.basename(backup.path),
          outcome: 'INFO',
          details: `Created AES-256-GCM online backup via Control Server (${backup.bytes} bytes, sha256:${backup.sha256.slice(0, 12)}).`,
        });
        broadcast('state_updated', { kind: 'backup_created', sha256: backup.sha256 });
        sendJson(req, res, 201, { backup });
        return;
      }

      // GET /api/crm
      if (req.method === 'GET' && pathname === '/api/crm') {
        sendJson(req, res, 200, { leads: storage.getState().crmLeads });
        return;
      }

      // POST /api/crm/leads
      if (req.method === 'POST' && pathname === '/api/crm/leads') {
        const body = await readJsonBody(req);
        if (typeof body.companyName !== 'string' || !body.companyName.trim()) {
          sendJson(req, res, 400, { error: 'companyName is required.' });
          return;
        }
        const lead = await orchestrator.addCrmLead({
          companyName: body.companyName,
          contactName: typeof body.contactName === 'string' ? body.contactName : undefined,
          notes: typeof body.notes === 'string' ? body.notes : undefined,
          score: typeof body.score === 'number' ? body.score : undefined,
          draftOutreach: typeof body.draftOutreach === 'string' ? body.draftOutreach : undefined,
        });
        broadcast('state_updated', { kind: 'crm_lead_added', leadId: lead.leadId });
        sendJson(req, res, 201, { lead });
        return;
      }

      // POST /api/crm/leads/:id/request-approval
      const crmApproveMatch = /^\/api\/crm\/leads\/([^/]+)\/request-approval$/.exec(pathname);
      if (req.method === 'POST' && crmApproveMatch) {
        const leadId = decodeURIComponent(crmApproveMatch[1]);
        const result = await orchestrator.requestCrmOutreachApproval(leadId);
        broadcast('state_updated', { kind: 'crm_approval_requested', leadId, ticketId: result.ticket.id });
        sendJson(req, res, 201, result);
        return;
      }

      // GET /api/marketing
      if (req.method === 'GET' && pathname === '/api/marketing') {
        sendJson(req, res, 200, { items: storage.getState().contentCalendar });
        return;
      }

      // POST /api/marketing/drafts
      if (req.method === 'POST' && pathname === '/api/marketing/drafts') {
        const body = await readJsonBody(req);
        if (
          typeof body.campaign !== 'string' ||
          !body.campaign.trim() ||
          typeof body.title !== 'string' ||
          !body.title.trim()
        ) {
          sendJson(req, res, 400, { error: 'campaign and title are required.' });
          return;
        }
        const item = await orchestrator.addContentDraft({
          campaign: body.campaign,
          title: body.title,
          channel: typeof body.channel === 'string' ? body.channel : undefined,
          seoKeywords: Array.isArray(body.seoKeywords) ? body.seoKeywords : undefined,
          draftBody: typeof body.draftBody === 'string' ? body.draftBody : undefined,
        });
        broadcast('state_updated', { kind: 'content_draft_added', itemId: item.itemId });
        sendJson(req, res, 201, { item });
        return;
      }

      // POST /api/marketing/drafts/:id/request-approval
      const mktApproveMatch = /^\/api\/marketing\/drafts\/([^/]+)\/request-approval$/.exec(pathname);
      if (req.method === 'POST' && mktApproveMatch) {
        const itemId = decodeURIComponent(mktApproveMatch[1]);
        const result = await orchestrator.requestContentPublishApproval(itemId);
        broadcast('state_updated', { kind: 'content_approval_requested', itemId, ticketId: result.ticket.id });
        sendJson(req, res, 201, result);
        return;
      }

      // POST /api/scheduler/tick
      if (req.method === 'POST' && pathname === '/api/scheduler/tick') {
        const body = await readJsonBody(req);
        const { runAutonomousTick } = await import('../core/scheduler.ts');
        const result = await runAutonomousTick(orchestrator, meetings, {
          forceDue: body.forceDue !== false,
        });
        broadcast('state_updated', { kind: 'autonomous_tick', executedCount: result.executedCount });
        sendJson(req, res, 200, { result });
        return;
      }

      // PATCH /api/scheduler/jobs/:id
      const jobPatchMatch = /^\/api\/scheduler\/jobs\/([^/]+)$/.exec(pathname);
      if (req.method === 'PATCH' && jobPatchMatch) {
        const jobId = decodeURIComponent(jobPatchMatch[1]);
        const body = await readJsonBody(req);
        if (typeof body.enabled !== 'boolean') {
          sendJson(req, res, 400, { error: 'Boolean "enabled" field is required.' });
          return;
        }
        const { setScheduledJobEnabled } = await import('../core/scheduler.ts');
        const job = await setScheduledJobEnabled(orchestrator, jobId, body.enabled);
        broadcast('state_updated', { kind: 'scheduled_job_updated', jobId, enabled: job.enabled });
        sendJson(req, res, 200, { job });
        return;
      }

      // GET /api/connections
      if (req.method === 'GET' && pathname === '/api/connections') {
        const { getConnectionSnapshots } = await import('../integrations/connectionCenter.ts');
        const connections = getConnectionSnapshots(storage.getState());
        sendJson(req, res, 200, { connections });
        return;
      }

      // POST /api/connections/test
      if (req.method === 'POST' && pathname === '/api/connections/test') {
        const body = await readJsonBody(req);
        const { testAllIntegrations, testIntegrationHealth } = await import(
          '../integrations/connectionCenter.ts'
        );
        if (typeof body.integrationId === 'string' && body.integrationId.trim()) {
          const result = await testIntegrationHealth(
            orchestrator,
            body.integrationId.trim(),
          );
          broadcast('state_updated', {
            kind: 'connection_tested',
            integrationId: result.integration.integrationId,
            status: result.integration.status,
          });
          sendJson(req, res, 200, { result });
          return;
        }
        const results = await testAllIntegrations(orchestrator);
        broadcast('state_updated', { kind: 'connections_tested', count: results.length });
        sendJson(req, res, 200, { results });
        return;
      }

      // GET /api/policies
      if (req.method === 'GET' && pathname === '/api/policies') {
        const state = storage.getState();
        sendJson(req, res, 200, {
          autonomyLevel: state.company.autonomyLevel,
          policies: state.policyRules,
        });
        return;
      }

      // PATCH /api/policies/:category
      const policyPatchMatch = /^\/api\/policies\/([^/]+)$/.exec(pathname);
      if (req.method === 'PATCH' && policyPatchMatch) {
        const category = decodeURIComponent(policyPatchMatch[1]);
        const body = await readJsonBody(req);
        const { updatePolicyRule } = await import('../core/policyEngine.ts');
        const updated = await updatePolicyRule(orchestrator, category, {
          minAutonomyLevel:
            body.minAutonomyLevel !== undefined
              ? Number(body.minAutonomyLevel)
              : undefined,
          autoApprove:
            typeof body.autoApprove === 'boolean' ? body.autoApprove : undefined,
          maxPerDay:
            body.maxPerDay !== undefined ? Number(body.maxPerDay) : undefined,
          requiresVerification:
            typeof body.requiresVerification === 'boolean'
              ? body.requiresVerification
              : undefined,
        });
        broadcast('state_updated', { kind: 'policy_updated', category });
        sendJson(req, res, 200, { policy: updated });
        return;
      }

      // GET /api/dlq
      if (req.method === 'GET' && pathname === '/api/dlq') {
        const state = storage.getState();
        sendJson(req, res, 200, {
          items: state.deadLetterQueue,
          toolExecutions: state.toolExecutions.slice(0, 100),
        });
        return;
      }

      // POST /api/dlq/:id/retry
      const dlqRetryMatch = /^\/api\/dlq\/([^/]+)\/retry$/.exec(pathname);
      if (req.method === 'POST' && dlqRetryMatch) {
        const dlqId = decodeURIComponent(dlqRetryMatch[1]);
        const outcome = await toolEngine.retryDlqItem(dlqId);
        broadcast('state_updated', { kind: 'dlq_retried', dlqId, ok: outcome.ok });
        sendJson(req, res, 200, outcome);
        return;
      }

      // POST /api/dlq/:id/discard
      const dlqDiscardMatch = /^\/api\/dlq\/([^/]+)\/discard$/.exec(pathname);
      if (req.method === 'POST' && dlqDiscardMatch) {
        const dlqId = decodeURIComponent(dlqDiscardMatch[1]);
        const body = await readJsonBody(req);
        const item = await toolEngine.discardDlqItem(
          dlqId,
          typeof body.reason === 'string' && body.reason.trim()
            ? body.reason.trim()
            : 'Discarded by Owner via Control Server',
        );
        broadcast('state_updated', { kind: 'dlq_discarded', dlqId });
        sendJson(req, res, 200, { item });
        return;
      }

      // POST /api/research
      if (req.method === 'POST' && pathname === '/api/research') {
        const body = await readJsonBody(req);
        const query = typeof body.query === 'string' ? body.query.trim() : '';
        if (!query) {
          sendJson(req, res, 400, { error: 'query is required' });
          return;
        }
        const source =
          body.source === 'tavily' ||
          body.source === 'github' ||
          body.source === 'rss'
            ? body.source
            : 'auto';
        const { runLiveCitedResearch } = await import('../integrations/researchEngine.ts');
        const brief = await runLiveCitedResearch(orchestrator, query, {
          source,
          rssUrl: typeof body.rssUrl === 'string' ? body.rssUrl.trim() : undefined,
          actorId:
            typeof body.actorId === 'string' && body.actorId.trim()
              ? body.actorId.trim()
              : 'rnd-researcher',
        });
        broadcast('state_updated', { kind: 'research_fetched', ok: brief.ok });
        sendJson(req, res, 200, { brief });
        return;
      }

      // GET /api/github/issues?repo=owner/repo
      if (req.method === 'GET' && pathname === '/api/github/issues') {
        const slug = url.searchParams.get('repo') || '';
        const { listRepoIssues, parseRepoSlug } = await import('../integrations/githubClient.ts');
        const { owner, repo } = parseRepoSlug(slug);
        const result = await listRepoIssues(owner, repo);
        sendJson(req, res, 200, result);
        return;
      }

      // GET /api/github/runs?repo=owner/repo
      if (req.method === 'GET' && pathname === '/api/github/runs') {
        const slug = url.searchParams.get('repo') || '';
        const { listFailedWorkflowRuns, parseRepoSlug } = await import('../integrations/githubClient.ts');
        const { owner, repo } = parseRepoSlug(slug);
        const result = await listFailedWorkflowRuns(owner, repo);
        sendJson(req, res, 200, result);
        return;
      }

      // POST /api/github/pr
      if (req.method === 'POST' && pathname === '/api/github/pr') {
        const body = await readJsonBody(req);
        const { createPullRequest, parseRepoSlug } = await import('../integrations/githubClient.ts');
        const { owner, repo } = parseRepoSlug(String(body.repo || ''));
        const outcome = await createPullRequest(orchestrator, {
          owner,
          repo,
          title: String(body.title || ''),
          head: String(body.head || ''),
          base: String(body.base || 'main'),
          body: String(body.body || ''),
          actorId: typeof body.actorId === 'string' ? body.actorId : 'eng-dev',
          verificationReceipt: body.verificationReceipt ?? null,
        });
        if (outcome.ok) {
          broadcast('state_updated', { kind: 'github_pr_created', repo: `${owner}/${repo}` });
        }
        sendJson(req, res, outcome.ok ? 200 : 400, outcome);
        return;
      }

      // POST /api/ceo/discover
      if (req.method === 'POST' && pathname === '/api/ceo/discover') {
        const body = await readJsonBody(req);
        const repo =
          typeof body.repo === 'string' && body.repo.trim()
            ? body.repo.trim()
            : undefined;
        const maxAutoTasks =
          body.maxAutoTasks !== undefined ? Number(body.maxAutoTasks) : 5;
        const { runProactiveDiscoveryCycle } = await import('../core/proactiveCeo.ts');
        const report = await runProactiveDiscoveryCycle(orchestrator, {
          repo,
          maxAutoTasks,
        });
        broadcast('state_updated', {
          kind: 'ceo_discovery',
          cycleId: report.cycleId,
          createdTasks: report.createdTasks.length,
        });
        sendJson(req, res, 200, { report });
        return;
      }

      // POST /api/watchdog/sweep
      if (req.method === 'POST' && pathname === '/api/watchdog/sweep') {
        const body = await readJsonBody(req);
        const stalledThresholdMs =
          body.stalledThresholdMs !== undefined
            ? Number(body.stalledThresholdMs)
            : undefined;
        const maxTaskRetries =
          body.maxTaskRetries !== undefined
            ? Number(body.maxTaskRetries)
            : undefined;
        const { runWatchdogSweep } = await import('../core/watchdog.ts');
        const report = await runWatchdogSweep(orchestrator, {
          stalledThresholdMs,
          maxTaskRetries,
        });
        broadcast('state_updated', {
          kind: 'watchdog_sweep',
          sweepId: report.sweepId,
          status: report.heartbeat.status,
        });
        sendJson(req, res, 200, { report });
        return;
      }

      // GET /api/invoices
      if (req.method === 'GET' && pathname === '/api/invoices') {
        sendJson(req, res, 200, { invoices: storage.getState().invoices || [] });
        return;
      }

      // POST /api/agency/workflow
      if (req.method === 'POST' && pathname === '/api/agency/workflow') {
        const body = await readJsonBody(req);
        const { runAgencyWorkflow } = await import('../business/studioOps.ts');
        const report = await runAgencyWorkflow(orchestrator, {
          leadId: typeof body.leadId === 'string' ? body.leadId : undefined,
          companyName: String(body.companyName || ''),
          contactName:
            typeof body.contactName === 'string' ? body.contactName : undefined,
          notes: typeof body.notes === 'string' ? body.notes : undefined,
          score: body.score !== undefined ? Number(body.score) : undefined,
          consentGranted: Boolean(body.consentGranted),
          optedOut: Boolean(body.optedOut),
          amountInr:
            body.amountInr !== undefined ? Number(body.amountInr) : undefined,
          projectDescription:
            typeof body.projectDescription === 'string'
              ? body.projectDescription
              : undefined,
          dueDate: typeof body.dueDate === 'string' ? body.dueDate : undefined,
        });
        broadcast('state_updated', {
          kind: 'agency_workflow',
          leadId: report.lead.leadId,
          invoiceId: report.invoice.invoiceId,
        });
        sendJson(req, res, 200, { report });
        return;
      }

      // POST /api/agency/invoice
      if (req.method === 'POST' && pathname === '/api/agency/invoice') {
        const body = await readJsonBody(req);
        const { createInvoiceDraft } = await import('../business/studioOps.ts');
        const result = await createInvoiceDraft(orchestrator, {
          leadId: typeof body.leadId === 'string' ? body.leadId : null,
          clientName: String(body.clientName || ''),
          amountInr: Number(body.amountInr ?? 0),
          description: String(body.description || 'Agency Consulting Milestone'),
          dueDate: typeof body.dueDate === 'string' ? body.dueDate : undefined,
        });
        broadcast('state_updated', {
          kind: 'invoice_drafted',
          invoiceId: result.invoice.invoiceId,
        });
        sendJson(req, res, 200, result);
        return;
      }

      // POST /api/media/plan
      if (req.method === 'POST' && pathname === '/api/media/plan') {
        const body = await readJsonBody(req);
        const { runMediaWorkflow } = await import('../business/studioOps.ts');
        const report = await runMediaWorkflow(orchestrator, {
          topic: String(body.topic || ''),
          campaign:
            typeof body.campaign === 'string' ? body.campaign : undefined,
          runResearch: false,
        });
        broadcast('state_updated', {
          kind: 'media_plan',
          itemId: report.contentItem.itemId,
        });
        sendJson(req, res, 200, { report });
        return;
      }

      // POST /api/gmail/send
      if (req.method === 'POST' && pathname === '/api/gmail/send') {
        const body = await readJsonBody(req);
        const { sendAuthorizedEmail } = await import('../integrations/gmailClient.ts');
        const result = await sendAuthorizedEmail(orchestrator, {
          to: String(body.to || ''),
          subject: String(body.subject || ''),
          body: String(body.body || ''),
          actorId:
            typeof body.actorId === 'string' ? body.actorId : 'sales-director',
          contactRecord:
            body.contactRecord && typeof body.contactRecord === 'object'
              ? body.contactRecord
              : undefined,
        });
        broadcast('state_updated', {
          kind: 'gmail_send',
          status: result.status,
        });
        sendJson(req, res, result.ok ? 200 : 400, { result });
        return;
      }

      // GET /api/youtube/stats
      if (req.method === 'GET' && pathname === '/api/youtube/stats') {
        const { fetchChannelStats } = await import('../integrations/youtubeClient.ts');
        const stats = await fetchChannelStats(orchestrator);
        sendJson(req, res, 200, { stats });
        return;
      }

      // POST /api/ved/voice (Part 22 — Live Voice Chief-of-Staff STT -> Ved -> Neural TTS)
      if (req.method === 'POST' && pathname === '/api/ved/voice') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const contentType = String(req.headers['content-type'] || '').toLowerCase();

        let textInput = '';
        let audioBase64 = '';
        let audioBytes = null;
        let audioMime = 'audio/webm';
        let filename = 'ved-voice.webm';
        let sessionId = 'web-live-default';
        let language = 'auto';

        if (contentType.includes('multipart/form-data')) {
          const rawBuf = await readRawBody(req, MAX_VED_AUDIO_BYTES);
          const parsed = parseMultipartVedBody(rawBuf, contentType);
          textInput = String(parsed.fields.text || '').trim();
          audioBytes = parsed.audioBytes;
          filename = parsed.filename || filename;
          audioMime = parsed.audioMime || audioMime;
          sessionId = String(parsed.fields.sessionId || sessionId);
          language = String(parsed.fields.language || language);
        } else {
          const body = await readJsonBody(req, MAX_VED_AUDIO_BYTES);
          textInput = String(body.text || body.transcript || '').trim();
          audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
          audioMime =
            typeof body.audioMime === 'string' && body.audioMime.trim()
              ? body.audioMime.trim()
              : audioMime;
          filename =
            typeof body.filename === 'string' && body.filename.trim()
              ? body.filename.trim()
              : filename;
          sessionId =
            typeof body.sessionId === 'string' && body.sessionId.trim()
              ? body.sessionId.trim()
              : sessionId;
          language =
            typeof body.language === 'string' && body.language.trim()
              ? body.language.trim()
              : language;
        }

        let transcript = textInput;
        let sttError = null;
        const { synthesizeVedSpeech, transcribeVedAudio } = await import('../agency/vedVoice.ts');
        if (!transcript && (audioBytes || audioBase64)) {
          const sttRes = await transcribeVedAudio({
            audioBytes: audioBytes || undefined,
            audioBase64: audioBase64 || undefined,
            filename,
            mimeType: audioMime,
            language: language === 'auto' ? undefined : language,
            env: vedEnv,
            fetchImpl: vedOpts.fetchImpl,
          });
          if (!sttRes.ok) {
            sttError = sttRes.error || 'stt_failed';
          } else {
            transcript = sttRes.transcript;
          }
        }

        if (!transcript) {
          sendJson(req, res, 400, {
            error: sttError
              ? `Could not transcribe audio (${sttError}). Provide text or valid audio.`
              : 'Provide either "text" or audio ("audioBase64" / multipart audio) to speak with Ved.',
          });
          return;
        }

        const { handleVedCommand, redactVedSecrets } = await import('../agency/vedAgent.ts');
        const isHermeticVed =
          vedEnv.CORPOS_HERMETIC_TEST === '1' || process.env.CORPOS_HERMETIC_TEST === '1';
        const resolvedModelGateway =
          vedOpts.modelGateway ||
          (!isHermeticVed && orchestrator.gateway?.isLiveMode?.()
            ? orchestrator.gateway
            : undefined);

        const vedRes = await handleVedCommand({
          orchestrator,
          transcript,
          channel: 'web_live',
          sessionId,
          language,
          env: vedEnv,
          fetchImpl: vedOpts.fetchImpl,
          modelGateway: resolvedModelGateway,
          leadDiscoveryImpl: vedOpts.leadDiscoveryImpl,
          websiteBuilderImpl: vedOpts.websiteBuilderImpl,
        });

        const ttsRes = await synthesizeVedSpeech({
          text: vedRes.replyText,
          language: vedRes.spokenLanguage,
          env: vedEnv,
          fetchImpl: vedOpts.fetchImpl,
          wsFactory: vedOpts.wsFactory,
          ttsSynthesizer: vedOpts.ttsSynthesizer,
        });

        const safeTtsError = ttsRes.error ? redactVedSecrets(ttsRes.error, vedEnv) : null;
        if (!ttsRes.ok && safeTtsError && !isHermeticVed) {
          console.error(
            `[ved-voice] TTS failed (session=${vedRes.sessionId}, lang=${vedRes.spokenLanguage}): ${safeTtsError}`,
          );
        }

        const payload = {
          ok: true,
          intent: vedRes.intent,
          transcript: redactVedSecrets(vedRes.transcript, vedEnv),
          replyText: redactVedSecrets(vedRes.replyText, vedEnv),
          spokenLanguage: vedRes.spokenLanguage,
          provider: ttsRes.provider,
          voiceName: ttsRes.voiceName,
          voiceUsed: ttsRes.voiceUsed,
          audioBase64: ttsRes.audioBase64,
          mimeType: ttsRes.mimeType,
          audioMime: ttsRes.audioMime,
          fallbackToBrowserTts: ttsRes.fallbackToBrowserTts,
          ttsError: safeTtsError,
          delegatedAgentId: vedRes.delegatedAgentId,
          delegatedAgentName: vedRes.delegatedAgentName,
          actionResult: vedRes.actionResult,
          requiresConfirmation: vedRes.requiresConfirmation,
          approvalId: vedRes.approvalId,
          prompt: vedRes.prompt ? redactVedSecrets(vedRes.prompt, vedEnv) : null,
          sessionId: vedRes.sessionId,
        };

        broadcast('ved_response', {
          intent: payload.intent,
          delegatedAgentId: payload.delegatedAgentId,
          requiresConfirmation: payload.requiresConfirmation,
          approvalId: payload.approvalId,
        });
        sendJson(req, res, 200, payload);
        return;
      }

      // POST /api/ved/confirm (Part 22 — CEO 1-Click Confirm / Cancel for ASI09 actions)
      if (req.method === 'POST' && pathname === '/api/ved/confirm') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const body = await readJsonBody(req);
        const approvalId = String(body.approvalId || '').trim();
        const decision = String(body.decision || '').trim().toUpperCase();
        if (!approvalId || (decision !== 'CONFIRM' && decision !== 'CANCEL')) {
          sendJson(req, res, 400, {
            error: 'approvalId and decision ("CONFIRM" or "CANCEL") are required.',
          });
          return;
        }

        const [{ confirmVedAction, redactVedSecrets }, { synthesizeVedSpeech }] = await Promise.all([
          import('../agency/vedAgent.ts'),
          import('../agency/vedVoice.ts'),
        ]);
        const confirmRes = await confirmVedAction({
          orchestrator,
          approvalId,
          decision,
          sessionId: typeof body.sessionId === 'string' ? body.sessionId : undefined,
          env: vedEnv,
        });

        const ttsRes = await synthesizeVedSpeech({
          text: confirmRes.replyText,
          language: confirmRes.spokenLanguage,
          env: vedEnv,
          fetchImpl: vedOpts.fetchImpl,
          wsFactory: vedOpts.wsFactory,
          ttsSynthesizer: vedOpts.ttsSynthesizer,
        });

        broadcast('state_updated', {
          kind: 'ved_confirm',
          approvalId,
          decision,
          executed: confirmRes.executed,
        });

        sendJson(req, res, confirmRes.ok ? 200 : 404, {
          ...confirmRes,
          replyText: redactVedSecrets(confirmRes.replyText, vedEnv),
          provider: ttsRes.provider,
          voiceName: ttsRes.voiceName,
          voiceUsed: ttsRes.voiceUsed,
          audioBase64: ttsRes.audioBase64,
          mimeType: ttsRes.mimeType,
          audioMime: ttsRes.audioMime,
          fallbackToBrowserTts: ttsRes.fallbackToBrowserTts,
        });
        return;
      }

      // POST /api/ved/speak (Dedicated Neural TTS synthesis with Sarvam -> Gemini TTS + safe diagnostics)
      if (req.method === 'POST' && pathname === '/api/ved/speak') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const body = await readJsonBody(req);
        const text = String(body.text || '').trim();
        if (!text) {
          sendJson(req, res, 400, {
            ok: false,
            error: 'text is required for /api/ved/speak',
          });
          return;
        }
        const [{ redactVedSecrets }, { detectVedSpokenLanguage, synthesizeVedSpeech }] =
          await Promise.all([import('../agency/vedAgent.ts'), import('../agency/vedVoice.ts')]);
        const spokenLanguage = detectVedSpokenLanguage(
          text,
          typeof body.language === 'string' ? body.language : undefined,
        );
        const ttsRes = await synthesizeVedSpeech({
          text,
          language: spokenLanguage,
          voiceOverride: typeof body.voiceOverride === 'string' ? body.voiceOverride : undefined,
          env: vedEnv,
          fetchImpl: vedOpts.fetchImpl,
          wsFactory: vedOpts.wsFactory,
          ttsSynthesizer: vedOpts.ttsSynthesizer,
        });
        const safeTtsError = ttsRes.error ? redactVedSecrets(ttsRes.error, vedEnv) : null;
        const isHermeticSpeak = vedEnv?.CORPOS_HERMETIC_TEST === '1';
        if (!ttsRes.ok && safeTtsError && !isHermeticSpeak) {
          console.error(`[ved-speak] TTS failed (lang=${spokenLanguage}): ${safeTtsError}`);
        }
        sendJson(req, res, 200, {
          ok: ttsRes.ok,
          text: redactVedSecrets(text, vedEnv),
          language: ttsRes.language,
          provider: ttsRes.provider,
          voiceName: ttsRes.voiceName,
          voiceUsed: ttsRes.voiceUsed,
          audioBase64: ttsRes.audioBase64,
          mimeType: ttsRes.mimeType,
          audioMime: ttsRes.audioMime,
          fallbackToBrowserTts: !ttsRes.ok || Boolean(ttsRes.fallbackToBrowserTts),
          ttsError: safeTtsError,
          diagnostics: {
            sarvamConfigured: Boolean(String(vedEnv?.CORPOS_SARVAM_KEY || '').trim()),
            geminiConfigured: Boolean(
              String(vedEnv?.CORPOS_GEMINI_KEY || vedEnv?.CORPOS_GEMINI_API_KEY || '').trim(),
            ),
            error: safeTtsError,
          },
        });
        return;
      }

    if (req.url && req.url.startsWith('/api/ved/tool/') && (await handleVedVoiceToolRequest(req, res, process.cwd()))) return;
      // GET /api/ved/live-context (Read-Only Full Repo, Stitch, Skills & Executive Chain Snapshot)
      if (req.method === 'GET' && pathname === '/api/ved/live-context') {
        const { buildVedLiveContext } = await import('./vedLiveContext.mjs');
        const ctx = buildVedLiveContext(process.cwd());
        const host = String(req.headers.host || '');
        if (/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(host)) {
          ctx.localGeminiKey = String(process.env.CORPOS_GEMINI_KEY || process.env.CORPOS_GEMINI_API_KEY || '').trim();
        }
        sendJson(req, res, 200, ctx);
        return;
      }

      // POST /api/ved/dispatch (Founder-Authorized: Ved -> Aarav CEO Agent -> Department Agents)
      if (req.method === 'POST' && pathname === '/api/ved/dispatch') {
        const body = await readJsonBody(req);
        if (!body?.founderAuthorized) {
          sendJson(req, res, 403, { ok: false, error: 'Founder authorization required to dispatch via Aarav (CEO).' });
          return;
        }
        const instruction = String(body.instruction || '').trim();
        const department = String(body.department || 'Operations').trim();
        const targetAgents = Array.isArray(body.targetAgents) ? body.targetAgents.map(String) : [];
        if (!instruction) {
          sendJson(req, res, 400, { ok: false, error: 'Missing instruction.' });
          return;
        }
        const objective = storage.createObjective({
          title: `[Ved -> Aarav (CEO) -> ${department}] ${instruction.slice(0, 80)}`,
          description: `Founder-authorized command via Ved & Aarav (CEO Agent). Target agents: ${targetAgents.join(', ') || department}. Instruction: ${instruction}`,
          priority: 'high',
          createdBy: 'ceo-aarav-via-ved',
        });
        sendJson(req, res, 200, { ok: true, dispatched: true, ceoAgent: 'Aarav', department, targetAgents, objective });
        return;
      }

      // POST /api/ved/queue-email-approvals (Ved Voice -> 1-Click Telegram Approval Cards for no/weak-website email leads)
      if (req.method === 'POST' && pathname === '/api/ved/queue-email-approvals') {
        const body = await readJsonBody(req);
        try {
          const { dispatchColdEmailApprovalCardsForLeads } = await import('../agency/coldEmailQueue.ts');
          const result = await dispatchColdEmailApprovalCardsForLeads({
            rootDir: process.cwd(),
            limit: Number(body?.limit || 25),
            env: vedEnv,
            fetchImpl,
          });
          sendJson(req, res, 200, result);
        } catch (err) {
          sendJson(req, res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }

      // POST /api/ved/leads-report (Ved Voice -> Full CRM Leads + Mobile + Website List to Telegram)
      if (req.method === 'POST' && pathname === '/api/ved/leads-report') {
        try {
          const { sendTelegramLeadsReport } = await import('../agency/vedVoiceActions.ts');
          const result = await sendTelegramLeadsReport({ rootDir: process.cwd(), env: vedEnv, fetchImpl });
          sendJson(req, res, 200, result);
        } catch (err) {
          sendJson(req, res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }

      // POST /api/ved/lead-search (Ved Voice -> Local Area Lead Search e.g. Satara / Karad + Telegram Summary)
      if (req.method === 'POST' && pathname === '/api/ved/lead-search') {
        const body = await readJsonBody(req);
        try {
          const { runVoiceLeadSearchAndNotify } = await import('../agency/vedVoiceActions.ts');
          const result = await runVoiceLeadSearchAndNotify({
            city: String(body?.city || 'Satara'),
            niche: String(body?.niche || 'Local Business'),
            limit: Number(body?.limit || 12),
            rootDir: process.cwd(),
            env: vedEnv,
            fetchImpl,
          });
          sendJson(req, res, 200, result);
        } catch (err) {
          sendJson(req, res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }

      // POST /api/ved/deal-priority (Ved Voice -> Pause Client A & Prioritize Client B)
      if (req.method === 'POST' && pathname === '/api/ved/deal-priority') {
        const body = await readJsonBody(req);
        try {
          const { reprioritizeClientDeals } = await import('../agency/vedVoiceActions.ts');
          const result = await reprioritizeClientDeals({
            pauseClient: body?.pauseClient ? String(body.pauseClient) : undefined,
            prioritizeClient: body?.prioritizeClient ? String(body.prioritizeClient) : undefined,
            rootDir: process.cwd(),
            env: vedEnv,
            fetchImpl,
          });
          sendJson(req, res, 200, result);
        } catch (err) {
          sendJson(req, res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }

      // GET /api/ved/schedule (Part 24 + Executive Console — IST Call Schedule, Owner Availability & Office Shift Board)
      if (req.method === 'GET' && pathname === '/api/ved/schedule') {
        const dateParam = url.searchParams.get('date') || undefined;
        const [
          { ensureDailyMorningCheckIn, listVedCallSchedules },
          { evaluateOwnerAvailability, getIstTimeInfo, getOwnerDailySchedule },
          { getOfficeShiftStatusBoard },
        ] = await Promise.all([
          import('../agency/vedCallScheduler.ts'),
          import('../core/ownerSchedule.ts'),
          import('../agency/officeShiftScheduler.ts'),
        ]);
        const nowRef = new Date();
        const morning = ensureDailyMorningCheckIn(storage);
        const listRes = listVedCallSchedules(storage, {
          dateIst: dateParam,
        });
        const targetDateIst = dateParam || getIstTimeInfo(nowRef).dateIst;
        let ownerSchedule = null;
        let ownerAvailability = null;
        try {
          ownerSchedule = getOwnerDailySchedule(storage, targetDateIst);
          ownerAvailability = evaluateOwnerAvailability(storage, nowRef);
        } catch {
          // ignore if minimal storage stub
        }
        const shiftBoard = getOfficeShiftStatusBoard(storage, nowRef);
        sendJson(req, res, 200, {
          ok: true,
          dateIst: listRes.dateIst,
          morningCheckIn: morning.schedule,
          activeDoNotCallBlocks: listRes.activeDoNotCallBlocks,
          pendingCeoCallbackCount: listRes.pendingCeoCallbackCount,
          schedules: listRes.schedules,
          ownerSchedule,
          ownerAvailability,
          shiftBoard,
        });
        return;
      }

      // POST /api/ved/schedule (Executive Console Owner Availability Quick Toggles)
      if (req.method === 'POST' && pathname === '/api/ved/schedule') {
        const body = await readJsonBody(req);
        const [
          { evaluateOwnerAvailability, getIstTimeInfo, setOwnerDailySchedule },
          { getOfficeShiftStatusBoard },
        ] = await Promise.all([
          import('../core/ownerSchedule.ts'),
          import('../agency/officeShiftScheduler.ts'),
        ]);
        const nowRef = new Date();
        const dateIst =
          typeof body.dateIst === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dateIst.trim())
            ? body.dateIst.trim()
            : getIstTimeInfo(nowRef).dateIst;
        const modeRaw = String(body.mode || body.preset || '')
          .trim()
          .toUpperCase()
          .replace(/[\s-]+/g, '_');

        let preset = 'NORMAL_COLLEGE';
        let overrideMode = 'AUTO';
        let busyWindows = Array.isArray(body.busyWindows) ? body.busyWindows : undefined;
        const breakWindows = Array.isArray(body.breakWindows) ? body.breakWindows : undefined;

        if (modeRaw === 'HOLIDAY_FREE') {
          preset = 'HOLIDAY_FREE';
          overrideMode = 'FORCE_FREE';
        } else if (modeRaw === 'COLLEGE_QUIET') {
          preset = 'NORMAL_COLLEGE';
          overrideMode = 'FORCE_BUSY';
        } else if (modeRaw === 'DEEP_WORK') {
          preset = 'CUSTOM';
          overrideMode = 'FORCE_BUSY';
          if (!busyWindows || busyWindows.length === 0) {
            busyWindows = ['09:00-21:00'];
          }
        } else if (modeRaw === 'HALF_DAY') {
          preset = 'HALF_DAY';
          overrideMode = 'AUTO';
        } else if (modeRaw === 'CUSTOM') {
          preset = 'CUSTOM';
          overrideMode =
            body.overrideMode === 'FORCE_FREE' || body.overrideMode === 'FORCE_BUSY'
              ? body.overrideMode
              : 'AUTO';
        } else {
          // NORMAL_OFFICE / NORMAL_COLLEGE default
          preset = 'NORMAL_COLLEGE';
          overrideMode =
            body.overrideMode === 'FORCE_FREE' || body.overrideMode === 'FORCE_BUSY'
              ? body.overrideMode
              : 'AUTO';
        }

        const ownerSchedule = setOwnerDailySchedule(storage, {
          dateIst,
          preset,
          overrideMode,
          busyWindows,
          breakWindows,
          now: nowRef,
        });
        const ownerAvailability = evaluateOwnerAvailability(storage, nowRef);
        const shiftBoard = getOfficeShiftStatusBoard(storage, nowRef);

        broadcast('state_updated', {
          kind: 'owner_schedule',
          dateIst,
          mode: modeRaw || 'NORMAL_OFFICE',
          preset: ownerSchedule.preset,
          overrideMode: ownerSchedule.overrideMode,
        });

        sendJson(req, res, 200, {
          ok: true,
          mode: modeRaw || 'NORMAL_OFFICE',
          dateIst,
          ownerSchedule,
          ownerAvailability,
          shiftBoard,
        });
        return;
      }

      // POST /api/ved/call/trigger (Part 24 — Trigger / Evaluate Proactive Ved Call + SSE + Telegram Ring)
      if (req.method === 'POST' && pathname === '/api/ved/call/trigger') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const body = await readJsonBody(req);
        const nowRef =
          typeof body.nowIso === 'string' && !Number.isNaN(Date.parse(body.nowIso))
            ? new Date(body.nowIso)
            : new Date();

        const {
          evaluateDueVedCalls,
          formatExecutiveCallBrief,
          scheduleVedProactiveCall,
        } = await import('../agency/vedCallScheduler.ts');

        let ringingCall = null;
        const explicitTopic =
          typeof body.topicBrief === 'string' && body.topicBrief.trim()
            ? body.topicBrief.trim()
            : '';
        const isInstantTrigger =
          Boolean(explicitTopic) || body.instant === true || body.testRing === true;

        if (isInstantTrigger) {
          const callType =
            body.callType === 'MORNING_CHECKIN' ||
            body.callType === 'EXACT_CALLBACK' ||
            body.callType === 'URGENT_ALERT' ||
            body.callType === 'EOD_REPORT'
              ? body.callType
              : 'URGENT_ALERT';
          const fallbackBrief =
            body.language === 'en-IN'
              ? 'Boss, Ved is on the line with your live CorpOS brief. Approve, keep pending, or reject?'
              : 'बॉस, वेद लाईव्ह कॉलवर आहे — आजचे नवीन लीड्स आणि मंजुरी तपासायच्या का?';
          const { schedule: created } = scheduleVedProactiveCall(storage, {
            callType,
            scheduledTimeIst:
              typeof body.scheduledTimeIst === 'string' && body.scheduledTimeIst.trim()
                ? body.scheduledTimeIst.trim()
                : undefined,
            topicBrief: explicitTopic || fallbackBrief,
            now: nowRef,
          });
          if (storage.db && typeof storage.db.prepare === 'function') {
            storage.db
              .prepare(`UPDATE ved_call_schedules SET status = 'RINGING' WHERE id = ?`)
              .run(created.id);
          }
          ringingCall = { ...created, status: 'RINGING' };
        } else {
          const evalRes = await evaluateDueVedCalls(storage, { now: nowRef });
          ringingCall = evalRes.triggeredCall;
          if (!ringingCall) {
            sendJson(req, res, 200, {
              ok: true,
              ringing: false,
              blockedByQuietWindow: evalRes.blocked,
              reason: evalRes.blockReason,
              call: null,
            });
            return;
          }
        }

        const brief = formatExecutiveCallBrief(ringingCall.topicBrief).brief;
        const spokenLanguage =
          body.spokenLanguage === 'mr-IN' ||
          body.spokenLanguage === 'hi-IN' ||
          body.spokenLanguage === 'en-IN'
            ? body.spokenLanguage
            : /[\u0900-\u097F]/.test(brief)
              ? 'mr-IN'
              : 'en-IN';
        const ssePayload = {
          callId: ringingCall.id,
          callType: ringingCall.callType,
          scheduledTimeIst: ringingCall.scheduledTimeIst,
          scheduleDateIst: ringingCall.scheduleDateIst,
          callerName: 'Ved',
          callerRole: 'Chief of Staff',
          topicBrief: brief,
          spokenLanguage,
          status: ringingCall.status,
          ringingAt: nowRef.toISOString(),
        };

        broadcast('ved_incoming_call', ssePayload);

        let telegramNotified = false;
        if (
          body.notifyTelegram !== false &&
          (vedEnv.CORPOS_TELEGRAM_BOT_TOKEN || vedEnv.CORPOS_TELEGRAM_TOKEN) &&
          vedEnv.CORPOS_TELEGRAM_CHAT_ID
        ) {
          const { sendVedIncomingCallTelegramAlert } = await import(
            '../integrations/telegramBot.ts'
          );
          const tgRes = await sendVedIncomingCallTelegramAlert({
            call: ringingCall,
            env: vedEnv,
            fetchImpl: vedOpts.fetchImpl,
          });
          telegramNotified = tgRes.ok;
        }

        sendJson(req, res, 200, {
          ok: true,
          ringing: true,
          call: ringingCall,
          brief,
          spokenLanguage,
          telegramNotified,
          sseSubscribers: sseClients.size,
        });
        return;
      }

      // POST /api/ved/call/accept (Part 24 — Accept Incoming Ved Call -> 15s Brief TTS + Live Listening)
      if (req.method === 'POST' && pathname === '/api/ved/call/accept') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const body = await readJsonBody(req);
        const callId = String(body.callId || '').trim();
        if (!callId) {
          sendJson(req, res, 400, { error: 'callId is required.' });
          return;
        }
        const [
          { acceptVedCall, formatExecutiveCallBrief },
          { synthesizeVedSpeech },
          { redactVedSecrets },
        ] = await Promise.all([
          import('../agency/vedCallScheduler.ts'),
          import('../agency/vedVoice.ts'),
          import('../agency/vedAgent.ts'),
        ]);
        const acceptRes = acceptVedCall(storage, callId);
        if (!acceptRes.ok || !acceptRes.call) {
          sendJson(req, res, 404, { ok: false, error: `Call "${callId}" not found.` });
          return;
        }
        const brief = formatExecutiveCallBrief(acceptRes.replyText || acceptRes.call.topicBrief).brief;
        const spokenLanguage = acceptRes.spokenLanguage || (/[\u0900-\u097F]/.test(brief) ? 'mr-IN' : 'en-IN');
        const ttsRes = await synthesizeVedSpeech({
          text: brief,
          language: spokenLanguage,
          env: vedEnv,
          fetchImpl: vedOpts.fetchImpl,
          wsFactory: vedOpts.wsFactory,
          ttsSynthesizer: vedOpts.ttsSynthesizer,
        });

        broadcast('ved_call_answered', {
          callId: acceptRes.call.id,
          status: acceptRes.call.status,
        });

        sendJson(req, res, 200, {
          ok: true,
          call: acceptRes.call,
          replyText: redactVedSecrets(brief, vedEnv),
          spokenLanguage,
          provider: ttsRes.provider,
          voiceName: ttsRes.voiceName,
          voiceUsed: ttsRes.voiceUsed,
          audioBase64: ttsRes.audioBase64,
          mimeType: ttsRes.mimeType,
          audioMime: ttsRes.audioMime,
          fallbackToBrowserTts: ttsRes.fallbackToBrowserTts,
          openLiveListening: acceptRes.openLiveListening,
        });
        return;
      }

      // POST /api/ved/call/busy (Part 24 — Decline/Busy -> PENDING_CEO_CALLBACK, resurface next free IST slot)
      if (req.method === 'POST' && pathname === '/api/ved/call/busy') {
        const body = await readJsonBody(req);
        const callId = String(body.callId || '').trim();
        if (!callId) {
          sendJson(req, res, 400, { error: 'callId is required.' });
          return;
        }
        const nowRef =
          typeof body.nowIso === 'string' && !Number.isNaN(Date.parse(body.nowIso))
            ? new Date(body.nowIso)
            : new Date();
        const { deferVedCallAsBusy } = await import('../agency/vedCallScheduler.ts');
        const deferRes = deferVedCallAsBusy(storage, callId, {
          now: nowRef,
          nextCallTimeIst:
            typeof body.nextCallTimeIst === 'string' ? body.nextCallTimeIst : undefined,
        });
        if (!deferRes.ok || !deferRes.call) {
          sendJson(req, res, 404, { ok: false, error: `Call "${callId}" not found.` });
          return;
        }
        broadcast('ved_call_deferred', {
          callId: deferRes.call.id,
          status: deferRes.call.status,
          pendingStatus: deferRes.pendingStatus,
          nextCallTimeIst: deferRes.nextCallTimeIst,
        });
        sendJson(req, res, 200, {
          ok: true,
          pendingStatus: deferRes.pendingStatus,
          call: deferRes.call,
          nextCallTimeIst: deferRes.nextCallTimeIst,
          replyText: deferRes.replyText,
        });
        return;
      }

      // POST /api/ved/call/end (Part 24B — End Active Call + Log Outcome/Decision to SQLite)
      if (req.method === 'POST' && pathname === '/api/ved/call/end') {
        const vedOpts = options.vedOptions || {};
        const vedEnv = vedOpts.env || process.env;
        const body = await readJsonBody(req);
        const callId = String(body.callId || '').trim();
        if (!callId) {
          sendJson(req, res, 400, { error: 'callId is required.' });
          return;
        }
        const [{ completeVedCall, deferVedCallAsBusy }, { redactVedSecrets }] = await Promise.all([
          import('../agency/vedCallScheduler.ts'),
          import('../agency/vedAgent.ts'),
        ]);
        const rawDecision = String(body.decision || 'COMPLETED').trim().toUpperCase();
        const allowedDecisions = new Set(['APPROVE', 'PENDING', 'REJECT', 'COMPLETED']);
        const decision = allowedDecisions.has(rawDecision) ? rawDecision : 'COMPLETED';
        const durationSec =
          typeof body.durationSec === 'number' && Number.isFinite(body.durationSec) && body.durationSec >= 0
            ? Math.min(86400, Math.floor(body.durationSec))
            : 0;
        const note =
          typeof body.note === 'string' && body.note.trim()
            ? redactVedSecrets(body.note.trim().slice(0, 240), vedEnv)
            : '';

        let updatedCall = null;
        if (decision === 'PENDING') {
          const deferRes = deferVedCallAsBusy(storage, callId);
          if (!deferRes.ok || !deferRes.call) {
            sendJson(req, res, 404, { ok: false, error: `Call "${callId}" not found.` });
            return;
          }
          updatedCall = deferRes.call;
        } else {
          updatedCall = completeVedCall(storage, callId);
          if (!updatedCall) {
            sendJson(req, res, 404, { ok: false, error: `Call "${callId}" not found.` });
            return;
          }
        }

        await orchestrator.appendAudit({
          actorId: 'ops-chief-of-staff',
          eventType: 'VED_CALL_ENDED',
          targetId: callId,
          outcome: 'INFO',
          details: `Ved call ended (decision=${decision}, durationSec=${durationSec}${note ? `, note=${note}` : ''})`,
        });

        broadcast('ved_call_ended', {
          callId: updatedCall.id,
          status: updatedCall.status,
          decision,
          durationSec,
        });

        sendJson(req, res, 200, {
          ok: true,
          call: updatedCall,
          decision,
          durationSec,
        });
        return;
      }

      // GET /api/quota/status (Part 24 — Daily 70/30 Quota Governor Status)
      if (req.method === 'GET' && pathname === '/api/quota/status') {
        const { getDailyQuotaStatus } = await import('../agency/dailyQuotaGovernor.ts');
        const status = getDailyQuotaStatus(storage);
        sendJson(req, res, 200, {
          ok: true,
          quota: status,
        });
        return;
      }

      sendJson(req, res, 404, { error: `Unknown endpoint: ${req.method} ${pathname}` });
    } catch (err) {
      const status = err && typeof err.statusCode === 'number' ? err.statusCode : 400;
      sendJson(req, res, status, {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  const start = () =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => {
        server.off('error', reject);
        const addr = server.address();
        const boundPort = typeof addr === 'object' && addr ? addr.port : port;
        resolve({ host, port: boundPort, ownerToken });
      });
    });

  const stop = () =>
    new Promise((resolve) => {
      clearInterval(heartbeatTimer);
      for (const client of sseClients) {
        try {
          client.end();
        } catch {
          // ignore
        }
      }
      sseClients.clear();
      server.close(() => resolve());
    });

  return {
    server,
    host,
    port,
    ownerToken,
    start,
    stop,
    broadcast,
  };
}
