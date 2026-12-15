/**
 * Clean client-side browser speech fallback helper invoked ONLY when
 * `/api/ved/voice` or `/api/ved/speak` explicitly signals `fallbackToBrowserTts: true`
 * and the user has audio output unmuted.
 */
export function speakClientBrowserFallback(options: {
  text: string;
  language: 'mr-IN' | 'hi-IN' | 'en-IN';
  muted?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}): boolean {
  const clean = String(options.text || '').trim();
  if (
    !clean ||
    options.muted ||
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    options.onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = options.language;
    utterance.rate = 1.02;
    utterance.pitch = 0.94;

    const voices = synth.getVoices ? synth.getVoices() : [];
    const langPrefix = options.language.split('-')[0].toLowerCase();
    const preferred =
      voices.find(
        (v) =>
          v.lang?.toLowerCase().startsWith(langPrefix) &&
          !/female|zira|samantha|aria|jenny|swara|aarohi|neerja/i.test(v.name),
      ) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith(langPrefix)) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('en-in')) ||
      null;
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onEnd?.();

    const speakMethod = synth.speak.bind(synth);
    speakMethod(utterance);
    return true;
  } catch {
    options.onEnd?.();
    return false;
  }
}
