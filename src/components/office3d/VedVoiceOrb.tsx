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
 * Ved (Agent #42 Chief-of-Staff) — Full-Screen Monochrome Studio Live Voice Console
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
  const [voiceBadge, setVoiceBadge] = useState('Ved Neural');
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
  const [geminiLiveMode, setGeminiLiveMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(VED_GEMINI_LIVE_MODE_STORAGE);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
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
        setVoiceBadge(payload.voiceUsed || payload.provider || 'Ved Neural');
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

  // Replay any Ved message via dedicated POST /api/ved/speak endpoint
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
            delegatedAgentName: data.delegatedAgentName || 'Ved',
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
            delegatedAgentName: String(data.delegatedAgentName || 'Ved'),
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
            : `Ved request failed: ${msg}`;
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
            delegatedAgentName: 'Ved',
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
          delegatedAgentName: 'Ved',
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
            'Gemini API Key needed for Live Mode — or tap ⚡ LIVE off for Classic Mode.',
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
                delegatedAgentName: 'Ved Live',
                spokenLanguage: language === 'auto' ? 'mr-IN' : language,
                timestamp: new Date().toISOString(),
                provider: 'gemini-live',
                voiceUsed: 'Orus',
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

  // Closed State: Draggable Monochrome Studio Launcher Button
  if (!isOpen) {
    return (
      <button
        type="button"
        aria-label="Ved Live Voice"
        data-testid="ved-launcher-btn"
        {...launcherDrag.handlers}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            unlockSharedVedAudio();
            setIsOpen(true);
          }
        }}
        className="fixed top-0 left-0 z-40 w-16 h-16 rounded-full flex flex-col items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing focus:outline-none"
        style={{
          transform: `translate3d(${launcherDrag.pos.x}px, ${launcherDrag.pos.y}px, 0)`,
          touchAction: 'none',
          userSelect: 'none',
          background: 'radial-gradient(circle at 32% 24%, #2e2e36 0%, #0d0d11 58%, #06080c 100%)',
          border: '1px solid rgba(255, 255, 255, 0.22)',
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,0.28), 0 14px 36px rgba(0,0,0,0.75)',
          transition: launcherDrag.isDragging
            ? 'none'
            : 'box-shadow 200ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] border-t-2 border-l-2 border-white/75"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1.5 top-1.5 h-2 w-2 bg-[#0B6E4F]"
        />
        <svg
          width="22"
          height="22"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="relative z-10"
          aria-hidden="true"
        >
          <rect x="6" y="2" width="4" height="6" fill="#151B2D" />
          <rect x="7" y="3" width="1" height="3" fill="#FFFFFF" />
          <rect x="4" y="6" width="1" height="3" fill="#151B2D" />
          <rect x="11" y="6" width="1" height="3" fill="#151B2D" />
          <rect x="5" y="9" width="6" height="1" fill="#151B2D" />
          <rect x="7" y="10" width="2" height="3" fill="#151B2D" />
          <rect x="5" y="13" width="6" height="1" fill="#151B2D" />
        </svg>
        <span
          className="pointer-events-none absolute -top-2.5 -right-1 border-2 border-[#151B2D] bg-[#151B2D] px-1.5 py-[1px] text-[9px] font-bold tracking-widest text-[#82F5C1]"
          style={{ fontFamily: "'Silkscreen', monospace" }}
        >
          VED
        </span>
      </button>
    );
  }

  return (
    <div data-ved-studio="true"
      role="dialog"
      aria-modal="true"
      aria-label="Ved Chief-of-Staff Live Voice Studio"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none ved-studio-surface ${
        lightMode ? 'ved-light-mode' : ''
      }`}
      style={{
        transition: 'background-color 260ms cubic-bezier(0.23, 1, 0.32, 1)',
      }}
    >
      {/* TOP MONOCHROME STUDIO HUD */}
      <header className="relative z-20 flex items-center justify-between gap-2 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            data-testid="ved-shift-pill-btn"
            className="ved-hud-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-left transition-transform active:scale-95"
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                phase === 'listening' || phase === 'speaking'
                  ? lightMode
                    ? 'bg-neutral-950 animate-pulse'
                    : 'bg-white animate-pulse'
                  : lightMode
                    ? 'bg-neutral-500'
                    : 'bg-neutral-400'
              }`}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold tracking-[0.14em] uppercase">
                  VED
                </span>
                <span className="text-[10px] opacity-55 font-mono truncate max-w-[110px]">
                  {scheduleBoard.currentSlotKey}
                </span>
              </div>
              <div className="text-[10px] opacity-65 truncate max-w-[160px]">
                {statusLabel} · {voiceBadge}
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLightMode}
            data-testid="ved-theme-toggle-btn"
            aria-label={lightMode ? 'Switch to Obsidian Noir' : 'Switch to Alabaster Light'}
            title={lightMode ? 'Obsidian Noir' : 'Alabaster Light'}
            className="ved-hud-pill w-9 h-9 rounded-full inline-flex items-center justify-center transition-transform active:scale-95"
          >
            {lightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            data-testid="ved-live-mode-btn"
            onClick={() => {
              const next = !geminiLiveMode;
              if (!next && liveClientRef.current) {
                liveClientRef.current.disconnect();
                liveClientRef.current = null;
                setGeminiLiveActive(false);
                setPhase('idle');
              }
              setGeminiLiveMode(next);
              try { window.localStorage.setItem(VED_GEMINI_LIVE_MODE_STORAGE, next ? '1' : '0'); } catch {}
              setStatusLabel(next ? '⚡ Gemini Live Ready' : 'Classic Mode Ready');
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              const k = window.prompt('Update Google AI Studio Gemini API Key (AIza...):', getSavedGeminiLiveKey());
              if (k !== null) saveGeminiLiveKey(k);
            }}
            title="Toggle Gemini Live (Jarvis real-time interruptible voice). Long-press to update API key."
            className={`flex h-9 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold tracking-wide transition ${
              geminiLiveMode
                ? geminiLiveActive
                  ? 'border-emerald-400/80 bg-emerald-500/20 text-emerald-300'
                  : 'border-sky-400/70 bg-sky-500/15 text-sky-300'
                : 'border-slate-700 bg-[#0b101b] text-slate-400'
            }`}
          >
            <span>⚡</span>
            <span>{geminiLiveActive ? 'LIVE ON' : geminiLiveMode ? 'LIVE' : 'CLASSIC'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRingTest()}
            disabled={ringBusy}
            data-testid="ved-ring-test-btn"
            aria-label="📞 Ring Test"
            className="ved-hud-pill h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide transition-transform active:scale-95 disabled:opacity-50"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ring Test</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            data-testid="ved-console-toggle-btn"
            aria-label="Transcript and voice options"
            className="ved-hud-pill w-9 h-9 rounded-full inline-flex items-center justify-center transition-transform active:scale-95"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* CENTER STAGE: 14.5K MICRO-PIXEL GALAXY ORB + SMOKED CAPTION + MARATHINGLISH CHIPS */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 min-h-0">
        <div className="relative flex flex-col items-center justify-center">
          <VedPixelGalaxyOrb
            phase={phase}
            audioLevelRef={audioLevelRef}
            lightMode={lightMode}
            onTap={handleOrbTap}
            ariaLabel="Tap to speak with Ved or drag to spin 3D pixel galaxy orb"
          />

          <div
            className={`mt-1 text-[10px] font-mono uppercase tracking-[0.22em] ${
              lightMode ? 'text-neutral-500' : 'text-neutral-400'
            }`}
          >
            {phase === 'listening'
              ? 'Listening · Tap orb to send'
              : phase === 'thinking'
                ? 'Routing across 42 agents'
                : phase === 'speaking'
                  ? 'Speaking · Tap to interrupt'
                  : phase === 'confirm'
                    ? 'ASI09 Approval Gate'
                    : 'Drag to spin · Tap to speak'}
          </div>
        </div>

        {/* SMOKED OBSIDIAN CAPTION CARD + INLINE MONOCHROME ASI09 GATE */}
        <section className="w-full max-w-md mt-3 space-y-2.5">
          <div className="ved-glass-card rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-55">
                {language === 'auto'
                  ? 'AUTO · MARATHINGLISH / EN'
                  : language === 'mr-IN'
                    ? 'MARATHINGLISH · मराठी'
                    : language === 'hi-IN'
                      ? 'HINGLISH · HI-IN'
                      : 'ENGLISH · EN-IN'}
              </span>
              <span className="text-[10px] font-mono opacity-50">
                {activeQuickMode}
              </span>
            </div>

            <VedLiveCaptionText ref={captionRef} text={liveCaption} />

            {errorBanner && (
              <div
                role="alert"
                className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-mono border ${
                  lightMode
                    ? 'bg-neutral-900/5 border-neutral-900/15 text-neutral-800'
                    : 'bg-white/5 border-white/15 text-neutral-300'
                }`}
              >
                {errorBanner}
              </div>
            )}

            {/* INLINE MONOCHROME ASI09 CONFIRM / CANCEL CARD */}
            {pendingApproval && (
              <div
                data-testid="ved-asi09-confirm-card"
                className={`mt-3 rounded-xl p-3 border ${
                  lightMode
                    ? 'bg-neutral-900/[0.04] border-neutral-900/15'
                    : 'bg-white/[0.04] border-white/15'
                }`}
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-65">
                      ASI09 Guardrail · {pendingApproval.delegatedAgentName}
                    </div>
                    <p className="text-xs mt-0.5 leading-snug opacity-90">
                      {pendingApproval.prompt}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleConfirmDecision('CONFIRM')}
                    className={`h-9 rounded-full text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                      lightMode
                        ? 'bg-neutral-950 text-white hover:bg-neutral-800'
                        : 'bg-white text-black hover:bg-neutral-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmDecision('CANCEL')}
                    className={`h-9 rounded-full text-xs font-medium tracking-wide border transition-transform active:scale-95 ${
                      lightMode
                        ? 'border-neutral-900/20 text-neutral-800 hover:bg-neutral-900/5'
                        : 'border-white/20 text-neutral-200 hover:bg-white/10'
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4 NATURAL MARATHINGLISH QUICK COMMAND CHIPS */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {QUICK_MARATHINGLISH_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => void sendToVed({ text: preset.command })}
                className="ved-chip rounded-full px-3 py-1.5 text-[11px] font-medium tracking-tight"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* BOTTOM COMMAND AREA: OPTIONAL KEYBOARD INPUT + EQUAL 4-COLUMN SMOKED OBSIDIAN CAPSULE DOCK */}
      <footer className="relative z-20 flex flex-col items-center gap-2.5 px-4 pb-[max(18px,env(safe-area-inset-bottom))] pt-2">
        {showKeyboard && (
          <form
            onSubmit={handleTextSubmit}
            className="ved-glass-card w-full max-w-md rounded-full flex items-center gap-2 px-3 py-1.5"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Marathinglish, Hinglish, or English command..."
              className="flex-1 bg-transparent text-sm px-2 py-1.5 focus:outline-none placeholder:opacity-45"
              autoFocus
            />
            <button
              type="submit"
              aria-label="Send message to Ved"
              className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                lightMode ? 'bg-neutral-950 text-white' : 'bg-white text-black'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* EQUAL 4-COLUMN SMOKED OBSIDIAN 3D LIQUID GLASS CAPSULE DOCK */}
        <nav
          aria-label="Ved voice controls"
          data-testid="ved-obsidian-dock"
          className="ved-obsidian-dock"
        >
          {/* 1. Keyboard */}
          <button
            type="button"
            onClick={() => setShowKeyboard((v) => !v)}
            aria-label="Toggle text input"
            aria-pressed={showKeyboard}
            className="ved-dock-btn"
          >
            <Keyboard className="w-[18px] h-[18px]" />
          </button>

          {/* 2. Speaker */}
          <button
            type="button"
            onClick={toggleMute}
            data-testid="ved-draggable-speaker-btn"
            aria-label={muted ? 'Unmute Ved voice' : 'Mute Ved voice'}
            aria-pressed={muted}
            className="ved-dock-btn"
          >
            {muted ? (
              <VolumeX className="w-[18px] h-[18px] opacity-60" />
            ) : (
              <Volume2 className="w-[18px] h-[18px]" />
            )}
          </button>

          {/* 3. Mic Hero (Polished Black-Chrome Orb) */}
          <button
            type="button"
            onClick={() => void toggleListening()}
            data-testid="ved-draggable-mic-btn"
            aria-label={phase === 'listening' ? 'Stop listening' : 'Start listening'}
            aria-pressed={phase === 'listening'}
            className={`ved-dock-btn ved-mic-hero ${phase === 'listening' ? 'active' : ''}`}
          >
            {phase === 'listening' ? (
              <MicOff className="w-[19px] h-[19px]" />
            ) : (
              <Mic className="w-[19px] h-[19px]" />
            )}
          </button>

          {/* 4. End Call */}
          <button
            type="button"
            onClick={handleEndSession}
            aria-label="End live voice session"
            className="ved-dock-btn ved-end-btn"
          >
            <PhoneOff className="w-[18px] h-[18px]" />
          </button>
        </nav>
      </footer>

      {/* EXECUTIVE CONSOLE DRAWER (Language, Owner Availability, Live IST Shift Board, Transcript) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: lightMode ? 'rgba(15,15,20,0.22)' : 'rgba(0,0,0,0.62)' }}
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            role="region"
            aria-label="Ved Executive Console"
            data-testid="ved-executive-console"
            onClick={(e) => e.stopPropagation()}
            className="ved-drawer-sheet office-drawer-enter w-full sm:w-[400px] h-full flex flex-col overflow-hidden"
          >
            <div
              className={`flex items-center justify-between px-5 py-4 border-b ${
                lightMode ? 'border-neutral-900/10' : 'border-white/10'
              }`}
            >
              <div>
                <h2 className="text-sm font-semibold tracking-wide uppercase">
                  Ved Executive Console
                </h2>
                <p className="text-[11px] opacity-55 font-mono">
                  Agent #42 · {scheduleBoard.dateIst || 'IST Live'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close transcript drawer"
                className="ved-hud-pill w-8 h-8 rounded-full inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* 1. LANGUAGE SELECTOR */}
              <section>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-55 mb-2">
                  Voice Language
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'auto', label: 'Auto' },
                      { id: 'mr-IN', label: 'Marathinglish (मराठी)' },
                      { id: 'hi-IN', label: 'Hinglish' },
                      { id: 'en-IN', label: 'English' },
                    ] as const
                  ).map((opt) => {
                    const active = language === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLanguage(opt.id)}
                        className={`rounded-xl px-3 py-2 text-xs font-medium text-left border transition-colors ${
                          active
                            ? lightMode
                              ? 'bg-neutral-950 text-white border-neutral-950'
                              : 'bg-white text-black border-white'
                            : lightMode
                              ? 'border-neutral-900/12 hover:border-neutral-900/30'
                              : 'border-white/12 hover:border-white/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. OWNER AVAILABILITY QUICK TOGGLES */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-55">
                    Owner Availability
                  </span>
                  <span className="text-[10px] font-mono opacity-60">
                    {scheduleSaving ? 'Saving…' : scheduleBoard.ownerAvailabilityStatus}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {OWNER_AVAILABILITY_MODES.map((m) => {
                    const selected = activeQuickMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={scheduleSaving}
                        onClick={() => void handleOwnerAvailabilityToggle(m.id)}
                        data-testid={`ved-mode-${m.id}`}
                        className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                          selected
                            ? lightMode
                              ? 'bg-neutral-950 text-white border-neutral-950'
                              : 'bg-white text-black border-white'
                            : lightMode
                              ? 'border-neutral-900/12 hover:border-neutral-900/30'
                              : 'border-white/12 hover:border-white/30'
                        }`}
                      >
                        <div className="text-[11px] font-mono font-semibold">{m.label}</div>
                        <div
                          className={`text-[10px] mt-0.5 ${selected ? 'opacity-75' : 'opacity-55'}`}
                        >
                          {m.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. LIVE IST OFFICE SHIFT BOARD */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-55 inline-flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    IST Office Shift Board
                  </span>
                  <span className="text-[10px] font-mono opacity-60">
                    {scheduleBoard.officeOpen ? 'OPEN' : 'QUIET'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {scheduleBoard.slots.map((slot) => (
                    <div
                      key={slot.slotKey}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs border ${
                        slot.active
                          ? lightMode
                            ? 'bg-neutral-950 text-white border-neutral-950'
                            : 'bg-white text-black border-white'
                          : lightMode
                            ? 'border-neutral-900/10 opacity-75'
                            : 'border-white/10 opacity-75'
                      }`}
                    >
                      <span className="font-medium truncate pr-2">{slot.label}</span>
                      <span className="font-mono text-[10px] shrink-0">
                        {slot.active ? 'LIVE' : slot.startIst || slot.slotKey}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. LIVE CONVERSATION TRANSCRIPT */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-55">
                    Conversation Transcript ({messages.length})
                  </span>
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMessages([])}
                      className="text-[10px] font-mono opacity-60 hover:opacity-100 underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <p className="text-xs opacity-50 py-3">
                      No voice turns yet. Tap a Marathinglish chip or speak to Ved.
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl px-3 py-2.5 text-xs border ${
                          m.role === 'ceo'
                            ? lightMode
                              ? 'bg-neutral-900/5 border-neutral-900/12 ml-6'
                              : 'bg-white/10 border-white/15 ml-6'
                            : lightMode
                              ? 'bg-white border-neutral-900/10 mr-4'
                              : 'bg-white/[0.03] border-white/10 mr-4'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
                            {m.role === 'ceo' ? 'CEO' : `VED · ${m.delegatedAgentName || 'Chief'}`}
                          </span>
                          {m.role === 'ved' && (
                            <button
                              type="button"
                              onClick={() => void replayMessageViaSpeak(m)}
                              className="inline-flex items-center gap-1 text-[10px] font-mono opacity-65 hover:opacity-100"
                            >
                              <Volume2 className="w-3 h-3" />
                              Speak
                            </button>
                          )}
                        </div>
                        <p className="leading-relaxed">{m.text}</p>
                      </div>
                    ))
                  )}
                  <div ref={transcriptEndRef} />
                </div>
              </section>
            </div>

            {/* DRAWER FOOTER: RING TEST + RESET CONTROL POSITIONS */}
            <div
              className={`px-5 py-3 border-t flex items-center justify-between gap-2 ${
                lightMode ? 'border-neutral-900/10' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => void handleRingTest()}
                disabled={ringBusy}
                className={`flex-1 h-9 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 border ${
                  lightMode
                    ? 'border-neutral-900/15 hover:bg-neutral-900/5'
                    : 'border-white/15 hover:bg-white/10'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                📞 Ring Test
              </button>
              <button
                type="button"
                onClick={handleResetControlPositions}
                data-testid="ved-reset-positions-btn"
                className={`h-9 px-3.5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 border ${
                  lightMode
                    ? 'border-neutral-900/15 hover:bg-neutral-900/5'
                    : 'border-white/15 hover:bg-white/10'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default VedVoiceOrb;
