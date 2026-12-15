/**
 * CorpOS Permanent Post-Stitch Motion & Effects Engine V2 (`src/agency/stitchMotionEnhancer.ts`)
 * Unmistakable, mobile-first Apple/Awwwards-grade motion graphics, above-the-fold hero entrance,
 * niche-matched kinetic marquee ribbon, button shimmer sweep, 3D scroll choreography & tactile ripple.
 */

export interface NicheMotionProfile {
  accent: string;
  accent2: string;
  glowA: string;
  glowB: string;
  marqueeItems: string[];
}

const NICHE_PROFILES: Record<string, NicheMotionProfile> = {
  hotel: {
    accent: '#B44C2E',
    accent2: '#C98A2B',
    glowA: 'rgba(180, 76, 46, 0.24)',
    glowB: 'rgba(201, 138, 43, 0.22)',
    marqueeItems: ['LIVE QR TABLE MENU', 'WOOD-FIRED TANDOOR', 'SINGLE-ESTATE BREWS', 'INSTANT KOT ORDER', 'ZERO WAIT DINING'],
  },
  clinic: {
    accent: '#0D6E6E',
    accent2: '#14B8A6',
    glowA: 'rgba(13, 110, 110, 0.22)',
    glowB: 'rgba(20, 184, 166, 0.20)',
    marqueeItems: ['LIVE DIGITAL OPD TOKEN', 'REAL-TIME QUEUE TRACKER', 'VERIFIED SPECIALISTS', 'TRANSPARENT FEES', 'ZERO CROWD WAITING'],
  },
  salon: {
    accent: '#D4AF6A',
    accent2: '#F59E0B',
    glowA: 'rgba(212, 175, 106, 0.26)',
    glowB: 'rgba(245, 158, 11, 0.16)',
    marqueeItems: ['INSTANT SLOT BOOKING', 'EDITORIAL STYLING', 'PERSONAL TRAINING', 'TRANSPARENT PACKAGES', 'PRIORITY CHECK-IN'],
  },
  coaching: {
    accent: '#1D4ED8',
    accent2: '#D97706',
    glowA: 'rgba(29, 78, 216, 0.22)',
    glowB: 'rgba(217, 119, 6, 0.18)',
    marqueeItems: ['JEE • NEET • BOARDS', 'INTERACTIVE SYLLABUS', 'SCHOLARSHIP CALCULATOR', 'VERIFIED TOPPERS', 'FREE DEMO CLASS PASS'],
  },
  midc: {
    accent: '#F59E0B',
    accent2: '#38BDF8',
    glowA: 'rgba(245, 158, 11, 0.22)',
    glowB: 'rgba(56, 189, 248, 0.18)',
    marqueeItems: ['PRECISION CNC & VMC', 'ISO GRADE TOLERANCE', 'LIVE SKU SPECS & MOQ', 'INSTANT BULK RFQ', 'PUNE MIDC DIRECT'],
  },
  realestate: {
    accent: '#059669',
    accent2: '#C98A2B',
    glowA: 'rgba(5, 150, 105, 0.22)',
    glowB: 'rgba(201, 138, 43, 0.20)',
    marqueeItems: ['MAHARERA VERIFIED', '72% MIYAWAKI GREENS', '2 & 3 BHK CORNER SUITES', 'LIVE EMI CALCULATOR', 'PRIVATE SITE VISIT'],
  },
};

export function inferNicheFromSlug(slugOrNiche: string): string {
  const s = String(slugOrNiche || '').toLowerCase();
  if (s.includes('hotel') || s.includes('cafe') || s.includes('menu')) return 'hotel';
  if (s.includes('clinic') || s.includes('dental') || s.includes('token')) return 'clinic';
  if (s.includes('salon') || s.includes('gym') || s.includes('spa')) return 'salon';
  if (s.includes('coach') || s.includes('academy') || s.includes('admission')) return 'coaching';
  if (s.includes('midc') || s.includes('catalog') || s.includes('industrial')) return 'midc';
  if (s.includes('estate') || s.includes('realty') || s.includes('property')) return 'realestate';
  return 'realestate';
}

export function stripExistingCorposMotion(html: string): string {
  return html
    .replace(/<!-- CORPOS_MOTION_ENGINE_V[12][\s\S]*?<\/style>/g, '')
    .replace(/<script id="corpos-motion-runtime">[\s\S]*?<\/script>/g, '');
}

