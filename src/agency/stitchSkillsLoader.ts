import fs from 'node:fs';
import path from 'node:path';
import { selectDesignVaultDirective } from './designVaultSelector.ts';

const NICHE_MOTION_RULES: Record<string, string> = {
  hotel: 'STYLE: Warm Editorial / Fast Mobile. USE: Animate.css OR Lenis + GSAP ScrollTrigger (0.4s-0.7s subtle fades). FORBIDDEN: tsParticles, cartoon Rough.js, confetti.',
  clinic: 'STYLE: Clean Medical Trust. USE: Animate.css OR minimal GSAP opacity/y fade ONLY. FORBIDDEN: Rough.js cartoon, confetti, neon bursts, particles.',
  salon: 'STYLE: Luxury Apple Minimal. USE: Lenis + GSAP (ScrollTrigger, SplitText) + Magic UI spotlight/shimmer. FORBIDDEN: cartoon borders, loud bounce.',
  coaching: 'STYLE: Modern Interactive EdTech. USE: Magic UI / Motion Primitives counters + bento cards + Canvas-Confetti ONLY on form submit. FORBIDDEN: nonstop loops.',
  midc: 'STYLE: Crisp Pro B2B SaaS. USE: GSAP ScrollTrigger clean reveals + Magic UI animated-number/bento-grid. FORBIDDEN: cartoon, confetti, heavy particles.',
  realestate: 'STYLE: Luxury Architectural Minimal. USE: Lenis + GSAP ScrollTrigger + smooth image reveal. FORBIDDEN: cartoon, confetti, heavy particles.',
  cartoon: 'STYLE: Hand-Drawn Cartoon / Playful. USE: Rough.js + GSAP (CustomBounce/CustomWiggle) or Anime.js + Mo.js click bursts. FORBIDDEN: mixing luxury minimalism.',
};

function resolveMotionRule(niche: string): string {
  const n = niche.toLowerCase().trim();
  if (NICHE_MOTION_RULES[n]) return NICHE_MOTION_RULES[n];
  if (/gym|fitness|crossfit|yoga|pilates|wellness|spa|salon|beauty|parlour/.test(n)) {
    return 'STYLE: Kinetic Luxury & Fitness. USE: Lenis + GSAP (ScrollTrigger, SplitText) + Magic UI spotlight/shimmer + animated KPI counters. FORBIDDEN: cartoon borders, loud bounce.';
  }
  if (/hotel|restaurant|cafe|bakery|dhaba|catering|food|resort|menu/.test(n)) {
    return NICHE_MOTION_RULES.hotel;
  }
  if (/clinic|hospital|dental|doctor|pathology|lab|medical|pharma|health/.test(n)) {
    return NICHE_MOTION_RULES.clinic;
  }
  if (/coach|class|academy|school|college|tuition|edtech|institute|course/.test(n)) {
    return NICHE_MOTION_RULES.coaching;
  }
  if (/midc|factory|industrial|manufactur|b2b|saas|tech|software|export|engineer/.test(n)) {
    return NICHE_MOTION_RULES.midc;
  }
  if (/real\s*estate|builder|property|architect|interior|construction|villa|flat/.test(n)) {
    return NICHE_MOTION_RULES.realestate;
  }
  if (/shop|store|jewel|boutique|ecommerce|retail|fashion|clothing|brand/.test(n)) {
    return 'STYLE: High-Converting Retail / Storefront. USE: GSAP ScrollTrigger product reveals + Magic UI shimmer/border-beam + Canvas-Confetti ONLY on order confirmation. FORBIDDEN: slow >1s intros, heavy particles.';
  }
  if (/cartoon|comic|kids|toy|game|play|indie|sketch|creative/.test(n)) {
    return NICHE_MOTION_RULES.cartoon;
  }
  return 'STYLE: Crisp Modern Editorial + Motion. USE: Suitable motion graphics (GSAP ScrollTrigger + Lenis OR Magic UI micro-interactions, max 2-3 libraries), GPU-only transform/opacity, mandatory prefers-reduced-motion.';
}

