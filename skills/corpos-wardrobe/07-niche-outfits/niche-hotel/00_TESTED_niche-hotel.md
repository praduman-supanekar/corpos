/* SOURCE: awwwards-registry/niches/niche-hotel.md */
# Pre-Tested Awwwards Block: Hotel / Cafe Table QR Menu + Live KOT
- **Multi-Scene Chapters**: 1) Dark Charcoal/Ember Hero (#120B08) -> 2) Deep Burgundy Chef Spotlight (#240D12) -> 3) Warm Ivory Interactive Menu (#FAF6F0) -> 4) Espresso Kitchen Story (#19110D) -> 5) Minimal Footer (#0E0907).
- **Tested Interactive Core**:
  - Veg / Non-Veg / All segmented toggle + Swipeable Category Pills (`aw-pills-rail`) + Spice badge + `[- qty +]` stepper.
  - Floating Glass KOT Dock (`aw-floating-dock`) showing live item count + ₹ subtotal + 1-tap KOT Review Modal (5% GST + Special Kitchen Note + Dispatch KOT).
  - Image Safety: Every dish `<img>` has `loading="lazy"` and `onerror="this.style.display='none'"` inside a styled warm-gradient container so broken photos never show ugly icons.
  - Bilingual Lock: Every dish object holds `{ nameEn, nameMr, descEn, descMr, price, cat, veg, spice, img }` so clicking मराठी translates 100% of titles AND descriptions.