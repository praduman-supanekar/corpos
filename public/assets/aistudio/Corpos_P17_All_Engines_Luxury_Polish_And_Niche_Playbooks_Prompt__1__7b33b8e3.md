# CorpOS Part 17 — Master Luxury Visual Overhaul: 5-Star Polish Across ALL 6 Signature Engines + 8-Vertical Niche Craft Playbooks + Auto Cloudflare Flux AI Images & Pixabay HD Background Videos

Use **Default** mode in Google AI Studio. Implement all changes cleanly in the `corpos` repository (`Node.js v24+` pure ESM, **zero external npm dependencies**, `₹0/month` free tiers only, **100% hermetic `npm test`**). Preserve all 161 existing passing tests without regressions.

---

## Mission Objective

Elevate CorpOS Web Studio (`studio build-ai`) to a **true ₹50,000+ five-star agency standard** across every vertical by combining:
1. **Rich 8-Vertical Niche Craft Playbooks (`src/agency/nicheCraftPlaybooks.ts`):** 24+ distinct luxury multi-style skins across 8 Indian SMB verticals (Hotels get 4 luxury styles; Real Estate, Clinics/Dental, Salons, Gyms, Coaching, MIDC, and Retail each rotate across 3+ distinct styles so no two competing clients ever look alike).
2. **Auto AI Image & HD Video Studio Engine (`src/agency/autoMediaEngine.ts`):**
   - **Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`, 10,000 free Neurons/day):** Uses the owner's existing env-only `CORPOS_CF_ACCOUNT_ID` + `CORPOS_CF_TOKEN` to auto-generate up to **3 bespoke, text-free, photorealistic studio images per website** (Cover/Hero visual, Signature Dish/Property/Clinic showcase, Ambiance visual) whenever the client did not supply their own photos.
   - **Pixabay Free HD Video Engine (`CORPOS_PIXABAY_KEY`, optional env-only):** Auto-fetches a commercial-safe HD MP4 ambient/scroll background video matched to the business vertical (e.g., charcoal embers/dining for hotels, architectural skyline for real estate, modern clinic, gym training, industrial precision).
   - **Client Photo Priority:** If the client already provided real photos (Part 9 Smart Vision Brain), always prioritize their real photos and only auto-generate missing visual slots.
3. **5-Star Visual Overhaul of ALL 6 Signature Engines (`src/agency/signatureEngines.ts`):** Replace every plain white/notebook surface with dark spotlight studio stages, thick embossed leather/gold-foil hardcovers with real cover imagery, even 6-page `StPageFlip` binding, rich isometric architectural/clinical SVGs, precision industrial CAD assemblies, deduplicated CDN scripts, and zero invented `₹` prices.

---

## Step 1: Create `src/agency/nicheCraftPlaybooks.ts` (8-Vertical Multi-Style Luxury Knowledge Base)

Create `src/agency/nicheCraftPlaybooks.ts` exporting `NICHE_CRAFT_PLAYBOOKS` for all **8 verticals**:
1. `restaurant` (Hotels, Restaurants, Cafes, Cloud Kitchens, Sweet Marts)
2. `real_estate` (Builders, Townships, Villa Projects, Property Consultants)
3. `clinic_dental` (Dental Clinics, Skin/Hair Clinics, Physiotherapy, Multi-Specialty Clinics)
4. `salon_spa` (Luxury Salons, Bridal Studios, Spas, Grooming Lounges)
5. `gym_fitness` (Premium Gyms, CrossFit, Yoga & Pilates Studios)
6. `coaching_academy` (JEE/NEET/UPSC/MPSC Coaching, IELTS, Coding & Music Academies)
7. `midc_industrial` (MIDC Factories, CNC/Precision Parts, Packaging, Solar, B2B Suppliers)
8. `boutique_retail` (Jewellery, Fashion Boutiques, Interior Studios, Electronics Showrooms)

Each vertical MUST define:
- `verticalId`, `keywords[]` (English + Marathi/Hinglish matchers)
- `styleVariants[]` (**3–4 distinct luxury skins per vertical**), each with:
  - `skinId`, `skinName`, `recommendedEngine`
  - `palette`: `{ bg, surface, accent, text, muted, coverBg, coverAccent }` (WCAG-AAA verified contrast `>= 7:1` for body text)
  - `headingFont`, `bodyFont`, `moodNotes`
  - `mediaPrompts`: `{ coverPrompt, featurePrompt, ambiancePrompt, videoQuery }` (clean, photorealistic, `"editorial photography, clean composition, no text, no watermarks"` prompts tailored to that skin)
- `mandatorySections[]`, `conversionWidget`, `trustSignals[]`, and `antiCheapnessRules[]`.

Export:
- `resolveNichePlaybook(niche: string)`
- `selectNicheStyleVariant(brief: { company: string; niche: string }, explicitEffect?: string)` (deterministically rotates distinct skins/engines across competing businesses in the same niche)
- `formatPlaybookPromptBrief(playbook, variant)`

---

## Step 2: Create `src/agency/autoMediaEngine.ts` (Cloudflare Flux AI Images + Pixabay HD Video)

Create `src/agency/autoMediaEngine.ts` with pure `node:fetch` (zero external npm deps, zero secrets in SQLite or HTML):

1. **`generateCloudflareFluxImage({ prompt, accountId, apiToken, steps = 4, fetchImpl })`:**
   - Calls `POST https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell` with Bearer `apiToken` and JSON `{ prompt, num_steps: steps }` (timeout 35s).
   - Handles both `{ result: { image: "<base64>" } }` JSON responses AND raw `image/jpeg` / `image/png` binary `ArrayBuffer` responses, returning `{ ok: true, dataUri: "data:image/jpeg;base64,..." }` or `{ ok: false, error }` gracefully on HTTP 401/403/429/network error (never crashes the build).
2. **`fetchPixabayNicheVideo({ query, apiKey, fetchImpl })`:**
   - Calls `GET https://pixabay.com/api/videos/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&per_page=5&safesearch=true` (timeout 15s).
   - Selects the best medium/large HD MP4 URL (`videos.medium.url || videos.small.url`) and returns `{ ok: true, videoUrl, attribution: "Video via Pixabay" }` or `{ ok: false, error }` cleanly.
