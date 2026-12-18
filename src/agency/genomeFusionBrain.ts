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

  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const entries: GenomeEntry[] = index.entries || [];
  const byVault = (id: string) => entries.filter((e) => e.vault === id);

  const chosen: GenomeEntry[] = [
    ...pickMultiple(byVault('motion-graphics'), 2, `${clientSeed}:motion`),
    ...pickMultiple(byVault('micro-animations'), 2, `${clientSeed}:micro`),
    ...pickMultiple(byVault('layouts-architecture'), 2, `${clientSeed}:layout`),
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
[CORPOS COMMON-SENSE DESIGN & MOTION RULES]
1. TARGET-FIRST SELECTION: Open and follow ONLY the matched niche folder + current layer folders. Never mix incompatible niche styles.
2. LAYER-BY-LAYER EXECUTION:
   - Layer 1 (UI & Structure for Stitch): Use Niche Blueprint + Layouts + Color Grading + Typography to craft a 100% unique custom layout.
   - Layer 2 (Motion, 3D & Micro-UI): Add ONLY animations that serve the business goal and keep 60fps on budget Android phones.
3. NICHE TASTE MATRIX (COMMON SENSE):
   - Wedding: Royal 3D wax-seal envelope, gentle floating petals/gold dust, slow scroll reveal. Never neon/tech glitches.
   - Clinic / MIDC / Coaching: Trustworthy, fast micro-interactions (fade-up, crisp hover, instant forms). Never party particles or heavy 3D.
   - Hotel / Catering / Catalogue: Instant <1s load, snappy filter tabs, smooth WhatsApp cart/estimator drawer. Never slow splash intros.
   - Real Estate / Plot Map: Interactive SVG/EMI precision, subtle architectural parallax. Keep plot numbers 100% crisp and unobstructed.
   - Salon / Gym: Editorial contrast, sleek tab transitions, bold typography.
`.trim();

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

export function buildDynamicLayerSkillPack(
  rootDir: string,
  nicheHint: string,
  layer: 'layer1-ui' | 'layer2-motion',
  maxChars = 4200
): string {
  const vaultRoot = path.join(rootDir, 'skills/genome-vault');
  if (!fs.existsSync(vaultRoot)) return COMMON_SENSE_TASTE_RULES;

  const nicheVault = resolveNicheVaultName(nicheHint);
  const folders =
    layer === 'layer1-ui'
      ? [nicheVault, 'layouts-architecture', 'color-grading', 'typography-fonts']
      : ['motion-graphics', 'micro-animations', nicheVault];

  const chunks: string[] = [COMMON_SENSE_TASTE_RULES, `[ACTIVE VAULT TARGET: ${nicheVault} | LAYER: ${layer}]`];
  let used = chunks.join('\n').length;

  for (const folder of folders) {
    const dir = path.join(vaultRoot, folder);
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir).filter((f) => /\.(md|txt|html|css)$/i.test(f)).sort();
    for (const file of entries) {
      if (used >= maxChars) break;
      const raw = fs.readFileSync(path.join(dir, file), 'utf8').trim();
      const sliceBudget = Math.min(900, maxChars - used);
      if (sliceBudget < 120) break;
      const snippet = raw.slice(0, sliceBudget);
      const block = `--- ${folder}/${file} ---\n${snippet}`;
      chunks.push(block);
      used += block.length + 2;
    }
  }
  return chunks.join('\n\n');
}
