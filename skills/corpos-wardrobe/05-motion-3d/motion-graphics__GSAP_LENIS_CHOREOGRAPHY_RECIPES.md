/* SOURCE: genome-vault/motion-graphics/GSAP_LENIS_CHOREOGRAPHY_RECIPES.md */
# GSAP + ScrollTrigger + Lenis Motion Choreography
CDNs:
- `https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js`
- `https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js`
- `https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js`

## Rules
- Hero text & CTA must be visible within `0.4s` (never hide above-the-fold content at `opacity: 0` if JS fails).
- Use `gsap.fromTo` with `ScrollTrigger` (`start: "top 85%"`, `once: true`) for staggered section reveals.
- Keep durations crisp: `0.55s–0.85s` with `power3.out` easing.