/**
 * CorpOS Multi-Fusion Genome Brain
 * Reads lightweight skills/genome-vault/index.json and blends MULTIPLE skills
 * per dimension (2-3 motion + 2-3 micro-animations + layouts + typography + color + niche)
 * into a 100% unique website DNA for every client build.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface GenomeEntry {
  vault: string;
  file: string;
  repo: string;
  stars: number;
  aiScore?: number;
  harvested: string;
}

export interface MultiFusionDNA {
  seed: string;
  nicheVault: string;
  selectedFiles: string[];
  promptContext: string;
}

function pickMultiple<T>(arr: T[], count: number, seed: string): T[] {
  if (!arr.length) return [];
  const pool = [...arr];
  const out: T[] = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const h = crypto.createHash('sha256').update(`${seed}:${i}`).digest();
    const idx = h.readUInt32BE(0) % pool.length;
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function buildMultiFusionGenomePrompt(
  rootDir: string,
  nicheVault: string,
  clientSeed: string,
  maxCharsPerFile = 2400,
): MultiFusionDNA {
  const vaultRoot = path.join(rootDir, 'skills/genome-vault');
  const indexPath = path.join(vaultRoot, 'index.json');
  if (!fs.existsSync(indexPath)) {
    return { seed: clientSeed, nicheVault, selectedFiles: [], promptContext: '' };
  }

  let index: { entries?: GenomeEntry[] } = {};
  try {
    index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  } catch {
    return { seed: clientSeed, nicheVault, selectedFiles: [], promptContext: '' };
  }
  const entries: GenomeEntry[] = index.entries || [];
  const byVault = (...ids: string[]) => entries.filter((e) => ids.includes(e.vault));

  const chosen: GenomeEntry[] = [
    ...pickMultiple(byVault('motion-graphics'), 2, `${clientSeed}:motion`),
    ...pickMultiple(byVault('micro-animations'), 2, `${clientSeed}:micro`),
    ...pickMultiple(byVault('layouts-architecture', 'ux-placement-systems'), 2, `${clientSeed}:layout`),
    ...pickMultiple(byVault('typography-fonts'), 2, `${clientSeed}:font`),
    ...pickMultiple(byVault('color-grading'), 2, `${clientSeed}:color`),
    ...pickMultiple(byVault(nicheVault), 2, `${clientSeed}:niche`),
  ];

  const blocks = chosen.map((c) => {
    const fullPath = path.join(vaultRoot, c.file);
    const body = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8').slice(0, maxCharsPerFile) : '';
    return `### [${c.vault.toUpperCase()}] ${c.repo}\n${body}`;
  });

  const promptContext = blocks.length
    ? `## CORPOS MULTI-FUSION GENOME DNA (Seed: ${clientSeed})\nFuse multiple motion, micro-animation, layout, typography, color, and niche patterns below into ONE 100% original design (never repeat a single template):\n\n${blocks.join('\n\n')}`
    : '';

  return { seed: clientSeed, nicheVault, selectedFiles: chosen.map((c) => c.file), promptContext };
}


// === DYNAMIC FULL-SKILLS LAYER ROUTER + COMMON-SENSE TASTE BRAIN ===
export const COMMON_SENSE_TASTE_RULES = `
[CORPOS COMMON-SENSE DESIGN, CROSS-FOLDER FUSION & MOTION RULES]
1. FULL-SKILLS ACCESS + TARGET-FIRST: You have visibility into all 15 vaults. Lead with the primary niche vault, and creatively borrow useful interactive features (WhatsApp cart, EMI calculator, slot picker, SVG map, menu estimator) from related vaults whenever it improves the user experience.
2. LAYER-BY-LAYER EXECUTION:
   - Layer 1 (UI & Structure for Pure 17-Vault Studio): Combine Primary Niche + Related Niche Ideas + Layouts + Color Grading + Typography into a 100% unique layout.
   - Layer 2 (Motion, 3D & Micro-UI): Apply ONLY animations that match the primary niche and stay 60fps on budget Android phones.
3. NICHE TASTE MATRIX (COMMON SENSE):
   - Wedding: Royal 3D wax-seal envelope, gentle floating petals/gold dust, slow scroll reveal. Never neon/tech glitches.
   - Clinic / MIDC / Coaching: Trustworthy, fast micro-interactions (fade-up, crisp hover, instant forms). Never party particles or heavy 3D.
   - Hotel / Catering / Catalogue: Instant <1s load, snappy filter tabs, smooth WhatsApp cart/estimator drawer. Never slow splash intros.
   - Real Estate / Plot Map: Interactive SVG/EMI precision, subtle architectural parallax. Keep plot numbers 100% crisp and unobstructed.
   - Salon / Gym: Editorial contrast, sleek tab transitions, bold typography.
`.trim();

const RELATED_NICHE_VAULTS: Record<string, string[]> = {
  'niche-wedding': ['niche-catering', 'niche-hotel'],
  'niche-hotel': ['niche-catering', 'niche-digital-catalogue'],
  'niche-catering': ['niche-hotel', 'niche-wedding'],
  'niche-clinic': ['niche-salon-gym'],
  'niche-salon-gym': ['niche-clinic', 'niche-digital-catalogue'],
  'niche-coaching': ['niche-clinic'],
  'niche-midc': ['niche-digital-catalogue'],
  'niche-plot-map': ['niche-real-estate'],
  'niche-real-estate': ['niche-plot-map'],
  'niche-digital-catalogue': ['niche-hotel', 'niche-midc'],
};

function resolveNicheVaultName(nicheHint: string): string {
  const s = (nicheHint || '').toLowerCase();
  if (/wed|lagna|shaadi|invite|mangal|kankotri/.test(s)) return 'niche-wedding';
  if (/hotel|restaur|cafe|menu|food|dhaba|bakery/.test(s)) return 'niche-hotel';
  if (/clinic|doctor|dental|hosp|pharma|med|ayur/.test(s)) return 'niche-clinic';
  if (/salon|spa|gym|fitness|beauty|parlour|yoga/.test(s)) return 'niche-salon-gym';
  if (/coach|class|academ|school|tuition|neet|jee|mpsc/.test(s)) return 'niche-coaching';
  if (/cater|bhoj|thali|buffet/.test(s)) return 'niche-catering';
  if (/midc|factor|manufact|industri|cnc|machin|b2b/.test(s)) return 'niche-midc';
  if (/plot|layout|na |land|farmhouse/.test(s)) return 'niche-plot-map';
  if (/real.?estate|builder|flat|bhk|apart|propert/.test(s)) return 'niche-real-estate';
  return 'niche-digital-catalogue';
}


function listVaultFilesRecursive(dir: string, baseDir = dir, limit = 40): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (out.length >= limit) break;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listVaultFilesRecursive(full, baseDir, limit - out.length));
    } else if (/\.(md|txt|html|css|scss|js|ts|tsx|jsx|astro)$/i.test(entry.name)) {
      out.push(path.relative(baseDir, full));
    }
  }
  return out;
}

function buildMasterVaultIndex(vaultRoot: string): string {
  const dirs = fs.readdirSync(vaultRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const lines = dirs.map((name) => {
    const dirPath = path.join(vaultRoot, name);
    const files = listVaultFilesRecursive(dirPath, dirPath, 200);
    return `- ${name} (${files.length} files)`;
  });
  return `[ALL ${dirs.length} SKILL VAULTS AVAILABLE | MANAGER_VAULT_WIRED_V1]\n${lines.join('\n')}`;
}

export function buildDynamicLayerSkillPack(
  rootDir: string,
  nicheHint: string,
  layer: 'layer1-ui' | 'layer2-motion',
  maxChars = 9000
): string {
  const vaultRoot = path.join(rootDir, 'skills/genome-vault');
  if (!fs.existsSync(vaultRoot)) return COMMON_SENSE_TASTE_RULES;

  const primaryVault = resolveNicheVaultName(nicheHint);
  const relatedVaults = RELATED_NICHE_VAULTS[primaryVault] || [];
  const folders =
    layer === 'layer1-ui'
      ? [primaryVault, 'ux-placement-systems', 'layouts-architecture', 'color-grading', 'typography-fonts', ...relatedVaults]
      : ['motion-graphics', 'micro-animations', primaryVault, ...relatedVaults.slice(0, 1)];

  // Load 17th Manager Vault (Orchestrator & Taste Brain) first so pairing & anti-slop rules govern every layer
  // WARDROBE_8_DRAWER_PICKER_V1: Pick 1 ready-to-use item per drawer (Shirt+Pant+Colors+Fonts+Motion+Buttons+Niche Outfit+Mirror QA)
  const wardrobeRoot = path.join(rootDir, 'skills/corpos-wardrobe');
  let wardrobeOutfit = '';
  if (fs.existsSync(wardrobeRoot)) {
    const seed = Array.from(String(nicheHint || primaryVault)).reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const pickFromDrawer = (drawer: string, maxCharsPerItem = 1100, subDir = '') => {
      const dPath = subDir ? path.join(wardrobeRoot, drawer, subDir) : path.join(wardrobeRoot, drawer);
      if (!fs.existsSync(dPath)) return '';
      const files = fs.readdirSync(dPath).filter((x) => !x.startsWith('.') && fs.statSync(path.join(dPath, x)).isFile()).sort();
      if (!files.length) return '';
      const tested = files.find((x) => x.startsWith('00_TESTED_'));
      const rotated = files[seed % files.length];
      const chosen = Array.from(new Set([tested, rotated].filter(Boolean) as string[])).slice(0, 2);
      return chosen.map((cf) => {
        const txt = fs.readFileSync(path.join(dPath, cf), 'utf8').trim().slice(0, maxCharsPerItem);
        return '[WARDROBE ' + drawer + '/' + (subDir ? subDir + '/' : '') + cf + ']\n' + txt;
      }).join('\n\n');
    };
    const picked = [
      pickFromDrawer('07-niche-outfits', 1600, primaryVault),
      pickFromDrawer('01-heroes', 1000),
      pickFromDrawer('02-layouts-bento', 900),
      pickFromDrawer('03-color-palettes', 700),
      pickFromDrawer('04-typography', 700),
      pickFromDrawer('05-motion-3d', 1000),
      pickFromDrawer('06-micro-interactions', 1000),
      pickFromDrawer('08-mirror-qa', 800),
    ].filter(Boolean);
    if (picked.length) {
      wardrobeOutfit = '[CORPOS 8-DRAWER WARDROBE — READY-TO-USE OUTFIT PICKED FOR THIS BUILD]\n' + picked.join('\n\n');
    }
  }

  // AWWWARDS_REGISTRY_WIRED_V1: Load Pre-Tested Core UI/Motion Blocks + Matching Niche Blueprint
  const regDir = path.join(rootDir, 'skills/awwwards-registry');
  let registryBlock = '';
  if (fs.existsSync(regDir)) {
    const regParts: string[] = [];
    const nicheFile = path.join(regDir, 'niches', primaryVault + '.md');
    if (fs.existsSync(nicheFile)) {
      regParts.push('[PRE-TESTED NICHE BLUEPRINT — FOLLOW STRICTLY]\n' + fs.readFileSync(nicheFile, 'utf8').trim());
    }
    const coreDir = path.join(regDir, 'core');
    if (fs.existsSync(coreDir)) {
      const coreFiles = fs.readdirSync(coreDir).sort();
      for (const cf of coreFiles) {
        const content = fs.readFileSync(path.join(coreDir, cf), 'utf8').trim();
        if (content) regParts.push('[PRE-TESTED CORE BLOCK: ' + cf + ']\n' + content.slice(0, 1100));
      }
    }
    if (regParts.length) {
      registryBlock = '[CORPOS PRE-TESTED AWWWARDS COMPONENT REGISTRY — COMPOSE & CUSTOMIZE THESE TESTED BLOCKS, NEVER BREAK THEM]\n' + regParts.join('\n\n');
    }
  }

  const managerDir = path.join(vaultRoot, 'skill-orchestrator-taste');
  let managerHeader = '';
  if (fs.existsSync(managerDir)) {
    const matrixPath = path.join(managerDir, 'ORCHESTRATOR_TASTE_MATRIX.md');
    const parts: string[] = [];
    if (fs.existsSync(matrixPath)) {
      parts.push(fs.readFileSync(matrixPath, 'utf8').slice(0, 3200));
    }
    const extraManagerFiles = listVaultFilesRecursive(managerDir, managerDir, 12)
      .filter((f) => f !== 'ORCHESTRATOR_TASTE_MATRIX.md')
      .slice(0, 4);
    for (const mf of extraManagerFiles) {
      const mRaw = fs.readFileSync(path.join(managerDir, mf), 'utf8')
        .replace(/^---[\s\S]*?---\s*/m, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      if (mRaw) parts.push(`[MANAGER RULE: ${mf}]\n${mRaw.slice(0, 650)}`);
    }
    if (parts.length) {
      managerHeader = `[17TH MANAGER VAULT: SKILL ORCHESTRATOR & TASTE BRAIN]\n${parts.join('\n\n')}`;
    }
  }

  const chunks: string[] = [
    COMMON_SENSE_TASTE_RULES,
    managerHeader,
    wardrobeOutfit,
    registryBlock,
    (fs.existsSync(path.join(vaultRoot, 'PRODUCTION_PIPELINE_SOP.md')) ? fs.readFileSync(path.join(vaultRoot, 'PRODUCTION_PIPELINE_SOP.md'), 'utf8') : ''),
    buildMasterVaultIndex(vaultRoot),
    `[ACTIVE VAULT TARGET: ${primaryVault} (DEEP-PULL ENABLED) | CROSS-FUSION VAULTS: ${relatedVaults.join(', ') || 'none'} | LAYER: ${layer}]`,
  ].filter(Boolean);
  // Reserve dedicated budget for actual vault skill bodies so Manager + SOP + index headers never starve Layer 1/2/5
  const skillBudget = Math.max(3200, maxChars);
  let used = 0;

  for (const folder of folders) {
    if (used >= skillBudget) break;
    const dir = path.join(vaultRoot, folder);
    if (!fs.existsSync(dir)) continue;
    const isPrimary = folder === primaryVault;
    const isRelated = relatedVaults.includes(folder);
    // Niche Deep-Pull: prioritize real HTML/CSS/JS/TSX templates & SKILL playbooks inside primary niche vault
    const entries = listVaultFilesRecursive(dir, dir, isPrimary ? 40 : 25).sort((a, b) => {
      if (!isPrimary) return 0;
      const score = (f: string) =>
        /\.(html|css|js|tsx|jsx)$/i.test(f) ? 0 : /(skill|playbook|pattern|component|section|template)/i.test(f) ? 1 : 2;
      return score(a) - score(b);
    });
    for (const file of entries) {
      if (used >= skillBudget) break;
      const rawFile = fs.readFileSync(path.join(dir, file), 'utf8');
      // Strip YAML frontmatter so actual CSS/JS/motion patterns are preserved instead of metadata headers
      const raw = rawFile.replace(/^---[\s\S]*?---\s*/m, '').replace(/\n{3,}/g, '\n\n').trim();
      if (!raw) continue;
      const cap = isPrimary ? 2200 : isRelated ? 750 : 1400;
      const sliceBudget = Math.min(cap, skillBudget - used);
      if (sliceBudget < 160) break;
      const tag = isPrimary ? `NICHE DEEP-PULL (${folder}/${file})` : isRelated ? `CROSS-FUSION (${folder}/${file})` : `${folder}/${file}`;
      const block = `--- ${tag} ---\n${raw.slice(0, sliceBudget)}`;
      chunks.push(block);
      used += block.length + 2;
    }
  }
  return chunks.join('\n\n');
}
