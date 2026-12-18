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

## Replace
- `data-8b-placeholder` (phone, email, form) and the Open Graph image in `app/layout.tsx`: real value in, attribute out; no value, remove it.
- Price Guide button in the header (`NavShell.tsx`): now `#care`; owner's target: your price list page, or keep it on the care and prices section.
- Talk To A Goldsmith button in the header: now a tel: link, labelled with the founder's name; owner's target: your own number and the name of the person who answers.
- Book A Free Valuation button in the first screen: now `#contact`; owner's target: your booking calendar URL, or keep it on the form.
- Read Our Questions button in the gold section: now `#faq`; owner's target: keep it, or point to a longer sourcing page.
- Ask About A Stand-In button in the proposing section: now `#contact`; owner's target: your enquiry form or an email link.
- The booking form (`components/ui/ContactForm.tsx`, fields `name`, `email`, `phone`, `topic`, `message`) sends nothing: `submit()` checks the name and email, clears the form and shows the thank-you line. To receive requests, post `new FormData(form)` to the owner's service (Formspree or similar) in `submit()` before the status is set, or delete the form.
- Email us link in the contact block and the email in the footer: now mailto links to the studio address; owner's target: your studio address.
- The name Oriel (any letter case), the favicon `app/icon.svg`, title and description.
- Photos (26, Unsplash): `src`, `width`/`height` to the ratio, `alt`, CREDITS.md.

## Ask the owner for
All demo text, never to be invented:
- Starting prices: engagement rings from £1,450, wedding bands from £420, earrings from £260, signet rings from £680, pendants from £340; the £60 stand-in ring credit (pieces, proposing).
- Service prices: resizing from £45, restringing from £55, re-plating £60, chain repair from £35, re-setting from £80, engraving from £40, insurance valuation £50, free cleaning and claw check for life (care).
- Process claims: six to eight weeks (four for wedding bands), a free valuation in about twenty minutes, five sittings, two approval visits per commission (opening, bench, FAQ).
- Metal and hallmark claims: gold returned as your own metal, 9, 14 or 18 carat, recycled grain from a British refiner, hallmarks from the Edinburgh Assay Office, stones traceable to the mine (gold, FAQ): all must be true for the new business.
- People: Isla Gowan (founder, answers the header call button), Tam Rennie (thirty years setting stones), Morag Baird (front desk), Calum Shaw (third-year apprentice); the portraits are stock photos (studio).
- Customer stories: Eilidh of Portobello, Graham of Stockbridge and Priya of Leith, their quotes and the three before and after stories, with stock photos as the pieces (stories).
- Opening hours: Tuesday to Saturday 10:00 to 17:30, Thursday until 19:00; visits by appointment (menu, contact, footer).
- Location: the studio address and postcode, the street named in the contact heading "To Tanner's Wynd" and the city, Edinburgh (menu, contact, footer, hallmark mention).
- Company line: "Oriel Goldsmiths Ltd. Registered in Scotland." (footer): put in your legal name and registration.
- Gold buying: "We do, at the day's rate" with a written figure (FAQ): confirm you offer it.
- Contact responses: "Morag will email you within a working day with two or three times" (the form's thank-you line, in `ContactForm.tsx`).
- Phone and email placeholders in the header, menu, FAQ, contact and footer: put in your own.

## Known limits
- Without JavaScript the Menu button cannot open the overlay (the page is a static export and the menu is React state); the footer links stay reachable. The questions are native details and open without it.
- The booking form is a demo: it only checks the name and email, clears itself and shows the thank-you line; without JavaScript it posts to `#`.
- The pieces section holds the screen for about four item widths of scroll and the studio section for about 1.4 screens, which is long on short laptop screens.
- On phones the stacking story cards are compressed into a smaller layout with a small came-in photo; long stories may be tight.
- The story stack is written for three cards: the sticky offsets of cards 2 and 3 are `:nth-child` rules, and the stories scene ties each card's shrink to the next card by its surface class (`m-surface`, `m-surface-2`, `m-surface-4`). A fourth card needs its own offset and scene rules.
- Without scroll-driven animation support (Firefox today) and with reduced motion, the load-in, the scroll motion and the smooth wheel are off: the pieces sit in a five-column grid (three below 1024 px, two on phones), the sitting names rest wide and bold with full-size photos, the makers show in their row, the care pills in one block and the wordmark at full width. The story cards still stack without shrinking, and the nav still floats and hides on scroll.

## Check
`npm run build` passes; 375 and 1440 px; reduced motion on; Firefox shows the finished static layout; console clean (no hydration warnings in `npm run dev`); `data-8b-placeholder` and Oriel left only in class names.

## Tailwind CSS

- Tailwind CSS v4 is installed. The template's own CSS stays in `styles/`; use Tailwind classes for new parts and changes.
- This design's colours as Tailwind names, for `bg-`, `text-`, `border-` and the rest: `neutral` or `surface` #eeeef1, `on-surface` or `night` #121014, `primary` #e9736a, `tertiary` #8e8a75, `secondary` #cdcae8, `on-night` or `white` #ffffff, `caption` #5b5a63, `caption-on-night` #aeacb6. Fonts: `font-instrument-sans`, `font-source-serif-4`; `font-sans` is the body font. They are defined in `styles/tailwind-theme.css`. Use them instead of Tailwind's stock colours (`blue-500` and so on), so new parts match the page.
- Keep the first lines of `app/globals.css` (`@layer theme, base, template, components, utilities;` and the Tailwind imports). They put the template before Tailwind's utilities, so a Tailwind class always wins over the template's rules. Without them, classes lose wherever the template sets the same property.
- Tailwind's Preflight reset is off on purpose: the page relies on browser defaults in places (link underlines, heading sizes, button padding), and Preflight would change them. So new elements start with browser defaults too: set what you need with classes (`font-normal`, `no-underline`, `border-0`, `p-0`, `list-none`). Do not switch Preflight on.
- New CSS for the template's own classes goes inside `@layer template.sections { ... }`, not unlayered: unlayered CSS beats every Tailwind class.

## UI components

- Build new buttons, links, form fields, panels and badges from the template's own classes, as the existing ones are (the buttons in `components/sections/Standin.tsx`, for example). They carry the page's hover motion and focus styles, which a UI kit's components do not have:
  - buttons: `.m-btn`, `.m-btn-2`, `.m-btn-3` (inside: `.m-btn__label`, `.m-btn-2__label`, `.m-btn-3__label`, `.m-btn-3__neck`, `.m-btn-3__orb`);
  - text links: `.m-link`;
  - form fields: `.m-field` (inside: `.m-field__input`);
  - panels and cards: `.m-surface`, `.m-surface-2`, `.m-surface-3`, `.m-surface-4`;
  - badges and tags: `.m-badge`.
- A UI kit such as shadcn/ui, if your builder adds one, is for what the template does not have: dialogs, menus, tabs, date pickers, toasts. Its colour names (`background`, `foreground`, `primary`, `muted`, `accent`, `border`, `input`, `ring`...) and corner radius already point at this template's palette in `styles/tailwind-theme.css`, and a reset in the same file clears browser defaults inside its components only (they carry `data-slot`). Do not paste a UI kit's own colour variables over them.
