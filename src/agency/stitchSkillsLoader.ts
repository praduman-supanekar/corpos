import fs from 'node:fs';
import path from 'node:path';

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

  if (directives.length === 0) return basePrompt;

  return [
    basePrompt,
    '',
    'APPLY THESE VERIFIED CORPOS DESIGN & STITCH SKILL STANDARDS (Anti-AI-Slop, 8px rhythm, crisp mobile-first typography, real interactive JS widgets, zero fake AI client photos):',
    ...directives,
  ].join('\n\n');
}
