# CorpOS v4.18.0 — Part 14: 2026–2027 Awwwards Creative Matrix (12 Scroll Mechanics × 8 Geometries × 10 Micro-FX × 8 Niche 2.5D Scrollytelling Modules) + `LIVE_AI` 404 Fix

You are executing **Part 14** of the CorpOS v4.18.0 upgrade (pure Node.js ESM built-ins, zero external npm dependencies, 100% hermetic `npm test`, zero secrets in SQLite or Git).

## OBJECTIVE
1. **Fix `LIVE_AI` `HTTP_404` & `EMPTY_RESPONSE` in `src/agency/aiCreativeEngine.ts`:** Stop using stale hardcoded 2025 model IDs — wire `aiCreativeEngine.ts` directly to the active late-2026 model IDs from `src/core/modelGateway.ts` (respecting `CORPOS_GEMINI_MODEL`, `CORPOS_OPENROUTER_MODEL`, `CORPOS_GROQ_MODEL` env overrides, and extracting OpenRouter `message.content` / `reasoning` cleanly).
2. **Build the 2026–2027 Awwwards Combinatorial Creative Matrix (`src/agency/creativeMatrix2027.ts`):** Give **Aditi + Devansh** a massive, structured creative knowledge base (**12 Scroll Mechanics × 8 Architectural Geometries × 10 Micro-Interactions × 8 Niche 2.5D Scroll-Scrubbed Storytelling Modules** = 150,000+ unique combinations) so NO two client websites ever look like the same rounded-box template!
3. **Upgrade BOTH `LIVE_AI` prompts AND the local HTML fallback renderer (`src/agency/web-studio.mjs`):** Upgrade rendered sites to use **GSAP 3.12 + ScrollTrigger + Three.js r128 (atmospheric particles/aurora, NEVER ugly random cubes on clinics/hotels) + 2.5D SVG Scroll-Morph modules**, with full `prefers-reduced-motion` and low-memory mobile Auto-Lite guards.
4. **Enforce Smart Client Photo Policy (`src/agency/clientOnboarding.ts`):** Priya ONLY asks clients for real-world photos (dishes, shop interior, doctor/owner portrait, logo, real products) — NEVER for conceptual 2.5D visuals (tooth repair, building floors, blueprints), which Devansh auto-generates!

---

