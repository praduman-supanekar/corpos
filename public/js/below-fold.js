/* ==========================================================================
   CORPOS DIGITAL STUDIO — BELOW THE FOLD INTERACTIVE & MOTION ENGINE
   - Real-time India IST Clock (Navbar + Phone + Footer)
   - Live Smartphone 10-Demo Interactive Stage (#demos)
   - Non-blocking Scroll Micro-Motion (NEVER opacity: 0 — zero blank screens)
   - Tabbed Editorial Pricing Console (#pricing) + 10-Sec Contact (#contact)
   - Editorial Hairline FAQ & Policies (#faq) + Telemetry Scroll Rail
   ========================================================================== */
(function () {
  'use strict';

  const STUDIO_EMAIL = 'praduman.studio@gmail.com';

  function t(key, fallback) {
    if (window.CORPOS_I18N && typeof window.CORPOS_I18N.t === 'function') {
      const res = window.CORPOS_I18N.t(key);
      if (res && res !== key) return res;
    }
    return fallback !== undefined ? fallback : key;
  }

  function smoothScrollToTarget(selector) {
    if (window.CORPOS_SCROLL && typeof window.CORPOS_SCROLL.scrollTo === 'function') {
      window.CORPOS_SCROLL.scrollTo(selector);
      return;
    }
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     1. SMART NAVBAR SCROLL STATE + REAL-TIME INDIA IST CLOCK
     ------------------------------------------------------------------------ */
  function initNavbarAndClock() {
    const topChrome = document.getElementById('top-chrome');
    const navCta = document.getElementById('nav-start-cta');

    if (topChrome) {
      const syncNavScroll = () => {
        topChrome.classList.toggle('is-scrolled', (window.scrollY || 0) >= 40);
      };
      syncNavScroll();
      window.addEventListener('scroll', syncNavScroll, { passive: true });
    }

    if (navCta) {
      navCta.addEventListener('click', (e) => {
        e.preventDefault();
        smoothScrollToTarget('#contact');
      });
    }

    const navClockEl = document.getElementById('nav-ist-clock');
    const phoneClockEl = document.getElementById('phone-status-time');
    const fullTargets = [
      document.getElementById('ist-clock-value'),
      document.getElementById('footer-ist-clock')
    ].filter(Boolean);

    if (!navClockEl && !phoneClockEl && !fullTargets.length) return;

    const hmFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    const hmsFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    const updateClock = () => {
      const now = new Date();
      const hm = hmFormatter.format(now);
      if (navClockEl) navClockEl.textContent = hm;
      if (phoneClockEl) phoneClockEl.textContent = hm;
      if (fullTargets.length) {
        const str = hmsFormatter.format(now) + ' IST';
        fullTargets.forEach((el) => {
          el.textContent = str;
        });
      }
    };

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ------------------------------------------------------------------------
     2. KINETIC SCROLL-VELOCITY STATEMENT & METRICS BAND (#statement)
     ------------------------------------------------------------------------ */
  function initStatementBand() {
    const band = document.getElementById('statement');
    const radarSvg = document.getElementById('orbital-radar-svg');
    const line1 = document.getElementById('statement-line-1');
    const line2 = document.getElementById('statement-line-2');
    const telemetryMetrics = document.getElementById('telemetry-metrics') || document.querySelector('.telemetry-metrics');
    const m1 = document.getElementById('stmt-metric-1');
    const m2Num = document.getElementById('stmt-m2-num');
    const m3Num = document.getElementById('stmt-m3-num');
    if (!band) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (radarSvg) {
        gsap.fromTo(
          radarSvg,
          { xPercent: -50, yPercent: -50, rotation: 0 },
          {
            xPercent: -50,
            yPercent: -50,
            rotation: 90,
            ease: 'none',
            scrollTrigger: {
              trigger: band,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2
            }
          }
        );
      }

      if (line1) {
        gsap.fromTo(
          line1,
          { xPercent: 4 },
          {
            xPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: band,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            }
          }
        );
      }

      if (line2) {
        gsap.fromTo(
          line2,
          { xPercent: -4 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: band,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            }
          }
        );
      }

      if (telemetryMetrics) {
        const hairlines = Array.from(telemetryMetrics.querySelectorAll('.telemetry-hairline'));
        if (hairlines.length) {
          gsap.fromTo(
            hairlines,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: 'left center',
              duration: 0.65,
              ease: 'power3.out',
              stagger: 0.1,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: telemetryMetrics,
                start: 'top 85%',
                once: true
              }
            }
          );
        }

        ScrollTrigger.create({
          trigger: telemetryMetrics,
          start: 'top 96%',
          once: true,
          onEnter: () => {
            if (m1) {
              m1.textContent = '₹0';
              gsap.fromTo(m1, { scale: 0.94 }, { scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' });
            }
            if (m2Num) {
              const c2 = { v: 0 };
              gsap.to(c2, {
                v: 100,
                duration: 0.35,
                ease: 'power2.out',
                onUpdate: () => {
                  m2Num.textContent = String(Math.round(c2.v));
                },
                onComplete: () => {
                  m2Num.textContent = '100';
                }
              });
            }
            if (m3Num) {
              const c3 = { v: 0 };
              gsap.to(c3, {
                v: 48,
                duration: 0.35,
                ease: 'power2.out',
                onUpdate: () => {
                  m3Num.textContent = String(Math.round(c3.v));
                },
                onComplete: () => {
                  m3Num.textContent = '48';
                }
              });
            }
          }
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     2A. PART 2 CHOREOGRAPHY — PARALLAX WATERMARKS & LASER HAIRLINE DIVIDERS
     ------------------------------------------------------------------------ */
  function initWatermarksAndLaserDividers() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const laserLines = document.querySelectorAll('#below-fold .laser-line');
      laserLines.forEach((line) => {
        const divider = line.closest('.laser-divider') || line;
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: divider,
              start: 'top 88%',
              once: true
            }
          }
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     2A-1. STATEMENT CONTRAST MONOLITH LASER DIVIDER & STAGGERED PROOF POINTS
     ------------------------------------------------------------------------ */
  function initStatementContrastChoreography() {
    const monolith = document.querySelector('#statement .contrast-monolith');
    if (!monolith) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const divider = monolith.querySelector(':scope > .laser-divider') || monolith.querySelector('.laser-divider');
    const proofPoints = Array.from(monolith.querySelectorAll('.contrast-col--with .contrast-list li'));
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)'
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: monolith,
            start: 'top 86%',
            once: true
          }
        });

        if (divider) {
          tl.from(
            divider,
            isDesktop
              ? {
                  scaleY: 0,
                  transformOrigin: 'top center',
                  duration: 0.75,
                  ease: 'power2.out',
                  immediateRender: false,
                  clearProps: 'transform'
                }
              : {
                  scaleX: 0,
                  transformOrigin: 'left center',
                  duration: 0.75,
                  ease: 'power2.out',
                  immediateRender: false,
                  clearProps: 'transform'
                },
            0
          );
        }

        if (proofPoints.length) {
          tl.from(
            proofPoints,
            {
              y: 12,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              ease: 'power2.out',
              immediateRender: false,
              clearProps: 'transform,opacity'
            },
            0.06
          );
        }
      }
    );
  }

  /* ------------------------------------------------------------------------
     2B. LIVE SMARTPHONE INTERACTIVE DEMO STAGE (#demos)
         - Reads demo definitions from window.CORPOS_DEMOS (js/demos-config.js)
         - Implements bulletproof #phone-swipe-shield (swipe >=36px switches; tap <10px unlocks)
         - Instant-hides #demo-niche-strip before unfolding to prevent text bleed
     ------------------------------------------------------------------------ */
  const STAGE_DEMOS = Array.isArray(window.CORPOS_DEMOS) && window.CORPOS_DEMOS.length
    ? window.CORPOS_DEMOS
    : [];

  function initSmartphoneDemoStage() {
    const unfoldPill = document.getElementById('demo-unfold-pill');
    const unfoldLabelEl =
      document.getElementById('demo-unfold-label') ||
      (unfoldPill ? unfoldPill.querySelector('.demo-unfold-label') : null);
    const nicheStrip = document.getElementById('demo-niche-strip');
    const collapseWrap = document.getElementById('demo-phone-collapse-wrap');
    const stageGrid = document.getElementById('demo-stage-grid') || document.querySelector('#demos .demo-stage-grid');
    const iframe = document.getElementById('demo-phone-iframe');
    const shimmer = document.querySelector('.phone-loading-shimmer') || document.getElementById('phone-loading-shimmer');
    const shimmerTitleEl = document.getElementById('phone-shimmer-title');
    const countBadgeEl = document.getElementById('demo-count-badge');
    const phoneDevice = document.getElementById('phone-device');
    const phoneScreen = phoneDevice ? phoneDevice.querySelector('.phone-screen') : null;
    const swipeShield = document.getElementById('phone-swipe-shield');
    const lockBtn = document.getElementById('phone-lock-btn');
    const openLink = document.getElementById('demo-panel-open');
    const ghostIndexEl = document.getElementById('demo-ghost-index');
    const stageWrapEl = document.getElementById('phone-stage-wrap');
    const deckStageEl =
      document.getElementById('phone-deck-stage') ||
      (stageWrapEl ? stageWrapEl.querySelector('.phone-deck-stage') : null);
    const peekPrevBtn = document.getElementById('phone-peek-prev');
    const peekNextBtn = document.getElementById('phone-peek-next');
    const peekPrevNumEl = document.getElementById('phone-peek-prev-num');
    const peekPrevTitleEl = document.getElementById('phone-peek-prev-title');
    const peekNextNumEl = document.getElementById('phone-peek-next-num');
    const peekNextTitleEl = document.getElementById('phone-peek-next-title');
    const bezelEl = document.getElementById('phone-bezel');
    const dynamicIsland = document.getElementById('phone-dynamic-island');
    const islandActiveCodeEl = document.getElementById('island-active-code');
    const islandDemoGrid = document.getElementById('island-demo-grid');
    const islandMinimizeBtn = document.getElementById('island-minimize-btn');
    const flipBtn = document.getElementById('phone-flip-btn');
    const flipBackBtn = document.getElementById('phone-flip-back-btn');
    const faceFrontEl = document.getElementById('phone-face-front');
    const faceBackEl = document.getElementById('phone-face-back');
    const backCatEl = document.getElementById('phone-back-cat');
    const backTierEl = document.getElementById('phone-back-tier');
    const backTitleEl = document.getElementById('phone-back-title');
    const backFeatEls = [
      document.getElementById('phone-back-feat-1'),
      document.getElementById('phone-back-feat-2'),
      document.getElementById('phone-back-feat-3')
    ];
    const backTelemetryEl = document.getElementById('phone-back-telemetry');
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let allowStageMotion = !prefersReduced;
    let isPhoneUnfolded = false;
    let isIslandOpen = false;
    let isPhoneFlipped = false;
    let pillStretchTimer = 0;
    let phoneScrollTimer = 0;
    let stageRefreshTimer = 0;
    let nicheRestoreTimer = 0;

    const UNFOLD_LABELS = {
      en: {
        open: 'Tap to Try Live',
        close: 'Minimize Phone ✕'
      },
      mr: {
        open: 'लाईव्ह वापरून बघा',
        close: 'फोन लहान करा ✕'
      },
      hi: {
        open: 'लाइव चलाकर देखें',
        close: 'फ़ोन छोटा करें ✕'
      }
    };

    const ISLAND_SHORT_CODES = {
      'solar-calculator': 'Solar',
      'interior-estimator': 'Interiors',
      'clinic-booking': 'Clinic',
      'plot-layout-map': 'Real Estate',
      'digital-rate-card': 'Rate Card',
      'wedding-microsite': 'Wedding',
      'restaurant-qr-menu': 'Café QR',
      'coaching-batch-portal': 'Coaching',
      'salon-rate-booking': 'Salon',
      'gst-quotation-builder': 'GST Quote'
    };

    const FLIP_BTN_LABELS = {
      en: { specs: '↻ Specs', live: '↻ Live', back: 'Flip Back to Live Demo ↻', min: '✕ Minimize Phone', open: 'Open Live Demo ↗' },
      mr: { specs: '↻ वैशिष्ट्ये', live: '↻ लाइव्ह', back: 'लाइव्ह डेमोवर परत जा ↻', min: '✕ फोन लहान करा', open: 'लाइव्ह डेमो उघडा ↗' },
      hi: { specs: '↻ स्पेक्स', live: '↻ लाइव', back: 'लाइव डेमो पर लौटें ↻', min: '✕ फ़ोन छोटा करें', open: 'लाइव डेमो खोलें ↗' }
    };

    const LIVE_DEMO_SOON_COPY = {
      en: {
        label: 'Live Demo Soon',
        toast: 'Full standalone demo launching soon — request your ₹0 custom preview below.'
      },
      mr: {
        label: 'डेमो लवकरच',
        toast: 'पूर्ण लाइव्ह डेमो लवकरच येत आहे — खाली तुमचा ₹0 मोफत प्रिव्ह्यू मागवा.'
      },
      hi: {
        label: 'डेमो जल्द',
        toast: 'फुल लाइव डेमो जल्द आ रहा है — नीचे अपना ₹0 मुफ्त प्रीव्यू मांगें।'
      }
    };

    const TIER_SPEC_LABELS = {
      en: { tier1: 'Tier 01 · Fast Build', tier2: 'Tier 02 · Custom System' },
      mr: { tier1: 'टियर ०१ · फास्ट बिल्ड', tier2: 'टियर ०२ · कस्टम सिस्टीम' },
      hi: { tier1: 'टियर 01 · फ़ास्ट बिल्ड', tier2: 'टियर 02 · कस्टम सिस्टम' }
    };

    const BACK_TELEMETRY_LABELS = {
      en: '60fps Mobile-First · Custom Built Only · ₹0 Advance',
      mr: '60fps मोबाइल-फर्स्ट · १००% कस्टम बिल्ड · ₹0 अ‍ॅडव्हान्स',
      hi: '60fps मोबाइल-फ़र्स्ट · 100% कस्टम बिल्ड · ₹0 एडवांस'
    };

    function getCurrentLang() {
      return window.CORPOS_I18N && typeof window.CORPOS_I18N.getLang === 'function'
        ? window.CORPOS_I18N.getLang()
        : 'en';
    }

    function getUnfoldLabelText(unfolded) {
      const key = unfolded ? 'demo_unfold_close' : 'demo_unfold_open';
      const translated = t(key, '');
      if (translated && translated !== key) return translated;
      const lang = getCurrentLang();
      const pack = UNFOLD_LABELS[lang] || UNFOLD_LABELS.en;
      return unfolded ? pack.close : pack.open;
    }

    function syncUnfoldPillUI(unfolded) {
      if (!unfoldPill) return;
      unfoldPill.setAttribute('aria-expanded', String(Boolean(unfolded)));
      unfoldPill.classList.toggle('is-unfolded', Boolean(unfolded));
      if (unfoldLabelEl) {
        unfoldLabelEl.setAttribute('data-i18n', unfolded ? 'demo_unfold_close' : 'demo_unfold_open');
        unfoldLabelEl.textContent = getUnfoldLabelText(Boolean(unfolded));
      }
    }

    function triggerPillStretch() {
      if (!unfoldPill || prefersReduced) return;
      clearTimeout(pillStretchTimer);
      unfoldPill.classList.remove('is-stretching');
      void unfoldPill.offsetWidth;
      unfoldPill.classList.add('is-stretching');
      pillStretchTimer = window.setTimeout(() => {
        unfoldPill.classList.remove('is-stretching');
      }, 90);
    }

    function playPhoneGlassSheen() {
      const phoneGlassSheen = phoneDevice ? phoneDevice.querySelector('.phone-glass-sheen') : null;
      if (!phoneDevice || !phoneGlassSheen || !allowStageMotion || typeof gsap === 'undefined') return;
      gsap.killTweensOf(phoneGlassSheen);
      gsap.fromTo(
        phoneGlassSheen,
        { xPercent: -130, x: 0 },
        {
          xPercent: 130,
          x: 0,
          duration: 0.95,
          delay: 0.14,
          ease: 'power2.inOut',
          overwrite: 'auto'
        }
      );
    }

    if (typeof gsap !== 'undefined') {
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
      }
      const stageMm = gsap.matchMedia();
      stageMm.add('(prefers-reduced-motion: no-preference)', () => {
        allowStageMotion = true;
        return () => {
          allowStageMotion = false;
        };
      });
    }

    if (countBadgeEl && STAGE_DEMOS.length) {
      countBadgeEl.textContent = String(STAGE_DEMOS.length);
    }

    if (!iframe || !STAGE_DEMOS.length) return;

    function setPhoneInteractive(active) {
      if (!phoneDevice) return;
      const isInteractive = Boolean(active);
      phoneDevice.classList.toggle('is-interactive', isInteractive);
      phoneDevice.classList.toggle('is-interacting', isInteractive);
      if (swipeShield) {
        swipeShield.setAttribute('aria-hidden', String(isInteractive));
      }
      if (phoneScreen) {
        if (isInteractive) {
          phoneScreen.setAttribute('data-lenis-prevent', '');
        } else {
          phoneScreen.removeAttribute('data-lenis-prevent');
        }
      }
    }

    let suppressClickUntil = 0;

    if (swipeShield) {
      swipeShield.addEventListener('click', (e) => {
        e.stopPropagation();
        if (Date.now() < suppressClickUntil) return;
        setPhoneInteractive(true);
      });
      swipeShield.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setPhoneInteractive(true);
          if (lockBtn) {
            try { lockBtn.focus({ preventScroll: true }); } catch (_) {}
          }
        }
      });
    }

    if (lockBtn) {
      lockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPhoneInteractive(false);
        if (swipeShield) {
          try { swipeShield.focus({ preventScroll: true }); } catch (_) {}
        }
      });
    }

    document.addEventListener('pointerdown', (e) => {
      if (phoneDevice && phoneDevice.classList.contains('is-interactive') && !phoneDevice.contains(e.target)) {
        setPhoneInteractive(false);
      }
      if (isIslandOpen && dynamicIsland && !dynamicIsland.contains(e.target)) {
        setIslandOpen(false, { skipSensory: true });
      }
    });

    document.addEventListener('click', (e) => {
      if (phoneDevice && phoneDevice.classList.contains('is-interactive') && !phoneDevice.contains(e.target)) {
        setPhoneInteractive(false);
      }
      if (isIslandOpen && dynamicIsland && !dynamicIsland.contains(e.target)) {
        setIslandOpen(false, { skipSensory: true });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (isIslandOpen) {
          setIslandOpen(false, { skipSensory: true });
          if (dynamicIsland) {
            try { dynamicIsland.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (phoneDevice && phoneDevice.classList.contains('is-interactive')) {
          setPhoneInteractive(false);
        }
      }
    });

    let activeDemoId = STAGE_DEMOS[0].id;
    let loadFallbackTimer = 0;

    const finishIframeLoad = () => {
      clearTimeout(loadFallbackTimer);
      iframe.classList.remove('is-switching');
      if (shimmer) shimmer.classList.remove('is-loading');
    };

    iframe.addEventListener('load', finishIframeLoad);

    function updateGhostIndex(index, animate) {
      if (!ghostIndexEl) return;
      const padded = String(index + 1).padStart(2, '0');
      ghostIndexEl.textContent = padded;
      if (animate && !prefersReduced && typeof gsap !== 'undefined') {
        gsap.fromTo(
          ghostIndexEl,
          { xPercent: -50, x: 0, y: 20, opacity: 0 },
          { xPercent: -50, x: 0, y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    }

    function getIslandShortLabel(demo, index) {
      if (!demo) return '';
      const islandKey = `island_${String(index + 1).padStart(2, '0')}`;
      const fallback = ISLAND_SHORT_CODES[demo.id] || demo.id;
      return t(islandKey, fallback);
    }

    function renderPeekCards(index) {
      if (!STAGE_DEMOS.length) return;
      const total = STAGE_DEMOS.length;
      const prevIdx = (index - 1 + total) % total;
      const nextIdx = (index + 1) % total;
      const prevNum = String(prevIdx + 1).padStart(2, '0');
      const nextNum = String(nextIdx + 1).padStart(2, '0');
      const prevTitle = getIslandShortLabel(STAGE_DEMOS[prevIdx], prevIdx);
      const nextTitle = getIslandShortLabel(STAGE_DEMOS[nextIdx], nextIdx);

      if (peekPrevNumEl) peekPrevNumEl.textContent = prevNum;
      if (peekPrevTitleEl) peekPrevTitleEl.textContent = prevTitle;
      if (peekNextNumEl) peekNextNumEl.textContent = nextNum;
      if (peekNextTitleEl) peekNextTitleEl.textContent = nextTitle;
      if (peekPrevBtn) peekPrevBtn.setAttribute('aria-label', `${prevNum} · ${prevTitle}`);
      if (peekNextBtn) peekNextBtn.setAttribute('aria-label', `${nextNum} · ${nextTitle}`);
    }

    let liveDemoToastEl = null;
    let liveDemoToastFadeTimer = 0;
    let liveDemoToastRemoveTimer = 0;
    let liveDemoScrollTimer = 0;

    function getExternalLiveUrl(demo) {
      if (!demo) return '';
      const live = typeof demo.liveUrl === 'string' ? demo.liveUrl.trim() : '';
      if (live.startsWith('https://')) return live;
      const fallback = typeof demo.url === 'string' ? demo.url.trim() : '';
      if (fallback.startsWith('https://')) return fallback;
      return live || '';
    }

    function isValidExternalLiveUrl(url) {
      return typeof url === 'string' && url.trim().startsWith('https://');
    }

    function showLiveDemoSoonToast(message) {
      clearTimeout(liveDemoToastFadeTimer);
      clearTimeout(liveDemoToastRemoveTimer);
      if (liveDemoToastEl && liveDemoToastEl.parentNode) {
        liveDemoToastEl.parentNode.removeChild(liveDemoToastEl);
      }

      const toast = document.createElement('div');
      toast.id = 'corpos-live-demo-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.textContent = message;
      toast.style.position = 'fixed';
      toast.style.left = '16px';
      toast.style.right = '16px';
      toast.style.bottom = '24px';
      toast.style.margin = '0 auto';
      toast.style.width = 'fit-content';
      toast.style.maxWidth = 'calc(100vw - 32px)';
      toast.style.zIndex = '9999';
      toast.style.padding = '12px 18px';
      toast.style.borderRadius = '12px';
      toast.style.background = '#14171d';
      toast.style.border = '1px solid rgba(16, 185, 129, 0.45)';
      toast.style.color = '#f7f8f8';
      toast.style.fontFamily = 'inherit';
      toast.style.fontSize = '13px';
      toast.style.lineHeight = '1.45';
      toast.style.fontWeight = '500';
      toast.style.textAlign = 'center';
      toast.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.55)';
      toast.style.boxSizing = 'border-box';
      toast.style.pointerEvents = 'none';

      if (prefersReduced) {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
      } else {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      }

      document.body.appendChild(toast);
      liveDemoToastEl = toast;

      if (!prefersReduced) {
        requestAnimationFrame(() => {
          if (liveDemoToastEl === toast) {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
          }
        });
        liveDemoToastFadeTimer = window.setTimeout(() => {
          if (liveDemoToastEl === toast) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(6px)';
          }
        }, 2350);
      }

      liveDemoToastRemoveTimer = window.setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
        if (liveDemoToastEl === toast) {
          liveDemoToastEl = null;
        }
      }, 2600);
    }

    function renderOpenLiveLink(demo) {
      if (!openLink || !demo) return;
      const lang = getCurrentLang();
      const pack = FLIP_BTN_LABELS[lang] || FLIP_BTN_LABELS.en;
      const soonPack = LIVE_DEMO_SOON_COPY[lang] || LIVE_DEMO_SOON_COPY.en;
      const liveUrl = getExternalLiveUrl(demo);

      if (isValidExternalLiveUrl(liveUrl)) {
        openLink.setAttribute('href', liveUrl);
        openLink.setAttribute('target', '_blank');
        openLink.setAttribute('rel', 'noopener noreferrer');
        openLink.setAttribute('data-i18n', 'demo_open_fullscreen');
        openLink.textContent = t('demo_open_fullscreen', pack.open);
      } else {
        openLink.setAttribute('href', '#contact');
        openLink.removeAttribute('target');
        openLink.removeAttribute('rel');
        openLink.removeAttribute('data-i18n');
        openLink.textContent = soonPack.label;
      }
    }

    function syncFlipBtnUI() {
      const pack = FLIP_BTN_LABELS[getCurrentLang()] || FLIP_BTN_LABELS.en;
      if (flipBtn) {
        const key = isPhoneFlipped ? 'demo_flip_live' : 'demo_flip_specs';
        flipBtn.classList.toggle('is-active', isPhoneFlipped);
        flipBtn.setAttribute('aria-pressed', String(isPhoneFlipped));
        flipBtn.setAttribute('data-i18n', key);
        flipBtn.textContent = t(key, isPhoneFlipped ? pack.live : pack.specs);
      }
      if (flipBackBtn) {
        flipBackBtn.setAttribute('data-i18n', 'demo_flip_back');
        flipBackBtn.textContent = t('demo_flip_back', pack.back);
      }
    }

    function syncIslandMinimizeUI() {
      if (!islandMinimizeBtn) return;
      const pack = FLIP_BTN_LABELS[getCurrentLang()] || FLIP_BTN_LABELS.en;
      islandMinimizeBtn.setAttribute('data-i18n', 'demo_island_minimize');
      islandMinimizeBtn.textContent = t('demo_island_minimize', pack.min);
    }

    function renderDynamicIsland(demo, index) {
      if (islandActiveCodeEl && demo) {
        const num = String(index + 1).padStart(2, '0');
        const total = String(STAGE_DEMOS.length).padStart(2, '0');
        const shortCode = getIslandShortLabel(demo, index);
        islandActiveCodeEl.textContent = `${num} / ${total} · ${shortCode}`;
      }
      if (islandDemoGrid && demo) {
        const btns = islandDemoGrid.querySelectorAll('.island-demo-btn');
        btns.forEach((btn) => {
          const isMatch = btn.getAttribute('data-demo-id') === demo.id;
          btn.classList.toggle('is-active', isMatch);
          btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
        });
      }
    }

    function buildIslandDemoGrid() {
      if (!islandDemoGrid) return;
      islandDemoGrid.innerHTML = '';
      STAGE_DEMOS.forEach((demo, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'island-demo-btn';
        btn.setAttribute('data-demo-id', demo.id);
        btn.setAttribute('role', 'listitem');

        const num = String(idx + 1).padStart(2, '0');
        const shortLabel = getIslandShortLabel(demo, idx);

        const numSpan = document.createElement('span');
        numSpan.className = 'island-demo-num tabular';
        numSpan.textContent = `${num} ·\u00A0`;

        const nameSpan = document.createElement('span');
        nameSpan.className = 'island-demo-name';
        nameSpan.textContent = shortLabel;

        btn.appendChild(numSpan);
        btn.appendChild(nameSpan);

        if (demo.id === activeDemoId) {
          btn.classList.add('is-active');
          btn.setAttribute('aria-current', 'true');
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setIslandOpen(false, { skipSensory: true });
          window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
          selectDemo(demo.id, false, true);
        });

        islandDemoGrid.appendChild(btn);
      });
    }

    function renderPhoneBackSpecs(demo) {
      if (!demo) return;
      const lang = getCurrentLang();
      const tierPack = TIER_SPEC_LABELS[lang] || TIER_SPEC_LABELS.en;
      const tierKey = demo.tier === 'tier1' ? 'demo_back_tier1' : 'demo_back_tier2';
      if (backCatEl) {
        backCatEl.setAttribute('data-i18n', demo.catKey);
        backCatEl.textContent = t(demo.catKey);
      }
      if (backTierEl) {
        backTierEl.setAttribute('data-i18n', tierKey);
        backTierEl.textContent = t(tierKey, tierPack[demo.tier] || tierPack.tier2);
      }
      if (backTitleEl) {
        backTitleEl.setAttribute('data-i18n', demo.titleKey);
        backTitleEl.textContent = t(demo.titleKey);
      }
      backFeatEls.forEach((featEl, fIdx) => {
        if (featEl && demo.chips && demo.chips[fIdx]) {
          featEl.setAttribute('data-i18n', demo.chips[fIdx]);
          featEl.textContent = t(demo.chips[fIdx]);
        }
      });
      if (backTelemetryEl) {
        backTelemetryEl.setAttribute('data-i18n', 'demo_back_telemetry');
        backTelemetryEl.textContent = t('demo_back_telemetry', BACK_TELEMETRY_LABELS[lang] || BACK_TELEMETRY_LABELS.en);
      }
      syncFlipBtnUI();
    }

    function setIslandOpen(open, options) {
      if (!dynamicIsland) return;
      const opts = options || {};
      const next = Boolean(open);
      if (next === isIslandOpen) return;
      isIslandOpen = next;
      if (next) {
        setPhoneInteractive(false);
      }
      dynamicIsland.classList.toggle('is-open', next);
      dynamicIsland.classList.toggle('is-island-open', next);
      dynamicIsland.setAttribute('aria-expanded', String(next));
      if (!next && islandDemoGrid) {
        islandDemoGrid.scrollTop = 0;
      }
      if (!opts.skipSensory) {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(10), window.CorpOSSensory.sound('morph'));
      }
    }

    function setPhoneFlipped(flipped, options) {
      if (!phoneDevice) return;
      const opts = options || {};
      const next = Boolean(flipped);
      if (next && isIslandOpen) {
        setIslandOpen(false, { skipSensory: true });
      }
      if (next) {
        setPhoneInteractive(false);
      }
      isPhoneFlipped = next;
      phoneDevice.classList.toggle('is-flipped', next);
      if (faceFrontEl) faceFrontEl.setAttribute('aria-hidden', String(next));
      if (faceBackEl) faceBackEl.setAttribute('aria-hidden', String(!next));
      syncFlipBtnUI();
      if (!opts.skipSensory) {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(12), window.CorpOSSensory.sound('morph'));
      }
    }

    function settlePhoneBezel() {
      if (!bezelEl || !allowStageMotion || typeof gsap === 'undefined') return;
      gsap.killTweensOf(bezelEl);
      bezelEl.style.transition = 'none';
      gsap.fromTo(
        bezelEl,
        { scale: 0.985 },
        {
          scale: 1,
          duration: 0.24,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,transition'
        }
      );
    }

    function selectDemo(demoId, _scrollPill, animateBezel) {
      setPhoneInteractive(false);
      const idx = STAGE_DEMOS.findIndex((d) => d.id === demoId);
      const demo = idx >= 0 ? STAGE_DEMOS[idx] : STAGE_DEMOS[0];
      const safeIdx = idx >= 0 ? idx : 0;
      activeDemoId = demo.id;

      if (animateBezel) {
        settlePhoneBezel();
      }

      updateGhostIndex(safeIdx, true);
      renderPeekCards(safeIdx);
      renderOpenLiveLink(demo);
      renderDynamicIsland(demo, safeIdx);
      renderPhoneBackSpecs(demo);

      const currentSrc = iframe.getAttribute('src') || '';
      if (shimmerTitleEl) {
        shimmerTitleEl.textContent = t(demo.titleKey);
      }
      if (currentSrc !== demo.url) {
        if (shimmer) shimmer.classList.add('is-loading');
        iframe.classList.add('is-switching');
        clearTimeout(loadFallbackTimer);
        loadFallbackTimer = setTimeout(finishIframeLoad, 420);
        iframe.setAttribute('src', demo.url);
      }
    }

    let swipeSwapTimer = 0;
    let swipeResetTimer = 0;

    function clearSwipeTimers() {
      clearTimeout(swipeSwapTimer);
      clearTimeout(swipeResetTimer);
      swipeSwapTimer = 0;
      swipeResetTimer = 0;
    }

    function clearPhoneInlineDeckStyles() {
      if (!phoneDevice) return;
      phoneDevice.classList.remove('is-swiping', 'is-springing');
      phoneDevice.style.transition = '';
      phoneDevice.style.transform = '';
      phoneDevice.style.opacity = '';
    }

    function springBackPhone() {
      if (!phoneDevice) return;
      clearSwipeTimers();
      if (prefersReduced) {
        clearPhoneInlineDeckStyles();
        return;
      }
      phoneDevice.classList.remove('is-swiping');
      phoneDevice.classList.add('is-springing');
      phoneDevice.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
      phoneDevice.style.transform = 'translateX(0) rotateY(0deg) scale(1)';
      phoneDevice.style.opacity = '1';
      swipeResetTimer = window.setTimeout(clearPhoneInlineDeckStyles, 225);
    }

    function triggerDeckSwap(delta) {
      const curIdx = STAGE_DEMOS.findIndex((d) => d.id === activeDemoId);
      const baseIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx = (baseIdx + delta + STAGE_DEMOS.length) % STAGE_DEMOS.length;
      const nextDemo = STAGE_DEMOS[nextIdx];
      if (!nextDemo) return;

      window.CorpOSSensory && (window.CorpOSSensory.haptic(12), window.CorpOSSensory.sound('swipe'));

      if (!phoneDevice || prefersReduced) {
        selectDemo(nextDemo.id, false, false);
        return;
      }

      clearSwipeTimers();
      const exitDir = delta > 0 ? -1 : 1;
      phoneDevice.classList.remove('is-swiping');
      phoneDevice.classList.add('is-springing');
      phoneDevice.style.transition = 'transform 110ms cubic-bezier(0.4, 0, 1, 1), opacity 110ms ease';
      phoneDevice.style.transform =
        'translateX(' + (exitDir * 18) + 'px) rotateY(' + (exitDir * 7) + 'deg) scale(0.96)';
      phoneDevice.style.opacity = '0.72';

      swipeSwapTimer = window.setTimeout(() => {
        selectDemo(nextDemo.id, false, false);
        phoneDevice.style.transition = 'none';
        phoneDevice.style.transform =
          'translateX(' + (-exitDir * 16) + 'px) rotateY(' + (-exitDir * 5) + 'deg) scale(0.97)';
        phoneDevice.style.opacity = '0.82';
        void phoneDevice.offsetWidth;
        phoneDevice.style.transition = 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease';
        phoneDevice.style.transform = 'translateX(0) rotateY(0deg) scale(1)';
        phoneDevice.style.opacity = '1';
        swipeResetTimer = window.setTimeout(clearPhoneInlineDeckStyles, 155);
      }, 110);
    }

    if (peekPrevBtn) {
      peekPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerDeckSwap(-1);
      });
    }
    if (peekNextBtn) {
      peekNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerDeckSwap(1);
      });
    }

    if (dynamicIsland) {
      dynamicIsland.addEventListener('click', (e) => {
        if (e.target && e.target.closest('#island-menu-body')) return;
        e.stopPropagation();
        setPhoneInteractive(false);
        setIslandOpen(!isIslandOpen);
      });
      dynamicIsland.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === dynamicIsland) {
          e.preventDefault();
          e.stopPropagation();
          setPhoneInteractive(false);
          setIslandOpen(!isIslandOpen);
        }
      });
    }

    if (islandMinimizeBtn) {
      islandMinimizeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setIslandOpen(false, { skipSensory: true });
        setPhoneUnfolded(false);
      });
    }

    if (flipBtn) {
      flipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPhoneFlipped(!isPhoneFlipped);
      });
    }

    if (flipBackBtn) {
      flipBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPhoneFlipped(false);
        if (flipBtn) {
          try { flipBtn.focus({ preventScroll: true }); } catch (_) {}
        }
      });
    }

    if (openLink) {
      openLink.addEventListener('click', (e) => {
        const activeDemo = STAGE_DEMOS.find((d) => d.id === activeDemoId) || STAGE_DEMOS[0];
        const liveUrl = getExternalLiveUrl(activeDemo);
        if (isValidExternalLiveUrl(liveUrl)) {
          openLink.setAttribute('href', liveUrl);
          openLink.setAttribute('target', '_blank');
          openLink.setAttribute('rel', 'noopener noreferrer');
          return;
        }
        e.preventDefault();
        const lang = getCurrentLang();
        const copy = LIVE_DEMO_SOON_COPY[lang] || LIVE_DEMO_SOON_COPY.en;
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        showLiveDemoSoonToast(copy.toast);
        clearTimeout(liveDemoScrollTimer);
        liveDemoScrollTimer = window.setTimeout(() => {
          smoothScrollToTarget('#contact');
        }, 350);
      });
    }

    if (deckStageEl && phoneDevice) {
      let startX = 0;
      let startY = 0;
      let lastDx = 0;
      let maxMovement = 0;
      let isHorizontal = false;
      let dragging = false;
      let dragSource = null;
      let activePointerId = null;

      function handleSwipeMove(clientX, clientY) {
        if (!dragging) return;
        const dx = clientX - startX;
        const dy = clientY - startY;
        lastDx = dx;
        maxMovement = Math.max(maxMovement, Math.hypot(dx, dy));

        if (!isHorizontal) {
          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
            dragging = false;
            dragSource = null;
            activePointerId = null;
            return;
          }
          if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 10) {
            isHorizontal = true;
            if (!prefersReduced) {
              clearSwipeTimers();
              phoneDevice.classList.remove('is-springing');
              phoneDevice.classList.add('is-swiping');
              phoneDevice.style.transition = 'none';
              phoneDevice.style.opacity = '1';
            }
          } else {
            return;
          }
        }

        if (!prefersReduced) {
          const clampedDx = Math.max(-90, Math.min(90, dx));
          phoneDevice.style.transform =
            'translateX(' + (clampedDx * 0.20).toFixed(1) + 'px) rotateY(' + (clampedDx * 0.055).toFixed(2) + 'deg) scale(0.985)';
        }
      }

      function handleSwipeEnd(isCancel) {
        if (!dragging) return;
        const wasHorizontal = isHorizontal;
        const finalDx = lastDx;
        const finalMove = maxMovement;

        dragging = false;
        isHorizontal = false;
        dragSource = null;
        activePointerId = null;

        if (wasHorizontal) {
          suppressClickUntil = Date.now() + 420;
          if (!isCancel && Math.abs(finalDx) >= 36) {
            triggerDeckSwap(finalDx < 0 ? 1 : -1);
          } else {
            springBackPhone();
          }
          return;
        }

        if (isCancel || finalMove >= 10) {
          suppressClickUntil = Date.now() + 420;
        }
      }

      function bindSwipeTarget(targetEl) {
        if (!targetEl) return;

        targetEl.addEventListener(
          'touchstart',
          (e) => {
            if (e._corposDeckSwipeBound) return;
            e._corposDeckSwipeBound = true;
            if (!e.touches || e.touches.length !== 1) return;
            if (e.target && e.target.closest('.phone-peek-card, #phone-lock-btn, #phone-dynamic-island, #phone-flip-btn, #phone-flip-back-btn')) return;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            lastDx = 0;
            maxMovement = 0;
            isHorizontal = false;
            dragging = true;
            dragSource = 'touch';
            activePointerId = null;
          },
          { passive: true }
        );

        targetEl.addEventListener(
          'touchmove',
          (e) => {
            if (e._corposDeckSwipeMoveBound) return;
            e._corposDeckSwipeMoveBound = true;
            if (!dragging || dragSource !== 'touch' || !e.touches || !e.touches.length) return;
            handleSwipeMove(e.touches[0].clientX, e.touches[0].clientY);
          },
          { passive: true }
        );

        targetEl.addEventListener(
          'touchend',
          (e) => {
            if (e._corposDeckSwipeEndBound) return;
            e._corposDeckSwipeEndBound = true;
            if (!dragging || dragSource !== 'touch') return;
            handleSwipeEnd(false);
          },
          { passive: true }
        );

        targetEl.addEventListener(
          'touchcancel',
          (e) => {
            if (e._corposDeckSwipeCancelBound) return;
            e._corposDeckSwipeCancelBound = true;
            if (!dragging || dragSource !== 'touch') return;
            handleSwipeEnd(true);
          },
          { passive: true }
        );

        targetEl.addEventListener('pointerdown', (e) => {
          if (e._corposDeckPointerBound) return;
          e._corposDeckPointerBound = true;
          if (e.pointerType === 'touch' || e.button !== 0) return;
          if (e.target && e.target.closest('.phone-peek-card, #phone-lock-btn, #phone-dynamic-island, #phone-flip-btn, #phone-flip-back-btn')) return;
          startX = e.clientX;
          startY = e.clientY;
          lastDx = 0;
          maxMovement = 0;
          isHorizontal = false;
          dragging = true;
          dragSource = 'pointer';
          activePointerId = e.pointerId;
        });
      }

      bindSwipeTarget(deckStageEl);
      if (swipeShield) {
        bindSwipeTarget(swipeShield);
      }

      window.addEventListener('pointermove', (e) => {
        if (!dragging || dragSource !== 'pointer' || e.pointerId !== activePointerId) return;
        handleSwipeMove(e.clientX, e.clientY);
      });

      window.addEventListener('pointerup', (e) => {
        if (!dragging || dragSource !== 'pointer' || e.pointerId !== activePointerId) return;
        handleSwipeEnd(false);
      });

      window.addEventListener('pointercancel', (e) => {
        if (!dragging || dragSource !== 'pointer' || e.pointerId !== activePointerId) return;
        handleSwipeEnd(true);
      });

      deckStageEl.addEventListener(
        'click',
        (e) => {
          if (Date.now() < suppressClickUntil) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );
    }

    if (
      stageWrapEl &&
      bezelEl &&
      !prefersReduced &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      const MAX_TILT = 3.5;
      stageWrapEl.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const rect = bezelEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        bezelEl.style.setProperty('--phone-tilt-x', `${(-ny * MAX_TILT).toFixed(2)}deg`);
        bezelEl.style.setProperty('--phone-tilt-y', `${(nx * MAX_TILT).toFixed(2)}deg`);
      });
      stageWrapEl.addEventListener('pointerleave', () => {
        bezelEl.style.setProperty('--phone-tilt-x', '0deg');
        bezelEl.style.setProperty('--phone-tilt-y', '0deg');
      });
    }

    function scrollPhoneIntoComfortableView(forceScroll) {
      const targetEl = (unfoldPill && unfoldPill.closest('.demo-unfold-bar')) || collapseWrap || stageWrapEl || phoneDevice;
      if (!targetEl) return;
      clearTimeout(phoneScrollTimer);
      phoneScrollTimer = window.setTimeout(() => {
        const rect = targetEl.getBoundingClientRect();
        const isAlreadyVisible =
          !forceScroll &&
          rect.top >= 68 &&
          rect.top <= window.innerHeight * 0.25;
        if (!isAlreadyVisible) {
          smoothScrollToTarget('.demo-unfold-bar');
        }
      }, prefersReduced ? 0 : 110);
    }

    function setPhoneUnfolded(unfold, options) {
      const nextState = Boolean(unfold);
      const wasUnfolded = isPhoneUnfolded;
      const opts = options || {};
      isPhoneUnfolded = nextState;

      clearTimeout(nicheRestoreTimer);
      if (nextState && nicheStrip) {
        // Remove marquee BEFORE phone expands so text never bleeds behind the unfolding frame
        nicheStrip.classList.add('is-hidden');
        nicheStrip.style.display = 'none';
        void nicheStrip.offsetHeight;
      }

      if (!nextState) {
        setIslandOpen(false, { skipSensory: true });
        setPhoneFlipped(false, { skipSensory: true });
        setPhoneInteractive(false);
        if (collapseWrap && document.activeElement && collapseWrap.contains(document.activeElement) && unfoldPill) {
          try { unfoldPill.focus({ preventScroll: true }); } catch (_) {}
        }
      }

      if (collapseWrap) {
        collapseWrap.classList.toggle('is-unfolded', nextState);
        collapseWrap.setAttribute('aria-hidden', String(!nextState));
        collapseWrap.inert = !nextState;
      }
      if (stageGrid) {
        stageGrid.classList.toggle('is-unfolded', nextState);
      }
      syncUnfoldPillUI(nextState);

      if (!nextState && nicheStrip) {
        nicheRestoreTimer = window.setTimeout(() => {
          if (!isPhoneUnfolded) {
            nicheStrip.style.display = '';
            nicheStrip.classList.remove('is-hidden');
          }
        }, prefersReduced ? 0 : 420);
      }

      if (nextState) {
        triggerPillStretch();
        if (!opts.skipSensory) {
          window.CorpOSSensory && (window.CorpOSSensory.haptic(12), window.CorpOSSensory.sound('morph'));
        }
        if (!wasUnfolded) {
          playPhoneGlassSheen();
        }
        const targetDemoId = opts.demoId || activeDemoId;
        if (targetDemoId) {
          selectDemo(targetDemoId, false, true);
        }
        if (opts.scrollIntoView) {
          scrollPhoneIntoComfortableView(!wasUnfolded);
        }
      } else if (wasUnfolded && !opts.skipSensory) {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('morph'));
      }

      clearTimeout(stageRefreshTimer);
      stageRefreshTimer = window.setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, prefersReduced ? 0 : 460);
    }

    if (unfoldPill) {
      unfoldPill.addEventListener('click', () => {
        if (isPhoneUnfolded) {
          setPhoneUnfolded(false);
        } else {
          setPhoneUnfolded(true, { demoId: activeDemoId, scrollIntoView: true });
        }
      });
    }

    window.addEventListener('corpos:langchange', () => {
      const idx = STAGE_DEMOS.findIndex((d) => d.id === activeDemoId);
      const safeIdx = idx >= 0 ? idx : 0;
      const demo = STAGE_DEMOS[safeIdx] || STAGE_DEMOS[0];
      renderPeekCards(safeIdx);
      renderOpenLiveLink(demo);
      buildIslandDemoGrid();
      renderDynamicIsland(demo, safeIdx);
      renderPhoneBackSpecs(demo);
      if (shimmerTitleEl && demo) {
        shimmerTitleEl.textContent = t(demo.titleKey);
      }
      syncIslandMinimizeUI();
      syncUnfoldPillUI(isPhoneUnfolded);
    });

    syncUnfoldPillUI(false);
    syncFlipBtnUI();
    syncIslandMinimizeUI();
    buildIslandDemoGrid();
    if (collapseWrap) {
      collapseWrap.classList.remove('is-unfolded');
      collapseWrap.setAttribute('aria-hidden', 'true');
      collapseWrap.inert = true;
    }
    if (stageGrid) {
      stageGrid.classList.remove('is-unfolded');
    }
    if (nicheStrip) {
      nicheStrip.style.display = '';
      nicheStrip.classList.remove('is-hidden');
    }
    updateGhostIndex(0, false);
    renderPeekCards(0);
    renderOpenLiveLink(STAGE_DEMOS[0]);
    renderDynamicIsland(STAGE_DEMOS[0], 0);
    renderPhoneBackSpecs(STAGE_DEMOS[0]);
    if (shimmerTitleEl && STAGE_DEMOS[0]) {
      shimmerTitleEl.textContent = t(STAGE_DEMOS[0].titleKey);
    }
    if (STAGE_DEMOS[0] && iframe.getAttribute('src') !== STAGE_DEMOS[0].url) {
      iframe.setAttribute('src', STAGE_DEMOS[0].url);
    }
  }

  /* ------------------------------------------------------------------------
     3. TABBED PRICING CONSOLE (#pricing)
        - Switches between fast / custom / care panels with ARIA & keyboard nav
        - Activates Silver Orbital Border Beam via data-active-tier="custom"
        - Syncs [data-select-plan] CTAs with exact #contact plan selector pills
     ------------------------------------------------------------------------ */
  function initPricingTabs() {
    const pricingSection = document.getElementById('pricing');
    const tabList = document.querySelector('.pricing-tabs');
    const slider = tabList ? tabList.querySelector('.pricing-tab-slider') : null;
    const tabs = Array.from(document.querySelectorAll('.pricing-tab[data-tier]'));
    const consoleCard = document.querySelector('.pricing-console-card');
    const panels = Array.from(document.querySelectorAll('[data-tier-panel]'));

    if (!tabs.length || !panels.length) return;

    function positionPricingSlider(activeBtn) {
      if (!slider || !activeBtn) return;
      const left = activeBtn.offsetLeft;
      const w = activeBtn.offsetWidth;
      if (w <= 0) return;
      slider.style.width = w + 'px';
      slider.style.transform = 'translateX(' + left + 'px)';
    }

    function getActiveTab() {
      return tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
    }

    let allowTabMotion = !(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    if (window.gsap) {
      const tabMm = window.gsap.matchMedia();
      tabMm.add('(prefers-reduced-motion: no-preference)', () => {
        allowTabMotion = true;
        return () => {
          allowTabMotion = false;
        };
      });
    }

    function activateTier(tierKey, animate = true) {
      if (!tierKey) return;

      let activeTabBtn = null;
      tabs.forEach((tab) => {
        const isActive = tab.dataset.tier === tierKey;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive) activeTabBtn = tab;
      });

      if (activeTabBtn) {
        positionPricingSlider(activeTabBtn);
      }

      if (consoleCard) {
        consoleCard.dataset.activeTier = tierKey;
      }

      let activePanel = null;
      panels.forEach((panel) => {
        const isMatch = panel.dataset.tierPanel === tierKey;
        panel.hidden = !isMatch;
        if (isMatch) {
          activePanel = panel;
        } else {
          if (window.gsap) window.gsap.killTweensOf(panel);
          panel.style.opacity = '';
          panel.style.transform = '';
          panel.querySelectorAll('.pricing-amount').forEach((el) => {
            el.classList.remove('is-rolling');
          });
        }
      });

      if (activePanel) {
        if (window.gsap) window.gsap.killTweensOf(activePanel);
        activePanel.style.opacity = '';
        activePanel.style.transform = '';

        const prefersReduced =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (animate && allowTabMotion && !prefersReduced && window.gsap) {
          window.gsap.fromTo(
            activePanel,
            { opacity: 0, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.24,
              ease: 'power2.out',
              clearProps: 'transform,opacity'
            }
          );
        }

        if (animate && !prefersReduced) {
          activePanel.querySelectorAll('.pricing-amount').forEach((el) => {
            el.classList.remove('is-rolling');
            void el.offsetWidth;
            el.classList.add('is-rolling');
          });
        }
      }

      if (animate && typeof ScrollTrigger !== 'undefined') {
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        const tierKey = tab.dataset.tier;
        if (tierKey) activateTier(tierKey, true);
      });
    });

    if (tabList) {
      tabList.addEventListener('keydown', (e) => {
        const targetTab =
          e.target && e.target.closest ? e.target.closest('.pricing-tab[data-tier]') : null;
        if (!targetTab) return;
        const currentIndex = tabs.indexOf(targetTab);
        if (currentIndex === -1) return;

        let nextIndex = -1;
        if (e.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % tabs.length;
        } else if (e.key === 'ArrowLeft') {
          nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== -1) {
          e.preventDefault();
          const nextTab = tabs[nextIndex];
          nextTab.focus();
          if (nextTab.dataset.tier) {
            activateTier(nextTab.dataset.tier, true);
          }
        }
      });
    }

    const PLAN_TO_CONTACT_TIER = {
      fast: 'tier1',
      custom: 'tier2',
      care: 'tier3'
    };

    const planScope = pricingSection || document;
    planScope.querySelectorAll('[data-select-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planKey = btn.getAttribute('data-select-plan') || 'custom';
        const contactTier =
          PLAN_TO_CONTACT_TIER[planKey] ||
          btn.getAttribute('data-select-tier') ||
          'tier2';

        const contactSection = document.getElementById('contact') || document;
        const matchingPill =
          contactSection.querySelector(`.contact-tier-pill[data-contact-tier="${contactTier}"]`) ||
          contactSection.querySelector(`[data-contact-tier="${contactTier}"]`);

        if (matchingPill) {
          matchingPill.click();
        }

        smoothScrollToTarget('#contact');

        const bizInput = document.getElementById('contact-biz-input');
        if (bizInput) {
          setTimeout(() => {
            try { bizInput.focus({ preventScroll: true }); } catch (_) {}
          }, 420);
        }
      });
    });

    activateTier('custom', false);
    requestAnimationFrame(() => {
      positionPricingSlider(getActiveTab());
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        positionPricingSlider(getActiveTab());
      });
    }
    window.addEventListener('load', () => {
      positionPricingSlider(getActiveTab());
    });
    window.addEventListener('resize', () => {
      positionPricingSlider(getActiveTab());
    });
    window.addEventListener('corpos:langchange', () => {
      requestAnimationFrame(() => {
        positionPricingSlider(getActiveTab());
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => {
            positionPricingSlider(getActiveTab());
          });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Z-AXIS 3D DEPTH RISE ON SCROLL + NON-BLOCKING MICRO-REVEALS
        - NEVER leaves any card stuck at opacity: 0 (immediateRender: false + clearProps)
        - Animates only GPU-composited transform & opacity inside gsap.matchMedia()
     ------------------------------------------------------------------------ */
  function initDepthRiseScroll() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const pricingCards = Array.from(
        document.querySelectorAll('.pricing-console-card')
      );
      const pricingSet = new Set(pricingCards);

      if (pricingCards.length) {
        const pricingTrigger =
          document.getElementById('pricing-console') ||
          document.getElementById('pricing') ||
          pricingCards[0];

        gsap.from(pricingCards, {
          transformPerspective: 1000,
          rotateX: 5,
          scale: 0.97,
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity,transition',
          onStart: () => {
            pricingCards.forEach((card) => {
              card.style.transition = 'none';
            });
          },
          scrollTrigger: {
            trigger: pricingTrigger,
            start: 'top 88%',
            once: true
          }
        });
      }

      const depthTargets = Array.from(
        document.querySelectorAll('.contrast-monolith, .wf-step, .faq-item, .vault-console')
      ).filter((el) => !pricingSet.has(el));

      depthTargets.forEach((el) => {
        gsap.from(el, {
          transformPerspective: 1000,
          rotateX: 5,
          scale: 0.97,
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity,transition',
          onStart: () => {
            el.style.transition = 'none';
          },
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4A. DESKTOP-ONLY 3D PERSPECTIVE TILT (±4deg) + CURSOR SPOTLIGHT GLARE
         - Zero pointermove listeners attached on touch/mobile devices
     ------------------------------------------------------------------------ */
  function initDesktopCardTiltAndGlare() {
    if (
      !window.matchMedia ||
      !(
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
    ) {
      return;
    }

    const cards = Array.from(
      document.querySelectorAll('.pricing-console-card, .vault-console')
    );
    if (!cards.length) return;

    cards.forEach((el) => {
      let glare = el.querySelector('.card-glare');
      if (!glare) {
        glare = document.createElement('div');
        glare.className = 'card-glare';
        glare.setAttribute('aria-hidden', 'true');
        el.insertBefore(glare, el.firstChild);
      }

      let rafId = 0;
      let lastX = 0;
      let lastY = 0;
      let leaveTimer = 0;

      const applyTilt = () => {
        rafId = 0;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const mx = lastX - rect.left;
        const my = lastY - rect.top;
        const nx = Math.max(0, Math.min(1, mx / rect.width));
        const ny = Math.max(0, Math.min(1, my / rect.height));
        const rx = Math.max(-4, Math.min(4, (0.5 - ny) * 8));
        const ry = Math.max(-4, Math.min(4, (nx - 0.5) * 8));

        el.style.setProperty('--mx', mx.toFixed(1) + 'px');
        el.style.setProperty('--my', my.toFixed(1) + 'px');
        glare.style.opacity = '1';
        el.style.transform =
          'perspective(1000px) rotateX(' +
          rx.toFixed(2) +
          'deg) rotateY(' +
          ry.toFixed(2) +
          'deg) translateZ(0)';
      };

      el.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        clearTimeout(leaveTimer);
        el.style.transition = '';
        lastX = e.clientX;
        lastY = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(applyTilt);
        }
      });

      el.addEventListener('pointerleave', () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        glare.style.opacity = '0';
        el.style.transition = 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(() => {
          el.style.transition = '';
        }, 340);
      });
    });
  }

  function initScrollReveals() {
    const blocks = document.querySelectorAll('#below-fold .reveal-block');
    blocks.forEach((block) => {
      block.style.opacity = '1';
    });

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      blocks.forEach((block) => {
        if (
          block.matches(
            '.section-header, .pricing-console-card, .vault-console, .contrast-monolith, .wf-step, .faq-item'
          )
        ) {
          return;
        }
        gsap.from(block, {
          y: 12,
          duration: 0.45,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: block,
            start: 'top 94%',
            once: true
          }
        });
      });

      const headings = Array.from(
        document.querySelectorAll('h2.section-title, .statement-headline')
      );
      headings.forEach((heading) => {
        gsap.from(heading, {
          y: 14,
          opacity: 0,
          duration: 0.48,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: heading,
            start: 'top 90%',
            once: true
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. 10-SECOND DIRECT CONTACT FINALE (#contact)
        - Syncs with Pricing Console CTAs ([data-select-plan]) and Part 1 Demo Stage
        - Builds dynamic mailto:praduman.studio@gmail.com link & clipboard copy
     ------------------------------------------------------------------------ */
  const TIER_INFO = {
    tier1: { nameKey: 'tier1_name', priceKey: 'tier1_price', pillKey: 'contact_pill_t1', shortKey: 'brief_plan_t1' },
    tier2: { nameKey: 'tier2_name', priceKey: 'tier2_price', pillKey: 'contact_pill_t2', shortKey: 'brief_plan_t2' },
    tier3: { nameKey: 'tier3_name', priceKey: 'tier3_price', pillKey: 'contact_pill_t3', shortKey: 'brief_plan_t3' }
  };

  function initDirectContact() {
    const tierPills = Array.from(document.querySelectorAll('[data-contact-tier]'));
    const bizInput = document.getElementById('contact-biz-input');
    const cityInput = document.getElementById('contact-city-input');
    const featureChips = Array.from(document.querySelectorAll('#brief-feature-chips .brief-chip[data-brief-chip]'));
    const notesInput = document.getElementById('contact-notes-input');
    const livePreviewEl = document.getElementById('brief-live-preview');
    const livePreviewText = document.getElementById('brief-live-preview-text');
    const slideTrack = document.getElementById('slide-to-send');
    const slideFill = document.getElementById('slide-to-send-fill');
    const slideLabel = document.getElementById('slide-to-send-label');
    const slideThumb = document.getElementById('slide-to-send-thumb');
    const slideIcon = document.getElementById('slide-to-send-icon');
    const copyBriefBtn = document.getElementById('contact-copy-brief-btn');
    const copyEmailBtn = document.getElementById('contact-copy-email-btn');
    const toastEl = document.getElementById('contact-toast');
    const refChip = document.getElementById('contact-ref-chip');
    const refText = document.getElementById('contact-ref-text');
    const refClear = document.getElementById('contact-ref-clear');

    if (!tierPills.length || !slideTrack || !slideThumb) return;

    let selectedTier = 'tier2';
    let didInitTier = false;
    let selectedDemoId = '';
    let selectedDemoName = '';
    let lastAutoNotes = '';
    let toastTimer = 0;
    let briefResetTimer = 0;
    let emailResetTimer = 0;
    let previewFlashTimer = 0;
    const chipPopTimers = new WeakMap();
    let allowContactMotion = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const SLIDE_LABELS = {
      en: { idle: 'Slide to Open Email ➔', opening: 'Opening Email ✓' },
      mr: { idle: 'ईमेल उघडण्यासाठी स्लाइड करा ➔', opening: 'ईमेल उघडत आहे ✓' },
      hi: { idle: 'ईमेल खोलने के लिए स्लाइड करें ➔', opening: 'ईमेल खुल रहा है ✓' }
    };

    let isLocked = false;
    let isAutoSliding = false;
    let isDragging = false;
    let dragMoved = false;
    let justDragged = false;
    let activePointerId = null;
    let trackPointerId = null;
    let startX = 0;
    let startY = 0;
    let trackDownX = 0;
    let trackDownY = 0;
    let currentX = 0;
    let slideResetTimer = 0;
    let autoSlideTimer = 0;
    let justDraggedTimer = 0;

    if (typeof gsap !== 'undefined') {
      const contactMm = gsap.matchMedia();
      contactMm.add('(prefers-reduced-motion: no-preference)', () => {
        allowContactMotion = true;
        return () => {
          allowContactMotion = false;
        };
      });
    }

    function getSlideLang() {
      return window.CORPOS_I18N && typeof window.CORPOS_I18N.getLang === 'function'
        ? window.CORPOS_I18N.getLang()
        : 'en';
    }

    function getSlideLabelText(opening) {
      const key = opening ? 'contact_opening_email' : 'contact_slide_email';
      const translated = t(key, '');
      if (translated && translated !== key) return translated;
      const lang = getSlideLang();
      const pack = SLIDE_LABELS[lang] || SLIDE_LABELS.en;
      return opening ? pack.opening : pack.idle;
    }

    function syncSlideLabelUI() {
      if (!slideLabel) return;
      slideLabel.setAttribute('data-i18n', isLocked ? 'contact_opening_email' : 'contact_slide_email');
      slideLabel.textContent = getSlideLabelText(isLocked);
    }

    function triggerChipPop(chip) {
      if (!chip) return;
      const prev = chipPopTimers.get(chip);
      if (prev) clearTimeout(prev);
      chip.classList.remove('is-popping');
      void chip.offsetWidth;
      chip.classList.add('is-popping');
      chipPopTimers.set(
        chip,
        setTimeout(() => {
          chip.classList.remove('is-popping');
        }, 220)
      );
    }

    function triggerPreviewFlash() {
      if (!livePreviewEl) return;
      clearTimeout(previewFlashTimer);
      livePreviewEl.classList.remove('is-flashing');
      void livePreviewEl.offsetWidth;
      livePreviewEl.classList.add('is-flashing');
      previewFlashTimer = setTimeout(() => {
        livePreviewEl.classList.remove('is-flashing');
      }, 320);
    }

    function triggerCopyPulse(btn) {
      if (!btn || !allowContactMotion || typeof gsap === 'undefined') return;
      gsap.killTweensOf(btn);
      btn.style.transition = 'none';
      gsap.fromTo(
        btn,
        { scale: 0.97 },
        {
          scale: 1,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,transition'
        }
      );
    }

    function flashToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 2600);
    }

    function getSelectedChipLabels() {
      return featureChips
        .filter((chip) => chip.classList.contains('is-selected'))
        .map((chip) => {
          const labelEl = chip.querySelector('.brief-chip-label');
          if (labelEl) {
            const key = labelEl.getAttribute('data-i18n');
            if (key) return t(key, labelEl.textContent.trim());
            return labelEl.textContent.trim();
          }
          return chip.textContent.trim();
        })
        .filter(Boolean);
    }

    function updateLivePreview() {
      if (!livePreviewText) return;
      const meta = TIER_INFO[selectedTier] || TIER_INFO.tier2;
      const planShort = t(meta.shortKey, 'Custom System');
      const bizVal = (bizInput && bizInput.value.trim()) || '';
      const cityVal = (cityInput && cityInput.value.trim()) || '';
      const chipLabels = getSelectedChipLabels();

      const parts = [planShort];
      if (bizVal) parts.push(bizVal);
      if (cityVal) parts.push(cityVal);
      if (chipLabels.length) {
        parts.push(chipLabels.join(', '));
      } else if (selectedDemoName) {
        parts.push(selectedDemoName);
      }
      parts.push(t('brief_zero_advance', '₹0 Advance'));

      livePreviewText.textContent = parts.join(' · ');
    }

    function setSelectedTier(tier) {
      if (!TIER_INFO[tier]) return;
      const changed = didInitTier && selectedTier !== tier;
      selectedTier = tier;
      didInitTier = true;
      tierPills.forEach((pill) => {
        const active = pill.getAttribute('data-contact-tier') === tier;
        pill.classList.toggle('active', active);
        pill.setAttribute('aria-pressed', String(active));
      });
      if (changed) triggerPreviewFlash();
      syncBuilder();
    }

    function buildPayload() {
      const meta = TIER_INFO[selectedTier] || TIER_INFO.tier2;
      const tierTitle = t(meta.nameKey);
      const tierPrice = t(meta.priceKey);
      const bizVal = (bizInput && bizInput.value.trim()) || '';
      const cityVal = (cityInput && cityInput.value.trim()) || '';
      const notesVal = (notesInput && notesInput.value.trim()) || '';
      const chipLabels = getSelectedChipLabels();
      const featuresStr = chipLabels.length ? chipLabels.join(', ') : 'Not specified yet';
      const refLabel = selectedDemoName || t('contact_ref_none', '100% Custom From Scratch');

      const bizLabel = bizVal ? (cityVal ? `${bizVal} (${cityVal})` : bizVal) : (cityVal || tierTitle);
      const subject = `CorpOS ₹0 Advance Preview — ${bizLabel} (${tierTitle})`;

      const bodyLines = [
        'CORPOS DIGITAL STUDIO — ₹0 ADVANCE PREVIEW BRIEF',
        '==================================================',
        `Plan Selected    : ${tierTitle} (${tierPrice})`,
        `Business Name    : ${bizVal || 'Not specified yet'}`,
        `City / District  : ${cityVal || 'Not specified yet'}`,
        `Selected Features: ${featuresStr}`,
        `Reference Demo   : ${refLabel}`,
        'Payment Model    : ₹0 Advance (Live phone preview before paying ₹1)',
        '--------------------------------------------------',
        'Project Notes:',
        notesVal || 'Please suggest the best layout and email my live preview link.'
      ];
      const body = bodyLines.join('\n');
      const mailto = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const fullCopyText = `To: ${STUDIO_EMAIL}\nSubject: ${subject}\n\n${body}`;

      return { subject, body, mailto, fullCopyText };
    }

    function updateMailto() {
      const { mailto } = buildPayload();
      slideTrack.setAttribute('data-mailto', mailto);
    }

    function syncBuilder() {
      updateLivePreview();
      updateMailto();
    }

    function getMaxTravel() {
      return Math.max(0, slideTrack.offsetWidth - slideThumb.offsetWidth - 8);
    }

    function applySlideProgress(x, maxTravel) {
      const clamped = Math.max(0, Math.min(maxTravel, x));
      const progress = maxTravel > 0 ? clamped / maxTravel : 0;
      slideThumb.style.transform = `translateX(${clamped}px)`;
      if (slideFill) slideFill.style.width = `${(progress * 100).toFixed(2)}%`;
      if (slideLabel) slideLabel.style.opacity = String(Math.max(0, 1 - progress * 1.35));
      return clamped;
    }

    function springBackSlide() {
      slideThumb.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (slideFill) slideFill.style.transition = 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (slideLabel) slideLabel.style.transition = 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)';
      slideThumb.style.transform = 'translateX(0px)';
      if (slideFill) slideFill.style.width = '0%';
      if (slideLabel) slideLabel.style.opacity = '1';
      currentX = 0;
    }

    function completeSlideAndOpen() {
      if (isLocked) return;
      isLocked = true;
      isAutoSliding = false;
      clearTimeout(autoSlideTimer);
      clearTimeout(slideResetTimer);

      const maxTravel = getMaxTravel();
      slideThumb.style.transition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, color 180ms ease';
      if (slideFill) slideFill.style.transition = 'width 160ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (slideLabel) slideLabel.style.transition = 'opacity 180ms ease';

      slideThumb.style.transform = `translateX(${maxTravel}px)`;
      if (slideFill) slideFill.style.width = '100%';
      slideTrack.classList.add('is-locked');
      if (slideIcon) slideIcon.textContent = '✓';
      if (slideLabel) {
        slideLabel.setAttribute('data-i18n', 'contact_opening_email');
        slideLabel.textContent = getSlideLabelText(true);
        slideLabel.style.opacity = '1';
      }

      window.CorpOSSensory && (window.CorpOSSensory.haptic([10, 22, 14]), window.CorpOSSensory.sound('lock'));

      const { mailto } = buildPayload();
      slideTrack.setAttribute('data-mailto', mailto);
      window.location.href = mailto;

      slideResetTimer = setTimeout(() => {
        isLocked = false;
        currentX = 0;
        slideTrack.classList.remove('is-locked');
        slideThumb.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
        if (slideFill) slideFill.style.transition = 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)';
        if (slideLabel) slideLabel.style.transition = 'opacity 240ms ease';
        slideThumb.style.transform = 'translateX(0px)';
        if (slideFill) slideFill.style.width = '0%';
        if (slideIcon) slideIcon.textContent = '➔';
        if (slideLabel) {
          slideLabel.setAttribute('data-i18n', 'contact_slide_email');
          slideLabel.textContent = getSlideLabelText(false);
          slideLabel.style.opacity = '1';
        }
      }, 1600);
    }

    function triggerAutoSlideAndOpen() {
      if (isLocked || isAutoSliding) return;
      const maxTravel = getMaxTravel();
      if (!allowContactMotion || maxTravel <= 0) {
        completeSlideAndOpen();
        return;
      }
      isAutoSliding = true;
      clearTimeout(autoSlideTimer);

      slideThumb.style.transition = 'none';
      if (slideFill) slideFill.style.transition = 'none';
      if (slideLabel) slideLabel.style.transition = 'none';
      applySlideProgress(0, maxTravel);
      void slideThumb.offsetWidth;

      slideThumb.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (slideFill) slideFill.style.transition = 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (slideLabel) slideLabel.style.transition = 'opacity 220ms ease';

      slideThumb.style.transform = `translateX(${maxTravel}px)`;
      if (slideFill) slideFill.style.width = '100%';
      if (slideLabel) slideLabel.style.opacity = '0';

      autoSlideTimer = setTimeout(() => {
        completeSlideAndOpen();
      }, 280);
    }

    function renderRefChip() {
      if (!refChip || !refText) return;
      if (selectedDemoName) {
        refText.textContent = `${t('contact_ref_prefix', 'Reference Demo:')} ${selectedDemoName}`;
        refChip.hidden = false;
      } else {
        refText.textContent = '';
        refChip.hidden = true;
      }
    }

    function applyDemoPreselect(detail) {
      if (!detail) return;
      if (detail.tier) setSelectedTier(detail.tier);

      if (detail.demoId || detail.demoName) {
        selectedDemoId = detail.demoId || '';
        selectedDemoName = detail.demoName || '';
        renderRefChip();

        if (notesInput) {
          const currentNotes = notesInput.value.trim();
          if (!currentNotes || currentNotes === lastAutoNotes) {
            const prefillNotes = `${t('contact_notes_ref_prefix', 'Build a custom version inspired by:')} ${selectedDemoName}`;
            notesInput.value = prefillNotes;
            lastAutoNotes = prefillNotes;
          }
        }
      }
      syncBuilder();
    }

    tierPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const tier = pill.getAttribute('data-contact-tier') || 'tier2';
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        setSelectedTier(tier);
        triggerPreviewFlash();
      });
    });

    featureChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const nextSelected = !chip.classList.contains('is-selected');
        chip.classList.toggle('is-selected', nextSelected);
        chip.setAttribute('aria-pressed', String(nextSelected));
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        triggerChipPop(chip);
        triggerPreviewFlash();
        syncBuilder();
      });
    });

    [bizInput, cityInput, notesInput].filter(Boolean).forEach((el) => {
      el.addEventListener('input', syncBuilder);
      el.addEventListener('change', syncBuilder);
    });

    if (refClear) {
      refClear.addEventListener('click', () => {
        selectedDemoId = '';
        selectedDemoName = '';
        window.__corposPreselect = null;
        if (notesInput && notesInput.value.trim() === lastAutoNotes) {
          notesInput.value = '';
          lastAutoNotes = '';
        }
        renderRefChip();
        syncBuilder();
      });
    }

    slideThumb.addEventListener('pointerdown', (e) => {
      if (isLocked || isAutoSliding) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.stopPropagation();
      isDragging = true;
      dragMoved = false;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      currentX = 0;
      slideThumb.style.transition = 'none';
      if (slideFill) slideFill.style.transition = 'none';
      if (slideLabel) slideLabel.style.transition = 'none';
      try {
        slideThumb.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    slideThumb.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragMoved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        dragMoved = true;
      }
      const maxTravel = getMaxTravel();
      currentX = applySlideProgress(dx, maxTravel);
    });

    function finishThumbPointer(e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      try {
        if (slideThumb.hasPointerCapture(e.pointerId)) {
          slideThumb.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      if (e.type === 'pointercancel') {
        springBackSlide();
        return;
      }

      justDragged = true;
      clearTimeout(justDraggedTimer);
      justDraggedTimer = setTimeout(() => { justDragged = false; }, 80);

      if (!dragMoved) {
        triggerAutoSlideAndOpen();
        return;
      }

      const maxTravel = getMaxTravel();
      if (maxTravel > 0 && currentX / maxTravel >= 0.78) {
        completeSlideAndOpen();
      } else {
        springBackSlide();
      }
    }

    slideThumb.addEventListener('pointerup', finishThumbPointer);
    slideThumb.addEventListener('pointercancel', finishThumbPointer);

    slideThumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerAutoSlideAndOpen();
      }
    });

    slideTrack.addEventListener('pointerdown', (e) => {
      if (isLocked || isAutoSliding) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target === slideThumb || slideThumb.contains(e.target)) return;
      trackPointerId = e.pointerId;
      trackDownX = e.clientX;
      trackDownY = e.clientY;
    });

    slideTrack.addEventListener('pointerup', (e) => {
      if (trackPointerId !== e.pointerId) return;
      trackPointerId = null;
      if (Math.abs(e.clientX - trackDownX) <= 8 && Math.abs(e.clientY - trackDownY) <= 8) {
        justDragged = true;
        clearTimeout(justDraggedTimer);
        justDraggedTimer = setTimeout(() => { justDragged = false; }, 80);
        triggerAutoSlideAndOpen();
      }
    });

    slideTrack.addEventListener('pointercancel', (e) => {
      if (trackPointerId === e.pointerId) trackPointerId = null;
    });

    slideTrack.addEventListener('click', () => {
      if (justDragged || isLocked || isAutoSliding) return;
      triggerAutoSlideAndOpen();
    });

    if (copyBriefBtn) {
      copyBriefBtn.addEventListener('click', async () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        triggerCopyPulse(copyBriefBtn);
        const { fullCopyText } = buildPayload();
        const ok = await copyText(fullCopyText);
        if (!ok) return;
        copyBriefBtn.classList.add('is-copied');
        copyBriefBtn.textContent = t('contact_copied_btn', 'Copied ✓');
        flashToast(t('contact_brief_copied_toast', 'Copied! Paste into your email to praduman.studio@gmail.com'));
        clearTimeout(briefResetTimer);
        briefResetTimer = setTimeout(() => {
          copyBriefBtn.classList.remove('is-copied');
          copyBriefBtn.textContent = t('contact_copy_brief', 'Copy Brief');
        }, 2200);
      });
    }

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        triggerCopyPulse(copyEmailBtn);
        const ok = await copyText(STUDIO_EMAIL);
        if (!ok) return;
        copyEmailBtn.classList.add('is-copied');
        copyEmailBtn.textContent = t('contact_copied_btn', 'Copied ✓');
        flashToast(t('email_copied_toast', 'Copied: praduman.studio@gmail.com'));
        clearTimeout(emailResetTimer);
        emailResetTimer = setTimeout(() => {
          copyEmailBtn.classList.remove('is-copied');
          copyEmailBtn.textContent = t('contact_copy_email', 'Copy Email');
        }, 2200);
      });
    }

    /* Sync when Demo Stage "Build Custom Version for Me" fires */
    window.addEventListener('corpos:preselect', (ev) => {
      if (ev && ev.detail) applyDemoPreselect(ev.detail);
    });

    if (window.__corposPreselect) {
      applyDemoPreselect(window.__corposPreselect);
    }

    window.addEventListener('corpos:langchange', () => {
      if (selectedDemoId && STAGE_DEMOS) {
        const match = STAGE_DEMOS.find((d) => d.id === selectedDemoId);
        if (match) selectedDemoName = t(match.titleKey);
      }
      renderRefChip();
      syncSlideLabelUI();
      syncBuilder();
    });

    syncSlideLabelUI();
    setSelectedTier(selectedTier);
  }

  /* ------------------------------------------------------------------------
     6. LINEAR CURVED SVG WORKFLOW CONNECTORS + SCROLL-DRAWN PROGRESS LINE + FAQ (#faq)
        - Animates .wf-path stroke-dashoffset from pathLength -> 0 on enter
        - Scrubs .workflow-progress-fill scaleY(0 -> 1) and lights steps 01..03
        - Only 1 FAQ drawer open at a time + smooth CSS grid-row open/close
     ------------------------------------------------------------------------ */
  function initWorkflowRail() {
    const rail = document.getElementById('workflow-rail') || document.querySelector('.workflow-rail');
    if (!rail) return;
    const paths = Array.from(rail.querySelectorAll('.wf-path'));
    const fill = rail.querySelector('.workflow-progress-fill');
    const steps = Array.from(rail.querySelectorAll('.wf-step'));
    const stepThresholds = [0.10, 0.50, 0.85];

    const updateLitSteps = (progress) => {
      steps.forEach((step, idx) => {
        const threshold = stepThresholds[idx] !== undefined ? stepThresholds[idx] : 0.85;
        step.classList.toggle('is-step-lit', progress >= threshold);
      });
    };

    const setReducedState = () => {
      if (fill) {
        fill.style.transform = 'scaleY(1)';
      }
      steps.forEach((step) => step.classList.add('is-step-lit'));
    };

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setReducedState();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const animPaths = [];
      paths.forEach((path) => {
        if (typeof path.getTotalLength !== 'function') return;
        const pathLength = Math.ceil(path.getTotalLength());
        if (!pathLength) return;
        gsap.set(path, {
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength
        });
        animPaths.push(path);
      });

      if (animPaths.length) {
        gsap.to(animPaths, {
          strokeDashoffset: 0,
          duration: 0.85,
          ease: 'power2.out',
          stagger: 0.12,
          clearProps: 'strokeDasharray,strokeDashoffset',
          scrollTrigger: {
            trigger: rail,
            start: 'top 86%',
            once: true
          }
        });
      }

      if (fill) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#workflow-rail',
              start: 'top 76%',
              end: 'bottom 68%',
              scrub: 0.4,
              onUpdate: (self) => updateLitSteps(self.progress),
              onRefresh: (self) => updateLitSteps(self.progress)
            }
          }
        );
      }

      return () => {
        animPaths.forEach((path) => {
          path.style.removeProperty('stroke-dasharray');
          path.style.removeProperty('stroke-dashoffset');
        });
        if (fill) {
          fill.style.removeProperty('transform');
        }
        steps.forEach((step) => step.classList.remove('is-step-lit'));
      };
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      setReducedState();
      return () => {
        if (fill) {
          fill.style.removeProperty('transform');
        }
        steps.forEach((step) => step.classList.remove('is-step-lit'));
      };
    });
  }

  function initFaqAccordions() {
    const list = document.getElementById('faq-accordion-list');
    if (!list) return;
    const items = Array.from(list.querySelectorAll('[data-faq-item]'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');

        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));

        items.forEach((other) => {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.faq-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }

        if (typeof ScrollTrigger !== 'undefined') {
          setTimeout(() => ScrollTrigger.refresh(), 340);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. RIGHT-EDGE VERTICAL TELEMETRY SCROLL RAIL (#telemetry-rail)
        - Desktop (>=1024px): 4 clickable markers (01 FILM..04 START)
        - Mobile (<1024px): 2px x 84px hairline track with GPU-composited pill
     ------------------------------------------------------------------------ */
  function initTelemetryRail() {
    const rail = document.getElementById('telemetry-rail');
    if (!rail) return;

    const items = Array.from(rail.querySelectorAll('.telemetry-item[data-telemetry-target]'));
    const mobilePill = document.getElementById('telemetry-mobile-pill');
    const sections = ['#story-stage', '#demos', '#pricing', '#contact'];
    const MOBILE_TRAVEL_PX = 62; // 84px track - 22px pill

    let currentActive = '#story-stage';
    function setActiveMarker(targetSelector) {
      if (!targetSelector || targetSelector === currentActive) return;
      currentActive = targetSelector;
      items.forEach((item) => {
        const isMatch = item.getAttribute('data-telemetry-target') === targetSelector;
        item.classList.toggle('is-active', isMatch);
      });
    }

    items.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const target = item.getAttribute('data-telemetry-target');
        if (target) {
          setActiveMarker(target);
          smoothScrollToTarget(target);
        }
      });
    });

    function setMobileProgress(ratio) {
      if (!mobilePill) return;
      const clamped = Math.max(0, Math.min(1, ratio));
      mobilePill.style.transform = `translate3d(0, ${(clamped * MOBILE_TRAVEL_PX).toFixed(2)}px, 0)`;
    }

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      const demosEl = document.getElementById('demos');
      const pricingEl = document.getElementById('pricing');
      const contactEl = document.getElementById('contact');

      if (demosEl) {
        ScrollTrigger.create({
          trigger: demosEl,
          start: 'top 55%',
          onEnter: () => setActiveMarker('#demos'),
          onLeaveBack: () => setActiveMarker('#story-stage')
        });
      }
      if (pricingEl) {
        ScrollTrigger.create({
          trigger: pricingEl,
          start: 'top 55%',
          onEnter: () => setActiveMarker('#pricing'),
          onLeaveBack: () => setActiveMarker('#demos')
        });
      }
      if (contactEl) {
        ScrollTrigger.create({
          trigger: contactEl,
          start: 'top 55%',
          onEnter: () => setActiveMarker('#contact'),
          onLeaveBack: () => setActiveMarker('#pricing')
        });
      }

      if (mobilePill) {
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => setMobileProgress(self.progress)
        });
      }
    } else {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && entry.target.id) {
                setActiveMarker('#' + entry.target.id);
              }
            });
          },
          { rootMargin: '-40% 0px -45% 0px' }
        );
        sections.forEach((sel) => {
          const el = document.querySelector(sel);
          if (el) io.observe(el);
        });
      }

      if (mobilePill) {
        let maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        let rafPending = false;
        const updateFallback = () => {
          rafPending = false;
          setMobileProgress((window.scrollY || 0) / maxDocScroll);
        };
        window.addEventListener(
          'scroll',
          () => {
            if (!rafPending) {
              rafPending = true;
              requestAnimationFrame(updateFallback);
            }
          },
          { passive: true }
        );
        window.addEventListener(
          'resize',
          () => {
            maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            updateFallback();
          },
          { passive: true }
        );
        updateFallback();
      }
    }
  }

  /* ------------------------------------------------------------------------
     8. TIER 2 CURSOR-REACTIVE 24-BIT BAYER PIXEL SPOTLIGHT
        - Zero blurry radial gradients: renders discrete 8x8 pixel tiles using
          a 4x4 Bayer ordered-dither matrix in cyan (#22d3ee), emerald (#10b981),
          and tungsten amber (#f59e0b)
     ------------------------------------------------------------------------ */
  function initTier2Spotlight() {
    const spotlight = document.getElementById('tier2-spotlight');
    const canvas = document.getElementById('tier2-pixel-spotlight');
    if (!spotlight || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

    const CELL = 8;
    const BAYER4 = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5]
    ];

    let cols = 1;
    let rows = 1;
    let focusX = 0.5;
    let focusY = 0.22;
    let isHovering = false;

    function drawPixelDither() {
      const rect = spotlight.getBoundingClientRect();
      const w = Math.max(16, Math.round(rect.width - 12));
      const h = Math.max(16, Math.round(rect.height - 12));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);

      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      const cx = focusX * w;
      const cy = focusY * h;
      const radius = isHovering ? 185 : 135;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = c * CELL;
          const py = r * CELL;
          const dx = px + CELL * 0.5 - cx;
          const dy = py + CELL * 0.5 - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > radius) continue;

          const intensity = 1 - dist / radius;
          const threshold = (BAYER4[r % 4][c % 4] + 0.5) / 16;
          if (intensity * 1.05 < threshold) continue;

          if (intensity > 0.72) {
            ctx.fillStyle = (r + c) % 5 === 0 ? 'rgba(245, 158, 11, 0.22)' : 'rgba(34, 211, 238, 0.22)';
          } else if (intensity > 0.42) {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
          } else {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
          }
          ctx.fillRect(px, py, CELL - 1, CELL - 1);
        }
      }
    }

    drawPixelDither();

    if (!prefersReduced && canHover) {
      let drawRaf = 0;
      const scheduleDraw = () => {
        if (drawRaf) return;
        drawRaf = requestAnimationFrame(() => {
          drawRaf = 0;
          drawPixelDither();
        });
      };

      spotlight.addEventListener('mouseenter', () => {
        isHovering = true;
        scheduleDraw();
      });

      spotlight.addEventListener('mousemove', (e) => {
        const rect = spotlight.getBoundingClientRect();
        focusX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        focusY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
        isHovering = true;
        scheduleDraw();
      });

      spotlight.addEventListener('mouseleave', () => {
        isHovering = false;
        focusX = 0.5;
        focusY = 0.22;
        scheduleDraw();
      });
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawPixelDither, 140);
    });
  }

  /* ------------------------------------------------------------------------
     9. MACHINED STUDIO PLAQUE FOOTER (#footer-studio-plaque)
        - One-tap liquid-glass email copy pill (Copy -> Copied ✓ for 1800ms)
        - Split hardware actions: Replay Story (top + iris) & Start ₹0 Preview (#contact)
     ------------------------------------------------------------------------ */
  function initFooterPlaque() {
    const emailPill = document.getElementById('footer-email-pill');
    const copyBadge = document.getElementById('footer-email-copy-badge');
    const replayBtn = document.getElementById('footer-replay-btn');
    const previewBtn = document.getElementById('footer-top-preview-btn');
    let copyResetTimer = 0;

    if (emailPill) {
      emailPill.addEventListener('click', async () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        const ok = await copyText(STUDIO_EMAIL);
        if (!ok) return;

        emailPill.classList.add('is-copied');
        if (copyBadge) {
          copyBadge.classList.add('is-copied');
          copyBadge.setAttribute('data-i18n', 'footer_email_copied');
          copyBadge.textContent = t('footer_email_copied', 'Copied ✓');
        }

        clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          emailPill.classList.remove('is-copied');
          if (copyBadge) {
            copyBadge.classList.remove('is-copied');
            copyBadge.setAttribute('data-i18n', 'footer_email_copy');
            copyBadge.textContent = t('footer_email_copy', 'Copy');
          }
        }, 1800);
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        if (typeof window.corposReplayBulbIgnition === 'function') {
          window.corposReplayBulbIgnition();
          return;
        }

        const runReveal = () => {
          if (typeof window.playBulbIrisReveal === 'function') {
            window.playBulbIrisReveal();
          }
        };
        if ((window.scrollY || 0) <= 4) {
          runReveal();
          return;
        }
        const prefersReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (window.CORPOS_SCROLL && typeof window.CORPOS_SCROLL.scrollTo === 'function') {
          window.CORPOS_SCROLL.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        }
        const startedAt = performance.now();
        const waitUntilTop = (now) => {
          if ((window.scrollY || 0) <= 4 || now - startedAt >= 1500) {
            runReveal();
            return;
          }
          requestAnimationFrame(waitUntilTop);
        };
        requestAnimationFrame(waitUntilTop);
      });
    }

    if (previewBtn) {
      previewBtn.addEventListener('click', () => {
        window.CorpOSSensory && (window.CorpOSSensory.haptic(8), window.CorpOSSensory.sound('tap'));
        smoothScrollToTarget('#contact');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavbarAndClock();
    initStatementBand();
    initStatementContrastChoreography();
    initWatermarksAndLaserDividers();
    initSmartphoneDemoStage();
    initPricingTabs();
    initDepthRiseScroll();
    initDesktopCardTiltAndGlare();
    initScrollReveals();
    initDirectContact();
    initWorkflowRail();
    initFaqAccordions();
    initTelemetryRail();
    initTier2Spotlight();
    initFooterPlaque();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    }
    window.addEventListener('load', () => {
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
    window.addEventListener('corpos:langchange', () => {
      if (typeof ScrollTrigger !== 'undefined') {
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    });
  });
})();
