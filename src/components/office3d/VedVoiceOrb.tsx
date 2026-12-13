import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mic,
  MicOff,
  PhoneCall,
  Radio,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../../core/types.ts';
import { speakWithMaleBrowserFallback } from './vedSpeechFallback.ts';

export type VedVoiceLanguageChoice = 'auto' | 'mr-IN' | 'hi-IN' | 'en-IN';
export type VedVoicePhase = 'idle' | 'listening' | 'delegating' | 'speaking';

export interface VedTranscriptItem {
  id: string;
  role: 'ceo' | 'ved';
  text: string;
  delegatedAgentName?: string;
  timestamp: string;
}

export interface VedPendingConfirmationCard {
  approvalId: string;
  prompt: string;
  delegatedAgentId: string;
  delegatedAgentName: string;
}

export interface VedVoiceOrbProps {
  state: PersistedCorpState;
  kernelConfig?: KernelConnectionConfig;
  fullScreen?: boolean;
  onDelegatedAgentChange?: (agentId: string | null) => void;
  onFocusAgent?: (agentId: string) => void;
  /** Incrementing signal triggered when CEO accepts an incoming Ved proactive call */
  liveListenSignal?: number;
  /** 1-tap founder preview & live SSE trigger for Samsung One UI Incoming Call screen */
  onRingTest?: () => void | Promise<void>;
}

interface VedServerResponse {
  ok: boolean;
  intent?: string;
  transcript: string;
  replyText: string;
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN';
  audioBase64: string | null;
  audioMime: string;
  fallbackToBrowserTts: boolean;
  delegatedAgentId: string;
  delegatedAgentName: string;
  requiresConfirmation: boolean;
  approvalId: string | null;
  prompt: string | null;
  sessionId: string;
}

const LANGUAGE_OPTIONS: ReadonlyArray<{ id: VedVoiceLanguageChoice; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'mr-IN', label: 'मराठी' },
  { id: 'hi-IN', label: 'हिंदी' },
  { id: 'en-IN', label: 'English' },
];

const QUICK_PROMPTS: ReadonlyArray<{ label: string; text: string }> = [
  { label: 'Daily Brief', text: 'आज काय झालं?' },
  { label: 'Delhi Clinics', text: 'दिल्लीमध्ये Dental Clinics शोध' },
  { label: 'Approvals', text: 'Pending approvals सांग' },
];



function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio blob.'));
    reader.readAsDataURL(blob);
  });
}

const SERVER_OFFLINE_MESSAGE = 'Server offline — start node cli.mjs serve';

