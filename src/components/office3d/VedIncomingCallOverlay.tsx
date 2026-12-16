/**
 * CorpOS Vedika Incoming Call Overlay — Photorealistic 3D Holographic Core
 * (`src/components/office3d/VedIncomingCallOverlay.tsx`)
 *
 * Matches the deep obsidian (`#06080c` / `#030508`) studio aesthetic of `VedVoiceOrb`:
 *   - Top: `Incoming call…` subtle caption + crisp `Vedika` title + `Chief of Staff · CorpOS` + call reason
 *   - Center: photorealistic Three.js WebGL holographic acoustic core (`VedHoloCore`) + 32-bar waveform
 *   - Bottom: ONLY two large circular buttons:
 *       - Red Decline (`#E74C3C`) -> calls `POST /api/ved/call/busy` and dismisses
 *       - Green Answer (`#2ECC71`) -> unlocks shared `<audio>`, calls `POST /api/ved/call/accept`,
 *         and transitions straight into full-screen `VedVoiceOrb` live screen playing Vedika's male WAV greeting.
 *   - Zero robotic `window.speechSynthesis` fallback; solid opaque surfaces over WebGL (zero blur filters).
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import type { KernelConnectionConfig } from '../../core/types.ts';
import {
  playVedServerAudio,
  stopSharedVedAudio,
  unlockSharedVedAudio,
  VED_AUDIO_UNAVAILABLE_STATUS,
  type VedIncomingGreetingHandoff,
} from './vedSpeechFallback.ts';

const LazyVedHoloCore = lazy(() =>
  import('./VedHoloCore.tsx').then((m) => ({ default: m.VedHoloCore })),
);

export interface IncomingVedCallEvent {
  callId: string;
  callType: 'MORNING_CHECKIN' | 'EXACT_CALLBACK' | 'URGENT_ALERT' | 'EOD_REPORT' | string;
  scheduledTimeIst: string;
  scheduleDateIst?: string;
  callerName: string;
  callerRole: string;
  topicBrief: string;
  spokenLanguage: 'mr-IN' | 'hi-IN' | 'en-IN';
  status?: string;
  ringingAt?: string;
}

export type IncomingVedCallPayload = IncomingVedCallEvent;

export interface VedIncomingCallOverlayProps {
  incomingCall: IncomingVedCallEvent | null;
  kernelConfig?: KernelConnectionConfig;
  standaloneMiniApp?: boolean;
  onDismiss: () => void;
  onAcceptedStartListening?: (handoff?: VedIncomingGreetingHandoff) => void;
}

function formatCallReason(callType: string): string {
  switch (callType) {
    case 'MORNING_CHECKIN':
      return 'Morning Briefing';
    case 'EXACT_CALLBACK':
      return 'Callback Reminder';
    case 'EOD_REPORT':
      return 'End-of-Day Summary';
    default:
      return 'Live Executive Update';
  }
}

export function VedIncomingCallOverlay({
  incomingCall,
  kernelConfig,
  standaloneMiniApp = false,
  onDismiss,
  onAcceptedStartListening,
}: VedIncomingCallOverlayProps) {
  const [phase, setPhase] = useState<'ringing' | 'connecting' | 'active'>('ringing');
  const [activeReply, setActiveReply] = useState<string>('');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [busyAction, setBusyAction] = useState(false);

  const ringCtxRef = useRef<AudioContext | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const callAnalyserRef = useRef<AnalyserNode | null>(null);

  const stopRingtone = useCallback(() => {
    if (ringTimerRef.current !== null) {
      window.clearInterval(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (ringCtxRef.current) {
      ringCtxRef.current.close().catch(() => {
        // ignore
      });
      ringCtxRef.current = null;
    }
    try {
      navigator.vibrate?.(0);
    } catch {
      // ignore
    }
  }, []);

  // Gentle synthesized executive chime + mobile vibration while ringing
  useEffect(() => {
    if (!incomingCall || phase !== 'ringing') {
      stopRingtone();
      return;
    }

    const playChime = () => {
      try {
        navigator.vibrate?.([220, 140, 220]);
      } catch {
        // ignore
      }
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!ringCtxRef.current) {
          ringCtxRef.current = new AudioCtx();
        }
        const ctx = ringCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {
            // ignore
          });
        }
        const now = ctx.currentTime;
        const notes = [440, 554.37, 659.25];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.14);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
          gain.gain.exponentialRampToValueAtTime(0.05, now + idx * 0.14 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.14);
          osc.stop(now + idx * 0.14 + 0.36);
        });
      } catch {
        // Autoplay policies may silence WebAudio until tap — 3D holographic core remains active
      }
    };

    playChime();
    ringTimerRef.current = window.setInterval(playChime, 2600);
    return () => {
      stopRingtone();
    };
  }, [incomingCall, phase, stopRingtone]);

  // Reset state whenever a new incoming call arrives
  useEffect(() => {
    if (!incomingCall) {
      setPhase('ringing');
      setActiveReply('');
      setAudioNotice(null);
      setElapsedSec(0);
      setBusyAction(false);
      callAnalyserRef.current = null;
      stopRingtone();
      stopSharedVedAudio();
      return;
    }
    setPhase('ringing');
    setActiveReply(incomingCall.topicBrief);
    setAudioNotice(null);
    setElapsedSec(0);
    setBusyAction(false);
    callAnalyserRef.current = null;
  }, [incomingCall, stopRingtone]);

  // Active call timer (used in standaloneMiniApp / Control Center fallback mode)
  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const buildHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = kernelConfig?.bearerToken?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, [kernelConfig?.bearerToken]);

  const resolveEndpoint = useCallback(
    (apiPath: string): string => {
      const explicitBase =
        kernelConfig?.mode === 'termux_kernel' && kernelConfig?.baseUrl
          ? kernelConfig.baseUrl.replace(/\/$/, '')
          : '';
      return explicitBase ? `${explicitBase}${apiPath}` : apiPath;
    },
    [kernelConfig?.baseUrl, kernelConfig?.mode],
  );

  const handleDecline = useCallback(async () => {
    if (!incomingCall || busyAction) return;
    setBusyAction(true);
    callAnalyserRef.current = null;
    stopRingtone();
    stopSharedVedAudio();

    try {
      await fetch(resolveEndpoint('/api/ved/call/busy'), {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ callId: incomingCall.callId }),
      });
    } catch {
      // Ignore network error on decline so overlay always closes immediately
    }

    onDismiss();
  }, [busyAction, buildHeaders, incomingCall, onDismiss, resolveEndpoint, stopRingtone]);

  const handleEndStandaloneCall = useCallback(async () => {
    if (!incomingCall) {
      onDismiss();
      return;
    }
    callAnalyserRef.current = null;
    stopRingtone();
    stopSharedVedAudio();
    try {
      await fetch(resolveEndpoint('/api/ved/call/end'), {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          callId: incomingCall.callId,
          decision: 'COMPLETED',
          durationSec: elapsedSec,
        }),
      });
    } catch {
      // ignore
    }
    if (standaloneMiniApp) {
      try {
        (window as unknown as { Telegram?: { WebApp?: { close?: () => void } } }).Telegram?.WebApp?.close?.();
      } catch {
        // ignore
      }
    }
    onDismiss();
  }, [buildHeaders, elapsedSec, incomingCall, onDismiss, resolveEndpoint, standaloneMiniApp, stopRingtone]);

  const handleAnswer = useCallback(async () => {
    if (!incomingCall || busyAction) return;
    // Synchronously unlock shared HTMLAudioElement inside the Answer tap gesture
    unlockSharedVedAudio();
    setBusyAction(true);
    stopRingtone();
    setPhase('connecting');
    setAudioNotice(null);

    let replyText = incomingCall.topicBrief;
    let spokenLanguage = incomingCall.spokenLanguage || 'mr-IN';
    let audioBase64: string | null = null;
    let mimeType = 'audio/wav';
    let voiceName: string | null = null;
    let provider: string | null = null;

    try {
      const resp = await fetch(resolveEndpoint('/api/ved/call/accept'), {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ callId: incomingCall.callId }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          replyText?: string;
          spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
          audioBase64?: string | null;
          mimeType?: string;
          audioMime?: string;
          voiceName?: string;
          voiceUsed?: string;
          provider?: string;
        };
        if (data.replyText) replyText = data.replyText;
        if (data.spokenLanguage) spokenLanguage = data.spokenLanguage;
        audioBase64 = data.audioBase64 ?? null;
        mimeType = data.mimeType || data.audioMime || 'audio/wav';
        voiceName = data.voiceName || data.voiceUsed || null;
        provider = data.provider || null;
      }
    } catch {
      // Proceed cleanly with local brief text and silent audio notice
    }

    // If mounted alongside full-screen VedVoiceOrb (HQ 3D view), transition straight into Vedika Live!
    if (onAcceptedStartListening && !standaloneMiniApp) {
      onAcceptedStartListening({
        seq: Date.now(),
        callId: incomingCall.callId,
        replyText,
        spokenLanguage,
        audioBase64,
        mimeType,
        voiceName,
        provider,
      });
      onDismiss();
      return;
    }

    // Standalone / Control Center fallback: play real male WAV greeting in the same obsidian screen
    setActiveReply(replyText);
    setPhase('active');
    setBusyAction(false);

    if (audioBase64) {
      const played = await playVedServerAudio({
        audioBase64,
        mimeType,
        onStart: (analyser) => {
          callAnalyserRef.current = analyser;
        },
        onEnd: () => {
          callAnalyserRef.current = null;
        },
        onError: () => {
          callAnalyserRef.current = null;
          setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
        },
      });
      if (!played) {
        setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
      }
    } else {
      setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS);
    }
  }, [
    busyAction,
    buildHeaders,
    incomingCall,
    onAcceptedStartListening,
    onDismiss,
    resolveEndpoint,
    standaloneMiniApp,
    stopRingtone,
  ]);

  if (!incomingCall) return null;

  const callReason = formatCallReason(incomingCall.callType);
  const formattedTimer = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    elapsedSec % 60,
  ).padStart(2, '0')}`;
  const holoPhase =
    phase === 'active' ? 'speaking' : phase === 'connecting' ? 'thinking' : 'ringing';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Incoming call from Vedika"
      data-testid="ved-incoming-call-overlay"
      className="fixed inset-0 z-[75] flex flex-col items-center justify-between overflow-hidden bg-[#06080c] px-6 text-slate-100 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #0a101d 0%, #030508 58%, #06080c 100%)',
        paddingTop: 'max(40px, env(safe-area-inset-top))',
        paddingBottom: 'max(40px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Top Identity Block */}
      <header className="flex flex-col items-center text-center">
        <span className="font-mono text-xs font-medium tracking-[0.14em] text-sky-300/85 tabular-nums">
          {phase === 'active'
            ? `Live · ${formattedTimer}`
            : phase === 'connecting'
              ? 'Connecting…'
              : 'Incoming call…'}
        </span>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
          {incomingCall.callerName || 'Vedika'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {incomingCall.callerRole || 'Chief of Staff'} · CorpOS · {callReason}
        </p>
      </header>

      {/* Center Photorealistic 3D WebGL Holographic Acoustic Core */}
      <main className="flex flex-1 flex-col items-center justify-center">
        <Suspense
          fallback={
            <div
              className="flex h-[256px] w-[256px] items-center justify-center rounded-full border border-sky-400/25 bg-[#030508]"
              aria-hidden="true"
            >
              <div className="h-28 w-28 rounded-full border border-slate-300/20 bg-[#070b14]" />
            </div>
          }
        >
          <LazyVedHoloCore
            phase={holoPhase}
            audioLevel={phase === 'ringing' ? 0.35 : 0.25}
            analyserRef={callAnalyserRef}
            size={256}
            showWaveform={true}
          />
        </Suspense>

        <p className="mt-4 max-w-sm line-clamp-3 text-center text-base leading-relaxed text-slate-200">
          {phase === 'active' ? activeReply : incomingCall.topicBrief}
        </p>

        {audioNotice && (
          <p className="mt-2.5 text-center text-xs text-slate-400">{audioNotice}</p>
        )}
      </main>

      {/* Bottom Action Controls — ONLY Two Large Circular Buttons (Decline & Answer) */}
      <footer className="w-full max-w-xs pb-2">
        {phase === 'active' ? (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => void handleEndStandaloneCall()}
              aria-label="End call"
              className="flex h-[72px] w-[72px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#E74C3C] text-white shadow-[0_8px_28px_rgba(231,76,60,0.42)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
            >
              <PhoneOff className="h-7 w-7" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between px-4">
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleDecline()}
                disabled={busyAction}
                aria-label="Decline call"
                data-testid="ved-call-decline-btn"
                className="flex h-[72px] w-[72px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#E74C3C] text-white shadow-[0_8px_28px_rgba(231,76,60,0.4)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] disabled:opacity-50"
              >
                <PhoneOff className="h-7 w-7" />
              </button>
              <span className="text-xs font-medium text-slate-400">Decline</span>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleAnswer()}
                disabled={busyAction}
                aria-label="Answer call"
                data-testid="ved-call-answer-btn"
                className="flex h-[72px] w-[72px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#2ECC71] text-white shadow-[0_8px_28px_rgba(46,204,113,0.42)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] disabled:opacity-50"
              >
                <Phone className="h-7 w-7" />
              </button>
              <span className="text-xs font-medium text-slate-300">Answer</span>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
