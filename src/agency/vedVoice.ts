/**
 * CorpOS Part 22 — Natural Indian Neural Voice Engine (`src/agency/vedVoice.ts`)
 *
 * Pure Node.js ESM built-ins (ZERO external npm dependencies, ₹0/month):
 *   - STT: Reuses Groq Whisper (`whisper-large-v3-turbo`) via `voiceToBrief.ts`
 *          with prompt-injection sanitization & secret redaction.
 *   - TTS: Primary Microsoft Edge Neural TTS over native Node.js WebSocket
 *          with natural Indian voices:
 *            - Marathi:        mr-IN-ManoharNeural (overridable via CORPOS_VED_VOICE)
 *            - Hindi:          hi-IN-MadhurNeural
 *            - Indian English: en-IN-PrabhatNeural
 *          Gracefully falls back to browser `window.speechSynthesis` metadata
 *          whenever offline, hermetic, or Edge TTS is unreachable.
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

const FEMALE_NEURAL_VOICE_PATTERN =
  /(aarohi|swara|neerja|kavya|ananya|heera|kalpana|shruti|sapna|sobhana|pallavi|tanishaa|female|zira|aria|jenny|sonia|natasha|samantha)/i;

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
 * Strictly enforces male-only Indian neural voices for Ved synthesis
 * (mr-IN-ManoharNeural, hi-IN-MadhurNeural, en-IN-PrabhatNeural).
 * Rejects any female or non-male voice override so Ved NEVER speaks with a female voice.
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
  provider: 'edge_neural_tts' | 'browser_speech_synthesis_fallback';
  fallbackToBrowserTts: boolean;
  language: VedSpokenLanguage;
  voiceUsed: string;
  audioBase64: string | null;
  audioBytes: Uint8Array | null;
  audioMime: string;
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

export function normalizeVedLanguage(
  hint?: string | null,
): VedSpokenLanguage | null {
  const raw = String(hint || '').trim().toLowerCase();
  if (!raw || raw === 'auto') return null;
  if (raw === 'mr' || raw === 'mr-in' || raw === 'marathi' || raw === 'मराठी') {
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
 * from Devanagari or Latin/Hinglish founder text.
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
  const romanMarathi =
    /\b(aaj kay|kay zhala|kay zal|shodh|banav|sathi|madhye|pahilya|tayar kar|sang|pathav|nako|pune madhye|marathi)\b/;
  if (romanMarathi.test(lower)) {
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
 * Resolves the Edge Neural TTS voice name. Respects explicit override,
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
 * Cleans spoken text (strips markdown/URLs/JSON punctuation) and wraps in Edge SSML.
 */
