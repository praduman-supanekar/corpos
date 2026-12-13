/**
 * CorpOS Part 26 — Strict Male-Only Browser SpeechSynthesis Fallback
 *
 * Ved (Chief of Staff) always plays server-synthesized Microsoft Edge Neural MP3
 * audio (`mr-IN-ManoharNeural`, `hi-IN-MadhurNeural`, `en-IN-PrabhatNeural`) first.
 * If browser `window.speechSynthesis` fallback ever triggers, this module strictly
 * filters for a male voice and lowers pitch to `0.78` so Ved NEVER sounds female.
 */

export const VED_MALE_FALLBACK_PITCH = 0.78;

const MALE_VOICE_NAME_PATTERN =
  /\b(manohar|madhur|prabhat|rishi|daniel|male|arjun|amit|david|alex|aaron|fred|guy|george|mark|hemant|ravi)\b/i;

const FEMALE_VOICE_NAME_PATTERN =
  /\b(aarohi|swara|neerja|kavya|ananya|heera|kalpana|zira|samantha|victoria|karen|moira|tessa|fiona|veena|lekha|female|woman|girl|susan|linda|catherine|aria|jenny|sonia|natasha|shruti|sapna|pallavi)\b/i;

export interface SpeechVoiceLike {
  name: string;
  lang: string;
}

/**
 * Selects the best available MALE voice from browser `speechSynthesis.getVoices()`,
 * explicitly excluding all known female voices.
 */
export function selectMaleSpeechSynthesisVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN' | string,
): T | null {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const targetFull = String(spokenLanguage || 'en-IN').toLowerCase();
  const targetPrefix = targetFull.slice(0, 2);

  // Never pick any known female voice
  const nonFemale = voices.filter((v) => !FEMALE_VOICE_NAME_PATTERN.test(v.name || ''));
  if (nonFemale.length === 0) return null;

  // 1. Explicit male voice matching exact locale (e.g. mr-IN / hi-IN / en-IN)
  const exactMale = nonFemale.find(
    (v) =>
      v.lang.toLowerCase() === targetFull && MALE_VOICE_NAME_PATTERN.test(v.name || ''),
  );
  if (exactMale) return exactMale;

  // 2. Explicit male voice matching language prefix (mr / hi / en)
  const prefixMale = nonFemale.find(
    (v) =>
      v.lang.toLowerCase().startsWith(targetPrefix) &&
      MALE_VOICE_NAME_PATTERN.test(v.name || ''),
  );
  if (prefixMale) return prefixMale;

  // 3. Any explicit male Indian/English voice (Manohar, Madhur, Prabhat, Rishi, Daniel, Male)
  const anyExplicitMale = nonFemale.find((v) => MALE_VOICE_NAME_PATTERN.test(v.name || ''));
  if (anyExplicitMale) return anyExplicitMale;

  // 4. Non-female voice matching exact locale or prefix (paired with pitch = 0.78)
  const exactNonFemale = nonFemale.find((v) => v.lang.toLowerCase() === targetFull);
  if (exactNonFemale) return exactNonFemale;

  const prefixNonFemale = nonFemale.find((v) =>
    v.lang.toLowerCase().startsWith(targetPrefix),
  );
  return prefixNonFemale || nonFemale[0] || null;
}

/**
 * Speaks `text` via browser `window.speechSynthesis` using a strictly filtered
 * male voice and lowered male pitch (`0.78`).
 */
export function speakWithMaleBrowserFallback(
  text: string,
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN',
  onComplete: () => void,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onComplete();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = spokenLanguage || 'en-IN';
    utter.pitch = VED_MALE_FALLBACK_PITCH;
    utter.rate = 1.0;

    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const maleVoice = selectMaleSpeechSynthesisVoice(voices, spokenLanguage);
    if (maleVoice) {
      utter.voice = maleVoice;
    }

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      onComplete();
    };
    utter.onend = finishOnce;
    utter.onerror = finishOnce;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    onComplete();
    return false;
  }
}
