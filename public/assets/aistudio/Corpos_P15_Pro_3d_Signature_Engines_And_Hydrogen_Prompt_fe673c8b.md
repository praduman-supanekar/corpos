# CorpOS Part 15 — World-Class 9.5/10 3D & 2.5D Signature Web Studio + `gemini-4-hydrogen` Ladder + Strict Zoya 95+ Auto-Retry

Use **Default** mode in Google AI Studio. Implement all changes cleanly in the `corpos` repository (`Node.js v24+` pure ESM, **zero external npm dependencies**, `₹0/month` free tiers only, **100% hermetic `npm test`**). Do NOT break any of the existing 152 passing tests.

---

## Mission Objective

Upgrade CorpOS Web Studio (`studio build-ai`) from a 7.2/10 single-pass generator into a **9.5–10/10 Awwwards-grade 3D & 2.5D Creative Web Designer & Developer** with:
1. **Free-Tier Frontier Model Ladder:** Upgrade primary model from `gemini-3.5-flash-lite` to **`gemini-4-hydrogen`** (primary) → **`gemini-3.8-flash`** (secondary) → **`gemini-3.5-flash-lite`** (tertiary) → `openrouter` free → `groq` free.
2. **6 Real, Pre-Engineered, 60fps Mobile-Ready Signature Motion & 2.5D/3D Engines (`src/agency/signatureEngines.ts`):** Eliminates LLM visual shortcuts (no more static placeholder boxes!) by deterministically injecting true interactive 3D/2.5D choreography wired to the site's exact brand palette, services, and WhatsApp/booking conversion flows.
3. **Zero Low-Quality Fallback + Zoya 95/100 Strict Craft Gate + Bounded Auto-Retry Loop (Max 3 Attempts):** Completely remove silent low-quality `TEMPLATE_FALLBACK` downgrades from `studio build-ai`. If an AI build scores below **95/100** on Zoya's Visual Craft Audit, Zoya returns exact defect critiques and CorpOS automatically regenerates from scratch (up to `maxRetries = 3` to protect free quota). If all attempts fail to hit 95/100, fail cleanly with `BUILD_REJECTED_BELOW_PRO_BAR` rather than outputting a cheap site.

---

## Step 1: Create `src/agency/signatureEngines.ts`

Create a new TypeScript module `src/agency/signatureEngines.ts` exporting 6 complete, production-grade, mobile-60fps interactive visual engines. Every engine MUST:
- Use only GPU-accelerated CSS properties (`transform`, `opacity`, `clip-path`) plus vanilla JS / GSAP 3.12.5 ScrollTrigger / Three.js r128 (loaded via CDN with graceful pure CSS/JS fallback if offline).
- Respect `@media (prefers-reduced-motion: reduce)`.
- Inherit the generated website's CSS variables (`--corpos-bg`, `--corpos-surface`, `--corpos-accent`, `--corpos-text`, `--corpos-muted`) with rich fallbacks so it blends natively with any of the 24 Design DNAs.
- Work smoothly on both Android mobile Chrome (touch swipe / tap) and desktop (mouse / scroll).

### Required Signature Engine IDs (`SIGNATURE_ENGINES`)

1. **`PAGE_FLIP_3D_BOOK`** (*Best for: Hotels, Restaurants, Cafes, Salons, Boutiques*)
   - True CSS 3D multi-sheet flipbook (`perspective: 1800px`, `transform-style: preserve-3d`, `backface-visibility: hidden`).
   - Clicking, tapping, or swiping left/right flips each physical page naturally (`rotateY(-180deg)`) with dynamic page-turn shadow gradients, front & back printed faces, page numbers, and interactive service/menu items with INR pricing + instant WhatsApp order/booking CTA on the back page.
   - Includes `Prev Page` / `Next Page` controls, touch-swipe detection (`touchstart`/`touchend`), and live page indicator.

2. **`DIAGONAL_SPLIT_SCISSORS`** (*Best for: Salons, Gyms, Luxury Fashion, Architecture, Interior Design*)
   - Full-viewport 45° diagonal split (`clip-path: polygon(...)`) driven by GSAP ScrollTrigger scrub (with native scroll listener fallback) that parts the upper-left and lower-right halves outward to reveal a dramatic showcase stage underneath.
   - Includes an interactive **Before / After Draggable Split Lens** (touch + mouse drag handle) showcasing transformation highlights.