export function enhanceStitchHtmlWithMotion(rawHtml: string, nicheHint: string): string {
  if (!rawHtml) return rawHtml;
  const cleaned = stripExistingCorposMotion(rawHtml);
  const niche = inferNicheFromSlug(nicheHint);
  const p = NICHE_PROFILES[niche] || NICHE_PROFILES.realestate;
  const marqueeHtml = [...p.marqueeItems, ...p.marqueeItems]
    .map((t) => `<span class="corpos-mq-item"><span class="corpos-mq-dot"></span>${t}</span>`)
    .join('');

  const motionStyle = `<!-- CORPOS_MOTION_ENGINE_V2 (${niche}) -->
<style id="corpos-motion-engine">
  :root {
    --corpos-accent: ${p.accent};
    --corpos-accent2: ${p.accent2};
    --corpos-glow-a: ${p.glowA};
    --corpos-glow-b: ${p.glowB};
  }
  html { scroll-behavior: smooth; }
  body { position: relative; overflow-x: clip; }

  /* 1. Glowing top scroll progress bar */
  #corpos-scroll-bar {
    position: fixed; top: 0; left: 0; height: 3.5px; width: 0%;
    background: linear-gradient(90deg, var(--corpos-accent), var(--corpos-accent2), var(--corpos-accent));
    background-size: 200% 100%;
    animation: corposBarFlow 3s linear infinite;
    z-index: 9999; pointer-events: none;
    box-shadow: 0 0 14px var(--corpos-accent);
  }
  @keyframes corposBarFlow { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }

  /* 2. Frosted-glass sticky header */
  header {
    backdrop-filter: blur(14px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
  }

  /* 3. Living kinetic marquee ticker right below header */
  #corpos-kinetic-ribbon {
    position: relative; z-index: 20; overflow: hidden;
    border-bottom: 1px solid rgba(120, 120, 120, 0.14);
    background: linear-gradient(90deg, var(--corpos-glow-a), transparent 35%, transparent 65%, var(--corpos-glow-b));
    backdrop-filter: blur(8px);
    padding: 8px 0;
  }
  .corpos-mq-track {
    display: flex; width: max-content; gap: 28px;
    animation: corposMarquee 22s linear infinite;
    will-change: transform;
  }
  .corpos-mq-item {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
    opacity: 0.85; white-space: nowrap;
  }
  .corpos-mq-dot {
    width: 6px; height: 6px; border-radius: 9999px;
    background: var(--corpos-accent);
    box-shadow: 0 0 8px var(--corpos-accent);
    animation: corposPulseDot 1.8s ease-in-out infinite;
  }
  @keyframes corposMarquee {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(-50%, 0, 0); }
  }
  @keyframes corposPulseDot {
    0%, 100% { transform: scale(1); opacity: 0.85; }
    50% { transform: scale(1.45); opacity: 1; }
  }

  /* 4. Vivid drifting ambient mesh orbs (visible & smooth) */
  #corpos-ambient-stage {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  #corpos-ambient-stage::before,
  #corpos-ambient-stage::after {
    content: ""; position: absolute; border-radius: 9999px; filter: blur(56px);
    will-change: transform;
  }
  #corpos-ambient-stage::before {
    width: min(78vw, 440px); height: min(78vw, 440px);
    top: 4%; right: -18%;
    background: radial-gradient(circle, var(--corpos-glow-a) 0%, transparent 68%);
    animation: corposOrbA 9s ease-in-out infinite alternate;
  }
  #corpos-ambient-stage::after {
    width: min(72vw, 400px); height: min(72vw, 400px);
    bottom: 6%; left: -18%;
    background: radial-gradient(circle, var(--corpos-glow-b) 0%, transparent 68%);
    animation: corposOrbB 11s ease-in-out infinite alternate;
  }
  body > *:not(#corpos-ambient-stage):not(#corpos-scroll-bar) { position: relative; z-index: 1; }

  @keyframes corposOrbA {
    0% { transform: translate3d(0, 0, 0) scale(1); }
    100% { transform: translate3d(-55px, 65px, 0) scale(1.18); }
  }
  @keyframes corposOrbB {
    0% { transform: translate3d(0, 0, 0) scale(1.08); }
    100% { transform: translate3d(58px, -55px, 0) scale(0.92); }
  }

  /* 5. Immediate Above-the-Fold Hero Cascade + Scroll Reveal Choreography */
  @keyframes corposHeroIn {
    0% { opacity: 0; transform: translate3d(0, 26px, 0) scale(0.97); }
    100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  }
  .corpos-hero-pop {
    opacity: 0;
    animation: corposHeroIn 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .corpos-reveal {
    opacity: 0;
    transform: translate3d(0, 34px, 0) scale(0.96);
    transition: opacity 720ms cubic-bezier(0.22, 1, 0.36, 1),
                transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  .corpos-reveal.corpos-in {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }

  /* 6. Glossy Apple-style light-sweep shimmer on primary buttons */
  button, a[class*="bg-"] {
    position: relative; overflow: hidden;
    transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease;
  }
  button.corpos-shimmer::after, a.corpos-shimmer::after {
    content: ""; position: absolute; top: 0; left: -120%; width: 65%; height: 100%;
    background: linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.34) 50%, transparent 85%);
    animation: corposSweep 3.8s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes corposSweep {
    0%, 55% { left: -120%; }
    100% { left: 160%; }
  }
  button:active, a:active { transform: scale(0.95) !important; }

  /* 7. Tactile floating elevation on cards */
  main article, main section > div[class*="rounded"] {
    transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease;
  }
  main article:active { transform: scale(0.985); }

  /* 8. Gentle breathing float on hero graphics / elevation plates / SVG art */
  main svg, main section:first-of-type img {
    animation: corposFloatGraphic 6s ease-in-out infinite alternate;
  }
  header svg, button svg { animation: none !important; }
  @keyframes corposFloatGraphic {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(0, -5px, 0); }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
    .corpos-reveal, .corpos-hero-pop { opacity: 1 !important; transform: none !important; }
  }
</style>`;

  const motionScript = `<script id="corpos-motion-runtime">
(function () {
  if (window.__corposMotionV2) return;
  window.__corposMotionV2 = true;

  // 1. Mount scroll bar & vivid ambient orb stage
  const bar = document.createElement('div');
  bar.id = 'corpos-scroll-bar';
  document.body.prepend(bar);

  const stage = document.createElement('div');
  stage.id = 'corpos-ambient-stage';
  stage.setAttribute('aria-hidden', 'true');
  document.body.prepend(stage);

  // 2. Mount kinetic niche marquee ribbon right after <header>
  const header = document.querySelector('header');
  const ribbon = document.createElement('div');
  ribbon.id = 'corpos-kinetic-ribbon';
  ribbon.innerHTML = '<div class="corpos-mq-track">${marqueeHtml}</div>';
  if (header && header.parentNode) {
    header.parentNode.insertBefore(ribbon, header.nextSibling);
  } else {
    document.body.prepend(ribbon);
  }

  // 3. Above-the-fold Hero Cascade Animation (runs IMMEDIATELY on load!)
  const firstSec = document.querySelector('main section, main > div');
  if (firstSec) {
    const heroKids = Array.from(firstSec.children).slice(0, 8);
    heroKids.forEach((el, i) => {
      el.classList.add('corpos-hero-pop');
      el.style.animationDelay = (i * 95) + 'ms';
    });
  }

  // 4. Add glossy Apple light-sweep shimmer to prominent primary buttons
  document.querySelectorAll('button, a').forEach((btn) => {
    const cls = String(btn.className || '');
    if (/bg-primary|bg-emerald|bg-teal|bg-amber|bg-blue|bg-stone-9|bg-slate-9|bg-\[#/.test(cls)) {
      btn.classList.add('corpos-shimmer');
    }
  });

  // 5. Scroll-Reveal Choreography for all below-the-fold sections & cards
  const scrollTargets = Array.from(document.querySelectorAll('main section, main article'));
  scrollTargets.forEach((el, idx) => {
    if (el === firstSec) return;
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.85) {
      el.classList.add('corpos-reveal');
      el.style.transitionDelay = ((idx % 3) * 70) + 'ms';
    }
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('corpos-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.corpos-reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.corpos-reveal').forEach((el) => el.classList.add('corpos-in'));
  }

  // 6. Smooth scroll progress bar + ambient parallax drift
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      stage.style.transform = 'translate3d(0,' + (-Math.min(48, window.scrollY * 0.08)).toFixed(1) + 'px,0)';
      ticking = false;
    });
  }, { passive: true });
})();
</script>`;

  let out = cleaned;
  if (out.includes('</head>')) {
    out = out.replace('</head>', motionStyle + '\n</head>');
  } else {
    out = motionStyle + '\n' + out;
  }
  if (out.includes('</body>')) {
    out = out.replace('</body>', motionScript + '\n</body>');
  } else {
    out = out + '\n' + motionScript;
  }
  return out;
}
