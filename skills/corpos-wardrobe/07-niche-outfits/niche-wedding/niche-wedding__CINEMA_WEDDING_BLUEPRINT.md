/* SOURCE: genome-vault/niche-wedding/CINEMA_WEDDING_BLUEPRINT.md */
# CorpOS Royal Animated Wedding Microsite — Cinema Motion Blueprint

Synthesized from verified open-source references in `skills/genome-vault/niche-wedding/`:
- `ref-thesurajdev-wedding-invite.md`: Temple-door / wax-seal entrance, locked scroll until opened, envelope-to-card zoom hand-off, falling marigold & rose petals, Devanagari typography (`Yatra One`, `Mukta`, `Cormorant Garamond`), single JSON config block, event swipe carousel.
- `ref-sanjeev662-wedding-invitation.md`: 6 distinct swipeable ceremony cards (Intro, Tilak, Haldi, Mehndi, Wedding, ThankYou) with unique color palettes, mandala motif, cross-fading music toggle on tap.
- `ref-nicopangilinan-wedding-rsvp.md`: Zero-JS GPU CSS 3D Wax-Seal Envelope State Machine (`idle -> seal -> open -> lift -> reveal -> complete`), `requestAnimationFrame` parallax, `prefers-reduced-motion`.
- `cinematic-gsap-lenis-motion-system.md`: Smooth luxury easing (`power3.out`, `0.75s-1.1s` reveals, `scrub: 0.8-1.4`), animate only `transform`, `opacity`, and short-lived `clip-path`.

## Mandatory Build Rules
1. Locked opening reveal (Temple-Door / Velvet Curtain + Golden Wax Seal `Tap to Open`).
2. Card-to-card cinema ceremony chapters — never a plain vertical white-box webpage.
3. Full EN / मराठी Devanagari font support (`Yatra One`, `Mukta`, `Cormorant Garamond`).
4. Partner photographer credit slot (`Photography by [Partner Studio Name]`).
5. 60fps mobile Android CSS 3D + live countdown, Google Maps, Calendar & WhatsApp RSVP.