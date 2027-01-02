---
vault: motion-graphics
repo: qualixar/brief2motion
stars: 17
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/qualixar/brief2motion
harvested: 2027-01-02
---
# brief2motion (motion-graphics · Score 8/10)
> Website animation skill for Claude Code and Codex. Write a plain brief, get a site or landing page with GSAP ScrollTrigger scroll animation, three.js 3D, kinetic type and page transitions, in 32 visual styles and 27 motion patterns, checked in real Chrome for speed, layout and accessibility. Site mode builds whole sites. MIT.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
<p align="center">
  <img src="assets/banner.png" alt="brief2motion: write a brief, get a website that moves" width="100%">
</p>

<h1 align="center">brief2motion</h1>

<p align="center"><b>The studio-grade website motion and UI skill for Claude Code, Codex, Antigravity, Hermes and Qoder. Write a plain brief, get a modern site or drop-in component (12 zero-dependency WebGL2 shaders, React and Next.js + Tailwind v4 + shadcn/ui parity, self-hosted pro typography, navbars, pricing/CTA blocks, interactive dashboards, GSAP scroll stories, three.js 3D, kinetic type, page transitions), built and checked in a real browser before you see it.</b><br>12 WebGL2 shaders · React, Next.js &amp; zero-build HTML · studio UI blocks · self-hosted pro fonts · 3D product pages · scroll stories · site mode · 27 motion patterns · 32 visual styles</p>

<table align="center">
  <tr>
    <td align="center" width="50%">
      <a href="https://youtu.be/fI3a3oDvLE4"><img src="assets/yt-film-and-website.webp" width="360" alt="Video: Claude Code Motion Graphics, Make a Film AND a Website"></a><br>
      <b><a href="https://youtu.be/fI3a3oDvLE4">▶ Make a film AND a website</a></b><br>
      <sub>brief2motion builds the website, brief2mp4 the film</sub>
    </td>
    <td align="center" width="50%">
      <a href="https://youtu.be/aP2wHwG_dSA"><img src="assets/yt-documentary.webp" width="360" alt="Video: I Gave Claude Code One Brief. It Made a Full Documentary"></a><br>
      <b><a href="https://youtu.be/aP2wHwG_dSA">▶ Claude Code made a full documentary</a></b><br>
      <sub>Made with the sister skill, brief2mp4</sub>
    </td>
  </tr>
</table>

<p align="center"><b>Install both skills (video + web motion) across any coding agent in one command:</b><br><code>npx -y @qualixar/brief2mp4 &amp;&amp; npx -y @qualixar/brief2motion</code><br>Or in Claude Code plugins: <code>/plugin marketplace add qualixar/brief2mp4</code> then <code>/plugin install brief2mp4@brief2mp4</code><br><b><a href="docs/guide/brief2motion-guide.pdf">Free 63-page guide (PDF)</a></b></p>

<p align="center">
  <a href="https://github.com/qualixar/brief2motion"><img alt="GitHub stars" src="https://img.shields.io/github/stars/qualixar/brief2motion?style=flat&color=FF5A1F"></a>
  <a href="https://www.npmjs.com/package/@qualixar/brief2motion"><img alt="npm @qualixar/brief2motion" src="https://img.shields.io/npm/v/@qualixar/brief2motion?color=FF5A1F&label=npm"></a>
  <img alt="Version 2.0.0" src="https://img.shields.io/badge/version-2.0.0-FF5A1F">
  <a href="https://github.com/qualixar/brief2motion/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/qualixar/brief2motion/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-16130F"></a>
  <img alt="Node 22 or newer" src="https://img.shields.io/badge/node-22%2B-16130F">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-FF5A1F">
  <img alt="Codex plugin manifest" src="https://img.shields.io/badge/Codex-manifest%20included-16130F">
</p>

