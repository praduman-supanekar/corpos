# AGENTS.md: hair salon website template (Next.js)

Next.js 16 App Router project, TypeScript, static export (`npm run build` writes `out/`). One-page site for a hair salon or colour studio with a price list, a team of stylists and a booking form. The page is `app/page.tsx`; each section is a component in `components/sections/`; the CSS is in `styles/`, imported by `app/globals.css` in a fixed order (the order is the cascade: keep it). Run `npm run build` after every change: it type-checks and must pass. The pure HTML and CSS version of the same page is a separate project: edit one of the two, not both.

## Keep
- Every `id`, `className`, `data-8b-section`, `data-8b-motion`, `data-8b-items`, `data-8b-split` and `data-8b-enter`: the CSS and the motion kit read them. Items ordered by `--i` follow their group; counts the CSS fixes are listed under Known limits.
- The motion switch in `app/layout.tsx` (sets `data-8b-live` on `<html>` before the first paint; `suppressHydrationWarning` on `<html>` is there for it) and `components/Motion.tsx` (starts `lib/motion/kit.js` and `lib/motion/scenes.js` once, after hydration).
- The motion kit edits the DOM: `is-in` classes on revealed elements, letter spans in `data-8b-split` text, `--i` on `data-8b-items` children. Do not move such elements into components whose state changes their text or className.
- Selectors the scene scripts use: `.shades__row` `.shades__strip` (shades), `.late__mask` `.late__word` (late), `.transform__spray` `.transform__photo` (transform).
- Selectors the interactive parts use: `components/ui/NavHeader.tsx` (`#nav`, `#menu`, `.nav__toggle`, `.nav__close`, `data-solid`, `data-hidden`) and `components/ui/ContactForm.tsx` (`.contact__status`, `data-missing`, `data-sent`).
- `style={{ '--len': N }}` = characters in that display line, spaces included: `Late` is 4, `Louder` is 6, `Undertone` is 9. Update it when you change the word.
- The shades row and the aftercare rules are built for exactly six and five items (`repeat(6, 1fr)` and `repeat(5, 1fr)` grid columns; the scenes read whatever count is there). Change the copy, not the number, or change the grid columns with it.
- The red, ink, cyan and white are CSS variables in `styles/tokens.css`; the torn edges on buttons, badges and paper notes are CSS clip-paths, so recolour through the variables.
- Colours and fonts are variables in `styles/tokens.css`: `--color-1` #f6f6f4 (page ground, the solid nav bar after a short scroll, the shades, consultation, transformation and aftercare sections), `--color-2` #0e0e0e (text, rules, the dark late, prices and footer sections, the fill of the two ink buttons before the hover and of three badges), `--color-3` #d3261e (the opening screen and contact section ground, the colour price band, big numerals, the cut rule, red badges, the word Louder, the price in the transformation section and the hover fill of ink buttons), `--color-4` #dcdcd8 (grey ground of the cuts and chairs sections and behind photos while they load), `--color-5` #36c6cb (cyan accent: Cool badges, the lightening price band and the layer a white button's hover wipe reveals), `--color-6` #ffffff (paper notes, form fields, the fill of white buttons, labels on ink buttons, text on red and ink, the white cut price band), `--color-7` #555553 (secondary text: intros, descriptions, roles, dashed formula lines), `--color-8` #a3a39f (muted text on the dark late, prices and footer sections); body text needs 4.5:1 contrast.
- With reduced motion the page must read in full.
- Keep `generator` in the metadata and the "Design: 8B" footer link unless the site owner asks to remove it.

## Replace
- `data-8b-placeholder` (og-image, favicon, phone, email, form, social) and the Open Graph image in `app/layout.tsx`: real value in, attribute out; no value, remove the row (no image: drop `og:image`, set `twitter:card` to `summary`).
- Book a chair button in the nav (`components/ui/NavHeader.tsx`) and the phone menu's Book link: now `#contact`; owner's target: your online booking page, or keep `#contact` once the form is connected.
- Book a chair button on the first screen (`Opening`): now `#contact`; same target.
- Book a late chair button in `Late`: now `#contact`; owner's target: your booking page filtered to Thursday evenings.
- Plan a transformation button in `Transform`: now `#contact`; owner's target: your booking page or an enquiry form for long appointments.
- Book with Ama, Book with Jess, Book with Theo and Book with Dez links in `Chairs`: now `#contact`; owner's target: each stylist's own booking page.
- The form (`components/ui/ContactForm.tsx`, fields `name`, `contact`, `service`, `day`, `note`) sends nothing: it checks the two required fields and shows a thank-you line. Post `new FormData(form)` to the owner's service (Formspree or similar) inside `submit()`, or delete the form.
- Instagram and TikTok links in `Footer`: now the networks' home pages (https://www.instagram.com/ and https://www.tiktok.com/); owner's target: your own profile addresses.
- The name Undertone (any letter case), the favicon `app/icon.svg`, title and description.
- Photos (19, Unsplash: opening 1, shades 6, cut 1, consult 1, late 1, chairs 4, transform 1, prices 1, care 1, contact 1, footer 1): `src`, `width`/`height` to the ratio, `alt`, CREDITS.md.

