---
name: web-motion-master
description: Master CorpOS motion graphics, scroll choreography, UI micro-interactions, and visual effects playbook. Defines exact WHAT, WHERE, WHEN, HOW, and NEVER rules so Aditi (UX), Devansh (Frontend), Rohan (Dev), Zoya (QA Critic), Isha (QA), and Stitch never mix styles or hurt mobile 60fps performance.
---

# CorpOS Web Motion Master Playbook

## 1. Strict Niche-to-Motion Routing (WHEN & WHERE to use WHAT)

| Niche / Style | Allowed Libraries (Max 2-3 per site) | Use For | Strictly FORBIDDEN |
| :--- | :--- | :--- | :--- |
| Hotel / Restaurant / QR Menu | Animate.css OR Lenis + GSAP ScrollTrigger | Fast menu card fades, smooth scroll, subtle dish reveal | Heavy tsParticles, cartoon wobble, slow >1s intros |
| Clinic / Hospital / Dental | Animate.css OR subtle GSAP opacity/y fade | Calm trustworthy section reveals, smooth appointment UX | Cartoon Rough.js, confetti, flashy neon bursts, particles |
| Salon / Gym / Luxury / Real Estate | Lenis + GSAP (ScrollTrigger, SplitText) + Magic UI spotlight/shimmer | Apple-minimal scroll storytelling, before/after comparison, luxury reveals | Comic/sketchy borders, loud bouncing animations |
| Coaching / EdTech / Youth Brand | Magic UI / Motion Primitives + Canvas-Confetti (submit ONLY) + optional Rough.js accent | Animated counters, bento cards, form-submit celebration | Non-stop looping animations, distracting background particles |
| MIDC / B2B / Industrial / SaaS | GSAP ScrollTrigger + Magic UI (animated-number, border-beam, bento-grid) | Crisp KPI counters, clean technical reveals, professional polish | Cartoon styles, confetti, heavy WebGL/particles |
| Cartoon / Indie / Kids / Playful | Rough.js + GSAP (CustomBounce, CustomWiggle) OR Anime.js + Mo.js Burst | Sketchy borders, comic cards, playful click bursts | Mixing luxury Apple minimalism with rough cartoon in same section |
| Agency / Sci-Fi / Hero Showcase | GSAP + Lenis + tsParticles (capped at 25-50 particles on mobile) | Interactive hero backdrop, magnetic CTA, smooth scroll | >60 particles on mobile or blocking first paint |

## 2. Agent Responsibilities (WHO does WHAT)

- **Aditi (UX Blueprinting):** Pick exactly ONE visual style from the table above before writing layout specs. Never mix two clashing styles on one page.
- **Devansh (Frontend) & Rohan (Dev):**
  - Static HTML client sites (`public/demos/*.html`, `public/agency.html`): Load only the needed library via pinned jsDelivr/unpkg CDN `<script>`. Never commit third-party library repos into git.
  - React / Vite apps: Use `skills/magic-ui/` components or `npm install` only what is required.
  - Always sync Lenis with GSAP `ScrollTrigger` via `gsap.ticker` when both are used.
  - Always read `skills/gsap-performance/SKILL.md` before writing GSAP code.
- **Zoya (QA Critic) & Isha (QA):** Reject any build that fails the Non-Negotiable Guardrails below.

## 3. Non-Negotiable Guardrails (HOW to prevent bugs & lag)

1. **Max 2-3 Libraries Per Site:** Never load GSAP + Anime.js + Mo.js + tsParticles all on the same page.
2. **GPU-Only Properties:** Animate ONLY `transform`, `opacity`, `clip-path`, and `filter`. NEVER animate `top`, `left`, `width`, `height`, or `margin`.
3. **Mandatory `prefers-reduced-motion`:** Wrap GSAP animations in `gsap.matchMedia()`, pass `disableForReducedMotion: true` to `canvas-confetti`, and disable scroll hijacking/particles when reduced motion is active.
4. **Fast Above-the-Fold Paint:** Keep hero entrance animations between `0.4s` and `0.9s`. Never hide hero text behind long splash loaders.
5. **Mobile ARM64 Budget:** Cap canvas DPR at `Math.min(window.devicePixelRatio, 2)` and particle count at `<= 50` on mobile screens.
6. **Zero Fake Media & Clean Cleanup:** Motion never replaces real client photos; always clean up timers/listeners on unmount (`gsap.context().revert()`, `lenis.destroy()`).
