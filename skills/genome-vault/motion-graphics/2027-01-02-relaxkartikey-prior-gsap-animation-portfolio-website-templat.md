---
vault: motion-graphics
repo: Relaxkartikey/prior-gsap-animation-portfolio-website-template
stars: 23
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/Relaxkartikey/prior-gsap-animation-portfolio-website-template
harvested: 2027-01-02
---
# prior-gsap-animation-portfolio-website-template (motion-graphics · Score 8/10)
> Free open-source GSAP ScrollTrigger website template with canvas frame-scrub, parallax video, clip-path reveals & cinematic scroll effects. Vanilla HTML/CSS/JS — no frameworks, no build tools. Designed by RelaxKartikey.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# PRIOR — GSAP Animated Scroll Effect Modern Website Template

![PRIOR intro preview](https://github.com/Relaxkartikey/prior-gsap-animation-portfolio-website-template/blob/main/intro.gif?raw=true)

A free, open-source cinematic website template built with GSAP ScrollTrigger and vanilla HTML, CSS, and JavaScript.

It includes a canvas frame-scrub hero, fullscreen video transitions, clip-path reveals, parallax video sections, and a cinematic preloader. No frameworks, no bundlers, no build step.

- GSAP ScrollTrigger animations
- Canvas frame-by-frame scroll scrubbing
- Video-led portfolio and agency layout
- Vanilla HTML, CSS, and JavaScript only
- Fast to fork, customize, and ship

**Designed by [RelaxKartikey](https://github.com/RelaxKartikey)** | by Entospark Studios

---

## Features

- **Canvas Frame Scrub** — Apple-style scroll-controlled frame sequences (hero + video transition sections)
- **Parallax Fixed Video** — Fullscreen video backgrounds that stay fixed while content scrolls over them
- **Clip-Path Reveals** — Scroll-driven inset animations that expand and contract viewport frames
- **Cinematic Preloader** — Resource-aware loading screen with percentage counter and smooth reveal
- **Scroll-Linked Animations** — Text reveals, staggered entries, opacity fades, scale transitions
- **Dark Premium Design** — Tight typography, minimal palette, high contrast, Inter typeface
- **Fully Responsive** — Works on desktop and mobile down to 375px
- **No Dependencies** — Just GSAP (CDN) + vanilla code. No React, no Webpack, no npm install

## Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic markup, canvas elements |
| **CSS3** | Custom properties, grid, sticky, clip-path, responsive |
| **Vanilla JavaScript** | All logic, no frameworks |
| **[GSAP 3.12.5](https://greensock.com/gsap/)** | Animation engine |
| **[ScrollTrigger](https://greensock.com/scrolltrigger/)** | Scroll-driven animation plugin |
| **Canvas API** | Frame-by-frame scroll scrub rendering |
| **Google Fonts** | Inter (300–900 weights) |

## Quick Start

```bash
git clone https://github.com/RelaxKartikey/agency-site.git
cd agency-site
```

Open `index.html` in a browser — that's it. Or serve locally:

```bash
npx serve .
```

No build step. No `npm install`. No configuration.

## Project Structure

```
agency-site/
├── index.html        # Single page — all sections
├── styles.css        # Complete design system
├── main.js           # GSAP animations & scroll logic
├── frames_1/         # Hero canvas frames (147 JPGs)
├── frames_2/         # Video transition canvas frames (168 JPGs)
└── README.md
```

## Use It In Your Project

This template is designed to be forked, customized, and shipped:

1. **Replace frame sequences** — Swap `frames_1/` and `frames_2/` with your own JPG sequences
2. **Change videos** — Update the Pexels video URLs in `index.html` to your own
3. **Edit content** — All text is in `index.html`, all styles in `styles.css`
4. **Adjust timing** — Tweak GSAP durations, easing, and scroll ranges in `main.js`
5. **Brand it** — Update colors in CSS custom properties, swap the Inter font, change the logo

## Contributing

Contributions are welcome! This project is built for the frontend community.

### How to Contribute

1. **Fork** this repository
2. **Create a branch**:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Make your changes** — keep commits focused and descriptive
4. **Test locally** in Chrome, Firefox, and Safari
5. **Push** and open a **Pull Request**

### Guidelines

- **No build tools** — vanilla HTML/CSS/JS only. No bundlers, preprocessors, or frameworks.
- **Performance first** — GPU-accelerated animations, no layout thrashing, test on low-end devices.
- **Keep it clean** — self-documenting code, no comments in production.
- **Mobile responsive** — must work down to 375px.
- **GSAP only** — all animations through GSAP/ScrollTrigger.
- **Compress assets** — optimize JPG frames and images before committing.

### Areas Open for Contribution

- Responsive refinements for tablets
- Accessibility (ARIA labels, keyboard nav, `prefers-reduced-motion`)
- Performance optimizations (intersection observer fallbacks, frame caching)
- New scroll-driven sections or visual effects
- Cross-browser fixes (Safari, Firefox quirks)
- Additional SEO enhancements

### Report Issues

Include browser/OS, steps to reproduce, and screenshots or recordings.

---

**Star the repo** if you found it useful. Built for developers who care about motion.

&copy; 2026 PRIOR by Entospark Studios. Designed by [RelaxKartikey](https://github.com/RelaxKartikey).


## Extracted Code Structure & Patterns

### Source File: `index.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PRIOR — GSAP Animated Scroll Effect Modern Website Template | by Entospark Studios</title>
  <meta name="description" content="PRIOR is a free, open-source GSAP ScrollTrigger animated website template featuring canvas frame-scrub, parallax video, clip-path reveals, and cinematic scroll effects. Built with vanilla HTML, CSS & JS. Designed by RelaxKartikey." />
  <meta name="keywords" content="GSAP template, ScrollTrigger, scroll animation, website template, parallax video, canvas scroll scrub, clip-path animation, modern website, dark theme template, open source, frontend template, HTML CSS JS, motion design, cinematic web, RelaxKartikey, Entospark Studios" />
  <meta name="author" content="RelaxKartikey — github.com/RelaxKartikey" />
  <meta name="robots" content="index, follow" />
  <meta name="google-site-verification" content="F3xoA6ba2ZY-e7gWviu4Lm_dg6IEItHuXrg77hPJ-9E" />
  <link rel="canonical" href="https://github.com/RelaxKartikey/agency-site" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="PRIOR — GSAP Animated Scroll Effect Modern Website Template" />
  <meta property="og:description" content="Free open-source template with GSAP ScrollTrigger animations, canvas frame-scrub, parallax video backgrounds, and cinematic scroll effects. Vanilla HTML/CSS/JS — no frameworks, no build tools." />
  <meta property="og:url" content="https://github.com/RelaxKartikey/agency-site" />
  <meta property="og:site_name" content="PRIOR by Entospark Studios" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="PRIOR — GSAP Animated Scroll Effect Modern Website Template" />
  <meta name="twitter:description" content="Free open-source GSAP ScrollTrigger template. Canvas frame-scrub, parallax video, clip-path reveals. Vanilla HTML/CSS/JS. Designed by RelaxKartikey." />

  <meta name="theme-color" content="#000000" />

  <link rel="stylesheet" href="styles.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "name": "PRIOR — GSAP Animated Scroll Effect Modern Website Template",
    "description": "A premium, open-source website template with GSAP ScrollTrigger animations, canvas-based frame scrubbing, parallax video backgrounds, clip-path reveals, and cinematic scroll effects. Built with vanilla HTML, CSS, and JavaScript.",
    "codeRepository": "https://github.com/RelaxKartikey/agency-site",
    "programmingLanguage": ["HTML", "CSS", "JavaScript"],
    "runtimePlatform": "Browser",
    "author": {
      "@type": "Person",
      "name": "RelaxKartikey",
      "url": "https://github.com/RelaxKartikey"
    },
    "license": "https://opensource.org/licenses/MIT",
    "keywords": "GSAP, ScrollTrigger, scroll animation, website template, parallax, canvas scroll scrub, clip-path, motion design"
  }
  </script>
</head>
<body>

  <div class="preloader" id="preloader">
    <div class="preloader__inner">
      <div class="preloader__logo">PRIOR<span class="accent">.</span></div>
      <div class="preloader__bar-wrap">
        <div class="preloader__bar" id="preloaderBar"></div>
      </div>
      <div class="preloader__counter">
        <span class="preloader__pct" id="preloaderPct">0</span>
        <span class="preloader__pct-sign">%</span>
      </div>
    </div>
  </div>

  <nav class="nav">
    <div class="nav__logo">PRIOR<span class="accent">.</span></div>
    <div class="nav__links">
      <a href="#work">Work</a>
      <a href="#services">Services</a>
      <a href="https://github.com/RelaxKartikey" target="_blank" rel="noopener" class="nav__cta">Let's Talk</a>
    </div>
  </nav>

  <section class="hero" id="hero">
    <div class="hero__pin">
      <canvas class="hero__canvas" id="heroCanvas"></canvas>
      <div class="hero__overlay"></div>
      <div class="hero__fade-out"></div>
      <div class="hero__content">
        <p class="hero__tag">by Entospark Studios</p>
        <h1 class="hero__heading">
          <span class="hero__line">We craft brands</span>
          <span class="hero__line">that move <em>future</em></span>
        </h1>
        <p class="hero__sub">Strategy, identity, and motion — designed to leave a mark.</p>
        <a href="#contact" class="btn">Start a Project <span class="btn__arrow">&rarr;</span></a>
      </div>
      <div class="hero__scroll-indicator">
        <span>Scroll</span>
        <div class="hero__scroll-line"></div>
      </div>
    </div>
  </section>

  <section class="video-transition">
    <div class="video-transition__inner">
      <div class="video-transition__frame">
        <canvas id="vtCanvas" class="video-transition__canvas"></canvas>
      </div>
      <div class="video-transition__overlay"></div>
      <div class="video-transition__text">
        <span class="vt-word">Design</span>
        <span class="vt-dot"></span>
        <span class="vt-word">Strategy</span>
        <span class="vt-dot"></span>
        <span class="vt-word">Motion</span>
      </div>
    </div>
  </section>

  <section class="intro" id="work">
    <div class="intro__video-wrap">
      <video class="intro__video" muted playsinline autoplay loop>
        <source src="https://videos.pexels.com/video-files/7547023/7547023-uhd_3840_2160_25fps.mp4" type="video/mp4" />
      </video>
      <div class="intro__overlay"></div>
    </div>
    <div class="intro__content">
      <div class="intro__label">
        <span class="label-line"></span>
        <span>About Us</span>
      </div>
      <h2 class="intro__heading reveal-text">
        We don't just design brands —<br />
        we engineer how people <em>feel</em><br />
        when they encounter one.
      </h2>
      <div class="intro__cols">
        <div class="intro__col reveal-up">
          <p>Every project begins with deep strategic thinking. We unpack your audience, your market, and your ambition — then distill it into a brand that resonates on every level.</p>
        </div>
        <div class="intro__col reveal-up">
          <p>From identity system
```

### Source File: `main.js`
```js
(() => {
  'use strict';

  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  const HERO_FRAME_COUNT = 147;
  const VT_FRAME_COUNT = 168;
  const HERO_CRITICAL_COUNT = 15;
  const VT_CRITICAL_COUNT = 15;
  const FRAME_EVICT_WINDOW = 20;

  let heroFrameSet = null;
  let vtFrameSet = null;

  function getTier() {
    return window.matchMedia('(max-width: 768px)').matches ? 'mobile' : 'desktop';
  }

  function requestIdle(cb) {
    if (window.requestIdleCallback) return window.requestIdleCallback(cb);
    return setTimeout(() => cb({ timeRemaining: () => 10 }), 100);
  }

  function buildFrameArray(folderPrefix, tier, count) {
    const frames = [];
    for (let i = 0; i < count; i++) {
      frames.push(new Image());
    }

    function srcFor(index) {
      return `${folderPrefix}_${tier}/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`;
    }

    function load(index) {
      const img = frames[index];
      if (img && !img.getAttribute('src')) img.src = srcFor(index);
    }

    function evictOutsideWindow(centerIndex, windowSize) {
      const lo = centerIndex - windowSize;
      const hi = centerIndex + windowSize;
      for (let i = 0; i < frames.length; i++) {
        if (i < lo || i > hi) {
          if (frames[i].getAttribute('src')) frames[i].removeAttribute('src');
        } else {
          load(i);
        }
      }
    }

    function loadRemainingIdle(fromIndex) {
      let nextIndex = fromIndex;
      function step(deadline) {
        let processed = 0;
        while (nextIndex < frames.length && (deadline.timeRemaining() > 0 || processed < 2)) {
          load(nextIndex);
          nextIndex++;
          processed++;
        }
        if (nextIndex < frames.length) requestIdle(step);
      }
      requestIdle(step);
    }

    return { frames, load, evictOutsideWindow, loadRemainingIdle };
  }

  function scrubVideo(videoEl, triggerEl, startPos, endPos) {
    if (!videoEl) return;

    const setup = () => {
      const duration = videoEl.duration;
      if (!duration || !isFinite(duration)) return;

      ScrollTrigger.create({
        trigger: triggerEl,
        start: startPos || 'top bottom',
        end: endPos || 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          videoEl.currentTime = self.progress * duration;
        },
      });
    };

    if (videoEl.readyState >= 1) {
      setup();
    } else {
      videoEl.addEventListener('loadedmetadata', setup, { once: true });
    }
  }

  function initHero() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const frameSet = heroFrameSet || buildFrameArray('frames_1', getTier(), HERO_FRAME_COUNT);
    const frames = frameSet.frames;
    let currentFrame = 0;

    frameSet.loadRemainingIdle(HERO_CRITICAL_COUNT);

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(currentFrame);
    }

    function drawFrame(index) {
      const img = frames[index];
      if (!img || !img.complete || !img.naturalWidth) return;

      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const waitForFirst = setInterval(() => {
      if (frames[0] && frames[0].complete) {
        clearInterval(waitForFirst);
        drawFrame(0);
      }
    }, 50);

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo('.hero__tag',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8 }, 0.3)
    .fromTo('.hero__line',
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.15 }, 0.5)
    .fromTo('.hero__sub',
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9 }, 1.0)
    .fromTo('.btn',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8 }, 1.2)
    .fromTo('.hero__scroll-indicator',
      { opacity: 0 },
      { opacity: 1, duration: 1 }, 1.6);

    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom bottom',
      pin: '.hero__pin',
      pinSpacing: false,
    });

    const frameObj = { frame: 0 };
    gsap.to(frameObj, {
      frame: HERO_FRAME_COUNT - 1,
      ease: 'none',
      snap: 'frame',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
      onUpdate: () => {
        const idx = Math.round(frameObj.frame);
        if (idx !== currentFrame) {
          currentFrame = idx;
          drawFrame(currentFrame);
          frameSet.evictOutsideWindow(currentFrame, FRAME_EVICT_WINDOW);
        }
      },
    });

    gsap.fromTo('.hero__overlay',
      { background: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0.8) 100%)' },
      {
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.4) 100%)',
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: '30% top',
          scrub: true,
        },
      }
    );

    gsap.to('.hero__content', {
      y: -120,
      opacity: 0,
      scale: 0.92,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: '5% top',
        end: '18% top',
        scrub: true,
      },
    });

    gsap.to('.hero__scroll-indicator', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: '2% top',
        end: '8% top',
        scrub: true,
      },
    });
  }

  function initVideoTransition() {
    const section = document.querySelector('.video-transition');
    if (!section) return;

    const canvas = document.getElementById('vtCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

  
```

### Source File: `styles.css`
```css
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --black: #000000;
  --white: #ffffff;
  --gray-100: #f5f5f5;
  --gray-300: #a0a0a0;
  --gray-500: #666666;
  --gray-700: #333333;
  --gray-900: #111111;
  --accent: #c8102e;

  --font: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --tracking-tight: -0.04em;
  --tracking-tighter: -0.06em;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}

html {
  font-size: 16px;
  scroll-behavior: auto;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font);
  background: var(--black);
  color: var(--white);
  overflow-x: hidden;
  line-height: 1.5;
}

