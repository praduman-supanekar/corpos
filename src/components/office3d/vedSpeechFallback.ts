/**
 * CorpOS Part 27 — Shared Unlocked Audio Engine & Disabled Browser Speech Fallback
 * (`src/components/office3d/vedSpeechFallback.ts`)
 *
 * Vedika (Chief of Staff) plays ONLY natural server-synthesized male WAV audio:
 *   Tier 1 — Sarvam AI `bulbul:v3` (`shubh`)
 *   Tier 2 — Gemini Native TTS `gemini-2.5-flash-preview-tts` (`Orus`)
 *
 * Pitch-shifted female browser `window.speechSynthesis` fallback is permanently
 * removed/disabled by default so the Owner NEVER hears scratchy robotic audio.
 * If server audio is unavailable, the UI displays a calm non-intrusive subtitle
 * notice (`ऑडिओ लोड झाला नाही — खाली उत्तर वाचा`) instead.
 */

export const VED_BROWSER_SPEECH_FALLBACK_DISABLED = true;
export const VED_AUDIO_UNAVAILABLE_STATUS =
  'ऑडिओ लोड झाला नाही — खाली उत्तर वाचा';

// 44-byte silent mono PCM WAV data URI used to unlock Android Chrome autoplay on first tap
const SILENT_UNLOCK_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const MALE_VOICE_NAME_PATTERN =
  /\b(manohar|madhur|prabhat|rishi|daniel|male|arjun|amit|david|alex|aaron|fred|guy|george|mark|hemant|ravi|orus|shubh)\b/i;

const FEMALE_VOICE_NAME_PATTERN =
  /\b(aarohi|swara|neerja|kavya|ananya|heera|kalpana|zira|samantha|victoria|karen|moira|tessa|fiona|veena|lekha|female|woman|girl|susan|linda|catherine|aria|jenny|sonia|natasha|shruti|sapna|pallavi|kore|aoede|leda|zephyr)\b/i;

export interface SpeechVoiceLike {
  name: string;
  lang: string;
}

export interface VedIncomingGreetingHandoff {
  seq: number;
  callId: string;
  replyText: string;
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN';
  audioBase64: string | null;
  mimeType: string;
  voiceName: string | null;
  provider: string | null;
}

// Single shared HTMLAudioElement + Web Audio analyser graph reused across gestures
let sharedAudioElement: HTMLAudioElement | null = null;
let sharedAudioUnlocked = false;
let sharedAudioMuted = false;
let sharedAudioObjectUrl: string | null = null;
let sharedAudioCtx: AudioContext | null = null;
let sharedAudioSourceNode: MediaElementAudioSourceNode | null = null;
let sharedAudioAnalyser: AnalyserNode | null = null;

export function isSharedVedAudioMuted(): boolean {
  return sharedAudioMuted;
}

export function setSharedVedAudioMuted(muted: boolean): boolean {
  sharedAudioMuted = Boolean(muted);
  if (sharedAudioElement) {
    sharedAudioElement.muted = sharedAudioMuted;
  }
  return sharedAudioMuted;
}

function revokeSharedObjectUrl(): void {
  if (sharedAudioObjectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(sharedAudioObjectUrl);
    } catch {
      // ignore
    }
    sharedAudioObjectUrl = null;
  }
}

export function getSharedVedAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = 'auto';
    sharedAudioElement.setAttribute('playsinline', 'true');
  }
  return sharedAudioElement;
}

/**
 * Synchronously unlocks the shared `HTMLAudioElement` & Web Audio `AudioContext`
 * directly inside a user tap gesture (Mic tap / Answer tap) so Android Chrome
 * never blocks subsequent async `audio/wav` playback.
 */
export function unlockSharedVedAudio(): HTMLAudioElement | null {
  const el = getSharedVedAudioElement();
  if (!el) return null;

  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // ignore
    });
  }

  if (sharedAudioUnlocked) return el;
  try {
    el.src = SILENT_UNLOCK_WAV_URI;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          el.pause();
          el.currentTime = 0;
          el.muted = sharedAudioMuted;
          sharedAudioUnlocked = true;
        })
        .catch(() => {
          el.muted = sharedAudioMuted;
        });
    } else {
      el.pause();
      el.currentTime = 0;
      el.muted = sharedAudioMuted;
      sharedAudioUnlocked = true;
    }
  } catch {
    el.muted = sharedAudioMuted;
  }
  return el;
}

/**
 * Connects (once) a Web Audio `AnalyserNode` to the shared `HTMLAudioElement`
 * so the ambient voice orb reacts smoothly to Vedika's real-time speech amplitude.
 */
