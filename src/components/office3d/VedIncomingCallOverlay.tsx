import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Captions,
  Check,
  ChevronUp,
  Clock,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { KernelConnectionConfig } from '../../core/types.ts';
import { speakWithMaleBrowserFallback } from './vedSpeechFallback.ts';

export interface IncomingVedCallEvent {
  callId: string;
  callType: 'MORNING_CHECKIN' | 'EXACT_CALLBACK' | 'URGENT_ALERT' | 'EOD_REPORT' | string;
  scheduledTimeIst: string;
  scheduleDateIst?: string;
  callerName?: string;
  callerRole?: string;
  topicBrief: string;
  spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
  status?: string;
  ringingAt?: string;
}

export type VedCallDecision = 'APPROVE' | 'PENDING' | 'REJECT' | 'COMPLETED';

export interface VedIncomingCallOverlayProps {
  incomingCall: IncomingVedCallEvent | null;
  kernelConfig?: KernelConnectionConfig;
  standaloneMiniApp?: boolean;
  initialPhase?: 'incoming' | 'active';
  onDismiss: () => void;
  onAcceptedStartListening?: (briefText: string) => void;
}

interface TelegramWebAppBridge {
  ready?: () => void;
  expand?: () => void;
  close?: () => void;
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy') => void;
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
  };
}

interface QuickReplyDeferOption {
  id: 'busy_now' | 'college_1h' | 'evening_730';
  label: string;
  resolveNextTimeIst: () => string | undefined;
}

const SWIPE_TRIGGER_PX = 56;
const TAP_MAX_MOVE_PX = 14;

