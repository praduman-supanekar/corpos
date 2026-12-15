import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

import { DatabaseSync } from 'node:sqlite';

function readLiveCrmSnapshot(rootDir) {
  try {
    const dbPath = path.join(rootDir, '.corpos', 'corpos.sqlite');
    if (!fs.existsSync(dbPath)) {
      return 'VERIFIED SQLITE CRM DATA: 0 active deals, 0 saved leads (database not initialized yet).';
    }
    const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
    try {
      const tables = new Set(
        db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => String(r.name))
      );
      const readRows = (table) => {
        if (!tables.has(table)) const crmLine = readLiveCrmSnapshot(rootDir);
  summaryText = crmLine + ' ' + summaryText;
  return { total: 0, items: [] };
        const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => String(c.name));
        const nameCol = ['client_name', 'business_name', 'name', 'company_name'].find((c) => cols.includes(c));
        const stateCol = ['stage', 'status'].find((c) => cols.includes(c));
        const totalRow = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get();
        const total = Number(totalRow?.cnt || 0);
        if (!nameCol || total === 0) return { total, items: [] };
        const sel = stateCol ? `${nameCol} AS n, ${stateCol} AS s` : `${nameCol} AS n`;
        const rows = db.prepare(`SELECT ${sel} FROM ${table} ORDER BY rowid DESC LIMIT 15`).all();
        const items = rows
          .map((r) => (r.s ? `${r.n} (${r.s})` : String(r.n || '').trim()))
          .filter(Boolean);
        return { total, items };
      };
      const deals = readRows('agency_deals');
      const leads = readRows('crm_leads');
      const dealsStr = deals.items.length ? deals.items.join(', ') : 'none';
      const leadsStr = leads.items.length ? leads.items.join(', ') : 'none';
      return `VERIFIED SQLITE CRM DATA: Active Deals=${deals.total} [${dealsStr}] | CRM Leads=${leads.total} [${leadsStr}].`;
    } finally {
      db.close();
    }
  } catch (err) {
    return `VERIFIED SQLITE CRM DATA: unavailable (${err instanceof Error ? err.message : 'read error'}).`;
  }
}

export const VED_DEPARTMENT_ROUTING = [
  'Website Design / Stitch / Demos -> Aarav (CEO) assigns Product & Engineering: Aditi (UX), Meera (Copy), Devansh (Frontend), Rohan (Dev), Zoya (QA Critic)',
  'Email / Client Outreach / Proposals / Leads -> Aarav (CEO) assigns Sales: Rajesh (Sales Dir), Meera (Outreach), Priya (Onboarding), Kabir (Follow-Up), Raghav (Prospector), Kavya (Auditor)',
  'SEO / Marketing / Content -> Aarav (CEO) assigns Marketing: Anjali (Marketing), Kunal (SEO), Sana (Content)',
  'Code / Bugs / CI / DevOps -> Aarav (CEO) assigns Engineering: Karan (CTO), Rohan (Dev), Isha (QA), Sameer (DevOps)',
  'Security / Secrets / OWASP -> Aarav (CEO) assigns Cybersecurity: Vikram (CISO), Arjun (AppSec)',
  'Budget / Quota / Billing -> Aarav (CEO) assigns Finance: Nikhil (CFO), Tara (CostOpt)',
  'Research / Feasibility -> Aarav (CEO) assigns R&D: Diya (R&D), Omkar (Feasibility)',
  'Ops / Backup / Auth / Telegram -> Aarav (CEO) assigns Operations: Neha (COO), Devika (Continuity), Vikrant (Telegram), Aryan (Auth Keeper)',
  'Legal / Privacy / Policy -> Aarav (CEO) assigns Legal: Meenakshi (Legal), Varun (Privacy), Shruti (Policy)',
  'Analytics / Reports / SQL -> Aarav (CEO) assigns Data & BI: Harsh (CDO), Naina (BI Analyst), Yash (DataQA)',
];

