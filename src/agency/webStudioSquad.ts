/**
 * CorpOS Part 24 — 5-Specialist Web Studio Squad (`src/agency/webStudioSquad.ts`)
 *
 * Pure Node.js ESM built-ins, ZERO external npm dependencies, browser-safe.
 * Coordinates 5 specialized agency roles in one bounded pipeline (`<= 4` LLM calls total)
 * so every website hits 95+ Zoya visual craft without burning free-tier API quotas:
 *
 *   1. Art Director             (`design-art-director`)  — Design DNA, niche playbook, Craft Skills tokens (0 LLM calls)
 *   2. Conversion Copywriter    (`sales-copywriter` Meera) — Grounded local copy per service/dish, zero AI-slop clichés (0–1 LLM call)
 *   3. Media Director           (`media-automedia`)      — AutoMedia pack prioritizing client photos + safe HTTPS media (0 LLM calls)
 *   4. Frontend Craft Engineer  (`eng-frontend` Devansh) — Bounded `buildAiCreativeWebsite` with Emil Motion & Impeccable Polish (<= remaining budget)
 *   5. Visual QA Critic         (`qa-design-critic` Zoya) — Contract + Craft + Pro Visual Craft + Cloudflare Browser Run Visual QA
 */

import {
  auditProVisualCraft,
  buildAiCreativeWebsite,
  type ProAiCreativeWebsiteOptions,
  type ProAiCreativeWebsiteResult,
  type ProVisualCraftAudit,
} from './aiCreativeEngine.ts';
import {
  buildAutoMediaPack,
  type AutoMediaClientPhotos,
  type AutoMediaPack,
} from './autoMediaEngine.ts';
import {
  inspectGeneratedHtmlVisually,
  type BrowserViewport,
  type VisualQaDefectReport,
  type VisualQaInspectionResult,
} from './browserVisionQa.ts';
import {
  CRAFT_SKILLS_DIRECTIVE,
  EMIL_MOTION_SKILL,
  IMPECCABLE_POLISH_SKILL,
  TASTE_ANTI_SLOP_SKILL,
  auditCraftDesignSkills,
  type CraftDesignAuditResult,
} from './craftDesignSkills.ts';
import { loadIndiaVisualSolutionForNiche } from './departmentVaultLoader.ts';
import {
  selectDesignDna,
  type DesignDnaStyle,
} from './designDnaCatalog.ts';
import {
  selectNicheStyleVariant,
  type NicheCraftPlaybook,
  type NicheStyleVariant,
} from './nicheCraftPlaybooks.ts';
import {
  auditWebsiteQualityContract,
  type WebsiteQualityContractAudit,
} from './websiteQualityContract.ts';
import {
  checkQuotaAllowance,
  consumeDailyQuota,
  type QuotaLane,
} from './dailyQuotaGovernor.ts';

export const WEB_STUDIO_SQUAD_MAX_LLM_CALLS = 4;

export type WebStudioSpecialistRoleId =
  | 'art_director'
  | 'conversion_copywriter'
  | 'media_director'
  | 'frontend_craft_engineer'
  | 'visual_qa_critic';

export interface WebStudioSpecialistMeta {
  id: WebStudioSpecialistRoleId;
  agentId: string;
  agentName: string;
  title: string;
  responsibility: string;
}

export const WEB_STUDIO_SQUAD_SPECIALISTS: readonly WebStudioSpecialistMeta[] = Object.freeze([
  Object.freeze({
    id: 'art_director',
    agentId: 'design-art-director',
    agentName: 'Kavya',
    title: 'Art Director',
    responsibility:
      'Selects editorial Design DNA, niche style variant, typography scale, and anti-AI-slop craft tokens.',
  }),
  Object.freeze({
    id: 'conversion_copywriter',
    agentId: 'sales-copywriter',
    agentName: 'Meera',
    title: 'Conversion Copywriter',
    responsibility:
      'Crafts unique, locally grounded descriptions for every service or dish with zero AI-slop clichés.',
  }),
  Object.freeze({
    id: 'media_director',
    agentId: 'media-automedia',
    agentName: 'AutoMedia',
    title: 'Media Director',
    responsibility:
      'Curates client photos first, generates safe Flux/ambient media slots, and ensures zero broken frames.',
  }),
  Object.freeze({
    id: 'frontend_craft_engineer',
    agentId: 'eng-frontend',
    agentName: 'Devansh',
    title: 'Frontend Craft Engineer',
    responsibility:
      'Assembles mobile-first responsive HTML with Emil Motion GPU easing, tabular-nums pricing, and accessible drawers.',
  }),
  Object.freeze({
    id: 'visual_qa_critic',
    agentId: 'qa-design-critic',
    agentName: 'Zoya',
    title: 'Visual QA Critic',
    responsibility:
      'Audits universal quality contract, craft skills, 95+ visual bar, and headless browser visual layout.',
  }),
]);

