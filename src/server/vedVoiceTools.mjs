import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

function applyVedCorsHeaders(req, res) {
  const origin = String(req?.headers?.origin || '').trim();
  if (
    origin &&
    (origin === 'https://praduman-supanekar.github.io' ||
      origin === 'https://pancham2008.github.io' ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  }
}

function readJsonArraySafe(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonAtomicSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

function sendJson(res, status, payload, req = null) {
  if (req) applyVedCorsHeaders(req, res);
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
  db.exec('PRAGMA busy_timeout = 5000;');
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
      const q = String(queryText || '').trim().toLowerCase();
      if (q) {
        const likeVal = `%${q}%`;
        const searchCols = [nameCol, stateCol, nicheCol].filter(Boolean);
        const whereClause = searchCols.map((c) => `LOWER(COALESCE(${c}, '')) LIKE ?`).join(' OR ');
        const rows = db
          .prepare(`SELECT ${parts.join(', ')} FROM ${table} WHERE ${whereClause} ORDER BY rowid DESC LIMIT 15`)
          .all(...searchCols.map(() => likeVal));
        return { total, items: rows };
      }
      const rows = db.prepare(`SELECT ${parts.join(', ')} FROM ${table} ORDER BY rowid DESC LIMIT 15`).all();
      return { total, items: rows };
    };
    const d = readTable('agency_deals');
    const l = readTable('crm_leads');
    return { dealsTotal: d.total, leadsTotal: l.total, deals: d.items, leads: l.items };
  } finally {
    db.close();
  }
}

async function rewriteSimpleMarathinglish(rawFacts, userAsk = '') {
  const apiKey = (process.env.CORPOS_GEMINI_KEY || process.env.GEMINI_API_KEY || process.env.CORPOS_GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  const prompt = [
    'You are Ved (Chief-of-Staff) writing a short Telegram update for Founder Boss (Praduman).',
    'Rewrite the raw technical facts below into VERY SHORT, SIMPLE, everyday Maharashtra Marathinglish (Marathi + simple English words).',
    'Rules:',
    '- NO git commit hashes, NO file paths, NO technical jargon.',
    '- Use clean sections: ✅ झालेलं / Pass, ⚠️ बाकी / Failed (say "काहीही फेल नाही — सगळं OK!" if none), and 📊 थोडक्यात स्थिती.',
    '- Keep total message under 8-10 short bullet lines so Boss can read it in 5 seconds.',
    '- Stick strictly to the given facts; never invent numbers or tasks.',
    userAsk ? `Boss asked: ${userAsk}` : '',
    '',
    'RAW FACTS:',
    rawFacts,
  ].join('\n');

  const envModel = String(process.env.CORPOS_GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9._-]/g, '');
  const geminiModels = Array.from(
    new Set([
      ...(envModel && envModel !== 'gemini-2.5-flash' ? [envModel] : []),
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
    ]),
  );
  for (const model of geminiModels) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.25, maxOutputTokens: 700 },
          }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}));
        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
        if (text) return text;
      }
      if (![404, 429, 500, 502, 503, 504].includes(resp.status)) break;
    } catch {
      // try next weaker Gemini model
    }
  }
  return null;
}

