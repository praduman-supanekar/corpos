/**
 * CorpOS Ved Live Voice UI — 3D Holographic Core & Draggable Thumb-Friendly Controls
 * (`src/components/office3d/VedVoiceOrb.tsx`)
 *
 * Pure dark obsidian (`#06080c` / `#030508`), solid opaque canvas over WebGL (zero blur filters),
 * 60fps photorealistic Three.js WebGL holographic core (`VedHoloCore`) + 32-bar live waveform
 * connected to Web Audio `AnalyserNode` for BOTH microphone input AND server-synthesized male
 * WAV audio playback (Sarvam AI `shubh` / Gemini Native `Orus`).
 *
 * Draggable Thumb-Friendly Controls (Pointer Events + `touch-action: none` + `localStorage`):
 *   - Floating Ved launcher button (`corpos_ved_launcher_pos`) on main 3D HQ screen
 *   - Mic record button (`corpos_ved_mic_pos`) inside full-screen Ved Live view
 *   - Speaker audio mute/unmute button (`corpos_ved_speaker_pos`) inside full-screen Ved Live view
 *   - Clean tap (< 8px) vs. smooth GPU `translate3d` drag (>= 8px) with safe 12px viewport clamping
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  GripHorizontal,
  Keyboard,
  MessageSquare,
  Mic,
  PhoneCall,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../../core/types.ts';
import {
  isSharedVedAudioMuted,
  playVedServerAudio,
  setSharedVedAudioMuted,
  stopSharedVedAudio,
  unlockSharedVedAudio,
  VED_AUDIO_UNAVAILABLE_STATUS,
  type VedIncomingGreetingHandoff,
} from './vedSpeechFallback.ts';

const LazyVedHoloCore = lazy(() =>
  import('./VedHoloCore.tsx').then((m) => ({ default: m.VedHoloCore })),
);

export type VedLanguageChoice = 'auto' | 'mr-IN' | 'hi-IN' | 'en-IN';
type VedOrbPhase = 'idle' | 'listening' | 'thinking' | 'speaking';

const STORAGE_KEY_LAUNCHER = 'corpos_ved_launcher_pos';
const STORAGE_KEY_MIC = 'corpos_ved_mic_pos';
const STORAGE_KEY_SPEAKER = 'corpos_ved_speaker_pos';
const DRAG_THRESHOLD_PX = 8;
const VIEWPORT_MARGIN_PX = 12;

interface Point2D {
  x: number;
  y: number;
}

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
  askPromptSignal?: { seq: number; prompt: string } | null;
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

function getViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: 390, height: 844 };
  }
  return {
    width: window.visualViewport?.width ?? window.innerWidth,
    height: window.visualViewport?.height ?? window.innerHeight,
  };
}

function clampToViewport(pos: Point2D, controlSize: number): Point2D {
  const { width, height } = getViewportSize();
  const maxX = Math.max(VIEWPORT_MARGIN_PX, width - controlSize - VIEWPORT_MARGIN_PX);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, height - controlSize - VIEWPORT_MARGIN_PX);
  return {
    x: Math.round(Math.min(maxX, Math.max(VIEWPORT_MARGIN_PX, pos.x))),
    y: Math.round(Math.min(maxY, Math.max(VIEWPORT_MARGIN_PX, pos.y))),
  };
}

function readStoredPosition(storageKey: string, controlSize: number): Point2D | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Point2D>;
    if (
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y)
    ) {
      return clampToViewport({ x: parsed.x, y: parsed.y }, controlSize);
    }
  } catch {
    // ignore storage read failure
  }
  return null;
}

function writeStoredPosition(storageKey: string, pos: Point2D): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ x: pos.x, y: pos.y }));
  } catch {
    // ignore quota / private-mode storage error
  }
}

function useDraggableControl(options: {
  storageKey: string;
  controlSize: number;
  getDefaultPosition: () => Point2D;
  onTap: () => void;
  disabled?: boolean;
}) {
  const { storageKey, controlSize, getDefaultPosition, onTap, disabled = false } = options;

  const [pos, setPos] = useState<Point2D>(() => {
    return (
      readStoredPosition(storageKey, controlSize) ??
      clampToViewport(getDefaultPosition(), controlSize)
    );
  });
  const [isDragging, setIsDragging] = useState(false);

  const posRef = useRef<Point2D>(pos);
  const onTapRef = useRef(onTap);
  const disabledRef = useRef(disabled);
  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    didDrag: boolean;
  }>({
    active: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    didDrag: false,
  });

  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  // Keep button safely clamped inside viewport across resizes & mobile orientation changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setPos((prev) => {
        const clamped = clampToViewport(prev, controlSize);
        if (clamped.x === prev.x && clamped.y === prev.y) return prev;
        return clamped;
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, [controlSize]);

  const resetPosition = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
    const next = clampToViewport(getDefaultPosition(), controlSize);
    posRef.current = next;
    setPos(next);
  }, [controlSize, getDefaultPosition, storageKey]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      didDrag: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported in test env
    }
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const ps = pointerStateRef.current;
      if (!ps.active || ps.pointerId !== e.pointerId) return;
      const dx = e.clientX - ps.startClientX;
      const dy = e.clientY - ps.startClientY;
      if (!ps.didDrag && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        ps.didDrag = true;
        setIsDragging(true);
      }
      if (ps.didDrag) {
        const next = clampToViewport(
          { x: ps.originX + dx, y: ps.originY + dy },
          controlSize,
        );
        posRef.current = next;
        setPos(next);
      }
    },
    [controlSize],
  );

  const finishPointer = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
      const ps = pointerStateRef.current;
      if (!ps.active || ps.pointerId !== e.pointerId) return;
      ps.active = false;

      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      if (ps.didDrag) {
        setIsDragging(false);
        writeStoredPosition(storageKey, posRef.current);
      } else if (!cancelled && !disabledRef.current) {
        onTapRef.current();
      }
    },
    [storageKey],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => finishPointer(e, false),
    [finishPointer],
  );

  const onPointerCancel = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => finishPointer(e, true),
    [finishPointer],
  );

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === 'Enter' || e.key === ' ') && !disabledRef.current) {
      e.preventDefault();
      onTapRef.current();
    }
  }, []);

  return {
    pos,
    isDragging,
    resetPosition,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onKeyDown,
    },
  };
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
  askPromptSignal = null,
}: VedVoiceOrbProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [phase, setPhase] = useState<VedOrbPhase>('idle');
  const [language, setLanguage] = useState<VedLanguageChoice>('auto');
  const [voiceBadge, setVoiceBadge] = useState<string>('Orus');
  const [speakerMuted, setSpeakerMuted] = useState<boolean>(() => isSharedVedAudioMuted());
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

  // Open Ved Live and submit contextual question when "Ask Ved" is tapped in Agent Inspector
  const lastAskPromptSeqRef = useRef<number>(0);
  useEffect(() => {
    if (askPromptSignal && askPromptSignal.seq > lastAskPromptSeqRef.current) {
      lastAskPromptSeqRef.current = askPromptSignal.seq;
      const trimmed = askPromptSignal.prompt.trim();
      if (trimmed) {
        setIsOpen(true);
        void sendVedCommand({ text: trimmed });
      }
    }
  }, [askPromptSignal, sendVedCommand]);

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

  const handleToggleSpeakerMute = useCallback(() => {
    unlockSharedVedAudio();
    const nextMuted = !speakerMuted;
    setSharedVedAudioMuted(nextMuted);
    setSpeakerMuted(nextMuted);
  }, [speakerMuted]);

  const handleOpenLauncher = useCallback(() => {
    unlockSharedVedAudio();
    setIsOpen(true);
  }, []);

  // 1. Draggable Floating Ved Launcher Button on Main 3D HQ Screen
  const getDefaultLauncherPos = useCallback((): Point2D => {
    const { width, height } = getViewportSize();
    const bottomOffset = fullScreen ? (width < 640 ? 136 : 80) : 112;
    return { x: width - 76, y: height - bottomOffset };
  }, [fullScreen]);

  const launcherDrag = useDraggableControl({
    storageKey: STORAGE_KEY_LAUNCHER,
    controlSize: 60,
    getDefaultPosition: getDefaultLauncherPos,
    onTap: handleOpenLauncher,
  });

  // 2. Draggable Primary Mic Button inside Full-Screen Ved Live View
  const getDefaultMicPos = useCallback((): Point2D => {
    const { width, height } = getViewportSize();
    return { x: Math.round(width * 0.5 - 56), y: Math.round(height - 104) };
  }, []);

  const micDrag = useDraggableControl({
    storageKey: STORAGE_KEY_MIC,
    controlSize: 72,
    getDefaultPosition: getDefaultMicPos,
    onTap: handleMicButtonTap,
    disabled: phase === 'thinking',
  });

  // 3. Draggable Dedicated Speaker (Audio On/Off) Button inside Full-Screen Ved Live View
  const getDefaultSpeakerPos = useCallback((): Point2D => {
    const { width, height } = getViewportSize();
    return { x: Math.round(width * 0.5 + 26), y: Math.round(height - 96) };
  }, []);

  const speakerDrag = useDraggableControl({
    storageKey: STORAGE_KEY_SPEAKER,
    controlSize: 56,
    getDefaultPosition: getDefaultSpeakerPos,
    onTap: handleToggleSpeakerMute,
  });

  const handleResetAllDraggablePositions = useCallback(() => {
    launcherDrag.resetPosition();
    micDrag.resetPosition();
    speakerDrag.resetPosition();
  }, [launcherDrag, micDrag, speakerDrag]);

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

  const statusText = formatPhaseStatus(phase, language);
  const subtitleDisplay = liveCaption.trim() || latestSubtitle;

  return (
    <>
      {/* Draggable Floating Ved Holographic Launcher on Main 3D Office Screen */}
      {!isOpen && (
        <button
          type="button"
          {...launcherDrag.handlers}
          aria-label="Open Ved Live Voice (drag to reposition)"
          data-testid="ved-voice-orb-btn"
          className={`pointer-events-auto fixed left-0 top-0 z-30 flex h-[60px] w-[60px] min-h-[48px] min-w-[48px] touch-none select-none items-center justify-center rounded-full border bg-[#030508] text-sky-100 will-change-transform ${
            launcherDrag.isDragging
              ? 'cursor-grabbing border-sky-300/75 shadow-[0_14px_38px_rgba(14,165,233,0.45)]'
              : 'cursor-grab border-sky-400/40 shadow-[0_10px_28px_rgba(2,6,23,0.9)] hover:border-sky-300/65'
          }`}
          style={{
            touchAction: 'none',
            userSelect: 'none',
            transform: `translate3d(${launcherDrag.pos.x}px, ${launcherDrag.pos.y}px, 0) scale(${
              launcherDrag.isDragging ? 1.06 : 1
            })`,
            transition: launcherDrag.isDragging
              ? 'box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)'
              : 'transform 160ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          {/* Metallic titanium ring & obsidian Fresnel core emblem */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full border border-slate-300/25"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, rgba(226,232,240,0.22) 0%, rgba(14,165,233,0.28) 42%, rgba(3,5,8,0.96) 76%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-full border border-sky-400/40"
          />
          <Mic className="relative z-10 h-5 w-5 text-sky-100" />
          <span className="pointer-events-none absolute -top-2 right-0 rounded-md border border-slate-700/90 bg-[#06080c] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-sky-200">
            VED
          </span>
        </button>
      )}

      {/* Full-Screen Obsidian Studio Live Voice Canvas (#06080c / #030508, solid opaque over WebGL) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ved Live Voice"
          data-testid="ved-voice-fullscreen"
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#06080c] text-slate-100 select-none"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #0a101d 0%, #030508 58%, #06080c 100%)',
            paddingTop: 'max(16px, env(safe-area-inset-top))',
            paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
          }}
        >
          {/* 1. Minimal Top Bar — Single Clean Row */}
          <header className="relative z-20 mx-auto flex w-full max-w-xl items-center justify-between px-5 py-2">
            <div className="flex items-center gap-2.5 text-sm">
              <span className="text-base font-semibold tracking-tight text-white">
                Ved
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono text-xs font-medium text-sky-300">
                {voiceBadge}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    phase === 'listening'
                      ? 'bg-sky-400'
                      : phase === 'speaking'
                        ? 'bg-cyan-400'
                        : phase === 'thinking'
                          ? 'bg-amber-400'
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
                className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-800/90 bg-[#0b101b] text-slate-300 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-sky-500/40 hover:text-sky-200 active:scale-[0.96] disabled:opacity-50"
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
                    : 'border-slate-800/90 bg-[#0b101b] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <MessageSquare className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* 2. Center Stage (~65% Viewport): Photorealistic 3D WebGL Holographic Core + 32-Bar Waveform */}
          <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 pb-16">
            <Suspense
              fallback={
                <div
                  className="flex h-[272px] w-[272px] items-center justify-center rounded-full border border-sky-400/25 bg-[#030508]"
                  aria-hidden="true"
                >
                  <div className="h-32 w-32 rounded-full border border-slate-300/20 bg-[#070b14]" />
                </div>
              }
            >
              <LazyVedHoloCore
                phase={phase}
                audioLevel={audioLevel}
                analyserRef={activeAnalyserRef}
                size={272}
                showWaveform={true}
                onClick={handleMicButtonTap}
                ariaLabel={
                  phase === 'listening'
                    ? 'Stop listening'
                    : 'Tap Ved holographic core to speak'
                }
              />
            </Suspense>

            {/* Single Clean Subtitle Area (max 3 lines, generous line-height, calm legibility) */}
            <div className="mt-4 w-full max-w-md text-center">
              <p
                className="line-clamp-3 text-lg font-normal leading-relaxed tracking-[-0.01em] text-slate-100 sm:text-xl"
                aria-live="polite"
              >
                {subtitleDisplay}
              </p>

              {speakerMuted && (
                <p className="mt-2 text-xs font-medium text-amber-300/90">
                  Speaker muted — tap the speaker button to unmute Ved.
                </p>
              )}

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
              <div className="mt-4 w-full max-w-md rounded-2xl border border-amber-500/35 bg-[#12100b] p-4">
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

          {/* 3. Docked Flanking Controls: Keyboard (left) & Close (right) — Mic & Speaker float freely */}
          <footer className="relative z-20 mx-auto w-full max-w-md px-6 pt-2">
            {/* Optional Sleek Keyboard Input Bar (hidden until Keyboard icon tapped) */}
            {keyboardOpen && (
              <form
                onSubmit={handleTextSubmit}
                className="mb-16 flex items-center gap-2 rounded-2xl border border-slate-800 bg-[#0b101b] p-1.5"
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

            <div className="flex items-center justify-between px-2 pb-1">
              <button
                type="button"
                onClick={() => setKeyboardOpen((prev) => !prev)}
                aria-label="Toggle text input"
                aria-pressed={keyboardOpen}
                className={`flex h-14 w-14 min-h-[48px] min-w-[48px] items-center justify-center rounded-full border transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] ${
                  keyboardOpen
                    ? 'border-sky-400/50 bg-[#132038] text-sky-200'
                    : 'border-slate-800 bg-[#0d121d] text-slate-300 hover:text-white'
                }`}
              >
                <Keyboard className="h-5 w-5" />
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

          {/* 4. Draggable Primary Mic Button (`corpos_ved_mic_pos`) */}
          <button
            type="button"
            {...micDrag.handlers}
            disabled={phase === 'thinking'}
            data-testid="ved-draggable-mic-btn"
            aria-label={
              phase === 'listening'
                ? 'Stop recording and send to Ved (drag to move)'
                : phase === 'speaking'
                  ? 'Interrupt Ved and speak (drag to move)'
                  : 'Speak to Ved (drag to move)'
            }
            className={`fixed left-0 top-0 z-30 flex h-[72px] w-[72px] min-h-[48px] min-w-[48px] touch-none select-none items-center justify-center rounded-full border will-change-transform disabled:opacity-50 ${
              micDrag.isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${
              phase === 'listening'
                ? 'border-sky-300/80 bg-[#0ea5e9] text-white shadow-[0_12px_36px_rgba(14,165,233,0.5)]'
                : phase === 'speaking'
                  ? 'border-cyan-300/75 bg-[#0891b2] text-white shadow-[0_12px_36px_rgba(34,211,238,0.45)]'
                  : 'border-slate-200/75 bg-slate-100 text-[#030508] shadow-[0_10px_32px_rgba(226,232,240,0.22)]'
            }`}
            style={{
              touchAction: 'none',
              userSelect: 'none',
              transform: `translate3d(${micDrag.pos.x}px, ${micDrag.pos.y}px, 0) scale(${
                micDrag.isDragging ? 1.06 : 1
              })`,
              transition: micDrag.isDragging
                ? 'box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)'
                : 'transform 160ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            {phase === 'listening' ? (
              <Square className="h-6 w-6 fill-current text-white" />
            ) : (
              <Mic
                className={`h-7 w-7 ${
                  phase === 'speaking' ? 'text-white' : 'text-[#030508]'
                }`}
              />
            )}
          </button>

          {/* 5. Draggable Dedicated Speaker Toggle Button (`corpos_ved_speaker_pos`) */}
          <button
            type="button"
            {...speakerDrag.handlers}
            data-testid="ved-draggable-speaker-btn"
            aria-pressed={speakerMuted}
            aria-label={
              speakerMuted
                ? 'Unmute Ved speaker audio (drag to move)'
                : 'Mute Ved speaker audio (drag to move)'
            }
            className={`fixed left-0 top-0 z-30 flex h-14 w-14 min-h-[48px] min-w-[48px] touch-none select-none items-center justify-center rounded-full border will-change-transform ${
              speakerDrag.isDragging
                ? 'cursor-grabbing border-sky-300/80 shadow-[0_14px_34px_rgba(56,189,248,0.4)]'
                : 'cursor-grab'
            } ${
              speakerMuted
                ? 'border-amber-500/60 bg-[#1a1308] text-amber-300 shadow-[0_8px_24px_rgba(245,158,11,0.24)]'
                : 'border-sky-400/45 bg-[#0b1322] text-sky-200 shadow-[0_8px_24px_rgba(2,6,23,0.75)] hover:border-sky-300/70'
            }`}
            style={{
              touchAction: 'none',
              userSelect: 'none',
              transform: `translate3d(${speakerDrag.pos.x}px, ${speakerDrag.pos.y}px, 0) scale(${
                speakerDrag.isDragging ? 1.06 : 1
              })`,
              transition: speakerDrag.isDragging
                ? 'box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)'
                : 'transform 160ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            {speakerMuted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>

          {/* Optional Collapsed Transcript, Voice & Control Position Drawer */}
          {drawerOpen && (
            <aside
              aria-label="Conversation transcript and settings"
              className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[72dvh] w-full max-w-xl flex-col rounded-t-3xl border-t border-slate-800 bg-[#0b0f18] px-5 pb-6 pt-4 shadow-[0_-16px_48px_rgba(0,0,0,0.75)]"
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

              {/* Language Preference + Ring Test */}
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

              {/* Subtle Grip Hint & Reset Draggable Positions */}
              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-[#0f1523] px-3 py-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <GripHorizontal className="h-3.5 w-3.5 text-sky-300" />
                  <span>Drag Mic, Speaker, or Ved button anywhere on screen</span>
                </span>
                <button
                  type="button"
                  onClick={handleResetAllDraggablePositions}
                  data-testid="ved-reset-positions-btn"
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-[#161e30] px-2.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/50 hover:text-white active:scale-[0.96]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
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