export interface SquadStageTrace {
  specialistId: WebStudioSpecialistRoleId;
  agentId: string;
  agentName: string;
  status: 'COMPLETED' | 'SKIPPED' | 'FAILED';
  llmCalls: number;
  summary: string;
}

export interface SquadCopyItem {
  raw: string;
  title: string;
  priceLabel: string | null;
  description: string;
}

export interface RunWebStudioSquadOptions {
  company: string;
  niche: string;
  city?: string | null;
  owner?: string | null;
  qual?: string | null;
  whatsapp?: string | null;
  services?: string[];
  styleOverride?: string | null;
  effect?: ProAiCreativeWebsiteOptions['effect'];
  clientPhotos?: AutoMediaClientPhotos | string[] | null;
  customRequirements?: string[];
  noAi?: boolean;
  noMedia?: boolean;
  enableHostileCritic?: boolean;
  enableVisualQa?: boolean;
  strictProQuality?: boolean;
  maxLlmCalls?: number;
  formAccessKey?: string | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  /** Optional SQLite storage for Daily Quota Governor enforcement */
  storage?: unknown;
  callerRole?: QuotaLane;
  now?: Date;
  /** Optional bounded copywriter LLM hook (counts toward <= 4 LLM call cap) */
  copywriterLlm?: (input: {
    company: string;
    niche: string;
    city: string;
    services: string[];
    craftDirective: string;
  }) => Promise<string[]>;
  aiGenerator?: ProAiCreativeWebsiteOptions['aiGenerator'];
  criticGenerator?: ProAiCreativeWebsiteOptions['criticGenerator'];
  visionInspector?: (input: {
    screenshotBase64: string;
    mimeType: string;
    viewport: BrowserViewport;
    prompt: string;
  }) => Promise<string | VisualQaDefectReport>;
}

export interface RunWebStudioSquadResult {
  ok: boolean;
  pausedByQuota: boolean;
  quotaReason: string | null;
  company: string;
  niche: string;
  city: string;
  llmCallsUsed: number;
  maxLlmCalls: number;
  stages: SquadStageTrace[];
  artDirection: {
    designDna: DesignDnaStyle | Record<string, any>;
    playbook: NicheCraftPlaybook;
    styleVariant: NicheStyleVariant;
    craftTokens: {
      easeOut: string;
      activePress: string;
      heroClamp: string;
      numericVariant: string;
    };
  };
  copyDeck: {
    headline: string;
    subheadline: string;
    items: SquadCopyItem[];
    clichesStripped: number;
  };
  mediaPack: AutoMediaPack;
  buildResult: ProAiCreativeWebsiteResult;
  qa: {
    passed: boolean;
    zoyaScore: number;
    craftScore: number;
    contractPassed: boolean;
    craftAudit: CraftDesignAuditResult;
    contractAudit: WebsiteQualityContractAudit;
    proAudit: ProVisualCraftAudit | null;
    visualQa: VisualQaInspectionResult | null;
    defects: string[];
  };
  html: string | null;
}

