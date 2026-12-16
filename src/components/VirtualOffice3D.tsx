import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Moon,
  RotateCcw,
  Users,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../core/types.ts';
import {
  getZoneForAgentId,
  type AgentOfficePresence,
  type AgentVisualState,
  type OfficeZoneId,
} from '../core/virtualOffice.ts';
import {
  deriveScrumState3D,
  isIstNightStandby,
} from '../core/virtualOffice3d.ts';
import { VedVoiceOrb } from './office3d/VedVoiceOrb.tsx';
import {
  VedIncomingCallOverlay,
  type IncomingVedCallEvent,
} from './office3d/VedIncomingCallOverlay.tsx';
import type { VedIncomingGreetingHandoff } from './office3d/vedSpeechFallback.ts';
import {
  buildAgentSpriteProfile,
  buildIso25DLayout,
  buildIso25DProps,
  buildScrumRingSeats25D,
  clampIsoZoom,
  computeIsoAislePath,
  hitTestAgent25D,
  isAgentLitAtNight,
  ISO_CAMERA_PRESETS,
  ISO_ZONE_BY_ID,
  ISO_ZONE_CAMERA_TARGETS,
  ISO_ZONE_ISLANDS,
  projectIso25D,
  resolveIsoAgentAnimState,
  resolveIsoFacing,
  SCRUM_PAVILION_ISO,
  sortIsoDrawables,
  type AgentSpriteStyleProfile,
  type IsoCameraPresetId,
  type IsoCameraState,
  type IsoDeskPose,
  type IsoFacing,
  type IsoHitTestCandidate,
  type IsoPropPlacement,
  type IsoSortable,
} from './office3d/isoPixelEngine.ts';
import {
  CHARACTER_SPRITE_SIZE,
  DESK_SPRITE_W,
  DESK_SPRITE_H,
  drawIsoZoneIsland,
  drawPixelSpeechBubble25D,
  drawScrumPavilion25D,
  drawSmokedGlassPartition25D,
  PixelAtlas25D,
} from './office3d/pixelAtlas25D.ts';

export type GraphicsQualityMode = 'ultra' | 'balanced';

export interface VirtualOffice3DProps {
  state: PersistedCorpState;
  presences: AgentOfficePresence[];
  visibleAgentIds: Set<string>;
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
  onFallbackTo2D: () => void;
  /** Renders 100dvh edge-to-edge full-screen HQ mode without outer card chrome */
  fullScreen?: boolean;
  /** Ultra enables full HD-2D light pools & ambient motes; Balanced uses lighter lighting */
  graphicsMode?: GraphicsQualityMode;
  /** Incrementing command token to glide camera smoothly to a specific agent desk */
  focusAgentRequest?: { agentId: string; seq: number } | null;
  /** Incrementing command token to glide camera smoothly to one of the 6 department zones */
  focusZoneRequest?: { zoneId: OfficeZoneId; seq: number } | null;
  /** Optional Termux Local Control Server connection config for live Vedika STT/TTS */
  kernelConfig?: KernelConnectionConfig;
  /** Live proactive incoming call pushed from Local Control Server SSE */
  incomingVedCall?: IncomingVedCallEvent | null;
  onDismissIncomingVedCall?: () => void;
  /** 1-tap founder preview & live SSE trigger for Samsung One UI Call screen */
  onTriggerVedRingTest?: () => void | Promise<void>;
  /** Optional 1-click "Ask Vedika about this agent" prompt handoff from Agent Inspector */
  askVedPromptSignal?: { seq: number; prompt: string } | null;
}

interface IsoAgentRuntime {
  agentId: string;
  agentName: string;
  shortName: string;
  roleTag: string;
  zoneId: OfficeZoneId;
  seedIndex: number;
  profile: AgentSpriteStyleProfile;
  deskPose: IsoDeskPose;
  gx: number;
  gy: number;
  gz: number;
  facing: IsoFacing;
  waypoints: Array<{ gx: number; gy: number }>;
  targetFacing: IsoFacing;
  visualState: AgentVisualState;
  inScrum: boolean;
  visible: boolean;
  waveUntilSec: number;
  doneFlashUntilSec: number;
  lastCompletedTasks: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

type RenderableEntry = IsoSortable & {
  render: (ctx: CanvasRenderingContext2D) => void;
};

const PRESET_ORDER: readonly IsoCameraPresetId[] = [
  'isometric',
  'scrum',
  'sales',
  'studio',
  'soc',
];

function statusColorForIso(state: AgentVisualState, isVed: boolean): string {
  switch (state) {
    case 'WORKING':
      return '#10B981';
    case 'AWAITING_APPROVAL':
      return '#F59E0B';
    case 'QUARANTINED':
      return '#EF4444';
    case 'PAUSED':
      return '#475569';
    default:
      return isVed ? '#D4A853' : '#64748B';
  }
}

function monitorGlowForIso(state: AgentVisualState, awake: boolean): string {
  if (!awake) return '#151B28';
  switch (state) {
    case 'WORKING':
      return '#1B4D42';
    case 'AWAITING_APPROVAL':
      return '#5E3D10';
    case 'QUARANTINED':
      return '#5A1B24';
    case 'PAUSED':
      return '#1E2534';
    default:
      return '#1C304A';
  }
}

function getAgentElevation(gx: number, gy: number, zoneId: OfficeZoneId, inScrum: boolean): number {
  const distFromCenter = Math.hypot(gx - SCRUM_PAVILION_ISO.gx, gy - SCRUM_PAVILION_ISO.gy);
  if (inScrum || distFromCenter <= SCRUM_PAVILION_ISO.plinthRadius + 0.35) {
    return SCRUM_PAVILION_ISO.elevation;
  }
  const island = ISO_ZONE_BY_ID[zoneId];
  if (
    island &&
    gx >= island.minGx - 0.3 &&
    gx <= island.maxGx + 0.3 &&
    gy >= island.minGy - 0.3 &&
    gy <= island.maxGy + 0.3
  ) {
    return island.elevation;
  }
  return 0;
}

function computeOverviewZoom(viewportW: number, viewportH: number): number {
  if (viewportW <= 0 || viewportH <= 0) return 0.78;
  // Whole 6-zone 42-agent compound spans roughly ~1900px wide x ~980px tall at zoom=1
  const fitW = viewportW / 1820;
  const fitH = viewportH / 980;
  return clampIsoZoom(Math.min(fitW, fitH) * 1.08);
}

function createAmbientMotes(count: number): AmbientMote[] {
  const motes: AmbientMote[] = [];
  for (let i = 0; i < count; i += 1) {
    const seed = (i + 1) * 9301 + 49297;
    const rx = ((seed * 17) % 1000) / 1000;
    const ry = ((seed * 31) % 1000) / 1000;
    motes.push({
      x: (rx - 0.5) * 1900,
      y: (ry - 0.5) * 960,
      vx: ((i % 2 === 0 ? 1 : -1) * (3 + (i % 5))) * 0.6,
      vy: -(2.5 + (i % 4) * 1.1),
      size: i % 3 === 0 ? 2.5 : 1.5,
      alpha: 0.14 + (i % 4) * 0.05,
      phase: i * 0.9,
    });
  }
  return motes;
}

function drawWalkwayFloorGrid(ctx: CanvasRenderingContext2D, isNight: boolean): void {
  ctx.save();

  // Subtle dark-basalt isometric floor slab beneath entire HQ compound
  const n = projectIso25D(-19.5, -12.5, 0);
  const e = projectIso25D(20.5, -12.5, 0);
  const s = projectIso25D(20.5, 13.0, 0);
  const w = projectIso25D(-19.5, 13.0, 0);

  ctx.fillStyle = isNight ? '#070A12' : '#0B0F17';
  ctx.beginPath();
  ctx.moveTo(n.screenX, n.screenY);
  ctx.lineTo(e.screenX, e.screenY);
  ctx.lineTo(s.screenX, s.screenY);
  ctx.lineTo(w.screenX, w.screenY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.08)' : 'rgba(212, 168, 83, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Fine architectural walkway gridlines
  ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.03)' : 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let gx = -18; gx <= 20; gx += 2) {
    const a = projectIso25D(gx, -12, 0);
    const b = projectIso25D(gx, 12.5, 0);
    ctx.beginPath();
    ctx.moveTo(a.screenX, a.screenY);
    ctx.lineTo(b.screenX, b.screenY);
    ctx.stroke();
  }
  for (let gy = -12; gy <= 12; gy += 2) {
    const a = projectIso25D(-19, gy, 0);
    const b = projectIso25D(20, gy, 0);
    ctx.beginPath();
    ctx.moveTo(a.screenX, a.screenY);
    ctx.lineTo(b.screenX, b.screenY);
    ctx.stroke();
  }

