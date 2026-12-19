# CorpOS Digital Studio — Permanent Autonomous Build Pipeline SOP

## 1. Two-Tier Client & Demo Quality Rules
- **Standard Tier (`₹999–₹1,499`)**: 1 unified cohesive brand theme + rich smooth polish (hero entrance animation, scroll reveals, hover/tap micro-interactions, smooth tab/drawer transitions, 2–3 subtle motion graphics accents).
- **High-Quality Custom Tier (`₹2,999–₹6,999`) & ALL 10 Showcase Demos**: **Multi-Scene Scroll Choreography** — every major scroll chapter shifts its own theme, color grading, typography, buttons, and dedicated 60fps CSS/Canvas motion graphics (unlimited GPU-smooth animations across scenes).

## 2. Scoped Hybrid Role of Google Stitch
- **Websites ONLY (Stage 1 Base)**: Stitch generates initial website structure + color matching (`stitchBaseHtml`), then ALWAYS pipes into Analyzer + all 16 Vaults (`multiLayerStudioEngine.ts`). NEVER ship raw Stitch HTML.
- **Non-Websites (Wedding Cards / Invitations)**: Skip Stitch completely; build natively via the 16-Vault Engine.

## 3. Mandatory 5-Stage Autonomous Flow
1. Stage 0: Niche Vault DNA + Tier (`standard` vs `flagship`)
2. Stage 1: Stitch Base (Websites ONLY) / Native 16-Vault (Wedding Cards)
3. Stage 2: Deep Analyzer (audit monotony, broken `<img>`, repetitive marquee)
4. Stage 3: All 16 Skill Genome Vaults Transformation (`multiLayerStudioEngine.ts`)
5. Stage 4: Zoya Strict QA (0 broken images, 0 marquee strip) -> Auto-Approve -> Direct Deploy
