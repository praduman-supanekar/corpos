/* ==========================================================================
   CORPOS DIGITAL STUDIO — V23 TACTILE SENSORY ENGINE
   - Zero-network Web Audio API micro-synthesizer (no external audio files)
   - Strict user-gesture AudioContext unlock (first pointerdown / keydown)
   - Android navigator.vibrate micro-haptics (safe no-op on iOS/desktop)
   - Persistent mute preference + prefers-reduced-motion awareness
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'corpos_sound_pref';
  const MAX_PEAK_GAIN = 0.042;
  const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

  let audioCtx = null;
  let userUnlocked = false;
  let soundEnabled = readInitialSoundPref();

  function isReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches);
    } catch (_) {
      return false;
    }
  }

  function readInitialSoundPref() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'off') return false;
      if (saved === 'on') return true;
      return !isReducedMotion();
    } catch (_) {
      return !isReducedMotion();
    }
  }

  function writeSoundPref(enabled) {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch (_) {}
  }

  function softenPattern(pattern) {
    if (!isReducedMotion()) return pattern;
    if (typeof pattern === 'number') {
      return Math.max(3, Math.round(pattern * 0.5));
    }
    if (Array.isArray(pattern)) {
      return pattern.map((ms, idx) => (idx % 2 === 0 ? Math.max(3, Math.round(ms * 0.5)) : ms));
    }
    return pattern;
  }

  /**
   * Trigger subtle Android haptic micro-tap; silently no-ops where unsupported.
   * @param {number|number[]} [pattern=8]
   */
  function haptic(pattern) {
    const resolved = pattern === undefined ? 8 : pattern;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return false;
    }
    try {
      return Boolean(navigator.vibrate(softenPattern(resolved)));
    } catch (_) {
      return false;
    }
  }

  function getAudioContextCtor() {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function ensureAudioContext() {
    if (!userUnlocked) return null;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    if (!audioCtx) {
      try {
        audioCtx = new Ctor();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx && audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      try {
        audioCtx.resume().catch(() => {});
      } catch (_) {}
    }
    return audioCtx;
  }

  function handleFirstGesture() {
    if (userUnlocked) return;
    userUnlocked = true;
    window.removeEventListener('pointerdown', handleFirstGesture, true);
    window.removeEventListener('keydown', handleFirstGesture, true);
    if (soundEnabled) {
      ensureAudioContext();
    }
  }

  function attachGestureUnlock() {
    if (typeof window === 'undefined') return;
    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true, passive: true });
  }

  function clampGain(value) {
    return Math.min(value, MAX_PEAK_GAIN);
  }

  function scheduleTone(ctx, opts) {
    const startTime = opts.startTime;
    const duration = opts.duration;
    const peakGain = clampGain(opts.peakGain);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    let tailNode = gain;

    osc.type = opts.wave || 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, startTime);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + (opts.attack || 0.002));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    let filterNode = null;
    if (opts.lowpassStart) {
      filterNode = ctx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(opts.lowpassStart, startTime);
      if (opts.lowpassEnd) {
        filterNode.frequency.exponentialRampToValueAtTime(opts.lowpassEnd, startTime + duration);
      }
      osc.connect(filterNode);
      filterNode.connect(gain);
      tailNode = gain;
    } else {
      osc.connect(gain);
    }

    tailNode.connect(ctx.destination);
    osc.onended = () => {
      try {
        osc.disconnect();
        if (filterNode) filterNode.disconnect();
        gain.disconnect();
      } catch (_) {}
    };

    osc.start(startTime);
    osc.stop(startTime + duration + 0.004);
  }

  /**
   * Play one of 4 synthesized luxury micro-sounds ('tap' | 'morph' | 'swipe' | 'lock').
   * @param {'tap'|'morph'|'swipe'|'lock'} [type='tap']
   */
  function sound(type) {
    if (!soundEnabled || !userUnlocked) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const kind = type || 'tap';
    try {
      const now = ctx.currentTime;
      if (kind === 'morph') {
        scheduleTone(ctx, {
          wave: 'sine',
          freqStart: 240,
          freqEnd: 520,
          duration: 0.044,
          peakGain: 0.038,
          attack: 0.004,
          startTime: now
        });
      } else if (kind === 'swipe') {
        scheduleTone(ctx, {
          wave: 'triangle',
          freqStart: 440,
          freqEnd: 210,
          duration: 0.030,
          peakGain: 0.032,
          attack: 0.003,
          lowpassStart: 920,
          lowpassEnd: 320,
          startTime: now
        });
      } else if (kind === 'lock') {
        scheduleTone(ctx, {
          wave: 'sine',
          freqStart: 520,
          freqEnd: 520,
          duration: 0.025,
          peakGain: 0.040,
          attack: 0.003,
          startTime: now
        });
        scheduleTone(ctx, {
          wave: 'sine',
          freqStart: 780,
          freqEnd: 780,
          duration: 0.035,
          peakGain: 0.040,
          attack: 0.003,
          startTime: now + 0.025
        });
      } else {
        scheduleTone(ctx, {
          wave: 'triangle',
          freqStart: 740,
          freqEnd: 320,
          duration: 0.014,
          peakGain: 0.035,
          attack: 0.0015,
          startTime: now
        });
      }
    } catch (_) {}
  }

  function syncToggleButtonUI() {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('sound-toggle-btn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    btn.classList.toggle('is-muted', !soundEnabled);
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    writeSoundPref(soundEnabled);
    syncToggleButtonUI();
    if (soundEnabled) {
      if (!userUnlocked) userUnlocked = true;
      sound('tap');
      haptic(8);
    }
    return soundEnabled;
  }

  function bindToggleButton() {
    if (typeof document === 'undefined') return;
    syncToggleButtonUI();
    const btn = document.getElementById('sound-toggle-btn');
    if (!btn || btn.dataset.sensoryBound === '1') return;
    btn.dataset.sensoryBound = '1';
    btn.addEventListener('click', () => {
      toggleSound();
    });
  }

  attachGestureUnlock();

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindToggleButton, { once: true });
    } else {
      bindToggleButton();
    }
  }

  window.CorpOSSensory = Object.freeze({
    haptic: haptic,
    sound: sound,
    isSoundEnabled: isSoundEnabled,
    toggleSound: toggleSound
  });
})();
