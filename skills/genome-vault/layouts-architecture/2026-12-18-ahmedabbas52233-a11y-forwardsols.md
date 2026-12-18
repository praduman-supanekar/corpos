---
vault: layouts-architecture
repo: ahmedabbas52233-a11y/Forwardsols
stars: 5
ai_score: 8/10
query: modern agency landing page html css
url: https://github.com/ahmedabbas52233-a11y/Forwardsols
harvested: 2026-12-18
---
# Forwardsols (layouts-architecture · Score 8/10)
> A pixel-detailed front-end recreation of a modern SaaS/agency landing page, built from scratch in vanilla HTML, CSS, and JavaScript — no frameworks. Features custom canvas particle networks, scroll-driven reveal animations, a sticky crossfade transition, mega-menu nav, and full accessibility support..

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# Forwardsols — Landing Page Recreation

A front-end recreation of a modern SaaS/agency landing page, built entirely from scratch in **vanilla HTML, CSS, and JavaScript** — no frameworks, no build step, no dependencies. Every animation (particle networks, starfield, scroll-driven reveals, carousels) is hand-written with the Canvas API and native JS.

This project was built as a practice/study exercise in recreating a real-world site's structure, layout, and motion design using original code and assets. It is not affiliated with, endorsed by, or connected to Forwardsols, and it is not used commercially.

## Features

- **Animated hero background** — a canvas-based particle network with drifting nodes, connecting lines, and cursor-repulsion physics
- **Scroll-driven "About" reveal** — a heading that splits open vertically as you scroll, revealing paragraph text through the gap
- **Preloader** — a starfield loading screen with a wordmark logo and animated progress bar
- **Sticky crossfade transition** — a bracket/glow animation that fades in place into a starfield client-logos section (no separate scroll stop)
- **Accessible navigation** — keyboard-operable mega-menus, a mobile slide-in drawer, skip-to-content link, and visible focus states
- **Interactive components** — tabbed tech-stack grid, testimonial carousel, business-stats carousel with SVG dashboard mockups
- **Contact form** — fully labeled for screen readers, with client-side submit handling
- **Responsive design** — works down to mobile, with a dedicated hamburger nav
- **Reduced-motion support** — every animation respects `prefers-reduced-motion`
- **Performance-conscious** — canvases pause when scrolled off-screen or the tab is backgrounded, use spatial-grid partitioning for particle connections, and scale resolution with `devicePixelRatio`

## Tech stack

- HTML5 (semantic markup, ARIA where needed)
- CSS3 (custom properties, Grid, Flexbox, `clip-path`, `clamp()`)
- Vanilla JavaScript (Canvas API, IntersectionObserver, no libraries)

No npm install, no build tools — open `index.html` in a browser and it runs.

## File structure

```
.
├── index.html      # Markup
├── styles.css      # All styling
├── script.js       # All interactivity and canvas animations
└── README.md
```

## Getting started

Clone the repo and open the file directly, or serve it locally:

```bash
git clone <https://github.com/ahmedabbas52233-a11y/Forwardsols>
cd <Forwardsols>
python3 -m http.server 8000
# then visit http://localhost:8000
```

All three files must stay in the same folder — `index.html` links to `styles.css` and `script.js` by relative path.

## Browser support

Built for modern evergreen browsers (Chrome, Firefox, Safari, Edge). Uses `-webkit-` fallbacks for `backdrop-filter`, `background-clip: text`, and `user-select` for broader Safari support.

## Notes

This is an independent, from-scratch recreation built for learning purposes — all code, assets, and copy variations are original. It is not affiliated with, and does not reuse any code or assets from, any real company or website.

## License

MIT — feel free to use this as a reference or starting point for your own projects.


## Extracted Code Structure & Patterns

### Source File: `index.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Forward Sols | Tech Solutions for Modern Businesses</title>
<meta name="description" content="ForwardSols delivers AI-driven web development, SEO, and digital marketing services to help startups and enterprises scale faster.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=Playfair+Display:ital@1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="./styles.css">
</head>
<body>

<div id="app-root"></div>

<script src="./render.js"></script>
<script src="./script.js"></script>
</body>
</html>