3. **`STICKY_CURTAIN_ISOMETRIC_25D`** (*Best for: Real Estate Builders, Dental/Medical Clinics, Architecture*)
   - True `position: sticky; top: 0; min-height: 85vh` stacked curtain deck panels (`z-index` layered) that physically slide up over the pinned previous chapter on scroll.
   - Includes a real interactive **2.5D Isometric Vector SVG Explorer** (`<svg viewBox="0 0 640 420">` with genuine isometric `<polygon>` top/left/right faces, architectural mullions/glowing plates — NEVER flat `<div>` rectangles!):
     - For Real Estate: clickable isometric tower floors (Lobby, 2 BHK, 3 BHK Sky Villa, Rooftop Infinity Pool) that smoothly elevate (`translateY(-16px)`) on click/tap and update a live floor-spec & INR EMI panel.
     - For Clinics/Other niches: clickable 2.5D stacked service/treatment layers with live clinical workflow & booking drawer.

4. **`HORIZONTAL_CINEMA_REEL`** (*Best for: Hospitality Galleries, Portfolios, Coaching, Multi-Service Brands*)
   - Pinned vertical-to-horizontal cinema gallery track (GSAP ScrollTrigger horizontal scrub on desktop + smooth touch `scroll-snap-type: x mandatory` on mobile) with 3D perspective tilt cards (`rotateX`/`rotateY` + dynamic cursor/touch light glare) and a live chapter progress rail.

5. **`SPLIT_PARTS_MAGNETIC_ASSEMBLY`** (*Best for: MIDC Factories, Engineering, Automotive, Electronics, Tech*)
   - 4 distinct geometric & technical SVG blueprint fragments entering from diagonal/top/left/right off-axis vectors (`translate3d` + `rotate`) that magnetically snap and assemble into a unified solid centerpiece on scroll.
   - Includes an interactive **Blueprint CAD Wireframe ↔ Solid Metal Mode** toggle switch that visually morphs stroke/fill shaders in real time.

6. **`PORTAL_IRIS_ORBIT_STAGE`** (*Best for: Resorts, Luxury Clinics, Jewellery, Flagship Coaching*)
   - Scroll-scrubbed circular portal reveal (`clip-path: circle(...)`) expanding from a focal lens to full-bleed viewport.
   - Layered **Zentry-style Three.js floating wireframe geometry + niche-matched ambient particle aura** woven behind and in front of giant kinetic display typography, paired with a floating bottom glass navigation dock.

### Required Exports from `src/agency/signatureEngines.ts`
- `SIGNATURE_ENGINES`: readonly array of engine metadata (`id`, `label`, `category`, `idealNiches`, `description`, `mobile60fps`).
- `selectSignatureEngineForBrief(brief: { company: string; niche: string; services?: string[] }, explicitEffect?: string)`:
  - If `explicitEffect` matches a valid `SIGNATURE_ENGINES` ID, return it.
  - Otherwise map the business niche to its curated shortlist and deterministically rotate using a hash of `company + niche` so two businesses in the same niche automatically receive distinct unique visual experiences.
- `buildSignatureEngineBundle(engineId, brief, designDna)`:
  - Returns `{ engineId, label, css, html, script, microDelightsCss, microDelightsScript }`.
  - `microDelightsCss` & `microDelightsScript` add universal Awwwards polish across every build: scroll progress bar, kinetic scroll-velocity headline skew, 3D tilt-glare cards, floating glass pill dock, and a lightweight Three.js ambient particle canvas (with safe fallback if WebGL is unavailable).
- `injectSignatureEngineIntoHtml(rawHtml: string, bundle)`:
  - Injects `css` + `microDelightsCss` before `</head>`.
  - Replaces `<div id="corpos-signature-mount"></div>` (or inserts cleanly right after the hero `</header>` or first `</section>`, or before `</main>`/`</body>`) with `<section id="corpos-signature-stage" data-signature-engine="${bundle.engineId}">...</section>`.
  - Injects `script` + `microDelightsScript` cleanly before `</body>`.

---

## Step 2: Upgrade `src/agency/aiCreativeEngine.ts`

Refactor `src/agency/aiCreativeEngine.ts` with the following exact upgrades:

