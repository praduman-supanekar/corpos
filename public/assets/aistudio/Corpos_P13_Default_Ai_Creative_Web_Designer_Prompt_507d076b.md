# CorpOS v4.17.0 — Part 13: Default-On Live Free AI Creative Web Designer (Gemini -> OpenRouter -> Groq) + Niche-True Motion Fix

You are executing **Part 13** of the CorpOS v4.17.0 upgrade (pure Node.js ESM built-ins, zero external npm dependencies, 100% hermetic `npm test`, zero secrets in SQLite or Git).

## OBJECTIVE
Upgrade CorpOS Web Studio (**Aditi + Devansh + Zoya**) so that **EVERY client website** (single-page, multi-page, and QR micro-app — big or small) uses **Live Free AI Creative Design by DEFAULT** whenever any free key (`CORPOS_GEMINI_KEY`, `CORPOS_OPENROUTER_KEY`, or `CORPOS_GROQ_KEY`) is present in `process.env`, AND permanently remove out-of-place 3D square boxes (`glass_cube`) from non-tech niches like Dental Clinics, Hotels, Salons, Coaching, and Real Estate!

---

## 1. Fix Niche-True Motion in `src/agency/designDnaCatalog.ts` (Zero Random Square Boxes!)
Audit all 24 Design DNA entries in `src/agency/designDnaCatalog.ts` and `renderCreative3DStageSnippet(dna)`:
- **STRICT RULE:** `glass_cube` (rotating 3D square box) is ONLY allowed on Tech / Creative Agency archetypes (`agency_studio` / `GOBO_DARK_WEBGL` / `CUBO_ORBITAL_3D`).
- **REMOVE `glass_cube` completely** from `ALTHEA_CLINICAL_3D` and ALL medical/dental, hotel/cafe, salon/gym, coaching, MIDC, and real estate archetypes!
- Replace non-tech motion snippets with **domain-authentic, luxury Framer-grade motion**:
  - **Clinic / Dental (`ALTHEA_CLINICAL_3D`, `DENTALO_CONVERSION`, `DENTISTRY_TRUST_FEE`):** `'ambient_aurora'` — soft clinical floating light orbs (CSS radial gradients, zero boxy edges), glassmorphism elevation, smooth scroll-reveal (`IntersectionObserver`), and subtle 3D card tilt on hover.
  - **Hotel / Cafe (`MENUMAISON_STICKY`, `LATTE_WARM_EDITORIAL`, `OBSIIDIAN_DARK_DINE`):** `'editorial_parallax'` — warm editorial hover reveal + smooth card lift (zero floating cubes!).
  - **Salon / Gym (`FIT_3D_KINETIC`, `FITNEX_DARK_BOLD`, `BEAUTY_SPA_LUXURY`):** `'kinetic_tilt'` — bold kinetic typography reveal + 3D perspective tilt cards.
  - **Coaching (`COURSETAKE_CURRICULUM`, `TUTORFOLK_RESULTS`, `PLATO_ACADEMY_CLEAN`):** `'stacking_cards'` — smooth scroll-stacking curriculum cards + crisp tab transitions.
  - **MIDC / Industrial (`DATUM_BLUEPRINT_GRID`, `INDUSTRIAL_HEAVY`, `MOULD_PRECISION_SPEC`):** `'blueprint_grid'` — technical architectural hairline grid + spec table hover highlight.
  - **Real Estate (`FORMA_ARCHITECTURAL`, `ARDEN_LUXURY_VILLA`, `AURVEN_RESORT_LIGHT`):** `'architectural_reveal'` — wide-frame editorial reveal + smooth EMI card elevation.
- Keep `@media (prefers-reduced-motion: reduce)` and low-memory mobile Auto-Lite guard (`navigator.deviceMemory <= 2`) intact.

---

## 2. Create `src/agency/aiCreativeEngine.ts` (Default-On Live Free AI Designer)
Use ONLY Node.js ESM built-ins (`fetch`). Zero external npm dependencies.

### A. Automatic 3-Provider Free Failover Chain (`₹0/month`)
Export:
```ts
export interface AiCreativeBuildOptions {
  company: string;
  niche: string;
  city?: string | null;
  owner?: string | null;
  qual?: string | null;
  whatsapp?: string | null;
  services?: string[];
  dna: any; // selected Design DNA from designDnaCatalog.ts
  pageRole?: 'home' | 'landing' | 'qr_app';
  customRequirements?: string[];
  extractedMenuItems?: any[];
  noAi?: boolean; // explicit opt-out (--no-ai)
  fetchImpl?: typeof fetch;
  aiGenerator?: (prompt: string, meta: { provider: string; model: string }) => Promise<string>;
}

export interface AiCreativeBuildResult {
  usedLiveAi: boolean;
  providerUsed: 'gemini' | 'openrouter' | 'groq' | 'template_fallback';
  modelUsed: string;
  html: string | null;
  qaScore?: number;
  fallbackReason?: string;
}
```

Implement **Default-On** behavior with strict safety:
1. **When Live AI Runs Automatically:**
   - Runs by **DEFAULT** on every website build whenever `options.noAi !== true` AND (either `options.aiGenerator` is injected OR (`process.env.CORPOS_HERMETIC_TEST !== '1'` AND at least one free API key exists in `process.env`)).
   - **Hermetic Test Guard:** When `process.env.CORPOS_HERMETIC_TEST === '1'` and neither `aiGenerator` nor `fetchImpl` is injected, NEVER make any live network call — return cleanly `{ usedLiveAi: false, providerUsed: 'template_fallback', html: null, fallbackReason: 'HERMETIC_TEST_MODE' }`.
