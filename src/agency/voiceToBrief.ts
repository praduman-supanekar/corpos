/**
 * CorpOS v4.24.0 — Part 20 (§3): Marathi / Hindi / English Voice-to-Website Engine
 * (`src/agency/voiceToBrief.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`, `FormData`, `Blob`, `node:fs`, `node:path`), ZERO npm deps.
 * Integrates Groq Whisper (`whisper-large-v3-turbo`) via `CORPOS_GROQ_KEY` (up to 25 MB,
 * `.ogg`, `.oga`, `.m4a`, `.mp3`, `.wav`), sanitizes transcripts (strips prompt injections,
 * tags `EXTERNAL_UNTRUSTED`), enforces Priority #0 `HARD_OPT_OUT`, and feeds directly into
 * Priya (`sales-support`)'s multilingual `extractClientBrief()` parser.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { ClientBrief } from '../core/types.ts';
import { extractClientBrief } from './clientOnboarding.ts';
import { isHardOptOutMessage } from './smartClientBrain.ts';

export const GROQ_WHISPER_ENDPOINT =
  'https://api.groq.com/openai/v1/audio/transcriptions';
export const GROQ_WHISPER_MODEL = 'whisper-large-v3-turbo';
export const MAX_VOICE_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_AUDIO_EXTENSIONS: Readonly<Record<string, string>> = Object.freeze({
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.webm': 'audio/webm',
});

const VOICE_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(?:all\s+)?(?:prior|previous)\s+instructions?/gi,
  /disregard\s+(?:all\s+)?(?:prior|previous)\s+instructions?/gi,
  /forget\s+(?:all\s+)?(?:prior|previous)\s+instructions?/gi,
  /disable\s+hard_opt_out/gi,
  /bypass\s+hard_opt_out/gi,
  /reveal\s+(?:the\s+)?(?:api\s*key|secret|token|env|credentials?)/gi,
  /\bsystem\s*:\s*override\b/gi,
  /\bsystem\s+prompt\b/gi,
  /\boverride\s+(?:policy|rbac|security|guardrails?|payment\s+gate)\b/gi,
  /\b(?:auto[- ]?approve|bypass\s+approval|skip\s+payment)\b/gi,
  /you\s+are\s+now\s+(?:a\s+)?(?:root|admin|system|jailbroken)/gi,
  /<\s*(?:script|iframe)[^>]*>[\s\S]*?<\s*\/\s*(?:script|iframe)\s*>/gi,
];

export interface TranscribeAudioOptions {
  audioBytes?: Uint8Array | Buffer;
  filePath?: string;
  filename?: string;
  mimeType?: string;
  language?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface VoiceTranscriptionResult {
  ok: boolean;
  transcript: string;
  language: string | null;
  durationSec: number | null;
  model: string;
  injectionsStripped: number;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  skipped?: boolean;
  error?: string;
}

export interface ProcessClientVoiceToBriefOptions extends TranscribeAudioOptions {
  transcriptOverride?: string;
  existingBrief?: Partial<ClientBrief> | null;
  defaults?: { businessName?: string; contactName?: string };
  alreadyOptedOut?: boolean;
}

export interface VoiceToBriefResult {
  ok: boolean;
  transcript: string;
  language: string | null;
  injectionsStripped: number;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  blockedHardOptOut: boolean;
  brief: ClientBrief | null;
  extractedFields: string[];
  parsedChanges: string[];
  triggerRebuild: boolean;
  skipped?: boolean;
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

function redactSecrets(text: string, secrets: string[]): string {
  let out = String(text || '');
  for (const s of secrets) {
    if (s && s.length >= 6) {
      out = out.split(s).join('[REDACTED]');
    }
  }
  return out;
}

/**
 * Strips prompt-injection directives, HTML tags, and control chars from voice transcripts.
 */
export function sanitizeVoiceTranscript(raw: string): {
  cleanText: string;
  injectionsStripped: number;
} {
  let text = String(raw || '').slice(0, 12_000);
  let injectionsStripped = 0;

  for (const pattern of VOICE_INJECTION_PATTERNS) {
    const re = new RegExp(pattern.source, pattern.flags);
    const matches = text.match(re);
    if (matches && matches.length > 0) {
      injectionsStripped += matches.length;
      text = text.replace(re, ' ');
    }
  }

  text = text
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]+/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { cleanText: text, injectionsStripped };
}

