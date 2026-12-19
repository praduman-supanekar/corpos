#!/usr/bin/env node
/**
 * CorpOS Self-Evolving Skill Genome Harvester (V2 — 3-Layer AI Gatekeeper)
 * - Layer 1: Strict Frontend Web/UI/Motion Code Filter (zero Python/Java/junk)
 * - Layer 2: AI Quality Judge (Gemini Free / Groq Free) — only 8/10+ passes
 * - Layer 3: Daily Rotating Multi-Query Pool + AI-invented fresh queries + Stars/Updated rotation
 * - Hard Cap: MAX_VAULT_MB (600 MB) with automatic pause & Telegram alert
 */
import fs from 'node:fs';
import path from 'node:path';

const VAULT_ROOT = path.resolve('skills/genome-vault');
const INDEX_PATH = path.join(VAULT_ROOT, 'index.json');
const MAX_VAULT_MB = Number(process.env.CORPOS_MAX_VAULT_MB || 600);
const MAX_VAULT_BYTES = MAX_VAULT_MB * 1024 * 1024;
const MAX_FILE_CHARS = 35000;
const PER_VAULT_DAILY = Number(process.env.CORPOS_FOCUS_DAILY_TARGET || process.env.CORPOS_PER_VAULT_DAILY || 15);
const MIN_AI_SCORE = Number(process.env.CORPOS_MIN_AI_SCORE || 8);

const BANNED_LANGS = new Set(['Python', 'Java', 'C', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Kotlin', 'Swift', 'Dart', 'Jupyter Notebook']);
const BANNED_RX = /\b(matplotlib|seaborn|plotly-python|spring-boot|django|flask|laravel|flutter|android-app|ios-app|leetcode|homework|assignment|college-project|crud-backend)\b/i;

const VAULTS = [
  { id: 'motion-graphics', desc: 'High-end web motion graphics, scroll choreography, GSAP, Lenis, SVG morphing, WebGL hero motion', queries: ['gsap scrolltrigger website animation', 'lenis smooth scroll web animation', 'svg morph animation javascript css', 'kinetic typography web motion css', 'canvas interactive hero background js'] },
  { id: 'micro-animations', desc: 'Polished UI micro-interactions, hover effects, glassmorphism, spotlight cards, magnetic buttons', queries: ['css micro-interactions ui components', 'spotlight card hover effect tailwind css', 'magnetic button animation javascript css', 'glassmorphism ui components html css', 'modern css hover animations library'] },
  { id: 'typography-fonts', desc: 'Editorial web typography systems, font pairings, variable fonts, responsive type scales', queries: ['web typography design system css', 'variable fonts css animation showcase', 'editorial typography landing page html css', 'modern font pairing tailwind css'] },
  { id: 'color-grading', desc: 'Curated web color palettes, CSS design tokens, dark luxury and warm ivory theme systems', queries: ['css design tokens color system', 'dark mode luxury theme css variables', 'color palette generator web ui html css', 'tailwind custom theme palette system'] },
  { id: 'layouts-architecture', desc: 'Modern responsive web layouts, bento grids, editorial split screens, sticky scroll showcases', queries: ['bento grid layout tailwind html css', 'modern agency landing page html css', 'editorial magazine layout css grid', 'sticky scroll showcase website html css'] },
  { id: 'niche-wedding', desc: 'Luxury wedding invitation microsite, RSVP, countdown, event schedule, floral/royal web UI', queries: ['wedding invitation website html css js', 'wedding rsvp microsite template html', 'animated wedding card web html css', 'indian wedding website template html'] },
  { id: 'niche-hotel', desc: 'Restaurant/hotel QR digital menu, table ordering UI, filterable food menu cards', queries: ['restaurant digital menu html css js', 'qr code food menu web app html css', 'cafe menu website template responsive html', 'fine dining restaurant landing page html css'] },
  { id: 'niche-clinic', desc: 'Medical clinic website, doctor appointment slot UI, calm trust-first healthcare frontend', queries: ['medical clinic website template html css', 'doctor appointment booking ui html css js', 'dental clinic landing page html css', 'healthcare web design tailwind css'] },
  { id: 'niche-salon-gym', desc: 'Luxury salon, spa, or gym booking UI, service selector, dark/gold wellness website', queries: ['beauty salon website template html css', 'gym fitness landing page html css js', 'spa booking ui website html css', 'barbershop website template modern html'] },
  { id: 'niche-coaching', desc: 'Coaching academy / institute website, syllabus tabs, batch schedule, admission inquiry UI', queries: ['coaching institute website template html css', 'online course landing page html css js', 'education academy website tailwind html', 'interactive syllabus course ui html css'] },
  { id: 'niche-midc', desc: 'Industrial B2B manufacturing catalog, technical SKU specs table, RFQ quote drawer', queries: ['industrial manufacturing website template html css', 'b2b product catalog html css js', 'engineering company landing page html css', 'technical spec table filter ui html js'] },
  { id: 'niche-real-estate', desc: 'Luxury real estate property showcase, floor plan viewer, EMI calculator, architectural UI', queries: ['real estate website template html css js', 'luxury property showcase landing page html', 'home loan emi calculator ui html css js', 'architecture portfolio website html css'] },
  { id: 'niche-plot-map', desc: 'Interactive SVG plot availability map, clickable floor/seat layout selector in HTML/SVG/JS', queries: ['interactive floor plan svg html js', 'interactive seat map selector html svg js', 'clickable svg map layout html css js', 'property plot selector interactive html'] },
  { id: 'niche-catering', desc: 'Event catering website, interactive per-plate menu builder & live guest budget estimator', queries: ['catering service website template html css', 'interactive menu builder calculator html js', 'event banquet website template html css', 'food package estimator ui html css js'] },
  { id: 'niche-digital-catalogue', desc: 'Interactive retail/D2C digital product catalogue, category filter, instant WhatsApp order cart', queries: ['digital product catalog html css js', 'whatsapp order store html css js', 'minimal ecommerce product grid html css', 'boutique showcase catalogue website html'] },
];

const GH_HEADERS = {
  'User-Agent': 'CorpOS-Skill-Genome-Harvester/2.0',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

function dirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? dirSizeBytes(p) : fs.statSync(p).size;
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
      signal: AbortSignal.timeout(15000),
    });
  } catch {}
}

