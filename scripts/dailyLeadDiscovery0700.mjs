import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const TARGET_FRESH_LEADS = 15;

const CITIES = [
  'Pune',
  'Nashik',
  'Kolhapur',
  'Nagpur',
  'Thane',
  'Chhatrapati Sambhajinagar',
  'Solapur',
  'Sangli',
  'Navi Mumbai',
  'Amravati',
  'Ahmednagar',
  'Jalgaon',
];

const CATEGORIES = [
  'solar panel installer',
  'interior designer',
  'modular kitchen showroom',
  'dental implant clinic',
  'skin hair clinic',
  'eye hospital lasik',
  'cnc machine shop midc',
  'industrial manufacturer',
  'chartered accountant ca firm',
  'coaching classes jee neet',
  'real estate builder',
  'tiles granite showroom',
  'car detailing auto repair',
  'architecture firm',
  'wedding event planner',
];

function countFreshUnsentLeads() {
  try {
    const db = new DatabaseSync(path.join(process.cwd(), '.corpos', 'corpos.sqlite'));
    const row = db
      .prepare(
        "SELECT COUNT(*) as c FROM crm_leads WHERE COALESCE(notes,'') NOT LIKE '%WA_DIGEST_SENT%' AND COALESCE(notes,'') NOT LIKE '%AUTO_FILTERED%'"
      )
      .get();
    db.close();
    return Number(row?.c || 0);
  } catch {
    return 0;
  }
}

async function notifyTelegram(text) {
  const token = String(process.env.CORPOS_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.CORPOS_TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    // ignore
  }
}

async function main() {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const dayIndex = Math.floor(istNow.getTime() / (24 * 60 * 60 * 1000));
  const startFresh = countFreshUnsentLeads();
  const discoveredCategories = [];

  for (let i = 0; i < CATEGORIES.length; i++) {
    const currentFresh = countFreshUnsentLeads();
    if (currentFresh >= TARGET_FRESH_LEADS) break;
    const city = CITIES[(dayIndex + i) % CITIES.length];
    const category = CATEGORIES[i];
    try {
      execFileSync(
        process.execPath,
        ['--env-file=.env', path.join(process.cwd(), 'cli.mjs'), 'agency', 'discover', city, category],
        { cwd: process.cwd(), timeout: 45000, stdio: 'pipe' }
      );
      discoveredCategories.push(`${category} (${city})`);
    } catch {
      // continue to next category if one lookup fails
    }
    await new Promise((r) => setTimeout(r, 1200));
  }

  const endFresh = countFreshUnsentLeads();
  const added = Math.max(0, endFresh - startFresh);
  const summary = `🌅 Morning Diverse Lead Discovery (07:05 IST): +${added} new leads added | Total fresh ready: ${endFresh}/${TARGET_FRESH_LEADS} (for 09:30 / 13:10 / 18:30 WhatsApp batches)`;
  console.log(summary);
  await notifyTelegram(summary);
}

main().catch((err) => {
  console.error('[dailyLeadDiscovery0700] Error:', err?.message || err);
  process.exit(1);
});