<p align="center">
  <a href="#example-sites">Examples</a> ·
  <a href="#webgl2-shaders-react-and-nextjs-parity-and-studio-ui-blocks">2.0 Studio Pack</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-it-builds">What it builds</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#site-mode-a-whole-site-or-a-page-that-must-convert">Site mode</a> ·
  <a href="#motion-patterns">Patterns</a> ·
  <a href="#visual-styles">Styles</a> ·
  <a href="#what-it-checks">Checks</a> ·
  <a href="#how-it-compares">Compare</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<p align="center">
  <a href="examples/solstice/"><img src="assets/examples/solstice.webp" alt="Solstice, the brief2motion 2.0.0 flagship SaaS launch page: fluted-glass WebGL2 shader hero, floating glass pill navbar, interactive telemetry console with 7d/30d/90d tabs and sparklines, 3D-badge bento grid, monthly/annual billing toggle with shimmer CTA, and oversized display wordmark footer." width="100%"></a>
</p>

<p align="center"><b>New in 2.0: studio-grade craft out of the box.</b> <a href="examples/solstice/">Solstice</a> is built from <a href="examples/solstice/BRIEF.md">one plain brief</a> with zero third-party requests: self-hosted Bricolage Grotesque + Inter fonts, a live 4-shader WebGL2 hero switcher, a scroll-morphing floating pill navbar with <code>Cmd+K</code> jump dialog, an interactive telemetry console, procedural 3D icon badges, a monthly/annual billing switch with shimmer CTA, and an oversized display footer. Its <a href="examples/solstice/site-report.json">report</a> shows 28 of 28 Chrome checks passed at 60 fps (0.23 MiB local weight, 0 CDN requests).</p>

<p align="center">
  <img src="assets/examples/halden-one.webp" alt="A product page for a blue enamel table radio, built by brief2motion with three.js. As the page scrolls, the 3D radio turns, the camera moves in on the brass dial, the radio comes apart into labelled layers, and four colour buttons appear." width="100%">
</p>

<p align="center"><b>One brief, one page.</b> This is <a href="examples/halden-one/">Halden One</a>, built from <a href="examples/halden-one/BRIEF.md">this brief</a>: a radio made of about forty shapes in three.js, with no model file and no photo. It turns, opens into an exploded view and changes colour as you scroll. Its <a href="examples/halden-one/site-report.json">report</a> shows 28 of 28 checks passed, including a still picture for browsers without WebGL and cuts instead of travel for visitors who switch motion off.</p>

| You give it | You get back |
|---|---|
| A plain brief: what the site is for, what should move, the words on the page, pictures if you have them, and what "done" means. | A `site/` folder with a working site, a `REPORT.md` that goes through your brief line by line with the number or screenshot behind each line, and an `http://localhost` address to open it. |

brief2motion is a free, MIT-licensed agent skill for Claude Code and Codex. From your brief the agent picks a motion stack and a visual style and tells you why, writes a short spec with a checkable "done when" list, builds the site, starts a local preview, then measures it in a real Chrome: frame time on desktop and on an emulated phone, layout at three widths, keyboard focus, text contrast, and what a visitor sees with reduced motion, without WebGL and without JavaScript. If a check fails it fixes the page and measures again. Everything runs on your own machine.

<p align="center"><b>▶ brief2motion in 84 seconds:</b> one product photo and a brief become a website whose dust forms the bottle, then nine more sites in nine different motion stacks.</p>

https://github.com/user-attachments/assets/8b780cc9-e70f-4c7c-b3ac-7fdb56ede3ff

<p align="center">⭐ <b>Free and MIT. If brief2motion builds a page you keep, <a href="https://github.com/qualixar/brief2motion">star the repo</a>.</b> It is the only signal I get that it worked for you, and it is how other Claude Code and Codex users find it.</p>

## Example sites

Every site below was built from a plain brief, in a different motion stack, and its report shows no failed check, measured in Chrome 158 on an Apple M-series laptop. Each folder in [`examples/`](examples/) holds the brief, the site, the motion plan at the top of its script and the report from its passing check. Click a picture to open the folder.

