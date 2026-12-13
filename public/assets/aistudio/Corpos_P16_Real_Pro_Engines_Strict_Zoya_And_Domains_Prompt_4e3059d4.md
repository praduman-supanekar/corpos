# CorpOS Part 16 — Master Pro Web Studio Upgrade: Real `StPageFlip` Physics + `<model-viewer>` 3D/Spline + Apple Scroll-Video + Lenis + 2-Layer Hostile Zoya QA + Custom `.in`/`.com` Domains + `EN/मराठी/हिंदी` Switcher

Use **Default** mode in Google AI Studio. Implement all changes cleanly in the `corpos` repository (`Node.js v24+` pure ESM, **zero external npm dependencies**, `₹0/month` free tiers only, **100% hermetic `npm test`**). Preserve all 156 existing passing tests without regressions.

---

## Mission Objective

Upgrade CorpOS from CSS-only effects into a **true world-class pro web studio** using the same free browser engines real agencies use, while closing every Zoya QA loophole and completing all remaining agency capabilities:

1. **Real Pro Browser Engines (`src/agency/signatureEngines.ts` upgrade):**
   - **Real `StPageFlip` Paper-Curl Physics (`PAGE_FLIP_3D_BOOK` Full-Book Mode):** Replace flat CSS `rotateY` cards with real **StPageFlip** (`https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js`, `new St.PageFlip(...)`) running in **100vh Full-Screen Standalone Book Mode** (zero header/footer landing-page clutter!) with `data-density="hard"` embossed covers, soft curved inner pages, `clickEventForward: true` so tapping any dish adds directly to the live **Order Slip** on the final pages without accidentally turning the page, plus real WhatsApp/Order confirmation on the back spread.
   - **Real Interactive 3D `.glb` & Spline Embeds (`--model-3d <url>` & `--spline <url>`):** Integrate **Google `<model-viewer>`** (`https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js`) with `camera-controls`, `auto-rotate`, `ar`, and `shadow-intensity="1"` for Real Estate towers, Dental 3D models, MIDC machinery, and product showcases — plus clean responsive iframe support for Spline 3D scenes (`https://my.spline.design/...`).
   - **Apple-Style Scroll-Scrubbed Video / Canvas Stage (`--video-hero <mp4/webm_url>`):** Add a scroll-scrubbed `<video>` / `<canvas>` hero engine powered by **Lenis Smooth Scroll** (`https://unpkg.com/lenis@1.3.30/dist/lenis.min.js`) + GSAP ScrollTrigger so real shop reels or 3D renders scrub cinematically on scroll at 60fps.
   - **Fix `injectSignatureEngineIntoHtml` Mount Replacement Bug:** Match `<div\b[^>]*id=["']corpos-signature-mount["'][^>]*>[\s\S]*?<\/div>` (handling ANY attributes/classes/inner fallback content!) so a duplicate book or unreplaced mount div can **NEVER** occur. When `PAGE_FLIP_3D_BOOK` is selected in `fullBookMode: true` (default for Restaurants/Cafes/Salons), output a pure **100vh Full-Book Studio Experience** rather than bolting a flipbook widget onto a generic page.
   - **Zero Invented Prices & Zero Broken Dock Links:** Render ONLY exact prices provided in `brief.services` (never invent placeholder prices like `₹620` for free services like `Table Booking`), and wire floating dock anchors strictly to verified existing `#id` elements in the document.

2. **Exact Verified 1,060+ Free Calls/Day Gemini Model Ladder (`src/agency/aiCreativeEngine.ts`):**
   - Update the free priority ladder to match the verified Google AI Studio Free Tier quotas:
     1. `gemini-4-hydrogen` (20 RPD)
     2. `gemini-3.8-flash` (20 RPD)
     3. `gemini-3.6-flash` (20 RPD)
     4. `gemini-3.5-flash-lite` (500 RPD)
     5. `gemini-3.1-flash-lite` (500 RPD)
     6. `openrouter` free → `groq` free

3. **2-Layer Ironclad Zoya QA Police (`src/agency/aiCreativeEngine.ts`):**
   Close every loophole that allowed 5.5/10 pages to score 100/100:
   - **Layer 1 — Zero-Tolerance Structural & Integrity Hard-Fails (Automatic Rejection):**
     - `DUPLICATE_OR_UNREPLACED_MOUNT`: Fail immediately if `id="corpos-signature-mount"` remains in final HTML OR if more than one `data-signature-engine` / duplicate flipbook container exists.
     - `BROKEN_INTERNAL_ANCHOR`: Scan every `href="#<target>"` and fail immediately if `id="<target>"` does not exist in the HTML (ignore bare `#` only if none exist; flag broken `#services`, `#contact`, etc.).
     - `HALLUCINATED_INR_PRICE`: Extract all `₹<amount>` figures rendered in the HTML; fail immediately if any `₹` price does not match a price supplied in `brief.services` (or `₹0` for empty cart initial state).
     - `FULL_BOOK_CLUTTER_DETECTED`: When `engineId === "PAGE_FLIP_3D_BOOK"` in Full-Book mode, fail if generic `<header>`/`<footer>` landing sections appear outside the book stage.
   - **Layer 2 — Independent Hostile LLM Design Critic (`runZoyaHostileCritic`):**
     - After Layer 1 passes with 0 hard-fails, invoke an **independent critic pass** (using `gemini-3.5-flash-lite` / `gemini-3.1-flash-lite`, or injected mock critic in tests) prompted as a **brutal Awwwards Judge** returning strict JSON `{ "score": 0..100, "verdict": "PASS"|"FAIL", "defects": [...] }`.
     - A build passes ONLY when **Layer 1 has 0 hard-fails AND Layer 2 score >= 95**. Otherwise feed all Layer 1 + Layer 2 defects into the bounded Auto-Retry Loop (`maxRetries = 3`) and reject with `BUILD_REJECTED_BELOW_PRO_BAR` if still `< 95`.

