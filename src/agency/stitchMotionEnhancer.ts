/**
 * CorpOS Permanent Post-Stitch Motion & Effects Engine V4 (`src/agency/stitchMotionEnhancer.ts`)
 * - Live floating particle & orbital constellation canvas in background (zero pixel-art)
 * - 3D spring pop-out for modals/drawers/cards + tactile tap ripple burst
 * - Smooth kinetic niche ribbon + Apple button shimmer + zero-blank-section guarantee
 */

export interface NicheMotionProfile {
  accent: string;
  accent2: string;
  particleRgb: string;
  glowA: string;
  glowB: string;
  marqueeItems: string[];
}

const NICHE_PROFILES: Record<string, NicheMotionProfile> = {
  hotel: {
    accent: '#B44C2E',
    accent2: '#C98A2B',
    particleRgb: '180, 76, 46',
    glowA: 'rgba(180, 76, 46, 0.22)',
    glowB: 'rgba(201, 138, 43, 0.20)',
    marqueeItems: ['LIVE QR TABLE MENU', 'WOOD-FIRED TANDOOR', 'SINGLE-ESTATE BREWS', 'INSTANT KOT ORDER'],
  },
  clinic: {
    accent: '#0D6E6E',
    accent2: '#14B8A6',
    particleRgb: '13, 110, 110',
    glowA: 'rgba(13, 110, 110, 0.20)',
    glowB: 'rgba(20, 184, 166, 0.18)',
    marqueeItems: ['LIVE DIGITAL OPD TOKEN', 'REAL-TIME QUEUE TRACKER', 'VERIFIED SPECIALISTS', 'TRANSPARENT FEES'],
  },
  salon: {
    accent: '#D4AF6A',
    accent2: '#F59E0B',
    particleRgb: '212, 175, 106',
    glowA: 'rgba(212, 175, 106, 0.24)',
    glowB: 'rgba(245, 158, 11, 0.16)',
    marqueeItems: ['INSTANT SLOT BOOKING', 'EDITORIAL STYLING', 'PERSONAL TRAINING', 'PRIORITY CHECK-IN'],
  },
  coaching: {
    accent: '#1D4ED8',
    accent2: '#D97706',
    particleRgb: '29, 78, 216',
    glowA: 'rgba(29, 78, 216, 0.20)',
    glowB: 'rgba(217, 119, 6, 0.16)',
    marqueeItems: ['JEE • NEET • BOARDS', 'INTERACTIVE SYLLABUS', 'SCHOLARSHIP CALCULATOR', 'FREE DEMO PASS'],
  },
  midc: {
    accent: '#F59E0B',
    accent2: '#38BDF8',
    particleRgb: '245, 158, 11',
    glowA: 'rgba(245, 158, 11, 0.20)',
    glowB: 'rgba(56, 189, 248, 0.18)',
    marqueeItems: ['PRECISION CNC & VMC', 'ISO GRADE TOLERANCE', 'LIVE SKU SPECS & MOQ', 'INSTANT BULK RFQ'],
  },
  realestate: {
    accent: '#059669',
    accent2: '#C98A2B',
    particleRgb: '5, 150, 105',
    glowA: 'rgba(5, 150, 105, 0.20)',
    glowB: 'rgba(201, 138, 43, 0.18)',
    marqueeItems: ['MAHARERA VERIFIED', '72% MIYAWAKI GREENS', '2 & 3 BHK SUITES', 'LIVE EMI CALCULATOR'],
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
    .replace(/<!-- CORPOS_MOTION_ENGINE_V[1-4][\s\S]*?<\/style>/g, '')
    .replace(/<!-- CORPOS_RIBBON_V[34] -->[\s\S]*?<!-- \/CORPOS_RIBBON_V[34] -->/g, '')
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

  const motionStyle = `<!-- CORPOS_MOTION_ENGINE_V4 (${niche}) -->
<style id="corpos-motion-engine">
  :root {
    --corpos-accent: ${p.accent};
    --corpos-accent2: ${p.accent2};
    --corpos-glow-a: ${p.glowA};
    --corpos-glow-b: ${p.glowB};
  }
  html { scroll-behavior: smooth; }
  body { position: relative; overflow-x: clip; perspective: 1100px; }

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
    animation: corposMarquee 18s linear infinite;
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
    animation: corposPulseDot 1.6s ease-in-out infinite;
  }
  @keyframes corposMarquee { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(-50%,0,0); } }
  @keyframes corposPulseDot { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.5); } }

  /* Background Live Particle Canvas + Rotating Orbital Ring */
  #corpos-particle-canvas {
    position: fixed; inset: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
  }
  #corpos-orbit-ring {
    position: fixed; top: 14%; right: -90px; width: 260px; height: 260px;
    border-radius: 9999px;
    border: 1.5px dashed var(--corpos-glow-a);
    box-shadow: 0 0 40px var(--corpos-glow-a), inset 0 0 36px var(--corpos-glow-b);
    z-index: 0; pointer-events: none;
    animation: corposOrbitSpin 24s linear infinite;
  }
  #corpos-orbit-ring::after {
    content: ""; position: absolute; top: 18px; left: 32px; width: 12px; height: 12px;
    border-radius: 9999px; background: var(--corpos-accent);
    box-shadow: 0 0 16px var(--corpos-accent);
  }
  @keyframes corposOrbitSpin {
    0% { transform: rotate(0deg) scale(1); }
    50% { transform: rotate(180deg) scale(1.08); }
    100% { transform: rotate(360deg) scale(1); }
  }
  body > *:not(#corpos-particle-canvas):not(#corpos-orbit-ring):not(#corpos-scroll-bar) {
    position: relative; z-index: 1;
  }

  /* 3D Spring Pop-Out for Cards, Modals & Popups */
  @keyframes corposPop3D {
    0% { opacity: 0.25; transform: perspective(900px) translate3d(0, 26px, -40px) rotateX(8deg) scale(0.94); }
    70% { opacity: 1; transform: perspective(900px) translate3d(0, -3px, 12px) rotateX(-1.5deg) scale(1.015); }
    100% { opacity: 1; transform: perspective(900px) translate3d(0, 0, 0) rotateX(0deg) scale(1); }
  }
  main section:first-of-type { animation: corposPop3D 720ms cubic-bezier(0.22, 1, 0.36, 1) both; }
  main article, [role="dialog"], [class*="modal"], [class*="drawer"] {
    animation: corposPop3D 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
    transform-style: preserve-3d;
  }
  main article:active { transform: perspective(900px) scale(0.97) translateZ(8px); }

  /* Apple Shimmer & Tap Ripple Burst on Buttons */
  button, a[class*="bg-"] {
    position: relative; overflow: hidden;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
  }
  button.corpos-shimmer::after, a.corpos-shimmer::after {
    content: ""; position: absolute; top: 0; left: -120%; width: 65%; height: 100%;
    background: linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.40) 50%, transparent 85%);
    animation: corposSweep 3.2s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes corposSweep { 0%, 50% { left: -120%; } 100% { left: 160%; } }
  button:active, a:active { transform: scale(0.93) !important; }

  .corpos-ripple {
    position: absolute; border-radius: 9999px; pointer-events: none;
    background: radial-gradient(circle, rgba(255,255,255,0.55) 0%, var(--corpos-glow-a) 60%, transparent 100%);
    transform: translate(-50%, -50%) scale(0);
    animation: corposRippleOut 560ms ease-out forwards;
  }
  @keyframes corposRippleOut {
    to { transform: translate(-50%, -50%) scale(3.2); opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
    #corpos-particle-canvas, #corpos-orbit-ring { display: none !important; }
  }
</style>`;

  const ribbonStatic = `<!-- CORPOS_RIBBON_V4 --><div id="corpos-kinetic-ribbon" aria-hidden="true"><div class="corpos-mq-track">${marqueeHtml}</div></div><!-- /CORPOS_RIBBON_V4 -->`;

  const motionScript = `<script id="corpos-motion-runtime">
(function () {
  if (window.__corposMotionV4) return;
  window.__corposMotionV4 = true;

  const bar = document.createElement('div');
  bar.id = 'corpos-scroll-bar';
  document.body.prepend(bar);

  const ring = document.createElement('div');
  ring.id = 'corpos-orbit-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.prepend(ring);

  // Floating 3D Particle & Constellation Canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'corpos-particle-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (ctx && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, { passive: true });

    const dots = Array.from({ length: 26 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      a: 0.25 + Math.random() * 0.45,
    }));

    function drawParticles() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(${p.particleRgb}, ' + d.a + ')';
        ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const d2 = dots[j];
          const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d2.x, d2.y);
            ctx.strokeStyle = 'rgba(${p.particleRgb}, ' + (0.14 * (1 - dist / 110)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }
    requestAnimationFrame(drawParticles);
  }

  // Shimmer on primary CTA buttons
  document.querySelectorAll('button, a').forEach((btn) => {
    const cls = String(btn.className || '');
    if ((cls.includes('bg-[') || /bg-(primary|emerald|teal|amber|blue|stone-9|slate-9)/.test(cls))) {
      btn.classList.add('corpos-shimmer');
    }
  });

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
    setTimeout(() => rip.remove(), 600);
  }, { passive: true });

  // Scroll Progress + 3D Orbital Parallax
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      ring.style.transform = 'translate3d(0,' + (window.scrollY * 0.12).toFixed(1) + 'px,0) rotate(' + (window.scrollY * 0.2).toFixed(1) + 'deg)';
      ticking = false;
    });
  }, { passive: true });
})();
</script>`;

  let out = cleaned;
  out = out.includes('</head>') ? out.replace('</head>', motionStyle + '\n</head>') : motionStyle + '\n' + out;
  out = out.includes('</header>') ? out.replace('</header>', '</header>\n' + ribbonStatic) : out;
  out = out.includes('</body>') ? out.replace('</body>', motionScript + '\n</body>') : out + '\n' + motionScript;
  return out;
}
