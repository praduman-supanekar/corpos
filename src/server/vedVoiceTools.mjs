import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 256_000) raw = raw.slice(0, 256_000);
    });
    req.on('end', () => {
      try {
        resolve(raw.trim() ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function queryCrm(rootDir, queryText = '') {
  const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
  if (!fs.existsSync(dbPath)) {
    return { dealsTotal: 0, leadsTotal: 0, deals: [], leads: [] };
  }
  const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
  try {
    const tables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => String(r.name))
    );
    const readTable = (table) => {
      if (!tables.has(table)) return { total: 0, items: [] };
      const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => String(c.name));
      const nameCol = ['client_name', 'business_name', 'name', 'company_name'].find((c) => cols.includes(c));
      const stateCol = ['stage', 'status'].find((c) => cols.includes(c));
      const nicheCol = ['niche', 'category', 'service_id'].find((c) => cols.includes(c));
      const total = Number(db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get()?.cnt || 0);
      if (!nameCol || total === 0) return { total, items: [] };
      const parts = [`${nameCol} AS name`];
      if (stateCol) parts.push(`${stateCol} AS status`);
      if (nicheCol) parts.push(`${nicheCol} AS niche`);
      const rows = db.prepare(`SELECT ${parts.join(', ')} FROM ${table} ORDER BY rowid DESC LIMIT 30`).all();
      const q = String(queryText || '').trim().toLowerCase();
      const filtered = q
        ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
        : rows;
      return { total, items: filtered.slice(0, 15) };
    };
    const d = readTable('agency_deals');
    const l = readTable('crm_leads');
    return { dealsTotal: d.total, leadsTotal: l.total, deals: d.items, leads: l.items };
  } finally {
    db.close();
  }
}

function buildDailySummary(rootDir) {
  const crm = queryCrm(rootDir, '');
  const demosDir = path.join(rootDir, 'public', 'demos');
  const demoCount = fs.existsSync(demosDir)
    ? fs.readdirSync(demosDir).filter((f) => f.endsWith('.html')).length
    : 0;

  let commitsRaw = '';
  try {
    commitsRaw = execSync('git log --since="00:00:00" --format="• %h %s" -n 12', {
      cwd: rootDir,
      encoding: 'utf8',
    }).trim();
  } catch {}
  if (!commitsRaw) {
    try {
      commitsRaw = execSync('git log -n 8 --format="• %h %s"', {
        cwd: rootDir,
        encoding: 'utf8',
      }).trim();
    } catch {
      commitsRaw = '• No git history found';
    }
  }

  const readJsonCount = (relPath) => {
    const p = path.join(rootDir, relPath);
    if (!fs.existsSync(p)) return [];
    try {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const drafts = readJsonCount('.corpos/ved-email-drafts.json');
  const reminders = readJsonCount('.corpos/ved-reminders.json');
  const remLines = reminders
    .slice(0, 3)
    .map((r) => `• ${r.title} (${r.when || 'today'})`)
    .join('\n');

  const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return [
    `📋 CorpOS Daily Work Summary (Aarav CEO)`,
    `• Time (IST): ${istTime}`,
    `• Team: 42 Agents across 12 Departments (Online)`,
    `• CRM: ${crm.dealsTotal} Active Deals | ${crm.leadsTotal} Leads | ${demoCount} Live Demos`,
    `• Pending Email Drafts: ${drafts.length} | Saved Reminders: ${reminders.length}`,
    '',
    `🛠️ Today's Completed Builds & Tasks:`,
    commitsRaw,
    remLines ? `\n⏰ Recent Reminders:\n${remLines}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function sendOwnerTelegramMessage(text) {
  const token = (process.env.CORPOS_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.CORPOS_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) {
    return { ok: false, error: 'Telegram bot token or owner chat_id not configured in .env' };
  }
  const safeText = String(text || '').trim().slice(0, 3900);
  if (!safeText) return { ok: false, error: 'Empty Telegram message' };
  const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: safeText }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    return { ok: false, error: data.description || `Telegram HTTP ${resp.status}` };
  }
  return { ok: true, messageId: data.result?.message_id || null };
}

export async function handleVedVoiceToolRequest(req, res, rootDir = process.cwd()) {
  const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = urlObj.pathname;
  if (!pathname.startsWith('/api/ved/tool/')) return false;

  const remote = String(req.socket?.remoteAddress || '');
  const isLoopback = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
  if (!isLoopback) {
    sendJson(res, 403, { ok: false, error: 'Loopback only' });
    return true;
  }

  const body = req.method === 'POST' ? await readJsonBody(req) : {};

  try {
    if (pathname === '/api/ved/tool/telegram') {
      let msg = String(body.message || '').trim();
      const lowerMsg = msg.toLowerCase();
      const wantDaily =
        Boolean(body.includeDailySummary) ||
        /summary|daily|today|task|work|update|report|दिवसभर|आज|काम|समरी|टास्क|रिपोर्ट/.test(lowerMsg);
      const wantStatus =
        Boolean(body.includeAgencyStatus) || /status|health|स्टेटस|हेल्थ/.test(lowerMsg);
      const wantCrm =
        Boolean(body.includeCrmSummary) || /list|client|lead|लिस्ट|क्लायंट|लीड/.test(lowerMsg);

      const isRoutedStub = /^Aarav \(CEO\) Task Routed/i.test(msg);
      const sections = [];
      if (msg && !(isRoutedStub && (wantDaily || wantStatus || wantCrm))) {
        sections.push(msg);
      }
      if (wantDaily) {
        sections.push(buildDailySummary(rootDir));
      }
      if (wantStatus) {
        const crmS = queryCrm(rootDir, '');
        const demosDir = path.join(rootDir, 'public', 'demos');
        const demoCount = fs.existsSync(demosDir)
          ? fs.readdirSync(demosDir).filter((f) => f.endsWith('.html')).length
          : 0;
        let lastCommit = 'unknown';
        try {
          lastCommit = execSync('git log -n 1 --oneline', { cwd: rootDir, encoding: 'utf8' }).trim();
        } catch {}
        sections.push(
          `🟢 CorpOS Agency Status & Health\n• Agents: 42 across 12 departments (Online)\n• Active Deals: ${crmS.dealsTotal} | CRM Leads: ${crmS.leadsTotal}\n• Live Demos: ${demoCount} HTML files\n• Latest Build: ${lastCommit}\n• Time (IST): ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
        );
      }
      if (wantCrm) {
        const crm = queryCrm(rootDir, body.query || '');
        const dealLines = crm.deals.map((d, i) => `${i + 1}. ${d.name} (${d.status || 'active'})`).join('\n') || 'None';
        const leadLines = crm.leads.map((l, i) => `${i + 1}. ${l.name} (${l.status || 'lead'})`).join('\n') || 'None';
        sections.push(
          `📊 CorpOS Live CRM Report\n• Active Deals: ${crm.dealsTotal}\n${dealLines}\n\n• CRM Leads: ${crm.leadsTotal}\n${leadLines}`
        );
      }

      const finalMsg = sections.join('\n\n') || msg || 'CorpOS Update';
      const tg = await sendOwnerTelegramMessage(`🎙️ Ved (via Aarav CEO):\n${finalMsg}`);
      sendJson(res, tg.ok ? 200 : 500, tg);
      return true;
    }

    if (pathname === '/api/ved/tool/crm') {
      const crm = queryCrm(rootDir, body.query || '');
      sendJson(res, 200, { ok: true, ...crm });
      return true;
    }

    if (pathname === '/api/ved/tool/email-draft') {
      const draftsPath = path.join(rootDir, '.corpos', 'ved-email-drafts.json');
      fs.mkdirSync(path.dirname(draftsPath), { recursive: true });
      const prev = fs.existsSync(draftsPath) ? JSON.parse(fs.readFileSync(draftsPath, 'utf8') || '[]') : [];
      const draft = {
        id: `draft_${Date.now()}`,
        to: String(body.to || 'praduman.studio@gmail.com'),
        subject: String(body.subject || 'CorpOS Update'),
        body: String(body.body || ''),
        status: 'PENDING_FOUNDER_APPROVAL',
        createdAt: new Date().toISOString(),
      };
      prev.unshift(draft);
      fs.writeFileSync(draftsPath, JSON.stringify(prev.slice(0, 50), null, 2), 'utf8');
      const tg = await sendOwnerTelegramMessage(
        `📧 New Email Draft (Pending Approval)\nTo: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.body.slice(0, 1200)}`
      );
      sendJson(res, 200, { ok: true, draft, telegramNotified: tg.ok });
      return true;
    }

    if (pathname === '/api/ved/tool/status') {
      const crm = queryCrm(rootDir, '');
      const demosDir = path.join(rootDir, 'public', 'demos');
      const demoCount = fs.existsSync(demosDir)
        ? fs.readdirSync(demosDir).filter((f) => f.endsWith('.html')).length
        : 0;
      let lastCommit = 'unknown';
      try {
        lastCommit = execSync('git log -n 1 --oneline', { cwd: rootDir, encoding: 'utf8' }).trim();
      } catch {}
      sendJson(res, 200, {
        ok: true,
        agents: 42,
        departments: 12,
        dealsTotal: crm.dealsTotal,
        leadsTotal: crm.leadsTotal,
        demoFiles: demoCount,
        lastCommit,
        serverTimeIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      });
      return true;
    }

    if (pathname === '/api/ved/tool/schedule') {
      const remPath = path.join(rootDir, '.corpos', 'ved-reminders.json');
      fs.mkdirSync(path.dirname(remPath), { recursive: true });
      const prev = fs.existsSync(remPath) ? JSON.parse(fs.readFileSync(remPath, 'utf8') || '[]') : [];
      const entry = {
        id: `rem_${Date.now()}`,
        title: String(body.title || body.note || 'Founder Reminder'),
        when: String(body.when || 'today'),
        mode: String(body.mode || 'REMINDER'),
        createdAt: new Date().toISOString(),
      };
      prev.unshift(entry);
      fs.writeFileSync(remPath, JSON.stringify(prev.slice(0, 50), null, 2), 'utf8');
      const tg = await sendOwnerTelegramMessage(
        `⏰ Ved Reminder Saved:\n${entry.title}\nWhen: ${entry.when} (${entry.mode})`
      );
      sendJson(res, 200, { ok: true, entry, telegramNotified: tg.ok });
      return true;
    }

    sendJson(res, 404, { ok: false, error: `Unknown Ved tool route: ${pathname}` });
    return true;
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
    return true;
  }
}
