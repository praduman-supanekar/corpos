---
name: corpos-premium-web-studio
description: Master CorpOS ₹0/month website design & engineering workflow combining Google Stitch 2.0 (DESIGN.md + MCP + taste-design), 67 curated Design Systems, Dembrandt token extraction, 21st.dev/GSAP micro-interactions, and Post-Stitch Local SEO + Conversion QA.
---

# CorpOS Premium Web Studio — Master Design & Build Skill

## 1. Local Installed Resources (Termux Workspace)
- Official Google Stitch Skills (16): `skills/stitch-pack/official-stitch-skills/` (`taste-design`, `enhance-prompt`, `design-md`, `site-md`, `stitch-loop`, `react-vite-dashboard`, `shadcn-ui`, `remotion`)
- 67 Curated Design Systems: `skills/stitch-pack/design-systems-67/`
- Competitor Token Extractor: `skills/stitch-pack/dembrandt/`
- Curated Stitch UI Prompts: `skills/stitch-pack/stitch-prompts/`

## 2. Mandatory 6-Stage Website Pipeline (Design-First, Never Code-First)

### Stage 1 — Brand Grounding & Reference Extraction
1. Collect **verified real client details** only (business name, real services, real address/hours, real contact info, real client photos). Never invent fake addresses, fake testimonials, or fake prices.
2. **Zero-Fake Media Policy**: AI images are allowed ONLY for abstract/atmospheric hero backgrounds; NEVER for real client dishes, products, clinics, interiors, or team portraits.
3. Extract a real color/typography benchmark BEFORE prompting:
   - Run **Dembrandt** on a top competitor/reference URL, OR
   - Pick a matching niche system from `design-systems-67/` or `designmd.me` / `MaxiBestOf`.

### Stage 2 — DESIGN.md Constitution (Anti-AI-Slop Rules)
1. Always generate/lock a `DESIGN.md` before building multi-page HTML/React.
2. **Strict Anti-AI-Slop Bans**:
   - No generic purple-blue AI gradients, no cluttered neon cards, no walls of buzzword copy.
   - Enforce clear typography hierarchy (distinct display + readable body font), generous whitespace, high WCAG contrast, and consistent border-radius & shadow tokens across all pages.
   - Human-grade, local-business-specific copy (short headlines, concrete outcomes, zero corporate fluff).

### Stage 3 — Google Stitch 2.0 Design Loop
1. Use `enhance-prompt` + `taste-design` + `DESIGN.md` as strict source of truth.
2. Generate **Balanced / Pro** quality screens + **3 layout variations** for client comparison.
3. Save credits: use **Direct Edit** (0 credits) for text/color tweaks; use **Mark Tool / Canvas Annotation** for surgical section edits without regenerating the whole page.
4. Multi-page expansion prompt: *"Create separate detailed pages for each service while maintaining the same website design style"* + *"Add FAQ section before Contact"*.
5. Generate **Missing States** (empty/loading/error/success) + **Predictive Heatmap** (for client pitch deck).

### Stage 4 — High-Converting Business Widgets & Micro-Interactions
- Add conversion boosters tailored to the niche:
  - Top **Trust / Rating Announcement Bar** (only with verified real ratings/facts)
  - **Interactive Pricing / Quote Calculator** (transparent package/service estimator)
  - **Booking / Contact Form** (Email-only / Web3Forms / Calendar embed; for CorpOS agency site strictly `praduman.studio@gmail.com`, no WhatsApp)
  - **Google Maps Footer Embed** for local Pune/India businesses
- Upgrade static heroes/cards with tasteful motion (**CSS micro-interactions, GSAP reveals, or 21st.dev interactive blocks**) — smooth on 6 GB RAM mobile browsers.

### Stage 5 — Post-Stitch Local SEO, Performance & Analytics Gate (Mandatory!)
Stitch generates UI, NOT SEO. Before marking any site client-ready, verify:
1. Semantic HTML5 (`<header>`, `<main>`, `<section>`, single `<h1>`, clean `<h2>/<h3>`).
2. Unique `<title>`, `<meta name="description">`, OpenGraph tags, and descriptive `alt` text on every image.
3. Local city + niche keywords integrated naturally in headings and footer.
4. Mobile responsiveness check (390px–412px viewport, zero horizontal overflow, >=44px tap targets).
5. Run **PageSpeed Insights** (`CORPOS_PAGESPEED_KEY`) and optionally embed **Microsoft Clarity** (free) for live client click/scroll heatmaps.

### Stage 6 — Zero-Cost Deploy & Handoff
- Version snapshot before major edits.
- Deploy on **₹0/month stack** (Cloudflare Workers/Pages, Netlify, or GitHub Pages).
- Record a 6-second mobile/desktop interactive walkthrough for client pitch & agency portfolio.