function safeExec(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, encoding: 'utf8', timeout: 2500, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function buildVedLiveContext(rootDir = process.cwd()) {
  const statePath = path.join(rootDir, 'output', 'stitch-state.json');
  let stitchDemos = [];
  let stitchUpdatedAt = null;
  if (fs.existsSync(statePath)) {
    try {
      const st = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      stitchUpdatedAt = st.updatedAt || null;
      stitchDemos = Object.values(st.demos || {}).map((d) => ({
        slug: d.slug,
        status: d.status || 'UNKNOWN',
        keyLabel: d.keyLabel || 'n/a',
        refinements: d.refinements || 0,
        updatedAt: d.updatedAt || null,
      }));
    } catch {}
  }

  const demosDir = path.join(rootDir, 'public', 'demos');
  const demoFiles = [];
  if (fs.existsSync(demosDir)) {
    for (const f of fs.readdirSync(demosDir).filter((x) => x.endsWith('.html')).sort()) {
      const stat = fs.statSync(path.join(demosDir, f));
      demoFiles.push({
        file: f,
        kb: Number((stat.size / 1024).toFixed(1)),
        updatedAt: stat.mtime.toISOString(),
      });
    }
  }

  const skillsDir = path.join(rootDir, 'skills');
  const skills = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir).filter((x) => !x.startsWith('.'))
    : [];
  const stitchPackDir = path.join(skillsDir, 'stitch-pack');
  const stitchPacks = fs.existsSync(stitchPackDir)
    ? fs.readdirSync(stitchPackDir).filter((x) => !x.startsWith('.'))
    : [];

  const recentCommits = safeExec('git log --oneline -n 5', rootDir).split('\n').filter(Boolean);
  const gitDirty = safeExec('git status --short', rootDir).split('\n').filter(Boolean).slice(0, 12);

  const builtCount = stitchDemos.filter((d) => d.status === 'BUILT' || d.status === 'PASSED').length;
  const failedCount = stitchDemos.filter((d) => d.status === 'FAILED').length;

  let summaryText = [
    'CORPOS LIVE WORKSPACE SNAPSHOT & EXECUTIVE CHAIN OF COMMAND:',
    'Company: CorpOS (42 autonomous agents across 12 departments, Pune India, ₹0/month, email-only praduman.studio@gmail.com).',
    'Main Agency Site: public/agency.html (NEVER modify directly when updating demos; 6 live preview links point to public/demos/*.html).',
    `Stitch 6-Demo Builder Status (updated ${stitchUpdatedAt || 'never'}): built=${builtCount}/6, failed=${failedCount}/6.`,
    stitchDemos.length
      ? 'Demos: ' + stitchDemos.map((d) => `${d.slug}=${d.status}`).join(', ')
      : 'Demos: No stitch-state.json entries yet.',
    'public/demos files: ' + (demoFiles.map((f) => `${f.file} (${f.kb}KB)`).join(', ') || 'none'),
    `Installed Skills: ${skills.join(', ') || 'none'} | Stitch Packs: ${stitchPacks.join(', ') || 'none'}.`,
    'Recent Git Commits: ' + (recentCommits.slice(0, 3).join(' | ') || 'unavailable'),
    'Modified Local Files: ' + (gitDirty.length ? gitDirty.join(', ') : 'clean working tree'),
    'STRICT PERMISSION & COMMAND CHAIN:',
    '1. CODE & REPO: Strictly READ-ONLY. Never claim you directly edited code, deleted files, or pushed to GitHub — inspect and suggest exact commands instead.',
    '2. FOUNDER-ONLY DELEGATION VIA AARAV (CEO AGENT): Never dispatch agents on casual questions. ONLY when the founder explicitly commands a task (e.g. "वेबसाईट डिझाइन कर", "ईमेल पाठवायला सांग", "काम दे"), pass the brief immediately to Aarav (CEO Agent) who routes it to the exact department & verified specialists below, report the exact assignment clearly, and keep external emails/irreversible actions gated behind Founder confirmation:',
    ...VED_DEPARTMENT_ROUTING.map((r) => '   - ' + r),
    '3. MARATHI VOICE INTENT: When founder casually says "website", "वेबसाईट", "stitch", "स्पीच", "demo", "प्रिव्ह्यू", "कुठपर्यंत आलंय", map it immediately to the live Stitch 6-demo builder, public/demos/*.html, skills/stitch-pack, and 42 CorpOS agents above. Reply naturally in Marathi/Marathinglish.',
  ].join('\n');

  return {
    ok: true,
    readOnlyCode: true,
    delegationChain: 'Founder -> Ved (Chief-of-Staff) -> Aarav (CEO Agent) -> Department Agents',
    generatedAt: new Date().toISOString(),
    stitch: { updatedAt: stitchUpdatedAt, builtCount, failedCount, demos: stitchDemos },
    demoFiles,
    skills: { root: skills, stitchPacks },
    git: { recentCommits, dirtyFiles: gitDirty },
    routing: VED_DEPARTMENT_ROUTING,
    summaryText,
  };
}
