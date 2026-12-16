/**
 * CorpOS Permanent Post-Stitch Motion & Effects Engine V5 (`src/agency/stitchMotionEnhancer.ts`)
 * - GSAP v3.15 + ScrollTrigger staggered reveals + Lenis v1.3.30 silky smooth scroll
 * - Magic UI-style interactive Spotlight Card Glow + Magnetic CTA pull + Apple button shimmer
 * - Niche-calibrated effects (calm trust for Clinic, Confetti celebration on Coaching/Order submit, subtle ambient particles)
 * - Strict GPU-only properties + mandatory `prefers-reduced-motion` guardrails
 */

export interface NicheMotionProfile {
  accent: string;
  accent2: string;
  particleRgb: string;
  glowA: string;
  glowB: string;
  calmMode?: boolean;
  confettiOnSubmit?: boolean;
  marqueeItems: string[];
}

const NICHE_PROFILES: Record<string, NicheMotionProfile> = {
  hotel: {
    accent: '#B44C2E',
    accent2: '#C98A2B',
    particleRgb: '180, 76, 46',
    glowA: 'rgba(180, 76, 46, 0.22)',
    glowB: 'rgba(201, 138, 43, 0.20)',
    confettiOnSubmit: false,
    marqueeItems: ['LIVE QR TABLE MENU', 'WOOD-FIRED TANDOOR', 'SINGLE-ESTATE BREWS', 'INSTANT KOT ORDER'],
  },
  clinic: {
    accent: '#0D6E6E',
    accent2: '#14B8A6',
    particleRgb: '13, 110, 110',
    glowA: 'rgba(13, 110, 110, 0.16)',
    glowB: 'rgba(20, 184, 166, 0.14)',
    calmMode: true,
    confettiOnSubmit: false,
    marqueeItems: ['LIVE DIGITAL OPD TOKEN', 'REAL-TIME QUEUE TRACKER', 'VERIFIED SPECIALISTS', 'TRANSPARENT FEES'],
  },
  salon: {
    accent: '#D4AF6A',
    accent2: '#F59E0B',
    particleRgb: '212, 175, 106',
    glowA: 'rgba(212, 175, 106, 0.24)',
    glowB: 'rgba(245, 158, 11, 0.16)',
    confettiOnSubmit: true,
    marqueeItems: ['INSTANT SLOT BOOKING', 'EDITORIAL STYLING', 'PERSONAL TRAINING', 'PRIORITY CHECK-IN'],
  },
  coaching: {
    accent: '#1D4ED8',
    accent2: '#D97706',
    particleRgb: '29, 78, 216',
    glowA: 'rgba(29, 78, 216, 0.20)',
    glowB: 'rgba(217, 119, 6, 0.16)',
    confettiOnSubmit: true,
    marqueeItems: ['JEE • NEET • BOARDS', 'INTERACTIVE SYLLABUS', 'SCHOLARSHIP CALCULATOR', 'FREE DEMO PASS'],
  },
  midc: {
    accent: '#F59E0B',
    accent2: '#38BDF8',
    particleRgb: '245, 158, 11',
    glowA: 'rgba(245, 158, 11, 0.20)',
    glowB: 'rgba(56, 189, 248, 0.18)',
    confettiOnSubmit: false,
    marqueeItems: ['PRECISION CNC & VMC', 'ISO GRADE TOLERANCE', 'LIVE SKU SPECS & MOQ', 'INSTANT BULK RFQ'],
  },
  realestate: {
    accent: '#059669',
    accent2: '#C98A2B',
    particleRgb: '5, 150, 105',
    glowA: 'rgba(5, 150, 105, 0.20)',
    glowB: 'rgba(201, 138, 43, 0.18)',
    confettiOnSubmit: false,
    marqueeItems: ['MAHARERA VERIFIED', '72% MIYAWAKI GREENS', '2 & 3 BHK SUITES', 'LIVE EMI CALCULATOR'],
  },
};