<table>
<tr>
<td width="50%"><a href="examples/solstice/"><img src="assets/examples/solstice.webp" alt="Solstice, brief2motion 2.0 flagship SaaS launch page with WebGL2 shader hero, floating pill navbar, interactive telemetry console, 3D-badge bento grid, pricing toggle, and oversized footer." width="100%"></a><br><b>solstice</b> · 2.0 flagship SaaS · WebGL2 shaders, self-hosted fonts, studio blocks · 28 of 28 checks</td>
<td width="50%"><a href="examples/shader-atlas/"><img src="assets/examples/shader-atlas.webp" alt="Shader Atlas: all 12 built-in clean-room WebGL2 shaders in kit/shader-bg.js running live with uniform controls and rendered fallback stills." width="100%"></a><br><b>shader-atlas</b> · 12 GPU shaders · zero-dep WebGL2 engine (13 KB) · 28 of 28 checks</td>
</tr>
<tr>
<td width="50%"><a href="examples/tidewater/"><img src="assets/examples/tidewater.webp" alt="Tidewater, a GSAP ScrollTrigger scroll story: a dark slate page where a salt crystal made of white cubes grows as the page scrolls, then cards for six months slide sideways." width="100%"></a><br><b>tidewater</b> · scroll story · GSAP, ScrollTrigger, Lenis · 28 of 28 checks</td>
<td width="50%"><a href="examples/relay/"><img src="assets/examples/relay.webp" alt="Relay, a kinetic typography landing page: a heavy headline sets word by word with an amber highlight, then three rows of giant words slide in opposite directions." width="100%"></a><br><b>relay</b> · kinetic type · Motion · 28 of 28 checks</td>
</tr>
<tr>
<td><a href="examples/larkspur/"><img src="assets/examples/larkspur.webp" alt="Larkspur, a site-mode launch site for a made-up shared inbox: a warm paper page with the headline 'One inbox. One owner for every message.' and a small inbox drawing where a message arrives and a teammate claims it, then steps, two plans and questions." width="100%"></a><br><b>larkspur</b> · site mode, three pages · CSS and JavaScript · 74 of 74 checks, plus 338 site-mode records PASS and 2 PENDING</td>
<td><a href="examples/halvorsen/"><img src="assets/examples/halvorsen.webp" alt="Halvorsen, a portfolio with page transitions: a grid of four coloured type specimen posters; one grows into a full project page." width="100%"></a><br><b>halvorsen</b> · page transitions, five pages · View Transitions API · 120 of 120 checks</td>
</tr>
<tr>
<td><a href="examples/keeling/"><img src="assets/examples/keeling.webp" alt="Keeling, a scrollytelling data story: a red line chart of carbon dioxide draws from 1959 to 2025 beside the text, then turns into bars." width="100%"></a><br><b>keeling</b> · data story · SVG and D3 scales, NOAA data · 28 of 28 checks</td>
<td><a href="examples/mise/"><img src="assets/examples/mise.webp" alt="Mise, React interface motion: a meal planner card on a lilac page, with tabs, a list of dinners and a shopping list." width="100%"></a><br><b>mise</b> · interface motion · React and Motion for React · 28 of 28 checks</td>
</tr>
<tr>
<td><a href="examples/sprout/"><img src="assets/examples/sprout.webp" alt="Sprout, an illustrated landing page: a yellow page where a green plant grows in a terracotta pot, then five pots fill with water." width="100%"></a><br><b>sprout</b> · illustration · SVG, Lottie, CSS scroll-driven animation · 28 of 28 checks</td>
<td><a href="examples/copper-no-7/"><img src="assets/examples/copper-no-7.webp" alt="Copper No. 7, a particle animation: dust drifts, then forms a perfume bottle beside the headline." width="100%"></a><br><b>copper-no-7</b> · particles · the dust engine · 28 of 28 checks, plus the dust engine's own check</td>
</tr>
</table>

