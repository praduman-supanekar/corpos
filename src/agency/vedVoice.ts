/**
 * CorpOS Part 27 — Real Human-Quality Male Marathi TTS & Voice Engine (`src/agency/vedVoice.ts`)
 *
 * Pure Node.js ESM built-ins (ZERO external npm dependencies, zero `@google/genai`, zero ffmpeg, ₹0/month):
 *   - STT: Reuses Groq Whisper (`whisper-large-v3-turbo`) via `voiceToBrief.ts`
 *          with prompt-injection sanitization & secret redaction.
 *   - TTS Waterfall (strictly natural male voices, returns `audio/wav` base64):
 *       Tier 1 — Sarvam AI `bulbul:v3` (`POST https://api.sarvam.ai/text-to-speech`)
 *                when `CORPOS_SARVAM_KEY` is configured (default male speaker: `shubh`).
 *       Tier 2 — Gemini Native TTS `gemini-2.5-flash-preview-tts`
 *                using existing `CORPOS_GEMINI_KEY` (default male voice: `Orus`),
 *                converting raw 24kHz signed 16-bit LE mono PCM into standard RIFF/WAVE
 *                via pure Node.js `pcm24kToWavBuffer()`.
 *   - Never leaks `CORPOS_SARVAM_KEY` or `CORPOS_GEMINI_KEY` into logs, errors, SQLite, or API responses.
 */

import crypto from 'node:crypto';
import {
  sanitizeVoiceTranscript,
  transcribeAudioWithGroqWhisper,
  type VoiceTranscriptionResult,
} from './voiceToBrief.ts';

export type VedSpokenLanguage = 'mr-IN' | 'hi-IN' | 'en-IN';

export const VED_DEFAULT_VOICES: Readonly<Record<VedSpokenLanguage, string>> = Object.freeze({
  'mr-IN': 'mr-IN-ManoharNeural',
  'hi-IN': 'hi-IN-MadhurNeural',
  'en-IN': 'en-IN-PrabhatNeural',
});

export const VED_ALLOWED_MALE_NEURAL_VOICES: ReadonlySet<string> = new Set([
  'mr-IN-ManoharNeural',
  'hi-IN-MadhurNeural',
  'en-IN-PrabhatNeural',
]);

export const VED_SARVAM_TTS_ENDPOINT = 'https://api.sarvam.ai/text-to-speech';
export const VED_SARVAM_TTS_MODEL = 'bulbul:v3';
export const VED_SARVAM_DEFAULT_SPEAKER = 'shubh';
export const VED_SARVAM_ALLOWED_MALE_SPEAKERS: ReadonlySet<string> = new Set([
  'shubh',
  'aditya',
  'rahul',
  'rohan',
  'amit',
  'dev',
  'ratan',
  'varun',
  'manan',
  'sumit',
  'kabir',
  'aayan',
  'ashutosh',
  'advait',
  'anand',
  'tarun',
  'sunny',
  'mani',
  'gokul',
  'vijay',
  'mohit',
  'rehan',
  'soham',
]);

export const VED_GEMINI_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
export const VED_GEMINI_TTS_ENDPOINT =
  `https://generativelanguage.googleapis.com/v1beta/models/${VED_GEMINI_TTS_MODEL}:generateContent`;
export const VED_GEMINI_DEFAULT_VOICE = 'Orus';
export const VED_SARVAM_ALLOWED_FEMALE_SPEAKERS: ReadonlySet<string> = new Set([
  'priya', 'ritu', 'suhani', 'kavya', 'neha', 'pooja', 'simran',
  'ishita', 'shreya', 'roopa', 'tanya', 'shruti', 'kavitha', 'rupali',
]);

export const VED_GEMINI_ALLOWED_MALE_VOICES: readonly string[] = Object.freeze([
  'Orus',
  'Charon',
  'Fenrir',
  'Puck',
]);

export const VED_GEMINI_ALLOWED_FEMALE_VOICES: readonly string[] = Object.freeze([
  'Leda',
  'Zephyr',
  'Aoede',
  'Kore',
  'Autonoe',
  'Sulafat',
]);

const FEMALE_NEURAL_VOICE_PATTERN =
  /(aarohi|swara|neerja|kavya|ananya|heera|kalpana|shruti|sapna|sobhana|pallavi|tanishaa|female|zira|aria|jenny|sonia|natasha|samantha|kore|aoede|leda|zephyr|priya|ritu|neha|pooja|simran|shreya|roopa|amelia|sophia)/i;

const EDGE_TTS_TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const EDGE_TTS_WSS_BASE =
  'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