export function VedVoiceOrb({
  kernelConfig,
  fullScreen = false,
  onDelegatedAgentChange,
  onFocusAgent,
  liveListenSignal = 0,
  onRingTest,
}: VedVoiceOrbProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [liveMode, setLiveMode] = useState(false);
  const [phase, setPhase] = useState<VedVoicePhase>('idle');
  const [language, setLanguage] = useState<VedVoiceLanguageChoice>('auto');
  const [delegatingTo, setDelegatingTo] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [liveCaption, setLiveCaption] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turns, setTurns] = useState<VedTranscriptItem[]>([]);
  const [pendingConfirmation, setPendingConfirmation] =
    useState<VedPendingConfirmationCard | null>(null);

  const sessionIdRef = useRef<string>(`web-live-${Math.random().toString(36).slice(2, 8)}`);
  const liveModeRef = useRef(liveMode);
  const liveCaptionRef = useRef<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafLevelRef = useRef<number>(0);
  const chunksRef = useRef<Blob[]>([]);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    liveModeRef.current = liveMode;
  }, [liveMode]);

  useEffect(() => {
    if (!liveListenSignal || liveListenSignal <= 0) return;
    setDrawerOpen(true);
    setLiveMode(true);
    liveModeRef.current = true;
    void startListeningRef.current();
  }, [liveListenSignal]);

  const stopPlayback = useCallback(() => {
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  const stopRecordingHardware = useCallback(() => {
    if (rafLevelRef.current) {
      window.cancelAnimationFrame(rafLevelRef.current);
      rafLevelRef.current = 0;
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      stopRecordingHardware();
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, [stopPlayback, stopRecordingHardware]);

  const highlightDelegatedAgent = useCallback(
    (agentId: string | null) => {
      onDelegatedAgentChange?.(agentId);
      if (agentId && agentId !== 'ops-chief-of-staff') {
        onFocusAgent?.(agentId);
      }
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (agentId) {
        highlightTimerRef.current = window.setTimeout(() => {
          onDelegatedAgentChange?.(null);
        }, 9000);
      }
    },
    [onDelegatedAgentChange, onFocusAgent],
  );

  const resolveVedApiRequest = useCallback(
    (endpoint: string): { url: string; headers: Record<string, string> } => {
      const hasKernel =
        kernelConfig?.mode === 'termux_kernel' &&
        Boolean(kernelConfig.baseUrl) &&
        Boolean(kernelConfig.bearerToken);
      if (hasKernel && kernelConfig) {
        return {
          url: `${kernelConfig.baseUrl.replace(/\/$/, '')}${endpoint}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${kernelConfig.bearerToken}`,
          },
        };
      }
      // Same-origin Vite proxy (`/api` -> `http://127.0.0.1:4317`)
      return {
        url: endpoint,
        headers: {
          'Content-Type': 'application/json',
        },
      };
    },
    [kernelConfig],
  );

  const speakResponseAloud = useCallback(
    (
      replyText: string,
      spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN',
      audioBase64: string | null,
      audioMime: string,
      onComplete: () => void,
    ) => {
      stopPlayback();
      setPhase('speaking');

      if (audioBase64 && typeof Audio !== 'undefined') {
        try {
          const audio = new Audio(`data:${audioMime || 'audio/mpeg'};base64,${audioBase64}`);
          activeAudioRef.current = audio;
          audio.onended = () => {
            activeAudioRef.current = null;
            onComplete();
          };
          audio.onerror = () => {
            activeAudioRef.current = null;
            // Strict male-only browser SpeechSynthesis fallback (pitch = 0.78)
            speakWithMaleBrowserFallback(replyText, spokenLanguage, onComplete);
          };
          void audio.play().catch(() => {
            audio.onerror?.(new Event('error'));
          });
          return;
        } catch {
          // Fall through to male-only browser SpeechSynthesis
        }
      }

      speakWithMaleBrowserFallback(replyText, spokenLanguage, onComplete);
    },
    [stopPlayback],
  );

  const startListeningRef = useRef<() => Promise<void>>(async () => {});

  const dispatchCommand = useCallback(
    async (payload: {
      text?: string;
      audioBase64?: string;
      audioMime?: string;
      backupTranscript?: string;
    }) => {
      setErrorMsg(null);
      setPhase('delegating');
      setDelegatingTo('Ved');

      const { url, headers } = resolveVedApiRequest('/api/ved/voice');

      const postToVedVoice = async (body: Record<string, unknown>) => {
        let res: Response;
        try {
          res = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
          });
        } catch {
          throw new Error(SERVER_OFFLINE_MESSAGE);
        }

        if (res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504) {
          throw new Error(SERVER_OFFLINE_MESSAGE);
        }

        if (!res.ok) {
          const errJson = (await res.json().catch(() => ({}))) as { error?: string };
          const err = new Error(errJson.error || `Ved server error (${res.status})`) as Error & {
            status?: number;
          };
          err.status = res.status;
          throw err;
        }

        return (await res.json()) as VedServerResponse;
      };

      try {
        let data: VedServerResponse;
        const backupText = (payload.backupTranscript || liveCaptionRef.current || '').trim();

        try {
          data = await postToVedVoice({
            text: payload.text?.trim() || undefined,
            audioBase64: payload.audioBase64,
            audioMime: payload.audioMime || 'audio/webm',
            filename: 'ved-live.webm',
            sessionId: sessionIdRef.current,
            language,
          });
        } catch (primaryErr) {
          const status = (primaryErr as { status?: number })?.status;
          // If audio upload STT failed (e.g. Groq Whisper unavailable) and browser SpeechRecognition
          // captured a real transcript, retry with that genuine backup transcript (never a fake string).
          if (
            payload.audioBase64 &&
            !payload.text?.trim() &&
            backupText &&
            status &&
            status >= 400 &&
            status < 500 &&
            status !== 401 &&
            status !== 404
          ) {
            data = await postToVedVoice({
              text: backupText,
              sessionId: sessionIdRef.current,
              language,
            });
          } else {
            throw primaryErr;
          }
        }

        liveCaptionRef.current = '';
        setLiveCaption('');
        setDelegatingTo(data.delegatedAgentName || 'Ved');
        highlightDelegatedAgent(data.delegatedAgentId || null);

        const nowLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        setTurns((prev) => [
          ...prev.slice(-12),
          {
            id: `ceo-${Date.now()}`,
            role: 'ceo',
            text: data.transcript || payload.text || backupText || '(voice)',
            timestamp: nowLabel,
          },
          {
            id: `ved-${Date.now() + 1}`,
            role: 'ved',
            text: data.replyText,
            delegatedAgentName: data.delegatedAgentName,
            timestamp: nowLabel,
          },
        ]);

        if (data.requiresConfirmation && data.approvalId) {
          setPendingConfirmation({
            approvalId: data.approvalId,
            prompt: data.prompt || data.replyText,
            delegatedAgentId: data.delegatedAgentId,
            delegatedAgentName: data.delegatedAgentName,
          });
        } else {
          setPendingConfirmation(null);
        }

        speakResponseAloud(
          data.replyText,
          data.spokenLanguage,
          data.audioBase64,
          data.audioMime,
          () => {
            setPhase('idle');
            setDelegatingTo(null);
            if (liveModeRef.current && !data.requiresConfirmation) {
              void startListeningRef.current();
            }
          },
        );
      } catch (err) {
        setErrorMsg(
          err instanceof Error && err.message ? err.message : SERVER_OFFLINE_MESSAGE,
        );
        setPhase('idle');
        setDelegatingTo(null);
      }
    },
    [language, resolveVedApiRequest, highlightDelegatedAgent, speakResponseAloud],
  );

  const stopRecordingAndSend = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      stopRecordingHardware();
      setPhase('idle');
    }
  }, [stopRecordingHardware]);

  const startListening = useCallback(async () => {
    setErrorMsg(null);
    liveCaptionRef.current = '';
    setLiveCaption('');
    stopPlayback();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg('Microphone recording unavailable here. Use the quick text input below.');
      setPhase('idle');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stopRecordingHardware();
        const capturedCaption = liveCaptionRef.current.trim();
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        chunksRef.current = [];
        if (blob.size < 256) {
          if (capturedCaption) {
            await dispatchCommand({ text: capturedCaption });
          } else {
            setPhase('idle');
          }
          return;
        }
        try {
          const audioBase64 = await blobToBase64(blob);
          await dispatchCommand({
            audioBase64,
            audioMime: blob.type || 'audio/webm',
            backupTranscript: capturedCaption || undefined,
          });
        } catch {
          if (capturedCaption) {
            await dispatchCommand({ text: capturedCaption });
          } else {
            setErrorMsg('Unable to capture voice audio. Please try again.');
            setPhase('idle');
          }
        }
      };

      // Live browser SpeechRecognition capture (mr-IN / hi-IN / en-IN) as real-time caption & STT backup
      const SpeechRecCtor = (
        window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            start: () => void;
            stop: () => void;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            start: () => void;
            stop: () => void;
          };
        }
      ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
              start: () => void;
              stop: () => void;
            };
          }
        ).webkitSpeechRecognition;
      if (SpeechRecCtor) {
        try {
          const sr = new SpeechRecCtor();
          sr.lang = language === 'auto' ? 'mr-IN' : language;
          sr.interimResults = true;
          sr.onresult = (ev) => {
            const parts: string[] = [];
            for (let i = 0; i < (ev.results?.length || 0); i += 1) {
              const part = ev.results[i]?.[0]?.transcript;
              if (part) parts.push(part);
            }
            const combined = parts.join(' ').trim();
            if (combined) {
              liveCaptionRef.current = combined;
              setLiveCaption(combined);
            }
          };
          sr.start();
          speechRecRef.current = sr;
        } catch {
          // caption preview is optional
        }
      }

      // Web Audio AnalyserNode for real-time sound level & silence detection
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const dataArr = new Uint8Array(analyser.frequencyBinCount);

        let speechDetected = false;
        let lastLoudMs = performance.now();
        const startedMs = performance.now();

        const monitorLevel = () => {
          if (recorder.state !== 'recording') return;
          analyser.getByteTimeDomainData(dataArr);
          let sumSq = 0;
          for (let i = 0; i < dataArr.length; i += 1) {
            const norm = (dataArr[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / dataArr.length);
          const scaled = Math.min(1, rms * 5.5);
          setAudioLevel(scaled);

          const nowMs = performance.now();
          if (rms > 0.035) {
            speechDetected = true;
            lastLoudMs = nowMs;
          }

          // Auto-send after 1.6s of silence following detected speech (or 18s safety cap)
          if (
            (speechDetected && nowMs - lastLoudMs > 1600) ||
            nowMs - startedMs > 18000
          ) {
            stopRecordingAndSend();
            return;
          }
          rafLevelRef.current = window.requestAnimationFrame(monitorLevel);
        };
        rafLevelRef.current = window.requestAnimationFrame(monitorLevel);
      }

      recorder.start();
      setPhase('listening');
    } catch {
      stopRecordingHardware();
      setErrorMsg('Microphone permission denied. Type a command below to talk to Ved.');
      setPhase('idle');
    }
  }, [dispatchCommand, language, stopPlayback, stopRecordingAndSend, stopRecordingHardware]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleConfirmDecision = useCallback(
    async (decision: 'CONFIRM' | 'CANCEL') => {
      if (!pendingConfirmation) return;
      const target = pendingConfirmation;
      setPendingConfirmation(null);

      const { url, headers } = resolveVedApiRequest('/api/ved/confirm');

      try {
        let res: Response;
        try {
          res = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              approvalId: target.approvalId,
              decision,
              sessionId: sessionIdRef.current,
            }),
          });
        } catch {
          throw new Error(SERVER_OFFLINE_MESSAGE);
        }

        if (res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504) {
          throw new Error(SERVER_OFFLINE_MESSAGE);
        }

        const data = (await res.json().catch(() => ({}))) as {
          replyText?: string;
          spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
          audioBase64?: string | null;
          audioMime?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || `Confirmation failed (${res.status})`);
        }

        const reply =
          data.replyText ||
          (decision === 'CONFIRM' ? 'Action confirmed.' : 'Action cancelled.');
        setTurns((prev) => [
          ...prev.slice(-12),
          {
            id: `confirm-${Date.now()}`,
            role: 'ved',
            text: reply,
            delegatedAgentName: target.delegatedAgentName,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ]);
        speakResponseAloud(
          reply,
          data.spokenLanguage || 'en-IN',
          data.audioBase64 || null,
          data.audioMime || 'audio/mpeg',
          () => setPhase('idle'),
        );
      } catch (err) {
        setErrorMsg(
          err instanceof Error && err.message ? err.message : SERVER_OFFLINE_MESSAGE,
        );
      }
    },
    [pendingConfirmation, resolveVedApiRequest, speakResponseAloud],
  );

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned || phase === 'delegating') return;
    setTextInput('');
    void dispatchCommand({ text: cleaned });
  };

  const handleOrbClick = () => {
    if (!drawerOpen) {
      setDrawerOpen(true);
      return;
    }
    if (phase === 'listening') {
      stopRecordingAndSend();
    } else if (phase === 'speaking') {
      stopPlayback();
      setPhase('idle');
    } else if (phase === 'idle') {
      void startListening();
    }
  };

  const statusLabel =
    phase === 'listening'
      ? 'Ved is listening…'
      : phase === 'delegating'
        ? `Delegating to ${delegatingTo || 'Ved'}…`
        : phase === 'speaking'
          ? 'Ved is speaking…'
          : 'Ved · Chief-of-Staff Ready';

  return (
    <div
      data-testid="ved-voice-orb-root"
      className={`pointer-events-none fixed right-3.5 z-30 flex flex-col items-end gap-2 ${
        fullScreen ? 'bottom-16 sm:bottom-4' : 'bottom-4'
      }`}
    >
      {/* Collapsible Ved Command & Live Transcript Drawer (solid rgba — zero backdrop-filter over WebGL) */}
      {drawerOpen && (
        <section
          data-testid="ved-voice-drawer"
          aria-label="Ved Chief-of-Staff Live Voice Console"
          className="pointer-events-auto flex w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-[#080d1a] text-slate-100 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-tight text-amber-300">
                  Ved (वेद)
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  Chief-of-Staff · #42
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-300">{statusLabel}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="ved-ring-test-btn"
                onClick={() => {
                  void onRingTest?.();
                }}
                title="Preview & test Samsung One UI Incoming Call screen"
                className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
              >
                <PhoneCall className="h-3 w-3" />
                <span>📞 Ring Test</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !liveMode;
                  setLiveMode(next);
                  if (next && phase === 'idle') {
                    void startListening();
                  } else if (!next && phase === 'listening') {
                    stopRecordingHardware();
                    setPhase('idle');
                  }
                }}
                aria-pressed={liveMode}
                title="Toggle continuous hands-free Live Conversation Mode"
                className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                  liveMode
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Radio className="h-3 w-3" />
                <span>Live</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Minimize Ved Voice drawer"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Language Selector + Live Waveform Meter */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0b1222] px-3 py-2">
            <div
              role="group"
              aria-label="Ved voice language"
              className="flex items-center gap-1"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    language === opt.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {phase === 'listening' && (
              <div className="flex items-center gap-1" aria-label="Live microphone level">
                {[0.3, 0.65, 1, 0.75, 0.4].map((mult, idx) => (
                  <span
                    key={idx}
                    className="w-1 rounded-full bg-amber-400 transition-all duration-75"
                    style={{
                      height: `${Math.max(4, Math.round(4 + audioLevel * 14 * mult))}px`,
                    }}
                  />
                ))}
              </div>
            )}
            {phase === 'speaking' && (
              <button
                type="button"
                onClick={() => {
                  stopPlayback();
                  setPhase('idle');
                }}
                className="inline-flex items-center gap-1 rounded-md border border-rose-500/60 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Square className="h-2.5 w-2.5" />
                <span>Interrupt</span>
              </button>
            )}
          </div>

          {/* Inline CEO Confirm / Cancel Bar for HIGH_RISK ASI09 Actions */}
          {pendingConfirmation && (
            <div
              data-testid="ved-confirmation-bar"
              className="border-b border-amber-500/40 bg-[#1a1306] px-3.5 py-2.5"
            >
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                    CEO Confirmation Required (ASI09)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    {pendingConfirmation.prompt}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleConfirmDecision('CONFIRM')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Confirm</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDecision('CANCEL')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Transcript Feed */}
          <div className="border-b border-slate-800/80">
            <button
              type="button"
              onClick={() => setTranscriptOpen((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200"
            >
              <span>Live Transcript ({turns.length})</span>
              {transcriptOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </button>
            {transcriptOpen && (
              <div className="max-h-48 space-y-2 overflow-y-auto px-3.5 pb-3">
                {turns.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Tap the mic or try a quick command in Marathi, Hindi, or English.
                  </p>
                ) : (
                  turns.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-lg px-2.5 py-1.5 text-xs ${
                        item.role === 'ceo'
                          ? 'ml-6 border border-sky-500/30 bg-sky-950/60 text-sky-100'
                          : 'mr-4 border border-slate-700/80 bg-[#0f172a] text-slate-100'
                      }`}
                    >
                      <div className="mb-0.5 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">
                          {item.role === 'ceo'
                            ? 'CEO'
                            : `Ved${item.delegatedAgentName && item.delegatedAgentName !== 'Ved' ? ` → ${item.delegatedAgentName}` : ''}`}
                        </span>
                        <span>{item.timestamp}</span>
                      </div>
                      <p className="leading-relaxed">{item.text}</p>
                    </div>
                  ))
                )}
                {liveCaption && phase === 'listening' && (
                  <p className="rounded-lg border border-amber-500/40 bg-amber-950/40 px-2.5 py-1.5 text-xs italic text-amber-200">
                    “{liveCaption}”
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quick Founder Prompts */}
          <div className="flex flex-wrap gap-1.5 px-3 pt-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                type="button"
                disabled={phase === 'delegating'}
                onClick={() => void dispatchCommand({ text: q.text })}
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-amber-400/60 hover:text-amber-200 disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Voice Action + Text Fallback Input */}
          <form onSubmit={handleSubmitText} className="flex items-center gap-1.5 p-3">
            <button
              type="button"
              onClick={() => {
                if (phase === 'listening') stopRecordingAndSend();
                else void startListening();
              }}
              aria-label={phase === 'listening' ? 'Tap to Send voice recording' : 'Start speaking to Ved'}
              className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                phase === 'listening'
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/70'
              }`}
            >
              {phase === 'listening' ? (
                <>
                  <MicOff className="h-3.5 w-3.5" />
                  <span>Send</span>
                </>
              ) : (
                <Mic className="h-3.5 w-3.5 text-amber-400" />
              )}
            </button>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="मराठी / हिंदी / English command…"
              className="h-9 min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!textInput.trim() || phase === 'delegating'}
              aria-label="Send text command to Ved"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {errorMsg && (
            <p className="border-t border-rose-500/30 bg-rose-950/50 px-3.5 py-1.5 text-[11px] text-rose-200">
              {errorMsg}
            </p>
          )}
        </section>
      )}

      {/* Floating Minimal Ved Live Voice Orb Button (zero decorative pulse when idle) */}
      <button
        type="button"
        data-testid="ved-voice-orb-button"
        onClick={handleOrbClick}
        aria-label={drawerOpen ? statusLabel : 'Open Ved Live Voice Chief-of-Staff'}
        className={`pointer-events-auto relative inline-flex h-12 items-center gap-2 rounded-full border px-4 text-xs font-semibold shadow-2xl transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
          phase === 'listening'
            ? 'border-amber-400 bg-amber-500 text-slate-950'
            : phase === 'speaking'
              ? 'border-sky-400 bg-sky-600 text-white'
              : phase === 'delegating'
                ? 'border-amber-400/80 bg-[#1a1306] text-amber-200'
                : 'border-amber-400/55 bg-[#090f1d] text-slate-100 hover:border-amber-400'
        }`}
      >
        {/* Active sound ring strictly during live listening/speaking */}
        {(phase === 'listening' || phase === 'speaking') && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-full border-2 border-amber-400/65 animate-ping"
          />
        )}
        {phase === 'speaking' ? (
          <Volume2 className="h-4 w-4 shrink-0" />
        ) : (
          <Mic className="h-4 w-4 shrink-0 text-amber-400" />
        )}
        <span className="whitespace-nowrap">
          {phase === 'listening'
            ? 'Listening…'
            : phase === 'delegating'
              ? `→ ${delegatingTo || 'Ved'}`
              : phase === 'speaking'
                ? 'Ved Speaking'
                : 'Ved Voice'}
        </span>
      </button>
    </div>
  );
}
