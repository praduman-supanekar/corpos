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
- `data-8b-placeholder` (og-image, favicon, phone, email, form, social) and the Open Graph image in `app/layout.tsx`: real value in, attribute out; no value, remove it.
- "Book a visit" (`components/sections/Nav.tsx`) and "Book a site visit" (`components/sections/Opening.tsx`): now `#contact`; owner's target: your booking or calendar URL if you use one (or keep the anchor to the form).
- The form in `#contact` (`components/ui/ContactForm.tsx`, fields `name`, `phone`, `email`, `address`, `job`, `message`) sends nothing: `submit()` checks a name and an email or a phone number and shows a line. Post `new FormData(form)` to the owner's service (Formspree or similar) in `submit()`, or delete the form.
- The name Ashlar Build (any letter case), the favicon `app/icon.svg`, title and description.
- Photos (30, Unsplash: opening 1, services 5, survey 1, work 12, materials 5, crew 5, contact 1): `src`, `width`/`height` to the ratio, `alt`, CREDITS.md. The crew photos are in the `PEOPLE` array in `components/sections/Crew.tsx`.

## Ask the owner for
All demo text, never to be invented:
- Company history and size: "since 2009" (opening lead and facts), "Fourteen builders" (opening statement) and "Fourteen of us, all on payroll" (crew), own carpenters, electricians and plumbers on payroll (opening), cabinetry made "in our own shop in Gowanus" (services).
- Licence and insurance: "Licensed home improvement contractor, New York City" (opening), "NYC license 0000000. Insured to $2,000,000." (footer; the licence number was replaced with zeros).
- Place: Brooklyn, NY (index overlay, opening, title and meta description), the office "100 Example Street, Brooklyn, NY 11217" (contact, footer; replaced), "Based in Brooklyn since 2009" (opening), service area Brooklyn, western Queens, Manhattan and Jersey City (FAQ "Where do you work?").
- Phone (718) 000-0000 and email hello@ashlarbuild.example (index overlay, contact, footer; replaced) and office hours "Monday to Friday, 7:30-17:00. Saturdays by appointment." (contact).
- Durations and prices per service: Kitchens 8-12 weeks, from $68,000; Bathrooms 4-6 weeks, from $34,000; Lofts 10-14 weeks, from $95,000; Rear extensions 16-24 weeks, from $180,000; Restoration priced per room (services). "Most jobs between six and twenty weeks" (opening).
- Survey terms: half a day on site, drawings "to the quarter inch", a quote "valid for sixty days", the survey costs $450 and comes off the job (survey, contact form labels); the dimensions "Width 15′ 10″" / "Height 9′ 8″" and the caption "Parlour floor, Clinton Hill" (survey).
- Finished work: "Twelve rooms from the last eighteen months" and twelve captions with Brooklyn neighbourhoods (work). The photos are stock photos, not the company's projects: replace them with your own work before publishing.
- Schedule: Week 0, Week 1, Weeks 2-5, Weeks 4-7, Weeks 7-12 and "photos every Friday" (process); surveys within two weeks of a call, building six to ten weeks after signing (FAQ).
- Guarantees: fixed price, a handover date with "$250 for every working day" if missed, and a ten-year guarantee on structure and waterproofing that moves with the house (promise).
- Payment: "A ten percent deposit, then a payment as each stage passes inspection" (FAQ); smallest job a single bathroom, no repairs or handyman work (FAQ); permits handled by an expediter (FAQ); heated floors as standard in bathrooms (services).
- People: Joe Brennan (site lead, 16 years), Ines Varga (surveyor and estimator, 9 years), Kwame Asante (electrician, 12 years), Rafael Ortiz (plumber, 8 years), Mehmet Kaya (plasterer, 22 years) (crew). The portraits are stock photos of other people: use photos of your own team.
- Reviews: Priya and Sam Okafor (rear extension, Ditmas Park, 2025), Hannah Lowe (kitchen, Park Slope, 2024; mentions "Joe"), Daniel Reyes (restoration, Crown Heights, 2024; mentions an 1890 stair), Margaret Chen (two bathrooms, Cobble Hill, 2025), and "Four clients from the last two years" (reviews). Use only real reviews you have permission to publish.
- Response time: "we will call within one working day" (contact text and the two messages in `components/ui/ContactForm.tsx`).
- "© 2026 Ashlar Build LLC" (footer).