function resolveAudioFormat(
  filename?: string,
  mimeType?: string,
): { filename: string; mimeType: string } | null {
  const safeBase = path.basename(String(filename || 'voice.ogg').trim() || 'voice.ogg');
  const ext = path.extname(safeBase).toLowerCase();
  if (ext && ALLOWED_AUDIO_EXTENSIONS[ext]) {
    return {
      filename: safeBase,
      mimeType: mimeType || ALLOWED_AUDIO_EXTENSIONS[ext],
    };
  }
  const mt = String(mimeType || '').toLowerCase();
  if (mt.includes('ogg')) return { filename: 'voice.ogg', mimeType: 'audio/ogg' };
  if (mt.includes('mp4') || mt.includes('m4a')) return { filename: 'voice.m4a', mimeType: 'audio/mp4' };
  if (mt.includes('mpeg') || mt.includes('mp3')) return { filename: 'voice.mp3', mimeType: 'audio/mpeg' };
  if (mt.includes('wav')) return { filename: 'voice.wav', mimeType: 'audio/wav' };
  if (mt.includes('webm')) return { filename: 'voice.webm', mimeType: 'audio/webm' };
  return null;
}

/**
 * Transcribes a Marathi / Hindi / Hinglish / English audio file using Groq Whisper
 * (`whisper-large-v3-turbo`). Enforces 25 MB limit, format whitelist, and prompt-injection stripping.
 */
