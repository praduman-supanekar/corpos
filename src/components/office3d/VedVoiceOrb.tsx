import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Keyboard,
  Mic,
  MicOff,
  Moon,
  Phone,
  PhoneOff,
  RotateCcw,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../../core/types';
import {
  VED_BROWSER_SPEECH_FALLBACK_DISABLED,
  playVedServerAudio,
  setSharedVedAudioMuted,
  stopSharedVedAudio,
  unlockSharedVedAudio,
  type VedIncomingGreetingHandoff,
} from './vedSpeechFallback';
import { speakClientBrowserFallback } from './vedClientSpeakFallback';
import {
  VedGeminiLiveClient,
  VED_GEMINI_LIVE_MODE_STORAGE,
  getSavedGeminiLiveKey,
  saveGeminiLiveKey,
} from './vedGeminiLive';
import { VedPixelGalaxyOrb, type VedPixelOrbPhase } from './VedPixelGalaxyOrb';

// Preserve lazy VedHoloCore reference for WebGL studio compatibility
const LazyVedHoloCore = React.lazy(() =>
  import('./VedHoloCore').then((mod) => ({ default: mod.VedHoloCore })),
);

export interface VedVoiceOrbProps {
  state?: PersistedCorpState;
  kernelConfig?: KernelConnectionConfig;
  fullScreen?: boolean;
  liveListenSignal?: number;
  incomingHandoff?: VedIncomingGreetingHandoff | null;
  askPromptSignal?: { seq: number; prompt: string } | null;
  onDelegatedAgentChange?: (agentId: string | null) => void;
  onRingTest?: () => void | Promise<void>;
  onFocusAgent?: (agentId: string) => void;
  controlToken?: string;
  apiBaseUrl?: string;
  onStateUpdated?: () => void;
  openSignal?: number;
  sessionId?: string;
}

export interface VedTurnMessage {
  id: string;
  role: 'ceo' | 'ved';
  text: string;
  intent?: string;
  delegatedAgentName?: string;
  spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
  timestamp: string;
  provider?: string;
  voiceUsed?: string;
}

export interface VedPendingApprovalCard {
  approvalId: string;
  prompt: string;
  delegatedAgentName: string;
  summary: string;
}

export type VedLanguageChoice = 'auto' | 'mr-IN' | 'hi-IN' | 'en-IN';

type OwnerAvailabilityQuickMode =
  | 'NORMAL_OFFICE'
  | 'HOLIDAY_FREE'
  | 'COLLEGE_QUIET'
  | 'DEEP_WORK';

interface ShiftBoardSlotItem {
  slotKey: string;
  label: string;
  startIst: string;
  endIst: string;
  active: boolean;
  departmentFocus?: string;
}

interface VedScheduleBoardState {
  dateIst: string;
  currentSlotKey: string;
  currentSlotLabel: string;
  officeOpen: boolean;
  ownerPreset: string;
  ownerOverrideMode: string;
  ownerAvailabilityStatus: string;
  nextFreeHint: string;
  slots: ShiftBoardSlotItem[];
}

interface DragPosition {
  x: number;
  y: number;
}

const DRAG_THRESHOLD_PX = 8;
const VIEWPORT_MARGIN_PX = 12;

const VED_LAUNCHER_POS_KEY = 'corpos_ved_launcher_pos';
const VED_MIC_POS_KEY = 'corpos_ved_mic_pos';
const VED_SPEAKER_POS_KEY = 'corpos_ved_speaker_pos';
const VED_THEME_STORAGE_KEY = 'corpos_ved_theme_mode';

const QUICK_MARATHINGLISH_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  command: string;
}> = [
  {
    id: 'college-skip',
    label: 'Aaj college la yenar nahi',
    command: 'Aaj college la yenar nahi',
  },
  {
    id: 'daily-update',
    label: 'Aaj kay update aahe?',
    command: 'Aaj kay update aahe?',
  },
  {
    id: 'baner-leads',
    label: 'Baner leads find kar',
    command: 'Baner leads find kar',
  },
  {
    id: 'asi09-email',
    label: 'Email send kar (ASI09)',
    command: 'Email send kar',
  },
];

const OWNER_AVAILABILITY_MODES: ReadonlyArray<{
  id: OwnerAvailabilityQuickMode;
  label: string;
  subtitle: string;
}> = [
  { id: 'NORMAL_OFFICE', label: 'NORMAL_OFFICE', subtitle: 'Standard IST auto windows' },
  { id: 'HOLIDAY_FREE', label: 'HOLIDAY_FREE', subtitle: 'Full-day available' },
  { id: 'COLLEGE_QUIET', label: 'COLLEGE_QUIET', subtitle: 'Silent during lectures' },
  { id: 'DEEP_WORK', label: 'DEEP_WORK', subtitle: 'Hold non-urgent calls' },
];

const FALLBACK_SHIFT_SLOTS: readonly ShiftBoardSlotItem[] = [
  { slotKey: 'MORNING_STANDUP', label: '09:00–10:30 IST · Standup', startIst: '09:00', endIst: '10:30', active: false },
  { slotKey: 'PROSPECTING_SPRINT', label: '10:30–13:00 IST · Prospecting', startIst: '10:30', endIst: '13:00', active: false },
  { slotKey: 'LUNCH_TRIAGE', label: '13:00–14:30 IST · Lunch Triage', startIst: '13:00', endIst: '14:30', active: false },
  { slotKey: 'STUDIO_BUILD', label: '14:30–17:00 IST · Studio Build', startIst: '14:30', endIst: '17:00', active: false },
  { slotKey: 'QA_AND_OUTREACH', label: '17:00–19:00 IST · QA & Outreach', startIst: '17:00', endIst: '19:00', active: false },
  { slotKey: 'EOD_BRIEFING', label: '19:00–21:00 IST · EOD Briefing', startIst: '19:00', endIst: '21:00', active: false },
  { slotKey: 'NIGHT_WATCH', label: '21:00–09:00 IST · Night Watch', startIst: '21:00', endIst: '09:00', active: false },
];

function clampDragPosition(
  pos: DragPosition,
  width: number,
  height: number,
): DragPosition {
  if (typeof window === 'undefined') return pos;
  const maxX = Math.max(VIEWPORT_MARGIN_PX, window.innerWidth - width - VIEWPORT_MARGIN_PX);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, window.innerHeight - height - VIEWPORT_MARGIN_PX);
  return {
    x: Math.min(maxX, Math.max(VIEWPORT_MARGIN_PX, pos.x)),
    y: Math.min(maxY, Math.max(VIEWPORT_MARGIN_PX, pos.y)),
  };
}

function readStoredDragPosition(storageKey: string): DragPosition | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DragPosition>;
    if (
      typeof parsed?.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed?.y === 'number' &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // ignore invalid localStorage entry
  }
  return null;
}

function writeStoredDragPosition(storageKey: string, pos: DragPosition | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!pos) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(pos));
    }
  } catch {
    // ignore storage quota failure
  }
}

function useDraggableControl(options: {
  storageKey: string;
  width: number;
  height: number;
  getDefaultPos: () => DragPosition;
  onTap: () => void;
}) {
  const { storageKey, width, height, getDefaultPos, onTap } = options;
  const [pos, setPos] = useState<DragPosition>(() => {
    const stored = readStoredDragPosition(storageKey);
    return clampDragPosition(stored ?? getDefaultPos(), width, height);
  });
  const [isDragging, setIsDragging] = useState(false);

  const posRef = useRef(pos);
  posRef.current = pos;
  const onTapRef = useRef(onTap);
  onTapRef.current = onTap;
  const getDefaultPosRef = useRef(getDefaultPos);
  getDefaultPosRef.current = getDefaultPos;

  const dragMetaRef = useRef({
    active: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => clampDragPosition(prev, width, height));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [width, height]);

  const reset = useCallback(() => {
    writeStoredDragPosition(storageKey, null);
    setPos(clampDragPosition(getDefaultPosRef.current(), width, height));
  }, [storageKey, width, height]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const meta = dragMetaRef.current;
      if (!meta.active || meta.pointerId !== e.pointerId) return;
      const dx = e.clientX - meta.startClientX;
      const dy = e.clientY - meta.startClientY;
      if (!meta.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        meta.moved = true;
        setIsDragging(true);
      }
      if (meta.moved) {
        const next = clampDragPosition(
          { x: meta.originX + dx, y: meta.originY + dy },
          width,
          height,
        );
        setPos(next);
      }
    },
    [width, height],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const meta = dragMetaRef.current;
      if (!meta.active || meta.pointerId !== e.pointerId) return;
      meta.active = false;
      const wasMoved = meta.moved;
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (wasMoved) {
        writeStoredDragPosition(storageKey, posRef.current);
      } else {
        onTapRef.current();
      }
    },
    [storageKey],
  );

  const onPointerCancel = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId) return;
    meta.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }, []);

  return {
    pos,
    isDragging,
    reset,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  };
}

