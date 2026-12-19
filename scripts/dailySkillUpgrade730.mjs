#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const GH = 'https:' + '//github.com/';
const sched = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'skills', 'department-vaults', 'weekly-730am-schedule.json'), 'utf8'));
const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const slot = sched.days.find((d) => d.day === dayNames[ist.getUTCDay()]) || sched.days[0];

console.log(`[7:30 AM IST Skill Upgrade] Today: ${slot.day} -> ${slot.focus}`);
const TMP = path.join(os.tmpdir(), 'corpos-daily-730-' + Date.now());
fs.mkdirSync(TMP, { recursive: true });
const vaultPath = path.join(process.cwd(), slot.vaultFile);
const vault = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
const existing = Array.isArray(vault.githubSources) ? vault.githubSources : [];

for (const repo of slot.repos) {
  const dest = path.join(TMP, repo.replace('/', '__'));
  try {
    execFileSync('git', ['clone', '--depth', '1', '--quiet', `${GH}${repo}.git`, dest], { stdio: 'inherit', timeout: 45000 });
    let txt = '';
    for (const f of ['SKILL.md', 'README.md']) {
      const fp = path.join(dest, f);
      if (fs.existsSync(fp)) txt += '\n' + fs.readFileSync(fp, 'utf8').slice(0, 10000);
    }
    const rules = txt.split(/\r?\n/)
      .map((l) => l.replace(/^[-*#>\d.\s]+/, '').replace(/\*\*/g, '').trim())
      .filter((l) => l.length >= 28 && l.length <= 170 && !l.startsWith('http') && !l.startsWith('![') && !l.includes('```'))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 6);
    const idx = existing.findIndex((x) => x.repo === repo);
    const rec = { repo, syncedAt: new Date().toISOString(), rules };
    if (idx >= 0) existing[idx] = rec; else existing.push(rec);
    console.log(`  -> Refreshed ${rules.length} rules from ${repo}`);
  } catch (err) {
    console.warn(`  -> Skipped ${repo}: ${err.message}`);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
}

fs.rmSync(TMP, { recursive: true, force: true });
vault.githubSources = existing;
vault.updatedAt = new Date().toISOString();
const tmpVault = `${vaultPath}.tmp.${process.pid}`;
fs.writeFileSync(tmpVault, JSON.stringify(vault, null, 2), 'utf8');
fs.renameSync(tmpVault, vaultPath);
console.log(`DAILY_730_UPGRADE_DONE: ${slot.day} (${slot.focus})`);