export function cleanTextForSpeech(rawText: string): string {
  return String(rawText || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#]/g, '')
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

export function buildEdgeTtsSsml(
  text: string,
  voiceName: string,
  language: VedSpokenLanguage,
): string {
  const safeText = escapeXml(cleanTextForSpeech(text));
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
  // Edge TTS binary frames start with a 2-byte big-endian header length
  const headerLen = (rawBytes[0] << 8) | rawBytes[1];
  const headerEnd = 2 + headerLen;
  if (headerLen > 0 && headerEnd <= rawBytes.byteLength) {
    const headerText = Buffer.from(rawBytes.subarray(2, headerEnd)).toString('utf8');
    if (headerText.includes('Path:audio')) {
      return rawBytes.subarray(headerEnd);
    }
  }
  // Fallback marker scan for "Path:audio\r\n"
  const buf = Buffer.from(rawBytes);
  const marker = Buffer.from('Path:audio\r\n');
  const idx = buf.indexOf(marker);
  if (idx >= 0) {
    return rawBytes.subarray(idx + marker.length);
  }
  return null;
}

/**
 * Synthesizes natural Indian Neural speech (MP3) using Microsoft Edge Neural TTS
 * (pure Node.js built-in WebSocket, ₹0/month, zero external npm dependencies).
 * Falls back cleanly to browser SpeechSynthesis when offline, hermetic, or unreachable.
 */
export async function synthesizeVedSpeech(
  options: SynthesizeVedSpeechOptions,
): Promise<VedSpeechSynthesisResult> {
  const env = readRuntimeEnv(options.env);
  const language = detectVedSpokenLanguage(options.text, options.language);
  // Strictly enforce male-only Indian neural voices (Manohar / Madhur / Prabhat)
  const resolvedVoice = resolveVedVoiceName(language, env, options.voiceOverride);
  const voiceUsed = enforceMaleVedVoice(resolvedVoice, language);
  const spoken = cleanTextForSpeech(options.text);

  const fallback = (error?: string): VedSpeechSynthesisResult => ({
    ok: false,
    provider: 'browser_speech_synthesis_fallback',
    fallbackToBrowserTts: true,
    language,
    voiceUsed,
    audioBase64: null,
    audioBytes: null,
    audioMime: 'audio/mpeg',
    error,
  });

  if (!spoken) {
    return fallback('empty_speech_text');
  }

  const ssml = buildEdgeTtsSsml(spoken, voiceUsed, language);

  // 1. Custom injected synthesizer (for hermetic unit tests or local override)
  if (typeof options.ttsSynthesizer === 'function') {
    try {
      const custom = await options.ttsSynthesizer({
        text: spoken,
        language,
        voice: voiceUsed,
        ssml,
      });
      if (custom && custom.audioBytes && custom.audioBytes.byteLength > 0) {
        return {
          ok: true,
          provider: 'edge_neural_tts',
          fallbackToBrowserTts: false,
          language,
          voiceUsed,
          audioBytes: custom.audioBytes,
          audioBase64: Buffer.from(custom.audioBytes).toString('base64'),
          audioMime: custom.audioMime || 'audio/mpeg',
        };
      }
      return fallback('custom_tts_returned_empty');
    } catch (err) {
      return fallback(err instanceof Error ? err.message : 'custom_tts_error');
    }
  }

  // 2. Hermetic mode safeguard (no live network sockets unless wsFactory is explicitly injected)
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    typeof options.wsFactory !== 'function';
  if (isHermetic) {
    return fallback('hermetic_offline_fallback');
  }

  const WebSocketCtor = (globalThis as unknown as { WebSocket?: new (url: string) => VedWebSocketLike }).WebSocket;
  const createWs: VedWebSocketFactory | null =
    typeof options.wsFactory === 'function'
      ? options.wsFactory
      : typeof WebSocketCtor === 'function'
        ? (url: string) => new WebSocketCtor(url)
        : null;

  if (!createWs) {
    return fallback('websocket_unavailable');
  }

  const requestId = crypto.randomBytes(16).toString('hex');
  const connectionId = crypto.randomBytes(16).toString('hex');
  const secMsGec = generateEdgeTtsSecMsGec();
  const url =
    `${EDGE_TTS_WSS_BASE}?TrustedClientToken=${EDGE_TTS_TRUSTED_CLIENT_TOKEN}` +
    `&Sec-MS-GEC=${secMsGec}` +
    `&Sec-MS-GEC-Version=${EDGE_TTS_SEC_MS_GEC_VERSION}` +
    `&ConnectionId=${connectionId}`;
  const timeoutMs = Math.max(1500, Math.min(20000, options.timeoutMs ?? 8000));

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
      finish(fallback('edge_tts_timeout'));
    }, timeoutMs);

    try {
      ws = createWs(url);
      ws.binaryType = 'arraybuffer';
    } catch (err) {
      finish(fallback(err instanceof Error ? err.message : 'edge_tts_ws_init_error'));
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
        finish(fallback(err instanceof Error ? err.message : 'edge_tts_send_error'));
      }
    });

    ws.addEventListener('message', (event: unknown) => {
      const data = (event as { data?: unknown })?.data;
      if (typeof data === 'string') {
        if (data.includes('Path:turn.end')) {
          const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
          if (totalLen === 0) {
            finish(fallback('edge_tts_empty_audio'));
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
            voiceUsed,
            audioBytes: combined,
            audioBase64: Buffer.from(combined).toString('base64'),
            audioMime: 'audio/mpeg',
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
      finish(fallback('edge_tts_ws_error'));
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
            voiceUsed,
            audioBytes: combined,
            audioBase64: Buffer.from(combined).toString('base64'),
            audioMime: 'audio/mpeg',
          });
        } else {
          finish(fallback('edge_tts_closed_without_audio'));
        }
      }
    });
  });
}
