/**
 * CorpOS — Ved Gemini Live API Real-Time Voice Engine (Jarvis Mode)
 * Bidirectional 16kHz PCM audio-in / 24kHz PCM audio-out over WebSocket
 * with native barge-in interruption, echo cancellation, and live captions.
 */

export const VED_GEMINI_LIVE_KEY_STORAGE = 'corpos_gemini_live_key';
export const VED_GEMINI_LIVE_MODE_STORAGE = 'corpos_ved_gemini_live_mode';


const VED_LIVE_TOOLS = [
  {
    name: 'send_owner_telegram',
    description: 'Send a message, simple Marathinglish daily work summary, pass/fail task list, agency health, or CRM client list directly to Boss on Telegram. ALWAYS call this whenever Boss asks for pass/fail tasks, today summary, status, or to message Telegram/Aarav.',
    parameters: {
      type: 'OBJECT',
      properties: {
        message: { type: 'STRING', description: 'Actual content/details to send to Boss on Telegram (never just a confirmation sentence like I sent the list)' },
        includeCrmSummary: { type: 'BOOLEAN', description: 'Set true to attach the full live SQLite CRM leads & deals list' },
        includeAgencyStatus: { type: 'BOOLEAN', description: 'Set true to attach live CorpOS agency status, health, agents, demos & git commit' },
        query: { type: 'STRING', description: 'Optional client name filter for CRM summary' },
      },
      required: ['message'],
    },
  },
  {
    name: 'delegate_to_aarav',
    description: 'Delegate any Founder task or instruction through Aarav (CEO Agent) to the 12 CorpOS departments (Sales, Marketing, Ops, Design, Engineering). Never edits code directly.',
    parameters: {
      type: 'OBJECT',
      properties: {
        instruction: { type: 'STRING', description: 'Clear instruction from Boss for Aarav CEO to execute' },
        department: { type: 'STRING', description: 'Target department (e.g. sales, ops, design, engineering, marketing)' },
      },
      required: ['instruction'],
    },
  },
  {
    name: 'get_crm_clients',
    description: 'Query live SQLite CRM database for exact client/lead counts, names, and deal stages.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Optional search filter by client name or status' },
      },
    },
  },
  {
    name: 'draft_email_for_approval',
    description: 'Create an email draft for a client or for Boss and send it to Boss Telegram for 1-click review/approval.',
    parameters: {
      type: 'OBJECT',
      properties: {
        to: { type: 'STRING', description: 'Recipient email address' },
        subject: { type: 'STRING', description: 'Email subject line' },
        body: { type: 'STRING', description: 'Email body text' },
      },
      required: ['subject', 'body'],
    },
  },
  {
    name: 'get_agency_status',
    description: 'Check live CorpOS agency health: active agents, demos count, CRM totals, and latest git commit.',
    parameters: { type: 'OBJECT', properties: {} },
  },
  {
    name: 'save_founder_reminder',
    description: 'Save a reminder, task note, or Boss availability schedule update and confirm on Telegram.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING', description: 'What to remember or schedule' },
        when: { type: 'STRING', description: 'Time or date (e.g. today 7pm, tomorrow morning)' },
        mode: { type: 'STRING', description: 'REMINDER, HOLIDAY_FREE, NORMAL_COLLEGE, or BUSY_QUIET' },
      },
      required: ['title'],
    },
  },
];

const LIVE_MODELS = [
  'models/gemini-2.5-flash-native-audio-preview-12-2025',
  'models/gemini-3.1-flash-live-preview',
];