## Ask the owner for
All demo text, never to be invented:
- Prices: every figure in the six shades (from £150 to £210), the four cuts (£68, £72, £42, £18), the 15-line price list, the transformation day (from £320, £60 deposit) and the £20 deposit in the contact notes (`Shades`, `Cut`, `Prices`, `Transform`, `Contact`).
- Price rules: "very long or very thick hair can add up to 20%", walk-ins welcome before noon for the fringe, "a gloss two weeks later, on us" (`Prices`, `Cut`, `Transform`).
- Opening hours: Tue to Wed 10 to 7, Thursday 10am to 11pm, Friday 9 to 6, Saturday 9 to 5, Sunday and Monday closed; three late chairs at 7, 8 and 9pm (`Contact`, `Late`).
- Team: Ama (head colourist, 11 years), Jess (cutting lead, 8 years), Theo (vivid colourist, 6 years), Dez (crops and fades, 9 years), with their specialisms and who takes the Thursday late chairs; the portraits are stock photos and their alt texts name the people (`Chairs`).
- Location: Northern Quarter, Manchester (title, description, `Contact`, `Footer`), the address placeholder and the phone and email placeholders; "Manchester rain" in Ama's bio (`Chairs`).
- Company: "Undertone Studio Ltd" and the year 2026 (`Footer`).
- Consultation promises: a free 15-minute daylight consultation, a strand test, a written formula card the client keeps; the example card names "R. Ahmed", a date and formula values (`Consult`).
- Booking terms: a call back within one working day, a free ten-minute patch test 48 hours before any colour, a £20 deposit that comes off the bill, free moving with 24 hours' notice (`Contact`).
- Transformation day: one stylist, one chair, five hours, lunch brought in (`Transform`).
- Late evening: "Thursdays we stay open till 11pm", the playlist and the phones-in-bags rule, "same prices as daytime" (`Late`).
- Aftercare rules: 72 hours before the first wash, sulphate-free shampoo, heat protection, a twenty-minute gloss at week 6 (`Care`).
- In-house claims: "mixed in-house", "priced before we start", "cut dry", "nobody leaves with a colour they didn't choose" (`Shades`, `Cut`, `Chairs`).

## Known limits
- Without JavaScript the phone menu button cannot open the overlay, and below 900px the section links and the phone number in the bar are hidden. The footer repeats most section links.
- The form does not send anything yet. Connect a form service or a booking widget before publishing.
- The Instagram and TikTok links point at the networks' home pages until you replace them.
- The Late section holds its screen in place for about one and a third screens of scrolling, on phones too; the word is sized by CSS from its `--len`, and the photo inside the letters is dark, so check it after swapping the photo.
- Without scroll-driven animation support (Firefox today) or with reduced motion on, the scroll effects do not run: the shades sit in a plain row in colour, the word Late stays at its normal size in one screen, Louder stays one word, photos show without the torn reveal and the wheel scrolls natively. The opening load-in still plays in Firefox, not with reduced motion; the bar still hides on scroll.

## Check
`npm run build` passes; 375 and 1440 px; reduced motion on; Firefox shows the finished static layout; console clean (no hydration warnings in `npm run dev`); `data-8b-placeholder` and Undertone left only in class names.

## Tailwind CSS

- Tailwind CSS v4 is installed. The template's own CSS stays in `styles/`; use Tailwind classes for new parts and changes.
- This design's colours as Tailwind names, for `bg-`, `text-`, `border-` and the rest: `neutral` #f6f6f4, `secondary` or `on-surface` #0e0e0e, `primary` #d3261e, `surface` #dcdcd8, `tertiary` #36c6cb, `surface-paper` #ffffff, `caption` #555553, `muted-foreground` #a3a39f. DESIGN.md's `muted` is `muted-foreground` here, because shadcn/ui uses `muted` for light backgrounds. Fonts: `font-bricolage-grotesque`, `font-geist`; `font-sans` is the body font. They are defined in `styles/tailwind-theme.css`. Use them instead of Tailwind's stock colours (`blue-500` and so on), so new parts match the page.
- Keep the first lines of `app/globals.css` (`@layer theme, base, template, components, utilities;` and the Tailwind imports). They put the template before Tailwind's utilities, so a Tailwind class always wins over the template's rules. Without them, classes lose wherever the template sets the same property.
- Tailwind's Preflight reset is off on purpose: the page relies on browser defaults in places (link underlines, heading sizes, button padding), and Preflight would change them. So new elements start with browser defaults too: set what you need with classes (`font-normal`, `no-underline`, `border-0`, `p-0`, `list-none`). Do not switch Preflight on.
- New CSS for the template's own classes goes inside `@layer template.sections { ... }`, not unlayered: unlayered CSS beats every Tailwind class.

## UI components

- Build new buttons, links, form fields, panels and badges from the template's own classes, as the existing ones are (the buttons in `components/sections/Transform.tsx`, for example). They carry the page's hover motion and focus styles, which a UI kit's components do not have:
  - buttons: `.m-btn`, `.m-btn-2`, `.m-btn-3` (inside: `.m-btn__label`, `.m-btn-2__label`, `.m-btn-3__label`);
  - icon buttons: `.m-iconbtn` (inside: `.m-iconbtn__icon`);
  - text links: `.m-link`, `.m-link-2`;
  - form fields: `.m-field` (inside: `.m-field__label`, `.m-field__input`);
  - panels and cards: `.m-surface`;
  - badges and tags: `.m-badge`, `.m-badge-2`, `.m-badge-3`.
- A UI kit such as shadcn/ui, if your builder adds one, is for what the template does not have: dialogs, menus, tabs, date pickers, toasts. Its colour names (`background`, `foreground`, `primary`, `muted`, `accent`, `border`, `input`, `ring`...) and corner radius already point at this template's palette in `styles/tailwind-theme.css`, and a reset in the same file clears browser defaults inside its components only (they carry `data-slot`). Do not paste a UI kit's own colour variables over them.