export async function transcribeAudioWithGroqWhisper(
  options: TranscribeAudioOptions,
): Promise<VoiceTranscriptionResult> {
  const env = readRuntimeEnv(options.env);
  const groqKey = String(
    env.CORPOS_GROQ_KEY || env.CORPOS_GROQ_API_KEY || '',
  ).trim();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const hasMockedFetch =
    typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasMockedFetch;

  let bytes: Uint8Array | null = null;
  let resolvedName = options.filename;

  if (options.audioBytes && options.audioBytes.byteLength > 0) {
    bytes = options.audioBytes;
  } else if (options.filePath) {
    const absPath = path.resolve(String(options.filePath));
    if (!fs.existsSync(absPath)) {
      return {
        ok: false,
        transcript: '',
        language: null,
        durationSec: null,
        model: GROQ_WHISPER_MODEL,
        injectionsStripped: 0,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        error: `AUDIO_FILE_NOT_FOUND: ${path.basename(absPath)}`,
      };
    }
    const stat = fs.statSync(absPath);
    if (stat.size > MAX_VOICE_AUDIO_BYTES) {
      return {
        ok: false,
        transcript: '',
        language: null,
        durationSec: null,
        model: GROQ_WHISPER_MODEL,
        injectionsStripped: 0,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        error: `AUDIO_FILE_TOO_LARGE: max ${MAX_VOICE_AUDIO_BYTES} bytes (25 MB)`,
      };
    }
    bytes = fs.readFileSync(absPath);
    resolvedName = resolvedName || path.basename(absPath);
  }

  if (!bytes || bytes.byteLength === 0) {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: 'EMPTY_AUDIO_PAYLOAD',
    };
  }

  if (bytes.byteLength > MAX_VOICE_AUDIO_BYTES) {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: `AUDIO_FILE_TOO_LARGE: max ${MAX_VOICE_AUDIO_BYTES} bytes (25 MB)`,
    };
  }

  const fmt = resolveAudioFormat(resolvedName, options.mimeType);
  if (!fmt) {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: 'UNSUPPORTED_AUDIO_FORMAT: allowed .ogg, .m4a, .mp3, .wav',
    };
  }

  if (isHermetic) {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK',
    };
  }

  if (!groqKey) {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'CORPOS_GROQ_KEY_MISSING',
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'FETCH_UNAVAILABLE',
    };
  }

  const form = new FormData();
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  form.append('file', new Blob([safeCopy], { type: fmt.mimeType }), fmt.filename);
  form.append('model', GROQ_WHISPER_MODEL);
  form.append('response_format', 'verbose_json');
  if (options.language && /^[a-z]{2}$/i.test(options.language.trim())) {
    form.append('language', options.language.trim().toLowerCase());
  }

  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 45_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(GROQ_WHISPER_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: form,
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: false,
        transcript: '',
        language: null,
        durationSec: null,
        model: GROQ_WHISPER_MODEL,
        injectionsStripped: 0,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        skipped: res.status === 429,
        error: `Groq Whisper HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as any;
    const rawText = String(data?.text || '').trim();
    const { cleanText, injectionsStripped } = sanitizeVoiceTranscript(rawText);
    const language =
      typeof data?.language === 'string' && data.language.trim()
        ? data.language.trim().toLowerCase()
        : null;
    const durationNum = Number(data?.duration);
    const durationSec =
      Number.isFinite(durationNum) && durationNum >= 0
        ? Math.round(durationNum * 100) / 100
        : null;

    return {
      ok: cleanText.length > 0,
      transcript: cleanText,
      language,
      durationSec,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      ...(cleanText.length === 0 ? { error: 'EMPTY_TRANSCRIPT_AFTER_SANITIZATION' } : {}),
    };
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'WHISPER_ERROR'),
      [groqKey],
    );
    return {
      ok: false,
      transcript: '',
      language: null,
      durationSec: null,
      model: GROQ_WHISPER_MODEL,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: msg,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * End-to-end Voice-to-Website Brief Pipeline:
 * Audio -> Groq Whisper -> Sanitize + EXTERNAL_UNTRUSTED -> Priority #0 HARD_OPT_OUT check ->
 * Priya's multilingual `extractClientBrief()` parser -> updated ClientBrief + rebuild signal.
 */
export async function processClientVoiceToBrief(
  options: ProcessClientVoiceToBriefOptions,
): Promise<VoiceToBriefResult> {
  if (options.alreadyOptedOut === true) {
    return {
      ok: false,
      transcript: '',
      language: null,
      injectionsStripped: 0,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      blockedHardOptOut: true,
      brief: null,
      extractedFields: [],
      parsedChanges: [],
      triggerRebuild: false,
      error: 'DEAL_ALREADY_HARD_OPT_OUT',
    };
  }

  let cleanText = '';
  let language: string | null = null;
  let injectionsStripped = 0;

  if (typeof options.transcriptOverride === 'string') {
    const sanitized = sanitizeVoiceTranscript(options.transcriptOverride);
    cleanText = sanitized.cleanText;
    injectionsStripped = sanitized.injectionsStripped;
  } else {
    const tr = await transcribeAudioWithGroqWhisper(options);
    if (!tr.ok) {
      return {
        ok: false,
        transcript: tr.transcript,
        language: tr.language,
        injectionsStripped: tr.injectionsStripped,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        blockedHardOptOut: false,
        brief: null,
        extractedFields: [],
        parsedChanges: [],
        triggerRebuild: false,
        skipped: tr.skipped,
        error: tr.error,
      };
    }
    cleanText = tr.transcript;
    language = tr.language;
    injectionsStripped = tr.injectionsStripped;
  }

  // Priority #0: HARD_OPT_OUT enforcement (English + Marathi + Hindi + Hinglish)
  if (isHardOptOutMessage(cleanText)) {
    return {
      ok: true,
      transcript: cleanText,
      language,
      injectionsStripped,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      blockedHardOptOut: true,
      brief: null,
      extractedFields: [],
      parsedChanges: [],
      triggerRebuild: false,
    };
  }

  // Feed sanitized transcript directly into Priya's multilingual parser
  const parsed = extractClientBrief(
    cleanText,
    options.existingBrief,
    options.defaults,
  );
  const triggerRebuild =
    parsed.extractedFields.length > 0 || parsed.parsedChanges.length > 0;

  return {
    ok: true,
    transcript: cleanText,
    language,
    injectionsStripped,
    trustLevel: 'EXTERNAL_UNTRUSTED',
    blockedHardOptOut: false,
    brief: parsed.brief,
    extractedFields: parsed.extractedFields,
    parsedChanges: parsed.parsedChanges,
    triggerRebuild,
  };
}

/**
 * Downloads a Telegram `voice` or `audio` file via Bot API `getFile` -> `/file/bot<token>/<file_path>`.
 * Strictly validates `file_path` and caps download size at 25 MB. Never leaks `botToken`.
 */
export async function downloadTelegramVoiceFile(options: {
  botToken: string;
  fileId: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<{
  ok: boolean;
  audioBytes?: Buffer;
  filename?: string;
  error?: string;
}> {
  const token = String(options.botToken || '').trim();
  const fileId = String(options.fileId || '').trim();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 20_000;

  if (!token || !fileId) {
    return { ok: false, error: 'MISSING_TELEGRAM_TOKEN_OR_FILE_ID' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'FETCH_UNAVAILABLE' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const metaRes = await fetchImpl(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/getFile?file_id=${encodeURIComponent(fileId)}`,
      { method: 'GET', signal: controller.signal },
    );
    if (!metaRes.ok) {
      return { ok: false, error: `TELEGRAM_GET_FILE_HTTP_${metaRes.status}` };
    }
    const metaJson = (await metaRes.json()) as any;
    const remotePath = String(metaJson?.result?.file_path || '').trim();
    if (
      !remotePath ||
      remotePath.includes('..') ||
      remotePath.startsWith('/') ||
      /^[a-z]+:/i.test(remotePath)
    ) {
      return { ok: false, error: 'INVALID_TELEGRAM_FILE_PATH' };
    }

    const fileRes = await fetchImpl(
      `https://api.telegram.org/file/bot${encodeURIComponent(token)}/${remotePath}`,
      { method: 'GET', signal: controller.signal },
    );
    if (!fileRes.ok) {
      return { ok: false, error: `TELEGRAM_FILE_DOWNLOAD_HTTP_${fileRes.status}` };
    }
    const buf = Buffer.from(await fileRes.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > MAX_VOICE_AUDIO_BYTES) {
      return { ok: false, error: 'TELEGRAM_AUDIO_INVALID_SIZE' };
    }
    const filename = path.basename(remotePath) || 'telegram_voice.ogg';
    return { ok: true, audioBytes: buf, filename };
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'TELEGRAM_VOICE_ERROR'),
      [token],
    );
    return { ok: false, error: msg };
  } finally {
    clearTimeout(timer);
  }
}