4. **Cloudflare Custom Domain (`.in` / `.com`) Auto-Connect & Free Availability Check (`src/agency/customDomainManager.ts`):**
   - `checkDomainAvailability(domain: string, fetchImpl?)`: Validates `.in`/`.com`/`.co.in`/`.org` format and queries free RDAP endpoints (`https://rdap.verisign.com/com/v1/domain/<d>` for `.com`, `https://rdap.nixiregistry.in/rdap/domain/<d>` for `.in`) — HTTP 404 = `AVAILABLE`, HTTP 200 = `TAKEN`, with graceful error handling and SSRF protection.
   - `attachCloudflareCustomDomain({ projectName, domain, accountId, apiToken, fetchImpl })`: Calls `POST https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}/domains` using env-only `CORPOS_CF_ACCOUNT_ID` and `CORPOS_CF_TOKEN` (ZERO tokens persisted in SQLite!).
   - `buildClientDomainSetupGuide({ domain, pagesHostname, ownerEmail })`: Generates crisp **Marathi + English** WhatsApp instructions containing:
     - Exact 1-step **CNAME record** (`www` / `@` → `<project>.pages.dev`) for GoDaddy / BigRock / Hostinger.
     - **Delegate Access option** (add `praduman.studio@gmail.com` without sharing passwords).
     - **We-Buy-For-You option** (100% advance UPI domain fee + transparent 1-year renewal policy; NEVER auto-spends without Owner approval).
   - Wire CLI commands:
     - `node cli.mjs domain check <domain> [--json]`
     - `node cli.mjs domain attach --project <cf_project> --domain <domain> [--live] [--json]`
     - `node cli.mjs domain guide --domain <domain> --project <cf_project>`

5. **1-Click `EN | मराठी | हिंदी` Language Switcher (`public/agency.html` & all 6 `public/demos/*.html`):**
   - Add a clean compact pill switcher (`EN | मराठी | हिंदी`) in the header/dock of `public/agency.html` and all 6 `public/demos/*.html` demos.
   - Translates hero headlines, CTAs, inquiry labels, and key navigation cleanly via `data-i18n` dictionary attributes, syncs `?lang=en|mr|hi` across demo deep-links, and remembers selection safely inside `try/catch` `localStorage`.

6. **Update Universal Security Shield `_headers` (`src/agency/securityShield.ts`):**
   - Ensure the Cloudflare Pages CSP `_headers` safely allowlists `https://cdn.jsdelivr.net`, `https://unpkg.com`, `https://cdnjs.cloudflare.com`, `https://my.spline.design`, and `blob:` / `data:` for `<model-viewer>` WebGL textures & `StPageFlip` canvas rendering.

7. **CLI Flags Update (`cli.mjs`):**
   - Add `--model-3d <glb_url>`, `--spline <spline_url>`, and `--video-hero <video_url>` flags to `node cli.mjs studio build-ai`.

---

## Required New Hermetic Tests (`tests/corpos.test.mjs`: 156 → 161 PASS, 0 Fail)

Add 5 new 100% hermetic tests (zero real network calls):
- **Test 157:** `Real StPageFlip Full-Book Mode + <model-viewer> 3D + Lenis Scroll-Video + Clean Mount Replacement` — verifies `PAGE_FLIP_3D_BOOK` embeds `page-flip@2.0.7` (`St.PageFlip`), zero duplicate mount divs, zero hallucinated `₹` prices, and verifies `--model-3d`, `--spline`, and `--video-hero` inject `<model-viewer>`, Spline iframe, and Lenis scroll-scrubbed video cleanly.
- **Test 158:** `2-Layer Strict Zoya QA Police (Zero-Tolerance Hard-Fails + Independent Hostile Critic)` — verifies Layer 1 catches and hard-fails (a) unreplaced `corpos-signature-mount`, (b) broken `#contact` anchor, (c) hallucinated `₹620` price, and (d) full-book clutter; verifies Layer 2 hostile critic scoring `< 95` triggers retry and passes only when both Layer 1 = 0 hard-fails and Layer 2 >= 95.
- **Test 159:** `Exact 5-Model Gemini Free Ladder` — verifies `gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` failover order on mocked 429 responses.
- **Test 160:** `Cloudflare Custom Domain Auto-Connect, Free RDAP Availability Check & Client Setup Guide` — tests mocked RDAP 404 (`AVAILABLE`) & 200 (`TAKEN`), mocked Cloudflare Pages custom domain attach with zero tokens in SQLite, Marathi/English CNAME + Delegate Access (`praduman.studio@gmail.com`) guide, and CLI `domain check` / `domain guide`.
- **Test 161:** `Trilingual EN | मराठी | हिंदी Switcher & Updated CSP _headers` — verifies `public/agency.html` and all 6 `public/demos/*.html` contain the trilingual switcher with `?lang=` propagation and still pass Zoya 100/100 QA, and verifies `_headers` CSP allows `cdn.jsdelivr.net` & `unpkg.com`.

---

## Verification Checklist
1. Run `npm test` and confirm **161 / 161 tests pass, 0 fail**.
2. Confirm `node cli.mjs domain guide --domain royalmaratha.in --project royal-maratha` prints clean bilingual CNAME & Delegate Access steps.
3. Ensure zero external npm dependencies added, zero secrets hardcoded or stored in SQLite, and clean Node.js v24 ESM execution.