function getTelegramWebApp(): TelegramWebAppBridge | null {
  if (typeof window === 'undefined') return null;
  const tg = (window as unknown as { Telegram?: { WebApp?: TelegramWebAppBridge } })
    .Telegram;
  return tg?.WebApp ?? null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function formatCallDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function computeIstPlusMinutes(offsetMinutes: number): string {
  const nowUtcMs = Date.now();
  const istMs = nowUtcMs + (330 + offsetMinutes) * 60 * 1000;
  const d = new Date(istMs);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

const QUICK_REPLY_OPTIONS: ReadonlyArray<QuickReplyDeferOption> = [
  {
    id: 'busy_now',
    label: 'Busy right now — keep pending',
    resolveNextTimeIst: () => undefined,
  },
  {
    id: 'college_1h',
    label: 'In college — call me in 1 hour',
    resolveNextTimeIst: () => computeIstPlusMinutes(60),
  },
  {
    id: 'evening_730',
    label: 'Call me at 7:30 PM',
    resolveNextTimeIst: () => '19:30',
  },
];

const WAVEFORM_MULTIPLIERS = [0.42, 0.78, 1.0, 0.65, 0.92, 0.54, 0.84, 0.48];

/**
 * Samsung One UI–style Full-Screen Call Interface for Ved (Chief of Staff).
 * - Incoming Call: full-viewport dark ambient blur gradient (#0B101B -> #131E2E -> #080B12),
 *   top-center caller identity, bottom-left Green Answer (#2ECC71) + bottom-right Red Decline (#E74C3C)
 *   with pointer drag/swipe-out + single-tap fallback, and Samsung Quick Reply / Busy pull-up pill.
 * - Active Call: live MM:SS timer, subtle voice waveform, collapsible 2-line caption strip,
 *   centered 3×2 translucent glass control grid (backdrop-filter: blur(16px)), and bottom-center Red End Call.
 */
export function VedIncomingCallOverlay({
  incomingCall,
  kernelConfig,
  standaloneMiniApp = false,
  initialPhase = 'incoming',
  onDismiss,
  onAcceptedStartListening,
}: VedIncomingCallOverlayProps) {
  const [phase, setPhase] = useState<'incoming' | 'active'>(initialPhase);
  const [quickReplyOpen, setQuickReplyOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(true);
  const [isVedSpeaking, setIsVedSpeaking] = useState(false);
  const [waveTick, setWaveTick] = useState(0);
  const [captionText, setCaptionText] = useState('');
  const [activeDecision, setActiveDecision] = useState<VedCallDecision | null>(null);
  const [decisionNote, setDecisionNote] = useState<string | null>(null);

  // Pointer drag/swipe state for Answer & Decline Samsung controls
  const [answerDrag, setAnswerDrag] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [declineDrag, setDeclineDrag] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const answerStartRef = useRef<{ x: number; y: number; moved: number } | null>(null);
  const declineStartRef = useRef<{ x: number; y: number; moved: number } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const ringIntervalRef = useRef<number | null>(null);
  const activeBriefAudioRef = useRef<HTMLAudioElement | null>(null);
  const reducedMotion = prefersReducedMotion();

  const stopRingtone = useCallback(() => {
    if (ringIntervalRef.current !== null) {
      window.clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const stopActiveSpeech = useCallback(() => {
    if (activeBriefAudioRef.current) {
      try {
        activeBriefAudioRef.current.pause();
        activeBriefAudioRef.current.currentTime = 0;
      } catch {
        // ignore audio cleanup error
      }
      activeBriefAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speechSynthesis cleanup error
      }
    }
    setIsVedSpeaking(false);
  }, []);

  const isKernelConnected =
    kernelConfig?.mode === 'termux_kernel' &&
    Boolean(kernelConfig.baseUrl) &&
    Boolean(kernelConfig.bearerToken);

  const postKernelCallEndpoint = useCallback(
    async (endpoint: string, payload: Record<string, unknown>) => {
      try {
        if (isKernelConnected && kernelConfig) {
          const cleanBase = kernelConfig.baseUrl.replace(/\/$/, '');
          const resp = await fetch(`${cleanBase}${endpoint}`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${kernelConfig.bearerToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });
          if (!resp.ok) return null;
          return resp.json().catch(() => ({}));
        }

        // Same-origin Vite proxy (`/api` -> `http://127.0.0.1:4317`)
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!resp.ok) return null;
        return resp.json().catch(() => ({}));
      } catch {
        return null;
      }
    },
    [isKernelConnected, kernelConfig],
  );

  // Reset per-call state whenever a new incomingCall arrives
  useEffect(() => {
    if (!incomingCall) return;
    setPhase(initialPhase);
    setQuickReplyOpen(false);
    setSubmitting(false);
    setElapsedSec(0);
    setMicMuted(false);
    setSpeakerOn(true);
    setShowTranscript(true);
    setActiveDecision(null);
    setDecisionNote(null);
    setCaptionText(incomingCall.topicBrief);
    setAnswerDrag({ x: 0, y: 0, active: false });
    setDeclineDrag({ x: 0, y: 0, active: false });
  }, [incomingCall?.callId, incomingCall?.topicBrief, initialPhase]);

  // Gentle Web Audio dual-tone Samsung-style executive ringtone while in Incoming phase
  useEffect(() => {
    if (!incomingCall || phase !== 'incoming' || reducedMotion) {
      stopRingtone();
      return;
    }

    const playChime = () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99];
        for (let i = 0; i < freqs.length; i += 1) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freqs[i], now + i * 0.14);
          gain.gain.setValueAtTime(0.0001, now + i * 0.14);
          gain.gain.exponentialRampToValueAtTime(0.04, now + i * 0.14 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.14);
          osc.stop(now + i * 0.14 + 0.36);
        }
      } catch {
        // Autoplay restriction before user gesture — fail silently
      }
    };

    playChime();
    ringIntervalRef.current = window.setInterval(playChime, 2800);
    return () => {
      stopRingtone();
    };
  }, [incomingCall, phase, reducedMotion, stopRingtone]);

  // Live MM:SS timer while Active Call is connected
  useEffect(() => {
    if (!incomingCall || phase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [incomingCall, phase]);

  // Subtle voice-level waveform tick while Active Call is speaking or listening
  useEffect(() => {
    if (!incomingCall || phase !== 'active' || reducedMotion) return;
    const interval = window.setInterval(() => {
      setWaveTick((t) => (t + 1) % 24);
    }, 180);
    return () => {
      window.clearInterval(interval);
    };
  }, [incomingCall, phase, reducedMotion]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopRingtone();
      stopActiveSpeech();
    };
  }, [stopActiveSpeech, stopRingtone]);

  const speakBriefInActiveCall = useCallback(
    (
      briefText: string,
      spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN',
      audioBase64: string | null,
      audioMime: string,
    ) => {
      stopActiveSpeech();
      setCaptionText(briefText);
      if (!speakerOn) {
        onAcceptedStartListening?.(briefText);
        return;
      }

      const onSpeechDone = () => {
        setIsVedSpeaking(false);
        onAcceptedStartListening?.(briefText);
      };

      if (audioBase64) {
        try {
          const audio = new Audio(`data:${audioMime || 'audio/mpeg'};base64,${audioBase64}`);
          activeBriefAudioRef.current = audio;
          setIsVedSpeaking(true);
          audio.onended = onSpeechDone;
          audio.onerror = () => {
            activeBriefAudioRef.current = null;
            speakWithMaleBrowserFallback(briefText, spokenLanguage || 'en-IN', onSpeechDone);
          };
          void audio.play().catch(() => {
            activeBriefAudioRef.current = null;
            speakWithMaleBrowserFallback(briefText, spokenLanguage || 'en-IN', onSpeechDone);
          });
          return;
        } catch {
          // fall through to strict male browser speechSynthesis
        }
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setIsVedSpeaking(true);
        speakWithMaleBrowserFallback(briefText, spokenLanguage || 'en-IN', onSpeechDone);
        return;
      }
      onSpeechDone();
    },
    [onAcceptedStartListening, speakerOn, stopActiveSpeech],
  );

  const handleAnswer = useCallback(async () => {
    if (!incomingCall || submitting || phase === 'active') return;
    stopRingtone();
    setQuickReplyOpen(false);
    setSubmitting(true);
    setPhase('active');
    setElapsedSec(0);
    getTelegramWebApp()?.HapticFeedback?.impactOccurred?.('medium');

    try {
      const data = (await postKernelCallEndpoint('/api/ved/call/accept', {
        callId: incomingCall.callId,
      })) as {
        replyText?: string;
        spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
        audioBase64?: string | null;
        audioMime?: string;
      } | null;

      const finalBrief = data?.replyText || incomingCall.topicBrief;
      const finalLang = data?.spokenLanguage || incomingCall.spokenLanguage || 'en-IN';
      speakBriefInActiveCall(
        finalBrief,
        finalLang,
        data?.audioBase64 || null,
        data?.audioMime || 'audio/mpeg',
      );
    } catch {
      speakBriefInActiveCall(
        incomingCall.topicBrief,
        incomingCall.spokenLanguage || 'en-IN',
        null,
        'audio/mpeg',
      );
    } finally {
      setSubmitting(false);
    }
  }, [
    incomingCall,
    phase,
    postKernelCallEndpoint,
    speakBriefInActiveCall,
    stopRingtone,
    submitting,
  ]);

  const closeOverlayOrMiniApp = useCallback(() => {
    stopRingtone();
    stopActiveSpeech();
    if (standaloneMiniApp) {
      const tgWebApp = getTelegramWebApp();
      if (tgWebApp?.close) {
        try {
          tgWebApp.close();
        } catch {
          // ignore close error outside Telegram
        }
      }
    }
    onDismiss();
  }, [onDismiss, standaloneMiniApp, stopActiveSpeech, stopRingtone]);

  const handleDeclineOrDefer = useCallback(
    async (nextCallTimeIst?: string, reasonLabel?: string) => {
      if (!incomingCall || submitting) return;
      stopRingtone();
      setSubmitting(true);
      setQuickReplyOpen(false);
      getTelegramWebApp()?.HapticFeedback?.impactOccurred?.('light');
      if (reasonLabel) {
        setDecisionNote(reasonLabel);
      }

      try {
        await postKernelCallEndpoint('/api/ved/call/busy', {
          callId: incomingCall.callId,
          ...(nextCallTimeIst ? { nextCallTimeIst } : {}),
        });
      } catch {
        // Dismiss cleanly even if offline
      } finally {
        setSubmitting(false);
        closeOverlayOrMiniApp();
      }
    },
    [
      closeOverlayOrMiniApp,
      incomingCall,
      postKernelCallEndpoint,
      stopRingtone,
      submitting,
    ],
  );

  const handleActiveDecision = useCallback(
    async (decision: 'APPROVE' | 'PENDING' | 'REJECT') => {
      if (!incomingCall || submitting) return;
      setActiveDecision(decision);
      getTelegramWebApp()?.HapticFeedback?.notificationOccurred?.(
        decision === 'APPROVE' ? 'success' : decision === 'REJECT' ? 'error' : 'warning',
      );

      const feedbackMap: Record<'APPROVE' | 'PENDING' | 'REJECT', string> = {
        APPROVE: 'Decision logged: Approved — Ved is executing your directive.',
        PENDING: 'Decision logged: Pending — kept in CEO callback queue.',
        REJECT: 'Decision logged: Rejected — Ved cancelled this action.',
      };
      setDecisionNote(feedbackMap[decision]);
      setCaptionText(feedbackMap[decision]);

      try {
        if (decision === 'PENDING') {
          await postKernelCallEndpoint('/api/ved/call/busy', {
            callId: incomingCall.callId,
          });
        } else {
          await postKernelCallEndpoint('/api/ved/call/end', {
            callId: incomingCall.callId,
            decision,
            durationSec: elapsedSec,
          });
        }
      } catch {
        // Keep clean UI confirmation even in sandbox / offline preview
      }
    },
    [elapsedSec, incomingCall, postKernelCallEndpoint, submitting],
  );

  const handleEndCall = useCallback(async () => {
    if (!incomingCall || submitting) return;
    stopRingtone();
    stopActiveSpeech();
    setSubmitting(true);
    getTelegramWebApp()?.HapticFeedback?.impactOccurred?.('medium');

    try {
      await postKernelCallEndpoint('/api/ved/call/end', {
        callId: incomingCall.callId,
        decision: activeDecision ?? 'COMPLETED',
        durationSec: elapsedSec,
      });
    } catch {
      // Dismiss cleanly even when offline
    } finally {
      setSubmitting(false);
      closeOverlayOrMiniApp();
    }
  }, [
    activeDecision,
    closeOverlayOrMiniApp,
    elapsedSec,
    incomingCall,
    postKernelCallEndpoint,
    stopActiveSpeech,
    stopRingtone,
    submitting,
  ]);

  const handleToggleSpeaker = useCallback(() => {
    setSpeakerOn((prev) => {
      const next = !prev;
      if (!next) {
        stopActiveSpeech();
      }
      return next;
    });
  }, [stopActiveSpeech]);

  // Pointer drag/swipe handlers for Samsung Answer button
  const onAnswerPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    answerStartRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
    setAnswerDrag({ x: 0, y: 0, active: true });
  };

  const onAnswerPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = answerStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dist = Math.hypot(dx, dy);
    start.moved = Math.max(start.moved, dist);
    const clampedDist = Math.min(dist, 72);
    const angle = Math.atan2(dy, dx);
    setAnswerDrag({
      x: Math.cos(angle) * clampedDist,
      y: Math.sin(angle) * clampedDist,
      active: true,
    });
  };

  const onAnswerPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = answerStartRef.current;
    answerStartRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setAnswerDrag({ x: 0, y: 0, active: false });
    if (!start) return;
    const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    if (dist >= SWIPE_TRIGGER_PX || start.moved <= TAP_MAX_MOVE_PX) {
      void handleAnswer();
    }
  };

  // Pointer drag/swipe handlers for Samsung Decline button
  const onDeclinePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    declineStartRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
    setDeclineDrag({ x: 0, y: 0, active: true });
  };

  const onDeclinePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = declineStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dist = Math.hypot(dx, dy);
    start.moved = Math.max(start.moved, dist);
    const clampedDist = Math.min(dist, 72);
    const angle = Math.atan2(dy, dx);
    setDeclineDrag({
      x: Math.cos(angle) * clampedDist,
      y: Math.sin(angle) * clampedDist,
      active: true,
    });
  };

  const onDeclinePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = declineStartRef.current;
    declineStartRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDeclineDrag({ x: 0, y: 0, active: false });
    if (!start) return;
    const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    if (dist >= SWIPE_TRIGGER_PX || start.moved <= TAP_MAX_MOVE_PX) {
      void handleDeclineOrDefer(undefined, 'Declined — saved as Pending');
    }
  };

  if (!incomingCall) return null;

  const callerName = incomingCall.callerName || 'Ved';
  const callerRole = incomingCall.callerRole || 'Chief of Staff';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        phase === 'incoming'
          ? `Incoming call from ${callerName}, ${callerRole}`
          : `Active call with ${callerName}, ${callerRole}`
      }
      data-testid="ved-incoming-call-overlay"
      data-call-phase={phase}
      style={{
        background:
          'radial-gradient(circle at 50% 18%, rgba(46, 204, 113, 0.08), transparent 46%), linear-gradient(168deg, #0B101B 0%, #131E2E 52%, #080B12 100%)',
      }}
      className="fixed inset-0 z-50 flex h-dvh w-screen flex-col justify-between overflow-hidden px-6 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(36px,env(safe-area-inset-top))] text-slate-100 select-none"
    >
      {/* Top-Center Caller Identity Block */}
      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        {phase === 'active' ? (
          <div
            data-testid="ved-call-timer"
            className="mb-3 font-mono text-sm font-medium tracking-[0.14em] tabular-nums text-emerald-300/95"
          >
            {formatCallDuration(elapsedSec)}
          </div>
        ) : (
          <div className="mb-3 text-xs font-medium tracking-[0.16em] uppercase text-slate-400">
            {incomingCall.scheduledTimeIst} IST
          </div>
        )}

        {/* Clean Subtle Avatar Ring (`V`) */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span
            aria-hidden="true"
            className={`absolute inset-0 rounded-full border ${
              phase === 'incoming'
                ? 'border-sky-300/25 motion-safe:animate-ping'
                : 'border-emerald-300/20'
            }`}
            style={{ animationDuration: '2.4s' }}
          />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-3xl font-light tracking-tight text-white shadow-inner">
            V
          </div>
        </div>

        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
          {callerName}
        </h2>
        <p className="mt-1 text-sm font-normal text-slate-300/85">
          {callerRole} · CorpOS
        </p>

        {phase === 'incoming' ? (
          <>
            <p className="mt-2.5 text-sm font-medium tracking-wide text-sky-200/90 motion-safe:animate-pulse">
              Incoming call…
            </p>
            <p className="mt-4 line-clamp-2 max-w-xs text-xs leading-relaxed text-slate-300/80">
              {incomingCall.topicBrief}
            </p>
          </>
        ) : (
          <>
            {/* Subtle Voice-Level Waveform while Ved Speaks or Listens */}
            <div
              aria-label={isVedSpeaking ? 'Ved speaking audio waveform' : 'Live call audio waveform'}
              className="mt-4 flex h-8 items-center justify-center gap-1.5"
            >
              {WAVEFORM_MULTIPLIERS.map((base, idx) => {
                const dynamicScale = reducedMotion
                  ? 0.45
                  : isVedSpeaking
                    ? 0.35 + 0.65 * Math.abs(Math.sin((waveTick + idx * 1.4) * 0.55)) * base
                    : micMuted
                      ? 0.16
                      : 0.24 + 0.32 * Math.abs(Math.sin((waveTick + idx) * 0.38)) * base;
                return (
                  <span
                    key={idx}
                    style={{
                      transform: `scaleY(${dynamicScale.toFixed(2)})`,
                      transition: 'transform 160ms cubic-bezier(0.23, 1, 0.32, 1)',
                    }}
                    className={`h-7 w-1 rounded-full ${
                      isVedSpeaking
                        ? 'bg-emerald-400/90'
                        : micMuted
                          ? 'bg-slate-500/50'
                          : 'bg-sky-300/75'
                    }`}
                  />
                );
              })}
            </div>

            {/* Optional Collapsible 2-Line Live Caption Strip */}
            {showTranscript && (
              <div
                data-testid="ved-active-caption"
                className="mt-3 w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-center text-xs leading-relaxed text-slate-200"
              >
                <p className="line-clamp-2">{decisionNote || captionText}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Interactive Region */}
      {phase === 'incoming' ? (
        <div className="mx-auto flex w-full max-w-md flex-col items-center">
          {/* Bottom-Left Green Answer (#2ECC71) & Bottom-Right Red Decline (#E74C3C) */}
          <div className="flex w-full items-center justify-between px-4 pb-8">
            {/* Green Answer Control (Swipe-Out + Single-Tap) */}
            <div className="flex flex-col items-center gap-2.5">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full border-2 transition-opacity duration-200 ${
                    answerDrag.active
                      ? 'border-[#2ECC71]/60 opacity-100'
                      : 'border-[#2ECC71]/25 opacity-70'
                  }`}
                />
                <button
                  type="button"
                  disabled={submitting}
                  data-testid="ved-answer-btn"
                  aria-label="Answer call from Ved (tap or drag outward)"
                  onPointerDown={onAnswerPointerDown}
                  onPointerMove={onAnswerPointerMove}
                  onPointerUp={onAnswerPointerUp}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleAnswer();
                    }
                  }}
                  style={{
                    backgroundColor: '#2ECC71',
                    transform: `translate3d(${answerDrag.x}px, ${answerDrag.y}px, 0) scale(${
                      answerDrag.active ? 1.06 : 1
                    })`,
                    transition: answerDrag.active
                      ? 'none'
                      : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                    touchAction: 'none',
                  }}
                  className="flex h-[68px] w-[68px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full text-white shadow-[0_10px_30px_rgba(46,204,113,0.45)] focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:opacity-60"
                >
                  <Phone className="h-7 w-7" />
                </button>
              </div>
              <span className="text-xs font-medium tracking-wide text-slate-300">
                Answer
              </span>
            </div>

            {/* Red Decline Control (Swipe-Out + Single-Tap) */}
            <div className="flex flex-col items-center gap-2.5">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full border-2 transition-opacity duration-200 ${
                    declineDrag.active
                      ? 'border-[#E74C3C]/60 opacity-100'
                      : 'border-[#E74C3C]/25 opacity-70'
                  }`}
                />
                <button
                  type="button"
                  disabled={submitting}
                  data-testid="ved-decline-btn"
                  aria-label="Decline call from Ved (tap or drag outward)"
                  onPointerDown={onDeclinePointerDown}
                  onPointerMove={onDeclinePointerMove}
                  onPointerUp={onDeclinePointerUp}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleDeclineOrDefer(undefined, 'Declined — saved as Pending');
                    }
                  }}
                  style={{
                    backgroundColor: '#E74C3C',
                    transform: `translate3d(${declineDrag.x}px, ${declineDrag.y}px, 0) scale(${
                      declineDrag.active ? 1.06 : 1
                    })`,
                    transition: declineDrag.active
                      ? 'none'
                      : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                    touchAction: 'none',
                  }}
                  className="flex h-[68px] w-[68px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full text-white shadow-[0_10px_30px_rgba(231,76,60,0.45)] focus:outline-none focus:ring-2 focus:ring-rose-300 disabled:opacity-60"
                >
                  <PhoneOff className="h-7 w-7" />
                </button>
              </div>
              <span className="text-xs font-medium tracking-wide text-slate-300">
                Decline
              </span>
            </div>
          </div>

          {/* Samsung-Style "Quick Reply / Busy" Pull-Up Pill */}
          <button
            type="button"
            data-testid="ved-quick-reply-toggle"
            aria-expanded={quickReplyOpen}
            onClick={() => setQuickReplyOpen((open) => !open)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-5 py-2.5 text-xs font-medium tracking-wide text-slate-100 transition-transform duration-150 ease-out hover:bg-white/[0.14] active:scale-[0.97]"
          >
            <ChevronUp
              className={`h-4 w-4 transition-transform duration-200 ${
                quickReplyOpen ? 'rotate-180' : ''
              }`}
            />
            <span>Quick Reply / Busy</span>
          </button>

          {/* Pull-Up Quick Reply / Busy Sheet */}
          {quickReplyOpen && (
            <div
              data-testid="ved-quick-reply-sheet"
              style={{ backdropFilter: 'blur(16px)' }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md rounded-t-3xl border-t border-white/15 bg-[#0F172A]/95 px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 shadow-2xl backdrop-blur-[16px]"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
                  Quick Reply / Busy
                </span>
                <button
                  type="button"
                  onClick={() => setQuickReplyOpen(false)}
                  aria-label="Close quick reply sheet"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {QUICK_REPLY_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      void handleDeclineOrDefer(option.resolveNextTimeIst(), option.label)
                    }
                    className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-left text-sm font-medium text-slate-100 transition-transform duration-150 ease-out hover:bg-white/[0.12] active:scale-[0.98] disabled:opacity-60"
                  >
                    <Clock className="h-4 w-4 shrink-0 text-sky-300" />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Active Call Controls: Centered Samsung 3×2 Translucent Glass Grid + Red End Call */
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-8">
          <div
            data-testid="ved-active-control-grid"
            style={{ backdropFilter: 'blur(16px)' }}
            className="grid w-full grid-cols-3 gap-3 rounded-3xl border border-white/12 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-[16px]"
          >
            {/* Row 1: Mute · Transcript · Speaker */}
            <button
              type="button"
              onClick={() => setMicMuted((m) => !m)}
              aria-pressed={micMuted}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                micMuted
                  ? 'border-white/30 bg-white/20 text-white'
                  : 'border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/[0.11]'
              }`}
            >
              {micMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              <span className="truncate">Mute</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              aria-pressed={showTranscript}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                showTranscript
                  ? 'border-sky-400/40 bg-sky-400/20 text-sky-100'
                  : 'border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/[0.11]'
              }`}
            >
              <Captions className="h-5 w-5" />
              <span className="truncate">Transcript</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSpeaker}
              aria-pressed={speakerOn}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                speakerOn
                  ? 'border-white/30 bg-white/20 text-white'
                  : 'border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/[0.11]'
              }`}
            >
              {speakerOn ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5" />
              )}
              <span className="truncate">Speaker</span>
            </button>

            {/* Row 2: Approve ✓ · Pending ⏸ · Reject ✕ */}
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleActiveDecision('APPROVE')}
              aria-pressed={activeDecision === 'APPROVE'}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                activeDecision === 'APPROVE'
                  ? 'border-[#2ECC71] bg-[#2ECC71]/25 text-emerald-100'
                  : 'border-white/10 bg-white/[0.05] text-emerald-200 hover:bg-[#2ECC71]/15'
              }`}
            >
              <Check className="h-5 w-5" />
              <span className="truncate">Approve ✓</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleActiveDecision('PENDING')}
              aria-pressed={activeDecision === 'PENDING'}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                activeDecision === 'PENDING'
                  ? 'border-amber-400 bg-amber-400/25 text-amber-100'
                  : 'border-white/10 bg-white/[0.05] text-amber-200 hover:bg-amber-400/15'
              }`}
            >
              <Pause className="h-5 w-5" />
              <span className="truncate">Pending ⏸</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleActiveDecision('REJECT')}
              aria-pressed={activeDecision === 'REJECT'}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-transform duration-150 ease-out active:scale-[0.97] ${
                activeDecision === 'REJECT'
                  ? 'border-[#E74C3C] bg-[#E74C3C]/25 text-rose-100'
                  : 'border-white/10 bg-white/[0.05] text-rose-200 hover:bg-[#E74C3C]/15'
              }`}
            >
              <X className="h-5 w-5" />
              <span className="truncate">Reject ✕</span>
            </button>
          </div>

          {/* Bottom-Center Circular Red End Call Button (#E74C3C) */}
          <button
            type="button"
            disabled={submitting}
            data-testid="ved-end-call-btn"
            aria-label="End call with Ved"
            onClick={() => void handleEndCall()}
            style={{ backgroundColor: '#E74C3C' }}
            className="flex h-[68px] w-[68px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full text-white shadow-[0_12px_32px_rgba(231,76,60,0.48)] transition-transform duration-150 ease-out hover:brightness-110 active:scale-[0.95] focus:outline-none focus:ring-2 focus:ring-rose-300 disabled:opacity-60"
          >
            <PhoneOff className="h-7 w-7" />
          </button>
        </div>
      )}
    </div>
  );
}