export function inferNicheFromSlug(slugOrNiche: string): string {
  const s = String(slugOrNiche || '').toLowerCase();
  if (s.includes('hotel') || s.includes('cafe') || s.includes('menu') || s.includes('restaurant')) return 'hotel';
  if (s.includes('clinic') || s.includes('dental') || s.includes('token') || s.includes('hospital')) return 'clinic';
  if (s.includes('salon') || s.includes('gym') || s.includes('fitness') || s.includes('spa')) return 'salon';
  if (s.includes('coach') || s.includes('academy') || s.includes('admission')) return 'coaching';
  if (s.includes('midc') || s.includes('catalog') || s.includes('industrial') || s.includes('factory')) return 'midc';
  if (s.includes('estate') || s.includes('realty') || s.includes('property') || s.includes('builder')) return 'realestate';
  return 'general';
}

export function stripExistingCorposMotion(html: string): string {
  return html
    .replace(/<!-- CORPOS_MOTION_ENGINE_V[1-5][\s\S]*?<\/style>/g, '')
    .replace(/<!-- CORPOS_MOTION_CDNS_V5 -->[\s\S]*?<!-- \/CORPOS_MOTION_CDNS_V5 -->/g, '')
    .replace(/<!-- CORPOS_RIBBON_V[345] -->[\s\S]*?<!-- \/CORPOS_RIBBON_V[345] -->/g, '')
    .replace(/<script id="corpos-motion-runtime">[\s\S]*?<\/script>/g, '');
}

