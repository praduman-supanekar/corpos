#!/usr/bin/env node
/**
 * CorpOS Daily GitHub Skill Genome Harvester
 * - Harvests full Markdown docs + real code structure from free GitHub repos
 * - Adds at least 1 brand-new skill per vault every day (15 vaults)
 * - Strict MAX_VAULT_MB cap (100 MB) so mobile Termux & GitHub stay blazing fast
 */
import fs from 'node:fs';
import path from 'node:path';

const VAULT_ROOT = path.resolve('skills/genome-vault');
const INDEX_PATH = path.join(VAULT_ROOT, 'index.json');
const MAX_VAULT_MB = Number(process.env.CORPOS_MAX_VAULT_MB || 100);
const MAX_VAULT_BYTES = MAX_VAULT_MB * 1024 * 1024;
const MAX_FILE_CHARS = 35000;
const PER_VAULT_DAILY = Number(process.env.CORPOS_PER_VAULT_DAILY || 1);

const VAULTS = [
  { id: 'motion-graphics', query: 'gsap OR lenis OR scroll-animation OR motion-graphics html css js' },
  { id: 'micro-animations', query: 'css-animations OR micro-interactions OR hover-effects OR ui-animations' },
  { id: 'typography-fonts', query: 'typography-system OR font-pairing OR variable-fonts css design-system' },
  { id: 'color-grading', query: 'color-palette OR design-tokens OR theme-system css variables' },
  { id: 'layouts-architecture', query: 'bento-grid OR landing-page-template OR editorial-layout tailwind css' },
  { id: 'niche-wedding', query: 'wedding-invitation OR wedding-website html css javascript' },
  { id: 'niche-hotel', query: 'restaurant-menu OR qr-menu OR cafe-website html css js' },
  { id: 'niche-clinic', query: 'clinic-website OR medical-appointment OR doctor-booking html css' },
  { id: 'niche-salon-gym', query: 'salon-website OR gym-fitness-website OR spa-booking html css' },
  { id: 'niche-coaching', query: 'coaching-institute OR online-course-landing OR education-website html' },
  { id: 'niche-midc', query: 'industrial-catalog OR manufacturing-website OR b2b-product-catalog html' },
  { id: 'niche-real-estate', query: 'real-estate-website OR property-showcase OR emi-calculator html css' },
  { id: 'niche-plot-map', query: 'interactive-map OR floor-plan OR seat-map-selector html svg js' },
  { id: 'niche-catering', query: 'catering-website OR food-menu-builder OR event-estimator html css' },
  { id: 'niche-digital-catalogue', query: 'product-catalog OR whatsapp-store OR ecommerce-showcase html css js' },
];

const GH_HEADERS = {
  'User-Agent': 'CorpOS-Skill-Genome-Harvester/1.0',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

function dirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirSizeBytes(full) : fs.statSync(full).size;
  }
  return total;
}

async function notifyTelegram(text) {
  const token = process.env.CORPOS_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.CORPOS_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  } catch {}
}

async function ghJson(url) {
  const res = await fetch(url, { headers: GH_HEADERS });
  if (res.status === 403 || res.status === 429) {
    const err = new Error(`GitHub rate limit (${res.status})`);
    err.rateLimited = true;
    throw err;
  }
  if (!res.ok) return null;
  return res.json();
}

async function fetchRaw(owner, repo, branch, filePath) {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'CorpOS-Skill-Genome-Harvester/1.0' } });
  if (!res.ok) return '';
  return (await res.text()).slice(0, 12000);
}

function loadIndex() {
  if (!fs.existsSync(INDEX_PATH)) {
    return { version: 1, maxVaultMb: MAX_VAULT_MB, updatedAt: '', totalSkills: 0, harvestedRepos: [], entries: [] };
  }
  return JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
}