body.is-loading {
  overflow: hidden;
}

.preloader {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: var(--black);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: all;
}

.preloader__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.preloader__logo {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: var(--tracking-tight);
  text-transform: uppercase;
}

.preloader__bar-wrap {
  width: 200px;
  height: 2px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.preloader__bar {
  width: 0%;
  height: 100%;
  background: var(--white);
  border-radius: 2px;
  transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.preloader__counter {
  display: flex;
  align-items: baseline;
  gap: 0.15rem;
}

.preloader__pct {
  font-size: 3rem;
  font-weight: 800;
  letter-spacing: var(--tracking-tighter);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.preloader__pct-sign {
  font-size: 1rem;
  font-weight: 500;
  color: var(--gray-500);
}

a {
  color: inherit;
  text-decoration: none;
}

em {
  font-style: italic;
  color: var(--gray-300);
}

img,
video {
  display: block;
  max-width: 100%;
}

.nav {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 3rem;
  z-index: 100;
  mix-blend-mode: difference;
}

.nav__logo {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: var(--tracking-tight);
  text-transform: uppercase;
}

.accent {
  color: var(--accent);
}

.nav__links {
  display: flex;
  align-items: center;
  gap: 2.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.nav__links a {
  position: relative;
  transition: opacity 0.3s ease;
}

.nav__links a:hover {
  opacity: 0.6;
}

.nav__cta {
  padding: 0.55rem 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 100px;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.nav__cta:hover {
  background: var(--white);
  color: var(--black);
  border-color: var(--white);
  opacity: 1 !important;
}

.hero {
  position: relative;
  width: 100%;
  height: 250vh;
}

.hero__pin {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero__canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  object-fit: cover;
  z-index: 0;
  will-change: transform;
  pointer-events: none;
}

.hero__overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background:
    linear-gradient(to bottom, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.2) 40%, rgba(0, 0, 0, 0.2) 60%, rgba(0, 0, 0, 0.8) 100%);
  z-index: 1;
}

.hero__fade-out {
  display: none;
}

.hero__content {
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 900px;
  padding: 0 2rem;
}

.hero__tag {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--gray-300);
  margin-bottom: 1.5rem;
  opacity: 0;
}

.hero__heading {
  font-size: clamp(2.8rem, 7vw, 6rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: var(--tracking-tighter);
  margin-bottom: 1.5rem;
}

.hero__line {
  display: block;
  overflow: hidden;
}

.hero__line > span,
.hero__line {
  opacity: 0;
}

.hero__sub {
  font-size: 1.125rem;
  color: var(--gray-300);
  max-width: 500px;
  margin: 0 auto 2.5rem;
  line-height: 1.6;
  opacity: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.9rem 2.2rem;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 100px;
  transition: all 0.4s var(--ease-out);
  opacity: 0;
  cursor: pointer;
  background: transparent;
  color: var(--white);
}

.btn:hover {
  background: var(--white);
  color: var(--black);
  border-color: var(--white);
  gap: 0.85rem;
}

.btn__arrow {
  transition: transform 0.4s var(--ease-out);
}

.btn:hover .btn__arrow {
  transform: translateX(4px);
}

.hero__scroll-indicator {
  position: absolute;
  bottom: 2.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  opacity: 0;
}

.hero__scroll-indicator span {
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--gray-300);
}

.hero__scroll-line {
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.hero__scroll-line::after {
  content: '';
  position: absolute;
  top: -100%;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--white);
  animation: scrollLine 2s ease-in-out infinite;
}

@keyframes scrollLine {
  0% { top: -100%; }
  50% { top: 100%; }
  100% { top: 100%; }
}

.intro {
  position: relative;
  z-index: 2;
  min-height: 100vh;
  padding: 10rem 3rem 8rem;
  overflow: hidden;
  background: var(--black);
}

.intro__video-wrap {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.intro__video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.5;
  will-change: opacity;
}

.intro__overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to bottom, var(--black) 0%, rgba(0, 0, 0, 0.3) 20%, rgba(0, 0, 0, 0.3) 80%, var(--black) 100%);
}

.intro__content {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
}

.intro__label,
.contact__label {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase
```
