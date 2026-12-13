/**
 * CorpOS Part 27 — Minimal Full-Screen Gemini-Live / ChatGPT-Voice UI (`src/components/office3d/VedVoiceOrb.tsx`)
 *
 * Pure dark obsidian (`#06080c`), solid opaque canvas over WebGL (zero blur filters), 60fps GPU-only
 * breathing ambient orb connected to Web Audio `AnalyserNode` for BOTH microphone input
 * AND server-synthesized male WAV audio playback (Sarvam AI `shubh` / Gemini Native `Orus`).
 *
 * Layout:
 *   - Minimized: clean floating orb button in the bottom-right corner of the 3D office
 *   - Expanded: Full-screen (`fixed inset-0 z-50 bg-[#06080c]`) uncluttered live voice canvas:
 *       1. Top Bar (1 clean row): `Ved` + voice badge (`Orus`/`Shubh`) + status dot;
 *          Right: ONLY 2 subtle icon buttons (Transcript drawer toggle + Ring Test)
 *       2. Center Stage (~65% viewport): ONE organic breathing ambient orb + crisp 3-line subtitle
 *       3. Optional collapsed Transcript & Language drawer + ASI09 Confirm/Cancel card
 *       4. Bottom Control Dock (thumb-friendly >=48px): Keyboard toggle | Large Mic | Red Close (`×`)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Keyboard,
  MessageSquare,
  Mic,
  PhoneCall,
  Send,
  Square,
  X,
  XCircle,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../../core/types.ts';
import {
  playVedServerAudio,
  stopSharedVedAudio,
  unlockSharedVedAudio,
  VED_AUDIO_UNAVAILABLE_STATUS,
  type VedIncomingGreetingHandoff,
} from './vedSpeechFallback.ts';

export type VedLanguageChoice = 'auto' | 'mr-IN' | 'hi-IN' | 'en-IN';
type VedOrbPhase = 'idle' | 'listening' | 'thinking' | 'speaking';

interface VedTurnMessage {
  id: string;
  role: 'ceo' | 'ved';
  text: string;
  delegatedAgentId?: string;
  delegatedAgentName?: string;
  intent?: string;
  timestamp: string;
}

interface VedPendingApprovalCard {
  approvalId: string;
  prompt: string;
  delegatedAgentId: string;
  delegatedAgentName: string;
}

export interface VedVoiceOrbProps {
  state: PersistedCorpState;
  kernelConfig?: KernelConnectionConfig;
  fullScreen?: boolean;
  liveListenSignal?: number;
  incomingHandoff?: VedIncomingGreetingHandoff | null;
  onDelegatedAgentChange?: (agentId: string | null) => void;
  onFocusAgent?: (agentId: string) => void;
  onRingTest?: () => Promise<boolean | void> | void;
}

const LANGUAGE_OPTIONS: ReadonlyArray<{ id: VedLanguageChoice; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'mr-IN', label: 'मराठी' },
  { id: 'hi-IN', label: 'हिंदी' },
  { id: 'en-IN', label: 'English' },
];

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: {
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function formatVoiceBadge(voiceName?: string | null, provider?: string | null): string {
  const cleaned = String(voiceName || '').trim();
  if (cleaned) {
    if (cleaned.toLowerCase() === 'shubh') return 'Shubh';
    if (cleaned.toLowerCase() === 'orus') return 'Orus';
    if (cleaned.includes('Manohar')) return 'Manohar';
    if (cleaned.includes('Madhur')) return 'Madhur';
    if (cleaned.includes('Prabhat')) return 'Prabhat';
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return provider === 'sarvam' ? 'Shubh' : 'Orus';
}

function formatPhaseStatus(phase: VedOrbPhase, spokenLanguage: VedLanguageChoice): string {
  if (spokenLanguage === 'en-IN') {
    if (phase === 'listening') return 'Listening…';
    if (phase === 'thinking') return 'Thinking…';
    if (phase === 'speaking') return 'Speaking…';
    return 'Ready';
  }
  if (spokenLanguage === 'hi-IN') {
    if (phase === 'listening') return 'सुन रहा हूँ…';
    if (phase === 'thinking') return 'सोच रहा हूँ…';
    if (phase === 'speaking') return 'बोल रहा हूँ…';
    return 'तैयार';
  }
  if (phase === 'listening') return 'ऐकतोय…';
  if (phase === 'thinking') return 'विचार करतोय…';
  if (phase === 'speaking') return 'बोलतोय…';
  return 'तयार';
}

function getPreferredMediaRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return 'audio/webm';
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const idx = raw.indexOf(',');
      resolve(idx >= 0 ? raw.slice(idx + 1) : raw);
    };
    reader.onerror = () => reject(new Error('audio_encode_failed'));
    reader.readAsDataURL(blob);
  });
}

export function VedVoiceOrb({
  state: _state,
  kernelConfig,
  fullScreen = true,
  liveListenSignal = 0,
  incomingHandoff = null,
  onDelegatedAgentChange,
  onFocusAgent,
  onRingTest,
}: VedVoiceOrbProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [phase, setPhase] = useState<VedOrbPhase>('idle');
  const [language, setLanguage] = useState<VedLanguageChoice>('auto');
  const [voiceBadge, setVoiceBadge] = useState<string>('Orus');
  const [liveCaption, setLiveCaption] = useState('');
  const [latestSubtitle, setLatestSubtitle] = useState(
    'नमस्कार साहेब, बोला — मी वेद बोलतोय.',
  );
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [ringTesting, setRingTesting] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<VedPendingApprovalCard | null>(null);
  const [turns, setTurns] = useState<VedTurnMessage[]>([
    {
      id: 'ved-welcome',
      role: 'ved',
      text: 'नमस्कार साहेब, बोला — मी वेद बोलतोय.',
      delegatedAgentId: 'ops-chief-of-staff',
      delegatedAgentName: 'Ved',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const sessionIdRef = useRef<string>('ved-web-live-session');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const activeAnalyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const speechTranscriptRef = useRef<string>('');
  const lastLiveListenSignalRef = useRef<number>(liveListenSignal);
  const lastHandoffSeqRef = useRef<number>(0);
  const textInputRef = useRef<HTMLInputElement | null>(null);

  const stopMeterLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    activeAnalyserRef.current = null;
    setAudioLevel(0);
  }, []);

  const startMeterLoop = useCallback(
    (analyser: AnalyserNode | null) => {
      stopMeterLoop();
      if (!analyser) return;
      activeAnalyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!activeAnalyserRef.current) return;
        activeAnalyserRef.current.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          const normalized = (data[i] - 128) / 128;
          sum += normalized * normalized;
        }
        const rms = Math.sqrt(sum / data.length);
        setAudioLevel(Math.min(1, rms * 3.8));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [stopMeterLoop],
  );

  const cleanupMicResources = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close().catch(() => {
        // ignore
      });
      micAudioCtxRef.current = null;
    }
    stopMeterLoop();
  }, [stopMeterLoop]);

  const stopAllPlayback = useCallback(() => {
    stopSharedVedAudio();
    stopMeterLoop();
    // Ensure zero stray browser speechSynthesis audio ever runs
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, [stopMeterLoop]);

  useEffect(() => {
    return () => {
      cleanupMicResources();
      stopAllPlayback();
    };
  }, [cleanupMicResources, stopAllPlayback]);

  useEffect(() => {
    if (keyboardOpen) {
      setTimeout(() => textInputRef.current?.focus(), 60);
    }
  }, [keyboardOpen]);

  const appendTurn = useCallback((turn: Omit<VedTurnMessage, 'id' | 'timestamp'>) => {
    setTurns((prev) => [
      ...prev.slice(-15),
      {
        ...turn,
        id: `${turn.role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, []);

  const playServerAudioResponse = useCallback(
    async (
      audioBase64: string | null | undefined,
      mimeType: string | null | undefined,
    ) => {
      if (!audioBase64) {
        setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
        setPhase('idle');
        return;
      }

      setAudioNotice(null);
      setPhase('speaking');
      const started = await playVedServerAudio({
        audioBase64,
        mimeType: mimeType || 'audio/wav',
        onStart: (analyser) => {
          setPhase('speaking');
          startMeterLoop(analyser);
        },
        onEnd: () => {
          stopMeterLoop();
          setPhase('idle');
        },
        onError: () => {
          stopMeterLoop();
          setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
          setPhase('idle');
        },
      });

      if (!started) {
        stopMeterLoop();
        setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
        setPhase('idle');
      }
    },
    [startMeterLoop, stopMeterLoop],
  );

  // Seamless handoff from Incoming Call Answer -> Full-Screen Ved Live Audio
  useEffect(() => {
    if (!incomingHandoff || incomingHandoff.seq <= lastHandoffSeqRef.current) {
      return;
    }
    lastHandoffSeqRef.current = incomingHandoff.seq;
    setIsOpen(true);
    setDrawerOpen(false);
    setKeyboardOpen(false);
    setErrorBanner(null);
    setLiveCaption('');
    setLatestSubtitle(incomingHandoff.replyText);
    setVoiceBadge(formatVoiceBadge(incomingHandoff.voiceName, incomingHandoff.provider));
    appendTurn({
      role: 'ved',
      text: incomingHandoff.replyText,
      delegatedAgentId: 'ops-chief-of-staff',
      delegatedAgentName: 'Ved',
      intent: 'incoming_call_greeting',
    });
    void playServerAudioResponse(incomingHandoff.audioBase64, incomingHandoff.mimeType);
  }, [incomingHandoff, appendTurn, playServerAudioResponse]);

  const buildVedHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = kernelConfig?.bearerToken?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, [kernelConfig?.bearerToken]);

  const resolveVedEndpoint = useCallback(
    (apiPath: string): string => {
      const explicitBase =
        kernelConfig?.mode === 'termux_kernel' && kernelConfig?.baseUrl
          ? kernelConfig.baseUrl.replace(/\/$/, '')
          : '';
      return explicitBase ? `${explicitBase}${apiPath}` : apiPath;
    },
    [kernelConfig?.baseUrl, kernelConfig?.mode],
  );

  const sendVedCommand = useCallback(
    async (payload: { text?: string; audioBase64?: string; audioMime?: string; filename?: string }) => {
      const spokenText = payload.text?.trim() || '';
      const hasAudio = Boolean(payload.audioBase64 && payload.audioBase64.length > 0);
      if (!spokenText && !hasAudio) {
        setPhase('idle');
        return;
      }

      stopAllPlayback();
      setErrorBanner(null);
      setAudioNotice(null);
      setPhase('thinking');

      if (spokenText) {
        setLiveCaption(spokenText);
        appendTurn({ role: 'ceo', text: spokenText });
      } else {
        setLiveCaption('ऑडिओ समजून घेतोय…');
      }

      try {
        const resp = await fetch(resolveVedEndpoint('/api/ved/voice'), {
          method: 'POST',
          headers: buildVedHeaders(),
          body: JSON.stringify({
            text: spokenText || undefined,
            audioBase64: hasAudio ? payload.audioBase64 : undefined,
            audioMime: hasAudio ? payload.audioMime || 'audio/webm' : undefined,
            filename: hasAudio ? payload.filename || 'ved-voice.webm' : undefined,
            sessionId: sessionIdRef.current,
            language,
          }),
        });

        if (resp.status === 401 || resp.status === 403) {
          throw new Error(
            'Server authentication rejected (401). Start `node cli.mjs serve` and open via Vite local proxy.',
          );
        }
        if (resp.status === 404 || resp.status >= 502) {
          throw new Error('Server offline — start node cli.mjs serve');
        }
        if (!resp.ok) {
          const errJson = (await resp.json().catch(() => null)) as { error?: string } | null;
          throw new Error(errJson?.error || `Ved server error (${resp.status})`);
        }

        const data = (await resp.json()) as {
          ok: boolean;
          intent: string;
          transcript: string;
          replyText: string;
          spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN';
          provider?: string;
          voiceName?: string;
          voiceUsed?: string;
          audioBase64?: string | null;
          mimeType?: string;
          audioMime?: string;
          delegatedAgentId: string;
          delegatedAgentName: string;
          requiresConfirmation?: boolean;
          approvalId?: string | null;
          prompt?: string | null;
        };

        if (!spokenText && data.transcript) {
          appendTurn({ role: 'ceo', text: data.transcript });
        }

        setLiveCaption('');
        setLatestSubtitle(data.replyText);
        setVoiceBadge(formatVoiceBadge(data.voiceName || data.voiceUsed, data.provider));

        appendTurn({
          role: 'ved',
          text: data.replyText,
          delegatedAgentId: data.delegatedAgentId,
          delegatedAgentName: data.delegatedAgentName,
          intent: data.intent,
        });

        if (data.delegatedAgentId) {
          onDelegatedAgentChange?.(data.delegatedAgentId);
          onFocusAgent?.(data.delegatedAgentId);
        }

        if (data.requiresConfirmation && data.approvalId) {
          setPendingApproval({
            approvalId: data.approvalId,
            prompt: data.prompt || data.replyText,
            delegatedAgentId: data.delegatedAgentId,
            delegatedAgentName: data.delegatedAgentName,
          });
        } else {
          setPendingApproval(null);
        }

        await playServerAudioResponse(data.audioBase64, data.mimeType || data.audioMime || 'audio/wav');
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : String(err);
        const isOffline =
          rawMsg.includes('Failed to fetch') ||
          rawMsg.includes('NetworkError') ||
          rawMsg.includes('ECONNREFUSED') ||
          rawMsg.includes('Server offline');
        setErrorBanner(isOffline ? 'Server offline — start node cli.mjs serve' : rawMsg);
        setLiveCaption('');
        setPhase('idle');
      }
    },
    [
      appendTurn,
      buildVedHeaders,
      language,
      onDelegatedAgentChange,
      onFocusAgent,
      playServerAudioResponse,
      resolveVedEndpoint,
      stopAllPlayback,
    ],
  );

  const handleConfirmDecision = useCallback(
    async (decision: 'CONFIRM' | 'CANCEL') => {
      if (!pendingApproval) return;
      unlockSharedVedAudio();
      const target = pendingApproval;
      setPendingApproval(null);
      setPhase('thinking');
      setErrorBanner(null);
      setAudioNotice(null);

      try {
        const resp = await fetch(resolveVedEndpoint('/api/ved/confirm'), {
          method: 'POST',
          headers: buildVedHeaders(),
          body: JSON.stringify({
            approvalId: target.approvalId,
            decision,
            sessionId: sessionIdRef.current,
          }),
        });
        if (!resp.ok) {
          throw new Error(
            resp.status === 404 || resp.status >= 502
              ? 'Server offline — start node cli.mjs serve'
              : `Confirmation failed (${resp.status})`,
          );
        }
        const data = (await resp.json()) as {
          replyText: string;
          spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN';
          provider?: string;
          voiceName?: string;
          voiceUsed?: string;
          audioBase64?: string | null;
          mimeType?: string;
          audioMime?: string;
        };

        setLatestSubtitle(data.replyText);
        if (data.voiceName || data.voiceUsed) {
          setVoiceBadge(formatVoiceBadge(data.voiceName || data.voiceUsed, data.provider));
        }
        appendTurn({
          role: 'ved',
          text: data.replyText,
          delegatedAgentId: target.delegatedAgentId,
          delegatedAgentName: target.delegatedAgentName,
        });
        await playServerAudioResponse(data.audioBase64, data.mimeType || data.audioMime || 'audio/wav');
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : String(err);
        const isOffline =
          rawMsg.includes('Failed to fetch') ||
          rawMsg.includes('NetworkError') ||
          rawMsg.includes('Server offline');
        setErrorBanner(isOffline ? 'Server offline — start node cli.mjs serve' : rawMsg);
        setPhase('idle');
      }
    },
    [appendTurn, buildVedHeaders, pendingApproval, playServerAudioResponse, resolveVedEndpoint],
  );

  const stopListening = useCallback(() => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    } else {
      const capturedText = speechTranscriptRef.current.trim();
      cleanupMicResources();
      if (capturedText) {
        void sendVedCommand({ text: capturedText });
      } else {
        setPhase('idle');
        setLiveCaption('');
      }
    }
  }, [cleanupMicResources, sendVedCommand]);

  const startListening = useCallback(async () => {
    // Synchronously unlock Android Chrome HTMLAudioElement during the user's mic tap gesture
    unlockSharedVedAudio();
    stopAllPlayback();
    setErrorBanner(null);
    setAudioNotice(null);
    setIsOpen(true);
    setLiveCaption('');
    speechTranscriptRef.current = '';
    recordedChunksRef.current = [];

    try {
      let hasStream = false;
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        hasStream = true;

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          micAudioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.8;
          source.connect(analyser);
          startMeterLoop(analyser);
        }

        if (typeof MediaRecorder !== 'undefined') {
          const preferredMime = getPreferredMediaRecorderMime();
          const recorder = preferredMime
            ? new MediaRecorder(stream, { mimeType: preferredMime })
            : new MediaRecorder(stream);
          recorderRef.current = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              recordedChunksRef.current.push(ev.data);
            }
          };

          recorder.onstop = async () => {
            const chunks = recordedChunksRef.current;
            const recordedMime = recorder.mimeType || preferredMime || 'audio/webm';
            recorderRef.current = null;
            cleanupMicResources();

            const liveText = speechTranscriptRef.current.trim();
            if (chunks.length > 0) {
              try {
                const audioBlob = new Blob(chunks, { type: recordedMime });
                if (audioBlob.size > 256) {
                  const audioBase64 = await blobToBase64(audioBlob);
                  const ext = recordedMime.includes('ogg')
                    ? 'ogg'
                    : recordedMime.includes('mp4')
                      ? 'mp4'
                      : 'webm';
                  void sendVedCommand({
                    audioBase64,
                    audioMime: recordedMime,
                    filename: `ved-voice.${ext}`,
                    text: liveText || undefined,
                  });
                  return;
                }
              } catch {
                // Fall through to liveText check
              }
            }

            if (liveText) {
              void sendVedCommand({ text: liveText });
              return;
            }

            setPhase('idle');
            setLiveCaption('');
            setErrorBanner(
              'आवाज रेकॉर्ड झाला नाही — पुन्हा बोलून पहा किंवा खाली कीबोर्डवर टाइप करा.',
            );
          };

          recorder.start(250);
        }
      }

      const SpeechCtor = getSpeechRecognitionCtor();
      if (SpeechCtor) {
        const recognition = new SpeechCtor();
        recognition.lang = language === 'auto' ? 'mr-IN' : language;
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let combined = '';
          let isFinal = false;
          for (let i = 0; i < event.results.length; i += 1) {
            const item = event.results[i];
            if (item?.[0]?.transcript) {
              combined += item[0].transcript;
            }
            if (item?.isFinal) isFinal = true;
          }
          if (combined.trim()) {
            speechTranscriptRef.current = combined.trim();
            setLiveCaption(combined.trim());
          }
          if (isFinal && recorderRef.current && recorderRef.current.state !== 'inactive') {
            recorderRef.current.stop();
          }
        };
        recognition.onerror = () => {
          // MediaRecorder blob -> Groq Whisper handles transcription cleanly
        };
        recognition.onend = () => {
          if (recorderRef.current && recorderRef.current.state !== 'inactive') {
            try {
              recorderRef.current.stop();
            } catch {
              // ignore
            }
          }
        };
        recognitionRef.current = recognition;
        recognition.start();
      } else if (!hasStream) {
        setErrorBanner(
          'मायक्रोफोन उपलब्ध नाही — खाली कीबोर्ड आयकॉन दाबून टाइप करा.',
        );
        setKeyboardOpen(true);
        setPhase('idle');
        return;
      }

      setPhase('listening');
    } catch {
      cleanupMicResources();
      setErrorBanner(
        'मायक्रोफोन परवानगी नाकारली आहे — कीबोर्ड आयकॉन दाबून टाइप करा.',
      );
      setKeyboardOpen(true);
      setPhase('idle');
    }
  }, [cleanupMicResources, language, sendVedCommand, startMeterLoop, stopAllPlayback]);

  // Open Ved Live listening when triggered from external signal
  useEffect(() => {
    if (liveListenSignal > lastLiveListenSignalRef.current) {
      lastLiveListenSignalRef.current = liveListenSignal;
      setIsOpen(true);
      void startListening();
    }
  }, [liveListenSignal, startListening]);

  const handleCloseFullScreen = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null;
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
      recorderRef.current = null;
    }
    cleanupMicResources();
    stopAllPlayback();
    setPhase('idle');
    setLiveCaption('');
    setDrawerOpen(false);
    setKeyboardOpen(false);
    setIsOpen(false);
  }, [cleanupMicResources, stopAllPlayback]);

  const handleMicButtonTap = useCallback(() => {
    unlockSharedVedAudio();
    if (phase === 'listening') {
      stopListening();
    } else if (phase === 'speaking') {
      stopAllPlayback();
      void startListening();
    } else if (phase === 'idle') {
      void startListening();
    }
  }, [phase, startListening, stopAllPlayback, stopListening]);

  const handleRingTest = useCallback(async () => {
    if (ringTesting) return;
    unlockSharedVedAudio();
    setRingTesting(true);
    setErrorBanner(null);
    try {
      if (onRingTest) {
        const ok = await onRingTest();
        if (ok === false) {
          setErrorBanner('Server offline — start node cli.mjs serve');
        } else {
          setDrawerOpen(false);
          setIsOpen(false);
        }
        return;
      }
      const resp = await fetch(resolveVedEndpoint('/api/ved/call/trigger'), {
        method: 'POST',
        headers: buildVedHeaders(),
        body: JSON.stringify({ instant: true, testRing: true }),
      });
      if (!resp.ok) {
        throw new Error('Server offline — start node cli.mjs serve');
      }
      setDrawerOpen(false);
      setIsOpen(false);
    } catch {
      setErrorBanner('Server offline — start node cli.mjs serve');
    } finally {
      setRingTesting(false);
    }
  }, [buildVedHeaders, onRingTest, resolveVedEndpoint, ringTesting]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned || phase === 'thinking') return;
    unlockSharedVedAudio();
    setTextInput('');
    setKeyboardOpen(false);
    void sendVedCommand({ text: cleaned });
  };

  // GPU-only organic orb scaling from real Web Audio AnalyserNode amplitude
  const coreScale =
    phase === 'listening'
      ? 1.04 + audioLevel * 0.24
      : phase === 'speaking'
        ? 1.06 + audioLevel * 0.28
        : phase === 'thinking'
          ? 0.96
          : 1;

  const haloScale =
    phase === 'listening'
      ? 1.18 + audioLevel * 0.36
      : phase === 'speaking'
        ? 1.24 + audioLevel * 0.42
        : phase === 'thinking'
          ? 1.08
          : 1.06;

  const statusText = formatPhaseStatus(phase, language);
  const subtitleDisplay = liveCaption.trim() || latestSubtitle;

  return (
    <>
      {/* Minimized Floating Trigger Orb in Bottom-Right of 3D Office */}
      {!isOpen && (
        <div
          className={`pointer-events-auto z-30 ${
            fullScreen
              ? 'fixed bottom-20 right-4 sm:bottom-6 sm:right-6'
              : 'absolute bottom-14 right-3'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              unlockSharedVedAudio();
              setIsOpen(true);
            }}
            aria-label="Open Ved Live Voice"
            data-testid="ved-voice-orb-btn"
            className="group relative flex h-14 w-14 min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-sky-400/35 bg-[#06080c] text-sky-100 shadow-[0_8px_28px_rgba(2,6,23,0.85)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
          >
            <span
              className="pointer-events-none absolute inset-1.5 rounded-full opacity-90"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #38bdf8 0%, #1d4ed8 55%, #06080c 100%)',
              }}
            />
            <Mic className="relative z-10 h-5 w-5 text-white" />
            <span className="pointer-events-none absolute -top-2 right-0 rounded-full border border-sky-400/40 bg-[#06080c] px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-sky-200">
              Ved
            </span>
          </button>
        </div>
      )}

      {/* Full-Screen Minimal Gemini-Live / ChatGPT-Voice Canvas (#06080c, solid opaque surface) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ved Live Voice"
          data-testid="ved-voice-fullscreen"
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#06080c] text-slate-100 select-none"
          style={{
            paddingTop: 'max(16px, env(safe-area-inset-top))',
            paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
          }}
        >
          {/* 1. Minimal Top Bar — Single Clean Row */}
          <header className="relative z-20 mx-auto flex w-full max-w-xl items-center justify-between px-5 py-2">
            <div className="flex items-center gap-2.5">
              <span className="text-base font-semibold tracking-tight text-white">
                Ved
              </span>
              <span className="rounded-md border border-slate-800 bg-[#0d121d] px-2 py-0.5 font-mono text-[11px] font-medium text-sky-300">
                {voiceBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <span
                  className={`h-2 w-2 rounded-full ${
                    phase === 'listening'
                      ? 'bg-emerald-400 animate-pulse'
                      : phase === 'speaking'
                        ? 'bg-sky-400 animate-pulse'
                        : phase === 'thinking'
                          ? 'bg-amber-400 animate-pulse'
                          : 'bg-slate-600'
                  }`}
                />
                <span>{statusText}</span>
              </span>
            </div>

            {/* ONLY 2 subtle icon buttons in Top Bar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleRingTest()}
                disabled={ringTesting}
                aria-label="📞 Ring Test"
                title="📞 Ring Test"
                data-testid="ved-ring-test-btn"
                className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-800/90 bg-[#0d121d] text-slate-300 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-sky-500/40 hover:text-sky-200 active:scale-[0.96] disabled:opacity-50"
              >
                <PhoneCall className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-label="Transcript and voice options"
                aria-expanded={drawerOpen}
                className={`flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] ${
                  drawerOpen
                    ? 'border-sky-500/50 bg-[#111b2e] text-sky-200'
                    : 'border-slate-800/90 bg-[#0d121d] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <MessageSquare className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* 2. Center Stage (~65% Viewport): Single Organic Breathing Ambient Orb + Crisp Subtitle */}
          <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6">
            <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
              {/* Outer atmospheric sapphire/indigo aura (GPU transform + opacity only) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-60 w-60 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{
                  transform: `scale(${haloScale})`,
                  opacity: phase === 'idle' ? 0.32 : 0.65,
                  background:
                    phase === 'listening'
                      ? 'radial-gradient(circle, rgba(34,211,238,0.42) 0%, rgba(29,78,216,0.22) 48%, rgba(6,8,12,0) 74%)'
                      : phase === 'speaking'
                        ? 'radial-gradient(circle, rgba(56,189,248,0.48) 0%, rgba(99,102,241,0.28) 50%, rgba(6,8,12,0) 75%)'
                        : phase === 'thinking'
                          ? 'radial-gradient(circle, rgba(129,140,248,0.38) 0%, rgba(30,58,138,0.22) 52%, rgba(6,8,12,0) 75%)'
                          : 'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(30,64,175,0.16) 52%, rgba(6,8,12,0) 74%)',
                }}
              />

              {/* Mid cyan/indigo fluid layer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-44 w-44 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{
                  transform: `scale(${coreScale * 1.06})`,
                  opacity: phase === 'idle' ? 0.58 : 0.9,
                  background:
                    phase === 'listening'
                      ? 'radial-gradient(circle at 38% 32%, rgba(103,232,249,0.72) 0%, rgba(37,99,235,0.52) 55%, rgba(15,23,42,0.1) 100%)'
                      : 'radial-gradient(circle at 38% 32%, rgba(96,165,250,0.72) 0%, rgba(79,70,229,0.56) 58%, rgba(15,23,42,0.12) 100%)',
                }}
              />

              {/* Core luminous breathing sphere */}
              <button
                type="button"
                onClick={handleMicButtonTap}
                aria-label={phase === 'listening' ? 'Stop listening' : 'Tap orb to speak with Ved'}
                className="relative z-10 h-32 w-32 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-sky-400"
                style={{
                  transform: `scale(${coreScale})`,
                  background:
                    phase === 'listening'
                      ? 'radial-gradient(circle at 32% 28%, #a5f3fc 0%, #22d3ee 32%, #2563eb 72%, #0f172a 100%)'
                      : phase === 'speaking'
                        ? 'radial-gradient(circle at 32% 28%, #e0f2fe 0%, #38bdf8 34%, #4f46e5 74%, #0f172a 100%)'
                        : phase === 'thinking'
                          ? 'radial-gradient(circle at 32% 28%, #c7d2fe 0%, #6366f1 42%, #1e3a8a 80%, #0f172a 100%)'
                          : 'radial-gradient(circle at 32% 28%, #bae6fd 0%, #0ea5e9 38%, #1d4ed8 76%, #0b1120 100%)',
                  boxShadow:
                    phase === 'speaking'
                      ? '0 0 56px rgba(56, 189, 248, 0.36)'
                      : phase === 'listening'
                        ? '0 0 52px rgba(34, 211, 238, 0.34)'
                        : '0 0 38px rgba(37, 99, 235, 0.26)',
                }}
              />
            </div>

            {/* Single Clean Subtitle Area (max 3 lines, generous line-height, calm legibility) */}
            <div className="mt-6 w-full max-w-md text-center">
              <p
                className="line-clamp-3 text-lg font-normal leading-relaxed tracking-[-0.01em] text-slate-100 sm:text-xl"
                aria-live="polite"
              >
                {subtitleDisplay}
              </p>

              {audioNotice && (
                <p className="mt-2.5 text-xs font-medium text-slate-400">
                  {audioNotice}
                </p>
              )}

              {errorBanner && (
                <p className="mt-3 rounded-xl border border-rose-500/30 bg-[#1a0d12] px-3.5 py-2 text-xs text-rose-200">
                  {errorBanner}
                </p>
              )}
            </div>

            {/* ASI09 High-Risk 1-Click Confirm / Cancel Bar (only when needed) */}
            {pendingApproval && (
              <div className="mt-5 w-full max-w-md rounded-2xl border border-amber-500/35 bg-[#12100b] p-4">
                <p className="text-xs leading-relaxed text-amber-100">
                  {pendingApproval.prompt}
                </p>
                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleConfirmDecision('CONFIRM')}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.96] hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmDecision('CANCEL')}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#161b26] px-4 text-sm font-semibold text-slate-200 transition-transform duration-150 active:scale-[0.96] hover:bg-[#1f2636]"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </main>

          {/* 3. Thumb-Friendly Bottom Control Dock */}
          <footer className="relative z-20 mx-auto w-full max-w-md px-6 pt-2">
            {/* Optional Sleek Keyboard Input Bar (hidden until Keyboard icon tapped) */}
            {keyboardOpen && (
              <form
                onSubmit={handleTextSubmit}
                className="mb-5 flex items-center gap-2 rounded-2xl border border-slate-800 bg-[#0d121d] p-1.5"
              >
                <input
                  ref={textInputRef}
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="वेदला संदेश लिहा…"
                  className="min-h-[44px] flex-1 bg-transparent px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!textInput.trim() || phase === 'thinking'}
                  aria-label="Send message to Ved"
                  className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-sky-600 text-white transition-transform duration-150 active:scale-[0.96] disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* 3 Clean Circular Controls: Keyboard | Large Mic | Red Close (×) */}
            <div className="flex items-center justify-between px-4">
              <button
                type="button"
                onClick={() => setKeyboardOpen((prev) => !prev)}
                aria-label="Toggle text input"
                aria-pressed={keyboardOpen}
                className={`flex h-14 w-14 min-h-[48px] min-w-[48px] items-center justify-center rounded-full border transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] ${
                  keyboardOpen
                    ? 'border-sky-400/50 bg-[#132038] text-sky-200'
                    : 'border-slate-800 bg-[#111622] text-slate-300 hover:text-white'
                }`}
              >
                <Keyboard className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleMicButtonTap}
                disabled={phase === 'thinking'}
                aria-label={
                  phase === 'listening'
                    ? 'Stop recording and send to Ved'
                    : phase === 'speaking'
                      ? 'Interrupt Ved and speak'
                      : 'Speak to Ved'
                }
                className={`flex h-[76px] w-[76px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full text-white transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] disabled:opacity-50 ${
                  phase === 'listening'
                    ? 'bg-emerald-500 shadow-[0_0_32px_rgba(16,185,129,0.45)]'
                    : phase === 'speaking'
                      ? 'bg-sky-500 shadow-[0_0_32px_rgba(14,165,233,0.45)]'
                      : 'bg-white text-[#06080c] shadow-[0_6px_28px_rgba(255,255,255,0.18)]'
                }`}
              >
                {phase === 'listening' ? (
                  <Square className="h-7 w-7 fill-current text-white" />
                ) : (
                  <Mic
                    className={`h-7 w-7 ${
                      phase === 'speaking' ? 'text-white' : 'text-[#06080c]'
                    }`}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={handleCloseFullScreen}
                aria-label="End live voice session"
                className="flex h-14 w-14 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#E74C3C] text-white shadow-[0_6px_24px_rgba(231,76,60,0.35)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] hover:bg-[#dc4232]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </footer>

          {/* Optional Collapsed Transcript & Language Drawer */}
          {drawerOpen && (
            <aside
              aria-label="Conversation transcript and settings"
              className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-h-[72dvh] w-full max-w-xl flex-col rounded-t-3xl border-t border-slate-800 bg-[#0b0f18] px-5 pb-6 pt-4 shadow-[0_-16px_48px_rgba(0,0,0,0.75)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Transcript & Voice</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close transcript drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#151c2c] text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Language Preference (inside collapsed drawer — keeps main canvas uncluttered) */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`min-h-[36px] rounded-lg px-3 text-xs font-medium ${
                        language === opt.id
                          ? 'bg-sky-600 text-white'
                          : 'border border-slate-800 bg-[#111726] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void handleRingTest()}
                  disabled={ringTesting}
                  className="min-h-[36px] rounded-lg border border-emerald-500/35 bg-emerald-950/60 px-3 text-xs font-semibold text-emerald-200 active:scale-[0.96] disabled:opacity-50"
                >
                  {ringTesting ? 'Ringing…' : '📞 Ring Test'}
                </button>
              </div>

              {/* Conversation History */}
              <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                {turns.map((turn) => (
                  <div
                    key={turn.id}
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      turn.role === 'ceo'
                        ? 'ml-8 bg-[#14223b] text-sky-100'
                        : 'mr-8 border border-slate-800/80 bg-[#101624] text-slate-200'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium">
                        {turn.role === 'ceo' ? 'You' : turn.delegatedAgentName || 'Ved'}
                      </span>
                      <span>{turn.timestamp}</span>
                    </div>
                    <p>{turn.text}</p>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      )}
    </>
  );
}
