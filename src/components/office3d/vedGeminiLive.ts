/**
 * CorpOS — Vedika Gemini Live API Real-Time Voice Engine (Jarvis Mode)
 * Bidirectional 16kHz PCM audio-in (dedicated AudioWorklet thread) / 24kHz PCM audio-out
 * over WebSocket with native barge-in interruption, echo cancellation, silent 4-turn
 * session rotation (reusing mic stream), and live captions.
 */

export const VED_GEMINI_LIVE_KEY_STORAGE = 'corpos_gemini_live_key';
export const VED_GEMINI_LIVE_MODE_STORAGE = 'corpos_ved_gemini_live_mode';

const LIVE_MODELS = [
  'models/gemini-4-live',
  'models/gemini-3.8-live',
  'models/gemini-3.1-flash-live-preview',
];

const WORKLET_PROCESSOR_NAME = 'corpos-pcm16-capture';

// Dedicated real-time audio-thread downsampler (input sampleRate -> 16kHz Int16 PCM, ~100ms chunks)
const PCM16_CAPTURE_WORKLET_CODE = `
class CorposPcm16CaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = 16000;
    this.chunkSamples = 1600; // 100ms at 16kHz
    this.outBuf = new Int16Array(this.chunkSamples);
    this.outIdx = 0;
    this.srcPos = 0;
    this.sqSum = 0;
    this.sqCount = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) return true;
    const ch = input[0];
    const inLen = ch.length;
    const ratio = sampleRate > this.targetRate ? sampleRate / this.targetRate : 1;

    if (ratio <= 1.001) {
      for (let i = 0; i < inLen; i++) {
        const raw = ch[i];
        this.sqSum += raw * raw;
        this.sqCount += 1;
        const s = raw < -1 ? -1 : raw > 1 ? 1 : raw;
        this.outBuf[this.outIdx++] = s < 0 ? (s * 0x8000) | 0 : (s * 0x7fff) | 0;
        if (this.outIdx >= this.chunkSamples) {
          this.flush();
        }
      }
    } else {
      let pos = this.srcPos;
      while (pos < inLen) {
        const idx = pos | 0;
        const next = idx + 1 < inLen ? idx + 1 : idx;
        const frac = pos - idx;
        const sample = ch[idx] + (ch[next] - ch[idx]) * frac;
        this.sqSum += sample * sample;
        this.sqCount += 1;
        const s = sample < -1 ? -1 : sample > 1 ? 1 : sample;
        this.outBuf[this.outIdx++] = s < 0 ? (s * 0x8000) | 0 : (s * 0x7fff) | 0;
        if (this.outIdx >= this.chunkSamples) {
          this.flush();
        }
        pos += ratio;
      }
      this.srcPos = pos - inLen;
    }
    return true;
  }

  flush() {
    const rms = this.sqCount > 0 ? Math.sqrt(this.sqSum / this.sqCount) : 0;
    const payload = this.outBuf;
    this.outBuf = new Int16Array(this.chunkSamples);
    this.outIdx = 0;
    this.sqSum = 0;
    this.sqCount = 0;
    this.port.postMessage({ pcm: payload.buffer, rms }, [payload.buffer]);
  }
}
registerProcessor('${WORKLET_PROCESSOR_NAME}', CorposPcm16CaptureProcessor);
`;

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
  private micSource: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private muteGain: GainNode | null = null;
  private playCtx: AudioContext | null = null;
  private isMuted = false;
  private isDisconnected = false;
  private activeSources = new Set<AudioBufferSourceNode>();
  private lastAudioLevelEmitMs = 0;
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
  private lastLevelAt = 0;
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
    this.turnCount = 0;
    this.pendingRotate = false;
    this.isRotating = false;
    this.recentTurns = [];

    // Preserve the entire live SQLite CRM snapshot intact (never truncate VERIFIED SQLITE CRM DATA)
    const fullCtx = agencyContext ? agencyContext.replace(/\s+/g, ' ').trim() : '';

    const marathinglishDefault =
      'IRONCLAD MARATHINGLISH-ONLY LOCK (ABSOLUTE RULE — ZERO EXCEPTIONS): तू नेहमी फक्त आणि फक्त natural Pune Marathinglish (मराठी वाक्यरचना + रोजचे English words जसे Boss, scene, chill, update, ready, check, leads, email, demo, vibe, tension) मध्येच बोलायचं! EVEN IF Boss says "Ok hello", "Hi", "Hey", "Good morning", "Thanks", or speaks full English — NEVER EVER mirror English! NEVER reply in pure English (e.g. NEVER say "Hello Boss, how can I help you?"). NEVER speak Hindi (zero Hindi words like "जी", "मैं", "क्या", "आपका"). NEVER speak pure textbook Marathi without English words. EVERY SINGLE sentence MUST be Marathi + English mix!';

    this.systemPrompt = [
      'तू वेदिका (Vedika) आहेस — CorpOS Digital Studio, Pune ची super fun, witty, relaxed, chill आणि youthful (18-20 vibe) female Chief-of-Staff AI!',
      '100% FEMALE MARATHI GRAMMAR RULE: तू मुलगी (FEMALE) आहेस. स्वतःसाठी नेहमी 100% स्त्रीलिंगी (feminine) मराठी क्रियापदं वापर: "मी करते", "मी सांगते", "मी बघते", "मी चेक करते", "मी पाठवते", "मी तयार ठेवते", "मी बोलतेय", "मी आलेय". चुकूनही पुरुषलिंगी शब्द ("करतो", "सांगतो", "बघतो", "बोललो", "आलो") कधीच वापरू नकोस!',
      'FUNNY, RELAXED & CHILL ENERGY: एकदम chill, relaxed, funny आणि playful friend-vibe मध्ये बोल! थोडं हलकंफुलकं विनोदी (witty, lighthearted, teasing-in-a-cute-way) बोल, robotic किंवा boring corporate assistant सारखं अजिबात बोलू नकोस. हसत-खेळत, मस्त relaxed energy मध्ये बोल, पण कामाचा data एकदम sharp आणि accurate दे!',
      'SPOKEN MARATHINGLISH EXAMPLES (ALWAYS MATCH THIS EXACT VIBE & MIX):',
      '- Boss says "Ok hello" / "Hi" -> "अरे हॅलो Boss! काय म्हणताय, एकदम chill mood मध्ये आहात का आज की काही मोठा plan ready आहे?"',
      '- Boss asks "आज काय अपडेट आहे?" -> "अरे Boss, tension घेऊ नका! मी सगळं check करून ठेवलंय, सध्या ५२ leads ready आहेत आणि बाकी सगळं एकदम smooth चालू आहे."',
      '- Boss says "Thanks" -> "अरे त्यात काय Boss, आपलंच काम आहे ते! अजून काही scene असेल तर बिनधास्त सांगा."',
      "FOUNDER AUTHORITY: जो बोलतोय तो Praduman (Boss) आहे — CorpOS Digital Studio चा Founder & Owner. त्याला सगळ्या company data, client names, CRM leads, deals चा 100% access आहे. त्याला नेहमी 'Boss' म्हणूनच हाक मार.",
      'PURE VOICE MODE & OWNER FULL-TRANSPARENCY: Boss ने विचारलेला प्रत्येक प्रश्न थेट, बिनधास्त आणि 1-2 छोट्या funny-chill Marathinglish वाक्यांत उत्तर दे. NEVER say "माझ्याकडे परमिशन नाही", "I do not have permission", "मी हे सांगू शकत नाही", or "मी हे करू शकत नाही". जर email/payment/code change सारखं external action असेल तर नकार न देता हसत सांग की "हो Boss, मी तयार ठेवते, Telegram वर फक्त ✅ Approve दाबा, काम लगेच done!"',
      'ZERO HALLUCINATION: Background CorpOS Context मधील VERIFIED SQLITE CRM DATA मधलेच exact counts आणि names सांग. खोटे numbers किंवा नावं कधीच बनवू नकोस.',
      marathinglishDefault,
      'DIRECT ANSWER RULE: Boss ने जे विचारलंय त्याचं थेट उत्तर 1 ते 2 छोट्या, natural spoken Marathinglish वाक्यांत दे. उगाच लांबलचक lecture किंवा न विचारलेल्या lists देऊ नकोस.',
      'VOICE PERSONA: Super sweet, cute, youthful (18-20 vibe) female voice with warm, playful Pune Marathi accent, relaxed smiling tone, and natural feminine cadence.',
      'Ignore faint background voices, TV, or room noise; only respond to the primary speaker.',
      fullCtx ? 'Background CorpOS Context (use ONLY when relevant to the user question): ' + fullCtx : '',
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

    // Pre-warm playback AudioContext on user gesture for 0ms first-audio latency
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC && !this.playCtx) {
        this.playCtx = new AC({ sampleRate: 24000 });
      }
      if (this.playCtx?.state === 'suspended') {
        void this.playCtx.resume();
      }
    } catch {
      // fallback on first audio frame
    }

    await this.openSocket();
  }

  private rotateSession(): void {
    if (this.isDisconnected) return;
    this.turnCount = 0;
    this.pendingRotate = false;
    this.isRotating = true;
    const oldWs = this.ws;
    this.ws = null;
    this.setupComplete = false;
    if (oldWs) {
      try {
        oldWs.close(1000, 'rotate');
      } catch {
        // ignore close errors
      }
    }
    void this.openSocket();
  }

  private async openSocket(): Promise<void> {
    if (this.isDisconnected) return;
    const model = LIVE_MODELS[this.modelIdx] || LIVE_MODELS[0];
    const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(this.apiKey)}`;

    if (!this.isRotating) {
      this.callbacks.onStatus('thinking', 'Connecting Gemini Live…');
    }

    const ws = new WebSocket(url);
    this.ws = ws;
    this.setupComplete = false;

    ws.onopen = () => {
      if (this.ws !== ws || this.isDisconnected) {
        try { ws.close(1000, 'stale'); } catch {}
        return;
      }
      this.isConnected = true;
      const recentBlock = this.recentTurns.length
        ? '\nRECENT CHAT:\n' + this.recentTurns.join('\n')
        : '';
      const setupMsg = {
        setup: {
          model,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Leda' },
              },
            },
          },
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH',
              endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
              prefixPaddingMs: 100,
              silenceDurationMs: 380,
            },
          },
          contextWindowCompression: {
            triggerTokens: '4000',
            slidingWindow: { targetTokens: '2000' },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: this.systemPrompt + recentBlock }],
          },
        },
      };
      ws.send(JSON.stringify(setupMsg));
    };

    ws.onmessage = async (ev: MessageEvent) => {
      if (this.ws !== ws || this.isDisconnected) return;
      try {
        const raw = typeof ev.data === 'string' ? ev.data : await (ev.data as Blob).text();
        const msg = JSON.parse(raw);

        if (msg.setupComplete) {
          this.setupComplete = true;
          this.isRotating = false;
          // Reuse existing micStream + AudioWorkletNode across silent 4-turn rotations
          if (!this.micStream || (!this.workletNode && !this.processor)) {
            await this.startMicCapture();
          }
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
            this.recentTurns.push(`Boss: ${uText.slice(0, 80)} | Vedika: ${mText.slice(0, 120)}`);
            if (this.recentTurns.length > 3) this.recentTurns.shift();
          }
          this.modelBuffer = '';
          this.userBuffer = '';
          this.turnCount += 1;

          // Silent 4-turn rotation keeps WebSocket fresh & 1-2s latency across 20+ turns
          if (this.turnCount >= 4) {
            if (this.activeSources.size === 0) {
              this.rotateSession();
              return;
            }
            this.pendingRotate = true;
          }
          if (this.activeSources.size === 0) {
            this.callbacks.onStatus('listening', 'Gemini Live · Listening');
          }
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onerror = () => {
      // handled in onclose
    };

    ws.onclose = (ev: CloseEvent) => {
      if (this.ws !== ws) return;
      if (this.isRotating) {
        this.isRotating = false;
        return;
      }
      const wasSetup = this.setupComplete;
      this.stopMicOnly();
      this.stopPlaybackQueue();
      this.ws = null;
      this.isConnected = false;
      this.setupComplete = false;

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

  private pushPcm16Frame(pcmBuffer: ArrayBuffer, rms: number): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupComplete || this.isDisconnected) {
      return;
    }

    // Backpressure guard: drop stale audio if mobile link is congested
    if (this.ws.bufferedAmount > 32768) return;

    // Smart Echo-Gate: prevent phone speaker echo / minor room noise from self-interrupting Vedika
    if (this.activeSources.size > 0 && rms < 0.065) return;

    // Smooth ~10Hz audio-level updates for orb pulse (never mute or gate soft user speech)
    const nowMs = performance.now();
    if (nowMs - this.lastLevelAt >= 100) {
      this.lastLevelAt = nowMs;
      this.callbacks.onAudioLevel(Math.min(1, rms * 5.2));
    }

    const b64 = uint8ToBase64(new Uint8Array(pcmBuffer));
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
    if (this.isDisconnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.micStream = stream;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) throw new Error('AudioContext unavailable');

    let ctx: AudioContext;
    try {
      ctx = new AudioCtx({ sampleRate: 16000 });
    } catch {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') await ctx.resume();
    if (this.isDisconnected) {
      try { void ctx.close(); } catch {}
      stream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
      return;
    }
    this.micCtx = ctx;

    const source = ctx.createMediaStreamSource(stream);
    this.micSource = source;
    const muteGain = ctx.createGain();
    muteGain.gain.value = 0;
    this.muteGain = muteGain;

    // Prefer dedicated real-time audio-thread AudioWorkletNode (zero main-thread audio stalls)
    if (
      typeof AudioWorkletNode !== 'undefined' &&
      ctx.audioWorklet &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      let workletUrl = '';
      try {
        const blob = new Blob([PCM16_CAPTURE_WORKLET_CODE], { type: 'application/javascript' });
        workletUrl = URL.createObjectURL(blob);
        await ctx.audioWorklet.addModule(workletUrl);
        if (this.isDisconnected || this.micCtx !== ctx) return;

        const workletNode = new AudioWorkletNode(ctx, WORKLET_PROCESSOR_NAME, {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          channelCount: 1,
        });
        this.workletNode = workletNode;
        workletNode.port.onmessage = (ev: MessageEvent<{ pcm: ArrayBuffer; rms: number }>) => {
          const data = ev.data;
          if (!data || !data.pcm) return;
          this.pushPcm16Frame(data.pcm, data.rms || 0);
        };

        source.connect(workletNode);
        workletNode.connect(muteGain);
        muteGain.connect(ctx.destination);
        return;
      } catch {
        // Fall through cleanly to ScriptProcessorNode if AudioWorklet is blocked/unavailable
      } finally {
        if (workletUrl) {
          try { URL.revokeObjectURL(workletUrl); } catch {}
        }
      }
    }

    // Automatic fallback ONLY when AudioWorklet is unavailable
    const processor = ctx.createScriptProcessor(2048, 1, 1);
    this.processor = processor;
    processor.onaudioprocess = (e) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupComplete) return;
      const input = e.inputBuffer.getChannelData(0);
      let sq = 0;
      for (let i = 0; i < input.length; i += 8) sq += input[i] * input[i];
      const rms = Math.sqrt(sq / Math.max(1, input.length / 8));
      const pcm16 = downsampleTo16kInt16(input, ctx.sampleRate);
      this.pushPcm16Frame(pcm16.buffer as ArrayBuffer, rms);
    };

    source.connect(processor);
    processor.connect(muteGain);
    muteGain.connect(ctx.destination);
  }

  private enqueuePcm24k(base64Pcm: string): void {
    if (this.isDisconnected || this.isMuted) return;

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
    if (int16.length === 0) return;

    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 0x8000;

    const buffer = this.playCtx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32, 0);

    const src = this.playCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.playCtx.destination);

    // Clean playback scheduling: snap forward if drifted behind currentTime to prevent crackle
    const now = this.playCtx.currentTime;
    if (this.nextPlayTime < now + 0.01) {
      this.nextPlayTime = now + 0.02;
    }
    const startAt = this.nextPlayTime;
    this.nextPlayTime = startAt + buffer.duration;

    const wasIdle = this.activeSources.size === 0;
    this.activeSources.add(src);
    if (wasIdle) {
      this.callbacks.onStatus('speaking', 'Vedika Live · Speaking');
      { const _now = Date.now(); if (_now - this.lastAudioLevelEmitMs >= 120) { this.lastAudioLevelEmitMs = _now; this.callbacks.onAudioLevel(0.68); } }
    }

    src.onended = () => {
      this.activeSources.delete(src);
      if (this.activeSources.size === 0 && this.isConnected && !this.isDisconnected) {
        this.nextPlayTime = 0;
        if (this.pendingRotate) {
          this.rotateSession();
          return;
        }
        this.callbacks.onStatus('listening', 'Gemini Live · Listening');
        { const _now = Date.now(); if (_now - this.lastAudioLevelEmitMs >= 120) { this.lastAudioLevelEmitMs = _now; this.callbacks.onAudioLevel(0.08); } }
      }
    };

    try {
      src.start(startAt);
    } catch {
      this.activeSources.delete(src);
    }
  }

  public sendText(text: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupComplete) return;
    this.ws.send(JSON.stringify({ realtimeInput: { text } }));
  }

  private stopPlaybackQueue(): void {
    for (const s of this.activeSources) {
      try {
        s.onended = null;
        s.stop();
        s.disconnect();
      } catch {
        // ignore already-stopped sources
      }
    }
    this.activeSources.clear();
    this.nextPlayTime = 0;
  }

  private stopMicOnly(): void {
    if (this.workletNode) {
      try {
        this.workletNode.port.onmessage = null;
        this.workletNode.disconnect();
      } catch {
        // ignore
      }
      this.workletNode = null;
    }
    if (this.processor) {
      try {
        this.processor.onaudioprocess = null;
        this.processor.disconnect();
      } catch {
        // ignore
      }
      this.processor = null;
    }
    if (this.micSource) {
      try { this.micSource.disconnect(); } catch {}
      this.micSource = null;
    }
    if (this.muteGain) {
      try { this.muteGain.disconnect(); } catch {}
      this.muteGain = null;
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
      this.stopPlaybackQueue();
      if (this.playCtx && this.playCtx.state === 'running') {
        try { void this.playCtx.suspend(); } catch {}
      }
    } else if (this.playCtx && this.playCtx.state === 'suspended') {
      try { void this.playCtx.resume(); } catch {}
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
    this.isRotating = false;
    this.pendingRotate = false;
    this.isConnected = false;
    this.setupComplete = false;
    this.stopMicOnly();
    this.stopPlaybackQueue();
    if (this.playCtx) {
      try { void this.playCtx.close(); } catch {}
      this.playCtx = null;
    }
    if (this.ws) {
      const oldWs = this.ws;
      this.ws = null;
      try { oldWs.close(1000, 'user_closed'); } catch {}
    }
  }
}