async function main() {
  fs.mkdirSync(VAULT_ROOT, { recursive: true });
  for (const v of VAULTS) fs.mkdirSync(path.join(VAULT_ROOT, v.id), { recursive: true });

  const currentBytes = dirSizeBytes(VAULT_ROOT);
  const currentMb = +(currentBytes / (1024 * 1024)).toFixed(2);
  console.log(`[Genome] Current vault size: ${currentMb} MB / ${MAX_VAULT_MB} MB`);

  if (currentBytes >= MAX_VAULT_BYTES) {
    const msg = `CorpOS Skill Genome Vault reached limit (${currentMb} MB / ${MAX_VAULT_MB} MB). Auto-harvester paused safely.`;
    console.log(msg);
    await notifyTelegram(msg);
    return;
  }

  const index = loadIndex();
  const seen = new Set(index.harvestedRepos || []);
  const today = new Date().toISOString().slice(0, 10);
  let addedCount = 0;

  for (const v of VAULTS) {
    if (dirSizeBytes(VAULT_ROOT) >= MAX_VAULT_BYTES) {
      console.log('[Genome] Hit MAX_VAULT_MB cap mid-run. Stopping cleanly.');
      break;
    }
    const page = 1 + (new Date().getUTCDate() % 5);
    const searchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(v.query)}&sort=stars&order=desc&per_page=10&page=${page}`;
    let data;
    try {
      data = await ghJson(searchUrl);
    } catch (err) {
      if (err.rateLimited) {
        console.log(`[Genome] Rate limit reached after adding ${addedCount} skills. Saving progress.`);
        break;
      }
      continue;
    }
    const items = data?.items || [];
    let addedForVault = 0;

    for (const repo of items) {
      if (addedForVault >= PER_VAULT_DAILY) break;
      if (seen.has(repo.full_name)) continue;

      const [owner, name] = repo.full_name.split('/');
      const branch = repo.default_branch || 'main';

      // Fetch full SKILL.md or README.md + top code files (CSS/JS/HTML)
      const skillMd = await fetchRaw(owner, name, branch, 'SKILL.md');
      const readmeMd = skillMd ? '' : await fetchRaw(owner, name, branch, 'README.md');
      const tree = await ghJson(`https://api.github.com/repos/${owner}/${name}/git/trees/${branch}?recursive=1`).catch(() => null);
      const codeFiles = (tree?.tree || [])
        .filter((f) => f.type === 'blob' && /\.(css|scss|js|ts|html|md)$/i.test(f.path) && !/node_modules|dist|min\./i.test(f.path))
        .slice(0, 3);

      let codeBlocks = '';
      for (const cf of codeFiles) {
        const content = await fetchRaw(owner, name, branch, cf.path);
        if (content && content.trim().length > 60) {
          const ext = path.extname(cf.path).slice(1) || 'txt';
          codeBlocks += `\n### Source File: \`${cf.path}\`\n\`\`\`${ext}\n${content.slice(0, 6000)}\n\`\`\`\n`;
        }
      }

      const fullDoc = [
        `---`,
        `vault: ${v.id}`,
        `repo: ${repo.full_name}`,
        `stars: ${repo.stargazers_count}`,
        `url: ${repo.html_url}`,
        `harvested: ${today}`,
        `topics: ${(repo.topics || []).join(', ')}`,
        `---`,
        `# ${repo.name} (${v.id})`,
        `> ${repo.description || 'Open-source design & engineering skill pattern.'}`,
        ``,
        `## Architecture & Documentation`,
        (skillMd || readmeMd || 'No README found; see extracted code structure below.').slice(0, 14000),
        ``,
        `## Extracted Code Structure & Patterns`,
        codeBlocks || '_Refer to repository files._',
      ].join('\n').slice(0, MAX_FILE_CHARS);

      const safeSlug = repo.full_name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 60);
      const relFile = `${v.id}/${today}-${safeSlug}.md`;
      fs.writeFileSync(path.join(VAULT_ROOT, relFile), fullDoc);

      seen.add(repo.full_name);
      index.entries.push({
        vault: v.id,
        file: relFile,
        repo: repo.full_name,
        stars: repo.stargazers_count,
        topics: (repo.topics || []).slice(0, 6),
        harvested: today,
      });
      addedForVault++;
      addedCount++;
      console.log(`  [+] ${v.id} <- ${repo.full_name} (★${repo.stargazers_count})`);
    }
  }

  index.harvestedRepos = [...seen];
  index.totalSkills = index.entries.length;
  index.updatedAt = new Date().toISOString();
  index.sizeMb = +(dirSizeBytes(VAULT_ROOT) / (1024 * 1024)).toFixed(2);
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2));

  const summary = `CorpOS Skill Genome: +${addedCount} new full skills harvested today (Total: ${index.totalSkills} skills | ${index.sizeMb} MB / ${MAX_VAULT_MB} MB).`;
  console.log(summary);
  if (addedCount > 0) await notifyTelegram(summary);
}

main().catch((err) => {
  console.error('[Genome] Fatal error:', err);
  process.exit(1);
});
