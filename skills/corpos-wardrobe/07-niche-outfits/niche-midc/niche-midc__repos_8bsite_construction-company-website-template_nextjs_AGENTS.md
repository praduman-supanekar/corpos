/* SOURCE: genome-vault/niche-midc/repos/8bsite_construction-company-website-template/nextjs/AGENTS.md */
# AGENTS.md: construction company website template (Next.js)

Next.js 16 App Router project, TypeScript, static export (`npm run build` writes `out/`). One-page website for a home renovation and extension contractor. The page is `app/page.tsx`; each section is a component in `components/sections/`; the CSS is in `styles/`, imported by `app/globals.css` in a fixed order (the order is the cascade: keep it). The scroll motion is CSS scroll-driven animations plus a small motion kit in `lib/motion/`. Run `npm run build` after every change: it type-checks and must pass.

## Keep
- Every `id`, `className`, `data-8b-section`, `data-8b-motion`, `data-8b-items`, `data-8b-split`, `data-8b-enter` and `data-8b-fixed`: the CSS and the motion kit read them. Items ordered by `--i` follow their group; counts the CSS fixes are listed under Known limits.
- The motion switch in `app/layout.tsx` (sets `data-8b-live` on `<html>` before the first paint; `suppressHydrationWarning` on `<html>` is there for it) and `components/Motion.tsx` (starts `lib/motion/kit.js` and `lib/motion/scenes.js` once, after hydration).
- The motion kit edits the DOM: `is-in` classes on revealed elements, letter spans in `data-8b-split` text, `--i` on `data-8b-items` children. Do not move such elements into components whose state changes their text or className.
- Selectors the interactive parts use:
  - `components/sections/Nav.tsx`: reads `main > section[data-8b-section]`, `.chapter`, `.chapter__num` and `.chapter__label` in each section to fill the top bar; `data-step` on the arrows
  - `components/ui/Wall.tsx`: `.wall`, `is-paused`
  - `components/sections/Crew.tsx`: `.crew__shuffle`, `.crew__status`, `data-message`
  - `components/ui/ContactForm.tsx`: `.contact__form`, `.contact__status`
- Selectors the scene scripts in `lib/motion/scenes.js` use:
  - process-courses: `.process__wall` `.step`
  - materials-fan: `.materials__strips` `.mat`
  - work-gather: `.work__sheet` `.work__item`
  - services-index: `.services__frame` `.services__list` `.svc`
  - promise-stack: `.promise__type`
  - opening: `.opening__ground` `.wall` `.wall__course` `.wall__block`
- `style="--len:N"` = characters in that display line, spaces included: `Fixed` is 5.
- Chapter numbers and labels are written in each section's intro ("02 ( Services )"), in the Index list (the `CHAPTERS` array in `components/sections/Nav.tsx`) and in the footer's "Back to 01 Practice ↑" link; the top bar reads them from the sections. When you add, remove or rename a section, update all three.
- The wall of blocks on the first screen and the process blocks are HTML and CSS, not images: restyle them through the colour variables.
- Red (`--color-7`) is used only for measuring marks, link hover lines and focus outlines; keep it off large areas and body text.
- Colours and fonts are variables in `styles/tokens.css`: `--color-1` #ffffff (white page background), `--color-2` #0c0c0c (black text, buttons, gallery and footer), `--color-3` #f2f2f2 (light grey panels and form sheet), `--color-4` #dcdcdc (pale grey hairlines and blocks), `--color-5` #444444 (dark grey blocks and button hover), `--color-6` #2a2a2a (charcoal cards and blocks), `--color-7` #d4351c (red measuring marks, link hover lines and focus outlines), `--color-8` #6b6b6b (grey small labels); body text needs 4.5:1 contrast.
- With reduced motion the page must read in full.
- Keep `generator` in the metadata and the "Design: 8B" footer link unless the site owner asks to remove it.

## Replace
- `data-8b-placeholder` (og-image, favicon, phone, email, form, social) and the O