## 1. Fix `LIVE_AI` 404 & OpenRouter Parsing in `src/agency/aiCreativeEngine.ts`
- Import or reuse the exact active late-2026 default model IDs from `src/core/modelGateway.ts` (e.g., Gemini active default from `ModelGateway`, OpenRouter active default, Groq active default, plus `CORPOS_*_MODEL` env overrides). Never hardcode deprecated model IDs that return HTTP 404.
- Add automatic **Gemini multi-model retry** (if primary Gemini model returns 404, try the fallback Gemini model from `ModelGateway` before failing over to OpenRouter -> Groq).
- For OpenRouter, safely parse `choices[0]?.message?.content` (and handle array-part content or fenced ` ```html ` blocks cleanly without false `EMPTY_RESPONSE`).
- Inject the selected **Creative Matrix 2027 Blueprint** (Scroll Mechanic + Geometry System + Micro-FX + 2.5D Scrollytelling Module + real client data) directly into the AI prompt so the LLM generates genuinely unique, high-taste, Awwwards-grade HTML5 + GSAP ScrollTrigger + Three.js + 2.5D SVG output!

---

## 2. Create `src/agency/creativeMatrix2027.ts`
Use ONLY Node.js ESM built-ins. Export:

### A. 12 Unique Scroll Mechanics (`SCROLL_MECHANICS_2027`)
1. `CURTAIN_DECK_LIFT` (Full-bleed hero/section lifts vertically like a curtain revealing the next panel underneath)
2. `HORIZONTAL_RAIL` (Vertical scroll smoothly scrubs a pinned horizontal showcase track)
3. `SPLIT_STICKY_STORY` (Left manifesto pinned while right story cards scroll with progress indicator)
4. `DEPTH_STACK_CARDS` (Cards stack over each other with 3D scale-down & depth dim)
5. `MASK_IRIS_REVEAL` (Scroll expands a circular/arch/polygon `clip-path` mask into a full showcase)
6. `PERSPECTIVE_TILT_RAIL` (Cards enter with subtle 3D `rotateX`/`rotateY` flattening to `0deg` at center)
7. `VELOCITY_MARQUEE_BANDS` (Kinetic ticker bands reacting to scroll speed & direction)
8. `CHAPTER_SNAP_DRAWER` (Sticky numbered chapter rail `01 / 02 / 03 / 04`)
9. `MAGNETIC_BENTO_STAGGER` (Asymmetric Bento grid assembling from directional vectors on scroll)
10. `PARALLAX_DEPTH_LAYERS` (Multi-speed 2.5D foreground/midground/background parallax)
11. `TEXT_FILL_SCRUB` (Large editorial manifesto illuminating word-by-word on scroll scrub)
12. `DIAGONAL_WIPE_TRANSITION` (Angled geometric clip-path transitions between light & dark sections)

### B. 8 Architectural Geometry Systems (`GEOMETRY_SYSTEMS_2027`)
1. `SOFT_PILL_LUXURY` (24px–999px soft pill radii)
2. `CHAMFER_CYBER_CUT` (45° angled `clip-path` tech corners)
3. `SHARP_SWISS_EDITORIAL` (0px–2px razor-sharp Swiss editorial hairlines)
4. `ROMAN_ARCH_FRAMES` (Tall arched window frames `border-radius: 999px 999px 16px 16px`)
5. `LIQUID_GLASS_2027` (Frosted specular glass with subtle prismatic edge highlight)
6. `NEO_BRUTAL_OFFSET` (Crisp high-contrast borders + hard tactile offset shadows)
7. `NOTCHED_TICKET_PASS` (Perforated pass / token / voucher card geometry)
8. `FLOATING_ISLAND_MODULAR` (High-whitespace floating cards with ambient colored shadow glows)

### C. 10 Signature Micro-Interactions (`MICRO_FX_2027`)
`MAGNETIC_BUTTONS`, `SPOTLIGHT_BORDER_GLOW`, `TILT_3D_SHEEN`, `THREE_JS_AMBIENT_EMBERS`, `THREE_JS_AURORA_MESH`, `THREE_JS_WIREFRAME_GEO` (Tech/Agency ONLY!), `SPLIT_WORD_KINETIC_HERO`, `LIVE_NUMBER_COUNTERS`, `FLOATING_GLASS_DOCK`, `HAPTIC_TOAST_DRAWERS`.

### D. 8 Niche 2.5D Interactive Scroll-Scrubbed Storytelling Modules (`SCROLLYTELLING_25D_MODULES`)
Export `renderScrollytelling25DModule(nicheOrModuleId)`:
1. `TOOTH_RESTORE_25D` (Dental/Clinic: multi-layer 2.5D SVG where scroll scrub heals a dark cavity/crack into a clean sparkling restored tooth — ZERO ugly square cubes!)
2. `BUILDING_FLOORS_25D` (Real Estate: scroll scrub stacks 2.5D isometric building floors `Ground -> Level 1 -> Level 2 -> Penthouse` with warm glowing windows!)
3. `BLUEPRINT_TO_METAL_25D` (MIDC/Industrial: scroll scrub morphs a technical CAD wireframe blueprint into a solid precision metallic component!)
4. `FLAME_TO_PLATE_25D` (Hotel/Cafe: atmospheric Three.js golden embers + rising steam accent framing the client's real food photos!)
5. `KINETIC_REP_METER_25D` (Gym/Turf: scroll-driven kinetic energy rings & performance arc!)
6. `GLOW_AURA_BLOOM_25D` (Salon/Spa: soft botanical aurora petals blooming smoothly on scroll!)
7. `RANK_LADDER_25D` (Coaching/Academy: scroll illuminates a 6-milestone rank progression path!)
8. `ORBIT_LAYERS_25D` (Agency/Studio: exploded 2.5D UI wireframe layers assembling into a live site!)

### E. Deterministic Anti-Template Composer (`composeCreativeBlueprint`)
Export `composeCreativeBlueprint({ company, niche, serviceId, scrollOverride?, geometryOverride?, module25DOverride? })`:
- Picks a **cohesive, non-repeating combination** of Scroll Mechanic + Geometry System + 3 Micro-FX + matching Niche 2.5D Scrollytelling Module (seeded cleanly by company+niche so two competing clients in the same city automatically get completely different layouts/geometries/scroll effects, while allowing explicit CLI overrides `--scroll`, `--geometry`!).
- Strictly forbids `THREE_JS_WIREFRAME_GEO` / `glass_cube` on non-tech niches.
- Exports `getSmartPhotoPolicy(nicheOrServiceId)` returning `{ askClientFor: string[], autoGenerate25D: string[] }` (e.g., Dental asks for Doctor Portrait & Clinic Interior, auto-generates `TOOTH_RESTORE_25D`; Hotel asks for Real Dish/Thali & Ambiance photos, auto-generates `FLAME_TO_PLATE_25D`).

---

## 3. Wire into `web-studio.mjs`, `clientOnboarding.ts`, `security.ts` & `cli.mjs`
1. **Upgrade `web-studio.mjs`:**
   - Wire `composeCreativeBlueprint()` + `renderScrollytelling25DModule()` + GSAP 3.12 ScrollTrigger + Three.js r128 atmospheric canvas + Geometry CSS variables + Scroll Mechanic JS into BOTH the `LIVE_AI` creative prompt AND the upgraded boutique renderer so every built site has true 2.5D Scrollytelling & unique scroll/geometry personality (while respecting `prefers-reduced-motion` and mobile Auto-Lite guard, and passing Zoya **100/100 QA**!).
2. **Update `src/core/security.ts` `_headers` CSP:**
   - Ensure `cdnjs.cloudflare.com` (GSAP & Three.js) and `fonts.googleapis.com` / `fonts.gstatic.com` are safely allowlisted in Cloudflare `_headers` CSP without weakening XSS/frame-ancestors/nosniff/HSTS protections!
3. **Wire Smart Photo Policy into `clientOnboarding.ts`:**
   - Priya's onboarding message explicitly asks ONLY for `askClientFor` real photos and reassures the client that conceptual 2.5D visuals (`autoGenerate25D`) are built automatically by our studio.
4. **Update `cli.mjs`:**
   - Add `node cli.mjs studio matrix [--json]` to inspect all 12 Scroll Mechanics, 8 Geometries, 10 Micro-FX, and 8 Niche 2.5D Modules.
   - Support optional `--scroll <id>` and `--geometry <id>` flags on `studio build-ai` and `studio build-multipage`.

---

## 4. Add Hermetic Automated Tests (`tests/corpos.test.mjs`)
Append **Test 151** and **Test 152** to `tests/corpos.test.mjs`:
- **Test 151:** `Part 14 2026–2027 Creative Matrix (creativeMatrix2027.ts): ships 12 Scroll Mechanics, 8 Geometries, 10 Micro-FX & 8 Niche 2.5D Scrollytelling Modules (TOOTH_RESTORE_25D, BUILDING_FLOORS_25D, BLUEPRINT_TO_METAL_25D, etc.), guarantees two competing businesses in the same niche get distinct anti-template blueprints, enforces Smart Photo Policy (never asks dental clients for tooth diagrams), and passes CLI 'studio matrix' hermetically.`
- **Test 152:** `Part 14 LIVE_AI ModelGateway 404 Fix & 2.5D Scrollytelling HTML Build: verifies aiCreativeEngine.ts uses active late-2026 ModelGateway model IDs (zero stale 404 IDs) and parses OpenRouter responses cleanly via mocked fetch, verifies built Dental & Real Estate sites embed TOOTH_RESTORE_25D / BUILDING_FLOORS_25D + GSAP ScrollTrigger + Geometry CSS with ZERO random cubes, updated Cloudflare CSP _headers allowlists cdnjs safely, and Zoya QA scores 100/100.`

---

## VERIFICATION CHECKLIST
1. Run `npm test` — ALL **152 / 152** tests must pass with `0` failures and `0` live network calls.
2. Verify `git status` has zero untracked temp files or secrets.
3. Commit cleanly and push to `main`.