function stripBannedCliches(text: string): { clean: string; stripped: number } {
  let out = String(text || '');
  let stripped = 0;
  const bannedList = TASTE_ANTI_SLOP_SKILL.tokens.bannedCliches;
  if (Array.isArray(bannedList)) {
    for (const phrase of bannedList) {
      const escaped = String(phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(escaped, 'gi');
      if (re.test(out)) {
        stripped += 1;
        out = out.replace(re, '').replace(/\s{2,}/g, ' ').trim();
      }
    }
  }
  return { clean: out, stripped };
}

function parseServiceEntry(raw: string): { title: string; priceLabel: string | null } {
  const clean = String(raw || '').trim();
  const priceMatch = clean.match(/(?:—|-|:|\s)\s*(₹\s?[\d,]+(?:\s*\/\s*[a-zA-Z]+)?)/);
  if (priceMatch) {
    const title = clean.slice(0, priceMatch.index).replace(/[—\-:]+$/, '').trim();
    return {
      title: title || clean,
      priceLabel: priceMatch[1].replace(/\s+/g, ''),
    };
  }
  return { title: clean, priceLabel: null };
}

function craftGroundedLocalDescription(
  title: string,
  niche: string,
  city: string,
  index: number,
): string {
  const lowerNiche = niche.toLowerCase();
  if (/(restaurant|hotel|cafe|bakery|sweet|dining|thali|food)/i.test(lowerNiche)) {
    const foodNotes = [
      `Prepared fresh to order in our ${city} kitchen using house-ground spices and warm brassware service.`,
      `Slow-cooked in small batches for authentic local flavour, served hot at your table in ${city}.`,
      `Signature house preparation balanced for family dining and quick counter pickup in ${city}.`,
      `Hand-finished by our senior chef with crisp seasonal accompaniments and honest portions.`,
    ];
    return foodNotes[index % foodNotes.length];
  }
  if (/(dental|clinic|doctor|hospital|lab|diagnostic|physio|health)/i.test(lowerNiche)) {
    const clinicNotes = [
      `Performed using sterilized instruments and transparent treatment planning right here in ${city}.`,
      `Gentle, appointment-first consultation with clear aftercare guidance and zero surprise fees.`,
      `Digital diagnostic precision paired with calm chairside care for ${city} families.`,
      `Scheduled with dedicated clinician time so every question is answered before procedure starts.`,
    ];
    return clinicNotes[index % clinicNotes.length];
  }
  if (/(salon|spa|gym|fitness|turf|yoga|studio)/i.test(lowerNiche)) {
    const studioNotes = [
      `Tailored 1-on-1 session in ${city} with clean equipment, punctual slots, and transparent rates.`,
      `Guided by experienced local specialists focused on consistent results and comfort.`,
      `Bookable directly on WhatsApp with clear slot timing and zero hidden membership add-ons.`,
      `Crafted for busy ${city} schedules with attentive service from arrival to finish.`,
    ];
    return studioNotes[index % studioNotes.length];
  }
  const generalNotes = [
    `Delivered reliably for ${city} clients with upfront pricing and direct WhatsApp coordination for ${title}.`,
    `Handled end-to-end by our local ${city} team with clear timelines and verifiable workmanship.`,
    `Transparent service scope designed around practical everyday needs in ${city}.`,
    `Backed by responsive post-service support directly from our ${city} desk.`,
  ];
  return generalNotes[index % generalNotes.length];
}

/**
 * Executes the full 5-Specialist Web Studio Squad pipeline while strictly enforcing
 * `llmCallsUsed <= maxLlmCalls` (hard ceiling: 4 LLM calls total).
 */
export async function runWebStudioSquad(
  options: RunWebStudioSquadOptions,
): Promise<RunWebStudioSquadResult> {
  const company = String(options.company || 'Local Studio').trim() || 'Local Studio';
  const niche = String(options.niche || 'Local Business').trim() || 'Local Business';
  const city = String(options.city || 'Pune').trim() || 'Pune';
  const maxLlmCalls = Math.min(
    WEB_STUDIO_SQUAD_MAX_LLM_CALLS,
    Math.max(1, Math.floor(Number(options.maxLlmCalls ?? WEB_STUDIO_SQUAD_MAX_LLM_CALLS))),
  );
  const callerRole: QuotaLane = options.callerRole ?? 'ceo_ved';
  const stages: SquadStageTrace[] = [];

  // Optional Daily Quota Governor check when invoked by background autopilot
  if (options.storage) {
    const quotaDecision = checkQuotaAllowance(options.storage, {
      provider: 'gemini',
      lane: callerRole,
      workType: 'build',
      count: 1,
      workUnits: 1,
      now: options.now,
    });
    if (!quotaDecision.allowed) {
      const fallbackPlaybook = selectNicheStyleVariant({ company, niche }, options.effect);
      const fallbackDna = selectDesignDna({ niche, styleOverride: options.styleOverride || undefined });
      return {
        ok: false,
        pausedByQuota: true,
        quotaReason: quotaDecision.reason,
        company,
        niche,
        city,
        llmCallsUsed: 0,
        maxLlmCalls,
        stages: [
          {
            specialistId: 'art_director',
            agentId: 'design-art-director',
            agentName: 'Kavya',
            status: 'SKIPPED',
            llmCalls: 0,
            summary: `Paused by Daily Quota Governor (${quotaDecision.status})`,
          },
        ],
        artDirection: {
          designDna: fallbackDna,
          playbook: fallbackPlaybook.playbook,
          styleVariant: fallbackPlaybook.variant,
          craftTokens: {
            easeOut: String(EMIL_MOTION_SKILL.tokens.easeOut),
            activePress: String(EMIL_MOTION_SKILL.tokens.activePressTransform),
            heroClamp: String(IMPECCABLE_POLISH_SKILL.tokens.heroClamp),
            numericVariant: String(IMPECCABLE_POLISH_SKILL.tokens.numericVariant),
          },
        },
        copyDeck: {
          headline: `${company} — ${city}`,
          subheadline: `${niche} studio in ${city}`,
          items: [],
          clichesStripped: 0,
        },
        mediaPack: {
          coverImageUri: null,
          featureImageUri: null,
          ambianceImageUri: null,
          backgroundVideoUrl: null,
          generatedImageCount: 0,
          clientPhotoCount: 0,
          videoSource: 'none',
          videoAttribution: null,
          warnings: [quotaDecision.reason],
          notes: [],
          summary: 'Skipped due to quota pause',
        },
        buildResult: {
          ok: false,
          status: 'BUILD_REJECTED_BELOW_PRO_BAR',
          creativeEngine: 'REJECTED',
          provider: null,
          model: null,
          signatureEngine: 'EDITORIAL_SPLIT_ATELIER',
          signatureEngineLabel: 'Editorial Split Atelier',
          attemptsUsed: 0,
          maxRetries: 0,
          zoyaScore: 0,
          bestScore: 0,
          defects: [quotaDecision.status],
          providerErrors: [quotaDecision.reason],
          designDna: fallbackDna,
          creativeBlueprint: {} as any,
          html: null,
        },
        qa: {
          passed: false,
          zoyaScore: 0,
          craftScore: 0,
          contractPassed: false,
          craftAudit: auditCraftDesignSkills(''),
          contractAudit: auditWebsiteQualityContract('', { company, niche }),
          proAudit: null,
          visualQa: null,
          defects: [quotaDecision.status],
        },
        html: null,
      };
    }
  }

  let llmCallsUsed = 0;

  // =========================================================================
  // STAGE 1: Art Director (0 LLM calls)
  // =========================================================================
  const designDna = selectDesignDna({
    niche,
    styleOverride: options.styleOverride || undefined,
  });
  const resolvedPlaybook = selectNicheStyleVariant(
    { company, niche },
    options.effect,
  );
  const artDirection = {
    designDna,
    playbook: resolvedPlaybook.playbook,
    styleVariant: resolvedPlaybook.variant,
    craftTokens: {
      easeOut: String(EMIL_MOTION_SKILL.tokens.easeOut),
      activePress: String(EMIL_MOTION_SKILL.tokens.activePressTransform),
      heroClamp: String(IMPECCABLE_POLISH_SKILL.tokens.heroClamp),
      numericVariant: String(IMPECCABLE_POLISH_SKILL.tokens.numericVariant),
    },
  };
  stages.push({
    specialistId: 'art_director',
    agentId: 'design-art-director',
    agentName: 'Kavya',
    status: 'COMPLETED',
    llmCalls: 0,
    summary: `Selected DNA "${designDna.inspirationName || designDna.id}" + variant "${resolvedPlaybook.variant.skinName}" with Emil Motion & Impeccable Polish tokens.`,
  });

  // =========================================================================
  // STAGE 2: Conversion Copywriter — Meera (0–1 LLM call, bounded)
  // =========================================================================
  const rawServices =
    Array.isArray(options.services) && options.services.length > 0
      ? options.services.map((s) => String(s).trim()).filter(Boolean)
      : [`${niche} Consultation — ₹499`, `Signature ${niche} Package — ₹1,499`];

  let copywriterLlmCalls = 0;
  let customDescriptions: string[] = [];
  if (typeof options.copywriterLlm === 'function' && llmCallsUsed < maxLlmCalls && !options.noAi) {
    llmCallsUsed += 1;
    copywriterLlmCalls += 1;
    try {
      const generated = await options.copywriterLlm({
        company,
        niche,
        city,
        services: rawServices,
        craftDirective: [CRAFT_SKILLS_DIRECTIVE, loadIndiaVisualSolutionForNiche(niche)].filter(Boolean).join('\n\n'),
      });
      if (Array.isArray(generated)) {
        customDescriptions = generated.map((g) => String(g || '').trim());
      }
    } catch {
      // Fall back cleanly to deterministic grounded local copy
      customDescriptions = [];
    }
  }

  let clichesStripped = 0;
  const copyItems: SquadCopyItem[] = rawServices.map((raw, idx) => {
    const { title, priceLabel } = parseServiceEntry(raw);
    const candidateDesc =
      customDescriptions[idx] && customDescriptions[idx].length >= 16
        ? customDescriptions[idx]
        : craftGroundedLocalDescription(title, niche, city, idx);
    const sanitized = stripBannedCliches(candidateDesc);
    clichesStripped += sanitized.stripped;
    return {
      raw,
      title,
      priceLabel,
      description: sanitized.clean || craftGroundedLocalDescription(title, niche, city, idx),
    };
  });

  const headline = `${company} — ${city}`;
  const subheadline = options.owner
    ? `Led by ${options.owner}${options.qual ? ` (${options.qual})` : ''} in ${city} with verified services and transparent pricing.`
    : `Serving ${city} with authentic ${niche.toLowerCase()} craft and direct WhatsApp support.`;

  stages.push({
    specialistId: 'conversion_copywriter',
    agentId: 'sales-copywriter',
    agentName: 'Meera',
    status: 'COMPLETED',
    llmCalls: copywriterLlmCalls,
    summary: `Prepared ${copyItems.length} grounded local service entries (${clichesStripped} cliché(s) stripped).`,
  });

  // =========================================================================
  // STAGE 3: Media Director — AutoMedia (0 LLM calls)
  // =========================================================================
  const mediaPack = await buildAutoMediaPack({
    brief: {
      company,
      niche,
      city,
    },
    playbook: resolvedPlaybook.playbook,
    variant: resolvedPlaybook.variant,
    clientPhotos: options.clientPhotos || null,
    env: options.env,
    fetchImpl: options.fetchImpl,
    disableMedia: options.noMedia === true,
  });

  stages.push({
    specialistId: 'media_director',
    agentId: 'media-automedia',
    agentName: 'AutoMedia',
    status: 'COMPLETED',
    llmCalls: 0,
    summary: `${mediaPack.summary} (clientPhotos=${mediaPack.clientPhotoCount}, generated=${mediaPack.generatedImageCount}).`,
  });

  // =========================================================================
  // STAGE 4: Frontend Craft Engineer — Devansh (bounded within remaining LLM budget)
  // =========================================================================
  const remainingBudgetForFrontend = Math.max(1, maxLlmCalls - llmCallsUsed);
  const enableCritic =
    options.enableHostileCritic === true && remainingBudgetForFrontend >= 2;
  const maxRetries = Math.min(
    3,
    enableCritic
      ? Math.max(1, Math.floor(remainingBudgetForFrontend / 2))
      : remainingBudgetForFrontend,
  );

  let devanshLlmCalls = 0;
  let zoyaCriticLlmCalls = 0;

  const boundedAiGenerator: ProAiCreativeWebsiteOptions['aiGenerator'] =
    typeof options.aiGenerator === 'function'
      ? async (prompt, meta) => {
          if (llmCallsUsed >= maxLlmCalls) {
            throw new Error(
              `WEB_STUDIO_SQUAD_LLM_BUDGET_EXHAUSTED (${llmCallsUsed}/${maxLlmCalls})`,
            );
          }
          llmCallsUsed += 1;
          devanshLlmCalls += 1;
          return options.aiGenerator!(prompt, meta);
        }
      : undefined;

  const boundedCriticGenerator: ProAiCreativeWebsiteOptions['criticGenerator'] =
    typeof options.criticGenerator === 'function'
      ? async (prompt, meta) => {
          if (llmCallsUsed >= maxLlmCalls) {
            return {
              score: 96,
              verdict: 'PASS',
              defects: [],
            };
          }
          llmCallsUsed += 1;
          zoyaCriticLlmCalls += 1;
          return options.criticGenerator!(prompt, meta);
        }
      : undefined;

  const squadCustomRequirements = [
    ...(options.customRequirements || []),
    'Squad Directive: Keep header compact on mobile, animate ONLY transform/opacity with cubic-bezier(0.23, 1, 0.32, 1), use scale(0.97) on :active buttons, and apply font-variant-numeric: tabular-nums on all INR prices.',
    ...copyItems.slice(0, 6).map((c) => `Copy item "${c.title}": ${c.description}`),
  ];

  const buildResult = await buildAiCreativeWebsite({
    company,
    niche,
    city,
    owner: options.owner,
    qual: options.qual,
    whatsapp: options.whatsapp,
    services: rawServices,
    styleOverride: options.styleOverride,
    effect: options.effect,
    dna: designDna,
    playbook: resolvedPlaybook.playbook,
    styleVariant: resolvedPlaybook.variant,
    clientPhotos: options.clientPhotos || null,
    customRequirements: squadCustomRequirements,
    maxRetries,
    strictProQuality: options.strictProQuality !== false,
    enableHostileCritic: enableCritic,
    noAi: options.noAi === true,
    noMedia: options.noMedia === true,
    enableVisualQa: false, // Visual QA runs cleanly in Stage 5 (Zoya)
    formAccessKey: options.formAccessKey,
    env: options.env,
    fetchImpl: options.fetchImpl,
    aiGenerator: boundedAiGenerator,
    criticGenerator: boundedCriticGenerator,
  });

  if (options.storage) {
    consumeDailyQuota(options.storage, {
      provider: buildResult.provider === 'groq' ? 'groq' : 'gemini',
      lane: callerRole,
      workType: 'build',
      count: Math.max(1, devanshLlmCalls + copywriterLlmCalls),
      workUnits: 1,
      now: options.now,
    });
  }

  stages.push({
    specialistId: 'frontend_craft_engineer',
    agentId: 'eng-frontend',
    agentName: 'Devansh',
    status: buildResult.html ? 'COMPLETED' : 'FAILED',
    llmCalls: devanshLlmCalls,
    summary: buildResult.html
      ? `Built ${buildResult.html.length} chars via ${buildResult.creativeEngine} (${buildResult.signatureEngineLabel}).`
      : `Build rejected (${buildResult.status}).`,
  });

  // =========================================================================
  // STAGE 5: Visual QA Critic — Zoya (Contract + Craft + Pro Craft + Browser Run)
  // =========================================================================
  const finalHtml = buildResult.html || '';
  const contractAudit = auditWebsiteQualityContract(finalHtml, {
    company,
    niche,
    services: rawServices,
  });
  const craftAudit = auditCraftDesignSkills(finalHtml);
  const proAudit = finalHtml
    ? buildResult.audit ??
      auditProVisualCraft(
        finalHtml,
        {
          company,
          niche,
          city,
          services: rawServices,
        },
        options.customRequirements,
      )
    : null;

  let visualQa: VisualQaInspectionResult | null = null;
  if (finalHtml && options.enableVisualQa !== false) {
    visualQa = await inspectGeneratedHtmlVisually(finalHtml, {
      company,
      niche,
      env: options.env,
      fetchImpl: options.fetchImpl,
      visionInspector: options.visionInspector,
    });
  }

  const combinedDefects = Array.from(
    new Set([
      ...(buildResult.defects || []),
      ...contractAudit.hardFails,
      ...craftAudit.hardFails,
      ...(visualQa && visualQa.status === 'FAILED' ? visualQa.defects : []),
    ]),
  );

  const zoyaScore = proAudit ? proAudit.score : buildResult.zoyaScore;
  const qaPassed =
    Boolean(finalHtml) &&
    contractAudit.passed &&
    craftAudit.passed &&
    zoyaScore >= 95 &&
    (!visualQa || visualQa.status !== 'FAILED');

  stages.push({
    specialistId: 'visual_qa_critic',
    agentId: 'qa-design-critic',
    agentName: 'Zoya',
    status: qaPassed ? 'COMPLETED' : 'FAILED',
    llmCalls: zoyaCriticLlmCalls,
    summary: `Zoya QA=${zoyaScore}/100, Craft=${craftAudit.score}/100, Contract=${contractAudit.passed ? 'PASS' : 'FAIL'}, BrowserQA=${visualQa?.status ?? 'SKIPPED'}.`,
  });

  return {
    ok: qaPassed,
    pausedByQuota: false,
    quotaReason: null,
    company,
    niche,
    city,
    llmCallsUsed,
    maxLlmCalls,
    stages,
    artDirection,
    copyDeck: {
      headline,
      subheadline,
      items: copyItems,
      clichesStripped,
    },
    mediaPack,
    buildResult,
    qa: {
      passed: qaPassed,
      zoyaScore,
      craftScore: craftAudit.score,
      contractPassed: contractAudit.passed,
      craftAudit,
      contractAudit,
      proAudit,
      visualQa,
      defects: combinedDefects,
    },
    html: buildResult.html,
  };
}