## Known limits
- The order-of-work wall is laid out for exactly five stages; a sixth needs its own place in the grid.
- Shuffle re-orders the crew in the browser only; the order in `PEOPLE` is the order on load.
- From 900 px wide, with scroll-driven animations and motion allowed, the process section is held on screen and shows only its heading for the first part of its scroll, until the first block lands (intended: the empty site before the first course).
- Some counts are fixed in the CSS: the reviews stack chains its four cards through their four surface classes (`m-surface` to `m-surface-4`), so a fifth card neither shrinks nor dims; the services frame changes through five shapes set for five rows; the Fixed word has four hidden copies, each with its own rule.
- The footer links only Services, Work, Order of work and Questions (plus Back to 01 Practice); Survey, Materials, Promise, Crew and Reviews have no other link, and Contact is reached through the first-screen Book a site visit button.

## Check
`npm run build` passes; 375 and 1440 px; reduced motion on; Firefox shows the finished static layout; console clean (no hydration warnings in `npm run dev`); `data-8b-placeholder` and Ashlar Build left only in class names.

## Tailwind CSS

- Tailwind CSS v4 is installed. The template's own CSS stays in `styles/`; use Tailwind classes for new parts and changes.
- This design's colours as Tailwind names, for `bg-`, `text-`, `border-` and the rest: `surface` #ffffff, `primary` or `on-surface` #0c0c0c, `neutral` #f2f2f2, `hairline` #dcdcdc, `steel` #444444, `charcoal` #2a2a2a, `tertiary` #d4351c, `secondary` #6b6b6b. Fonts: `font-host-grotesk`, `font-tiktok-sans`; `font-sans` is the body font. They are defined in `styles/tailwind-theme.css`. Use them instead of Tailwind's stock colours (`blue-500` and so on), so new parts match the page.
- Keep the first lines of `app/globals.css` (`@layer theme, base, template, components, utilities;` and the Tailwind imports). They put the template before Tailwind's utilities, so a Tailwind class always wins over the template's rules. Without them, classes lose wherever the template sets the same property.
- Tailwind's Preflight reset is off on purpose: the page relies on browser defaults in places (link underlines, heading sizes, button padding), and Preflight would change them. So new elements start with browser defaults too: set what you need with classes (`font-normal`, `no-underline`, `border-0`, `p-0`, `list-none`). Do not switch Preflight on.
- New CSS for the template's own classes goes inside `@layer template.sections { ... }`, not unlayered: unlayered CSS beats every Tailwind class.

## UI components

- Build new buttons, links, form fields, panels and badges from the template's own classes, as the existing ones are (the buttons in `components/sections/Opening.tsx`, for example). They carry the page's hover motion and focus styles, which a UI kit's components do not have:
  - buttons: `.m-btn`, `.m-btn-2` (inside: `.m-btn__label`, `.m-btn-2__label`);
  - icon buttons: `.m-icon-btn` (inside: `.m-icon-btn__icon`);
  - text links: `.m-link`;
  - form fields: `.m-field` (inside: `.m-field__label`, `.m-field__input`);
  - panels and cards: `.m-surface`, `.m-surface-2`, `.m-surface-3`, `.m-surface-4`.
- A UI kit such as shadcn/ui, if your builder adds one, is for what the template does not have: dialogs, menus, tabs, date pickers, toasts. Its colour names (`background`, `foreground`, `primary`, `muted`, `accent`, `border`, `input`, `ring`...) and corner radius already point at this template's palette in `styles/tailwind-theme.css`, and a reset in the same file clears browser defaults inside its components only (they carry `data-slot`). Do not paste a UI kit's own colour variables over them.
