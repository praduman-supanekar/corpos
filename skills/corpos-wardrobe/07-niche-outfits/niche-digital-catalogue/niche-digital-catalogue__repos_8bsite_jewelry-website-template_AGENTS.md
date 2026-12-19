/* SOURCE: genome-vault/niche-digital-catalogue/repos/8bsite_jewelry-website-template/AGENTS.md */
# AGENTS.md: jewelry website template

One-page website for a goldsmith who remakes old gold into custom rings and jewellery. One file, `index.html`, with inline CSS and scripts, no JavaScript libraries: the scroll motion is CSS scroll-driven animations plus a small inline motion kit; no build step, and none is needed for copy, colour or photo edits. A GSAP build of the same page is `index.gsap.html` (GSAP 3.13.0, ScrollTrigger, Lenis 1.3.27 from jsDelivr): edit one of the two, not both.

## Files
Edit these files, not a page fetched by URL (that arrives as a summary).
```bash
curl -LO https://raw.githubusercontent.com/8bsite/jewelry-website-template/main/index.html
curl -LO https://raw.githubusercontent.com/8bsite/jewelry-website-template/main/AGENTS.md
curl -LO https://raw.githubusercontent.com/8bsite/jewelry-website-template/main/LICENSE
curl -LO https://raw.githubusercontent.com/8bsite/jewelry-website-template/main/CREDITS.md
```
Upload `index.html`, LICENSE and CREDITS.md; not this file, README.md, `previews/` or `nextjs/`. `nextjs/` is the same page as a Next.js project with Tailwind CSS v4 set up, for a React app or an AI builder such as Lovable, v0 or Bolt; it has its own README.md and AGENTS.md. Work in one of the two.

## Keep
- Every `id`, `data-8b-section`, `data-8b-motion` and `data-8b-part` (`section:<id>` styles, `scene:<id>` animation).
- The parts `tokens`, `base`, `system`, `layers`, `motion` and the `8b` style and script (motion runs only inside `@media (prefers-reduced-motion: no-preference) and (scripting: enabled)` and `@supports (animation-timeline: view()) and (order: sibling-index())`, and the script checks the same), and every other `data-8b-*` attribute (`data-8b-items` groups, `data-8b-off`, `data-8b-enter`): the CSS and the kit read them. Items ordered by `--i` follow their group; counts the CSS fixes are listed under Known limits (`data-8b-fixed` marks such a group).
- The wordmark in the footer sets its size from style="--len:5", the number of characters of the name. The coral dot after the name is a separate span, repeated in the header.
- The five bench step names carry an inline --len each (12, 13, 11, 13, 18, the character counts of the names); change them when you rename a step. With motion on, scene-script:bench wraps each name in a .bn__heat span and adds three aria-hidden copies at narrower and lighter settings of the width and weight axes, so keep the name as plain text.
- The fused photo-and-pill rows of the metal section and the stand-in points (m-fuse-2) get their neck from CSS variables and from atom-script:m-fuse-2, which measures the pill height against the round photo; keep the orb, neck and pill elements in that order. The smaller near-black pills (m-fuse: the photo caption and the contact facts) use the same order without the script.
- The strand of pieces needs its photos wider than their frames (with motion on, the scene styles the images at 124% width), so use images that can be cropped sideways. The script measures the strand, so the number of pieces can change.
- Colours and fonts are variables in `:root` (`data-8b-part="tokens"`): `--color-1` #eeeef1 (page background and the nav bar once it floats), `--color-2` #121014 (text, the pieces, makers, menu and footer grounds, the middle story card, the booking form, the small fused pills of the contact facts and the photo caption, rules in the sittings list), `--color-3` #e9736a (the opening panel, buttons, the free-cleaning pill, piece prices, the logo dot, the 'You' circle, the open question's plus), `--color-4` #8e8a75 (the sittings 