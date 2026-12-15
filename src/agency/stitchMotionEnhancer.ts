/**
 * CorpOS Permanent Post-Stitch Motion & Effects Engine (`src/agency/stitchMotionEnhancer.ts`)
 * Automatically upgrades any Google Stitch HTML with niche-matched Apple/editorial motion,
 * ambient moving hero backdrops, scroll-reveal choreography, parallax depth, and tactile cards.
 * Zero pixel-art on client sites (unless explicitly requested), GPU-only 60fps, reduced-motion safe.
 */

export interface NicheMotionProfile {
  accent: string;
  glowA: string;
  glowB: string;
  gridColor: string;
  parallaxStrength: number;
}

const NICHE_PROFILES: Record<string, NicheMotionProfile> = {
  hotel: {
    accent: '#C98A2B',
    glowA: 'rgba(180, 76, 46, 0.16)',
    glowB: 'rgba(201, 138, 43, 0.14)',
    gridColor: 'rgba(180, 76, 46, 0.04)',
    parallaxStrength: 18,
  },
  clinic: {
    accent: '#0D6E6E',
    glowA: 'rgba(13, 110, 110, 0.14)',
    glowB: 'rgba(56, 189, 178, 0.14)',
    gridColor: 'rgba(13, 110, 110, 0.04)',
    parallaxStrength: 12,
  },
  salon: {
    accent: '#D4AF6A',
    glowA: 'rgba(212, 175, 106, 0.18)',
    glowB: 'rgba(248, 245, 238, 0.08)',
    gridColor: 'rgba(212, 175, 106, 0.05)',
    parallaxStrength: 16,
  },
  coaching: {
    accent: '#1D4ED8',
    glowA: 'rgba(29, 78, 216, 0.14)',
    glowB: 'rgba(217, 119, 6, 0.11)',
    gridColor: 'rgba(29, 78, 216, 0.05)',
    parallaxStrength: 14,
  },
  midc: {
    accent: '#F59E0B',
    glowA: 'rgba(245, 158, 11, 0.15)',
    glowB: 'rgba(56, 189, 248, 0.12)',
    gridColor: 'rgba(226, 232, 240, 0.06)',
    parallaxStrength: 14,
  },
  realestate: {
    accent: '#059669',
    glowA: 'rgba(5, 150, 105, 0.14)',
    glowB: 'rgba(201, 138, 43, 0.13)',
    gridColor: 'rgba(15, 23, 42, 0.04)',
    parallaxStrength: 22,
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

export function enhanceStitchHtmlWithMotion(rawHtml: string, nicheHint: string): string {
  if (!rawHtml || rawHtml.includes('CORPOS_MOTION_ENGINE_V1')) return rawHtml;
  const niche = inferNicheFromSlug(nicheHint);
  const p = NICHE_PROFILES[niche] || NICHE_PROFILES.realestate;

  const motionStyle = `
<!-- CORPOS_MOTION_ENGINE_V1 (${niche}) -->
<style id="corpos-motion-engine">
  :root {
    --corpos-accent: ${p.accent};
    --corpos-glow-a: ${p.glowA};
    --corpos-glow-b: ${p.glowB};
    --corpos-grid: ${p.gridColor};
  }
  html { scroll-behavior: smooth; }
  body { position: relative; overflow-x: clip; }

  #corpos-scroll-bar {
    position: fixed; top: 0; left: 0; height: 3px; width: 0%;
    background: linear-gradient(90deg, var(--corpos-accent), #ffffffaa, var(--corpos-accent));
    z-index: 9999; pointer-events: none;
    transition: width 90ms linear;
    box-shadow: 0 0 12px var(--corpos-accent);
  }

  #corpos-ambient-stage {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  #corpos-ambient-stage::before,
  #corpos-ambient-stage::after {
    content: ""; position: absolute; border-radius: 9999px; filter: blur(72px);
    will-change: transform; opacity: 0.9;
  }
  #corpos-ambient-stage::before {
    width: min(72vw, 520px); height: min(72vw, 520px);
    top: -12%; right: -10%;
    background: radial-gradient(circle, var(--corpos-glow-a) 0%, transparent 70%);
    animation: corposFloatA 16s ease-in-out infinite alternate;
  }
  #corpos-ambient-stage::after {
    width: min(68vw, 480px); height: min(68vw, 480px);
    bottom: -14%; left: -12%;
    background: radial-gradient(circle, var(--corpos-glow-b) 0%, transparent 70%);
    animation: corposFloatB 20s ease-in-out infinite alternate;
  }
  .corpos-ambient-grid {
    position: absolute; inset: -40px;
    background-image: linear-gradient(var(--corpos-grid) 1px, transparent 1px),
                      linear-gradient(90deg, var(--corpos-grid) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(ellipse at 50% 25%, black 15%, transparent 75%);
    animation: corposGridPan 28s linear infinite;
  }
  body > *:not(#corpos-ambient-stage):not(#corpos-scroll-bar) { position: relative; z-index: 1; }

  @keyframes corposFloatA {
    0% { transform: translate3d(0, 0, 0) scale(1); }
    100% { transform: translate3d(-36px, 42px, 0) scale(1.12); }
  }
  @keyframes corposFloatB {
    0% { transform: translate3d(0, 0, 0) scale(1.06); }
    100% { transform: translate3d(42px, -34px, 0) scale(0.95); }
  }
  @keyframes corposGridPan {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(44px, 44px, 0); }
  }

  .corpos-reveal {
    opacity: 0;
    transform: translate3d(0, 22px, 0) scale(0.985);
    transition: opacity 680ms cubic-bezier(0.22, 1, 0.36, 1),
                transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  .corpos-reveal.corpos-in {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }

  main article, main section > div[class*="rounded"], .corpos-card {
    transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
                box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1),
                border-color 280ms ease;
  }
  @media (hover: hover) {
    main article:hover, .corpos-card:hover {
      transform: translate3d(0, -4px, 0);
      box-shadow: 0 14px 32px -12px rgba(0, 0, 0, 0.18);
    }
  }
  button, a[role="button"] {
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease, box-shadow 220ms ease;
  }
  button:active, a[role="button"]:active {
    transform: scale(0.965);
  }

  header + main section:first-of-type img,
  main section:first-of-type img {
    animation: corposKenBurns 18s ease-in-out infinite alternate;
    will-change: transform;
  }
  @keyframes corposKenBurns {
    0% { transform: scale(1) translate3d(0, 0, 0); }
    100% { transform: scale(1.06) translate3d(-1.5%, -1%, 0); }
  }

  @media (prefers-reduced-motion: reduce) {
    #corpos-ambient-stage::before, #corpos-ambient-stage::after,
    .corpos-ambient-grid, main section:first-of-type img { animation: none !important; }
    .corpos-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  }
</style>`;

  const motionScript = `
<script id="corpos-motion-runtime">
(function () {
  if (window.__corposMotionInit) return;
  window.__corposMotionInit = true;

  const bar = document.createElement('div');
  bar.id = 'corpos-scroll-bar';
  document.body.prepend(bar);

  const stage = document.createElement('div');
  stage.id = 'corpos-ambient-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = '<div class="corpos-ambient-grid"></div>';
  document.body.prepend(stage);

  const targets = Array.from(document.querySelectorAll('main section, main article'));
  targets.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.92) {
      el.classList.add('corpos-reveal');
      el.style.transitionDelay = ((idx % 4) * 65) + 'ms';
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
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.corpos-reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.corpos-reveal').forEach((el) => el.classList.add('corpos-in'));
  }

  const hero = document.querySelector('main section:first-of-type');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      if (hero && window.scrollY < 500) {
        const shift = Math.min(${p.parallaxStrength}, window.scrollY * 0.06);
        stage.style.transform = 'translate3d(0,' + (-shift).toFixed(1) + 'px,0)';
      }
      ticking = false;
    });
  }, { passive: true });
})();
</script>`;

  let out = rawHtml;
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
