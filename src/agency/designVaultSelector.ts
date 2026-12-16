import fs from 'node:fs';
import path from 'node:path';

interface VaultData {
  superdesign: Array<{ title: string; tags: string; spec: string }>;
  styles: Array<{ name: string; keywords: string; colors: string; effects: string; bestFor: string }>;
  fonts: Array<{ name: string; heading: string; body: string; mood: string; bestFor: string; importUrl: string }>;
  motions: Array<{ category: string; tier: string; trigger: string; duration: string; easing: string; doRule: string }>;
  magicUiRecipes: Array<{ name: string; css: string }>;
  layoutPatterns?: Array<{ name: string; bestFor: string; structure: string }>;
  qaDefectChecks?: string[];
  githubSources?: Array<{ repo: string; topic: string; rules: string[] }>;
  antiAiSlopRules: string[];
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function scoreMatch(haystack: string, keywords: string[]): number {
  const low = haystack.toLowerCase();
  let s = 0;
  for (const k of keywords) if (k && low.includes(k)) s += 2;
  return s;
}

function nicheKeywords(niche: string): string[] {
  const n = String(niche || '').toLowerCase();
  if (/hotel|restaurant|cafe|bakery|food|menu/.test(n)) return ['editorial', 'warm', 'luxury', 'organic', 'restaurant', 'food', 'serif'];
  if (/clinic|dental|doctor|hospital|medical|health/.test(n)) return ['minimal', 'glass', 'clean', 'calm', 'health', 'medical', 'wellness'];
  if (/gym|fitness|salon|spa|beauty|wellness/.test(n)) return ['dark', 'kinetic', 'bold', 'luxury', 'brutal', 'high contrast', 'vibrant'];
  if (/coach|class|academy|school|edtech|tuition/.test(n)) return ['modern', 'playful', 'bento', 'education', 'friendly', 'vibrant'];
  if (/midc|factory|industrial|manufactur|b2b|export|engineer/.test(n)) return ['swiss', 'minimal', 'tech', 'grid', 'corporate', 'industrial', 'saas'];
  if (/real|estate|builder|architect|interior|property/.test(n)) return ['luxury', 'editorial', 'minimal', 'architect', 'serif', 'elegant'];
  return ['modern', 'editorial', 'minimal', 'bento', 'clean'];
}

function loadVault(rootDir: string): VaultData | null {
  const vaultPath = path.join(rootDir, 'skills', 'design-motion-vault', 'vault.json');
  if (!fs.existsSync(vaultPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(vaultPath, 'utf8')) as VaultData;
  } catch {
    return null;
  }
}

export function selectDesignVaultDirective(
  nicheOrOpts: string | { niche?: string; businessName?: string; seedText?: string; rootDir?: string },
  seedTextArg: string = '',
  rootDirArg: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
): string {
  const niche = typeof nicheOrOpts === 'object' && nicheOrOpts !== null
    ? String(nicheOrOpts.niche || 'business')
    : String(nicheOrOpts || 'business');
  const seedText = typeof nicheOrOpts === 'object' && nicheOrOpts !== null
    ? String(nicheOrOpts.seedText || nicheOrOpts.businessName || '')
    : seedTextArg;
  const rootDir = typeof nicheOrOpts === 'object' && nicheOrOpts !== null
    ? String(nicheOrOpts.rootDir || rootDirArg)
    : rootDirArg;

  const vault = loadVault(rootDir);
  if (!vault) return '';

  const kws = nicheKeywords(niche);
  const seed = stableHash(`${niche}::${seedText.slice(0, 120)}`);

  const pickBest = <T,>(arr: T[], toText: (x: T) => string, offset = 0): T | null => {
    if (!arr || !arr.length) return null;
    const ranked = arr
      .map((item) => ({ item, score: scoreMatch(toText(item), kws) }))
      .sort((a, b) => b.score - a.score);
    const topPool = ranked.slice(0, Math.min(8, ranked.length));
    return topPool[(seed + offset) % topPool.length].item;
  };

  const style = pickBest(vault.styles, (s) => `${s.name} ${s.keywords} ${s.bestFor}`);
  const font = pickBest(vault.fonts, (f) => `${f.name} ${f.mood} ${f.bestFor}`);
  const sd = pickBest(vault.superdesign, (p) => `${p.title} ${p.tags} ${p.spec}`);
  const layout = pickBest(vault.layoutPatterns || [], (l) => `${l.name} ${l.bestFor}`);
  const m1 = vault.motions.length ? vault.motions[seed % vault.motions.length] : null;
  const m2 = vault.motions.length > 1 ? vault.motions[(seed + 5) % vault.motions.length] : null;
  const fx1 = vault.magicUiRecipes.length ? vault.magicUiRecipes[seed % vault.magicUiRecipes.length] : null;
  const fx2 = vault.magicUiRecipes.length > 1 ? vault.magicUiRecipes[(seed + 3) % vault.magicUiRecipes.length] : null;

  const lines: string[] = ['[CORPOS PRO DESIGN, MOTION & QA VAULT — UNIQUE PER-CLIENT DIRECTION]'];
  if (style) lines.push(`- Aditi (UX) Visual Style & Colors: ${style.name} (${style.keywords.slice(0, 110)}) | Palette: ${style.colors.slice(0, 100)}`);
  if (font) lines.push(`- Aditi (UX) Typography Pairing: Heading "${font.heading}" + Body "${font.body}" (${font.name}) | Import: ${font.importUrl || 'Google Fonts'}`);
  if (layout) lines.push(`- Aditi (UX) Layout Blueprint (${layout.name}): ${layout.structure}`);
  if (sd) lines.push(`- Superdesign Reference (${sd.title}): ${sd.spec.slice(0, 240)}`);
  if (m1) lines.push(`- Devansh (Motion #1): ${m1.category} (${m1.tier}, ${m1.duration}, ${m1.easing}) — ${m1.doRule.slice(0, 130)}`);
  if (m2) lines.push(`- Devansh (Motion #2): ${m2.category} (${m2.tier}, ${m2.duration}, ${m2.easing}) — ${m2.doRule.slice(0, 130)}`);
  if (fx1 && fx2) lines.push(`- Devansh (Pure-CSS Effects): (1) ${fx1.name}: ${fx1.css} (2) ${fx2.name}: ${fx2.css}`);
  if (vault.qaDefectChecks?.length) lines.push(`- Zoya/Isha (QA Defect Gate): ${vault.qaDefectChecks.slice(0, 6).join(' | ')}`);
  if (vault.antiAiSlopRules?.length) lines.push(`- Anti-AI-Slop Guardrails: ${vault.antiAiSlopRules.join(' ')}`);
  return lines.join('\n');
}

export function buildAgentDesignBrain(
  agentId: string,
  niche: string,
  seedText: string = '',
  rootDir: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
): string {
  const vault = loadVault(rootDir);
  if (!vault) return '';
  const seed = stableHash(`${agentId}::${niche}::${seedText.slice(0, 80)}`);

  if (agentId === 'prod-ux') {
    const s = vault.styles[seed % vault.styles.length];
    const f = vault.fonts[seed % vault.fonts.length];
    const l = (vault.layoutPatterns || [])[seed % Math.max(1, (vault.layoutPatterns || []).length)];
    return [
      '[ADITI UX BRAIN — COLOR, FONT & LAYOUT VARIETY]',
      s ? `Style/Color: ${s.name} | ${s.colors} | Best for: ${s.bestFor}` : '',
      f ? `Font Combo: ${f.heading} + ${f.body} (${f.mood})` : '',
      l ? `Layout: ${l.name} — ${l.structure}` : '',
    ].filter(Boolean).join('\n');
  }
  if (agentId === 'eng-frontend' || agentId === 'eng-dev') {
    const m1 = vault.motions[seed % vault.motions.length];
    const m2 = vault.motions[(seed + 7) % vault.motions.length];
    const fx = vault.magicUiRecipes[seed % vault.magicUiRecipes.length];
    const gh = (vault.githubSources || []).map((g) => `${g.repo}: ${g.rules.slice(0, 2).join('; ')}`).join(' | ');
    return [
      '[DEVANSH FRONTEND & MOTION BRAIN — ZERO-REPEAT EFFECTS]',
      m1 ? `Motion 1: ${m1.category} (${m1.duration}, ${m1.easing}) — ${m1.doRule}` : '',
      m2 ? `Motion 2: ${m2.category} (${m2.duration}, ${m2.easing}) — ${m2.doRule}` : '',
      fx ? `CSS Recipe (${fx.name}): ${fx.css}` : '',
      gh ? `GitHub Motion Knowledge: ${gh}` : '',
    ].filter(Boolean).join('\n');
  }
  if (agentId === 'qa-design-critic' || agentId === 'eng-qa') {
    return [
      '[ZOYA & ISHA QA DEFECT BRAIN]',
      ...(vault.qaDefectChecks || []).map((c, i) => `${i + 1}. ${c}`),
      ...(vault.antiAiSlopRules || []).map((r) => `Anti-Slop: ${r}`),
    ].join('\n');
  }
  return selectDesignVaultDirective(niche, seedText, rootDir);
}