export function getSharedVedPlaybackAnalyser(): AnalyserNode | null {
  const el = getSharedVedAudioElement();
  if (!el || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {
        // ignore
      });
    }
    if (!sharedAudioSourceNode) {
      sharedAudioSourceNode = sharedAudioCtx.createMediaElementSource(el);
      sharedAudioAnalyser = sharedAudioCtx.createAnalyser();
      sharedAudioAnalyser.fftSize = 128;
      sharedAudioAnalyser.smoothingTimeConstant = 0.8;
      sharedAudioSourceNode.connect(sharedAudioAnalyser);
      sharedAudioAnalyser.connect(sharedAudioCtx.destination);
    }
    return sharedAudioAnalyser;
  } catch {
    return null;
  }
}

export function stopSharedVedAudio(): void {
  if (sharedAudioElement) {
    try {
      sharedAudioElement.onended = null;
      sharedAudioElement.onerror = null;
      sharedAudioElement.pause();
      sharedAudioElement.currentTime = 0;
    } catch {
      // ignore
    }
  }
  revokeSharedObjectUrl();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function base64ToBlobUrl(audioBase64: string, mimeType: string): string {
  const cleaned = audioBase64.replace(/^data:[^;]+;base64,/i, '').trim();
  if (typeof atob === 'function' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  }
  return `data:${mimeType};base64,${cleaned}`;
}

export interface PlayVedServerAudioOptions {
  audioBase64: string;
  mimeType?: string;
  onStart?: (analyser: AnalyserNode | null) => void;
  onEnd?: () => void;
  onError?: () => void;
}

/**
 * Plays server-synthesized male WAV/MP3 audio through the single shared,
 * gesture-unlocked `HTMLAudioElement` with live `AnalyserNode` amplitude metering.
 */
export async function playVedServerAudio(
  options: PlayVedServerAudioOptions,
): Promise<boolean> {
  const el = getSharedVedAudioElement();
  if (!el || !options.audioBase64) {
    options.onError?.();
    return false;
  }

  stopSharedVedAudio();
  const mime = options.mimeType || 'audio/wav';
  const srcUrl = base64ToBlobUrl(options.audioBase64, mime);
  if (srcUrl.startsWith('blob:')) {
    sharedAudioObjectUrl = srcUrl;
  }

  const analyser = getSharedVedPlaybackAnalyser();
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    try {
      await sharedAudioCtx.resume();
    } catch {
      // ignore
    }
  }

  let finished = false;
  const finishOnce = (hadError: boolean) => {
    if (finished) return;
    finished = true;
    el.onended = null;
    el.onerror = null;
    revokeSharedObjectUrl();
    if (hadError) {
      options.onError?.();
    } else {
      options.onEnd?.();
    }
  };

  el.muted = sharedAudioMuted;
  el.volume = 1;
  el.src = srcUrl;
  el.onended = () => finishOnce(false);
  el.onerror = () => finishOnce(true);

  try {
    await el.play();
    sharedAudioUnlocked = true;
    options.onStart?.(analyser);
    return true;
  } catch {
    finishOnce(true);
    return false;
  }
}

/**
 * Pure voice-selection utility (retained for deterministic male-only filtering tests).
 * Never triggers browser SpeechSynthesis playback.
 */
export function selectMaleSpeechSynthesisVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN' | string,
): T | null {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const targetFull = String(spokenLanguage || 'en-IN').toLowerCase();
  const targetPrefix = targetFull.slice(0, 2);

  const nonFemale = voices.filter((v) => !FEMALE_VOICE_NAME_PATTERN.test(v.name || ''));
  if (nonFemale.length === 0) return null;

  const exactMale = nonFemale.find(
    (v) =>
      v.lang.toLowerCase() === targetFull && MALE_VOICE_NAME_PATTERN.test(v.name || ''),
  );
  if (exactMale) return exactMale;

  const prefixMale = nonFemale.find(
    (v) =>
      v.lang.toLowerCase().startsWith(targetPrefix) &&
      MALE_VOICE_NAME_PATTERN.test(v.name || ''),
  );
  if (prefixMale) return prefixMale;

  const anyExplicitMale = nonFemale.find((v) => MALE_VOICE_NAME_PATTERN.test(v.name || ''));
  if (anyExplicitMale) return anyExplicitMale;

  const exactNonFemale = nonFemale.find((v) => v.lang.toLowerCase() === targetFull);
  if (exactNonFemale) return exactNonFemale;

  const prefixNonFemale = nonFemale.find((v) =>
    v.lang.toLowerCase().startsWith(targetPrefix),
  );
  return prefixNonFemale || nonFemale[0] || null;
}

/**
 * Browser `window.speechSynthesis` fallback is intentionally disabled in Part 27
 * to eliminate scratchy pitch-shifted female browser voices.
 * Always cancels any stray synthesis, invokes `onComplete()`, and returns `false`.
 */
export function speakWithMaleBrowserFallback(
  _text: string,
  _spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN',
  onComplete: () => void,
): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  onComplete();
  return false;
}