  // Subtle brushed-brass walkway connectors radiating from Central Scrum Pavilion to all 6 islands
  ctx.strokeStyle = isNight ? 'rgba(212, 168, 83, 0.18)' : 'rgba(212, 168, 83, 0.28)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 6]);
  for (const island of ISO_ZONE_ISLANDS) {
    const a = projectIso25D(island.aisleExit.gx, island.aisleExit.gy, 1);
    const b = projectIso25D(island.scrumApproach.gx, island.scrumApproach.gy, 1);
    ctx.beginPath();
    ctx.moveTo(a.screenX, a.screenY);
    ctx.lineTo(b.screenX, b.screenY);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawZonePlaque25D(
  ctx: CanvasRenderingContext2D,
  island: (typeof ISO_ZONE_ISLANDS)[number],
  isNight: boolean,
): void {
  const anchor = projectIso25D(
    (island.minGx + island.maxGx) / 2,
    island.maxGy + 0.18,
    island.elevation,
  );
  const label = `${island.zoneCode} · ${island.shortLabel.toUpperCase()}`;
  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  const tw = ctx.measureText(label).width;
  const pw = Math.round(tw + 14);
  const ph = 18;
  const x = Math.round(anchor.screenX - pw / 2);
  const y = Math.round(anchor.screenY - 2);

  ctx.fillStyle = isNight && island.id !== 'executive' ? 'rgba(7, 10, 18, 0.78)' : 'rgba(9, 13, 21, 0.88)';
  ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = `${island.accentHex}${isNight && island.id !== 'executive' ? '55' : 'AA'}`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);

  ctx.fillStyle = isNight && island.id !== 'executive' ? '#94A3B8' : '#E2E8F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, Math.round(anchor.screenX), y + ph / 2 + 0.5);
  ctx.restore();
}

function drawAgentNameplate25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  accentHex: string,
  emphasized: boolean,
): void {
  ctx.save();
  ctx.font = `${emphasized ? '700' : '600'} 10px "Inter", system-ui, sans-serif`;
  const text = name.slice(0, 16);
  const tw = ctx.measureText(text).width;
  const pw = Math.round(tw + 12);
  const ph = 16;
  const bx = Math.round(x - pw / 2);
  const by = Math.round(y);

  ctx.fillStyle = emphasized ? 'rgba(8, 13, 24, 0.94)' : 'rgba(8, 12, 20, 0.82)';
  ctx.fillRect(bx, by, pw, ph);
  ctx.strokeStyle = emphasized ? accentHex : 'rgba(244, 246, 250, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, pw - 1, ph - 1);

  ctx.fillStyle = emphasized ? '#F8FAFC' : '#CBD5E1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(x), by + ph / 2 + 0.5);
  ctx.restore();
}

function drawWarmRadialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorInner: string,
  colorOuter: string,
): void {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, colorInner);
  grad.addColorStop(1, colorOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function VirtualOffice3D({
  state,
  presences,
  visibleAgentIds,
  selectedAgentId,
  onSelectAgent,
  fullScreen = false,
  graphicsMode = 'ultra',
  focusAgentRequest = null,
  focusZoneRequest = null,
  kernelConfig,
  incomingVedCall = null,
  onDismissIncomingVedCall,
  onTriggerVedRingTest,
  askVedPromptSignal = null,
}: VirtualOffice3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [manualScrum, setManualScrum] = useState(false);
  const [activePreset, setActivePreset] = useState<IsoCameraPresetId>('isometric');
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [vedLiveListenSignal, setVedLiveListenSignal] = useState(0);
  const [vedIncomingHandoff, setVedIncomingHandoff] = useState<VedIncomingGreetingHandoff | null>(
    null,
  );
  const [delegatedAgentId, setDelegatedAgentId] = useState<string | null>(null);
  const [nightModeBanner, setNightModeBanner] = useState<boolean>(() => isIstNightStandby());

  const scrumState = useMemo(
    () => deriveScrumState3D(state, presences, manualScrum),
    [state, presences, manualScrum],
  );

  // Latest React props & callbacks kept in refs so the locked-60fps RAF loop stays allocation-free
  const presencesRef = useRef(presences);
  presencesRef.current = presences;
  const visibleIdsRef = useRef(visibleAgentIds);
  visibleIdsRef.current = visibleAgentIds;
  const selectedIdRef = useRef(selectedAgentId);
  selectedIdRef.current = selectedAgentId;
  const scrumRef = useRef(scrumState);
  scrumRef.current = scrumState;
  const graphicsModeRef = useRef(graphicsMode);
  graphicsModeRef.current = graphicsMode;
  const stateRef = useRef(state);
  stateRef.current = state;
  const onSelectAgentRef = useRef(onSelectAgent);
  onSelectAgentRef.current = onSelectAgent;
  const delegatedAgentIdRef = useRef<string | null>(null);
  delegatedAgentIdRef.current = delegatedAgentId;

  const triggerPresetRef = useRef<((presetId: IsoCameraPresetId) => void) | null>(null);
  const triggerAgentFocusRef = useRef<((agentId: string) => void) | null>(null);
  const triggerZoneFocusRef = useRef<((zoneId: OfficeZoneId) => void) | null>(null);
  const syncAgentsRef = useRef<(() => void) | null>(null);

  // Sync live agent states, task completions, visibility & Scrum waypoints into the 2.5D runtime
  useEffect(() => {
    syncAgentsRef.current?.();
  }, [presences, visibleAgentIds, scrumState, state.tasks, delegatedAgentId]);

  // Smoothly focus camera when user selects an agent from Search / Agent Drawer / Vedika Voice
  useEffect(() => {
    if (!focusAgentRequest?.agentId) return;
    triggerAgentFocusRef.current?.(focusAgentRequest.agentId);
  }, [focusAgentRequest?.seq, focusAgentRequest?.agentId]);

  // Smoothly focus camera when user clicks one of the 6 Zone Focus pills
  useEffect(() => {
    if (!focusZoneRequest?.zoneId) return;
    triggerZoneFocusRef.current?.(focusZoneRequest.zoneId);
  }, [focusZoneRequest?.seq, focusZoneRequest?.zoneId]);

  // Keyboard shortcut 'H' to toggle bottom zone dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main locked-60fps 2.5D Isometric Hi-Bit / HD-2D HTML5 <canvas> Engine
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const atlas = new PixelAtlas25D();
    const deskLayout = buildIso25DLayout();
    const staticProps: IsoPropPlacement[] = buildIso25DProps();
    const motes = createAmbientMotes(26);
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let viewportW = Math.max(320, container.clientWidth || window.innerWidth);
    let viewportH = Math.max(320, container.clientHeight || window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      viewportW = Math.max(320, container.clientWidth || 320);
      viewportH = Math.max(320, container.clientHeight || 320);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewportW * dpr);
      canvas.height = Math.round(viewportH * dpr);
      canvas.style.width = `${viewportW}px`;
      canvas.style.height = `${viewportH}px`;
      ctx.imageSmoothingEnabled = false;
    };
    resizeCanvas();

    // Camera state + inertial pan & smooth preset glide
    const initialZoom = computeOverviewZoom(viewportW, viewportH);
    const camera: IsoCameraState = {
      x: ISO_CAMERA_PRESETS.isometric.target.x,
      y: ISO_CAMERA_PRESETS.isometric.target.y,
      zoom: initialZoom,
    };
    let cameraGoal: IsoCameraState | null = null;
    let panVelX = 0;
    let panVelY = 0;

    // Runtime map for all 42 employees
    const agents = new Map<string, IsoAgentRuntime>();
    let hoveredAgentId: string | null = null;
    let clockSec = 0;
    let lastNightCheckSec = -60;
    let isNightNow = isIstNightStandby();
    setNightModeBanner(isNightNow);

    const countCompletedForAgent = (agentId: string): number => {
      let count = 0;
      for (const t of stateRef.current.tasks) {
        if (t.assignedAgentId === agentId && t.status === 'COMPLETED') {
          count += 1;
        }
      }
      return count;
    };

    const ensureAgentsInitialized = () => {
      const currentPresences = presencesRef.current;
      const visible = visibleIdsRef.current;
      const scrum = scrumRef.current;
      const scrumSeats = scrum.active ? buildScrumRingSeats25D(scrum.participantIds) : {};
      const delegated = delegatedAgentIdRef.current;

      currentPresences.forEach((p, idx) => {
        const zoneId: OfficeZoneId = getZoneForAgentId(p.agent.id).id;
        const pose = deskLayout[p.agent.id] ?? {
          agentId: p.agent.id,
          zoneId,
          gx: 0,
          gy: 0,
          facing: 'SE' as IsoFacing,
          isExecutiveHero: p.agent.id === 'ops-chief-of-staff',
        };
        const completedCount = countCompletedForAgent(p.agent.id);
        let runtime = agents.get(p.agent.id);

        if (!runtime) {
          const created: IsoAgentRuntime = {
            agentId: p.agent.id,
            agentName: p.agent.name,
            shortName: p.shortName,
            roleTag: p.roleTag,
            zoneId,
            seedIndex: idx,
            profile: buildAgentSpriteProfile(p.agent.id, p.agent.name, zoneId),
            deskPose: pose,
            gx: pose.gx,
            gy: pose.gy,
            gz: ISO_ZONE_BY_ID[zoneId]?.elevation ?? 0,
            facing: pose.facing,
            waypoints: [],
            targetFacing: pose.facing,
            visualState: p.visualState,
            inScrum: false,
            visible: visible.size === 0 || visible.has(p.agent.id),
            waveUntilSec: 0,
            doneFlashUntilSec: 0,
            lastCompletedTasks: completedCount,
          };
          agents.set(p.agent.id, created);
          runtime = created;
        }

        // Detect newly completed task -> flash crisp emerald '✓' speech bubble!
        if (completedCount > runtime.lastCompletedTasks) {
          runtime.doneFlashUntilSec = clockSec + 3.4;
        }
        runtime.lastCompletedTasks = completedCount;
        runtime.visualState = p.visualState;
        runtime.visible = visible.size === 0 || visible.has(p.agent.id);

        if (delegated && delegated === p.agent.id && runtime.waveUntilSec < clockSec) {
          runtime.waveUntilSec = clockSec + 1.8;
        }

        // Scrum Pavilion gather / return aisle routing
        const seat = scrum.active ? scrumSeats[p.agent.id] : undefined;
        const shouldBeInScrum = Boolean(seat);
        if (shouldBeInScrum && seat && !runtime.inScrum) {
          runtime.inScrum = true;
          runtime.waypoints = computeIsoAislePath(
            zoneId,
            { gx: runtime.gx, gy: runtime.gy },
            { gx: seat.gx, gy: seat.gy },
            true,
          );
          runtime.targetFacing = seat.facing;
        } else if (!shouldBeInScrum && runtime.inScrum) {
          runtime.inScrum = false;
          runtime.waypoints = computeIsoAislePath(
            zoneId,
            { gx: runtime.gx, gy: runtime.gy },
            { gx: pose.gx, gy: pose.gy },
            false,
          );
          runtime.targetFacing = pose.facing;
        }
      });
    };

    ensureAgentsInitialized();
    syncAgentsRef.current = ensureAgentsInitialized;

    // Camera Glide Commands
    triggerPresetRef.current = (presetId: IsoCameraPresetId) => {
      panVelX = 0;
      panVelY = 0;
      if (presetId === 'isometric') {
        cameraGoal = {
          x: ISO_CAMERA_PRESETS.isometric.target.x,
          y: ISO_CAMERA_PRESETS.isometric.target.y,
          zoom: computeOverviewZoom(viewportW, viewportH),
        };
      } else {
        const target = ISO_CAMERA_PRESETS[presetId].target;
        cameraGoal = { ...target };
      }
    };

    triggerAgentFocusRef.current = (agentId: string) => {
      const runtime = agents.get(agentId);
      if (!runtime) return;
      panVelX = 0;
      panVelY = 0;
      const proj = projectIso25D(runtime.gx, runtime.gy, runtime.gz);
      cameraGoal = {
        x: proj.screenX,
        y: proj.screenY - 14,
        zoom: clampIsoZoom(1.72),
      };
      runtime.waveUntilSec = clockSec + 1.8;
    };

    triggerZoneFocusRef.current = (zoneId: OfficeZoneId) => {
      const target = ISO_ZONE_CAMERA_TARGETS[zoneId];
      if (!target) return;
      panVelX = 0;
      panVelY = 0;
      cameraGoal = { ...target };
    };

    // Hit-test helper using exact Painter-sorted screen positions
    const runHitTest = (clientX: number, clientY: number): string | null => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const candidates: IsoHitTestCandidate[] = [];
      for (const ag of agents.values()) {
        if (!ag.visible) continue;
        candidates.push({
          agentId: ag.agentId,
          gx: ag.gx,
          gy: ag.gy,
          gz: ag.gz,
          zBias: 0.22,
        });
      }
      return hitTestAgent25D(px, py, candidates, camera, viewportW, viewportH);
    };

    // Pointer, Inertial Pan & 2-Finger Mobile Pinch-Zoom Handling
    const activePointers = new Map<number, { x: number; y: number }>();
    let dragPointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let maxDragDist = 0;
    let pinchLastDist = 0;
    let pinchLastMidX = 0;
    let pinchLastMidY = 0;

    const clampCameraWorld = () => {
      camera.x = Math.max(-1150, Math.min(1150, camera.x));
      camera.y = Math.max(-620, Math.min(620, camera.y));
    };

    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture?.(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      cameraGoal = null;
      panVelX = 0;
      panVelY = 0;

      if (activePointers.size === 1) {
        dragPointerId = e.pointerId;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        maxDragDist = 0;
      } else if (activePointers.size === 2) {
        dragPointerId = null;
        maxDragDist = 999; // Cancel tap when entering pinch-zoom
        const pts = Array.from(activePointers.values());
        pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchLastMidX = (pts[0].x + pts[1].x) / 2;
        pinchLastMidY = (pts[0].y + pts[1].y) / 2;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Two-finger mobile pinch-zoom + pan
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;

        if (pinchLastDist > 8) {
          const rect = canvas.getBoundingClientRect();
          const localMidX = midX - rect.left;
          const localMidY = midY - rect.top;
          const prevZoom = camera.zoom;
          const nextZoom = clampIsoZoom(prevZoom * (dist / pinchLastDist));

          // Keep pinch midpoint anchored in world coordinates
          const worldBeforeX = camera.x + (localMidX - viewportW / 2) / prevZoom;
          const worldBeforeY = camera.y + (localMidY - viewportH / 2) / prevZoom;
          camera.zoom = nextZoom;
          camera.x = worldBeforeX - (localMidX - viewportW / 2) / nextZoom;
          camera.y = worldBeforeY - (localMidY - viewportH / 2) / nextZoom;

          // Apply two-finger pan delta
          camera.x -= (midX - pinchLastMidX) / nextZoom;
          camera.y -= (midY - pinchLastMidY) / nextZoom;
          clampCameraWorld();
        }
        pinchLastDist = dist;
        pinchLastMidX = midX;
        pinchLastMidY = midY;
        return;
      }

      // Single-pointer smooth drag pan
      if (dragPointerId === e.pointerId) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        maxDragDist = Math.max(maxDragDist, Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY));

        if (maxDragDist > 3) {
          camera.x -= dx / camera.zoom;
          camera.y -= dy / camera.zoom;
          clampCameraWorld();
          panVelX = (-dx / camera.zoom) * 0.65;
          panVelY = (-dy / camera.zoom) * 0.65;
          canvas.style.cursor = 'grabbing';
        }
        return;
      }

      // Desktop hover inspection (mouse only)
      if (e.pointerType === 'mouse') {
        const hit = runHitTest(e.clientX, e.clientY);
        if (hit !== hoveredAgentId) {
          hoveredAgentId = hit;
          const ag = hit ? agents.get(hit) : null;
          setHoveredName(ag ? `${ag.agentName} · ${ag.roleTag}` : null);
          canvas.style.cursor = ag ? 'pointer' : 'grab';
        }
      }
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      const wasTap =
        e.type === 'pointerup' &&
        dragPointerId === e.pointerId &&
        activePointers.size === 1 &&
        maxDragDist <= 8;

      activePointers.delete(e.pointerId);
      if (dragPointerId === e.pointerId) {
        dragPointerId = null;
      }
      if (activePointers.size < 2) {
        pinchLastDist = 0;
      }
      canvas.style.cursor = hoveredAgentId ? 'pointer' : 'grab';

      if (wasTap) {
        panVelX = 0;
        panVelY = 0;
        const hitId = runHitTest(e.clientX, e.clientY);
        if (hitId) {
          const ag = agents.get(hitId);
          if (ag) {
            ag.waveUntilSec = clockSec + 1.7;
          }
          onSelectAgentRef.current(hitId);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraGoal = null;
      panVelX = 0;
      panVelY = 0;

      const rect = canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const prevZoom = camera.zoom;
      const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nextZoom = clampIsoZoom(prevZoom * zoomFactor);

      const worldX = camera.x + (localX - viewportW / 2) / prevZoom;
      const worldY = camera.y + (localY - viewportH / 2) / prevZoom;
      camera.zoom = nextZoom;
      camera.x = worldX - (localX - viewportW / 2) / nextZoom;
      camera.y = worldY - (localY - viewportH / 2) / nextZoom;
      clampCameraWorld();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUpOrCancel);
    canvas.addEventListener('pointercancel', onPointerUpOrCancel);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(container);

    // Locked-60fps Animation & Painter's Algorithm Render Loop
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const vedFullscreen = Boolean(
        (window as Window & { __CORPOS_VED_FULLSCREEN__?: boolean }).__CORPOS_VED_FULLSCREEN__,
      );
      if (vedFullscreen || (typeof document !== 'undefined' && document.hidden)) {
        lastTs = ts;
        rafId = window.requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      clockSec += dt;

      // Refresh IST Night Standby check every 30s
      if (clockSec - lastNightCheckSec >= 30) {
        lastNightCheckSec = clockSec;
        const nextNight = isIstNightStandby();
        if (nextNight !== isNightNow) {
          isNightNow = nextNight;
          setNightModeBanner(nextNight);
        }
      }

      // Smooth camera glide or inertial pan decay
      if (cameraGoal) {
        const lerp = 1 - Math.exp(-8.5 * dt);
        camera.x += (cameraGoal.x - camera.x) * lerp;
        camera.y += (cameraGoal.y - camera.y) * lerp;
        camera.zoom += (cameraGoal.zoom - camera.zoom) * lerp;
        if (
          Math.abs(cameraGoal.x - camera.x) < 0.6 &&
          Math.abs(cameraGoal.y - camera.y) < 0.6 &&
          Math.abs(cameraGoal.zoom - camera.zoom) < 0.004
        ) {
          camera.x = cameraGoal.x;
          camera.y = cameraGoal.y;
          camera.zoom = cameraGoal.zoom;
          cameraGoal = null;
        }
      } else if (dragPointerId === null && activePointers.size === 0) {
        if (Math.abs(panVelX) > 0.05 || Math.abs(panVelY) > 0.05) {
          camera.x += panVelX;
          camera.y += panVelY;
          clampCameraWorld();
          const decay = Math.pow(0.9, dt * 60);
          panVelX *= decay;
          panVelY *= decay;
        }
      }

      // Advance walking waypoints for all 42 agents
      const walkSpeed = 4.6;
      for (const ag of agents.values()) {
        if (ag.waypoints.length > 0) {
          const wp = ag.waypoints[0];
          const dx = wp.gx - ag.gx;
          const dy = wp.gy - ag.gy;
          const dist = Math.hypot(dx, dy);
          const step = walkSpeed * dt;
          if (dist <= step) {
            ag.gx = wp.gx;
            ag.gy = wp.gy;
            ag.waypoints.shift();
            if (ag.waypoints.length === 0) {
              ag.facing = ag.targetFacing;
            }
          } else {
            ag.gx += (dx / dist) * step;
            ag.gy += (dy / dist) * step;
            ag.facing = resolveIsoFacing(dx, dy, ag.facing);
          }
        }
        const targetGz = getAgentElevation(ag.gx, ag.gy, ag.zoneId, ag.inScrum);
        ag.gz += (targetGz - ag.gz) * Math.min(1, dt * 14);
      }

      // 1. Clear full studio canvas with Obsidian Architectural Backdrop
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = isNightNow ? '#03050A' : '#05070A';
      ctx.fillRect(0, 0, viewportW, viewportH);

      // Subtle atmospheric radial depth behind HQ
      const bgGrad = ctx.createRadialGradient(
        viewportW * 0.5,
        viewportH * 0.45,
        24,
        viewportW * 0.5,
        viewportH * 0.5,
        Math.max(viewportW, viewportH) * 0.72,
      );
      bgGrad.addColorStop(0, isNightNow ? '#0A1124' : '#0E1420');
      bgGrad.addColorStop(1, isNightNow ? '#03050A' : '#05070A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, viewportW, viewportH);

      // Enter Isometric Camera World Space
      ctx.save();
      ctx.translate(Math.round(viewportW / 2), Math.round(viewportH / 2));
      ctx.scale(camera.zoom, camera.zoom);
      ctx.translate(-camera.x, -camera.y);
      ctx.imageSmoothingEnabled = false;

      // 2. Dark-Basalt Isometric Floor Slab & Brushed-Brass Walkway Guides
      drawWalkwayFloorGrid(ctx, isNightNow);

      // 3. Six Raised 2.5D Color-Coded Department Floor Islands
      for (const island of ISO_ZONE_ISLANDS) {
        const dim = isNightNow && island.id !== 'executive' ? 0.65 : 1;
        drawIsoZoneIsland(ctx, island, dim);
      }
      for (const island of ISO_ZONE_ISLANDS) {
        drawZonePlaque25D(ctx, island, isNightNow);
      }

      // 4. Grounded Live Status Rings beneath all 42 workstations & selected/delegated targets
      const selectedId = selectedIdRef.current;
      const delegatedId = delegatedAgentIdRef.current;
      const scrumActive = scrumRef.current.active;
      const pulse = 0.5 + 0.5 * Math.sin(clockSec * 5.2);

      for (const ag of agents.values()) {
        if (!ag.visible) continue;
        const isVed = ag.agentId === 'ops-chief-of-staff';
        const isSelected = selectedId === ag.agentId;
        const isHovered = hoveredAgentId === ag.agentId;
        const isDelegated = delegatedId === ag.agentId;
        const ringColor = isSelected || isDelegated
          ? '#38BDF8'
          : statusColorForIso(ag.visualState, isVed);
        const p = projectIso25D(ag.gx, ag.gy, ag.gz);

        ctx.save();
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha =
          isSelected || isHovered || isDelegated || ag.visualState === 'AWAITING_APPROVAL'
            ? 0.92
            : isVed
              ? 0.78
              : 0.45;
        ctx.lineWidth = isSelected || isDelegated || isVed ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.ellipse(p.screenX, p.screenY + 3, 23, 11.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Pulsing outer alert ring for ASI09 approvals, WORKING, or Delegated specialist
        if (
          ag.visualState === 'AWAITING_APPROVAL' ||
          ag.visualState === 'WORKING' ||
          isDelegated ||
          isSelected
        ) {
          const rScale = 1 + pulse * 0.28;
          ctx.globalAlpha = (1 - pulse * 0.65) * 0.6;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(p.screenX, p.screenY + 3, 25 * rScale, 12.5 * rScale, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Build Unified Painter's Algorithm Depth-Sorted Queue (Pavilion + Props + Desks + 42 Characters)
      const drawables: RenderableEntry[] = [];
      const blinkPhase = Math.floor(clockSec * 2.2) % 2;
      const ultra = graphicsModeRef.current === 'ultra';
      const lampLights: Array<{ x: number; y: number; radius: number; color: string }> = [];
      const overlays: Array<{
        x: number;
        y: number;
        name: string;
        accent: string;
        showName: boolean;
        emphasized: boolean;
        bubble: 'approval' | 'working' | 'done' | 'sleep' | null;
      }> = [];

      // Central Elevated Circular Executive Scrum Pavilion
      drawables.push({
        id: 'scrum-pavilion',
        gx: SCRUM_PAVILION_ISO.gx,
        gy: SCRUM_PAVILION_ISO.gy,
        zBias: -0.25,
        layerOrder: 0,
        render: (c) => drawScrumPavilion25D(c, clockSec, scrumActive, isNightNow),
      });

      // Static 2.5D architectural props & smoked-glass partitions
      for (const prop of staticProps) {
        const elev = ISO_ZONE_BY_ID[prop.zoneId]?.elevation ?? 0;
        if (prop.kind === 'glass_partition' && prop.gx2 !== undefined && prop.gy2 !== undefined) {
          const midGx = (prop.gx + prop.gx2) / 2;
          const midGy = (prop.gy + prop.gy2) / 2;
          const gx2 = prop.gx2;
          const gy2 = prop.gy2;
          drawables.push({
            id: prop.id,
            gx: midGx,
            gy: midGy,
            zBias: prop.zBias,
            layerOrder: 2,
            render: (c) => drawSmokedGlassPartition25D(c, prop.gx, prop.gy, gx2, gy2, elev, 24),
          });
        } else if (prop.kind !== 'glass_partition') {
          const propKind = prop.kind;
          const pt = projectIso25D(prop.gx, prop.gy, elev);
          drawables.push({
            id: prop.id,
            gx: prop.gx,
            gy: prop.gy,
            zBias: prop.zBias,
            layerOrder: 1,
            render: (c) => {
              const sprite = atlas.getProp(propKind, blinkPhase);
              c.drawImage(sprite, Math.round(pt.screenX - 34), Math.round(pt.screenY - 52));
            },
          });
        }
      }

      // All 42 Desks & All 42 Animated Hi-Bit Characters
      for (const ag of agents.values()) {
        if (!ag.visible) continue;
        const island = ISO_ZONE_BY_ID[ag.zoneId] ?? ISO_ZONE_BY_ID.executive;
        const isVed = ag.agentId === 'ops-chief-of-staff';
        const lit = isAgentLitAtNight(ag.agentId, ag.visualState);
        const deskElev = island.elevation;
        const deskPt = projectIso25D(ag.deskPose.gx, ag.deskPose.gy, deskElev);
        const monHex = monitorGlowForIso(ag.visualState, lit.awake);

        // Desk pod sorted just in front/behind character based on facing so sitting looks natural
        drawables.push({
          id: `desk-${ag.agentId}`,
          gx: ag.deskPose.gx,
          gy: ag.deskPose.gy,
          zBias: 0.08,
          layerOrder: 1,
          render: (c) => {
            const deskSprite = atlas.getDeskPod(
              island.accentHex,
              monHex,
              ag.deskPose.isExecutiveHero,
              lit.warmlyLit,
            );
            c.drawImage(
              deskSprite,
              Math.round(deskPt.screenX - DESK_SPRITE_W / 2),
              Math.round(deskPt.screenY - DESK_SPRITE_H / 2 - 8),
            );
          },
        });

        // Warm HD-2D light pool for warmly lit desks
        if (lit.warmlyLit) {
          lampLights.push({
            x: deskPt.screenX + 10,
            y: deskPt.screenY - 12,
            radius: isVed ? 128 : ag.visualState === 'AWAITING_APPROVAL' ? 96 : 64,
            color:
              ag.visualState === 'AWAITING_APPROVAL'
                ? 'rgba(245, 158, 11, 0.26)'
                : isVed
                  ? 'rgba(212, 168, 83, 0.30)'
                  : 'rgba(251, 191, 36, 0.14)',
          });
        }

        // Character sprite (64x64 Hi-Bit upright pixel art)
        const isMoving = ag.waypoints.length > 0;
        const anim = resolveIsoAgentAnimState({
          agentId: ag.agentId,
          visualState: ag.visualState,
          isMoving,
          isWaving: clockSec < ag.waveUntilSec,
          isNightStandby: isNightNow,
          clockSec,
          seedIndex: ag.seedIndex,
        });
        const animRate = anim === 'walk' ? 7.5 : anim === 'wave' ? 5.5 : 3.2;
        const frameIdx = reducedMotion
          ? 0
          : Math.floor(clockSec * animRate + ag.seedIndex) % 4;
        const charPt = projectIso25D(ag.gx, ag.gy, ag.gz);
        // Subtle seat offset so seated character sits naturally behind monitors
        const seatShiftY = isMoving ? 0 : -11;

        drawables.push({
          id: `char-${ag.agentId}`,
          gx: ag.gx,
          gy: ag.gy,
          zBias: isMoving ? 0.24 : 0.02,
          layerOrder: 2,
          render: (c) => {
            const charSprite = atlas.getCharacterFrame(ag.profile, anim, frameIdx, ag.facing);
            c.drawImage(
              charSprite,
              Math.round(charPt.screenX - CHARACTER_SPRITE_SIZE / 2),
              Math.round(charPt.screenY - CHARACTER_SPRITE_SIZE + 8 + seatShiftY),
            );
          },
        });

        // Queue crisp pixel speech bubble & zoomed/hovered/active nameplate
        let bubble: 'approval' | 'working' | 'done' | 'sleep' | null = null;
        if (ag.visualState === 'AWAITING_APPROVAL') {
          bubble = 'approval';
        } else if (clockSec < ag.doneFlashUntilSec) {
          bubble = 'done';
        } else if (anim === 'sleep') {
          bubble = 'sleep';
        } else if (ag.visualState === 'WORKING') {
          bubble = 'working';
        }

        const emphasized =
          selectedId === ag.agentId ||
          hoveredAgentId === ag.agentId ||
          delegatedId === ag.agentId ||
          isVed;
        const showName =
          emphasized ||
          camera.zoom >= 1.24 ||
          ag.visualState === 'AWAITING_APPROVAL';

        if (bubble || showName) {
          overlays.push({
            x: charPt.screenX,
            y: charPt.screenY - 56 + seatShiftY,
            name: isVed ? 'Vedika · CoS' : ag.shortName,
            accent:
              selectedId === ag.agentId || delegatedId === ag.agentId
                ? '#38BDF8'
                : island.accentHex,
            showName,
            emphasized,
            bubble,
          });
        }
      }

      // Execute Strict Painter's Algorithm Depth Sort & Draw
      const sorted = sortIsoDrawables(drawables);
      for (const item of sorted) {
        item.render(ctx);
      }

      // 6. HD-2D Atmospheric Lighting Layer
      // 6a. 20:00–09:00 IST Night Mode Moody Indigo Studio Wash
      if (isNightNow) {
        ctx.save();
        ctx.fillStyle = 'rgba(7, 13, 34, 0.44)';
        ctx.fillRect(
          camera.x - viewportW / camera.zoom,
          camera.y - viewportH / camera.zoom,
          (viewportW * 2) / camera.zoom,
          (viewportH * 2) / camera.zoom,
        );
        ctx.restore();
      }

      // 6b. Additive Warm Desk Lamp Pools, Vedika Executive Golden Aura & Scrum Holo-Glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Central Scrum Pavilion holographic glow
      const pavPt = projectIso25D(0, 0, SCRUM_PAVILION_ISO.elevation);
      drawWarmRadialGlow(
        ctx,
        pavPt.screenX,
        pavPt.screenY - 26,
        scrumActive ? 170 : 125,
        scrumActive ? 'rgba(212, 168, 83, 0.28)' : 'rgba(56, 189, 248, 0.20)',
        'rgba(56, 189, 248, 0)',
      );

      // Desk lamp light pools (all in ultra, key pools in balanced)
      for (let i = 0; i < lampLights.length; i += 1) {
        const l = lampLights[i];
        if (!ultra && l.radius < 80) continue;
        drawWarmRadialGlow(ctx, l.x, l.y, l.radius, l.color, 'rgba(0, 0, 0, 0)');
      }

      // Floating warm HD-2D dust motes (skipped if prefers-reduced-motion or balanced)
      if (ultra && !reducedMotion) {
        for (const m of motes) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < -520) m.y = 520;
          if (m.x > 960) m.x = -960;
          if (m.x < -960) m.x = 960;
          const twinkle = 0.55 + 0.45 * Math.sin(clockSec * 1.8 + m.phase);
          ctx.fillStyle = `rgba(245, 214, 142, ${(m.alpha * twinkle).toFixed(3)})`;
          ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
        }
      }
      ctx.restore();

      // 7. Crisp Pixel Speech Bubbles & Nameplates (always crisp above lighting wash)
      for (const ov of overlays) {
        if (ov.showName) {
          drawAgentNameplate25D(ctx, ov.x, ov.y + 4, ov.name, ov.accent, ov.emphasized);
        }
        if (ov.bubble) {
          drawPixelSpeechBubble25D(
            ctx,
            ov.x,
            ov.showName ? ov.y - 2 : ov.y + 8,
            ov.bubble,
            clockSec,
          );
        }
      }

      ctx.restore(); // Exit world transform

      // 8. Subtle HD-2D Tilt-Shift Obsidian Edge Vignette (screen-space)
      const topVignette = ctx.createLinearGradient(0, 0, 0, 96);
      topVignette.addColorStop(0, 'rgba(5, 7, 10, 0.58)');
      topVignette.addColorStop(1, 'rgba(5, 7, 10, 0)');
      ctx.fillStyle = topVignette;
      ctx.fillRect(0, 0, viewportW, 96);

      const botVignette = ctx.createLinearGradient(0, viewportH - 104, 0, viewportH);
      botVignette.addColorStop(0, 'rgba(5, 7, 10, 0)');
      botVignette.addColorStop(1, 'rgba(5, 7, 10, 0.64)');
      ctx.fillStyle = botVignette;
      ctx.fillRect(0, viewportH - 104, viewportW, 104);

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUpOrCancel);
      canvas.removeEventListener('pointercancel', onPointerUpOrCancel);
      canvas.removeEventListener('wheel', onWheel);
      atlas.dispose();
    };
  }, []);

  return (
    <div
      data-testid="virtual-office-3d"
      data-renderer="hd2d-isometric-25d"
      data-scrum-active={scrumState.active ? 'true' : 'false'}
      data-fullscreen={fullScreen ? 'true' : 'false'}
      data-graphics={graphicsMode}
      data-night-standby={nightModeBanner ? 'true' : 'false'}
      className={
        fullScreen
          ? 'relative h-dvh w-screen overflow-hidden bg-[#05070A]'
          : 'w-full overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#05070A]'
      }
    >
      {/* 2.5D Isometric Hi-Bit / HD-2D Canvas Stage */}
      <div className={fullScreen ? 'relative h-full w-full' : 'relative w-full'}>
        <div
          ref={containerRef}
          className={
            fullScreen
              ? 'h-full w-full select-none'
              : 'h-[480px] w-full select-none sm:h-[560px] lg:h-[640px]'
          }
        >
          <canvas
            ref={canvasRef}
            data-testid="hd2d-iso-canvas"
            style={{ imageRendering: 'pixelated', touchAction: 'none' }}
            className="block h-full w-full cursor-grab"
            aria-label={`Interactive 2.5D Isometric HD-2D Virtual Company Office with ${presences.length} Agents across 6 Departments`}
          />
        </div>

        {/* Embedded mode context strip (hidden in fullScreen where HqCommandBar renders top HUD) */}
        {!fullScreen && (
          <div className="arch-glass pointer-events-none absolute left-3 top-3 z-10 flex max-w-[calc(100%-24px)] flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[10px] px-3 py-1.5 text-[11px] text-[#8B95A7]">
            <span className="font-semibold text-[#F4F6FA]">2.5D HD-2D Virtual HQ</span>
            <span aria-hidden="true" className="text-[#556072]">·</span>
            <span className="font-mono tabular-nums text-[#8B95A7]">
              {scrumState.active
                ? `${scrumState.reason} (${scrumState.participantIds.length} at Pavilion)`
                : `${presences.length} specialists · 6 zones · Drag pan · Pinch zoom · Tap desk`}
            </span>
            {nightModeBanner && (
              <>
                <span aria-hidden="true" className="text-[#556072]">·</span>
                <span className="inline-flex items-center gap-1 text-[#D4A853]">
                  <Moon className="h-3 w-3" />
                  <span>Night Standby · Vedika Awake</span>
                </span>
              </>
            )}
            {hoveredName && (
              <>
                <span aria-hidden="true" className="text-[#556072]">·</span>
                <span className="font-medium text-[#38BDF8]">{hoveredName}</span>
              </>
            )}
          </div>
        )}

        {/* Subtle desktop hover readout in fullScreen */}
        {fullScreen && hoveredName && (
          <div className="arch-glass pointer-events-none absolute left-1/2 top-[68px] z-20 -translate-x-1/2 rounded-[8px] px-3 py-1 text-[11px] font-medium text-[#8B95A7] shadow-lg">
            Inspect <span className="font-semibold text-[#F4F6FA]">{hoveredName}</span>
          </div>
        )}

        {/* Sleek Single-Row Bottom Zone Dock (Obsidian Architectural Glass, clear of Vedika launcher) */}
        <div
          className={`pointer-events-none z-20 flex flex-col items-center ${
            fullScreen
              ? 'fixed bottom-4 left-1/2 -translate-x-1/2 pb-safe'
              : 'absolute bottom-3 left-1/2 -translate-x-1/2'
          }`}
        >
          {dockCollapsed ? (
            <button
              type="button"
              onClick={() => setDockCollapsed(false)}
              aria-expanded={false}
              aria-label="Expand HQ camera controls"
              className="arch-glass pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] px-3.5 py-1.5 text-xs font-medium text-[#F4F6FA] shadow-2xl hover:border-white/[0.18] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
            >
              <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Zones</span>
              <ChevronUp className="h-3.5 w-3.5 text-[#8B95A7]" />
            </button>
          ) : (
            <div
              data-testid="3d-floating-pill-bar"
              className="arch-glass no-scrollbar pointer-events-auto flex max-w-[92vw] items-center gap-1 overflow-x-auto rounded-[12px] p-1 shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
            >
              {/* Primary Architectural Zone Presets: HQ · Scrum · Sales · Studio · SOC */}
              {PRESET_ORDER.map((id) => {
                const isActive = activePreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActivePreset(id);
                      triggerPresetRef.current?.(id);
                    }}
                    className={`min-h-[34px] shrink-0 rounded-[8px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:px-3 ${
                      isActive
                        ? 'bg-white/[0.11] text-[#F4F6FA] ring-1 ring-[#38BDF8]/45'
                        : 'text-[#8B95A7] hover:bg-white/[0.06] hover:text-[#F4F6FA]'
                    }`}
                  >
                    {ISO_CAMERA_PRESETS[id].label}
                  </button>
                );
              })}

              <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-white/[0.08]" />

              {/* Gather at Central Executive Scrum Pavilion */}
              <button
                type="button"
                onClick={() => setManualScrum((v) => !v)}
                aria-pressed={manualScrum}
                title={manualScrum ? 'Return specialists to desks' : 'Gather team at Scrum Pavilion'}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  scrumState.active
                    ? 'bg-[#D4A853]/15 text-[#D4A853] ring-1 ring-[#D4A853]/35'
                    : 'text-[#8B95A7] hover:bg-white/[0.06] hover:text-[#F4F6FA]'
                }`}
              >
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{manualScrum ? 'Desks' : 'Gather'}</span>
              </button>

              {/* Reset Camera */}
              <button
                type="button"
                onClick={() => {
                  setActivePreset('isometric');
                  triggerPresetRef.current?.('isometric');
                }}
                aria-label="Reset HQ camera view"
                title="Reset Cam"
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-[#8B95A7] whitespace-nowrap hover:bg-white/[0.06] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Reset Cam</span>
              </button>

              {/* Collapse Dock */}
              <button
                type="button"
                onClick={() => setDockCollapsed(true)}
                aria-expanded={true}
                aria-label="Collapse HQ camera controls"
                title="Hide Dock (H)"
                className="inline-flex min-h-[34px] min-w-[32px] shrink-0 items-center justify-center rounded-[8px] text-[#556072] hover:bg-white/[0.06] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Vedika (वेदिका) 24/7 Live Voice Chief-of-Staff Floating Orb */}
        <VedVoiceOrb
          state={state}
          kernelConfig={kernelConfig}
          fullScreen={fullScreen}
          liveListenSignal={vedLiveListenSignal}
          incomingHandoff={vedIncomingHandoff}
          askPromptSignal={askVedPromptSignal}
          onDelegatedAgentChange={setDelegatedAgentId}
          onRingTest={onTriggerVedRingTest}
          onFocusAgent={(agentId) => {
            triggerAgentFocusRef.current?.(agentId);
          }}
        />

        {/* Vedika Proactive Incoming Call Overlay */}
        <VedIncomingCallOverlay
          incomingCall={incomingVedCall ?? null}
          kernelConfig={kernelConfig}
          onDismiss={() => onDismissIncomingVedCall?.()}
          onAcceptedStartListening={(handoff) => {
            if (handoff) {
              setVedIncomingHandoff(handoff);
            } else {
              setVedLiveListenSignal((seq) => seq + 1);
            }
          }}
        />
      </div>

      {/* Static Legend Footer (only shown in embedded Control Center mode) */}
      {!fullScreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#05070A] px-4 py-2 text-[11px] text-[#8B95A7]">
          <span>Tap any 2.5D specialist workstation to inspect status, SOP & authorized controls.</span>
          <span className="font-mono text-[#556072]">
            Emerald Active · Amber ASI09 · Slate Standby · Red Critical
          </span>
        </div>
      )}
    </div>
  );
}