const EDGE_TTS_WIN_EPOCH_SECONDS = 11644473600;
const EDGE_TTS_SEC_MS_GEC_VERSION = '1-130.0.2849.68';

/**
 * Generates the Microsoft Edge Neural TTS `Sec-MS-GEC` SHA-256 anti-abuse token
 * (5-minute quantized Windows FILETIME ticks + TrustedClientToken).
 */
export function generateEdgeTtsSecMsGec(nowMs = Date.now()): string {
  let ticks = Math.floor(nowMs / 1000) + EDGE_TTS_WIN_EPOCH_SECONDS;
  ticks -= ticks % 300;
  const ticks100ns = BigInt(ticks) * 10000000n;
  return crypto
    .createHash('sha256')
    .update(`${ticks100ns.toString()}${EDGE_TTS_TRUSTED_CLIENT_TOKEN}`, 'ascii')
    .digest('hex')
    .toUpperCase();
}

/**
 * Pure Node.js PCM-to-WAV converter (zero ffmpeg / zero external packages).
 * Wraps raw signed 16-bit little-endian mono 24kHz PCM from Gemini Native TTS
 * with a standard 44-byte RIFF/WAVE header so Android Chrome & desktop browsers play it cleanly.
 */
export function pcm24kToWavBuffer(pcmBuffer: Buffer | Uint8Array): Buffer {
  const pcm = Buffer.isBuffer(pcmBuffer)
    ? pcmBuffer
    : Buffer.from(pcmBuffer.buffer, pcmBuffer.byteOffset, pcmBuffer.byteLength);
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8; // 2 bytes
  const byteRate = sampleRate * blockAlign; // 48000 bytes/sec

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 4, 'ascii');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8, 4, 'ascii');
  header.write('fmt ', 12, 4, 'ascii');
  header.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 4, 'ascii');
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

/**
 * Strictly enforces male-only Sarvam AI speaker (defaults to `shubh`).
 */
export function resolveSarvamSpeaker(
  envOverride?: Record<string, string | undefined>,
  speakerOverride?: string,
): string {
  const env = readRuntimeEnv(envOverride);
  const preferFemale = String(env.CORPOS_VED_VOICE_GENDER || '').trim().toLowerCase() === 'female';
  const candidate = String(speakerOverride || env.CORPOS_SARVAM_SPEAKER || '')
    .trim()
    .toLowerCase();
  if (preferFemale) {
    if (candidate && VED_SARVAM_ALLOWED_FEMALE_SPEAKERS.has(candidate)) {
      return candidate;
    }
    return 'priya';
  }
  if (
    candidate &&
    VED_SARVAM_ALLOWED_MALE_SPEAKERS.has(candidate) &&
    !FEMALE_NEURAL_VOICE_PATTERN.test(candidate)
  ) {
    return candidate;
  }
  return VED_SARVAM_DEFAULT_SPEAKER;
}

/**
 * Strictly enforces male-only Gemini Native TTS prebuilt voice (`Orus`, `Charon`, `Fenrir`, `Puck`).
 * Rejects any female voice override and defaults to `Orus`.
 */
export function resolveGeminiTtsVoice(
  envOverride?: Record<string, string | undefined>,
  voiceOverride?: string,
): string {
  const env = readRuntimeEnv(envOverride);
  const preferFemale = String(env.CORPOS_VED_VOICE_GENDER || '').trim().toLowerCase() === 'female';
  const candidate = String(voiceOverride || env.CORPOS_GEMINI_TTS_VOICE || '').trim();
  if (preferFemale) {
    const matchedFemale = VED_GEMINI_ALLOWED_FEMALE_VOICES.find(
      (allowed) => allowed.toLowerCase() === candidate.toLowerCase(),
    );
    return matchedFemale || 'Leda';
  }
  if (candidate && !FEMALE_NEURAL_VOICE_PATTERN.test(candidate)) {
    const matched = VED_GEMINI_ALLOWED_MALE_VOICES.find(
      (allowed) => allowed.toLowerCase() === candidate.toLowerCase(),
    );
    if (matched) return matched;
  }
  return VED_GEMINI_DEFAULT_VOICE;
}

/**
 * Strictly enforces male-only Indian neural voices for Vedika synthesis
 * (mr-IN-ManoharNeural, hi-IN-MadhurNeural, en-IN-PrabhatNeural).
 * Rejects any female or non-male voice override so Vedika NEVER speaks with a female voice.
 */
export function enforceMaleVedVoice(
  candidateVoice: string | null | undefined,
  language: VedSpokenLanguage,
): string {
  const cleaned = String(candidateVoice || '').trim();
  if (
    cleaned &&
    VED_ALLOWED_MALE_NEURAL_VOICES.has(cleaned) &&
    !FEMALE_NEURAL_VOICE_PATTERN.test(cleaned)
  ) {
    return cleaned;
  }
  return VED_DEFAULT_VOICES[language];
}