The twelfth example, [`style-atlas`](examples/style-atlas/), shows 28 visual styles on one page (see [Visual styles](#visual-styles)), and passes 28 of 28. Every product in the examples is made up, and each page says so. The one page with real numbers, `keeling`, takes them from NOAA's published file and links to it.

## WebGL2 shaders, React and Next.js parity, and studio UI blocks

Most AI-built sites look generic because they fall back to system fonts on flat boxes with no atmospheric lighting or UI craft. Version 2.0 fixes that across React, Next.js, Tailwind v4, shadcn/ui, and plain HTML while keeping the real-Chrome verification loop intact.

<p align="center">
  <a href="examples/shader-atlas/"><img src="assets/v2-shader-grid.webp" alt="Twelve built-in clean-room WebGL2 shaders in brief2motion 2.0: aurora, liquid-metal, fluted-glass, grain-mesh, halftone-wave, voronoi-caustics, 

## Extracted Code Structure & Patterns

### Source File: `assets/icon.svg`
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <title>brief2motion</title>
  <rect x="16" y="16" width="480" height="480" rx="104" fill="#16130F"/>
  <g transform="translate(-20 -15)">
    <g fill="#F2EDE4">
      <rect x="96" y="150" width="160" height="40" rx="20"/>
      <rect x="96" y="236" width="160" height="40" rx="20"/>
      <rect x="96" y="322" width="176" height="40" rx="20"/>
    </g>
    <g>
      <circle cx="302.0" cy="342.0" r="20.0" fill="#F2EDE4"/>
      <circle cx="345.5" cy="337.0" r="18.4" fill="#F6E2D0"/>
      <circle cx="381.3" cy="317.7" r="16.9" fill="#F9D6BC"/>
      <circle cx="406.1" cy="289.4" r="15.3" fill="#FDCBA8"/>
      <circle cx="421.8" cy="259.1" r="13.8" fill="#FFBC93"/>
      <circle cx="431.8" cy="229.5" r="12.2" fill="#FFA97C"/>
      <circle cx="438.2" cy="201.8" r="10.7" fill="#FF9564"/>
      <circle cx="442.1" cy="177.1" r="9.1" fill="#FF814D"/>
      <circle cx="444.6" cy="155.3" r="7.6" fill="#FF6E36"/>
      <circle cx="446.0" cy="138.0" r="6.0" fill="#FF5A1F"/>
      <circle cx="352.0" cy="392.0" r="8.0" fill="#FCCEAE"/>
      <circle cx="380.1" cy="389.7" r="6.9" fill="#FFB287"/>
      <circle cx="405.0" cy="382.7" r="5.8" fill="#FF8F5E"/>
      <circle cx="425.9" cy="371.6" r="4.6" fill="#FF6C34"/>
      <circle cx="442.1" cy="357.8" r="3.5" fill="#FF5A1F"/>
    </g>
  </g>
</svg>

```

### Source File: `docs/diagrams/architecture.html`
```html
<!doctype html>
<!-- Source of assets/architecture.png. Render: bash docs/diagrams/render.sh -->
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=block" rel="stylesheet">
<style>
:root{--paper:#F2EDE4;--card:#FBF8F2;--ink:#16130F;--mute:#6E675C;--line:#D9D1C3;--acc:#FF5A1F}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:860px;background:var(--paper);font-family:Inter,sans-serif;color:var(--ink);position:relative;overflow:hidden}
h1{position:absolute;left:64px;top:44px;font:700 46px 'Space Grotesk';letter-spacing:-.5px}
h1 span{color:var(--acc)}
.sub{position:absolute;left:66px;top:106px;font:400 20px Inter;color:var(--mute)}
.row{position:absolute;left:64px;right:64px;top:170px;display:grid;grid-template-columns:repeat(6,1fr);gap:20px}
.card{background:var(--card);border:2px solid var(--ink);border-radius:18px;padding:18px 18px 16px;min-height:236px;position:relative}
.card.hot{background:var(--ink);color:var(--paper)}
.card.hot .d{color:#CFC7B8}.card.hot .n{background:var(--acc);color:#fff}.card.hot .mono{background:#2A251E;color:var(--paper)}
.n{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:var(--ink);color:var(--paper);font:700 16px 'Space Grotesk';margin-bottom:10px}
.t{font:700 22px 'Space Grotesk';margin-bottom:6px}
.d{font:400 14.5px/1.42 Inter;color:var(--mute)}
.mono{font:500 12.5px 'JetBrains Mono';background:var(--paper);border-radius:6px;padding:2px 6px;display:inline-block;margin-top:9px}
.card:not(:last-child)::after{content:"";position:absolute;right:-17px;top:118px;border:7px solid transparent;border-left-color:var(--ink)}
.loop{position:absolute;left:880px;width:392px;top:420px;height:44px;border:2px dashed var(--acc);border-top:0;border-radius:0 0 16px 16px}
.loop span{position:absolute;left:50%;top:30px;transform:translateX(-50%);background:var(--paper);padding:0 10px;font:600 15px Inter;color:var(--acc);white-space:nowrap}
h2{position:absolute;left:64px;top:520px;font:700 26px 'Space Grotesk'}
.stacks{position:absolute;left:64px;right:64px;top:570px;display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.s{background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px}
.s b{display:block;font:700 16.5px 'Space Grotesk';margin-bottom:3px}
.s i{font:400 13.5px/1.35 Inter;color:var(--mute);font-style:normal}
</style></head>
<body>
<h1>How brief<span>2</span>motion works</h1>
<div class="sub">One loop for every site: route, spec, build, check, fix, deliver. The checks run in a real Chrome on your machine.</div>
<div class="row">
  <div class="card"><div class="n">1</div><div class="t">Route</div><div class="d">Reads the brief and proposes a motion stack and a visual style, quoting the words that led there.</div><span class="mono">route.mjs</span></div>
  <div class="card"><div class="n">2</div><div class="t">Spec</div><div class="d">Design plan, motion plan (load, scroll, input), exact copy, and a "done when" list that can be checked.</div><span class="mono">SPEC.md</span></div>
  <div class="card"><div class="n">3</div><div class="t">Build</div><div class="d">Starts from the closest example, the shared kit and the reference for that stack and style.</div><span class="mono">site/</span></div>
  <div class="card hot"><div class="n">4</div><div class="t">Check</div><div class="d">Frame time on desktop and an emulated phone, three widths, reduced motion, keyboard, contrast, no WebGL, no JavaScript.</div><span class="mono">check_site.mjs</span></div>
  <div class="card"><div class="n">5</div><div class="t">Fix</div><div class="d">Fixes the page, never the budget, and measures again. Then looks at the screenshots.</div><span class="mono">check/shots/</span></div>
  <div class="card"><div class="n">6</div><div class="t">Deliver</div><div class="d">A localhost link to the page and a report with the proof behind every line of the brief.</div><span class="mono">REPORT.md</span></div>
</div>
<div class="loop"><span>fails a check? fix and measure again</span></div>
<h2>The stacks it chooses from</h2>
<div class="stacks">
  <div class="s"><b>CSS and JavaScript kit</b><i>the default: reveals, pinned scenes, counters, line drawing</i></div>
  <div class="s"><b>GSAP, ScrollTrigger, Lenis</b><i>scroll stories, scrubbing, picture sequences</i></div>
  <div class="s"><b>Motion</b><i>kinetic type and springs; layout and drag in React</i></div>
  <div class="s"><b>three.js, React Three Fiber</b><i>3D products, exploded views, shaders</i></div>
  <div class="s"><b>Dust engine</b><i>particles that form a product, face or word</i></div>
  <div class="s"><b>View Transitions API</b><i>page to page, and grids that rearrange</i></div>
  <div class="s"><b>SVG and D3 scales</b><i>charts and lines that draw themselves</i></div>
  <div class="s"><b>Lottie and Rive</b><i>animation files from a designer</i></div>
  <div class="s"><b>32 visual styles</b><i>tokens, tested CSS and accessibility notes for each</i></div>
  <div class="s"><b>Fundamentals</b><i>hierarchy, type, contrast, Core Web Vitals</i></div>
</div>
</body></html>

```

### Source File: `docs/diagrams/banner.html`
```html
<!doctype html>
<!-- Source of assets/banner.png. Render: bash docs/diagrams/render.sh -->
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:520px;background:#F2EDE4;color:#16130F;font-family:Inter,sans-serif;position:relative;overflow:hidden}
img{position:absolute;left:148px;top:136px;width:246px;height:246px}
h1{position:absolute;left:486px;top:120px;font:700 150px/1 'Space Grotesk';letter-spacing:-5px}
h1 span{color:#FF5A1F}
.tag{position:absolute;left:490px;top:290px;font:700 40px/1 'Space Grotesk';letter-spacing:-.6px}
.sub{position:absolute;left:490px;top:362px;font:500 25px/1 Inter;color:#6E675C}
.bar{position:absolute;left:0;right:0;bottom:0;height:13px;background:#FF5A1F}
</style></head>
<body>
<img src="../../assets/icon.svg" alt="">
<h1>brief<span>2</span>motion</h1>
<div class="tag">Write a brief. Get a website that moves.</div>
<div class="sub">Skill for Claude Code and Codex · GSAP · Motion · three.js · View Transitions · MIT</div>
<div class="bar"></div>
</body></html>

```