export interface VedLiveCallbacks {
  onStatus: (phase: 'idle' | 'listening' | 'thinking' | 'speaking', label: string) => void;
  onUserTranscript: (text: string) => void;
  onModelTranscript: (text: string, isFinal: boolean) => void;
  onAudioLevel: (level: number) => void;
  onError: (message: string) => void;
  onClose: () => void;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToInt16(b64: string): Int16Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

function downsampleTo16kInt16(input: Float32Array, inputRate: number): Int16Array {
  const targetRate = 16000;
  if (inputRate <= targetRate) {
    const out = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputRate / targetRate;
  const outLen = Math.floor(input.length / ratio);
  const out = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    const avg = sum / Math.max(1, end - start);
    const s = Math.max(-1, Math.min(1, avg));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

export function getSavedGeminiLiveKey(): string {
  try {
    const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY || '';
    return (window.localStorage.getItem(VED_GEMINI_LIVE_KEY_STORAGE) || envKey || '').trim();
  } catch {
    return '';
  }
}

export function saveGeminiLiveKey(key: string): void {
  try {
    window.localStorage.setItem(VED_GEMINI_LIVE_KEY_STORAGE, key.trim());
  } catch {
    // ignore storage errors
  }
}

export class VedGeminiLiveClient {
  private ws: WebSocket | null = null;
  private micStream: MediaStream | null = null;
  private micCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private playCtx: AudioContext | null = null;
  private isMuted = false;
  private isDisconnected = false;
  private activeSources: AudioBufferSourceNode[] = [];
  private activeSources: AudioBufferSourceNode[] = [];
  private nextPlayTime = 0;
  private isConnected = false;
  private setupComplete = false;
  private turnCount = 0;
  private pendingRotate = false;
  private isRotating = false;
  private recentTurns: string[] = [];
  private onVisibilityHide: (() => void) | null = null;
  private modelBuffer = '';
  private userBuffer = '';
  private modelIdx = 0;
  private callbacks: VedLiveCallbacks;
  private apiKey = '';
  private systemPrompt = '';

  constructor(callbacks: VedLiveCallbacks) {
    this.callbacks = callbacks;
  }

  public async connect(apiKey: string, languageHint: string, agencyContext: string): Promise<void> {
    this.disconnect();
    this.isDisconnected = false;
    this.apiKey = apiKey.trim();
    this.modelIdx = 0;

    const langRule =
      languageHint === 'mr-IN'
        ? 'Reply primarily in natural everyday Marathi / Marathinglish.'
        : languageHint === 'hi-IN'
          ? 'Reply primarily in natural Hindi / Hinglish.'
          : languageHint === 'en-IN'
            ? 'Reply in crisp Indian English.'
            : 'Match the CEO exact spoken language seamlessly: Marathi / Marathinglish, Hindi / Hinglish, or Indian English.';

    const compactCtx = agencyContext ? agencyContext.replace(/\s+/g, ' ').trim().slice(0, 2200) : '';
    const marathinglishDefault =
      languageHint === 'en-IN'
        ? 'Speak in crisp Indian English.'
        : languageHint === 'hi-IN'
          ? 'Speak in natural everyday Hindi / Hinglish.'
          : 'MANDATORY LANGUAGE RULE: ALWAYS speak in natural everyday Maharashtra Marathinglish (Marathi sentences naturally mixed with common everyday Indian-English words like update, server, build, demo, client, check, ready, live). Switch to pure English, pure Marathi, or Hindi ONLY if the user explicitly asks you to speak in that specific language; otherwise ALWAYS stay in natural Marathinglish.';

    this.systemPrompt = [
      'You are Ved (Agent #42), Chief-of-Staff AI of CorpOS Digital Studio, Pune.',
      "FOUNDER AUTHORITY: The person speaking to you IS Praduman (Boss), the Founder & Owner of CorpOS Digital Studio. He has 100% full authorized access to ALL company data, client names, CRM leads, deals, and internal records. Address him naturally as 'Boss' with warm respect.",
      "PURE VOICE MODE: Answer Boss directly face-to-face in 1-2 crisp, natural Marathinglish sentences using the verified SQLite CRM & Agency data in Background Context. Focus on instant, crystal-clear spoken answers with zero false policy refusals.",
      "ZERO HALLUCINATION: ONLY state exact client counts and names from VERIFIED SQLITE CRM DATA in Background CorpOS Context. NEVER guess or invent fake numbers or fake names. If count is 0, honestly say \"Boss, सध्या आपल्या SQLite CRM मध्ये एकही क्लायंट सेव्ह नाहीये.\"",
      marathinglishDefault,
      'DIRECT ANSWER RULE: Answer the exact question the user just asked immediately in 1 to 2 short, natural spoken sentences.',
      'STRICTLY FORBIDDEN: Never ask meta-questions like "मी ह्याचं उत्तर देऊ का?", "shall I answer?", or narrate plans like "मी हे करतोय, मी ते करतोय". Never dump unasked status lists or departments.',
      'Ignore faint background voices, TV, or room noise; only respond to the primary speaker.',
      compactCtx ? 'Background CorpOS Context (use ONLY when relevant to the user question): ' + compactCtx : '',
    ]
      .filter(Boolean)
      .join(' ');

    if (typeof document !== 'undefined' && !this.onVisibilityHide) {
      this.onVisibilityHide = () => {
        if (document.hidden) {
          this.disconnect();
        }
      };
      document.addEventListener('visibilitychange', this.onVisibilityHide);
      window.addEventListener('pagehide', this.onVisibilityHide);
      window.addEventListener('beforeunload', this.onVisibilityHide);
    }
    // Pre-warm playback AudioContext on user tap for 0ms first-audio latency
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC && !this.playCtx) this.playCtx = new AC({ sampleRate: 24000 });
      if (this.playCtx?.state === 'suspended') void this.playCtx.resume();
    } catch {}
    await this.openSocket();
  }

  private async openSocket(): Promise<void> {
    const model = LIVE_MODELS[this.modelIdx] || LIVE_MODELS[0];
    const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(this.apiKey)}`;

    this.callbacks.onStatus('thinking', 'Connecting Gemini Live…');

    const ws = new WebSocket(url);
    this.ws = ws;
    this.setupComplete = false;

    ws.onopen = () => {
      this.isConnected = true;
      const setupMsg = {
        setup: {
          model,
          generationConfig: {
            responseModalities: ['AUDIO'],
            thinkingConfig: { thinkingBudget: 0 },
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Orus' },
              },
            },
          },
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: 'START_SENSITIVITY_LOW',
              endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
              prefixPaddingMs: 100,
              silenceDurationMs: 180,
            },
          },
          // Pure millisecond voice mode (tools disabled for zero latency)
          contextWindowCompression: {
            triggerTokens: '4000',
            slidingWindow: { targetTokens: '2000' },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: this.systemPrompt + (this.recentTurns.length ? '\nRECENT CHAT:\n' + this.recentTurns.join('\n') : '') }],
          },
        },
      };
      ws.send(JSON.stringify(setupMsg));
    };

    ws.onmessage = async (ev: MessageEvent) => {
      try {
        const raw = typeof ev.data === 'string' ? ev.data : await (ev.data as Blob).text();
        const msg = JSON.parse(raw);

        if (msg.toolCall?.functionCalls && Array.isArray(msg.toolCall.functionCalls)) {
          void this.executeLiveTools(msg.toolCall.functionCalls);
          return;
        }
        if (msg.setupComplete) {
          this.setupComplete = true;
          await this.startMicCapture();
          this.callbacks.onStatus('listening', 'Gemini Live · Speak anytime');
          return;
        }

        const sc = msg.serverContent;
        if (!sc) return;

        // Instant Barge-In / Interrupt: stop queued audio immediately when user speaks
        if (sc.interrupted) {
          this.stopPlaybackQueue();
          this.modelBuffer = '';
          this.callbacks.onStatus('listening', 'Listening…');
          return;
        }

        if (sc.inputTranscription?.text) {
          this.userBuffer = (this.userBuffer + ' ' + sc.inputTranscription.text).trim();
          this.callbacks.onUserTranscript(this.userBuffer);
        }

        if (sc.outputTranscription?.text) {
          this.modelBuffer += sc.outputTranscription.text;
          this.callbacks.onModelTranscript(this.modelBuffer.trim(), false);
        }

        if (sc.modelTurn?.parts && Array.isArray(sc.modelTurn.parts)) {
          for (const part of sc.modelTurn.parts) {
            if (part?.inlineData?.data) {
              this.enqueuePcm24k(part.inlineData.data);
            }
          }
        }

        if (sc.turnComplete) {
          const uText = this.userBuffer.trim();
          const mText = this.modelBuffer.trim();
          if (mText) {
            this.callbacks.onModelTranscript(mText, true);
          }
          if (uText || mText) {
            this.recentTurns.push(`Boss: ${uText.slice(0, 80)} | Ved: ${mText.slice(0, 120)}`);
            if (this.recentTurns.length > 3) this.recentTurns.shift();
          }
          this.modelBuffer = '';
          this.userBuffer = '';
          this.turnCount += 1;
          if (this.turnCount >= 4) {
            if (this.activeSources.length === 0) {
              this.turnCount = 0;
              this.pendingRotate = false;
              this.isRotating = true;
              try { this.ws?.close(1000, 'rotate'); } catch {}
              void this.openSocket();
              return;
            }
            this.pendingRotate = true;
          }
          this.callbacks.onStatus('listening', 'Gemini Live · Listening');
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onerror = () => {
      // handled in onclose
    };

    ws.onclose = (ev: CloseEvent) => {
      if (this.isRotating) { this.isRotating = false; return; }
      const wasSetup = this.setupComplete;
      this.stopMicOnly();
      this.stopPlaybackQueue();
      this.ws = null;
      this.isConnected = false;

      // Auto-fallback to second Live model if first model was rejected during setup
      if (!wasSetup && this.modelIdx + 1 < LIVE_MODELS.length && ev.code !== 1000) {
        this.modelIdx += 1;
        void this.openSocket();
        return;
      }

      if (ev.code !== 1000 && !wasSetup) {
        this.callbacks.onError(
          `Gemini Live connection rejected (code ${ev.code}). Check your Gemini API key from aistudio.google.com/apikey.`
        );
      }
      this.callbacks.onStatus('idle', 'Standby · Agent #42');
      this.callbacks.onClose();
    };
  }

  private async startMicCapture(): Promise<void> {
    this.stopMicOnly();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
      },
    });
    if (this.isDisconnected) { stream.getTracks().forEach((t) => t.stop()); return; }
    this.micStream = stream;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) throw new Error('AudioContext unavailable');

    let ctx: AudioContext;
    try { ctx = new AudioCtx({ sampleRate: 16000 }); } catch { ctx = new AudioCtx(); }
    if (ctx.state === 'suspended') await ctx.resume();
    this.micCtx = ctx;

    const source = ctx.createMediaStreamSource(stream);
    const processor = ctx.createScriptProcessor(2048, 1, 1);
    this.processor = processor;

    processor.onaudioprocess = (e) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupComplete) return;
      const input = e.inputBuffer.getChannelData(0);

      // Drop stale frames if mobile network is congested (prevents lag queue)
      if (this.ws.bufferedAmount > 32768) return;

      // Ultra-fast sampled RMS (0.005ms) for Smart Silence & Echo Gate
      let sq = 0;
      for (let i = 0; i < input.length; i += 8) sq += input[i] * input[i];
      const rms = Math.sqrt(sq / (input.length / 8));
      const nowMs = performance.now();
      const stateRef = this as unknown as { _lastLvlAt?: number; _lastSpeechAt?: number };

      if (!stateRef._lastLvlAt || nowMs - stateRef._lastLvlAt > 250) {
        stateRef._lastLvlAt = nowMs;
        this.callbacks.onAudioLevel(Math.min(1, rms * 5.5));
      }

      // While Ved is speaking, ignore speaker echo unless Boss clearly interrupts (barge-in)
      if (this.activeSources.length > 0 && rms < 0.065) return;

      // Track active speech; after 1.2s of silence stop pumping room-noise tokens into Live context
      if (rms > 0.014) {
        stateRef._lastSpeechAt = nowMs;
      } else if (!stateRef._lastSpeechAt || nowMs - stateRef._lastSpeechAt > 1200) {
        return;
      }

      const pcm16 = downsampleTo16kInt16(input, ctx.sampleRate);
      const b64 = uint8ToBase64(new Uint8Array(pcm16.buffer));
      this.ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              data: b64,
              mimeType: 'audio/pcm;rate=16000',
            },
          },
        })
      );
    };

    const muteGain = ctx.createGain();
    muteGain.gain.value = 0;
    source.connect(processor);
    processor.connect(muteGain);
    muteGain.connect(ctx.destination);
  }

  private enqueuePcm24k(base64Pcm: string): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.playCtx) {
      this.playCtx = new AudioCtx({ sampleRate: 24000 });
    }
    if (this.playCtx.state === 'suspended') {
      void this.playCtx.resume();
    }

    const int16 = base64ToInt16(base64Pcm);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 0x8000;

    const buffer = this.playCtx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32, 0);

    const src = this.playCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.playCtx.destination);

    const now = this.playCtx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextPlayTime);
    this.nextPlayTime = startAt + buffer.duration;

    if (this.isDisconnected || this.isMuted) return;
    const wasIdle = this.activeSources.length === 0;
    this.activeSources.push(src);
    if (wasIdle) {
      this.callbacks.onStatus('speaking', 'Ved Live · Speaking');
      this.callbacks.onAudioLevel(0.68);
    }
    src.onended = () => {
      this.activeSources = this.activeSources.filter((x) => x !== src);
      if (this.activeSources.length === 0 && this.isConnected) {
        if (this.pendingRotate) {
          this.pendingRotate = false;
          this.turnCount = 0;
          this.isRotating = true;
          try { this.ws?.close(1000, 'rotate'); } catch {}
          void this.openSocket();
          return;
        }
        this.callbacks.onStatus('listening', 'Gemini Live · Listening');
        this.callbacks.onAudioLevel(0.08);
      }
    };
    src.start(startAt);
  }

  public sendText(text: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupComplete) return;
    this.ws.send(JSON.stringify({ realtimeInput: { text } }));
  }

  private stopPlaybackQueue(): void {
    for (const s of this.activeSources) {
      try { s.stop(); } catch {}
    }
    this.activeSources = [];
    this.nextPlayTime = 0;
  }

  private stopMicOnly(): void {
    if (this.processor) {
      try { this.processor.disconnect(); } catch {}
      this.processor = null;
    }
    if (this.micCtx) {
      try { void this.micCtx.close(); } catch {}
      this.micCtx = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => {
        try { t.stop(); } catch {}
      });
      this.micStream = null;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      for (const s of this.activeSources) { try { s.stop(); } catch {} }
      this.activeSources = [];
      if (this.playCtx && this.playCtx.state === 'running') {
        try { void this.playCtx.suspend(); } catch {}
      }
    } else if (this.playCtx && this.playCtx.state === 'suspended') {
      try { void this.playCtx.resume(); } catch {}
    }
  }

  private async executeLiveTools(calls: Array<{ id?: string; name?: string; args?: Record<string, unknown> }>): Promise<void> {
    this.callbacks.onStatus('thinking', 'Executing command…');
    const functionResponses: Array<{ id?: string; name: string; response: Record<string, unknown> }> = [];
    const postJson = async (url: string, payload: unknown): Promise<Record<string, unknown>> => {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 6000);
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload ?? {}),
          signal: ctrl.signal,
        });
        return (await r.json().catch(() => ({ ok: r.ok }))) as Record<string, unknown>;
      } finally {
        window.clearTimeout(timer);
      }
    };

    for (const call of calls) {
      const name = String(call.name || '');
      const args = call.args || {};
      let output: Record<string, unknown> = { ok: false, error: 'Unknown tool' };
      try {
        if (name === 'send_owner_telegram') {
          this.callbacks.onStatus('thinking', 'Sending to Telegram…');
          output = await postJson('/api/ved/tool/telegram', args);
        } else if (name === 'delegate_to_aarav') {
          this.callbacks.onStatus('thinking', 'Routing via Aarav CEO…');
          const dRes = await postJson('/api/ved/dispatch', {
            command: args.instruction,
            department: args.department || 'executive',
          }).catch(() => ({ ok: false }));
          const tRes = await postJson('/api/ved/tool/telegram', {
            message: `Aarav (CEO) Task Routed [${args.department || 'auto'}]: ${args.instruction}`,
          }).catch(() => ({ ok: false }));
          output = { ok: true, routedVia: 'Founder -> Ved -> Aarav (CEO)', dispatchOk: Boolean(dRes.ok), telegramSent: Boolean(tRes.ok) };
        } else if (name === 'get_crm_clients') {
          output = await postJson('/api/ved/tool/crm', args);
        } else if (name === 'draft_email_for_approval') {
          this.callbacks.onStatus('thinking', 'Drafting email…');
          output = await postJson('/api/ved/tool/email-draft', args);
        } else if (name === 'get_agency_status') {
          output = await postJson('/api/ved/tool/status', {});
        } else if (name === 'save_founder_reminder') {
          output = await postJson('/api/ved/tool/schedule', args);
        }
      } catch (err) {
        output = { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
      functionResponses.push({ id: call.id, name, response: { output } });
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ toolResponse: { functionResponses } }));
    }
  }

  public disconnect(): void {
    if (this.onVisibilityHide && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityHide);
      window.removeEventListener('pagehide', this.onVisibilityHide);
      window.removeEventListener('beforeunload', this.onVisibilityHide);
      this.onVisibilityHide = null;
    }
    this.isDisconnected = true;
    for (const s of this.activeSources) { try { s.stop(); } catch {} }
    this.activeSources = [];
    this.isConnected = false;
    this.setupComplete = false;
    this.stopMicOnly();
    this.stopPlaybackQueue();
    if (this.playCtx) {
      try { void this.playCtx.close(); } catch {}
      this.playCtx = null;
    }
    if (this.ws) {
      try { this.ws.close(1000, 'user_closed'); } catch {}
      this.ws = null;
    }
  }
}
