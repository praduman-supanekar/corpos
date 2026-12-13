/**
 * CorpOS Part 27 — Minimal Full-Screen Obsidian Incoming Call Overlay
 * (`src/components/office3d/VedIncomingCallOverlay.tsx`)
 *
 * Matches the calm dark obsidian (`#06080c`) Gemini-Live aesthetic of `VedVoiceOrb`:
 *   - Top: `Incoming call…` subtle caption + crisp `Ved` title + `Chief of Staff · CorpOS` + short call reason
 *   - Center: smooth breathing sapphire/cyan orb ring (GPU transform + opacity)
 *   - Bottom: ONLY two large circular buttons:
 *       - Red Decline (`#E74C3C`) -> calls `POST /api/ved/call/busy` and dismisses
 *       - Green Answer (`#2ECC71`) -> unlocks shared `<audio>`, calls `POST /api/ved/call/accept`,
 *         and transitions straight into full-screen `VedVoiceOrb` live screen playing Ved's male WAV greeting.
 *   - Zero robotic `window.speechSynthesis` fallback.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import type { KernelConnectionConfig } from '../../core/types.ts';
import {
  playVedServerAudio,
  stopSharedVedAudio,
  unlockSharedVedAudio,
  VED_AUDIO_UNAVAILABLE_STATUS,
  type VedIncomingGreetingHandoff,
} from './vedSpeechFallback.ts';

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
        // Autoplay policies may silence WebAudio until tap — visual orb pulse remains clear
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
      stopRingtone();
      stopSharedVedAudio();
      return;
    }
    setPhase('ringing');
    setActiveReply(incomingCall.topicBrief);
    setAudioNotice(null);
    setElapsedSec(0);
    setBusyAction(false);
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

    // If mounted alongside full-screen VedVoiceOrb (HQ 3D view), transition straight into Ved Live!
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

    // Standalone / Control Center fallback: play real male WAV greeting in the same minimal obsidian screen
    setActiveReply(replyText);
    setPhase('active');
    setBusyAction(false);

    if (audioBase64) {
      const played = await playVedServerAudio({
        audioBase64,
        mimeType,
        onError: () => setAudioNotice(VED_AUDIO_UNAVAILABLE_STATUS),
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Incoming call from Ved"
      data-testid="ved-incoming-call-overlay"
      className="fixed inset-0 z-[75] flex flex-col items-center justify-between overflow-hidden bg-[#06080c] px-6 text-slate-100 select-none"
      style={{
        paddingTop: 'max(40px, env(safe-area-inset-top))',
        paddingBottom: 'max(40px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Top Identity Block */}
      <header className="flex flex-col items-center text-center">
        <span className="text-xs font-medium tracking-[0.14em] uppercase text-sky-300/80">
          {phase === 'active'
            ? `Live · ${formattedTimer}`
            : phase === 'connecting'
              ? 'Connecting…'
              : 'Incoming call…'}
        </span>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
          {incomingCall.callerName || 'Ved'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {incomingCall.callerRole || 'Chief of Staff'} · CorpOS
        </p>
        <p className="mt-3 rounded-full border border-slate-800/90 bg-[#0d121d] px-3.5 py-1 text-xs font-medium text-slate-300">
          {callReason}
        </p>
      </header>

      {/* Center Breathing Ambient Orb Ring */}
      <main className="flex flex-1 flex-col items-center justify-center">
        <div className="relative flex h-60 w-60 items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-56 w-56 rounded-full animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(29,78,216,0.16) 54%, rgba(6,8,12,0) 76%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-40 w-40 rounded-full border border-sky-400/30"
          />
          <div
            aria-hidden="true"
            className="relative flex h-28 w-28 items-center justify-center rounded-full shadow-[0_0_48px_rgba(37,99,235,0.38)]"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #bae6fd 0%, #0ea5e9 38%, #1d4ed8 76%, #0b1120 100%)',
            }}
          >
            <span className="text-2xl font-semibold tracking-tight text-white">V</span>
          </div>
        </div>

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
