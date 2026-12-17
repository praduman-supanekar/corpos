import fs from 'node:fs';
import path from 'node:path';
import { buildAgentDesignBrain } from './designVaultSelector.ts';

function readJsonSafe(filePath: string): Record<string, any> | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function loadDepartmentBrainForAgent(
  agentId: string,
  contextSeed: string = '',
  niche: string = 'business',
  rootDir: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
): string {
  const id = String(agentId || '').trim();
  const seed = stableHash(`${id}::${niche}::${contextSeed.slice(0, 80)}`);

  if (id === 'prod-ux' || id === 'eng-frontend' || id === 'qa-design-critic') {
    return buildAgentDesignBrain(id, niche, contextSeed, rootDir);
  }

  const vaultDir = path.join(rootDir, 'skills', 'department-vaults');

  if (id.startsWith('sales-')) {
    const v = readJsonSafe(path.join(vaultDir, 'sales-outreach-vault.json'));
    if (!v) return '';
    const email = v.coldEmailAngles?.[seed % v.coldEmailAngles.length];
    const wa = v.whatsappOpeners?.[seed % v.whatsappOpeners.length];
    const obj = v.objectionPlaybooks?.[seed % v.objectionPlaybooks.length];
    const hook = v.auditHooksForKavya?.[seed % v.auditHooksForKavya.length];
    const gh = (v.githubSources || []).flatMap((g: any) => g.rules || []).slice(0, 4);
    const tones = (v.toneRules || []).slice(0, 4);
    const banned = (v.wordsToAvoid || []).slice(0, 8);
    const ytFw = v.youtubeFrameworks?.[seed % (v.youtubeFrameworks?.length || 1)];
    return [
      `[SALES & OUTREACH BRAIN — ${id}]`,
      email ? `Email Angle (${email.niche}): ${email.subject} | Hook: ${email.hook} | CTA: ${email.cta}` : '',
      wa ? `WhatsApp Opener: ${wa}` : '',
      obj ? `Objection Playbook (${obj.type}): ${obj.reply}` : '',
      hook ? `Audit Hook: ${hook}` : '',
      gh.length ? `GitHub Sales Intel: ${gh.join(' | ')}` : '',
      ytFw ? `Framework (${ytFw.name}): ${ytFw.rule}` : '',
      tones.length ? `Tone Rules: ${tones.join(' | ')}` : '',
      banned.length ? `STRICTLY AVOID WORDS: ${banned.join(', ')}` : '',
    ].filter(Boolean).join('\n');
  }

  if (id.startsWith('mkt-')) {
    const v = readJsonSafe(path.join(vaultDir, 'marketing-seo-vault.json'));
    if (!v) return '';
    const fw = v.copyFrameworks?.[seed % v.copyFrameworks.length];
    const hl = v.headlineFormulas?.[seed % v.headlineFormulas.length];
    const cta = v.ctaFormulas?.[seed % v.ctaFormulas.length];
    const gh = (v.githubSources || []).flatMap((g: any) => g.rules || []).slice(0, 4);
    return [
      `[MARKETING, SEO & COPY BRAIN — ${id}]`,
      fw ? `Copy Framework (${fw.name}): ${fw.formula}` : '',
      hl ? `Headline Pattern: ${hl} | CTA: ${cta}` : '',
      `Anti-Hype Rules: ${(v.antiHypeCopyRules || []).slice(0, 2).join(' ')}`,
      gh.length ? `GitHub Marketing/SEO Intel: ${gh.join(' | ')}` : '',
    ].filter(Boolean).join('\n');
  }

  if (id.startsWith('eng-') || id.startsWith('sec-') || id.startsWith('academy-')) {
    const v = readJsonSafe(path.join(vaultDir, 'engineering-qa-sec-vault.json'));
    if (!v) return '';
    const gh = (v.githubSources || []).flatMap((g: any) => g.rules || []).slice(0, 4);
    return [
      `[ENGINEERING, QA, DEVOPS & SECURITY BRAIN — ${id}]`,
      `Engineering: ${(v.engineeringPatterns || []).slice(0, 2).join(' | ')}`,
      `QA Gate: ${(v.qaDefectMatrix || []).slice(0, 2).join(' | ')}`,
      `Security OWASP: ${(v.securityOwaspChecklist || []).slice(0, 2).join(' | ')}`,
      gh.length ? `GitHub Eng/Sec Intel: ${gh.join(' | ')}` : '',
    ].filter(Boolean).join('\n');
  }

  const v = readJsonSafe(path.join(vaultDir, 'exec-ops-fin-legal-vault.json'));
  if (!v) return '';
  const gh = (v.githubSources || []).flatMap((g: any) => g.rules || []).slice(0, 3);
  return [
    `[EXEC, OPS, FINANCE, LEGAL & DATA BRAIN — ${id}]`,
    `Finance ₹0/mo: ${(v.financeZeroCostRules || []).slice(0, 2).join(' | ')}`,
    `Legal/Privacy: ${(v.legalPrivacyChecklist || []).slice(0, 2).join(' | ')}`,
    `Data/BI: ${(v.dataBiFormulas || []).slice(0, 2).join(' | ')}`,
    gh.length ? `GitHub Efficiency Intel: ${gh.join(' | ')}` : '',
  ].filter(Boolean).join('\n');
}

export function getTodaySkillScheduleIst(
  rootDir: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
  now: Date = new Date(),
): Record<string, any> | null {
  const sched = readJsonSafe(path.join(rootDir, 'skills', 'department-vaults', 'weekly-730am-schedule.json'));
  if (!sched?.days?.length) return null;
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return sched.days.find((d: any) => d.day === dayNames[ist.getUTCDay()]) || sched.days[0];
}

export function loadIndiaVisualSolutionForNiche(
  niche: string = 'business',
  seed: number = 0,
  rootDir: string = (typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.'),
): string {
  const v = readJsonSafe(path.join(rootDir, 'skills', 'department-vaults', 'india-visual-solutions-vault.json'));
  const list = Array.isArray(v?.services) ? v.services : [];
  if (list.length === 0) return '';
  const needle = String(niche || '').toLowerCase();
  const matched = list.find((s: any) =>
    Array.isArray(s.keywords) && s.keywords.some((kw: string) => needle.includes(kw.toLowerCase()))
  ) || list[Math.abs(seed) % list.length];
  if (!matched) return '';
  return [
    '[INDIA VISUAL SOLUTION PLAYBOOK]',
    `Service: ${matched.title} (${matched.priceInr})`,
    `Problem Hook: ${matched.problemHook}`,
    `Visual Build: ${matched.visualSolution}`,
    `Squad: ${(matched.squad || []).join(', ')}`,
  ].join('\n');
}