export function enhanceStitchHtmlWithMotion(rawHtml: string, nicheHint: string): string {
  if (!rawHtml) return rawHtml;
  const cleaned = stripExistingCorposMotion(rawHtml);
  const niche = inferNicheFromSlug(nicheHint);
  const GENERAL_PROFILE: NicheMotionProfile = { accent: '#0F766E', accent2: '#F59E0B', particleRgb: '15, 118, 110', glowA: 'rgba(15, 118, 110, 0.16)', glowB: 'rgba(245, 158, 11, 0.14)', confettiOnSubmit: false, marqueeItems: ['MOBILE-FIRST WEB DESIGN', 'FAST PAGESPEED', 'CUSTOM BUSINESS STUDIO'] };
  const p = NICHE_PROFILES[niche] || GENERAL_PROFILE;
  const marqueeHtml = [...p.marqueeItems, ...p.marqueeItems]
    .map((t) => `<span class="corpos-mq-item"><span class="corpos-mq-dot"></span>${t}</span>`)
    .join('');

  const motionStyle = `<!-- CORPOS_MOTION_ENGINE_V5 (${niche}) -->
<style id="corpos-motion-engine">
  :root {
    --corpos-accent: ${p.accent};
    --corpos-accent2: ${p.accent2};
    --corpos-glow-a: ${p.glowA};
    --corpos-glow-b: ${p.glowB};
  }
  html { scroll-behavior: auto; }
  body { position: relative; overflow-x: clip; }

  #corpos-scroll-bar {
    position: fixed; top: 0; left: 0; height: 3.5px; width: 0%;
    background: linear-gradient(90deg, var(--corpos-accent), var(--corpos-accent2), var(--corpos-accent));
    background-size: 200% 100%;
    animation: corposBarFlow 3s linear infinite;
    z-index: 9999; pointer-events: none;
    box-shadow: 0 0 14px var(--corpos-accent);
  }
  @keyframes corposBarFlow { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }

  header {
    backdrop-filter: blur(14px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
  }

  #corpos-kinetic-ribbon {
    position: relative; z-index: 20; overflow: hidden;
    border-bottom: 1px solid rgba(120, 120, 120, 0.16);
    background: linear-gradient(90deg, var(--corpos-glow-a), rgba(255,255,255,0.03) 50%, var(--corpos-glow-b));
    padding: 8px 0;
  }
  .corpos-mq-track {
    display: flex; width: max-content; gap: 28px;
    animation: corposMarquee 20s linear infinite;
    will-change: transform;
  }
  .corpos-mq-item {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
    white-space: nowrap;
  }
  .corpos-mq-dot {
    width: 7px; height: 7px; border-radius: 9999px;
    background: var(--corpos-accent);
    box-shadow: 0 0 10px var(--corpos-accent);
    animation: corposPulseDot 1.8s ease-in-out infinite;
  }
  @keyframes corposMarquee { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(-50%,0,0); } }
  @keyframes corposPulseDot { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.45); } }

  #corpos-particle-canvas {
    position: fixed; inset: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
  }
  #corpos-orbit-ring {
    position: fixed; top: 14%; right: -90px; width: 250px; height: 250px;
    border-radius: 9999px;
    border: 1.5px dashed var(--corpos-glow-a);
    box-shadow: 0 0 36px var(--corpos-glow-a), inset 0 0 32px var(--corpos-glow-b);
    z-index: 0; pointer-events: none;
    animation: corposOrbitSpin 26s linear infinite;
  }
  #corpos-orbit-ring::after {
    content: ""; position: absolute; top: 18px; left: 32px; width: 11px; height: 11px;
    border-radius: 9999px; background: var(--corpos-accent);
    box-shadow: 0 0 14px var(--corpos-accent);
  }
  @keyframes corposOrbitSpin {
    0% { transform: rotate(0deg) scale(1); }
    50% { transform: rotate(180deg) scale(1.06); }
    100% { transform: rotate(360deg) scale(1); }
  }
  main, footer {
    position: relative; z-index: 1;
  }

  /* Magic UI Spotlight Card Hover & Interactive Elevation */
  main article, [class*="rounded-2xl"], [class*="rounded-3xl"] {
    position: relative;
    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
  }
  main article:hover {
    transform: translateY(-4px);
    box-shadow: 0 18px 38px -12px var(--corpos-glow-a);
  }
  .corpos-spotlight {
    --mx: 50%; --my: 50%;
    background-image: radial-gradient(320px circle at var(--mx) var(--my), var(--corpos-glow-a), transparent 72%);
  }

  /* Apple Shimmer & Magnetic Tactile Buttons */
  button, a[class*="bg-"] {
    position: relative; overflow: hidden;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
  }
  button.corpos-shimmer::after, a.corpos-shimmer::after {
    content: ""; position: absolute; top: 0; left: -120%; width: 65%; height: 100%;
    background: linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.42) 50%, transparent 85%);
    animation: corposSweep 3.2s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes corposSweep { 0%, 50% { left: -120%; } 100% { left: 160%; } }
  button:active, a:active { transform: scale(0.95) !important; }

  .corpos-ripple {
    position: absolute; border-radius: 9999px; pointer-events: none;
    background: radial-gradient(circle, rgba(255,255,255,0.55) 0%, var(--corpos-glow-a) 60%, transparent 100%);
    transform: translate(-50%, -50%) scale(0);
    animation: corposRippleOut 520ms ease-out forwards;
  }
  @keyframes corposRippleOut {
    to { transform: translate(-50%, -50%) scale(3.2); opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
    #corpos-particle-canvas, #corpos-orbit-ring { display: none !important; }
  }
</style>`;

  const cdnScripts = `<!-- CORPOS_MOTION_CDNS_V5 -->
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15/dist/ScrollTrigger.min.js"></script>
<script defer src="https://unpkg.com/lenis@1.3.30/dist/lenis.min.js"></script>${
    p.confettiOnSubmit
      ? '\n<script defer src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script>'
      : ''
  }
<!-- /CORPOS_MOTION_CDNS_V5 -->`;

  const ribbonStatic = `<!-- CORPOS_RIBBON_V5 --><div id="corpos-kinetic-ribbon" aria-hidden="true"><div class="corpos-mq-track">${marqueeHtml}</div></div><!-- /CORPOS_RIBBON_V5 -->`;

  const motionScript = `<script id="corpos-motion-runtime">
(function () {
  if (window.__corposMotionV5) return;
  window.__corposMotionV5 = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calmMode = ${Boolean(p.calmMode)};
  const confettiOnSubmit = ${Boolean(p.confettiOnSubmit)};

  const bar = document.createElement('div');
  bar.id = 'corpos-scroll-bar';
  document.body.prepend(bar);

  let ring = null;
  if (!calmMode && !reduced) {
    ring = document.createElement('div');
    ring.id = 'corpos-orbit-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.prepend(ring);

    const canvas = document.createElement('canvas');
    canvas.id = 'corpos-particle-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = window.innerWidth, h = window.innerHeight;
      const resize = () => {
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });
      const count = w < 640 ? 18 : 26;
      const dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 1.8 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.55, vy: (Math.random() - 0.5) * 0.55,
        a: 0.22 + Math.random() * 0.38,
      }));
      function drawParticles() {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          d.x += d.vx; d.y += d.vy;
          if (d.x < 0 || d.x > w) d.vx *= -1;
          if (d.y < 0 || d.y > h) d.vy *= -1;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(${p.particleRgb}, ' + d.a + ')';
          ctx.fill();
          for (let j = i + 1; j < dots.length; j++) {
            const d2 = dots[j];
            const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
            if (dist < 105) {
              ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d2.x, d2.y);
              ctx.strokeStyle = 'rgba(${p.particleRgb}, ' + (0.12 * (1 - dist / 105)).toFixed(3) + ')';
              ctx.lineWidth = 1; ctx.stroke();
            }
          }
        }
        requestAnimationFrame(drawParticles);
      }
      requestAnimationFrame(drawParticles);
    }
  }

  // Shimmer on primary CTAs + Spotlight Card tracking
  document.querySelectorAll('button, a').forEach((btn) => {
    const cls = String(btn.className || '');
    if (cls.includes('bg-[') || /bg-(primary|emerald|teal|amber|blue|stone-9|slate-9)/.test(cls)) {
      btn.classList.add('corpos-shimmer');
    }
  });
  if (!reduced) {
    document.querySelectorAll('main article').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.classList.add('corpos-spotlight');
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  // Tactile Ripple Burst on tap/click
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button, a[role="button"]') : null;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const rip = document.createElement('span');
    rip.className = 'corpos-ripple';
    const size = Math.max(rect.width, rect.height, 44);
    rip.style.width = rip.style.height = size + 'px';
    rip.style.left = (e.clientX - rect.left) + 'px';
    rip.style.top = (e.clientY - rect.top) + 'px';
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 550);
  }, { passive: true });

  // Confetti celebration on form submit (only for eligible niches)
  if (confettiOnSubmit && !reduced) {
    document.addEventListener('submit', () => {
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 65, spread: 68, origin: { y: 0.7 }, disableForReducedMotion: true });
      }
    });
  }

  // Scroll Progress + Orbital Parallax
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      if (ring) {
        ring.style.transform = 'translate3d(0,' + (window.scrollY * 0.1).toFixed(1) + 'px,0) rotate(' + (window.scrollY * 0.18).toFixed(1) + 'deg)';
      }
      ticking = false;
    });
  }, { passive: true });

  // GSAP v3.15 ScrollTrigger + Lenis v1.3.30 Smooth Scroll Choreography
  window.addEventListener('load', () => {
    if (reduced) return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const Lenis = window.Lenis;
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      if (Lenis && !calmMode) {
        const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = document.querySelector('main section:first-of-type');
        if (hero) {
          gsap.from(hero, { y: 20, opacity: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' });
        }
        document.querySelectorAll('main section:not(:first-of-type)').forEach((sec) => {
          gsap.from(sec, {
            y: 28, opacity: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
          });
        });
        document.querySelectorAll('main article').forEach((card, idx) => {
          gsap.from(card, {
            y: 22, opacity: 0, duration: 0.55, delay: (idx % 3) * 0.07, ease: 'power2.out', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          });
        });
      });
    }
  });
})();
</script>`;

  let out = cleaned;
  out = out.includes('</head>') ? out.replace('</head>', motionStyle + '\n' + cdnScripts + '\n</head>') : motionStyle + '\n' + cdnScripts + '\n' + out;
  out = out.includes('</header>') ? out.replace('</header>', '</header>\n' + ribbonStatic) : out;
  out = out.includes('</body>') ? out.replace('</body>', motionScript + '\n</body>') : out + '\n' + motionScript;
  return out;
}