### 1. Frontier ₹0 Free Model Priority Ladder
Update the provider/model execution ladder in `aiCreativeEngine.ts` (and keep `ModelGateway` compatible):
1. `gemini` → **`gemini-4-hydrogen`** (Primary — highest Free Tier Gemini 4 model, `maxOutputTokens: 16384`, `timeoutMs: 75000`)
2. `gemini` → **`gemini-3.8-flash`** (Secondary — Full Flash, `maxOutputTokens: 16384`, `timeoutMs: 65000`)
3. `gemini` → **`gemini-3.5-flash-lite`** (Tertiary — high-quota Free backup, `maxOutputTokens: 16384`, `timeoutMs: 60000`)
4. `openrouter` (free tier model, `maxOutputTokens: 8192`, `timeoutMs: 60000`)
5. `groq` (free tier model, `maxOutputTokens: 8192`, `timeoutMs: 60000`)

Allow overriding via env var `CORPOS_CREATIVE_MODEL` if explicitly set.

### 2. World #1 3D/2.5D Creative Director System Prompt
Upgrade the prompt sent to `gemini-4-hydrogen` / `gemini-3.8-flash`:
- Role: World #1 Awwwards Site-of-the-Year 3D/2.5D Creative Director & Frontend Architect.
- Require a complete, single-file `<!DOCTYPE html>...</html>` with:
  - Bespoke editorial typography (paired Google Fonts matching the Design DNA), rich CSS variables (`--corpos-bg`, `--corpos-surface`, `--corpos-accent`, `--corpos-text`, `--corpos-muted`), asymmetric high-craft layouts, generous whitespace, and WCAG-accessible contrast.
  - Explicit `<div id="corpos-signature-mount"></div>` placement right after the Hero section so CorpOS locks in the selected 60fps Signature Engine seamlessly.
  - Real localized Indian SMB conversion elements: every requested service rendered with crisp INR (`₹`) pricing, interactive calculator/booking/order modal, WhatsApp CTA, and mobile-first responsive CSS.
  - Strict prohibition on placeholder lorem ipsum, broken tags, or unrequested generic filler.
  - When retrying (Attempt 2 or 3), inject Zoya's exact `critiqueDefects` list into the prompt with strict instructions to fix every single listed flaw from scratch.

### 3. Zoya 95/100 Strict Pro Visual Craft Audit (`auditProVisualCraft`)
Add/upgrade Zoya's craft scorer (`0–100`, passing threshold = **`95`** for `studio build-ai`):
- **Structural & Security Checks (35 pts):** Valid `<!DOCTYPE html>`..`</html>`, responsive `<meta name="viewport">`, zero unescaped dangerous XSS sinks (`javascript:`, `<script>alert`, `eval(`), balanced `<script>`/`<style>` tags.
- **Signature 3D/2.5D Engine Verification (30 pts):** Verifies `data-signature-engine="..."` is mounted, contains real GPU-accelerated 3D/scroll primitives (`preserve-3d` / `clip-path` / `position: sticky` / isometric `<polygon` / horizontal reel transform), interactive JS event listeners, and ZERO lazy empty placeholder boxes (e.g., rejects static `#building-graphic` with empty divs).
- **Editorial Craft & Brand Fidelity (20 pts):** CSS custom properties palette, Google Fonts / editorial typography, business name + city + requested services present, zero lorem ipsum.
- **Conversion & Mobile Polish (15 pts):** Working interactive CTA/booking/WhatsApp/calculator controls, floating glass dock / scroll progress bar, responsive media queries (`@media`).
- Returns `{ score, passed: score >= 95, defects: string[], breakdown }`.

### 4. Zero Low-Quality Fallback + Bounded Auto-Retry Loop (`maxRetries = 3`)
- Default `strictProQuality: true` and `maxRetries: 3` (clamped `1..3`) on `buildAiCreativeWebsite(...)`.
- **Execution Loop:**
  - Loop `attempt = 1` to `maxRetries`:
    - Call the next healthy model in the free priority ladder (`gemini-4-hydrogen` first; on HTTP 429/timeout/5xx fail over automatically to `gemini-3.8-flash` → `gemini-3.5-flash-lite` → `openrouter` → `groq`).
    - Extract clean `<!DOCTYPE html>...</html>`, inject the selected `SignatureEngineBundle` via `injectSignatureEngineIntoHtml`, and run `auditProVisualCraft`.
    - If `audit.score >= 95`, immediately return success with `creativeEngine: "LIVE_AI"`, `provider`, `model`, `signatureEngine`, `attemptsUsed`, `zoyaScore: audit.score`, `html`.
    - If `audit.score < 95`, record `audit.defects` and automatically restart from scratch on the next attempt with Zoya's critique injected.
