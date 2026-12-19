/* SOURCE: genome-vault/niche-digital-catalogue/repos/8bsite_jewelry-website-template/nextjs/AGENTS.md */
# AGENTS.md: jewelry website template (Next.js)

Next.js 16 App Router project, TypeScript, static export (`npm run build` writes `out/`). One-page website for a goldsmith who remakes old gold into custom rings and jewellery. The page is `app/page.tsx`; each section is a component in `components/sections/`; the CSS is in `styles/`, imported by `app/globals.css` in a fixed order (the order is the cascade: keep it). Run `npm run build` after every change: it type-checks and must pass.

## Keep
- Every `id`, `className`, `data-8b-section`, `data-8b-motion`, `data-8b-items`, `data-8b-split`, `data-8b-enter` and `data-8b-fixed`: the CSS and the motion kit read them. Items ordered by `--i` follow their group.
- The motion switch in `app/layout.tsx` (sets `data-8b-live` on `<html>` before the first paint; `suppressHydrationWarning` on `<html>` is there for it) and `components/Motion.tsx` (starts `lib/motion/kit.js` and `lib/motion/scenes.js` once, after hydration).
- The motion kit edits the DOM: `is-in` classes on revealed elements, letter spans in `data-8b-split` text, `--i` on `data-8b-items` children. Do not move such elements into components whose state changes their text or className.
- The interactive parts: `components/ui/NavShell.tsx` (ids `nav` and `menu`, classes `nav__menu` and `menu__close`; it sets `data-floating` and `data-hidden` on the header, which the CSS reads) and `components/ui/ContactForm.tsx` (`ct__form`, `ct__status`).
- Selectors the scene scripts use: `.pc__track` `.pc__item` `.pc__frame` (pieces), `.bn__step` `.bn__name` `.bn__photo` (bench), `.st__people` `.st__circle` (studio), `.ft__mark` `.ft__dot` (footer).
- `style={{ '--len': N }}` = characters in that display line, spaces included: `Sit & Sketch` is 12, `Melt & Refine` is 13, `Saw & Forge` is 11, `Set The Stone` is 13, `Polish & Hand Over` is 18, `Oriel` is 5.
- The wordmark in the footer sets its size from `--len` (the number of characters of the name). The coral dot after the name is a separate span, repeated in the header.
- The five bench step names carry an inline `--len` each; change them when you rename a step. With motion on, the bench scene wraps each name in a `.bn__heat` span and adds three aria-hidden copies at narrower and lighter settings, so keep the name as plain text.
- The fused photo-and-pill rows of the metal section and the stand-in points (`m-fuse-2`) get their neck from CSS variables and a measurement in the scene script; keep the orb, neck and pill elements in that order. The smaller near-black pills (`m-fuse`: the photo caption and the contact facts) use the same order without measuring.
- The strand of pieces needs its photos wider than their frames (with motion on, the scene styles the images at 124% width), so use images that can be cropped sideways. The script measures the strand, so the number of pieces can change.
- Colours and fonts are variables in `styles/tokens.css`: `--color-1` #eeeef1 (page background and the nav bar once it floats), `--color-2` #121014 (text, the pieces, makers, menu and footer grounds, the booking form), `--color-3` #e9736a (the opening panel, buttons, the logo dot), `--color-4` #8e8a75 (the sittings ground), `--color-5` #cdcae8 (the stand-in and care grounds), `--color-6` #ffffff (text on dark grounds), `--color-7` #5b5a63 (small text in the metal rows), `--color-8` #aeacb6 (secondary text on near-black). Body text needs 4.5:1 contrast. With reduced motion the page must read in full.
- Keep `generator` in the metadata and the "Design: 8B" footer link unless the site owner asks to remove it.

## Repla