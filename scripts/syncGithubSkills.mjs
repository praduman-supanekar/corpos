#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const VAULT_PATH = path.join(process.cwd(), 'skills', 'design-motion-vault', 'vault.json');
const TMP_BASE = path.join(os.tmpdir(), 'corpos-gh-sync-' + Date.now());

const REPOS = [
  { name: 'nextlevelbuilder/ui-ux-pro-max-skill', url: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git', topic: 'UI/UX Styles, Palettes, Typography & Patterns', files: ['README.md'] },
  { name: 'MengTo/Skills', url: 'https://github.com/MengTo/Skills.git', topic: 'Cinematic GSAP + ScrollTrigger + Lenis Motion', files: ['agent-skills/web-design/cinematic-gsap-lenis-motion-system/demo/PROMPT.md'] },
  { name: 'animate-css/animate.css', url: 'https://github.com/animate-css/animate.css.git', topic: 'Cross-Browser CSS Keyframe Animations', files: ['README.md'] },
  { name: 'matinmonshizadeh/animation-handbook', url: 'https://github.com/matinmonshizadeh/animation-handbook.git', topic: 'Zero-Dependency Scroll & Micro-Interactions', files: ['README.md'] },
];

function extractRules(text, maxRules = 6) {
  const lines = text.split(/\r?\n/)
    .map((l) => l.replace(/^[-*#>\d.\s]+/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length >= 28 && l.length <= 160 && !l.startsWith('http') && !l.startsWith('![') && !l.includes('```'));
  const picked = [];
  for (const l of lines) {
    if (/animation|motion|scroll|easing|palette|color|font|typography|contrast|layout|hover|transition|reduced-motion|bento|pattern|responsive|accessible|micro-interaction|gsap|lenis/i.test(l)) {
      if (!picked.includes(l)) picked.push(l);
      if (picked.length >= maxRules) break;
    }
  }
  return picked;
}

fs.mkdirSync(TMP_BASE, { recursive: true });
const vault = JSON.parse(fs.readFileSync(VAULT_PATH, 'utf8'));
const syncedSources = [];

for (const repo of REPOS) {
  const dest = path.join(TMP_BASE, repo.name.replace('/', '__'));
  try {
    console.log(`[Sync] Cloning ${repo.name}...`);
    execFileSync('git', ['clone', '--depth', '1', '--quiet', repo.url, dest], { stdio: 'inherit', timeout: 45000 });
    let combined = '';
    for (const rel of repo.files) {
      const fp = path.join(dest, rel);
      if (fs.existsSync(fp)) combined += '\n' + fs.readFileSync(fp, 'utf8');
    }
    const rules = extractRules(combined, 6);
    syncedSources.push({ repo: repo.name, topic: repo.topic, syncedAt: new Date().toISOString(), rules });
    console.log(`  -> Extracted ${rules.length} verified rules from ${repo.name}`);
  } catch (err) {
    console.warn(`  -> Skipped ${repo.name}: ${err.message}`);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
}

fs.rmSync(TMP_BASE, { recursive: true, force: true });
if (syncedSources.length > 0) {
  vault.githubSources = syncedSources;
  vault.updatedAt = new Date().toISOString();
  const tmpVault = `${VAULT_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpVault, JSON.stringify(vault, null, 2), 'utf8');
  fs.renameSync(tmpVault, VAULT_PATH);
} else {
  console.warn('[Sync] 0 repos succeeded — preserving existing vault.githubSources to prevent data loss.');
}
console.log(`GITHUB_SYNC_DONE: ${syncedSources.length}/${REPOS.length} repos synced into vault.json`);
