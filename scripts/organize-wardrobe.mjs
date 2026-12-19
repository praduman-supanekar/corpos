#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VAULT_ROOT = path.join(ROOT, 'skills/genome-vault');
const REG_ROOT = path.join(ROOT, 'skills/awwwards-registry');
const WARDROBE = path.join(ROOT, 'skills/corpos-wardrobe');

const DRAWERS = [
  '01-heroes',
  '02-layouts-bento',
  '03-color-palettes',
  '04-typography',
  '05-motion-3d',
  '06-micro-interactions',
  '07-niche-outfits',
  '08-mirror-qa',
];

fs.rmSync(WARDROBE, { recursive: true, force: true });
for (const d of DRAWERS) fs.mkdirSync(path.join(WARDROBE, d), { recursive: true });

const catalog = {
  builtAt: new Date().toISOString(),
  totalItems: 0,
  drawers: Object.fromEntries(DRAWERS.map((d) => [d, []])),
};

const VALID_EXT = /\.(md|html|css|scss|js|ts|jsx|tsx)$/i;
const SKIP_DIR = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.next']);

function walk(dir, maxFiles = 120, out = []) {
  if (!fs.existsSync(dir) || out.length >= maxFiles) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (out.length >= maxFiles) break;
    if (ent.name.startsWith('.') && ent.name !== '.claude') continue;
    if (SKIP_DIR.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, maxFiles, out);
    else if (VALID_EXT.test(ent.name)) out.push(full);
  }
  return out;
}

function saveToDrawer(drawer, subName, fileName, sourceLabel, rawContent, maxChars = 4200) {
  const clean = rawContent
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (clean.length < 120) return false;
  const targetDir = subName ? path.join(WARDROBE, drawer, subName) : path.join(WARDROBE, drawer);
  fs.mkdirSync(targetDir, { recursive: true });
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const outPath = path.join(targetDir, safeName);
  const header = `/* SOURCE: ${sourceLabel} */\n`;
  fs.writeFileSync(outPath, header + clean.slice(0, maxChars), 'utf8');
  const rel = path.relative(WARDROBE, outPath);
  catalog.drawers[drawer].push({ file: rel, source: sourceLabel, chars: Math.min(clean.length, maxChars) });
  catalog.totalItems += 1;
  return true;
}

// 1. Fold our Pre-Tested Awwwards Registry into top-shelf slots first (priority 00_*)
if (fs.existsSync(REG_ROOT)) {
  const coreMap = {
    '01-luxury-tokens-and-buttons.css': '06-micro-interactions',
    '02-navbar-glass-bilingual.html': '02-layouts-bento',
    '03-hero-cinematic-canvas.html': '01-heroes',
    '04-swipe-pills-bar.html': '06-micro-interactions',
    '05-floating-glass-dock.html': '06-micro-interactions',
    '06-safe-awwwards-motion.js': '05-motion-3d',
  };
  for (const [cf, drawer] of Object.entries(coreMap)) {
    const p = path.join(REG_ROOT, 'core', cf);
    if (fs.existsSync(p)) saveToDrawer(drawer, '', `00_TESTED_${cf}`, `awwwards-registry/${cf}`, fs.readFileSync(p, 'utf8'), 5000);
  }
  const nicheDir = path.join(REG_ROOT, 'niches');
  if (fs.existsSync(nicheDir)) {
    for (const nf of fs.readdirSync(nicheDir)) {
      const slug = nf.replace(/\.md$/, '');
      saveToDrawer('07-niche-outfits', slug, `00_TESTED_${nf}`, `awwwards-registry/niches/${nf}`, fs.readFileSync(path.join(nicheDir, nf), 'utf8'), 5000);
    }
  }
}

// 2. Scan ALL 17 Vaults & auto-fold the cleanest, richest ready-to-use snippets into the 8 Drawers
const VAULT_TO_DRAWER = {
  'layouts-architecture': (f) => (/hero/i.test(f) ? '01-heroes' : '02-layouts-bento'),
  'ux-placement-systems': (f) => (/button|nav|pill|modal|drawer|form/i.test(f) ? '06-micro-interactions' : '02-layouts-bento'),
  'color-grading': () => '03-color-palettes',
  'typography-fonts': () => '04-typography',
  'motion-graphics': (f) => (/hero|canvas|three|webgl|shader/i.test(f) ? '01-heroes' : '05-motion-3d'),
  'micro-animations': () => '06-micro-interactions',
  'skill-orchestrator-taste': (f) => (/gsap/i.test(f) ? '05-motion-3d' : '08-mirror-qa'),
};

if (fs.existsSync(VAULT_ROOT)) {
  const vaults = fs.readdirSync(VAULT_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  for (const vault of vaults) {
    const vPath = path.join(VAULT_ROOT, vault);
    const files = walk(vPath, 160);
    // Prioritize real code/components & SKILL playbooks
    files.sort((a, b) => {
      const rank = (x) =>
        /(hero|bento|card|button|nav|scroll|gsap|palette|theme|font|skill|playbook|index\.html)/i.test(x) ? 0
        : /\.(html|css|js|tsx|jsx)$/i.test(x) ? 1 : 2;
      return rank(a) - rank(b);
    });

    let kept = 0;
    const limit = vault.startsWith('niche-') ? 18 : 22;
    for (const full of files) {
      if (kept >= limit) break;
      const rel = path.relative(vPath, full);
      if (/license|changelog|contributing|package-lock|test\.|spec\./i.test(rel)) continue;
      let raw = '';
      try { raw = fs.readFileSync(full, 'utf8'); } catch { continue; }
      const drawer = vault.startsWith('niche-')
        ? '07-niche-outfits'
        : (VAULT_TO_DRAWER[vault] ? VAULT_TO_DRAWER[vault](rel) : '08-mirror-qa');
      const sub = vault.startsWith('niche-') ? vault : '';
      const outFile = `${vault}__${rel.replace(/[\\/]/g, '_')}`;
      if (saveToDrawer(drawer, sub, outFile, `genome-vault/${vault}/${rel}`, raw, 3600)) {
        kept += 1;
      }
    }
  }
}

fs.writeFileSync(path.join(WARDROBE, 'WARDROBE_CATALOG.json'), JSON.stringify(catalog, null, 2), 'utf8');

console.log('=== CORPOS 8-DRAWER WARDROBE BUILT ===');
for (const d of DRAWERS) {
  console.log(`  📁 ${d}: ${catalog.drawers[d].length} ready-to-use items`);
}
console.log(`  ✅ TOTAL ORGANIZED ITEMS: ${catalog.totalItems}`);