- **NO Low-Quality Template Fallback:**
  - When `strictProQuality` is `true` (the default for `studio build-ai`), **NEVER** silently fall back to `TEMPLATE_FALLBACK`!
  - If all attempts fail or stay below `95/100`, return `{ ok: false, status: "BUILD_REJECTED_BELOW_PRO_BAR", bestScore, attemptsUsed, defects, providerErrors }` (and exit non-zero in CLI) so a low-quality page is never delivered to a client.
  - Preserve existing `--no-ai` explicit flag strictly for offline/local preview testing (labeled `OFFLINE_SIGNATURE_ENGINE`, still mounting the real Signature Engine rather than a flat legacy template).

---

## Step 3: Upgrade `cli.mjs`

1. Update `node cli.mjs studio build-ai` to support:
   - `--effect <SIGNATURE_ENGINE_ID>` (optional override; auto-selected & rotated by niche when omitted)
   - `--max-retries <1-3>` (default `3`)
2. Add `node cli.mjs studio engines [--json]` to list all 6 Signature Engines with their ideal niches and capabilities.
3. Update the `studio build-ai` CLI summary output to clearly display:
   - `Creative Engine:   LIVE_AI (gemini / gemini-4-hydrogen)` (or whichever ladder model succeeded)
   - `Signature Engine:  <ENGINE_ID> (<Label>)`
   - `Quality Loop:      Attempt <N>/<Max> · Zoya Pro Craft <Score>/100 (PASSED)`
   - On `BUILD_REJECTED_BELOW_PRO_BAR`, print the exact `bestScore`, `defects`, and `providerErrors` clearly and exit with code `1`.

---

## Step 4: Add Hermetic Tests in `tests/corpos.test.mjs`

Add 4 new hermetic tests (bringing total from **152** to **156**, zero real network calls, 100% deterministic):
- **Test 153:** `Signature Engines catalog & niche rotation` — verifies all 6 engines (`PAGE_FLIP_3D_BOOK`, `DIAGONAL_SPLIT_SCISSORS`, `STICKY_CURTAIN_ISOMETRIC_25D`, `HORIZONTAL_CINEMA_REEL`, `SPLIT_PARTS_MAGNETIC_ASSEMBLY`, `PORTAL_IRIS_ORBIT_STAGE`) render genuine CSS 3D / clip-path / isometric SVG `<polygon>` + interactive JS, and `selectSignatureEngineForBrief` rotates distinct engines for different businesses in the same niche.
- **Test 154:** `Gemini 4 Hydrogen → 3.8 Flash ladder & Zoya 95+ Auto-Retry` — mocks Attempt 1 returning sub-95 HTML (e.g. missing conversion CTA / lorem ipsum) and Attempt 2 returning full high-craft HTML; verifies Zoya rejects Attempt 1, feeds defects into Attempt 2, injects the Signature Engine, and passes at `>= 95/100` with `attemptsUsed === 2`.
- **Test 155:** `Zero Low-Quality Fallback enforcement` — mocks all 3 attempts failing or returning flat low-quality output; verifies `buildAiCreativeWebsite` refuses to emit `TEMPLATE_FALLBACK` and returns `status: "BUILD_REJECTED_BELOW_PRO_BAR"` with `ok: false`.
- **Test 156:** `CLI studio engines --json` — runs `node cli.mjs studio engines --json` and verifies all 6 Signature Engines are returned with valid metadata.

---

## Verification Checklist (Run Before Finishing)
1. Run `npm test` and confirm **156 / 156 tests pass, 0 fail**.
2. Confirm `node cli.mjs studio engines` prints all 6 Signature Engines cleanly.
3. Ensure zero external npm packages were added to `package.json`, zero secrets/keys were hardcoded, and all files compile/run cleanly under Node.js v24 ESM.