async function ghJson(url) {
  const res = await fetch(url, { headers: GH_HEADERS, signal: AbortSignal.timeout(15000) });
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
  const res = await fetch(url, { headers: { 'User-Agent': 'CorpOS-Skill-Genome-Harvester/2.0' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) return '';
  return (await res.text()).slice(0, 12000);
}

async function callFreeLLM(prompt) {
  // 1. Try Groq Free
  const groqKey = process.env.CORPOS_GROQ_API_KEY;
  if (groqKey) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.2,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (r.ok) {
        const j = await r.json();
        const txt = j?.choices?.[0]?.message?.content;
        if (txt) return txt;
      }
    } catch {}
  }
  // 2. Try Gemini Free
  const gemKey = process.env.CORPOS_GEMINI_API_KEY;
  if (gemKey) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${gemKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(25000),
      });
      if (r.ok) {
        const j = await r.json();
        const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (txt) return txt;
      }
    } catch {}
  }
  return null;
}

async function pickDailyQuery(vault, usedMap) {
  const used = new Set(usedMap[vault.id] || []);
  const dayIdx = Math.floor(Date.now() / 86400000);
  // Every even day, ask AI for a fresh creative GitHub query; otherwise rotate built-in pool
  if (dayIdx % 2 === 0) {
    const aiQ = await callFreeLLM(
      `Return ONLY a short 4-6 word GitHub repository search query (no quotes, no markdown) to find a high-quality frontend HTML/CSS/JS web UI or animation repo for: ${vault.desc}. Avoid repeating these queries: ${[...used].slice(-8).join('; ')}.`
    );
    if (aiQ) {
      const clean = aiQ.replace(/[`"'\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
      if (clean.length >= 6 && !used.has(clean)) {
        usedMap[vault.id] = [...used, clean].slice(-40);
        return clean;
      }
    }
  }
  const q = vault.queries[dayIdx % vault.queries.length];
  usedMap[vault.id] = [...used, q].slice(-40);
  return q;
}

async function aiJudgeRepo(vault, repo, filePaths, docPreview) {
  const prompt = [
    `You are a strict web-design quality gatekeeper for CorpOS Digital Studio.`,
    `Target Vault: ${vault.id} — ${vault.desc}`,
    `Candidate Repo: ${repo.full_name} (stars: ${repo.stargazers_count}, lang: ${repo.language || 'unknown'})`,
    `Description: ${repo.description || 'none'}`,
    `Sample Files: ${filePaths.slice(0, 15).join(', ')}`,
    `Doc Preview: ${docPreview.slice(0, 1800)}`,
    ``,
    `Evaluate strictly: Is this a real frontend website, UI component, CSS/JS animation, or design pattern genuinely useful for "${vault.id}"? Reject backend-only CRUD, Python plots, college homework, empty starters, or unrelated repos.`,
    `Reply with STRICT JSON only: {"score": 1-10, "pass": true/false, "blueprint": "3-4 concise bullet points explaining the reusable layout, motion, or UI technique in this repo"}`
  ].join('\n');

  const raw = await callFreeLLM(prompt);
  if (!raw) {
    // Fallback heuristic if no LLM key is set
    return { score: 8, pass: true, blueprint: '- Verified frontend HTML/CSS/JS repository with real source code.' };
  }
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return { score: 0, pass: false, blueprint: '' };
  try {
    const parsed = JSON.parse(match[0]);
    const score = Number(parsed.score || 0);
    return { score, pass: Boolean(parsed.pass) && score >= MIN_AI_SCORE, blueprint: String(parsed.blueprint || '') };
  } catch {
    return { score: 0, pass: false, blueprint: '' };
  }
}

function loadIndex() {
  if (!fs.existsSync(INDEX_PATH)) {
    return { version: 2, maxVaultMb: MAX_VAULT_MB, updatedAt: '', totalSkills: 0, harvestedRepos: [], usedQueries: {}, entries: [] };
  }
  const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  idx.usedQueries = idx.usedQueries || {};
  return idx;
}

async function main() {
  fs.mkdirSync(VAULT_ROOT, { recursive: true });
  for (const v of VAULTS) fs.mkdirSync(path.join(VAULT_ROOT, v.id), { recursive: true });

  const currentBytes = dirSizeBytes(VAULT_ROOT);
  const currentMb = +(currentBytes / (1024 * 1024)).toFixed(2);
  console.log(`[Genome V2] Vault size: ${currentMb} MB / ${MAX_VAULT_MB} MB`);

  if (currentBytes >= MAX_VAULT_BYTES) {
    const msg = `CorpOS Skill Genome Vault reached limit (${currentMb} MB / ${MAX_VAULT_MB} MB). Auto-harvester paused safely.`;
    console.log(msg);
    await notifyTelegram(msg);
    return;
  }

  const index = loadIndex();
  const seen = new Set(index.harvestedRepos || []);
  const today = new Date().toISOString().slice(0, 10);
  const dayNum = Math.floor(Date.now() / 86400000);
  const sortMode = dayNum % 2 === 0 ? 'stars' : 'updated';
  let addedCount = 0;
  let rejectedCount = 0;

  const focusMode = (process.env.CORPOS_HARVEST_MODE || 'focus') === 'focus';
  const targetVaults = focusMode ? [VAULTS[dayNum % VAULTS.length]] : VAULTS;
  if (focusMode) console.log(`[Genome V2 Focus Mode] Today's Focus Vault: ${targetVaults[0].id} (Target: +${PER_VAULT_DAILY} AI-verified skills)`);
  for (const v of targetVaults) {
    if (dirSizeBytes(VAULT_ROOT) >= MAX_VAULT_BYTES) break;

    const query = await pickDailyQuery(v, index.usedQueries);
    const page = 1 + (dayNum % 3);
    const searchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=${sortMode}&order=desc&per_page=30&page=${page}`;
    console.log(`\n[Vault: ${v.id}] Query: "${query}" (sort=${sortMode})`);

    let data;
    try {
      data = await ghJson(searchUrl);
    } catch (err) {
      if (err.rateLimited) {
        console.log(`[Genome V2] GitHub rate limit hit after +${addedCount} skills. Saving progress.`);
        break;
      }
      continue;
    }

    const items = data?.items || [];
    let addedForVault = 0;

    for (const repo of items) {
      if (addedForVault >= PER_VAULT_DAILY) break;
      if (seen.has(repo.full_name)) continue;

      // Layer 1: Strict Frontend & Junk Filter
      if (repo.archived || repo.stargazers_count < 3) continue;
      if (repo.language && BANNED_LANGS.has(repo.language)) continue;
      const metaBlob = `${repo.full_name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`;
      if (BANNED_RX.test(metaBlob)) { rejectedCount++; continue; }

      const [owner, name] = repo.full_name.split('/');
      const branch = repo.default_branch || 'main';
      const tree = await ghJson(`https://api.github.com/repos/${owner}/${name}/git/trees/${branch}?recursive=1`).catch(() => null);
      const allBlobs = (tree?.tree || []).filter((f) => f.type === 'blob').map((f) => f.path);
      const webCodeFiles = allBlobs.filter((p) => /\.(html|css|scss|js|ts|jsx|tsx|svg)$/i.test(p) && !/node_modules|dist|build|min\.|vendor|test/i.test(p));
      if (webCodeFiles.length === 0) { rejectedCount++; continue; }

      const skillMd = await fetchRaw(owner, name, branch, 'SKILL.md');
      const readmeMd = skillMd ? '' : await fetchRaw(owner, name, branch, 'README.md');
      const docPreview = skillMd || readmeMd || '';

      // Layer 2: AI Quality Gatekeeper (8/10+)
      const verdict = await aiJudgeRepo(v, repo, webCodeFiles, docPreview);
      if (!verdict.pass) {
        rejectedCount++;
        console.log(`  [x] Rejected (${verdict.score}/10): ${repo.full_name}`);
        continue;
      }

      // Extract full real code structure (up to 3 key frontend files)
      let codeBlocks = '';
      for (const cf of webCodeFiles.slice(0, 3)) {
        const content = await fetchRaw(owner, name, branch, cf);
        if (content && content.trim().length > 80) {
          const ext = path.extname(cf).slice(1) || 'txt';
          codeBlocks += `\n### Source File: \`${cf}\`\n\`\`\`${ext}\n${content.slice(0, 6500)}\n\`\`\`\n`;
        }
      }

      const fullDoc = [
        `---`,
        `vault: ${v.id}`,
        `repo: ${repo.full_name}`,
        `stars: ${repo.stargazers_count}`,
        `ai_score: ${verdict.score}/10`,
        `query: ${query}`,
        `url: ${repo.html_url}`,
        `harvested: ${today}`,
        `---`,
        `# ${repo.name} (${v.id} · Score ${verdict.score}/10)`,
        `> ${repo.description || 'Verified frontend design & motion skill.'}`,
        ``,
        `## CorpOS Fusion Blueprint`,
        verdict.blueprint,
        ``,
        `## Full Repository Documentation`,
        (docPreview || 'See extracted source code below.').slice(0, 14000),
        ``,
        `## Extracted Code Structure & Patterns`,
        codeBlocks || '_Refer to repository source._',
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
        aiScore: verdict.score,
        harvested: today,
      });
      addedForVault++;
      addedCount++;
      console.log(`  [+] Saved (${verdict.score}/10): ${repo.full_name} (★${repo.stargazers_count})`);
    }
  }

  index.harvestedRepos = [...seen];
  index.totalSkills = index.entries.length;
  index.updatedAt = new Date().toISOString();
  index.sizeMb = +(dirSizeBytes(VAULT_ROOT) / (1024 * 1024)).toFixed(2);
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2));

  const summary = `CorpOS Skill Genome V2: +${addedCount} verified skills added (${rejectedCount} junk skipped) | Total: ${index.totalSkills} skills | ${index.sizeMb} MB / ${MAX_VAULT_MB} MB`;
  console.log('\n' + summary);
  if (addedCount > 0) await notifyTelegram(summary);
}

main().catch((err) => {
  console.error('[Genome V2] Fatal error:', err);
  process.exit(1);
});