```

### Source File: `render.js`
```js
/* ---------- render: the entire page body is injected via JavaScript ---------- */
(function renderApp(){
  const root = document.getElementById('app-root');
  if (!root) return;
  root.innerHTML = `

<div class="preloader" id="preloader" role="status" aria-label="Loading">
  <canvas id="preloadStars" aria-hidden="true"></canvas>
  <div class="preload-logo-wipe" id="preloadLogoWipe">
    <div class="preload-logo">
      FOR
      <svg viewBox="0 0 60 24" fill="none" aria-hidden="true"><path d="M2 4 Q 10 4 15 12 T 30 12 T 45 12 T 58 4" stroke="white" stroke-width="4.2" stroke-linecap="round"/></svg>
      RD
    </div>
  </div>
  <div class="preload-bar" id="preloadBar"></div>
</div>

<a class="skip-link" href="#main">Skip to content</a>

<header>
  <nav>
    <div class="logo">
      FOR
      <svg viewBox="0 0 60 24" fill="none" aria-hidden="true"><path d="M2 4 Q 10 4 15 12 T 30 12 T 45 12 T 58 4" stroke="white" stroke-width="4.2" stroke-linecap="round"/></svg>
      RD
    </div>
    <button type="button" class="hamburger" id="hamburgerBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mobileNav">
      <span></span><span></span><span></span>
    </button>
    <div class="nav-links">
      <div class="nav-item" data-menu="services">
        <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega-services">Services
          <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
        </button>
        <div class="mega" id="mega-services">
          <div class="mega-col">
            <h4>Development</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Web &amp; Mobile</b><span>Custom builds</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>AI Integration</b><span>Smart automation</span></div></div>
          </div>
          <div class="mega-col">
            <h4>Growth</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>SEO</b><span>Organic visibility</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Paid Ads</b><span>Performance media</span></div></div>
          </div>
          <div class="mega-col">
            <h4>Support</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Maintenance</b><span>Ongoing care</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Consulting</b><span>Strategy sessions</span></div></div>
          </div>
        </div>
      </div>
      <div class="nav-item" data-menu="marketing">
        <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega-marketing">Marketing
          <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
        </button>
        <div class="mega mega-2col" id="mega-marketing">
          <div class="mega-col">
            <h4>Channels</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Google Ads</b><span>Search &amp; display</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Social Media</b><span>Brand presence</span></div></div>
          </div>
          <div class="mega-col">
            <h4>Insights</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Analytics</b><span>Data reporting</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Local Search</b><span>Map visibility</span></div></div>
          </div>
        </div>
      </div>
      <div class="nav-item" data-menu="biz">
        <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega-biz">Business Servicing
          <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
        </button>
        <div class="mega mega-2col" id="mega-biz">
          <div class="mega-col">
            <h4>Operations</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Custom Software</b><span>Streamlined tools</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Valuation Report</b><span>Free analysis</span></div></div>
          </div>
          <div class="mega-col">
            <h4>Monitoring</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>Speed Test</b><span>Site performance</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◆</span><div><b>SEO Audit</b><span>Ranking review</span></div></div>
          </div>
        </div>
      </div>
      <div class="nav-item" data-menu="about">
        <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega-about">About
          <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
        </button>
        <div class="mega" id="mega-about">
          <div class="mega-col">
            <h4>About Us</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Who we are</b><span>Our story</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Packages</b><span>Our offerings</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Our Team</b><span>Meet us</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Blogs</b><span>Insights &amp; updates</span></div></div>
          </div>
          <div class="mega-col">
            <h4>Careers</h4>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Meet OUR LEAD</b><span>Our CEO</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>Portfolio</b><span>Our work</span></div></div>
            <div class="mega-item"><span class="ic" aria-hidden="true">◇</span><div><b>FAQs</b><span>Get answers</span></di
```

### Source File: `script.js`
```js
/* ---------- shared helpers ---------- */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- preloader ---------- */
(function initPreloader(){
  const preloader = document.getElementById('preloader');
  const canvas = document.getElementById('preloadStars');
  const ctx = canvas.getContext('2d');
  let w, h, dots = [], raf = null;
  const mouse = { x: -9999, y: -9999, active: false };
  const REPEL_RADIUS = 110;
  const REPEL_STRENGTH = 2.2;

  function resize(){
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
    dots = [];
    const count = Math.floor((w * h) / 3200);
    for (let i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.3 + 0.6
      });
    }
  }
  function updateMouse(e){
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    mouse.x = point.clientX - rect.left;
    mouse.y = point.clientY - rect.top;
    mouse.active = true;
  }
  window.addEventListener('mousemove', updateMouse, { passive: true });
  window.addEventListener('touchmove', updateMouse, { passive: true });
  window.addEventListener('mouseleave', () => { mouse.active = false; });

  function draw(){
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      if (!prefersReducedMotion) {
        // drifts on its own, all the time — galaxy motion
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = w; if (d.x > w) d.x = 0;
        if (d.y < 0) d.y = h; if (d.y > h) d.y = 0;
        // separately: flees the cursor when nearby
        if (mouse.active) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < REPEL_RADIUS && dist > 0.01) {
            const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
            d.x += (dx / dist) * force;
            d.y += (dy / dist) * force;
          }
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!prefersReducedMotion) raf = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize(); draw();

  // trigger the logo wipe + bar fill shortly after mount (a tiny delay so the
  // clip-path transition is guaranteed to actually animate rather than start
  // already-applied before the browser's first paint)
  requestAnimationFrame(() => requestAnimationFrame(() => preloader.classList.add('reveal')));

  function dismiss(){
    preloader.classList.add('done');
    if (raf) cancelAnimationFrame(raf);
    setTimeout(() => preloader.remove(), 700);
  }
  const minDelay = prefersReducedMotion ? 200 : 1700;
  const start = Date.now();
  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    setTimeout(dismiss, Math.max(0, minDelay - elapsed));
  });
  setTimeout(dismiss, 4000); // safety fallback
})();

/* ---------- desktop mega-menu (mouse + keyboard) ---------- */
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach(item => {
  const trigger = item.querySelector('.nav-trigger');
  const openMenu = () => { item.classList.add('open'); trigger.setAttribute('aria-expanded', 'true'); };
  const closeMenu = () => { item.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); };

  item.addEventListener('mouseenter', openMenu);
  item.addEventListener('mouseleave', closeMenu);

  trigger.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    navItems.forEach(other => { if (other !== item) other.classList.remove('open'); });
    isOpen ? closeMenu() : openMenu();
  });

  item.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget)) closeMenu();
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') navItems.forEach(item => {
    item.classList.remove('open');
    item.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false');
  });
});

/* ---------- mobile nav drawer ---------- */
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileNav = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');

function openMobileNav(){
  mobileNav.classList.add('open');
  mobileOverlay.classList.add('open');
  mobileNav.setAttribute('aria-hidden', 'false');
  hamburgerBtn.classList.add('open');
  hamburgerBtn.setAttribute('aria-expanded', 'true');
  hamburgerBtn.setAttribute('aria-label', 'Close menu');
  document.body.style.overflow = 'hidden';
}
function closeMobileNav(){
  mobileNav.classList.remove('open');
  mobileOverlay.classList.remove('open');
  mobileNav.setAttribute('aria-hidden', 'true');
  hamburgerBtn.classList.remove('open');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
  hamburgerBtn.setAttribute('aria-label', 'Open menu');
  document.body.style.overflow = '';
}
hamburgerBtn.addEventListener('click', () => {
  mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
});
mobileOverlay.addEventListener('click', closeMobileNav);
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileNav));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMobileNav(); });

/* ---------- fade up on scroll ---------- */
if (prefersReducedMotion) {
  document.querySelectorAll('.fade-up').forEach(el => el.classList.add('in'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: .2 });
  document.querySelectorAll('.fade-up').forEach(el => io.observe(el));
}

/* ---------- crossfade: brackets brighten on approach, then fade into starfield in place ---------- */
const crossfadeSec = document.getElementById('crossfadeSec');
const flashLayer = document.getElementById('flashLayer');
const clientsLayer = document.getElementById('clientsLayer');
const flashGlowEl = crossfadeSec.querySelector('.flash-glow');
const flashTextEl = crossfadeSec.querySelector('.flash-text');
const bracketLeftEl = crossfadeSec.querySelector('.bracket-left');
const bracketRightEl = crossfadeSec.querySelector('.bracket-right');

function getCrossfadeTargets(){
  const rect = crossfadeSec.g
```