2. **Exact Free Failover Order:**
   - **#1 Gemini (`CORPOS_GEMINI_KEY` or `CORPOS_GEMINI_API_KEY`):** `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent` (default `process.env.CORPOS_CREATIVE_GEMINI_MODEL || 'gemini-2.5-flash'`).
   - **#2 OpenRouter (`CORPOS_OPENROUTER_KEY` or `CORPOS_OPENROUTER_API_KEY`):** `https://openrouter.ai/api/v1/chat/completions` (default `process.env.CORPOS_CREATIVE_OPENROUTER_MODEL || 'openrouter/free'`).
   - **#3 Groq (`CORPOS_GROQ_KEY` or `CORPOS_GROQ_API_KEY`):** `https://api.groq.com/openai/v1/chat/completions` (default `process.env.CORPOS_CREATIVE_GROQ_MODEL || 'llama-3.3-70b-versatile'`).
   - If Provider #1 returns HTTP 429/5xx/timeout or fails Zoya QA, automatically fail over to Provider #2, then #3!
   - If all fail or offline, return `{ usedLiveAi: false, providerUsed: 'template_fallback', html: null, fallbackReason }` so `web-studio.mjs` seamlessly delivers the polished Niche-True Boutique Template (zero build failures!).
3. **High-Taste Creative Design Prompt:**
   - Instructs the LLM to output **ONLY a single complete, valid, self-contained HTML5 document (`<!DOCTYPE html>...</html>`)** with:
     - Exact client business name, niche, city, owner/doctor, services/prices, and custom requirements (NEVER hallucinating fake phone numbers or placeholder emails!).
     - Selected Design DNA palette, Google Fonts, layout structure, and **niche-authentic animations** (explicitly forbidding random 3D cubes on clinics/hotels/salons/real estate!).
     - Mobile-first responsiveness, smooth `IntersectionObserver` scroll reveals, subtle 3D perspective card hover tilt, accessible contrast, and zero external paid CDNs.
4. **Strict Zoya QA + Security Gate:**
   - Strip markdown fences (` ```html ... ``` `) cleanly.
   - Verify HTML starts with `<!DOCTYPE html>` and ends with `</html>`, contains zero `<script src="http://...">` untrusted scripts, zero `javascript:` XSS, zero leaked API keys (`CORPOS_*_KEY`), and passes **Zoya QA (`score >= 90`)**!
   - If an AI candidate fails Zoya QA or security checks, reject it cleanly and fail over to the next provider (or polished template fallback) — NEVER deliver broken HTML!
   - Never persist any API key in SQLite, logs, or generated HTML.

---

## 3. Wire Default-On AI Creative Mode into `web-studio.mjs`, `qrMicroApps.mjs`, `agencyPipeline.ts` & `cli.mjs`
1. **Default-On Async Creative Builder (`buildCreativeWebsiteAsync` / `buildMultiPageWebsiteAsync`):**
   - Keep existing synchronous functions (`buildWebsiteWithWebStudio`, `buildMultiPageWebsiteWithWebStudio`, `buildQrMicroApp`) working 100% identically so ALL 148 existing tests stay green!
   - Add async default-on wrappers (`buildCreativeWebsiteWithAi`, `buildMultiPageWebsiteWithAi`) that automatically call `generateAiCreativeHtml()` for the primary hero/landing experience (using Gemini -> OpenRouter -> Groq free failover) and fall back seamlessly to the upgraded Niche-True Boutique Template if offline/rate-limited/hermetic.
2. **CLI (`cli.mjs`):**
   - Update `node cli.mjs studio build-multipage` (and `studio build-qr-app`) to run **AI Creative Mode by DEFAULT** whenever free keys are loaded (printing `Creative Engine: LIVE_AI (gemini / openrouter / groq)` or `TEMPLATE_FALLBACK`), and support `--no-ai` flag when an instant offline template build is desired.
   - Also expose `node cli.mjs studio build-ai --company "<name>" --niche "<niche>" [--city "<city>"] [--services "<s1,s2>"] [--style <dna_id>] [--out "<file.html>"]` for 1-command live AI single-page creative builds!

---

## 4. Add Hermetic Automated Tests (`tests/corpos.test.mjs`)
Append **Test 149** and **Test 150** to `tests/corpos.test.mjs`:
- **Test 149:** `Part 13 Niche-True Motion Fix & Default-On AI Creative Engine (aiCreativeEngine.ts): verifies ALTHEA_CLINICAL_3D & all non-tech niches have ZERO glass_cube square boxes (using ambient_aurora / editorial_parallax / kinetic_tilt / blueprint_grid / architectural_reveal), verifies Gemini 429 -> OpenRouter -> Groq automatic failover via mocked fetch, rejects broken/XSS AI HTML via Zoya QA gate, and guarantees zero API key leakage.`
- **Test 150:** `Part 13 Default-On AI Creative Builder & CLI Integration: verifies buildCreativeWebsiteWithAi() runs AI Creative by default when key/generator is available, honors --no-ai / offline fallback cleanly to Niche-True template passing Zoya 100/100 QA, and verifies CLI 'studio build-ai' and 'studio build-multipage --no-ai' execute hermetically.`

---

## VERIFICATION CHECKLIST
1. Run `npm test` — ALL **150 / 150** tests must pass with `0` failures and `0` live network calls.
2. Verify `git status` has zero untracked temp files or secrets.
3. Commit cleanly and push to `main`.