function collectRawDailyFacts(rootDir) {
  const crm = queryCrm(rootDir, '');
  const demosDir = path.join(rootDir, 'public', 'demos');
  const demoCount = fs.existsSync(demosDir)
    ? fs.readdirSync(demosDir).filter((f) => f.endsWith('.html')).length
    : 0;

  let commitsRaw = '';
  try {
    commitsRaw = execSync('git log --since="00:00:00" --format="- %s" -n 10', {
      cwd: rootDir,
      encoding: 'utf8',
    }).trim();
  } catch {}
  if (!commitsRaw) {
    try {
      commitsRaw = execSync('git log -n 6 --format="- %s"', {
        cwd: rootDir,
        encoding: 'utf8',
      }).trim();
    } catch {
      commitsRaw = '- No recent builds';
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
  const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  let agentStatusLine = 'Agents: 42 across 12 departments';
  let failedLine = 'Failed/DLQ Tasks: 0';
  try {
    const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
    if (fs.existsSync(dbPath)) {
      const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
      db.exec('PRAGMA busy_timeout = 5000;');
      try {
        const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => String(r.name)));
        if (tables.has('agents')) {
          const totalAgents = Number(db.prepare('SELECT COUNT(*) AS c FROM agents').get()?.c || 0);
          const activeAgents = Number(db.prepare("SELECT COUNT(*) AS c FROM agents WHERE status = 'ACTIVE'").get()?.c || 0);
          const pausedOrQ = totalAgents - activeAgents;
          agentStatusLine = `Agents: ${activeAgents}/${totalAgents} Active${pausedOrQ > 0 ? ` (${pausedOrQ} Paused/Quarantined)` : ' (All Online)'}`;
        }
        if (tables.has('dead_letter_queue')) {
          const dlqOpen = Number(db.prepare("SELECT COUNT(*) AS c FROM dead_letter_queue WHERE status != 'RESOLVED'").get()?.c || 0);
          failedLine = dlqOpen > 0 ? `Failed/DLQ Tasks: ${dlqOpen} open item(s) need attention` : 'Failed/DLQ Tasks: 0 (healthy)';
        }
      } finally {
        db.close();
      }
    }
  } catch {}
  return [
    `Time (IST): ${istTime}`,
    agentStatusLine,
    `CRM: ${crm.dealsTotal} Active Deals, ${crm.leadsTotal} Leads, ${demoCount} Live Demos`,
    `Pending Email Drafts: ${drafts.length}, Saved Reminders: ${reminders.length}`,
    failedLine,
    `Completed Today:\n${commitsRaw}`,
  ].join('\n');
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
    signal: AbortSignal.timeout(15000),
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
    sendJson(res, 403, { ok: false, error: 'Loopback only' }, req);
    return true;
  }

  const body = req.method === 'POST' ? await readJsonBody(req) : {};

  try {
    if (pathname === '/api/ved/tool/telegram') {
      const msg = String(body.message || '').trim();
      const lowerMsg = msg.toLowerCase();
      const wantDaily =
        Boolean(body.includeDailySummary) ||
        /summary|daily|today|task|work|update|report|pass|fail|दिवसभर|आज|काम|समरी|टास्क|रिपोर्ट|पास|फेल/.test(lowerMsg);
      const wantStatus =
        Boolean(body.includeAgencyStatus) || /status|health|स्टेटस|हेल्थ/.test(lowerMsg);
      const wantCrm =
        Boolean(body.includeCrmSummary) || (!wantDaily && /crm|client|lead|क्लायंट|लीड/.test(lowerMsg)) || /client list|lead list|crm report|क्लायंट लिस्ट|लीड लिस्ट/.test(lowerMsg);

      let finalMsg = msg || 'CorpOS Update';

      if (wantDaily || wantStatus) {
        const rawFacts = collectRawDailyFacts(rootDir);
        const smartText = await rewriteSimpleMarathinglish(rawFacts, msg);
        finalMsg = smartText || rawFacts;
      }

      if (wantCrm) {
        const crm = queryCrm(rootDir, body.query || '');
        const leadLines = crm.leads.slice(0, 10).map((l, i) => `${i + 1}. ${l.name} (${l.status || 'lead'})`).join('\n') || 'कोणी नाही';
        const crmBlock = `📊 CRM Leads (${crm.leadsTotal}) | Active Deals (${crm.dealsTotal}):\n${leadLines}`;
        finalMsg = (wantDaily || wantStatus) ? `${finalMsg}\n\n${crmBlock}` : crmBlock;
      }

      const tg = await sendOwnerTelegramMessage(`🎙️ Ved (CorpOS):\n${finalMsg}`);
      sendJson(res, tg.ok ? 200 : 500, tg, req);
      return true;
    }

    if (pathname === '/api/ved/tool/crm') {
      const crm = queryCrm(rootDir, body.query || '');
      sendJson(res, 200, { ok: true, ...crm }, req);
      return true;
    }

    if (pathname === '/api/ved/tool/email-draft') {
      const draftsPath = path.join(rootDir, '.corpos', 'ved-email-drafts.json');
      fs.mkdirSync(path.dirname(draftsPath), { recursive: true });
      const prev = readJsonArraySafe(draftsPath);
      const draft = {
        id: `draft_${Date.now()}`,
        to: String(body.to || 'praduman.studio@gmail.com'),
        subject: String(body.subject || 'CorpOS Update'),
        body: String(body.body || ''),
        status: 'PENDING_FOUNDER_APPROVAL',
        createdAt: new Date().toISOString(),
      };
      prev.unshift(draft);
      writeJsonAtomicSafe(draftsPath, prev.slice(0, 50));
      const tg = await sendOwnerTelegramMessage(
        `📧 नवीन Email Draft (Approval साठी):\nTo: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.body.slice(0, 1200)}`
      );
      sendJson(res, 200, { ok: true, draft, telegramNotified: tg.ok }, req);
      return true;
    }

    if (pathname === '/api/ved/tool/status') {
      const rawFacts = collectRawDailyFacts(rootDir);
      const crm = queryCrm(rootDir, '');
      sendJson(res, 200, {
        ok: true,
        agents: 42,
        departments: 12,
        dealsTotal: crm.dealsTotal,
        leadsTotal: crm.leadsTotal,
        summary: rawFacts,
        serverTimeIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      });
      return true;
    }

    if (pathname === '/api/ved/tool/boss-command') {
      const { executeVedBossAction, isVedBossAction } = await import('../agency/vedBossRouter.ts');
      const action = isVedBossAction(String(body.action || '')) ? String(body.action) : 'boss_dispatch';
      const result = await executeVedBossAction({
        action,
        params: (body.params && typeof body.params === 'object') ? body.params : body,
        rawCommand: String(body.instruction || body.command || body.message || ''),
        rootDir,
      });
      sendJson(res, result.ok ? 200 : 400, result, req);
      return true;
    }

    if (pathname === '/api/ved/tool/schedule') {
      const remPath = path.join(rootDir, '.corpos', 'ved-reminders.json');
      fs.mkdirSync(path.dirname(remPath), { recursive: true });
      const prev = readJsonArraySafe(remPath);
      const entry = {
        id: `rem_${Date.now()}`,
        title: String(body.title || body.note || 'Founder Reminder'),
        when: String(body.when || 'today'),
        mode: String(body.mode || 'REMINDER'),
        createdAt: new Date().toISOString(),
      };
      prev.unshift(entry);
      writeJsonAtomicSafe(remPath, prev.slice(0, 50));
      const tg = await sendOwnerTelegramMessage(
        `⏰ रिमाइंडर सेव्ह झाला:\n${entry.title}\nकधी: ${entry.when}`
      );
      sendJson(res, 200, { ok: true, entry, telegramNotified: tg.ok }, req);
      return true;
    }

    sendJson(res, 404, { ok: false, error: `Unknown Ved tool route: ${pathname}` }, req);
    return true;
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
    return true;
  }
}