function getSpeechRecognitionCtor(): (new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as
    | (new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      })
    | null;
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function deriveQuickModeFromSchedule(
  preset?: string,
  overrideMode?: string,
): OwnerAvailabilityQuickMode {
  const p = String(preset || '').toUpperCase();
  const o = String(overrideMode || '').toUpperCase();
  if (p === 'HOLIDAY_FREE' || o === 'FORCE_FREE') return 'HOLIDAY_FREE';
  if (p === 'CUSTOM' && o === 'FORCE_BUSY') return 'DEEP_WORK';
  if (o === 'FORCE_BUSY') return 'COLLEGE_QUIET';
  return 'NORMAL_OFFICE';
}

interface VedLiveCaptionHandle {
  setLiveText: (nextText: string) => void;
}

/**
 * Isolated memoized caption paragraph updated imperatively via direct DOM textContent
 * so streaming Gemini Live / SpeechRecognition deltas trigger 0 VedVoiceOrb re-renders.
 */
const VedLiveCaptionText = React.memo(
  forwardRef<VedLiveCaptionHandle, { text: string }>(function VedLiveCaptionText({ text }, ref) {
    const pRef = useRef<HTMLParagraphElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        setLiveText: (nextText: string) => {
          if (pRef.current) {
            pRef.current.textContent = nextText;
          }
        },
      }),
      [],
    );

    useEffect(() => {
      if (pRef.current) {
        pRef.current.textContent = text;
      }
    }, [text]);

    return (
      <p
        ref={pRef}
        data-testid="ved-live-caption"
        className="text-[13px] sm:text-sm leading-relaxed font-normal line-clamp-3"
      >
        {text}
      </p>
    );
  }),
);

/**
 * Vedika (Agent #42 Chief-of-Staff) — Full-Screen Monochrome Studio Live Voice Console
 * Features:
 * - Real-time Z-buffered 14,500 micro-pixel galaxy orb (`VedPixelGalaxyOrb`)
 * - Obsidian Noir (#020203) default + 1-tap Alabaster Gallery Light (#F5F5F7) theme toggle
 * - Equal 4-column Smoked Obsidian 3D Liquid Glass Capsule Dock (Keyboard, Speaker, Mic, End Call)
 * - Marathinglish quick command presets + Executive Console Drawer (Language, Owner Availability, Live IST Shift Board, Transcript)
 */