export interface VedWebSocketLike {
  binaryType?: string;
  send(data: string | Uint8Array): void;
  close(): void;
  addEventListener(type: string, listener: (event: unknown) => void): void;
}

export type VedWebSocketFactory = (url: string) => VedWebSocketLike;

export interface TranscribeVedAudioOptions {
  audioBytes?: Uint8Array | Buffer;
  audioBase64?: string;
  filename?: string;
  mimeType?: string;
  language?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface SynthesizeVedSpeechOptions {
  text: string;
  language?: VedSpokenLanguage | 'auto' | string;
  voiceOverride?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  wsFactory?: VedWebSocketFactory;
  ttsSynthesizer?: (input: {
    text: string;
    language: VedSpokenLanguage;
    voice: string;
    ssml: string;
  }) => Promise<{ audioBytes: Uint8Array; audioMime?: string } | null>;
  timeoutMs?: number;
}

export interface VedSpeechSynthesisResult {
  ok: boolean;
  provider: 'sarvam' | 'gemini-tts' | 'edge_neural_tts' | 'browser_speech_synthesis_fallback' | 'none';
  fallbackToBrowserTts: boolean;
  language: VedSpokenLanguage;
  voiceName: string;
  voiceUsed: string;
  audioBase64: string | null;
  audioBytes: Uint8Array | null;
  audioMime: string;
  mimeType: string;
  error?: string;
}

function readRuntimeEnv(
  override?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (override) return override;
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function scrubSecretFromError(message: string, secrets: Array<string | undefined>): string {
  let out = String(message || 'tts_error');
  for (const s of secrets) {
    const trimmed = String(s || '').trim();
    if (trimmed.length >= 6) {
      out = out.split(trimmed).join('[REDACTED]');
    }
  }
  return out;
}

export function normalizeVedLanguage(
  hint?: string | null,
): VedSpokenLanguage | null {
  const raw = String(hint || '').trim().toLowerCase();
  if (!raw || raw === 'auto') return null;
  if (
    raw === 'mr' ||
    raw === 'mr-in' ||
    raw === 'marathi' ||
    raw === 'marathinglish' ||
    raw === 'मराठी'
  ) {
    return 'mr-IN';
  }
  if (raw === 'hi' || raw === 'hi-in' || raw === 'hindi' || raw === 'हिंदी' || raw === 'hinglish') {
    return 'hi-IN';
  }
  if (raw === 'en' || raw === 'en-in' || raw === 'en-us' || raw === 'english') {
    return 'en-IN';
  }
  return null;
}

/**
 * Detects Marathi (`mr-IN`), Hindi (`hi-IN`), or Indian English (`en-IN`)
 * from Devanagari or Latin/Marathinglish/Hinglish founder text.
 */
export function detectVedSpokenLanguage(
  text: string,
  hint?: string | null,
): VedSpokenLanguage {
  const explicit = normalizeVedLanguage(hint);
  if (explicit) return explicit;

  const sample = String(text || '').trim();
  if (!sample) return 'en-IN';

  const hasDevanagari = /[\u0900-\u097F]/.test(sample);
  if (hasDevanagari) {
    // Distinct Marathi words, postpositions & verb endings
    const marathiPattern =
      /(काय|झालं|झाले|झाला|आहे|आहेत|नाही|मध्ये|साठी|नवीन|साईट|बनव|बनवा|शोध|शोधा|त्यातल्या|पहिल्या|जणांना|तयार|करा|सांग|सांगा|द्या|मला|आपले|आपल्या|पाठव|पाठवा|हटव|नको|होय|पुण्यात|मुंबईत|दिल्लीमध्ये|पिच|किती)/;
    if (marathiPattern.test(sample)) {
      return 'mr-IN';
    }
    return 'hi-IN';
  }

  const lower = sample.toLowerCase();
  const explicitRomanHindi =
    /\b(aaj kya|kya hua|kya|batao|banao|dhundo|khojo|karo|bhejo|kitne|pehle|haan|hai|hain|hoon|mein|ke liye|hindi)\b/;
  const romanMarathi =
    /\b(aaj kay|kay zhala|kay zal|kay chalay|kay chalu|kay|shodh|banav|sathi|madhye|pahilya|tayar kar|sang|sanga|pathav|pathva|nako|pune madhye|marathi|marathinglish|mi|aahe|ahe|aahes|aahet|yenar|janar|sutti|ghari|nantar|kasa|kashi|kase|mala|tula|tumhi|aapan|aaple|amhi|karaycha|karayche|karto|karte|hota|hoti|hote|zala|zhala|zal|ghetli|ghetla|bolto|bolte|vaajta|vajta|dakhav|thev|udya)\b/;
  const romanMarathiContext =
    /\b(me\s+(aaj|udya|ghari|college|office|free|busy|nahi|yet|jat)|(college|office|ghar|ghari|class|lecture|clinic|shop)\s+la|\d{1,2}(?::\d{2})?\s*la|(?:find|search|send|call|check|update|build|start|stop|open|close|email|lead|leads|pitch|site|website|schedule|approve|draft|report|ring|deploy|run|test)\s+kar|kar\s+na|bol\s+(?:boss|ved|na|mag|kay|re)|^bol\b|aaj\s+(?:nahi|college|sutti|ghari|free|busy)|college\s+(?:nahi|sutti|band|chalu))\b/;
  if (
    romanMarathi.test(lower) ||
    (!explicitRomanHindi.test(lower) && romanMarathiContext.test(lower))
  ) {
    return 'mr-IN';
  }

  const romanHindi =
    /\b(aaj kya|kya hua|batao|banao|dhundo|khojo|karo|bhejo|kitne|pehle|haan|nahi|hai|mein|ke liye|hindi)\b/;
  if (romanHindi.test(lower)) {
    return 'hi-IN';
  }

  return 'en-IN';
}

/**
 * Resolves the legacy Edge Neural TTS voice name. Respects explicit override,
 * `CORPOS_VED_VOICE` env var (for Marathi or matching locale), and Indian Neural defaults.
 */
export function resolveVedVoiceName(
  language: VedSpokenLanguage,
  envOverride?: Record<string, string | undefined>,
  voiceOverride?: string,
): string {
  const direct = String(voiceOverride || '').trim();
  if (direct && /^[a-z]{2}-[A-Z]{2}-[A-Za-z0-9]+Neural$/.test(direct)) {
    return direct;
  }

  const env = readRuntimeEnv(envOverride);
  const envVoice = String(env.CORPOS_VED_VOICE || '').trim();
  if (envVoice && /^[a-z]{2}-[A-Z]{2}-[A-Za-z0-9]+Neural$/.test(envVoice)) {
    if (envVoice.startsWith(`${language}-`) || language === 'mr-IN') {
      return envVoice;
    }
  }

  return VED_DEFAULT_VOICES[language];
}

function escapeXml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Cleans spoken text (strips markdown/URLs/JSON punctuation) and clips cleanly for TTS APIs.
 */
export function cleanTextForSpeech(rawText: string, maxChars = 2400): string {
  return String(rawText || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#]/g, '')
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxChars);
}

export function buildEdgeTtsSsml(
  text: string,
  voiceName: string,
  language: VedSpokenLanguage,
): string {
  const safeText = escapeXml(cleanTextForSpeech(text, 1200));
  return [
    `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${language}'>`,
    `<voice name='${escapeXml(voiceName)}'>`,
    `<prosody pitch='+0Hz' rate='+2%' volume='+0%'>${safeText}</prosody>`,
    `</voice>`,
    `</speak>`,
  ].join('');
}

/**
 * Decodes optional base64 audio and transcribes via Groq Whisper (`whisper-large-v3-turbo`),
 * returning a sanitized transcript with zero leaked secrets.
 */
export async function transcribeVedAudio(
  options: TranscribeVedAudioOptions,
): Promise<VoiceTranscriptionResult> {
  let bytes: Uint8Array | undefined = options.audioBytes;
  if ((!bytes || bytes.byteLength === 0) && options.audioBase64) {
    const cleanedB64 = String(options.audioBase64)
      .replace(/^data:[^;]+;base64,/i, '')
      .trim();
    if (!cleanedB64) {
      return {
        ok: false,
        transcript: '',
        language: null,
        durationSec: null,
        model: 'whisper-large-v3-turbo',
        injectionsStripped: 0,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        error: 'empty_audio_base64',
      };
    }
    const buf = Buffer.from(cleanedB64, 'base64');
    bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }

  const res = await transcribeAudioWithGroqWhisper({
    audioBytes: bytes,
    filename: options.filename || (options.mimeType?.includes('webm') ? 'ved-voice.webm' : 'ved-voice.ogg'),
    mimeType: options.mimeType,
    language:
      options.language && options.language !== 'auto'
        ? options.language.split('-')[0]
        : undefined,
    env: options.env,
    fetchImpl: options.fetchImpl,
    timeoutMs: options.timeoutMs,
  });

  if (!res.ok) return res;
  const sanitized = sanitizeVoiceTranscript(res.transcript);
  return {
    ...res,
    transcript: sanitized.cleanText,
    injectionsStripped: res.injectionsStripped + sanitized.injectionsStripped,
  };
}

/**
 * Extracts raw MP3 payload from a Microsoft Edge TTS binary WebSocket frame.
 */
function extractEdgeBinaryAudioChunk(rawBytes: Uint8Array): Uint8Array | null {
  if (rawBytes.byteLength < 4) return null;
  const headerLen = (rawBytes[0] << 8) | rawBytes[1];
  const headerEnd = 2 + headerLen;
  if (headerLen > 0 && headerEnd <= rawBytes.byteLength) {
    const headerText = Buffer.from(rawBytes.subarray(2, headerEnd)).toString('utf8');
    if (headerText.includes('Path:audio')) {
      return rawBytes.subarray(headerEnd);
    }
  }
  const buf = Buffer.from(rawBytes);
  const marker = Buffer.from('Path:audio\r\n');
  const idx = buf.indexOf(marker);
  if (idx >= 0) {
    return rawBytes.subarray(idx + marker.length);
  }
  return null;
}

async function extractSafeHttpErrorDetail(
  res: Response,
  secrets: string[],
): Promise<string> {
  try {
    let raw = '';
    if (typeof res.text === 'function') {
      raw = await res.text();
    } else if (typeof res.json === 'function') {
      const parsed = await res.json();
      raw = typeof parsed === 'string' ? parsed : JSON.stringify(parsed);
    }
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    let summary = trimmed;
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const nestedErr = obj?.error as Record<string, unknown> | string | undefined;
      if (typeof nestedErr === 'string' && nestedErr.trim()) {
        summary = nestedErr.trim();
      } else if (nestedErr && typeof nestedErr === 'object' && typeof nestedErr.message === 'string') {
        summary = nestedErr.message.trim();
      } else if (typeof obj?.message === 'string' && obj.message.trim()) {
        summary = obj.message.trim();
      } else if (typeof obj?.detail === 'string' && obj.detail.trim()) {
        summary = obj.detail.trim();
      }
    } catch {
      // plain text error body
    }
    const compact = summary.replace(/\s+/g, ' ').trim().slice(0, 180);
    return scrubSecretFromError(compact, secrets);
  } catch {
    return '';
  }
}

async function synthesizeWithSarvamAi(params: {
  text: string;
  language: VedSpokenLanguage;
  apiKey: string;
  speaker: string;
  fetchFn: typeof fetch;
  timeoutMs: number;
}): Promise<{ ok: true; audioBase64: string; audioBytes: Uint8Array; speaker: string } | { ok: false; error: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);
  try {
    const res = await params.fetchFn(VED_SARVAM_TTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'api-subscription-key': params.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: params.text.slice(0, 2400),
        language_code: params.language,
        model: VED_SARVAM_TTS_MODEL,
        speaker: params.speaker,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = await extractSafeHttpErrorDetail(res, [params.apiKey]);
      return {
        ok: false,
        error: detail ? `sarvam_http_${res.status}: ${detail}` : `sarvam_http_${res.status}`,
      };
    }

    const data = (await res.json()) as {
      request_id?: string;
      audios?: unknown[];
    };
    const firstAudio =
      Array.isArray(data?.audios) && typeof data.audios[0] === 'string'
        ? data.audios[0].replace(/^data:[^;]+;base64,/i, '').trim()
        : '';
    if (!firstAudio) {
      return { ok: false, error: 'sarvam_empty_audio' };
    }

    const wavBuf = Buffer.from(firstAudio, 'base64');
    if (wavBuf.byteLength === 0) {
      return { ok: false, error: 'sarvam_invalid_base64' };
    }
    return {
      ok: true,
      audioBase64: wavBuf.toString('base64'),
      audioBytes: new Uint8Array(wavBuf.buffer, wavBuf.byteOffset, wavBuf.byteLength),
      speaker: params.speaker,
    };
  } catch (err) {
    return {
      ok: false,
      error: scrubSecretFromError(
        err instanceof Error ? err.message : 'sarvam_fetch_failed',
        [params.apiKey],
      ),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeWithGeminiNativeTts(params: {
  text: string;
  apiKey: string;
  voiceName: string;
  fetchFn: typeof fetch;
  timeoutMs: number;
}): Promise<{ ok: true; audioBase64: string; audioBytes: Uint8Array; voiceName: string } | { ok: false; error: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);
  try {
    const res = await params.fetchFn(VED_GEMINI_TTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'x-goog-api-key': params.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Speak naturally in a calm, warm Indian male voice without extra commentary: ${params.text.slice(0, 2400)}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: params.voiceName,
              },
            },
          },
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = await extractSafeHttpErrorDetail(res, [params.apiKey]);
      return {
        ok: false,
        error: detail ? `gemini_tts_http_${res.status}: ${detail}` : `gemini_tts_http_${res.status}`,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { data?: string; mimeType?: string };
            inline_data?: { data?: string; mime_type?: string };
          }>;
        };
      }>;
    };

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    let rawAudioB64 = '';
    let returnedMime = '';
    for (const part of parts) {
      const inline = part?.inlineData || part?.inline_data;
      if (inline && typeof inline.data === 'string' && inline.data.trim()) {
        rawAudioB64 = inline.data.replace(/^data:[^;]+;base64,/i, '').trim();
        returnedMime = String(
          (part.inlineData?.mimeType || part.inline_data?.mime_type || ''),
        ).toLowerCase();
        break;
      }
    }

    if (!rawAudioB64) {
      return { ok: false, error: 'gemini_tts_empty_audio' };
    }

    const rawBuf = Buffer.from(rawAudioB64, 'base64');
    if (rawBuf.byteLength === 0) {
      return { ok: false, error: 'gemini_tts_invalid_base64' };
    }

    const alreadyWav =
      returnedMime.includes('audio/wav') ||
      (rawBuf.length >= 12 &&
        rawBuf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        rawBuf.subarray(8, 12).toString('ascii') === 'WAVE');

    const wavBuf = alreadyWav ? rawBuf : pcm24kToWavBuffer(rawBuf);
    return {
      ok: true,
      audioBase64: wavBuf.toString('base64'),
      audioBytes: new Uint8Array(wavBuf.buffer, wavBuf.byteOffset, wavBuf.byteLength),
      voiceName: params.voiceName,
    };
  } catch (err) {
    return {
      ok: false,
      error: scrubSecretFromError(
        err instanceof Error ? err.message : 'gemini_tts_fetch_failed',
        [params.apiKey],
      ),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Synthesizes real human-quality male Marathi/Hindi/English speech (`audio/wav` base64).
 * Waterfall:
 *   1. Custom `ttsSynthesizer` hook (for hermetic unit tests)
 *   2. Tier 1 — Sarvam AI `bulbul:v3` (`shubh`, when `CORPOS_SARVAM_KEY` is configured)
 *   3. Tier 2 — Gemini Native TTS `gemini-2.5-flash-preview-tts` (`Orus`, using existing `CORPOS_GEMINI_KEY`)
 *   4. Explicit `wsFactory` test hook (for hermetic WebSocket unit tests only; never runs broken Edge WSS in prod)
 *   5. Silent clean failure (`ok: false, fallbackToBrowserTts: false`) so robotic browser TTS never plays.
 */
export async function synthesizeVedSpeech(
  options: SynthesizeVedSpeechOptions,
): Promise<VedSpeechSynthesisResult> {
  const env = readRuntimeEnv(options.env);
  const language = detectVedSpokenLanguage(options.text, options.language);
  const resolvedVoice = resolveVedVoiceName(language, env, options.voiceOverride);
  const legacyMaleVoice = enforceMaleVedVoice(resolvedVoice, language);
  const sarvamKey = String(env.CORPOS_SARVAM_KEY || '').trim();
  const geminiKeyPrimary = String(env.CORPOS_GEMINI_KEY || '').trim();
  const geminiKeyAlias = String(env.CORPOS_GEMINI_API_KEY || '').trim();
  const geminiKey = geminiKeyPrimary || geminiKeyAlias;
  const secretsToScrub = [sarvamKey, geminiKeyPrimary, geminiKeyAlias].filter(Boolean);
  const sarvamSpeaker = resolveSarvamSpeaker(env);
  const geminiVoice = resolveGeminiTtsVoice(env, options.voiceOverride);
  const spoken = cleanTextForSpeech(options.text, 2400);
  const timeoutMs = Math.max(1500, Math.min(25000, options.timeoutMs ?? 15000));

  const silentFailure = (error?: string, voiceName = geminiVoice): VedSpeechSynthesisResult => ({
    ok: false,
    provider: 'none',
    fallbackToBrowserTts: false,
    language,
    voiceName,
    voiceUsed: voiceName,
    audioBase64: null,
    audioBytes: null,
    audioMime: 'audio/wav',
    mimeType: 'audio/wav',
    error: error ? scrubSecretFromError(error, secretsToScrub) : undefined,
  });

  if (!spoken) {
    return silentFailure('empty_speech_text');
  }

  const ssml = buildEdgeTtsSsml(spoken, legacyMaleVoice, language);

  // 1. Custom injected synthesizer (for hermetic unit tests or local override)
  if (typeof options.ttsSynthesizer === 'function') {
    try {
      const custom = await options.ttsSynthesizer({
        text: spoken,
        language,
        voice: legacyMaleVoice,
        ssml,
      });
      if (custom && custom.audioBytes && custom.audioBytes.byteLength > 0) {
        const mime = custom.audioMime || 'audio/mpeg';
        return {
          ok: true,
          provider: 'edge_neural_tts',
          fallbackToBrowserTts: false,
          language,
          voiceName: legacyMaleVoice,
          voiceUsed: legacyMaleVoice,
          audioBytes: custom.audioBytes,
          audioBase64: Buffer.from(custom.audioBytes).toString('base64'),
          audioMime: mime,
          mimeType: mime,
        };
      }
      return silentFailure('custom_tts_returned_empty', legacyMaleVoice);
    } catch (err) {
      return silentFailure(
        err instanceof Error ? err.message : 'custom_tts_error',
        legacyMaleVoice,
      );
    }
  }

  const isHermeticEnv =
    env.CORPOS_HERMETIC_TEST === '1' ||
    (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1');
  const allowFetch = typeof options.fetchImpl === 'function' || !isHermeticEnv;
  const fetchFn: typeof fetch | null =
    typeof options.fetchImpl === 'function'
      ? options.fetchImpl
      : typeof globalThis.fetch === 'function'
        ? globalThis.fetch.bind(globalThis)
        : null;

  const waterfallErrors: string[] = [];

  // 2. Tier 1 — Sarvam AI `bulbul:v3` (when CORPOS_SARVAM_KEY is set)
  if (sarvamKey && allowFetch && fetchFn) {
    const sarvamRes = await synthesizeWithSarvamAi({
      text: spoken,
      language,
      apiKey: sarvamKey,
      speaker: sarvamSpeaker,
      fetchFn,
      timeoutMs,
    });
    if (sarvamRes.ok) {
      return {
        ok: true,
        provider: 'sarvam',
        fallbackToBrowserTts: false,
        language,
        voiceName: sarvamRes.speaker,
        voiceUsed: sarvamRes.speaker,
        audioBase64: sarvamRes.audioBase64,
        audioBytes: sarvamRes.audioBytes,
        audioMime: 'audio/wav',
        mimeType: 'audio/wav',
      };
    }
    waterfallErrors.push(sarvamRes.error);
  }

  // 3. Tier 2 — Gemini Native TTS `gemini-2.5-flash-preview-tts` (existing CORPOS_GEMINI_KEY)
  if (geminiKey && allowFetch && fetchFn) {
    const geminiRes = await synthesizeWithGeminiNativeTts({
      text: spoken,
      apiKey: geminiKey,
      voiceName: geminiVoice,
      fetchFn,
      timeoutMs,
    });
    if (geminiRes.ok) {
      return {
        ok: true,
        provider: 'gemini-tts',
        fallbackToBrowserTts: false,
        language,
        voiceName: geminiRes.voiceName,
        voiceUsed: geminiRes.voiceName,
        audioBase64: geminiRes.audioBase64,
        audioBytes: geminiRes.audioBytes,
        audioMime: 'audio/wav',
        mimeType: 'audio/wav',
      };
    }
    waterfallErrors.push(geminiRes.error);
  }

  // 4. Legacy WebSocket test hook (ONLY when wsFactory is explicitly injected by unit tests)
  if (typeof options.wsFactory === 'function') {
    const createWs = options.wsFactory;
    const legacyFallback = (error?: string): VedSpeechSynthesisResult => ({
      ok: false,
      provider: 'browser_speech_synthesis_fallback',
      fallbackToBrowserTts: true,
      language,
      voiceName: legacyMaleVoice,
      voiceUsed: legacyMaleVoice,
      audioBase64: null,
      audioBytes: null,
      audioMime: 'audio/mpeg',
      mimeType: 'audio/mpeg',
      error,
    });

    const requestId = crypto.randomBytes(16).toString('hex');
    const connectionId = crypto.randomBytes(16).toString('hex');
    const secMsGec = generateEdgeTtsSecMsGec();
    const url =
      `${EDGE_TTS_WSS_BASE}?TrustedClientToken=${EDGE_TTS_TRUSTED_CLIENT_TOKEN}` +
      `&Sec-MS-GEC=${secMsGec}` +
      `&Sec-MS-GEC-Version=${EDGE_TTS_SEC_MS_GEC_VERSION}` +
      `&ConnectionId=${connectionId}`;

    return new Promise<VedSpeechSynthesisResult>((resolve) => {
      let settled = false;
      const chunks: Uint8Array[] = [];
      let ws: VedWebSocketLike | null = null;

      const finish = (result: VedSpeechSynthesisResult) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try {
          ws?.close();
        } catch {
          // ignore close errors
        }
        resolve(result);
      };

      const timer = setTimeout(() => {
        finish(legacyFallback('edge_tts_timeout'));
      }, timeoutMs);

      try {
        ws = createWs(url);
        ws.binaryType = 'arraybuffer';
      } catch (err) {
        finish(legacyFallback(err instanceof Error ? err.message : 'edge_tts_ws_init_error'));
        return;
      }

      ws.addEventListener('open', () => {
        try {
          const ts = new Date().toUTCString();
          const configFrame =
            `X-Timestamp:${ts}\r\n` +
            `Content-Type:application/json; charset=utf-8\r\n` +
            `Path:speech.config\r\n\r\n` +
            JSON.stringify({
              context: {
                synthesis: {
                  audio: {
                    metadataoptions: {
                      sentenceBoundaryEnabled: 'false',
                      wordBoundaryEnabled: 'false',
                    },
                    outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
                  },
                },
              },
            });
          ws!.send(configFrame);

          const ssmlFrame =
            `X-RequestId:${requestId}\r\n` +
            `Content-Type:application/ssml+xml\r\n` +
            `X-Timestamp:${ts}Z\r\n` +
            `Path:ssml\r\n\r\n` +
            ssml;
          ws!.send(ssmlFrame);
        } catch (err) {
          finish(legacyFallback(err instanceof Error ? err.message : 'edge_tts_send_error'));
        }
      });

      ws.addEventListener('message', (event: unknown) => {
        const data = (event as { data?: unknown })?.data;
        if (typeof data === 'string') {
          if (data.includes('Path:turn.end')) {
            const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
            if (totalLen === 0) {
              finish(legacyFallback('edge_tts_empty_audio'));
              return;
            }
            const combined = new Uint8Array(totalLen);
            let offset = 0;
            for (const chunk of chunks) {
              combined.set(chunk, offset);
              offset += chunk.byteLength;
            }
            finish({
              ok: true,
              provider: 'edge_neural_tts',
              fallbackToBrowserTts: false,
              language,
              voiceName: legacyMaleVoice,
              voiceUsed: legacyMaleVoice,
              audioBytes: combined,
              audioBase64: Buffer.from(combined).toString('base64'),
              audioMime: 'audio/mpeg',
              mimeType: 'audio/mpeg',
            });
          }
          return;
        }

        if (data instanceof ArrayBuffer) {
          const audio = extractEdgeBinaryAudioChunk(new Uint8Array(data));
          if (audio && audio.byteLength > 0) chunks.push(audio);
        } else if (ArrayBuffer.isView(data)) {
          const view = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
          const audio = extractEdgeBinaryAudioChunk(view);
          if (audio && audio.byteLength > 0) chunks.push(audio);
        }
      });

      ws.addEventListener('error', () => {
        finish(legacyFallback('edge_tts_ws_error'));
      });

      ws.addEventListener('close', () => {
        if (!settled) {
          const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
          if (totalLen > 0) {
            const combined = new Uint8Array(totalLen);
            let offset = 0;
            for (const chunk of chunks) {
              combined.set(chunk, offset);
              offset += chunk.byteLength;
            }
            finish({
              ok: true,
              provider: 'edge_neural_tts',
              fallbackToBrowserTts: false,
              language,
              voiceName: legacyMaleVoice,
              voiceUsed: legacyMaleVoice,
              audioBytes: combined,
              audioBase64: Buffer.from(combined).toString('base64'),
              audioMime: 'audio/mpeg',
              mimeType: 'audio/mpeg',
            });
          } else {
            finish(legacyFallback('edge_tts_closed_without_audio'));
          }
        }
      });
    });
  }

  // 5. No TTS provider succeeded or configured (hermetic / offline / missing keys) -> silent clean response
  if (isHermeticEnv && !options.fetchImpl) {
    return silentFailure('hermetic_offline_no_tts');
  }
  const finalError =
    waterfallErrors.length > 0
      ? waterfallErrors.join('; ')
      : 'no_tts_provider_configured (set CORPOS_SARVAM_KEY or CORPOS_GEMINI_KEY / CORPOS_GEMINI_API_KEY)';
  const failure = silentFailure(finalError);
  if (!isHermeticEnv && failure.error) {
    console.error(`[ved-tts] audio unavailable (lang=${language}): ${failure.error}`);
  }
  return failure;
}
