/**
 * CorpOS Multi-Fusion Genome Brain
 * Lazily reads skills/genome-vault/index.json (zero RAM bloat on mobile)
 * and fuses MULTIPLE skills per craft (2-3 motion + 2-3 micro-animations +
 * layouts + typography + color grading + niche) into a unique DNA per site.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface GenomeEntry {
  vault: string;
  file: string;
  repo: string;
  stars: number;
  topics: string[];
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

  // Multi-fusion blend: 2-3 motion, 2-3 micro-animations, 2 layouts, 1-2 fonts, 1-2 color systems, 2 niche skills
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
    ? `## CORPOS MULTI-FUSION GENOME DNA (Seed: ${clientSeed})\nBlend these distinct motion, animation, layout, typography, color, and niche architectures into ONE 100% original website (never clone a single template):\n\n${blocks.join('\n\n')}`
    : '';

  return {
    seed: clientSeed,
    nicheVault,
    selectedFiles: chosen.map((c) => c.file),
    promptContext,
  };
}