export const VedVoiceOrb: React.FC<VedVoiceOrbProps> = ({
  kernelConfig,
  liveListenSignal = 0,
  incomingHandoff = null,
  askPromptSignal = null,
  onDelegatedAgentChange,
  onRingTest,
  onFocusAgent,
  controlToken,
  apiBaseUrl = '',
  onStateUpdated,
  openSignal = 0,
  sessionId: initialSessionId = 'web-live-ceo',
}) => {
  const resolvedApiBase = (
    apiBaseUrl ||
    (kernelConfig?.baseUrl ? kernelConfig.baseUrl.replace(/\/+$/, '') : '')
  );
  const resolvedToken = (controlToken || kernelConfig?.bearerToken || '').trim();
  const [isOpen, setIsOpen] = useState(false);
  const [lightMode, setLightMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(VED_THEME_STORAGE_KEY) === 'light';
    } catch {
      return false;
    }
  });
  const [phase, setPhase] = useState<VedPixelOrbPhase>('idle');
  const [language, setLanguage] = useState<VedLanguageChoice>('auto');
  const [muted, setMuted] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [liveCaption, setLiveCaption] = useState(
    'Ready Boss. Tap the orb or speak in Marathinglish, Hinglish, or English.',
  );
  const [statusLabel, setStatusLabel] = useState('Standby · Agent #42');
  const [voiceBadge, setVoiceBadge] = useState('Vedika Neural');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [messages, setMessages] = useState<VedTurnMessage[]>([]);
  const [pendingApproval, setPendingApproval] = useState<VedPendingApprovalCard | null>(null);
  const [ringBusy, setRingBusy] = useState(false);
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [activeQuickMode, setActiveQuickMode] =
    useState<OwnerAvailabilityQuickMode>('NORMAL_OFFICE');
  const [scheduleBoard, setScheduleBoard] = useState<VedScheduleBoardState>({
    dateIst: '',
    currentSlotKey: 'OFFICE_ACTIVE',
    currentSlotLabel: 'Live IST Shift',
    officeOpen: true,
    ownerPreset: 'NORMAL_COLLEGE',
    ownerOverrideMode: 'AUTO',
    ownerAvailabilityStatus: 'ACTIVE',
    nextFreeHint: 'Available',
    slots: [...FALLBACK_SHIFT_SLOTS],
  });

  // Live audio level ref consumed directly by dot-dot galaxy orb at 30/60 FPS
  const audioLevelRef = useRef<number>(0);
  const captionRef = useRef<VedLiveCaptionHandle | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const liveClientRef = useRef<VedGeminiLiveClient | null>(null);
  const [geminiLiveMode] = useState<boolean>(() => {
    try { window.localStorage.setItem(VED_GEMINI_LIVE_MODE_STORAGE, '1'); } catch {}
    return true;
  });
  const [geminiLiveActive, setGeminiLiveActive] = useState(false);
  const mediaChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const playbackMeterRafRef = useRef<number | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const lastOpenSignalRef = useRef<number>(openSignal);
  const lastLiveListenRef = useRef<number>(liveListenSignal);
  const lastHandoffSeqRef = useRef<number>(incomingHandoff?.seq ?? 0);
  const lastAskPromptSeqRef = useRef<number>(askPromptSignal?.seq ?? 0);
  const isListeningRef = useRef<boolean>(false);

  // Sync openSignal from parent app
  useEffect(() => {
    if (openSignal > lastOpenSignalRef.current) {
      lastOpenSignalRef.current = openSignal;
      setIsOpen(true);
    }
  }, [openSignal]);

  // Persist theme preference
  const toggleLightMode = useCallback(() => {
    setLightMode((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(VED_THEME_STORAGE_KEY, next ? 'light' : 'dark');
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (resolvedToken) {
      headers.Authorization = `Bearer ${resolvedToken}`;
    }
    return headers;
  }, [resolvedToken]);

  const fetchLiveContext = useCallback(async (): Promise<{
    summaryText?: string;
    localGeminiKey?: string;
  } | null> => {
    const headers = authHeaders();
    const urls = ['/api/ved/live-context'];
    if (resolvedApiBase) {
      urls.push(`${resolvedApiBase}/api/ved/live-context`);
    }
    for (const url of urls) {
      const ctrl = new AbortController();
      const tId = window.setTimeout(() => ctrl.abort(), 2000);
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers,
          signal: ctrl.signal,
        });
        window.clearTimeout(tId);
        if (res.ok) {
          return (await res.json()) as { summaryText?: string; localGeminiKey?: string };
        }
      } catch {
        window.clearTimeout(tId);
      }
    }
    return null;
  }, [authHeaders, resolvedApiBase]);

  // Stop any live audio / browser speech cleanly
  const stopAllPlayback = useCallback(() => {
    if (playbackMeterRafRef.current !== null) {
      window.cancelAnimationFrame(playbackMeterRafRef.current);
      playbackMeterRafRef.current = null;
    }
    stopSharedVedAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    audioLevelRef.current = 0;
  }, []);

  const stopMicCapture = useCallback(() => {
    isListeningRef.current = false;
    if (meterRafRef.current !== null) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
      analyserRef.current = null;
    }
    audioLevelRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      liveClientRef.current?.disconnect();
      liveClientRef.current = null;
      stopMicCapture();
      stopAllPlayback();
    };
  }, [stopMicCapture, stopAllPlayback]);

  // Auto-scroll transcript in Executive Console
  useEffect(() => {
    if (drawerOpen) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, drawerOpen]);

  // Fetch live IST Shift Board & Owner Schedule whenever console opens
  const refreshScheduleBoard = useCallback(async () => {
    try {
      const res = await fetch(`${resolvedApiBase}/api/ved/schedule`, {
        method: 'GET',
        headers: authHeaders(),
      });
      if (!res.ok) return;
      const data = await res.json();
      const sb = data.shiftBoard;
      const os = data.ownerSchedule;
      const oa = data.ownerAvailability;
      const slots: ShiftBoardSlotItem[] = Array.isArray(sb?.slots)
        ? sb.slots.map((s: Record<string, unknown>) => ({
            slotKey: String(s.slotKey || s.key || 'SLOT'),
            label: String(s.label || s.title || s.slotKey || 'Shift'),
            startIst: String(s.startIst || ''),
            endIst: String(s.endIst || ''),
            active: Boolean(s.active || s.isActive || s.slotKey === sb?.activeSlot?.slotKey),
            departmentFocus: typeof s.departmentFocus === 'string' ? s.departmentFocus : undefined,
          }))
        : [...FALLBACK_SHIFT_SLOTS];

      const activeSlotObj = sb?.activeSlot || slots.find((s) => s.active);
      setScheduleBoard({
        dateIst: String(data.dateIst || os?.dateIst || ''),
        currentSlotKey: String(activeSlotObj?.slotKey || 'OFFICE_ACTIVE'),
        currentSlotLabel: String(
          activeSlotObj?.label ||
            (activeSlotObj?.startIst && activeSlotObj?.endIst
              ? `${activeSlotObj.startIst}–${activeSlotObj.endIst} IST`
              : 'Live IST Shift'),
        ),
        officeOpen: sb?.officeOpen !== false,
        ownerPreset: String(os?.preset || 'NORMAL_COLLEGE'),
        ownerOverrideMode: String(os?.overrideMode || 'AUTO'),
        ownerAvailabilityStatus: String(oa?.status || 'ACTIVE'),
        nextFreeHint: String(oa?.nextFreeHint || 'Available'),
        slots: slots.length > 0 ? slots : [...FALLBACK_SHIFT_SLOTS],
      });
      setActiveQuickMode(deriveQuickModeFromSchedule(os?.preset, os?.overrideMode));
    } catch {
      // keep clean local fallback when server is offline
    }
  }, [resolvedApiBase, authHeaders]);

  useEffect(() => {
    if (isOpen) {
      void refreshScheduleBoard();
    }
  }, [isOpen, refreshScheduleBoard]);

  // Play server WAV/MP3 audio or clean fallback when server flags `fallbackToBrowserTts`
  const playVedAudioResponse = useCallback(
    async (payload: {
      audioBase64?: string | null;
      mimeType?: string;
      audioMime?: string;
      replyText?: string;
      spokenLanguage?: 'mr-IN' | 'hi-IN' | 'en-IN';
      provider?: string;
      voiceUsed?: string;
      fallbackToBrowserTts?: boolean;
      ttsError?: string | null;
    }) => {
      if (payload.voiceUsed || payload.provider) {
        setVoiceBadge(payload.voiceUsed || payload.provider || 'Vedika Neural');
      }
      if (muted) {
        setPhase(pendingApproval ? 'confirm' : 'idle');
        return;
      }

      const audioBase64 = payload.audioBase64 || null;
      const audioMime = payload.mimeType || payload.audioMime || 'audio/wav';

      if (audioBase64) {
        setPhase('speaking');
        setStatusLabel(`Speaking · ${payload.voiceUsed || payload.provider || 'Neural'}`);
        const stopPlaybackMeter = () => {
          if (playbackMeterRafRef.current !== null) {
            window.cancelAnimationFrame(playbackMeterRafRef.current);
            playbackMeterRafRef.current = null;
          }
          audioLevelRef.current = 0;
        };
        const played = await playVedServerAudio({
          audioBase64,
          mimeType: audioMime,
          onStart: (analyser) => {
            setPhase('speaking');
            if (analyser) {
              const bins = new Uint8Array(analyser.frequencyBinCount);
              const pump = () => {
                analyser.getByteFrequencyData(bins);
                let total = 0;
                for (let i = 0; i < bins.length; i++) total += bins[i];
                audioLevelRef.current = Math.min(1, (total / (bins.length * 255)) * 2.2);
                playbackMeterRafRef.current = window.requestAnimationFrame(pump);
              };
              playbackMeterRafRef.current = window.requestAnimationFrame(pump);
            } else {
              audioLevelRef.current = 0.62;
            }
          },
          onEnd: () => {
            stopPlaybackMeter();
            setPhase((curr) => (curr === 'confirm' ? 'confirm' : 'idle'));
            setStatusLabel('Standby · Agent #42');
          },
          onError: () => {
            stopPlaybackMeter();
            setPhase((curr) => (curr === 'confirm' ? 'confirm' : 'idle'));
            setStatusLabel('Standby · Agent #42');
          },
        });
        if (played) return;
      }

      if (payload.fallbackToBrowserTts && payload.replyText) {
        void VED_BROWSER_SPEECH_FALLBACK_DISABLED;
        setPhase('speaking');
        setStatusLabel('Speaking · Browser Voice');
        speakClientBrowserFallback({
          text: payload.replyText,
          language: payload.spokenLanguage || 'mr-IN',
          muted,
          onStart: () => {
            setPhase('speaking');
            audioLevelRef.current = 0.5;
          },
          onEnd: () => {
            audioLevelRef.current = 0;
            setPhase((curr) => (curr === 'confirm' ? 'confirm' : 'idle'));
            setStatusLabel('Standby · Agent #42');
          },
        });
        return;
      }

      setPhase((curr) => (curr === 'confirm' ? 'confirm' : 'idle'));
      setStatusLabel('Standby · Agent #42');
    },
    [muted, pendingApproval],
  );

  // Replay any Vedika message via dedicated POST /api/ved/speak endpoint
  const replayMessageViaSpeak = useCallback(
    async (msg: VedTurnMessage) => {
      unlockSharedVedAudio();
      stopAllPlayback();
      setErrorBanner(null);
      setPhase('thinking');
      setStatusLabel('Synthesizing Voice…');
      try {
        const res = await fetch(`${resolvedApiBase}/api/ved/speak`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            text: msg.text,
            language: msg.spokenLanguage || (language === 'auto' ? 'mr-IN' : language),
          }),
        });
        const data = await res.json();
        await playVedAudioResponse({
          audioBase64: data.audioBase64,
          mimeType: data.mimeType || data.audioMime,
          replyText: msg.text,
          spokenLanguage: (data.language || msg.spokenLanguage || 'mr-IN') as
            | 'mr-IN'
            | 'hi-IN'
            | 'en-IN',
          provider: data.provider,
          voiceUsed: data.voiceUsed || data.voiceName,
          fallbackToBrowserTts: Boolean(data.fallbackToBrowserTts),
          ttsError: data.ttsError,
        });
      } catch {
        setPhase('idle');
        setErrorBanner('Server offline — start node cli.mjs serve');
      }
    },
    [resolvedApiBase, authHeaders, language, playVedAudioResponse, stopAllPlayback],
  );

  // Submit text or recorded audio to POST /api/ved/voice
  const sendToVed = useCallback(
    async (payload: { text?: string; audioBase64?: string; mimeType?: string }) => {
      unlockSharedVedAudio();
      stopAllPlayback();
      setErrorBanner(null);
      setPhase('thinking');
      setStatusLabel('Thinking · 42 Agents');

      const trimmedText = (payload.text || '').trim();
      if (trimmedText) {
        setLiveCaption(trimmedText);
        setMessages((prev) => [
          ...prev,
          {
            id: `ceo-${Date.now()}`,
            role: 'ceo',
            text: trimmedText,
            timestamp: new Date().toISOString(),
          },
        ]);
      }

      try {
        const res = await fetch(`${resolvedApiBase}/api/ved/voice`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            text: trimmedText || undefined,
            audioBase64: payload.audioBase64 || undefined,
            mimeType: payload.mimeType || undefined,
            language: language === 'auto' ? 'auto' : language,
            sessionId,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error || `HTTP ${res.status}`);
        }

        const data = await res.json();
        if (typeof data.sessionId === 'string' && data.sessionId) {
          setSessionId(data.sessionId);
        }

        if (typeof data.delegatedAgentId === 'string') {
          onDelegatedAgentChange?.(data.delegatedAgentId);
          if (data.delegatedAgentId !== 'ops-chief-of-staff') {
            onFocusAgent?.(data.delegatedAgentId);
          }
        }

        // If audio was transcribed server-side, append CEO transcript
        if (!trimmedText && typeof data.transcript === 'string' && data.transcript.trim()) {
          setMessages((prev) => [
            ...prev,
            {
              id: `ceo-stt-${Date.now()}`,
              role: 'ceo',
              text: data.transcript.trim(),
              timestamp: new Date().toISOString(),
            },
          ]);
        }

        const replyText = String(data.replyText || '').trim() || 'Done Boss.';
        const spokenLang = (data.spokenLanguage || 'mr-IN') as 'mr-IN' | 'hi-IN' | 'en-IN';
        setLiveCaption(replyText);

        setMessages((prev) => [
          ...prev,
          {
            id: `ved-${Date.now()}`,
            role: 'ved',
            text: replyText,
            intent: data.intent,
            delegatedAgentName: data.delegatedAgentName || 'Vedika',
            spokenLanguage: spokenLang,
            timestamp: new Date().toISOString(),
            provider: data.provider,
            voiceUsed: data.voiceUsed || data.voiceName,
          },
        ]);

        if (data.requiresConfirmation && data.approvalId) {
          setPendingApproval({
            approvalId: String(data.approvalId),
            prompt: String(data.prompt || replyText),
            delegatedAgentName: String(data.delegatedAgentName || 'Vedika'),
            summary: String(data.actionResult?.summary || data.prompt || replyText),
          });
          setPhase('confirm');
          setStatusLabel('ASI09 Confirmation Required');
        } else {
          setPendingApproval(null);
        }

        if (data.intent === 'schedule_call_rule') {
          void refreshScheduleBoard();
        }
        onStateUpdated?.();

        await playVedAudioResponse({
          audioBase64: data.audioBase64,
          mimeType: data.mimeType || data.audioMime,
          replyText,
          spokenLanguage: spokenLang,
          provider: data.provider,
          voiceUsed: data.voiceUsed || data.voiceName,
          fallbackToBrowserTts: Boolean(data.fallbackToBrowserTts),
          ttsError: data.ttsError,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const offlineMsg =
          /failed to fetch|network|load failed|econnrefused/i.test(msg)
            ? 'Server offline — start node cli.mjs serve'
            : `Vedika request failed: ${msg}`;
        setErrorBanner(offlineMsg);
        setLiveCaption(offlineMsg);
        setPhase('idle');
        setStatusLabel('Offline');
      }
    },
    [
      resolvedApiBase,
      authHeaders,
      language,
      onDelegatedAgentChange,
      onFocusAgent,
      onStateUpdated,
      playVedAudioResponse,
      refreshScheduleBoard,
      sessionId,
      stopAllPlayback,
    ],
  );

  // Confirm or Cancel ASI09 action via POST /api/ved/confirm
  const handleConfirmDecision = useCallback(
    async (decision: 'CONFIRM' | 'CANCEL') => {
      if (!pendingApproval) return;
      unlockSharedVedAudio();
      stopAllPlayback();
      const targetId = pendingApproval.approvalId;
      setPhase('thinking');
      setStatusLabel(decision === 'CONFIRM' ? 'Executing Confirmed Action…' : 'Cancelling Action…');
      setErrorBanner(null);

      try {
        const res = await fetch(`${resolvedApiBase}/api/ved/confirm`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            approvalId: targetId,
            decision,
            sessionId,
          }),
        });
        const data = await res.json();
        const replyText = String(data.replyText || (decision === 'CONFIRM' ? 'Confirmed.' : 'Cancelled.'));
        setPendingApproval(null);
        setLiveCaption(replyText);
        setMessages((prev) => [
          ...prev,
          {
            id: `ved-confirm-${Date.now()}`,
            role: 'ved',
            text: replyText,
            intent: 'high_risk_confirmation',
            delegatedAgentName: 'Vedika',
            spokenLanguage: (data.spokenLanguage || 'mr-IN') as 'mr-IN' | 'hi-IN' | 'en-IN',
            timestamp: new Date().toISOString(),
            provider: data.provider,
            voiceUsed: data.voiceUsed || data.voiceName,
          },
        ]);
        onStateUpdated?.();

        await playVedAudioResponse({
          audioBase64: data.audioBase64,
          mimeType: data.mimeType || data.audioMime,
          replyText,
          spokenLanguage: (data.spokenLanguage || 'mr-IN') as 'mr-IN' | 'hi-IN' | 'en-IN',
          provider: data.provider,
          voiceUsed: data.voiceUsed || data.voiceName,
          fallbackToBrowserTts: Boolean(data.fallbackToBrowserTts),
        });
      } catch {
        setErrorBanner('Server offline — start node cli.mjs serve');
        setPhase('idle');
      }
    },
    [
      resolvedApiBase,
      authHeaders,
      onStateUpdated,
      pendingApproval,
      playVedAudioResponse,
      sessionId,
      stopAllPlayback,
    ],
  );

  // Trigger instant proactive Ring Test via parent callback or POST /api/ved/call/trigger
  const handleRingTest = useCallback(async () => {
    if (ringBusy) return;
    unlockSharedVedAudio();
    setRingBusy(true);
    setErrorBanner(null);
    try {
      if (onRingTest) {
        await onRingTest();
      } else {
        const res = await fetch(`${resolvedApiBase}/api/ved/call/trigger`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            testRing: true,
            instant: true,
            callType: 'URGENT_ALERT',
            language: language === 'auto' ? 'mr-IN' : language,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }
      setStatusLabel('Ring Test Dispatched');
    } catch {
      setErrorBanner('Server offline — start node cli.mjs serve');
    } finally {
      setRingBusy(false);
    }
  }, [resolvedApiBase, authHeaders, language, onRingTest, ringBusy]);

  // Executive Console Owner Availability Quick Toggle -> POST /api/ved/schedule
  const handleOwnerAvailabilityToggle = useCallback(
    async (mode: OwnerAvailabilityQuickMode) => {
      setActiveQuickMode(mode);
      setScheduleSaving(true);
      setErrorBanner(null);
      try {
        const res = await fetch(`${resolvedApiBase}/api/ved/schedule`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ mode }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setScheduleBoard((prev) => ({
          ...prev,
          ownerPreset: String(data.ownerSchedule?.preset || prev.ownerPreset),
          ownerOverrideMode: String(data.ownerSchedule?.overrideMode || prev.ownerOverrideMode),
          ownerAvailabilityStatus: String(
            data.ownerAvailability?.status || prev.ownerAvailabilityStatus,
          ),
          nextFreeHint: String(data.ownerAvailability?.nextFreeHint || prev.nextFreeHint),
        }));
        setStatusLabel(`Mode · ${mode}`);
        onStateUpdated?.();
      } catch {
        setErrorBanner('Server offline — start node cli.mjs serve');
      } finally {
        setScheduleSaving(false);
      }
    },
    [resolvedApiBase, authHeaders, onStateUpdated],
  );

  // Sync VirtualOffice3D external signals: liveListenSignal, incomingHandoff, askPromptSignal
  useEffect(() => {
    if (liveListenSignal > lastLiveListenRef.current) {
      lastLiveListenRef.current = liveListenSignal;
      setIsOpen(true);
    }
  }, [liveListenSignal]);

  useEffect(() => {
    if (incomingHandoff && incomingHandoff.seq > lastHandoffSeqRef.current) {
      lastHandoffSeqRef.current = incomingHandoff.seq;
      setIsOpen(true);
      setLiveCaption(incomingHandoff.replyText);
      setMessages((prev) => [
        ...prev,
        {
          id: `ved-handoff-${incomingHandoff.seq}`,
          role: 'ved',
          text: incomingHandoff.replyText,
          delegatedAgentName: 'Vedika',
          spokenLanguage: incomingHandoff.spokenLanguage,
          timestamp: new Date().toISOString(),
          provider: incomingHandoff.provider || undefined,
          voiceUsed: incomingHandoff.voiceName || undefined,
        },
      ]);
      void playVedAudioResponse({
        audioBase64: incomingHandoff.audioBase64,
        mimeType: incomingHandoff.mimeType,
        replyText: incomingHandoff.replyText,
        spokenLanguage: incomingHandoff.spokenLanguage,
        provider: incomingHandoff.provider || undefined,
        voiceUsed: incomingHandoff.voiceName || undefined,
      });
    }
  }, [incomingHandoff, playVedAudioResponse]);

  useEffect(() => {
    if (askPromptSignal && askPromptSignal.seq > lastAskPromptSeqRef.current) {
      lastAskPromptSeqRef.current = askPromptSignal.seq;
      setIsOpen(true);
      if (askPromptSignal.prompt?.trim()) {
        void sendToVed({ text: askPromptSignal.prompt.trim() });
      }
    }
  }, [askPromptSignal, sendToVed]);

  // Start / Stop live microphone (Android-safe: no getUserMedia+SpeechRecognition conflict, mr-IN default, smart silence)
  const toggleListening = useCallback(async () => {
    unlockSharedVedAudio();

    // Jarvis-Style Gemini Live Bidirectional Audio Mode (Real-time & Interruptible)
    if (geminiLiveMode) {
      if (liveClientRef.current) {
        liveClientRef.current.disconnect();
        liveClientRef.current = null;
        setGeminiLiveActive(false);
        setPhase('idle');
        setStatusLabel('Standby · Agent #42');
        return;
      }

      // Fetch live SQLite CRM context + localhost .env Gemini key in one same-origin call
      const liveCtxData = await fetchLiveContext();
      const autoLocalKey = liveCtxData?.localGeminiKey
        ? String(liveCtxData.localGeminiKey).trim()
        : '';

      let apiKey = getSavedGeminiLiveKey();
      if (!apiKey) {
        const dismissed = sessionStorage.getItem('corpos_gemini_prompt_dismissed') === '1';
        const entered =
          autoLocalKey ||
          (dismissed
            ? ''
            : window.prompt(
                'Paste your free Google AI Studio Gemini API Key (AIza...) for Jarvis Live Voice (saved only on this device):',
              ));
        if (!entered || !entered.trim()) {
          sessionStorage.setItem('corpos_gemini_prompt_dismissed', '1');
          setErrorBanner(
            'Gemini API Key needed for Direct Live Voice — tap ⚡ DIRECT LIVE to set key.',
          );
          return;
        }
        apiKey = entered.trim();
        saveGeminiLiveKey(apiKey);
      } else if (autoLocalKey && !window.localStorage.getItem('corpos_gemini_live_key')) {
        saveGeminiLiveKey(autoLocalKey);
      }

      stopAllPlayback();
      setErrorBanner(null);
      setGeminiLiveActive(true);

      const client = new VedGeminiLiveClient({
        onStatus: (nextPhase, label) => {
          setPhase(nextPhase);
          setStatusLabel(label);
        },
        onUserTranscript: (text) => {
          captionRef.current?.setLiveText(text);
          const lower = String(text || '').toLowerCase();
          const wantsEmailQueue =
            /(?:email|ईमेल|मेल)/i.test(lower) &&
            /(?:telegram|टेलिग्राम|approve|अप्रूव्ह|अप्रूवल|card|कार्ड|पाठव|सेंड|send|queue)/i.test(lower);
          const nowMs = Date.now();
          const lastRun = Number((window as unknown as { __corposLastEmailQueueMs?: number }).__corposLastEmailQueueMs || 0);
          const authHdrs: Record<string, string> = { 'Content-Type': 'application/json' };
          if (authToken) authHdrs.Authorization = `Bearer ${authToken}`;
          const winMap = window as unknown as Record<string, number>;

          // Trigger A: Full Leads + Mobile + Website List -> Telegram
          const wantsLeadsList =
            /(?:list|लिस्ट|यादी|number|नंबर|मोबाईल|mobile)/i.test(lower) &&
            /(?:lead|लीड|नाव|website|वेबसाईट|शिल्लक|पाठव|send|telegram|टेलिग्राम)/i.test(lower);
          if (wantsLeadsList && nowMs - Number(winMap.__corposLastLeadsListMs || 0) > 45_000) {
            winMap.__corposLastLeadsListMs = nowMs;
            void fetch(`${resolvedApiBase}/api/ved/leads-report`, { method: 'POST', headers: authHdrs, body: '{}' })
              .then((r) => r.json())
              .then((d: { ok?: boolean; total?: number }) => {
                if (d?.ok) setStatusLabel(`Telegram वर ${d.total ?? 0} leads ची पूर्ण लिस्ट पाठवली!`);
              })
              .catch(() => {});
          }

          // Trigger B: Area Lead Search (Satara, Karad, Pune, Kolhapur, Sangli, Nashik, etc.)
          const cityMatch = text.match(/(?:सातारा|satara|कराड|karad|पुणे|pune|कोल्हापूर|kolhapur|सांगली|sangli|नाशिक|nashik|बाणेर|baner|कोथरूड|kothrud|वाकड|wakad|सोलापूर|solapur|अहमदनगर|ahmednagar|बारामती|baramati)/i);
          const wantsSearch = /(?:search|सर्च|शोध|find|काढ|leads|लीड्स)/i.test(lower) && Boolean(cityMatch);
          if (wantsSearch && cityMatch && nowMs - Number(winMap.__corposLastLeadSearchMs || 0) > 45_000) {
            winMap.__corposLastLeadSearchMs = nowMs;
            const rawCity = cityMatch[0].toLowerCase();
            const cityNorm: Record<string, string> = {
              'सातारा': 'Satara', 'कराड': 'Karad', 'पुणे': 'Pune', 'कोल्हापूर': 'Kolhapur',
              'सांगली': 'Sangli', 'नाशिक': 'Nashik', 'बाणेर': 'Baner, Pune', 'कोथरूड': 'Kothrud, Pune',
              'वाकड': 'Wakad, Pune', 'सोलापूर': 'Solapur', 'अहमदनगर': 'Ahmednagar', 'बारामती': 'Baramati',
            };
            const city = cityNorm[rawCity] || cityMatch[0];
            const niche =
              /(?:dental|clinic|doctor|क्लिनिक|डॉक्टर|दवाखाना)/i.test(lower) ? 'Dental Clinic'
              : /(?:hotel|restaurant|cafe|हॉटेल|रेस्टॉरंट|कॅफे)/i.test(lower) ? 'Restaurant & Cafe'
              : /(?:salon|gym|fitness|सलून|जिम)/i.test(lower) ? 'Salon & Gym'
              : /(?:coaching|class|academy|क्लासेस|अकॅडमी)/i.test(lower) ? 'Coaching Classes'
              : /(?:midc|factory|manufacturing|कारखाना)/i.test(lower) ? 'MIDC Manufacturing'
              : /(?:real estate|builder|property|बिल्डर)/i.test(lower) ? 'Real Estate'
              : 'Local Business';
            setStatusLabel(`${city} मध्ये ${niche} शोधतेय...`);
            void fetch(`${resolvedApiBase}/api/ved/lead-search`, {
              method: 'POST',
              headers: authHdrs,
              body: JSON.stringify({ city, niche, limit: 12 }),
            })
              .then((r) => r.json())
              .then((d: { ok?: boolean; found?: number; inserted?: number }) => {
                if (d?.ok) setStatusLabel(`${city}: ${d.found ?? 0} सापडले (${d.inserted ?? 0} नवीन) — Telegram वर पाठवले!`);
              })
              .catch(() => {});
          }

          // Trigger C: Pause Client A & Prioritize Client B
          const wantsPriority = /(?:थांबव|थांबवून|pause|hold)/i.test(lower) && /(?:आधी|पहिले|priority|prioritize|करायला घे)/i.test(lower);
          if (wantsPriority && nowMs - Number(winMap.__corposLastPriorityMs || 0) > 30_000) {
            winMap.__corposLastPriorityMs = nowMs;
            const m = text.match(/([A-Za-z0-9][A-Za-z0-9\s]{1,28})\s*(?:चं|चे|चा|la|ला)?\s*(?:काम)?\s*(?:थांबव|थांबवून|pause|hold).*?([A-Za-z0-9][A-Za-z0-9\s]{1,28})\s*(?:चं|चे|चा|la|ला)?\s*(?:आधी|पहिले|priority|prioritize|करायला)/i);
            if (m) {
              void fetch(`${resolvedApiBase}/api/ved/deal-priority`, {
                method: 'POST',
                headers: authHdrs,
                body: JSON.stringify({ pauseClient: m[1].trim(), prioritizeClient: m[2].trim() }),
              })
                .then((r) => r.json())
                .then((d: { ok?: boolean }) => {
                  if (d?.ok) setStatusLabel('Client priority अपडेट केली — Telegram वर कळवले!');
                })
                .catch(() => {});
            }
          }

          if (wantsEmailQueue && nowMs - lastRun > 60_000) {
            (window as unknown as { __corposLastEmailQueueMs?: number }).__corposLastEmailQueueMs = nowMs;
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (authToken) headers.Authorization = `Bearer ${authToken}`;
            void fetch(`${resolvedApiBase}/api/ved/queue-email-approvals`, {
              method: 'POST',
              headers,
              body: JSON.stringify({ limit: 25 }),
            })
              .then((r) => r.json())
              .then((d: { ok?: boolean; sentCards?: number }) => {
                if (d?.ok) {
                  setStatusLabel(`Telegram वर ${d.sentCards ?? 0} email approval cards पाठवले!`);
                }
              })
              .catch(() => {});
          }
        },
        onModelTranscript: (text, isFinal) => {
          captionRef.current?.setLiveText(text);
          if (isFinal && text) {
            setMessages((prev) => [
              ...prev,
              {
                id: `ved-live-${Date.now()}`,
                role: 'ved',
                text,
                delegatedAgentName: 'Vedika Live',
                spokenLanguage: language === 'auto' ? 'mr-IN' : language,
                timestamp: new Date().toISOString(),
                provider: 'gemini-live',
                voiceUsed: 'Leda',
              },
            ]);
          }
        },
        onAudioLevel: (lvl) => {
          audioLevelRef.current = lvl;
        },
        onError: (msg) => {
          setErrorBanner(msg);
          if (/code 100[78]|api key|rejected/i.test(msg)) {
            saveGeminiLiveKey('');
          }
        },
        onClose: () => {
          liveClientRef.current = null;
          setGeminiLiveActive(false);
        },
      });

      liveClientRef.current = client;
      const fallbackSummary = [
        '42 autonomous CorpOS specialists across 12 departments (Pune, India, ₹0/month, email-only praduman.studio@gmail.com).',
        'Repo map: public/agency.html (main site), 6 preview demos in public/demos/ (hotel-qr-menu, clinic-token-pass, salon-gym-booking, coaching-admission, midc-digital-catalog, real-estate-showcase), Stitch MCP client in src/integrations/stitchClient.ts, skills in skills/stitch-pack/ & skills/corpos-premium-web-studio/.',
        'STRICT PERMISSIONS: Code/Repo is READ-ONLY (never claim you edited code or pushed). ONLY when founder explicitly commands ("वेबसाईट डिझाइन कर", "ईमेल पाठव", "काम दे"), route via Aarav (CEO Agent) to the exact department & verified agents: Website->Aditi(UX)/Meera(Copy)/Devansh(Frontend)/Rohan(Dev)/Zoya(QA); Email/Sales->Rajesh/Meera/Kabir/Priya/Raghav/Kavya; Marketing/SEO->Anjali/Kunal/Sana; Code/CI->Karan/Rohan/Isha/Sameer; Security->Vikram/Arjun; Finance->Nikhil/Tara; R&D->Diya/Omkar; Ops->Neha/Devika/Vikrant/Aryan; Legal->Meenakshi/Varun/Shruti; Data->Harsh/Naina/Yash.',
        'MARATHI INTENT: When founder says website/वेबसाईट/stitch/स्पीच/demo/प्रिव्ह्यू, connect immediately to Stitch 6-demo builder, public/demos, and CorpOS skills.',
      ].join(' ');
      const summary = liveCtxData?.summaryText
        ? String(liveCtxData.summaryText)
        : fallbackSummary;

      try {
        await client.connect(apiKey, language, summary);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Gemini Live failed to connect');
        client.disconnect();
        liveClientRef.current = null;
        setGeminiLiveActive(false);
        setPhase('idle');
      }
      return;
    }
    if (phase === 'speaking') {
      stopAllPlayback();
    }

    if (isListeningRef.current || phase === 'listening') {
      isListeningRef.current = false;
      const activeRec = mediaRecorderRef.current;
      if (activeRec && activeRec.state !== 'inactive') {
        activeRec.stop();
        return;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          stopMicCapture();
          setPhase('idle');
          setStatusLabel('Standby · Agent #42');
        }
        return;
      }
      stopMicCapture();
      setPhase('idle');
      setStatusLabel('Standby · Agent #42');
      return;
    }

    setErrorBanner(null);
    isListeningRef.current = true;
    setPhase('listening');
    setStatusLabel('Listening… Speak now');

    // 1. Prefer native browser SpeechRecognition WITHOUT locking getUserMedia (fixes Android 5s mic cutoff)
    const RecognitionCtor = getSpeechRecognitionCtor();
    if (RecognitionCtor) {
      try {
        const rec = new RecognitionCtor();
        rec.lang = language === 'auto' ? 'mr-IN' : language;
        rec.continuous = true;
        rec.interimResults = true;

        let finalTranscript = '';
        let sent = false;
        let silenceTimer: number | null = null;
        let restarts = 0;
        const startedAt = Date.now();

        const clearSilence = () => {
          if (silenceTimer !== null) {
            window.clearTimeout(silenceTimer);
            silenceTimer = null;
          }
        };

        const flushAndSend = () => {
          if (sent) return;
          sent = true;
          clearSilence();
          isListeningRef.current = false;
          const captured = finalTranscript.trim();
          stopMicCapture();
          if (captured) {
            void sendToVed({ text: captured });
          } else {
            setPhase('idle');
            setStatusLabel('Standby · Agent #42');
          }
        };

        rec.onresult = (ev) => {
          let combined = '';
          for (let i = 0; i < ev.results.length; i++) {
            const seg = ev.results[i]?.[0]?.transcript || '';
            combined += seg;
          }
          if (combined.trim()) {
            finalTranscript = combined.trim();
            captionRef.current?.setLiveText(finalTranscript);
            clearSilence();
            // Wait 2.2s after user finishes speaking before sending
            silenceTimer = window.setTimeout(() => {
              try { rec.stop(); } catch {}
              flushAndSend();
            }, 2200);
          }
        };

        rec.onerror = (ev: { error?: string }) => {
          if (ev?.error === 'no-speech' && isListeningRef.current && !finalTranscript.trim() && restarts < 2) {
            return;
          }
          clearSilence();
        };

        rec.onend = () => {
          clearSilence();
          // Android Chrome sometimes ends before user speaks — auto-restart once if still listening
          if (
            isListeningRef.current &&
            !finalTranscript.trim() &&
            restarts < 2 &&
            Date.now() - startedAt < 12000
          ) {
            restarts += 1;
            try {
              rec.start();
              return;
            } catch {
              // fall through to clean idle
            }
          }
          flushAndSend();
        };

        recognitionRef.current = rec;
        rec.start();
        return;
      } catch {
        // fallback to MediaRecorder below
      }
    }

    // 2. Fallback: MediaRecorder -> Groq Whisper STT via /api/ved/voice
    let stream: MediaStream | null = null;
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    ) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;

          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tickMeter = () => {
            if (!isListeningRef.current || !analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArr);
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
            const avg = sum / (dataArr.length * 255);
            audioLevelRef.current = Math.min(1, avg * 2.4);
            meterRafRef.current = window.requestAnimationFrame(tickMeter);
          };
          meterRafRef.current = window.requestAnimationFrame(tickMeter);
        }
      } catch {
        // fall through to keyboard
      }
    }

    if (stream && typeof MediaRecorder !== 'undefined') {
      try {
        mediaChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            mediaChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const chunks = mediaChunksRef.current;
          mediaChunksRef.current = [];
          stopMicCapture();
          if (chunks.length === 0) {
            setPhase('idle');
            setStatusLabel('Standby · Agent #42');
            return;
          }
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunks, { type: mimeType });
          const buf = await blob.arrayBuffer();
          const audioBase64 = arrayBufferToBase64(buf);
          await sendToVed({ audioBase64, mimeType });
        };

        recorder.start();
        return;
      } catch {
        // fallback to keyboard input
      }
    }

    stopMicCapture();
    setPhase('idle');
    setShowKeyboard(true);
    setStatusLabel('Keyboard Mode');
    setLiveCaption('Mic unavailable on this browser—type your command below.');
  }, [fetchLiveContext, geminiLiveMode, language, phase, sendToVed, stopAllPlayback, stopMicCapture]);

  const handleOrbTap = useCallback(() => {
    void toggleListening();
  }, [toggleListening]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSharedVedAudioMuted(next);
      liveClientRef.current?.setMuted(next);
      if (next) {
        stopAllPlayback();
      }
      return next;
    });
  }, [stopAllPlayback]);

  const handleEndSession = useCallback(() => {
    liveClientRef.current?.disconnect();
    liveClientRef.current = null;
    setGeminiLiveActive(false);
    stopMicCapture();
    stopAllPlayback();
    setPhase('idle');
    setShowKeyboard(false);
    setDrawerOpen(false);
    setIsOpen(false);
  }, [stopAllPlayback, stopMicCapture]);

  const handleTextSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const val = textInput.trim();
      if (!val) return;
      setTextInput('');
      void sendToVed({ text: val });
    },
    [sendToVed, textInput],
  );

  // Draggable floating launcher orb (closed state) + persisted control positions
  const launcherDrag = useDraggableControl({
    storageKey: VED_LAUNCHER_POS_KEY,
    width: 64,
    height: 64,
    getDefaultPos: () => ({
      x: typeof window !== 'undefined' ? window.innerWidth - 82 : 280,
      y: typeof window !== 'undefined' ? window.innerHeight - 104 : 520,
    }),
    onTap: () => {
      unlockSharedVedAudio();
      setIsOpen(true);
    },
  });

  // Preserve persisted mic/speaker position reset keys for full layout compatibility
  const micPosControl = useDraggableControl({
    storageKey: VED_MIC_POS_KEY,
    width: 46,
    height: 46,
    getDefaultPos: () => ({ x: 160, y: 520 }),
    onTap: () => void toggleListening(),
  });

  const speakerPosControl = useDraggableControl({
    storageKey: VED_SPEAKER_POS_KEY,
    width: 46,
    height: 46,
    getDefaultPos: () => ({ x: 104, y: 520 }),
    onTap: toggleMute,
  });

  const handleResetControlPositions = useCallback(() => {
    launcherDrag.reset();
    micPosControl.reset();
    speakerPosControl.reset();
    setStatusLabel('Layout positions reset');
  }, [launcherDrag, micPosControl, speakerPosControl]);

  // Keep LazyVedHoloCore referenced cleanly without tree-shaking break
  void LazyVedHoloCore;

  // Closed State: High-Resolution Circular Micro-Dot Rotating Galaxy Orb Launcher
  if (!isOpen) {
    return (
      <button
        type="button"
        aria-label="Open Vedika Live Voice"
        data-testid="ved-launcher-btn"
        {...launcherDrag.handlers}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            unlockSharedVedAudio();
            setIsOpen(true);
          }
        }}
        className="fixed top-0 left-0 z-40 w-16 h-16 rounded-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing focus:outline-none overflow-hidden"
        style={{
          transform: `translate3d(${launcherDrag.pos.x}px, ${launcherDrag.pos.y}px, 0)`,
          touchAction: 'none',
          userSelect: 'none',
          background: 'transparent',
          border: 'none',
          boxShadow: 'none',
        }}
      >
        <style>{`@keyframes vedMiniOrbSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        <svg
          width="58"
          height="58"
          viewBox="0 0 64 64"
          className="pointer-events-none"
          style={{ animation: 'vedMiniOrbSpin 14s linear infinite' }}
          aria-hidden="true"
        >
          <circle cx="32.00" cy="53.00" r="0.93" fill="#F8FAFC" fillOpacity="0.61" />
          <circle cx="28.35" cy="52.41" r="0.98" fill="#F8FAFC" fillOpacity="0.67" />
          <circle cx="32.61" cy="51.82" r="0.80" fill="#F8FAFC" fillOpacity="0.48" />
          <circle cx="37.14" cy="51.23" r="1.04" fill="#F8FAFC" fillOpacity="0.73" />
          <circle cx="22.46" cy="50.63" r="0.89" fill="#F8FAFC" fillOpacity="0.58" />
          <circle cx="41.07" cy="50.04" r="0.82" fill="#F8FAFC" fillOpacity="0.50" />
          <circle cx="28.97" cy="49.45" r="1.13" fill="#F8FAFC" fillOpacity="0.82" />
          <circle cx="26.23" cy="48.86" r="0.73" fill="#F8FAFC" fillOpacity="0.40" />
          <circle cx="44.47" cy="48.27" r="1.01" fill="#F8FAFC" fillOpacity="0.69" />
          <circle cx="19.08" cy="47.68" r="1.02" fill="#F8FAFC" fillOpacity="0.71" />
          <circle cx="38.19" cy="47.08" r="0.69" fill="#F8FAFC" fillOpacity="0.36" />
          <circle cx="36.55" cy="46.49" r="1.18" fill="#F8FAFC" fillOpacity="0.88" />
          <circle cx="18.38" cy="45.90" r="0.78" fill="#F8FAFC" fillOpacity="0.46" />
          <circle cx="47.86" cy="45.31" r="0.86" fill="#F8FAFC" fillOpacity="0.55" />
          <circle cx="22.39" cy="44.72" r="1.17" fill="#F8FAFC" fillOpacity="0.86" />
          <circle cx="29.80" cy="44.13" r="0.62" fill="#F8FAFC" fillOpacity="0.29" />
          <circle cx="45.42" cy="43.54" r="1.13" fill="#F8FAFC" fillOpacity="0.82" />
          <circle cx="14.09" cy="42.94" r="0.94" fill="#F8FAFC" fillOpacity="0.62" />
          <circle cx="44.95" cy="42.35" r="0.69" fill="#F8FAFC" fillOpacity="0.37" />
          <circle cx="31.14" cy="41.76" r="1.26" fill="#F8FAFC" fillOpacity="0.95" />
          <circle cx="19.90" cy="41.17" r="0.67" fill="#F8FAFC" fillOpacity="0.34" />
          <circle cx="51.00" cy="40.58" r="0.97" fill="#F8FAFC" fillOpacity="0.66" />
          <circle cx="16.06" cy="39.99" r="1.12" fill="#F8FAFC" fillOpacity="0.82" />
          <circle cx="36.31" cy="39.39" r="0.58" fill="#F8FAFC" fillOpacity="0.25" />
          <circle cx="41.88" cy="38.80" r="1.23" fill="#F8FAFC" fillOpacity="0.93" />
          <circle cx="12.89" cy="38.21" r="0.82" fill="#F8FAFC" fillOpacity="0.50" />
          <circle cx="50.37" cy="37.62" r="0.77" fill="#F8FAFC" fillOpacity="0.45" />
          <circle cx="24.13" cy="37.03" r="1.26" fill="#F8FAFC" fillOpacity="0.96" />
          <circle cx="25.05" cy="36.44" r="0.58" fill="#F8FAFC" fillOpacity="0.25" />
          <circle cx="50.27" cy="35.85" r="1.10" fill="#F8FAFC" fillOpacity="0.79" />
          <circle cx="11.94" cy="35.25" r="1.02" fill="#F8FAFC" fillOpacity="0.71" />
          <circle cx="43.27" cy="34.66" r="0.61" fill="#F8FAFC" fillOpacity="0.28" />
          <circle cx="35.54" cy="34.07" r="1.29" fill="#F8FAFC" fillOpacity="0.99" />
          <circle cx="15.44" cy="33.48" r="0.70" fill="#F8FAFC" fillOpacity="0.37" />
          <circle cx="52.91" cy="32.89" r="0.89" fill="#F8FAFC" fillOpacity="0.58" />
          <circle cx="17.74" cy="32.30" r="1.20" fill="#F8FAFC" fillOpacity="0.90" />
          <circle cx="32.10" cy="31.70" r="0.55" fill="#F8FAFC" fillOpacity="0.22" />
          <circle cx="46.10" cy="31.11" r="1.20" fill="#F8FAFC" fillOpacity="0.90" />
          <circle cx="11.14" cy="30.52" r="0.89" fill="#F8FAFC" fillOpacity="0.57" />
          <circle cx="48.65" cy="29.93" r="0.70" fill="#F8FAFC" fillOpacity="0.38" />
          <circle cx="28.27" cy="29.34" r="1.29" fill="#F8FAFC" fillOpacity="0.99" />
          <circle cx="20.95" cy="28.75" r="0.61" fill="#F8FAFC" fillOpacity="0.28" />
          <circle cx="51.91" cy="28.15" r="1.02" fill="#F8FAFC" fillOpacity="0.71" />
          <circle cx="13.74" cy="27.56" r="1.09" fill="#F8FAFC" fillOpacity="0.78" />
          <circle cx="39.09" cy="26.97" r="0.58" fill="#F8FAFC" fillOpacity="0.25" />
          <circle cx="39.63" cy="26.38" r="1.26" fill="#F8FAFC" fillOpacity="0.96" />
          <circle cx="13.87" cy="25.79" r="0.77" fill="#F8FAFC" fillOpacity="0.45" />
          <circle cx="50.99" cy="25.20" r="0.82" fill="#F8FAFC" fillOpacity="0.50" />
          <circle cx="22.06" cy="24.61" r="1.23" fill="#F8FAFC" fillOpacity="0.92" />
          <circle cx="27.92" cy="24.01" r="0.59" fill="#F8FAFC" fillOpacity="0.26" />
          <circle cx="47.63" cy="23.42" r="1.12" fill="#F8FAFC" fillOpacity="0.82" />
          <circle cx="13.25" cy="22.83" r="0.97" fill="#F8FAFC" fillOpacity="0.65" />
          <circle cx="44.05" cy="22.24" r="0.67" fill="#F8FAFC" fillOpacity="0.35" />
          <circle cx="32.67" cy="21.65" r="1.25" fill="#F8FAFC" fillOpacity="0.95" />
          <circle cx="19.42" cy="21.06" r="0.70" fill="#F8FAFC" fillOpacity="0.37" />
          <circle cx="49.53" cy="20.46" r="0.94" fill="#F8FAFC" fillOpacity="0.63" />
          <circle cx="18.78" cy="19.87" r="1.12" fill="#F8FAFC" fillOpacity="0.81" />
          <circle cx="34.31" cy="19.28" r="0.63" fill="#F8FAFC" fillOpacity="0.30" />
          <circle cx="41.21" cy="18.69" r="1.16" fill="#F8FAFC" fillOpacity="0.86" />
          <circle cx="16.66" cy="18.10" r="0.86" fill="#F8FAFC" fillOpacity="0.54" />
          <circle cx="45.22" cy="17.51" r="0.79" fill="#F8FAFC" fillOpacity="0.47" />
          <circle cx="27.49" cy="16.92" r="1.17" fill="#F8FAFC" fillOpacity="0.87" />
          <circle cx="26.20" cy="16.32" r="0.70" fill="#F8FAFC" fillOpacity="0.37" />
          <circle cx="44.23" cy="15.73" r="1.02" fill="#F8FAFC" fillOpacity="0.71" />
          <circle cx="20.20" cy="15.14" r="1.00" fill="#F8FAFC" fillOpacity="0.69" />
          <circle cx="37.49" cy="14.55" r="0.74" fill="#F8FAFC" fillOpacity="0.42" />
          <circle cx="34.69" cy="13.96" r="1.11" fill="#F8FAFC" fillOpacity="0.80" />
          <circle cx="23.88" cy="13.37" r="0.83" fill="#F8FAFC" fillOpacity="0.51" />
          <circle cx="40.33" cy="12.77" r="0.90" fill="#F8FAFC" fillOpacity="0.58" />
          <circle cx="27.72" cy="12.18" r="1.02" fill="#F8FAFC" fillOpacity="0.71" />
          <circle cx="31.62" cy="11.59" r="0.84" fill="#F8FAFC" fillOpacity="0.52" />
          <circle cx="32.00" cy="11.00" r="0.93" fill="#F8FAFC" fillOpacity="0.61" />
        </svg>
      </button>
    );
  }

  // Open State: Ultra-Minimal Pure Voice Studio (Rotating Micro-Dot Galaxy Orb + Single Top-Right Cut Button Only)
  return (
    <div
      data-ved-studio="true"
      role="dialog"
      aria-modal="true"
      aria-label="Vedika Live Voice"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none bg-[#050609] text-white"
    >
      {/* Single Clean Top-Right Cut (X) Button: Stops Mic, Disconnects Live & Exits */}
      <button
        type="button"
        onClick={handleEndSession}
        data-testid="ved-close-btn"
        aria-label="Close Vedika and stop microphone"
        className="fixed top-[max(18px,env(safe-area-inset-top))] right-5 z-30 w-11 h-11 rounded-full flex items-center justify-center border border-white/20 bg-white/5 text-white/90 hover:bg-white/15 active:scale-95 transition"
      >
        <span className="text-xl leading-none font-light">✕</span>
      </button>

      {/* Center Stage: Pure Rotating Micro-Dot Pixel Galaxy Orb Only */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center px-4">
        <VedPixelGalaxyOrb
          phase={phase}
          audioLevelRef={audioLevelRef}
          lightMode={false}
          onTap={handleOrbTap}
          ariaLabel="Tap orb to speak with Vedika"
        />
      </main>
    </div>
  );
};

export default VedVoiceOrb;
