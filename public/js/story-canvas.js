/* ==========================================================================
   CORPOS DIGITAL STUDIO — PART 1: BULB IRIS REVEAL & LINEAR 266-FRAME CINEMA
   - Loader dismissal -> 160ms #bulb-filament-spark -> 1350ms WAAPI clip-path iris
   - 266-frame scroll mapping across rawProgress 0.00 -> 0.90 (hold 0.90 -> 1.00)
   - 60fps crisp lerp render loop (0.38 factor, 0.65 fast-swipe/edge snap, snap < 0.05)
   - Clean centered 50% X, 42% Y bias framing with zero mid-scroll horizontal jump
   ========================================================================== */
(function () {
  'use strict';

  const TOTAL_FRAMES = 266;
  const MAX_FRAME_INDEX = TOTAL_FRAMES - 1;
  const BG_BITMAP_BATCH = 4;
  const LERP_FACTOR = 0.38;
  const FAST_SNAP_LERP = 0.65;
  const FAST_SWIPE_FRAME_DELTA = 55;
  const FRAME_SCROLL_END = 0.90;
  const SNAP_THRESHOLD = 0.05;
  const CHAPTER_FADE_SPAN = 0.02;
  const CHAPTER_WINDOWS = [
    { beat: 1, start: 0.09, end: 0.28, inclusiveEnd: false },
    { beat: 2, start: 0.31, end: 0.52, inclusiveEnd: false },
    { beat: 3, start: 0.55, end: 0.75, inclusiveEnd: false },
    { beat: 4, start: 0.78, end: 0.98, inclusiveEnd: true }
  ];
  const SPARK_HOLD_MS = 160;
  const IRIS_DURATION_MS = 1350;
  const SPARK_FADE_MS = 450;
  const AMBIENT_PROGRESS_CUTOFF = 0.035;
  const BULB_UV = { u: 0.514, v: 0.254 };
  const CHAI_GLASS_UV = { u: 0.408, v: 0.542 };
  const STEAM_OFFSETS_U = [-0.0045, 0, 0.0045];
  const MARIGOLD_PETALS = [
    { u0: 0.382, vStart: 0.18, vSpan: 0.44, speed: 0.030, phase: 0.12, swayAmp: 0.011, swayFreq: 1.15, size: 3.5, color: '#f59e0b' },
    { u0: 0.472, vStart: 0.22, vSpan: 0.46, speed: 0.025, phase: 0.46, swayAmp: 0.013, swayFreq: 0.95, size: 4.2, color: '#ea580c' },
    { u0: 0.592, vStart: 0.28, vSpan: 0.42, speed: 0.028, phase: 0.74, swayAmp: 0.010, swayFreq: 1.25, size: 3.8, color: '#f59e0b' },
    { u0: 0.538, vStart: 0.15, vSpan: 0.48, speed: 0.023, phase: 0.91, swayAmp: 0.012, swayFreq: 1.05, size: 4.6, color: '#ea580c' }
  ];

  const DEFAULT_MANIFEST = {
    totalFrames: 320,
    prefix: 'assets/frames/frame_',
    ext: '.webp',
    pad: 3
  };

  function padNum(n, width) {
    return String(n).padStart(width, '0');
  }

  function clamp01(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
  }

  /** Map raw hero scroll progress [0..0.90] to target frame index [0..265]. */
  function rawProgressToTargetFrame(rawProgress) {
    const frameProgress = Math.min(1, Math.max(0, rawProgress / FRAME_SCROLL_END));
    return frameProgress * (TOTAL_FRAMES - 1);
  }

  /** Return the active chapter window for a shared displayProgress, or null in dead gaps. */
  function getActiveChapter(displayProgress) {
    if (displayProgress < 0.09) return null;
    for (let i = 0; i < CHAPTER_WINDOWS.length; i++) {
      const w = CHAPTER_WINDOWS[i];
      const inEnd = w.inclusiveEnd ? displayProgress <= w.end : displayProgress < w.end;
      if (displayProgress >= w.start && inEnd) {
        return w;
      }
    }
    return null;
  }

  function minDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function isReducedMotionActive() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     MANIFEST LOADER (STRICT ?v=320 + no-store)
     ------------------------------------------------------------------------ */
  async function loadManifest() {
    try {
      const res = await fetch('assets/frames/manifest.json?v=320', { cache: 'no-store' });
      if (!res.ok) throw new Error('Manifest HTTP ' + res.status);
      const data = await res.json();
      return {
        totalFrames: Number(data.totalFrames) || DEFAULT_MANIFEST.totalFrames,
        prefix: data.prefix || DEFAULT_MANIFEST.prefix,
        ext: data.ext || DEFAULT_MANIFEST.ext,
        pad: Number(data.pad) || DEFAULT_MANIFEST.pad
      };
    } catch (_) {
      return DEFAULT_MANIFEST;
    }
  }

  /* ------------------------------------------------------------------------
     BULLETPROOF SLOW-MO BULB IRIS REVEAL (WAAPI + #bulb-filament-spark)
     ------------------------------------------------------------------------ */
  let activeIrisToken = 0;
  let activeIrisAnim = null;
  let activeSparkTimer = 0;
  let activeLoaderTimer = 0;
  let activeHeroRevealTimer = 0;
  let activeRaf1 = 0;
  let activeRaf2 = 0;
  let activeLoaderRaf = 0;
  let activeLoaderCleanup = null;

  function clearHeroRevealStyles(heroItems) {
    if (!heroItems || !heroItems.length) return;
    for (let i = 0; i < heroItems.length; i++) {
      heroItems[i].style.transition = '';
      heroItems[i].style.transitionDelay = '';
      heroItems[i].style.opacity = '';
      heroItems[i].style.transform = '';
    }
  }

  function prepareHeroForIris(heroItems) {
    if (!heroItems || !heroItems.length) return;
    if (isReducedMotionActive()) {
      clearHeroRevealStyles(heroItems);
      return;
    }
    for (let i = 0; i < heroItems.length; i++) {
      heroItems[i].style.transition = 'none';
      heroItems[i].style.transitionDelay = '';
      heroItems[i].style.opacity = '0';
      heroItems[i].style.transform = 'translate3d(0, 12px, 0)';
    }
  }

  function animateHeroRevealIn(heroItems) {
    if (!heroItems || !heroItems.length) return;
    for (let i = 0; i < heroItems.length; i++) {
      const item = heroItems[i];
      void item.offsetWidth;
      item.style.transition = 'opacity 440ms cubic-bezier(0.16, 1, 0.3, 1), transform 440ms cubic-bezier(0.16, 1, 0.3, 1)';
      item.style.transitionDelay = (i * 35) + 'ms';
      item.style.opacity = '1';
      item.style.transform = 'translate3d(0, 0, 0)';
    }
  }

  function cancelActiveIris() {
    activeIrisToken += 1;
    if (activeSparkTimer) {
      clearTimeout(activeSparkTimer);
      activeSparkTimer = 0;
    }
    if (activeLoaderTimer) {
      clearTimeout(activeLoaderTimer);
      activeLoaderTimer = 0;
    }
    if (activeHeroRevealTimer) {
      clearTimeout(activeHeroRevealTimer);
      activeHeroRevealTimer = 0;
    }
    if (activeRaf1) {
      cancelAnimationFrame(activeRaf1);
      activeRaf1 = 0;
    }
    if (activeRaf2) {
      cancelAnimationFrame(activeRaf2);
      activeRaf2 = 0;
    }
    if (activeLoaderRaf) {
      cancelAnimationFrame(activeLoaderRaf);
      activeLoaderRaf = 0;
    }
    if (typeof activeLoaderCleanup === 'function') {
      activeLoaderCleanup();
      activeLoaderCleanup = null;
    }
    if (activeIrisAnim) {
      try {
        activeIrisAnim.cancel();
      } catch (_) {}
      activeIrisAnim = null;
    }
    const spark = document.getElementById('bulb-filament-spark');
    if (spark) {
      spark.style.transition = 'none';
      spark.style.opacity = '0';
    }
  }

  function isLoaderFullyHidden(loader) {
    if (!loader) return true;
    const cs = window.getComputedStyle(loader);
    const op = parseFloat(cs.opacity);
    return (
      (Number.isNaN(op) || op <= 0.01) &&
      (cs.visibility === 'hidden' || cs.display === 'none') &&
      cs.pointerEvents === 'none'
    );
  }

  function waitUntilLoaderHidden(loader, token, onReady) {
    if (!loader || isLoaderFullyHidden(loader)) {
      onReady();
      return;
    }

    const startWait = performance.now();
    let settled = false;

    const cleanup = () => {
      loader.removeEventListener('transitionend', onTransitionEnd);
      if (activeLoaderTimer) {
        clearTimeout(activeLoaderTimer);
        activeLoaderTimer = 0;
      }
      if (activeLoaderRaf) {
        cancelAnimationFrame(activeLoaderRaf);
        activeLoaderRaf = 0;
      }
    };
    activeLoaderCleanup = cleanup;

    const finishWait = () => {
      if (settled || token !== activeIrisToken) return;
      settled = true;
      cleanup();
      activeLoaderCleanup = null;
      onReady();
    };

    const pollHidden = () => {
      if (settled || token !== activeIrisToken) return;
      if (isLoaderFullyHidden(loader)) {
        finishWait();
        return;
      }
      // Safety cap once .is-hidden is active so a throttled timer never stalls the reveal
      if (loader.classList.contains('is-hidden') && performance.now() - startWait >= 340) {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
        loader.style.pointerEvents = 'none';
        finishWait();
        return;
      }
      activeLoaderRaf = requestAnimationFrame(pollHidden);
    };

    const onTransitionEnd = (ev) => {
      if (ev.target !== loader) return;
      if (isLoaderFullyHidden(loader)) {
        finishWait();
      }
    };

    loader.addEventListener('transitionend', onTransitionEnd);
    activeLoaderTimer = setTimeout(pollHidden, 230);
    activeLoaderRaf = requestAnimationFrame(pollHidden);
  }

  /**
   * Play the slow-mo tungsten shop-bulb iris reveal after #studio-loader is hidden.
   * @param {Function} [onComplete]
   */
  window.playBulbIrisReveal = function playBulbIrisReveal(onComplete) {
    cancelActiveIris();
    const token = activeIrisToken;

    const studioLoader = document.getElementById('studio-loader');
    const heroVisual = document.getElementById('story-stage-frame');
    const spark = document.getElementById('bulb-filament-spark');
    const heroItems = document.querySelectorAll('.hero-reveal-item');

    const invokeDone = () => {
      if (typeof onComplete === 'function') onComplete();
    };

    // Step 1: Wait until #studio-loader has fully faded out (opacity: 0; visibility: hidden; pointer-events: none)
    waitUntilLoaderHidden(studioLoader, token, () => {
      if (token !== activeIrisToken) return;

      if (!heroVisual) {
        invokeDone();
        return;
      }

      // Respect prefers-reduced-motion (skip animation and set clipPath: 'none' immediately)
      if (isReducedMotionActive()) {
        if (spark) {
          spark.style.transition = 'none';
          spark.style.opacity = '0';
        }
        heroVisual.style.clipPath = 'none';
        heroVisual.style.filter = 'none';
        clearHeroRevealStyles(heroItems);
        invokeDone();
        return;
      }

      // Step 2: Lock hero visual wrapper to clip-path: circle(0% at 53% 34%) so screen is pure #08090a darkness
      heroVisual.style.clipPath = 'circle(0% at 53% 34%)';
      heroVisual.style.filter = 'none';
      prepareHeroForIris(heroItems);

      // Step 3: Ignite #bulb-filament-spark (opacity: 1) for 160ms in darkness
      if (spark) {
        spark.style.transition = 'none';
        spark.style.opacity = '0';
        void spark.offsetWidth;
        spark.style.opacity = '1';
      }

      activeSparkTimer = setTimeout(() => {
        activeSparkTimer = 0;
        if (token !== activeIrisToken) return;

        // Step 4: Inside double requestAnimationFrame, run WAAPI clip-path + brightness bloom
        activeRaf1 = requestAnimationFrame(() => {
          activeRaf1 = 0;
          if (token !== activeIrisToken) return;

          activeRaf2 = requestAnimationFrame(() => {
            activeRaf2 = 0;
            if (token !== activeIrisToken) return;

            // Step 5: Fade #bulb-filament-spark back to opacity: 0 smoothly over 450ms once the iris starts expanding
            if (spark) {
              spark.style.transition = 'opacity ' + SPARK_FADE_MS + 'ms ease-out';
              spark.style.opacity = '0';
            }

            activeHeroRevealTimer = setTimeout(() => {
              activeHeroRevealTimer = 0;
              if (token !== activeIrisToken) return;
              animateHeroRevealIn(heroItems);
            }, 720);

            if (typeof heroVisual.animate !== 'function') {
              heroVisual.style.clipPath = 'none';
              heroVisual.style.filter = 'none';
              clearHeroRevealStyles(heroItems);
              invokeDone();
              return;
            }

            const anim = heroVisual.animate(
              [
                { offset: 0, clipPath: 'circle(2% at 53% 34%)', filter: 'brightness(1.45)' },
                { offset: 0.22, clipPath: 'circle(10% at 53% 34%)', filter: 'brightness(1.22)' },
                { offset: 1, clipPath: 'circle(155% at 53% 34%)', filter: 'brightness(1)' }
              ],
              {
                duration: IRIS_DURATION_MS,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'forwards'
              }
            );
            activeIrisAnim = anim;

            // Step 6: On animation.onfinish, clear clipPath/filter and cancel finished animation cleanly
            anim.onfinish = () => {
              if (token !== activeIrisToken) return;
              activeIrisAnim = null;
              heroVisual.style.clipPath = 'none';
              heroVisual.style.filter = 'none';
              try {
                anim.cancel();
              } catch (_) {}
              if (spark) {
                spark.style.transition = 'none';
                spark.style.opacity = '0';
              }
              clearHeroRevealStyles(heroItems);
              invokeDone();
            };
          });
        });
      }, SPARK_HOLD_MS);
    });
  };

  /* ------------------------------------------------------------------------
     STEP 1 ENGINE: LENIS + GSAP SCROLLTRIGGER + LINEAR 266-FRAME LERP CINEMA
     ------------------------------------------------------------------------ */
  function initStep1Cinema() {
    const heroEl = document.getElementById('hero') || document.getElementById('story-stage') || document.getElementById('act1-story');
    const track = heroEl;
    const sticky = document.getElementById('act1-sticky');
    const stageFrame = document.getElementById('story-stage-frame');
    const canvas = document.getElementById('story-canvas');
    const demosSection = document.getElementById('demos');
    if (!track || !sticky || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    const studioLoader = document.getElementById('studio-loader');
    const heroOverlay = document.getElementById('hero-overlay');
    const heroItems = document.querySelectorAll('.hero-reveal-item');
    const beatHud = document.getElementById('story-beat-hud');
    const beatCard = document.getElementById('story-beat-card');
    const beatTag = document.getElementById('beat-tag');
    const beatTitle = document.getElementById('beat-title');
    const beatDesc = document.getElementById('beat-desc');
    const beatPips = document.querySelectorAll('#beat-pips .beat-pip');
    const railFill = document.getElementById('scroll-rail-fill');
    const scrollCueMin = document.getElementById('scroll-cue-min');
    const heroDemosBtn = document.getElementById('hero-demos-btn');
    const replayCinemaBtn = document.getElementById('replay-cinema-btn');
    const brandHomeLink = document.getElementById('brand-home-link');

    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let prefersReduced = Boolean(motionQuery && motionQuery.matches);

    let lenis = null;
    let scrollLocked = true;

    function setScrollLocked(locked) {
      scrollLocked = locked;
      document.body.style.overflow = locked ? 'hidden' : '';
      if (lenis) {
        if (locked) lenis.stop();
        else lenis.start();
      }
    }

    let manifest = DEFAULT_MANIFEST;
    let totalActiveFrames = TOTAL_FRAMES;
    let frames = new Array(TOTAL_FRAMES);
    let bitmaps = new Array(TOTAL_FRAMES);
    let loadedFlags = new Array(TOTAL_FRAMES).fill(false);
    let pendingLoads = new Array(TOTAL_FRAMES).fill(false);

    let currentFrame = 0.0;
    let lastDrawnFrame = -1;
    let activeBeat = 1;
    let irisRevealDone = false;
    let bypassVelocityCap = false;
    let bypassTimer = 0;
    let isReplaying = false;
    let bgPreloadStarted = false;
    let lastUiProgress = -1;
    let lastUiFrame = -1;
    let forceUiSync = true;
    let lastAmbientActive = false;

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', (ev) => {
        prefersReduced = ev.matches;
        forceUiSync = true;
        if (prefersReduced && lastAmbientActive) {
          const frameIdx = Math.max(0, Math.min(MAX_FRAME_INDEX, Math.round(currentFrame)));
          const drawn = drawFrame(frameIdx, performance.now(), 0);
          if (drawn !== -1) lastDrawnFrame = drawn;
          lastAmbientActive = false;
        }
      });
    }

    let lastW = Math.max(1, window.innerWidth || canvas.clientWidth || 1);
    let lastH = Math.max(1, window.innerHeight || canvas.clientHeight || 1);
    let viewW = lastW;
    let viewH = lastH;

    // Keep bulb origin vars synced to 53% 34%
    document.documentElement.style.setProperty('--bulb-x', '53%');
    document.documentElement.style.setProperty('--bulb-y', '34%');

    function computeRawScrollProgress() {
      const rect = track.getBoundingClientRect();
      const trackTop = window.scrollY + rect.top;
      const trackHeight = track.offsetHeight;
      return Math.min(
        1,
        Math.max(0, (window.scrollY - trackTop) / Math.max(1, trackHeight - window.innerHeight))
      );
    }

    function getFrameUrl(index) {
      return manifest.prefix + padNum(index + 1, manifest.pad) + manifest.ext;
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = Math.max(1, canvas.clientWidth || window.innerWidth);
      const vh = Math.max(1, canvas.clientHeight || window.innerHeight);
      const cw = Math.round(vw * dpr);
      const ch = Math.round(vh * dpr);
      viewW = vw;
      viewH = vh;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        lastDrawnFrame = -1;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function findNearestLoaded(idx) {
      const maxIdx = Math.max(0, Math.min(MAX_FRAME_INDEX, totalActiveFrames - 1));
      const targetIdx = Math.max(0, Math.min(maxIdx, idx));
      if (loadedFlags[targetIdx]) return targetIdx;
      for (let offset = 1; offset <= maxIdx; offset++) {
        if (targetIdx - offset >= 0 && loadedFlags[targetIdx - offset]) return targetIdx - offset;
        if (targetIdx + offset <= maxIdx && loadedFlags[targetIdx + offset]) return targetIdx + offset;
      }
      return -1;
    }

    function drawCinemaFeatherMasks(bandTop, bandHeight, vw) {
      const featherH = Math.min(bandHeight * 0.12, bandHeight * 0.45);
      const topGrad = ctx.createLinearGradient(0, bandTop, 0, bandTop + featherH);
      topGrad.addColorStop(0, 'rgba(8, 9, 10, 1)');
      topGrad.addColorStop(0.5, 'rgba(8, 9, 10, 0.48)');
      topGrad.addColorStop(1, 'rgba(8, 9, 10, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, bandTop - 1, vw, featherH + 2);

      const botStart = bandTop + bandHeight - featherH;
      const botGrad = ctx.createLinearGradient(0, botStart, 0, bandTop + bandHeight);
      botGrad.addColorStop(0, 'rgba(8, 9, 10, 0)');
      botGrad.addColorStop(0.5, 'rgba(8, 9, 10, 0.48)');
      botGrad.addColorStop(1, 'rgba(8, 9, 10, 1)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, botStart - 1, vw, featherH + 2);
    }

    function computeIdleAlpha(dp) {
      if (prefersReduced || document.visibilityState !== 'visible' || dp >= AMBIENT_PROGRESS_CUTOFF) {
        return 0;
      }
      return Math.max(0, 1 - dp / AMBIENT_PROGRESS_CUTOFF);
    }

    /** Draw subtle Frame-0 ambient steam, marigold petals, and bulb pulse aligned to image bounds. */
    function drawFrame0Ambient(dx, dy, drawW, drawH, nowMs, idleAlpha) {
      if (idleAlpha <= 0.001 || prefersReduced || document.visibilityState !== 'visible') return;
      const t = (Number.isFinite(nowMs) ? nowMs : performance.now()) * 0.001;
      const unitScale = drawH / 720;

      ctx.save();

      // 1. Warm Bulb Breathing Glow centered on hanging shop bulb
      const bulbX = dx + BULB_UV.u * drawW;
      const bulbY = dy + BULB_UV.v * drawH;
      const glowRadius = Math.max(52, Math.min(130, drawH * 0.14));
      const glowAlpha = (0.08 + 0.04 * Math.sin(t * 1.8)) * idleAlpha;
      if (glowAlpha > 0.002) {
        const bulbGrad = ctx.createRadialGradient(bulbX, bulbY, 0, bulbX, bulbY, glowRadius);
        bulbGrad.addColorStop(0, 'rgba(251, 191, 36, ' + glowAlpha.toFixed(4) + ')');
        bulbGrad.addColorStop(0.45, 'rgba(251, 191, 36, ' + (glowAlpha * 0.42).toFixed(4) + ')');
        bulbGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = bulbGrad;
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Gentle Chai Steam: 3 rising sine-wave wisps above the counter tea glass
      const glassX = dx + CHAI_GLASS_UV.u * drawW;
      const glassY = dy + CHAI_GLASS_UV.v * drawH;
      const riseDist = 42 * unitScale;
      const wispH = 22 * unitScale;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, 1.45 * unitScale);

      for (let i = 0; i < STEAM_OFFSETS_U.length; i++) {
        const cycle = (t * 0.22 + i * 0.333) % 1;
        const envelope = Math.sin(Math.PI * cycle);
        const wispAlpha = 0.14 * idleAlpha * envelope;
        if (wispAlpha <= 0.002) continue;

        const startX = glassX + STEAM_OFFSETS_U[i] * drawW;
        const baseY = glassY - cycle * riseDist;

        ctx.beginPath();
        const steps = 8;
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const sy = baseY - frac * wispH;
          const sway = Math.sin(frac * 5.2 - t * 2.4 + i * 2.1) * (2.6 * unitScale * (0.35 + frac * 0.85));
          const drift = Math.sin(t * 0.9 + i * 1.7) * (1.2 * unitScale * frac);
          const sx = startX + sway + drift;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = 'rgba(255, 248, 235, ' + wispAlpha.toFixed(4) + ')';
        ctx.stroke();
      }

      // 3. Drifting Marigold Petals: 4 pixel-crisp petals (3px-5px) swaying slowly downward
      for (let i = 0; i < MARIGOLD_PETALS.length; i++) {
        const p = MARIGOLD_PETALS[i];
        const cycle = (p.phase + t * p.speed) % 1;
        const edgeFade = Math.min(1, cycle / 0.12) * Math.min(1, (1 - cycle) / 0.15);
        const petalAlpha = 0.65 * idleAlpha * edgeFade;
        if (petalAlpha <= 0.01) continue;

        const u = p.u0 + Math.sin(t * p.swayFreq + p.phase * Math.PI * 2) * p.swayAmp;
        const v = p.vStart + cycle * p.vSpan;
        const px = Math.round(dx + u * drawW);
        const py = Math.round(dy + v * drawH);
        const pw = Math.max(3, Math.min(5, Math.round(p.size)));
        const ph = Math.max(2, Math.round(pw * 0.62));
        const rot = Math.sin(t * 1.1 + p.phase * Math.PI * 2) * 0.45;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.globalAlpha = petalAlpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.restore();
      }

      ctx.restore();
    }

    function drawFrame(idx, nowMs, ambientAlpha) {
      const actualIdx = findNearestLoaded(idx);
      if (actualIdx === -1) return -1;
      const bmp = bitmaps[actualIdx];
      const img = frames[actualIdx];
      const source = bmp || img;
      if (!source) return -1;
      const iw = bmp ? bmp.width : (img ? img.naturalWidth : 0);
      const ih = bmp ? bmp.height : (img ? img.naturalHeight : 0);
      if (!iw || !ih) return -1;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = Math.max(1, viewW || canvas.clientWidth || window.innerWidth);
      const vh = Math.max(1, viewH || canvas.clientHeight || window.innerHeight);
      const aspect = vw / vh;
      const alpha = typeof ambientAlpha === 'number' ? ambientAlpha : 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#08090a';
      ctx.fillRect(0, 0, vw, vh);

      if (aspect >= 1.15) {
        // Desktop / Landscape: full-bleed cover centered cleanly at 50% X, 42% Y bias
        const scale = Math.max(vw / iw, vh / ih);
        const drawW = Math.max(vw, iw * scale);
        const drawH = ih * scale;
        const minDx = -(drawW - vw);
        const dx = Math.max(minDx, Math.min(0, minDx * 0.50));
        const dy = (vh - drawH) * 0.42;
        ctx.save();
        ctx.imageSmoothingEnabled = drawW < iw * dpr;
        if (ctx.imageSmoothingEnabled) ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, dx, dy, drawW, drawH);
        if (alpha > 0.001) {
          drawFrame0Ambient(dx, dy, drawW, drawH, nowMs, alpha);
        }
        ctx.restore();
      } else {
        // Mobile Portrait (< 0.85: 76% band) & Tablet (0.85..1.15: 88% band), locked 50% X, 42% Y bias
        const bandRatio = aspect < 0.85 ? 0.76 : 0.88;
        const bandHeight = vh * bandRatio;
        const bandTop = (vh - bandHeight) * 0.42;
        const scale = Math.max(vw / iw, bandHeight / ih);
        const drawW = Math.max(vw, iw * scale);
        const drawH = ih * scale;
        const minDx = -(drawW - vw);
        const dx = Math.max(minDx, Math.min(0, minDx * 0.50));
        const dy = bandTop + (bandHeight - drawH) * 0.42;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, bandTop, vw, bandHeight);
        ctx.clip();
        ctx.imageSmoothingEnabled = drawW < iw * dpr;
        if (ctx.imageSmoothingEnabled) ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, dx, dy, drawW, drawH);
        if (alpha > 0.001) {
          drawFrame0Ambient(dx, dy, drawW, drawH, nowMs, alpha);
        }
        ctx.restore();

        const imgTop = Math.max(bandTop, dy);
        const imgBottom = Math.min(bandTop + bandHeight, dy + drawH);
        if (imgBottom > imgTop) {
          drawCinemaFeatherMasks(imgTop, imgBottom - imgTop, vw);
        }
      }

      return actualIdx;
    }

    function updateBeatUI(rawProgress, frameFloat, sharedDisplayProgress) {
      const i18n = window.CORPOS_I18N;
      const p = clamp01(rawProgress);
      const f = Math.max(0, Math.min(MAX_FRAME_INDEX, Number(frameFloat) || 0));
      const dp = typeof sharedDisplayProgress === 'number'
        ? clamp01(sharedDisplayProgress)
        : clamp01(f / Math.max(1, TOTAL_FRAMES - 1));

      if (
        !forceUiSync &&
        Math.abs(p - lastUiProgress) < 0.0001 &&
        Math.abs(f - lastUiFrame) < 0.0001
      ) {
        return;
      }
      lastUiProgress = p;
      lastUiFrame = f;
      forceUiSync = false;

      // Drive BOTH hero headline and chapter 01..04 captions from ONE shared displayProgress
      const chapter = dp < 0.09 ? null : getActiveChapter(dp);
      const nextBeat = chapter ? chapter.beat : activeBeat;

      if (nextBeat !== activeBeat || (beatTitle && !beatTitle.dataset.bound)) {
        activeBeat = nextBeat;
        if (beatTitle) beatTitle.dataset.bound = '1';
        if (beatCard) beatCard.setAttribute('data-beat', String(activeBeat));
        if (i18n) {
          if (beatTag) beatTag.textContent = i18n.t(`beat_${activeBeat}_tag`);
          if (beatTitle) beatTitle.textContent = i18n.t(`beat_${activeBeat}_title`);
          if (beatDesc) beatDesc.textContent = i18n.t(`beat_${activeBeat}_desc`);
        }
        beatPips.forEach((pip) => {
          const pipIdx = Number(pip.dataset.pip);
          pip.classList.toggle('active', pipIdx === activeBeat);
          pip.classList.toggle('done', pipIdx < activeBeat);
        });
      }

      // Hero intro headline: 1 at dp <= 0.02, linear fade to 0 by dp = 0.06, strictly 0 & inert for dp >= 0.06
      let heroOp = 0;
      if (dp >= 0.06) {
        heroOp = 0;
      } else if (prefersReduced || dp <= 0.02) {
        heroOp = 1;
      } else {
        heroOp = clamp01(1 - (dp - 0.02) / 0.04);
      }

      if (heroOverlay) {
        const isHeroInert = !irisRevealDone || dp >= 0.06 || heroOp <= 0.005;
        heroOverlay.style.opacity = heroOp <= 0 ? '0' : heroOp.toFixed(3);
        heroOverlay.style.visibility = heroOp > 0.01 ? 'visible' : 'hidden';
        heroOverlay.style.pointerEvents = isHeroInert ? 'none' : 'auto';
        heroOverlay.classList.toggle('is-inert', isHeroInert);
        heroOverlay.setAttribute('aria-hidden', isHeroInert ? 'true' : 'false');
      }

      // Hard dead-gap 0.06..0.09 & inter-chapter dead-gaps; strictly opacity 0 whenever dp < 0.09
      let beatOp = 0;
      if (dp >= 0.09 && chapter) {
        if (prefersReduced) {
          beatOp = 1;
        } else {
          const fadeIn = clamp01((dp - chapter.start) / CHAPTER_FADE_SPAN);
          const fadeOut = clamp01((chapter.end - dp) / CHAPTER_FADE_SPAN);
          beatOp = fadeIn * fadeOut;
        }
      }

      if (beatHud) {
        if (dp < 0.09 || beatOp <= 0) {
          beatHud.style.opacity = '0';
          beatHud.style.visibility = 'hidden';
          beatHud.setAttribute('aria-hidden', 'true');
          beatHud.classList.remove('is-active');
        } else {
          beatHud.style.opacity = beatOp.toFixed(3);
          beatHud.style.visibility = beatOp > 0.01 ? 'visible' : 'hidden';
          beatHud.setAttribute('aria-hidden', beatOp <= 0.05 ? 'true' : 'false');
          beatHud.classList.toggle('is-active', beatOp > 0.25);
        }
      }

      if (scrollCueMin) {
        if (irisRevealDone && dp < 0.06) {
          scrollCueMin.style.opacity = heroOp <= 0 ? '0' : heroOp.toFixed(3);
          scrollCueMin.style.visibility = heroOp > 0.01 ? 'visible' : 'hidden';
        } else {
          scrollCueMin.style.opacity = '0';
          scrollCueMin.style.visibility = 'hidden';
        }
      }

      // Keep Beat 04 final core artwork crisp through 0.90..0.98 hold, then ease gently into .story-bottom-fade
      if (p >= 0.98) {
        const fadeT = clamp01((p - 0.98) / 0.02);
        canvas.style.opacity = String((1 - fadeT * 0.22).toFixed(3));
      } else {
        canvas.style.opacity = '1';
      }

      if (stageFrame) {
        stageFrame.style.opacity = '1';
      }
    }

    function updateGlobalScrollUI() {
      const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollTop = lenis ? lenis.scroll : window.scrollY;
      const globalRatio = clamp01(scrollTop / maxDocScroll);
      if (railFill) railFill.style.transform = 'scaleX(' + globalRatio.toFixed(4) + ')';
      const topChrome = document.getElementById('top-chrome');
      if (topChrome) {
        topChrome.classList.toggle('is-scrolled', scrollTop >= 40);
      }
    }

    function loadSingleFrame(idx, highPriority) {
      return new Promise((resolve) => {
        if (loadedFlags[idx]) {
          resolve(idx);
          return;
        }
        pendingLoads[idx] = true;
        const img = new Image();
        img.decoding = highPriority ? 'sync' : 'async';
        if (highPriority && 'fetchPriority' in img) {
          img.fetchPriority = 'high';
        }
        img.onload = () => {
          const finalize = () => {
            frames[idx] = img;
            loadedFlags[idx] = true;
            pendingLoads[idx] = false;
            resolve(idx);
          };
          if (typeof img.decode === 'function') {
            img.decode().then(finalize).catch(finalize);
          } else {
            finalize();
          }
        };
        img.onerror = () => {
          pendingLoads[idx] = false;
          resolve(idx);
        };
        img.src = getFrameUrl(idx);
      });
    }

    function scheduleIdleChunk() {
      return new Promise((resolve) => {
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(() => resolve(), { timeout: 80 });
        } else {
          setTimeout(resolve, 16);
        }
      });
    }

    async function decodeBitmapForFrame(idx) {
      if (typeof createImageBitmap !== 'function') return;
      if (bitmaps[idx]) return;
      const img = frames[idx];
      if (!img || !img.naturalWidth) return;
      try {
        bitmaps[idx] = await createImageBitmap(img);
      } catch (_) {
        // Safe fallback to HTMLImageElement in frames[idx]
      }
    }

    function ensureFrameLoaded(idx) {
      if (idx < 0 || idx >= totalActiveFrames) return;
      if (loadedFlags[idx] || pendingLoads[idx]) return;
      loadSingleFrame(idx, true).then(() => decodeBitmapForFrame(idx));
    }

    async function startBackgroundFramePreload() {
      if (bgPreloadStarted) return;
      bgPreloadStarted = true;

      const activeFrameTotal = Math.min(TOTAL_FRAMES, totalActiveFrames);
      const seen = new Set();
      const order = [];
      seen.add(0);

      // Prioritize opening walk-in frames 1..35 first, then keyframes (stride 8 -> 3 -> 1)
      const earlyLimit = Math.min(36, activeFrameTotal);
      for (let i = 1; i < earlyLimit; i++) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }

      [8, 3, 1].forEach((stride) => {
        for (let i = earlyLimit; i < activeFrameTotal; i += stride) {
          if (!seen.has(i)) {
            seen.add(i);
            order.push(i);
          }
        }
      });

      for (let k = 0; k < order.length; k += BG_BITMAP_BATCH) {
        await scheduleIdleChunk();
        const chunk = order.slice(k, k + BG_BITMAP_BATCH);
        await Promise.all(
          chunk.map(async (idx) => {
            await loadSingleFrame(idx, false);
            await decodeBitmapForFrame(idx);
          })
        );
      }
    }

    function isDesktopPointerDevice() {
      if (!window.matchMedia) return false;
      return (
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(pointer: coarse)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }

    function setupLenisAndScrollSync() {
      const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
      const isDesktopPointer = isDesktopPointerDevice();

      if (hasGsap) {
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
          let lenisTick = null;
          if (isDesktopPointerDevice() && typeof Lenis !== 'undefined') {
            lenis = new Lenis({
              duration: 1.25,
              smoothWheel: true,
              syncTouch: false,
              wheelMultiplier: 0.8,
              autoRaf: false
            });

            if (scrollLocked) {
              lenis.stop();
            }

            lenis.on('scroll', () => {
              ScrollTrigger.update();
              updateGlobalScrollUI();
            });

            lenisTick = (time) => {
              if (lenis) lenis.raf(time * 1000);
            };
            gsap.ticker.add(lenisTick);
            gsap.ticker.lagSmoothing(0);
          }

          return () => {
            if (lenisTick) {
              gsap.ticker.remove(lenisTick);
            }
            if (lenis) {
              lenis.destroy();
              lenis = null;
            }
          };
        });
      } else if (isDesktopPointer && typeof Lenis !== 'undefined') {
        lenis = new Lenis({
          duration: 1.25,
          smoothWheel: true,
          syncTouch: false,
          wheelMultiplier: 0.8,
          autoRaf: false
        });

        if (scrollLocked) {
          lenis.stop();
        }

        lenis.on('scroll', () => {
          updateGlobalScrollUI();
        });
      }

      window.addEventListener(
        'scroll',
        () => {
          updateGlobalScrollUI();
        },
        { passive: true }
      );

      updateGlobalScrollUI();
    }

    function tickLoop(now) {
      requestAnimationFrame(tickLoop);
      if (document.hidden || document.visibilityState !== 'visible') return;

      if (lenis && (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined')) {
        lenis.raf(now);
      }

      if (isReplaying) {
        currentFrame = 0;
        canvas.style.opacity = '1';
        const replayAlpha = computeIdleAlpha(0);
        if (replayAlpha > 0 || lastDrawnFrame !== 0 || lastAmbientActive) {
          const drawn = drawFrame(0, now, replayAlpha);
          if (drawn !== -1) lastDrawnFrame = drawn;
          lastAmbientActive = replayAlpha > 0;
        }
        updateBeatUI(0, 0, 0);
        return;
      }

      const rawProgress = computeRawScrollProgress();
      const targetFrame = rawProgressToTargetFrame(rawProgress);

      if (prefersReduced || bypassVelocityCap) {
        currentFrame = targetFrame;
      } else {
        const isFastSwipeOrEdge =
          Math.abs(targetFrame - currentFrame) > FAST_SWIPE_FRAME_DELTA ||
          rawProgress <= 0.015 ||
          rawProgress >= 0.94;
        const factor = isFastSwipeOrEdge ? FAST_SNAP_LERP : LERP_FACTOR;
        currentFrame += (targetFrame - currentFrame) * factor;
        if (Math.abs(targetFrame - currentFrame) < SNAP_THRESHOLD) {
          currentFrame = targetFrame;
        }
      }

      const displayProgress = clamp01(currentFrame / Math.max(1, TOTAL_FRAMES - 1));
      const idleAlpha = computeIdleAlpha(displayProgress);
      const ambientVisible = idleAlpha > 0;

      const roundedFrame = Math.max(0, Math.min(MAX_FRAME_INDEX, Math.round(currentFrame)));
      if (roundedFrame !== lastDrawnFrame && !loadedFlags[roundedFrame]) {
        ensureFrameLoaded(roundedFrame);
      }
      const actualIdx = findNearestLoaded(roundedFrame);

      if (ambientVisible) {
        if (actualIdx !== -1) {
          const drawn = drawFrame(actualIdx, now, idleAlpha);
          if (drawn !== -1) lastDrawnFrame = drawn;
        }
        lastAmbientActive = true;
      } else if (actualIdx !== -1 && (actualIdx !== lastDrawnFrame || lastAmbientActive)) {
        const drawn = drawFrame(actualIdx, now, 0);
        if (drawn !== -1) lastDrawnFrame = drawn;
        lastAmbientActive = false;
      }

      updateBeatUI(rawProgress, currentFrame, displayProgress);
    }

    function smoothScrollTo(targetOrY) {
      let dest = targetOrY;
      if (typeof targetOrY === 'string') {
        const el = document.querySelector(targetOrY);
        if (!el) return;
        dest = el;
      }
      if (lenis && !prefersReduced) {
        lenis.scrollTo(dest, { duration: 1.35, offset: typeof dest === 'number' ? 0 : -84 });
      } else {
        const y = typeof dest === 'number'
          ? dest
          : Math.max(0, dest.getBoundingClientRect().top + window.scrollY - 84);
        window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }

    function triggerBypassCap(durationMs) {
      bypassVelocityCap = true;
      clearTimeout(bypassTimer);
      bypassTimer = setTimeout(() => {
        bypassVelocityCap = false;
        isReplaying = false;
      }, durationMs || 1600);
    }

    let replayToken = 0;
    let replayPollRaf = 0;

    function replayBulbIgnition() {
      const token = ++replayToken;
      if (replayPollRaf) {
        cancelAnimationFrame(replayPollRaf);
        replayPollRaf = 0;
      }
      cancelActiveIris();

      isReplaying = true;
      bypassVelocityCap = true;
      clearTimeout(bypassTimer);
      currentFrame = 0;
      lastDrawnFrame = -1;
      forceUiSync = true;
      canvas.style.opacity = '1';

      if (stageFrame && !isReducedMotionActive()) {
        stageFrame.style.clipPath = 'circle(0% at 53% 34%)';
        stageFrame.style.filter = 'none';
      }
      prepareHeroForIris(heroItems);
      const drawnInit = drawFrame(0);
      if (drawnInit !== -1) lastDrawnFrame = drawnInit;
      updateBeatUI(0, 0);

      const startIgnitionAtTop = () => {
        if (token !== replayToken) return;
        if (lenis) lenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);

        setScrollLocked(true);
        currentFrame = 0;
        lastDrawnFrame = -1;
        forceUiSync = true;
        canvas.style.opacity = '1';
        const drawnTop = drawFrame(0);
        if (drawnTop !== -1) lastDrawnFrame = drawnTop;
        updateBeatUI(0, 0);

        window.playBulbIrisReveal(() => {
          if (token !== replayToken) return;
          isReplaying = false;
          bypassVelocityCap = false;
          irisRevealDone = true;
          forceUiSync = true;
          setScrollLocked(false);
          updateBeatUI(0, 0);
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
      };

      const startY = lenis ? lenis.scroll : window.scrollY;
      if (startY <= 4) {
        startIgnitionAtTop();
        return;
      }

      const startTime = performance.now();
      smoothScrollTo(0);

      const pollTop = (now) => {
        if (token !== replayToken) return;
        const yNow = lenis ? lenis.scroll : window.scrollY;
        if (yNow <= 4 || now - startTime >= 1500) {
          replayPollRaf = 0;
          startIgnitionAtTop();
          return;
        }
        replayPollRaf = requestAnimationFrame(pollTop);
      };
      replayPollRaf = requestAnimationFrame(pollTop);
    }

    window.corposReplayBulbIgnition = replayBulbIgnition;

    const skipToDemos = () => {
      triggerBypassCap(1650);
      if (demosSection) smoothScrollTo(demosSection);
      else smoothScrollTo('#below-fold');
    };

    window.CORPOS_SCROLL = {
      scrollTo: smoothScrollTo,
      getProgress: () => computeRawScrollProgress()
    };

    if (heroDemosBtn) heroDemosBtn.addEventListener('click', skipToDemos);
    if (replayCinemaBtn) {
      replayCinemaBtn.addEventListener('click', () => {
        window.corposReplayBulbIgnition();
      });
    }
    if (brandHomeLink) {
      brandHomeLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.corposReplayBulbIgnition();
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    }

    window.addEventListener('corpos:langchange', () => {
      if (beatTitle) delete beatTitle.dataset.bound;
      forceUiSync = true;
      updateBeatUI(computeRawScrollProgress(), currentFrame);
    });

    let resizeRaf = 0;
    const handleStageResize = () => {
      const vw = Math.max(1, window.innerWidth || canvas.clientWidth || 1);
      const vh = Math.max(1, window.innerHeight || canvas.clientHeight || 1);
      // Android Chrome URL-Bar Jitter Guard: ignore vertical-only <100px resize
      if (vw === lastW && Math.abs(vh - lastH) < 100) {
        return;
      }
      lastW = vw;
      lastH = vh;

      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeCanvas();
        const frameIdx = Math.max(0, Math.min(MAX_FRAME_INDEX, Math.round(currentFrame)));
        const dp = clamp01(currentFrame / Math.max(1, TOTAL_FRAMES - 1));
        const alpha = computeIdleAlpha(dp);
        const drawn = drawFrame(frameIdx, performance.now(), alpha);
        if (drawn !== -1) lastDrawnFrame = drawn;
        lastAmbientActive = alpha > 0;
        updateGlobalScrollUI();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    };
    window.addEventListener('resize', handleStageResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleStageResize);
    }

    (async function boot() {
      resizeCanvas();
      setupLenisAndScrollSync();

      const heroRect = heroEl.getBoundingClientRect();
      const bootedBelowHero = heroRect.bottom <= 0;

      const rawProgress = computeRawScrollProgress();
      currentFrame = rawProgressToTargetFrame(rawProgress);
      forceUiSync = true;

      if (bootedBelowHero || isReducedMotionActive()) {
        if (stageFrame) {
          stageFrame.style.clipPath = 'none';
          stageFrame.style.filter = 'none';
        }
        clearHeroRevealStyles(heroItems);
      } else {
        setScrollLocked(true);
        if (stageFrame) {
          stageFrame.style.clipPath = 'circle(0% at 53% 34%)';
          stageFrame.style.filter = 'none';
        }
        prepareHeroForIris(heroItems);
      }

      updateBeatUI(rawProgress, currentFrame);
      requestAnimationFrame(tickLoop);

      // Start Frame 0 decode immediately without waiting on manifest.json
      const initialIdx = Math.max(0, Math.min(MAX_FRAME_INDEX, Math.round(currentFrame)));
      const decodeTasks = [
        loadSingleFrame(0, true).then(() => decodeBitmapForFrame(0))
      ];
      if (initialIdx > 0 && initialIdx <= MAX_FRAME_INDEX) {
        decodeTasks.push(
          loadSingleFrame(initialIdx, true).then(() => decodeBitmapForFrame(initialIdx))
        );
      }

      const manifestPromise = loadManifest().then((m) => {
        manifest = m;
        totalActiveFrames = Math.min(TOTAL_FRAMES, Number(m.totalFrames) || TOTAL_FRAMES);
      });
      const frame0DecodedPromise = Promise.all(decodeTasks);

      await Promise.race([
        Promise.all([frame0DecodedPromise, minDelay(650)]),
        minDelay(4000)
      ]);

      await manifestPromise.catch(() => {});

      resizeCanvas();
      const readyIdx = Math.max(0, Math.min(MAX_FRAME_INDEX, Math.round(currentFrame)));
      const readyDp = clamp01(currentFrame / Math.max(1, TOTAL_FRAMES - 1));
      const readyAmbientAlpha = computeIdleAlpha(readyDp);
      const readyDrawn = drawFrame(readyIdx, performance.now(), readyAmbientAlpha);
      if (readyDrawn !== -1) lastDrawnFrame = readyDrawn;
      lastAmbientActive = readyAmbientAlpha > 0;
      forceUiSync = true;
      updateBeatUI(computeRawScrollProgress(), currentFrame);

      if (studioLoader) {
        studioLoader.classList.add('is-hidden');
        studioLoader.setAttribute('aria-hidden', 'true');
      }

      const completeInitialReveal = () => {
        irisRevealDone = true;
        forceUiSync = true;
        document.body.classList.add('cinema-ready');
        setScrollLocked(false);
        updateBeatUI(computeRawScrollProgress(), currentFrame);
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        if (window.location.hash) {
          const target = document.querySelector(window.location.hash);
          if (target) smoothScrollTo(target);
        }
        startBackgroundFramePreload();
      };

      if (bootedBelowHero) {
        if (stageFrame) {
          stageFrame.style.clipPath = 'none';
          stageFrame.style.filter = 'none';
        }
        clearHeroRevealStyles(heroItems);
        completeInitialReveal();
      } else {
        window.playBulbIrisReveal(completeInitialReveal);
      }
    })();
  }

  function initStatementKpiChoreography() {
    const m2InitEl = document.getElementById('stmt-m2-num');
    const m3InitEl = document.getElementById('stmt-m3-num');
    const target2 = m2InitEl ? (parseInt(m2InitEl.textContent, 10) || 100) : 100;
    const target3 = m3InitEl ? (parseInt(m3InitEl.textContent, 10) || 48) : 48;

    function syncStatementCounters() {
      if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
      const telemetryMetrics = document.getElementById('telemetry-metrics') || document.querySelector('#statement .telemetry-metrics');
      if (!telemetryMetrics) return;

      gsap.registerPlugin(ScrollTrigger);

      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger === telemetryMetrics && !st.animation && st.vars.id !== 'v22-stmt-counters') {
          st.kill();
        }
      });

      if (ScrollTrigger.getById('v22-stmt-counters')) return;

      const m1 = document.getElementById('stmt-metric-1');
      const m2Num = document.getElementById('stmt-m2-num');
      const m3Num = document.getElementById('stmt-m3-num');
      const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
      const reduce = Boolean(motionQuery && motionQuery.matches);

      if (reduce) {
        if (m2Num) m2Num.textContent = String(target2);
        if (m3Num) m3Num.textContent = String(target3);
        return;
      }

      ScrollTrigger.create({
        id: 'v22-stmt-counters',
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
              v: target2,
              duration: 0.35,
              ease: 'power2.out',
              onUpdate: () => {
                m2Num.textContent = String(Math.round(c2.v));
              },
              onComplete: () => {
                m2Num.textContent = String(target2);
              }
            });
          }
          if (m3Num) {
            const c3 = { v: 0 };
            gsap.to(c3, {
              v: target3,
              duration: 0.35,
              ease: 'power2.out',
              onUpdate: () => {
                m3Num.textContent = String(Math.round(c3.v));
              },
              onComplete: () => {
                m3Num.textContent = String(target3);
              }
            });
          }
        }
      });

      ScrollTrigger.refresh();
    }

    setTimeout(syncStatementCounters, 0);
    window.addEventListener('load', syncStatementCounters);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.CORPOS_I18N) window.CORPOS_I18N.init();
    initStep1Cinema();
    initStatementKpiChoreography();
  });
})();
