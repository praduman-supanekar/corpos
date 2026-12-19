/* SOURCE: genome-vault/micro-animations/CSS_3D_ENVELOPE_AND_MICRO_UI.md */
# Pure CSS 3D Wax-Seal Envelope & Micro-Interactions
## 1. Zero-Lag 3D Wax-Seal Envelope Reveal (Wedding Only)
- State flow: `idle -> seal-break -> flap-open -> card-rise -> reveal`.
- Use `transform-style: preserve-3d`, `rotateX(-180deg)`, `cubic-bezier(0.22, 1, 0.36, 1)`.
- Unlock body scroll immediately after reveal; always include a visible "Open / उघडा" tap button.

## 2. Universal Trust Micro-UI (All Business Niches)
- Tactile button press: `active:scale-[0.98]`, transition `180ms ease`.
- Smooth sticky WhatsApp/Call bar with gentle entrance, zero annoying bounce loops.
- Skeleton/shimmer loading states and crisp pill-tab sliding indicators.