const NICHE_DESIGN_HINTS: Record<string, string[]> = {
  hotel: ['airbnb', 'stripe', 'notion', 'framer', 'editorial'],
  clinic: ['linear', 'apple', 'cal', 'vercel', 'mint'],
  salon: ['framer', 'raycast', 'apple', 'luxury', 'noir'],
  coaching: ['notion', 'duolingo', 'coursera', 'stripe', 'linear'],
  midc: ['vercel', 'github', 'supabase', 'cloudflare', 'linear'],
  realestate: ['airbnb', 'apple', 'framer', 'editorial', 'stripe'],
};

function walkMdFiles(dir: string, maxDepth = 4, out: string[] = []): string[] {
  if (maxDepth < 0 || !fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMdFiles(full, maxDepth - 1, out);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

function readSnippet(filePath: string, maxChars: number): string {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    return raw.length > maxChars ? raw.slice(0, maxChars) + '...' : raw;
  } catch {
    return '';
  }
}

export function enrichStitchPromptWithSkills(
  niche: string,
  basePrompt: string,
  rootDir: string = process.cwd(),
): string {
  const skillsDir = path.join(rootDir, 'skills');
  if (!fs.existsSync(skillsDir)) return basePrompt;

  const directives: string[] = [];

  // A. CorpOS Premium Web Studio SOP (16-video synthesis)
  const studioSkill = path.join(skillsDir, 'corpos-premium-web-studio', 'SKILL.md');
  if (fs.existsSync(studioSkill)) {
    const text = readSnippet(studioSkill, 1200);
    if (text) directives.push(`[CORPOS STUDIO SOP]\n${text}`);
  }

  // B. Official Stitch Skills (enhance-prompt / design-md)
  const officialDir = path.join(skillsDir, 'stitch-pack', 'official-stitch-skills');
  const officialFiles = walkMdFiles(officialDir, 4).filter((f) =>
    /enhance-prompt|design-md|react-components/i.test(f),
  );
  if (officialFiles.length > 0) {
    const text = readSnippet(officialFiles[0], 700);
    if (text) directives.push(`[OFFICIAL STITCH SKILL]\n${text}`);
  }

  // C. Niche-matched DESIGN.md from design-systems-67
  const dsDir = path.join(skillsDir, 'stitch-pack', 'design-systems-67');
  const hints = NICHE_DESIGN_HINTS[niche.toLowerCase()] || ['linear', 'stripe'];
  const dsFiles = walkMdFiles(dsDir, 4).filter((f) => /design\.md$|skill\.md$/i.test(f));
  const matched = dsFiles.find((f) =>
    hints.some((h) => f.toLowerCase().includes(h)),
  );
  if (matched) {
    const text = readSnippet(matched, 900);
    if (text) {
      directives.push(`[DESIGN SYSTEM REFERENCE: ${path.basename(path.dirname(matched))}]\n${text}`);
    }
  }

  // D. CorpOS Web Motion Master Playbook + Niche Motion Routing + GSAP Performance Guardrails
  const motionRule = resolveMotionRule(niche);
  directives.push(`[NICHE MOTION RULE (${niche})]\n${motionRule}`);

  const motionSkill = path.join(skillsDir, 'web-motion-master', 'SKILL.md');
  if (fs.existsSync(motionSkill)) {
    const text = readSnippet(motionSkill, 320);
    if (text) directives.push(`[CORPOS MOTION PLAYBOOK]\n${text}`);
  }

  const gsapPerfSkill = path.join(skillsDir, 'gsap-performance', 'SKILL.md');
  if (fs.existsSync(gsapPerfSkill)) {
    const text = readSnippet(gsapPerfSkill, 260);
    if (text) directives.push(`[GSAP PERFORMANCE GUARDRAILS]\n${text}`);
  }

  // E. Multi-Style Design & Motion Pro Vault (Superdesign + Genjutsu + MagicUI/Uiverse)
  const vaultDirective = selectDesignVaultDirective(niche, basePrompt, rootDir);
  if (vaultDirective) directives.push(vaultDirective);

  if (directives.length === 0) return basePrompt;

  return [
    basePrompt,
    '',
    'APPLY THESE VERIFIED CORPOS DESIGN & STITCH SKILL STANDARDS (Anti-AI-Slop, 8px rhythm, crisp mobile-first typography, real interactive JS widgets, zero fake AI client photos):',
    ...directives,
  ].join('\n\n');
}
