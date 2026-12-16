import fs from 'node:fs';
import path from 'node:path';

interface VaultData {
  superdesign: Array<{ title: string; tags: string; spec: string }>;
  styles: Array<{ name: string; keywords: string; colors: string; effects: string; bestFor: string }>;
  fonts: Array<{ name: string; heading: string; body: string; mood: string; bestFor: string; importUrl: string }>;
  motions: Array<{ category: string; tier: string; trigger: string; duration: string; easing: string; doRule: string }>;
  magicUiRecipes: Array<{ name: string; css: string }>;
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
  const n = niche.toLowerCase();
  if (/hotel|restaurant|cafe|bakery|food|menu/.test(n)) return ['editorial', 'warm', 'luxury', 'organic', 'restaurant', 'food', 'serif'];
  if (/clinic|dental|doctor|hospital|medical|health/.test(n)) return ['minimal', 'glass', 'clean', 'calm', 'health', 'medical', 'wellness'];
  if (/gym|fitness|salon|spa|beauty|wellness/.test(n)) return ['dark', 'kinetic', 'bold', 'luxury', 'brutal', 'high contrast', 'vibrant'];
  if (/coach|class|academy|school|edtech|tuition/.test(n)) return ['modern', 'playful', 'bento', 'education', 'friendly', 'vibrant'];
  if (/midc|factory|industrial|manufactur|b2b|export|engineer/.test(n)) return ['swiss', 'minimal', 'tech', 'grid', 'corporate', 'industrial', 'saas'];
  if (/real|estate|builder|architect|interior|property/.test(n)) return ['luxury', 'editorial', 'minimal', 'architect', 'serif', 'elegant'];
  return ['modern', 'editorial', 'minimal', 'bento', 'clean'];
}

export function selectDesignVaultDirective(
  niche: string,
  seedText: string = '',
  rootDir: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
): string {
  const vaultPath = path.join(rootDir, 'skills', 'design-motion-vault', 'vault.json');
  if (!fs.existsSync(vaultPath)) return '';
  let vault: VaultData;
  try {
    vault = JSON.parse(fs.readFileSync(vaultPath, 'utf8')) as VaultData;
  } catch {
    return '';
  }

  const kws = nicheKeywords(niche);
  const seed = stableHash(`${niche}::${seedText.slice(0, 120)}`);

  const pickBest = <T,>(arr: T[], toText: (x: T) => string): T | null => {
    if (!arr || !arr.length) return null;
    const ranked = arr
      .map((item) => ({ item, score: scoreMatch(toText(item), kws) }))
      .sort((a, b) => b.score - a.score);
    const topPool = ranked.slice(0, Math.min(6, ranked.length));
    return topPool[seed % topPool.length].item;
  };

  const style = pickBest(vault.styles, (s) => `${s.name} ${s.keywords} ${s.bestFor}`);
  const font = pickBest(vault.fonts, (f) => `${f.name} ${f.mood} ${f.bestFor}`);
  const sd = pickBest(vault.superdesign, (p) => `${p.title} ${p.tags} ${p.spec}`);
  const motion = vault.motions.length ? vault.motions[seed % vault.motions.length] : null;
  const fx1 = vault.magicUiRecipes.length ? vault.magicUiRecipes[seed % vault.magicUiRecipes.length] : null;
  const fx2 = vault.magicUiRecipes.length > 1 ? vault.magicUiRecipes[(seed + 2) % vault.magicUiRecipes.length] : null;

  const lines: string[] = ['[CORPOS PRO DESIGN & MOTION VAULT — UNIQUE PER-CLIENT DIRECTION]'];
  if (style) {
    lines.push(`- Visual Style: ${style.name} (${style.keywords.slice(0, 110)}) | Palette Cue: ${style.colors.slice(0, 90)}`);
  }
  if (font) {
    lines.push(`- Typography Pairing: Heading "${font.heading}" + Body "${font.body}" (${font.name}) | Import: ${font.importUrl || 'Google Fonts'}`);
  }
  if (sd) {
    lines.push(`- Superdesign Reference (${sd.title}): ${sd.spec.slice(0, 240)}`);
  }
  if (motion) {
    lines.push(`- Motion Choreography: ${motion.category} (${motion.tier}, ${motion.duration}, easing ${motion.easing}) — ${motion.doRule.slice(0, 120)}`);
  }
  if (fx1 && fx2) {
    lines.push(`- Signature Micro-Interactions (MagicUI/Uiverse Pure CSS): (1) ${fx1.name}: ${fx1.css} (2) ${fx2.name}: ${fx2.css}`);
  }
  if (vault.antiAiSlopRules?.length) {
    lines.push(`- Anti-AI-Slop Guardrails: ${vault.antiAiSlopRules.join(' ')}`);
  }
  return lines.join('\n');
}