3. **`buildAutoMediaPack({ brief, playbook, variant, clientPhotos?, env?, fetchImpl?, disableMedia? })`:**
   - Respects `disableMedia === true` or hermetic test isolation (`CORPOS_HERMETIC_TEST === "1"` unless custom `fetchImpl` is injected).
   - Always prioritizes `clientPhotos` first; for remaining slots (`cover`, `feature`, `ambiance` — max 3 images/build to stay well inside Cloudflare's 10,000 free Neurons/day), calls `generateCloudflareFluxImage` when `CORPOS_CF_ACCOUNT_ID` & `CORPOS_CF_TOKEN` are present.
   - Calls `fetchPixabayNicheVideo` when `CORPOS_PIXABAY_KEY` is present (and no explicit `--video-hero` was passed).
   - Returns `{ coverImageUri, featureImageUri, ambianceImageUri, backgroundVideoUrl, generatedImageCount, videoSource, warnings }`. Never logs or embeds API keys/tokens anywhere in HTML or SQLite.

---

## Step 3: 5-Star Visual Overhaul of ALL 6 Signature Engines (`src/agency/signatureEngines.ts`)

Upgrade **every single one** of the 6 Signature Engines to accept `variant` and `mediaPack` (`coverImageUri`, `featureImageUri`, `ambianceImageUri`, `backgroundVideoUrl`) and render at 5-star agency craft:

1. **`PAGE_FLIP_3D_BOOK` (Real `StPageFlip` 5-Star Royal Hardcover Book):**
   - **Dark Studio Spotlight Table Backdrop:** `.sig-fullbook-stage` gets a rich dark vignette table (`radial-gradient(ellipse at 50% 40%, #2b1810 0%, #120a07 72%, #070403 100%)` or variant dark table) + optional subtle muted looping `backgroundVideoUrl` behind a dark translucent overlay (`opacity: 0.22`) so the studio table feels alive!
   - **Thick Embossed Leatherette & Gold-Foil Front & Back Covers (`.sig-st-page[data-density="hard"]`):**
     - Deep embossed leatherette gradient (`#2d140e` → `#1a0b07` → `#100604` or variant `coverBg`), **double ornamental gold-foil inner border** (`#d4a853`), corner brass brackets, **inline SVG royal monogram crest**, optional framed `coverImageUri` hero medallion/banner on the cover, embossed gold serif display title (`#f5d996`), thick leather spine crease shadow (`inset 22px 0 32px rgba(0,0,0,0.65)`), and a gold-bordered `"Open Folio →"` CTA button.
     - Matching **Royal Hardcover Back Cover** with crest, city/address, and a working `"↺ Flip Back to Cover"` button calling `pageFlip.flip(0)`.
   - **Strict Even 6-Page Binding (`showCover: true`):**
     1. Page 1 (Hard): Embossed Front Cover
     2. Page 2 (Warm Parchment `#faf4e8`): Heritage Story + `ambianceImageUri` framed studio photo + hours
     3. Page 3 (Warm Parchment): Curated Offerings Spread 1 + `featureImageUri` framed studio photo + Tap `+ Add` (never flips page!)
     4. Page 4 (Warm Parchment): Curated Offerings Spread 2 + Tap `+ Add`
     5. Page 5 (Warm Parchment): **Live Order / Enquiry Slip** with `+/-` quantity steppers, exact INR total (zero invented prices!), Guest Name/Table input, and Confirm button
     6. Page 6 (Hard): Matching Embossed Back Cover
   - **Zero Duplicate Scripts:** Deduplicate `<script src="...page-flip.browser.js">` cleanly.

2. **`STICKY_CURTAIN_ISOMETRIC_25D` (Architectural / Clinical Luxury Overhaul):**
   - Rich shaded isometric `<polygon>` architecture/clinical explorer on a dark/pearl studio canvas, paired with `coverImageUri` / `backgroundVideoUrl` hero backdrop and live INR EMI calculator (Real Estate) or treatment timeline & booking (Clinics).

3. **`DIAGONAL_SPLIT_SCISSORS` (Editorial 45° Split + Luxury Before/After Lens):**
   - High-fashion 45° diagonal split with metallic hairline accent, real `coverImageUri` & `featureImageUri` visual panels, and a tactile draggable Before/After Split Lens (`↔`).

4. **`HORIZONTAL_CINEMA_REEL` (Awwwards Pinned Gallery & 3D Glare Cards):**
   - Dark cinema gallery stage with oversized chapter numbers (`01`, `02`, `03`), embedded studio photos in 3D tilt-glare cards, smooth horizontal scrub on desktop + touch snap on mobile, and `+ Select / Enquire` actions.

5. **`SPLIT_PARTS_MAGNETIC_ASSEMBLY` (Precision Industrial / Engineering Stage):**
   - Deep gunmetal CAD grid stage (`#0B1117`), 4 detailed SVG CAD sub-assemblies snapping together on scroll, working **Blueprint CAD Wireframe ↔ Solid Metallic** toggle, optional industrial `backgroundVideoUrl` header, and B2B RFQ quote cart.

6. **`PORTAL_IRIS_ORBIT_STAGE` (Zentry-Inspired Layered 3D Portal):**
   - Scroll-scrubbed circular iris expanding over `coverImageUri` / `backgroundVideoUrl` with Three.js floating wireframe + ambient particles woven around giant kinetic display typography.

---

## Step 4: Wire Into `src/agency/aiCreativeEngine.ts`, `src/agency/securityShield.ts` & `cli.mjs`

1. In `src/agency/aiCreativeEngine.ts`:
   - Resolve `playbook`, `variant`, and run `buildAutoMediaPack(...)` (unless `--no-media` is passed).
   - Inject `formatPlaybookPromptBrief(playbook, variant)` into the Creative Director prompt and pass `variant` + `mediaPack` into `buildSignatureEngineBundle(...)`.
   - Deduplicate any repeated CDN `<script src="...">` tags before Layer 1 & Layer 2 Zoya QA.
   - Ensure Layer 1 Zoya does NOT falsely flag embedded `data:image/...` URIs or `pixabay.com` video URLs.
2. In `src/agency/securityShield.ts`:
   - Update Cloudflare `_headers` CSP to allow `https://cdn.pixabay.com` and `https://pixabay.com` in `media-src` and `img-src` (alongside `data:` and `blob:`).
3. In `cli.mjs`:
   - Add `--no-media` flag to `studio build-ai` and display `Style Skin` and `Auto Media` summary lines (`e.g. 3 Flux AI Images + 1 Pixabay HD Video`).
   - Add `node cli.mjs studio playbooks [--niche <name>] [--json]` to list all 8 Niche Craft Playbooks & 24+ style skins.

---

## Step 5: Add Hermetic Tests in `tests/corpos.test.mjs` (161 → 166 PASS, 0 Fail)

Add 5 new 100% hermetic tests (zero live network calls):
- **Test 162:** `8-Vertical Niche Craft Playbooks & Multi-Style Rotation` — verifies all 8 verticals exist in `NICHE_CRAFT_PLAYBOOKS`, each has `>= 3` luxury skins with WCAG-verified palettes & media prompts, and `selectNicheStyleVariant` rotates distinct skins for competing businesses in the same niche.
- **Test 163:** `PAGE_FLIP_3D_BOOK Luxury Hardcover & Even 6-Page Binding` — verifies dark studio table backdrop, embossed leather/gold hardcover styling (`data-density="hard"`), inline SVG monogram crest, exact 6 pages (even count), `+ Add` order slip steppers, zero duplicate `page-flip.browser.js` `<script>` tags, and zero hallucinated `₹` prices.
- **Test 164:** `All 6 Signature Engines Visual Craft & Deduplicated Scripts` — verifies all 6 Signature Engines mount cleanly across their verticals with zero duplicate `<script>` tags, zero unreplaced `corpos-signature-mount`, and zero broken `#anchor` links.
- **Test 165:** `CLI studio playbooks --json` — verifies `node cli.mjs studio playbooks --json` returns all 8 verticals cleanly.
- **Test 166:** `Auto Media Engine (Cloudflare Flux AI Images + Pixabay HD Video)` — mocks Cloudflare Workers AI `flux-1-schnell` + Pixabay video API fetch, verifies base64 cover/feature/ambiance images & HD video embed cleanly into generated HTML, verifies client-supplied real photos take priority over AI-generated images, verifies CSP `_headers` allows `cdn.pixabay.com`, and confirms ZERO `CORPOS_CF_TOKEN` or `CORPOS_PIXABAY_KEY` leakage into HTML or SQLite.

---

## Verification Checklist
1. Run `npm test` and confirm **166 / 166 tests pass, 0 fail**.
2. Confirm `node cli.mjs studio playbooks` lists all 8 verticals cleanly.
3. Ensure zero external npm dependencies added, zero secrets hardcoded, and clean Node.js v24 ESM execution.
