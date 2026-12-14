import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Map as MapIcon,
  Play,
  RotateCcw,
  Square,
  Users,
} from 'lucide-react';
import type { KernelConnectionConfig, PersistedCorpState } from '../core/types.ts';
import {
  getZoneForAgentId,
  OFFICE_ZONES,
  type AgentOfficePresence,
  type AgentVisualState,
  type OfficeZoneId,
} from '../core/virtualOffice.ts';
import { VedVoiceOrb } from './office3d/VedVoiceOrb.tsx';
import {
  VedIncomingCallOverlay,
  type IncomingVedCallEvent,
} from './office3d/VedIncomingCallOverlay.tsx';
import type { VedIncomingGreetingHandoff } from './office3d/vedSpeechFallback.ts';
import {
  buildDesk3DLayout,
  buildHero10Desk3DLayout,
  computeAisleWaypoints,
  CORE_HERO_10_SET,
  deriveScrumState3D,
  getAgentGenderModel,
  isIstNightStandby,
  OFFICE_FLOOR_3D,
  OFFICE_ZONES_3D,
  SCRUM_TABLE_3D,
  ZONE_3D_BY_ID,
  ZONE_CAMERA_PRESETS_3D,
  type Vec2XZ,
} from '../core/virtualOffice3d.ts';
import {
  createAcademyBookshelf,
  createConcretePlanter,
  createCurvedWorkstation,
  createFinanceVaultDoor,
  createHolographicWarRoom,
  createOffice3DAssetKit,
  createSculptedDroidAvatar,
  createSocServerRacks,
} from './office3d/proceduralModels.ts';
import {
  instantiateRiggedAgent,
  loadCorpOsGlbAssets,
  type LoadedGlbAssetPack,
  type RiggedAgentInstance,
} from './office3d/glbAssetLoader.ts';
import {
  createCompactNameTexture,
  createContactShadowTexture,
  createExpandedBadgeTexture,
  createObsidianSlateFloorTextures,
  createZonePillTexture,
  statusHexForState,
} from './office3d/proceduralTextures.ts';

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
  /** Ultra enables selective UnrealBloomPass (skipped automatically on software WebGL); Balanced renders direct PBR */
  graphicsMode?: GraphicsQualityMode;
  /** Incrementing command token to fly camera smoothly to a specific agent desk */
  focusAgentRequest?: { agentId: string; seq: number } | null;
  /** Incrementing command token to fly camera smoothly to one of the 6 department zones */
  focusZoneRequest?: { zoneId: OfficeZoneId; seq: number } | null;
  /** Optional Termux Local Control Server connection config for live Ved STT/TTS */
  kernelConfig?: KernelConnectionConfig;
  /** Live proactive incoming call pushed from Local Control Server SSE */
  incomingVedCall?: IncomingVedCallEvent | null;
  onDismissIncomingVedCall?: () => void;
  /** 1-tap founder preview & live SSE trigger for Samsung One UI Call screen */
  onTriggerVedRingTest?: () => void | Promise<void>;
  /** Optional 1-click "Ask Ved about this agent" prompt handoff from Agent Inspector */
  askVedPromptSignal?: { seq: number; prompt: string } | null;
}

type CameraPresetId = 'isometric' | 'scrum' | 'sales' | 'studio' | 'soc';
type StudioViewMode = 'hero10' | 'all42';

const HERO_10_CAMERA_PRESET: {
  pos: [number, number, number];
  target: [number, number, number];
} = {
  pos: [15.4, 12.2, 16.0],
  target: [0, 0.9, 0.2],
};

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  isometric: { pos: [24.8, 20.6, 25.8], target: [0, 0.85, 0.2], label: 'HQ' },
  scrum: { pos: [7.8, 8.2, 9.0], target: [0, 1.35, 0.4], label: 'Scrum' },
  sales: { pos: [-20.8, 12.2, 4.4], target: [-12.8, 0.85, -6.8], label: 'Sales' },
  studio: { pos: [-20.2, 11.4, 15.8], target: [-12.6, 0.85, 6.4], label: 'Studio' },
  soc: { pos: [0.6, 10.6, 18.8], target: [0, 0.95, 8.3], label: 'SOC' },
};

// Module-scoped scratch vectors & quaternions for zero-GC animation ticks
const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _targetQuat = new THREE.Quaternion();
const _dayBgColor = new THREE.Color('#05070A');
const _nightBgColor = new THREE.Color('#030508');

function detectWebGLCapability(): { available: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { available: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { available: true, isSoftwareGl };
  } catch {
    return { available: false, isSoftwareGl: true };
  }
}

function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  );
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

interface AgentActor3D {
  agentId: string;
  agentName: string;
  actorIndex: number;
  zoneId: OfficeZoneId;
  root: THREE.Group;
  mascotRig: THREE.Group;
  proceduralBodyGroup: THREE.Group;
  hasGlbMascot: boolean;
  rigInstance: RiggedAgentInstance | null;
  lastCompletedTaskCount: number;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  visorMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  pulseRingMesh: THREE.Mesh;
  approvalHaloMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  monitorScreens: [THREE.Mesh, THREE.Mesh];
  deskRoot: THREE.Group;
  proceduralDeskGroup: THREE.Group;
  lampGlowMat: THREE.MeshStandardMaterial;
  lampHaloMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
  deskPos: { x: number; z: number; yaw: number };
  standPos: { x: number; z: number; yaw: number };
  waypoints: Vec2XZ[];
  currentX: number;
  currentZ: number;
  currentYaw: number;
  targetX: number;
  targetZ: number;
  targetYaw: number;
  visualState: AgentVisualState;
  inScrum: boolean;
  badgeKey: string;
  isExpandedBadge: boolean;
}

export function VirtualOffice3D({
  state,
  presences,
  visibleAgentIds,
  selectedAgentId,
  onSelectAgent,
  onFallbackTo2D,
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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [delegatedAgentId, setDelegatedAgentId] = useState<string | null>(null);
  const [vedLiveListenSignal, setVedLiveListenSignal] = useState(0);
  const [vedIncomingHandoff, setVedIncomingHandoff] =
    useState<VedIncomingGreetingHandoff | null>(null);
  const delegatedAgentIdRef = useRef<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [manualScrum, setManualScrum] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [studioViewMode, setStudioViewMode] = useState<StudioViewMode>('hero10');
  const [activePreset, setActivePreset] = useState<CameraPresetId | OfficeZoneId>('isometric');
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const scrumState = useMemo(
    () => deriveScrumState3D(state, presences, manualScrum),
    [state, presences, manualScrum],
  );

  // Refs synced into the mounted Three.js engine without tearing down the WebGL context
  const onSelectRef = useRef(onSelectAgent);
  onSelectRef.current = onSelectAgent;

  const stateRef = useRef(state);
  stateRef.current = state;

  const presencesRef = useRef(presences);
  presencesRef.current = presences;

  const visibleIdsRef = useRef(visibleAgentIds);
  visibleIdsRef.current = visibleAgentIds;

  const selectedIdRef = useRef(selectedAgentId);
  selectedIdRef.current = selectedAgentId;

  const studioViewModeRef = useRef<StudioViewMode>(studioViewMode);
  studioViewModeRef.current = studioViewMode;

  const hoveredIdRef = useRef<string | null>(null);

  const scrumStateRef = useRef(scrumState);
  scrumStateRef.current = scrumState;

  const graphicsModeRef = useRef<GraphicsQualityMode>(graphicsMode);
  graphicsModeRef.current = graphicsMode;

  const autoTourRef = useRef<boolean>(autoTour);
  autoTourRef.current = autoTour;

  const triggerPresetRef = useRef<((preset: CameraPresetId) => void) | null>(null);
  const triggerZoneFocusRef = useRef<((zoneId: OfficeZoneId) => void) | null>(null);
  const triggerAgentFocusRef = useRef<((agentId: string) => void) | null>(null);
  const triggerWaveForAgentRef = useRef<((agentId: string) => void) | null>(null);
  const syncActorsRef = useRef<(() => void) | null>(null);
  const syncStudioModeRef = useRef<((mode: StudioViewMode, glideCamera: boolean) => void) | null>(
    null,
  );
  const syncGraphicsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    syncActorsRef.current?.();
  }, [state.tasks, presences, visibleAgentIds, selectedAgentId, scrumState, studioViewMode]);

  useEffect(() => {
    if (selectedAgentId) {
      if (studioViewModeRef.current === 'hero10' && !CORE_HERO_10_SET.has(selectedAgentId)) {
        setStudioViewMode('all42');
      }
      triggerWaveForAgentRef.current?.(selectedAgentId);
    }
  }, [selectedAgentId]);

  useEffect(() => {
    syncGraphicsRef.current?.();
  }, [graphicsMode]);

  useEffect(() => {
    if (focusAgentRequest?.agentId) {
      setAutoTour(false);
      if (studioViewModeRef.current === 'hero10' && !CORE_HERO_10_SET.has(focusAgentRequest.agentId)) {
        studioViewModeRef.current = 'all42';
        setStudioViewMode('all42');
        syncStudioModeRef.current?.('all42', false);
      }
      triggerAgentFocusRef.current?.(focusAgentRequest.agentId);
    }
  }, [focusAgentRequest]);

  useEffect(() => {
    if (focusZoneRequest?.zoneId) {
      setAutoTour(false);
      setActivePreset(focusZoneRequest.zoneId);
      triggerZoneFocusRef.current?.(focusZoneRequest.zoneId);
    }
  }, [focusZoneRequest]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = detectWebGLCapability();
    if (!available) {
      setWebglError(
        'WebGL 3D acceleration is unavailable on this browser. Switched cleanly to 2D Office Fallback.',
      );
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const mobileDevice = isMobileViewport();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(
        'Unable to initialize WebGL 3D renderer on this device. Use 2D Office Fallback instead.',
      );
      return;
    }

    const getCappedDpr = (mode: GraphicsQualityMode): number => {
      if (isSoftwareGl) return 1;
      const raw = window.devicePixelRatio || 1;
      if (mobileDevice) return Math.min(raw, mode === 'ultra' ? 1.5 : 1.25);
      return Math.min(raw, 2);
    };

    const initW = Math.max(320, container.clientWidth);
    const initH = Math.max(380, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.90;
    renderer.setPixelRatio(getCappedDpr(graphicsModeRef.current));
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // === SCENE, DEEP VOID FOG & STUDIO ROOM ENVIRONMENT (PBR Reflections) ===
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05070A');
    scene.fog = new THREE.FogExp2('#05070A', 0.0085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Isometric-angle Perspective Camera — starts zoomed into Core 10 Hero Studio by default
    const isPortrait = initW / initH < 0.78;
    const portraitScale = isPortrait ? 1.38 : 1;
    const initialPreset =
      studioViewModeRef.current === 'hero10' ? HERO_10_CAMERA_PRESET : CAMERA_PRESETS.isometric;
    const camera = new THREE.PerspectiveCamera(
      isPortrait ? 40 : 34,
      initW / initH,
      0.5,
      190,
    );
    camera.position.set(
      initialPreset.pos[0] * portraitScale,
      initialPreset.pos[1] * portraitScale,
      initialPreset.pos[2] * portraitScale,
    );

    // Smooth Damped Architectural OrbitControls (safe polar bounds prevent under-floor clipping)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 6.5;
    controls.maxDistance = 54;
    controls.maxPolarAngle = Math.PI / 2.24;
    controls.minPolarAngle = 0.28;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    // === CINEMATIC SELECTIVE BLOOM COMPOSER (High 0.92 threshold eliminates blown-out white glare) ===
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(initW, initH),
        0.16, // restrained architectural luminance halo (no white wash)
        0.30,
        0.92, // strict threshold so desks, floors & matte clay figurines stay crisp
      );
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
    }

    syncGraphicsRef.current = () => {
      const mode = graphicsModeRef.current;
      renderer.setPixelRatio(getCappedDpr(mode));
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      renderer.setSize(w, h, false);
      if (composer && bloomPass) {
        composer.setPixelRatio(getCappedDpr(mode));
        composer.setSize(w, h);
        bloomPass.resolution.set(w, h);
        bloomPass.enabled = mode === 'ultra';
      }
    };

    // === CINEMATIC ARCHITECTURAL LIGHTING RIG (Calibrated for ACESFilmic 0.90 Exposure) ===
    const hemiLight = new THREE.HemisphereLight('#c4d6e8', '#0a0d12', 0.68);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffeed9', 1.25);
    keyLight.position.set(18, 28, 20);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -24;
      keyLight.shadow.camera.right = 24;
      keyLight.shadow.camera.top = 18;
      keyLight.shadow.camera.bottom = -18;
      keyLight.shadow.camera.near = 6;
      keyLight.shadow.camera.far = 72;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#8ca6c6', 0.48);
    rimLight.position.set(-21, 14, -18);
    scene.add(rimLight);

    // Warm 3200K architectural washes over west & east studio wings
    const warmWestLight = new THREE.PointLight('#ffd7a8', 0.82, 20, 1.8);
    warmWestLight.position.set(-12.6, 4.6, 0.2);
    scene.add(warmWestLight);

    const warmEastLight = new THREE.PointLight('#ffd7a8', 0.82, 20, 1.8);
    warmEastLight.position.set(12.8, 4.6, 0.2);
    scene.add(warmEastLight);

    // Dedicated warm brushed-brass Executive Command Pod beacon (stays softly lit during Night Standby)
    const vedPodLight = new THREE.PointLight('#f5c97a', 1.05, 13, 1.7);
    vedPodLight.position.set(0, 3.3, -4.2);
    scene.add(vedPodLight);

    // Track disposable resources for leak-free unmount
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const kit = createOffice3DAssetKit(
      isSoftwareGl,
      maxAnisotropy,
      geometries,
      materials,
      textures,
    );

    // === HONED DARK MATTE BASALT ARCHITECTURAL FLOOR SLAB (roughness: 0.42, metalness: 0.15) ===
    const slateTex = createObsidianSlateFloorTextures(maxAnisotropy);
    kit.trackTex(slateTex.map);
    kit.trackTex(slateTex.bumpMap);
    kit.trackTex(slateTex.roughnessMap);
    const contactShadowTex = kit.trackTex(createContactShadowTexture());

    const floorSlabGeo = kit.trackGeo(
      new THREE.BoxGeometry(OFFICE_FLOOR_3D.width, 0.44, OFFICE_FLOOR_3D.depth),
    );
    const floorTopMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#d2dae6',
        map: slateTex.map,
        bumpMap: slateTex.bumpMap,
        bumpScale: 0.016,
        roughnessMap: slateTex.roughnessMap,
        roughness: 0.42,
        metalness: 0.15,
        envMapIntensity: 0.46,
      }),
    );
    const floorSideMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#080b10',
        roughness: 0.52,
        metalness: 0.35,
      }),
    );
    const floorMesh = new THREE.Mesh(floorSlabGeo, [
      floorSideMat,
      floorSideMat,
      floorTopMat,
      floorSideMat,
      floorSideMat,
      floorSideMat,
    ]);
    floorMesh.position.set(0, -0.22, 0.2);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Architectural dark gunmetal perimeter plinth
    const plinthLip = new THREE.Mesh(
      kit.trackGeo(new THREE.BoxGeometry(OFFICE_FLOOR_3D.width + 0.45, 0.14, OFFICE_FLOOR_3D.depth + 0.45)),
      kit.gunmetalMat,
    );
    plinthLip.position.set(0, -0.37, 0.2);
    scene.add(plinthLip);

    // Architectural North Back-Wall + Warm 3200K Recessed Linear Cove Lighting
    const wallMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0d1118',
        roughness: 0.68,
        metalness: 0.22,
      }),
    );
    const northWall = new THREE.Mesh(
      kit.trackGeo(new THREE.BoxGeometry(OFFICE_FLOOR_3D.width, 2.55, 0.3)),
      wallMat,
    );
    northWall.position.set(0, 1.275, -OFFICE_FLOOR_3D.depth / 2 + 0.35);
    northWall.receiveShadow = !isSoftwareGl;
    scene.add(northWall);

    const northWallCap = new THREE.Mesh(
      kit.trackGeo(new THREE.BoxGeometry(OFFICE_FLOOR_3D.width, 0.08, 0.36)),
      kit.gunmetalMat,
    );
    northWallCap.position.set(0, 2.56, -OFFICE_FLOOR_3D.depth / 2 + 0.35);
    scene.add(northWallCap);

    // Warm 3200K Linear Wall Cove Diffuser Material (capped <= 0.35 for glare-free bloom)
    const warmCoveMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffe4c4',
        emissive: '#ffd29d',
        emissiveIntensity: 0.32,
        roughness: 0.35,
        metalness: 0.05,
      }),
    );

    const addWarmWallCove = (cx: number, width: number) => {
      const cove = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(width, 0.032, 0.04)),
        warmCoveMat,
      );
      cove.position.set(cx, 2.38, -OFFICE_FLOOR_3D.depth / 2 + 0.52);
      scene.add(cove);
    };
    addWarmWallCove(-12.8, 11.4);
    addWarmWallCove(0, 8.8);
    addWarmWallCove(13.0, 12.0);

    // === LOW-PROFILE SMOKED ARCHITECTURAL GLASS PARTITIONS (Zero Neon Base Strips) ===
    const addSmokedGlassPartition = (
      x: number,
      z: number,
      length: number,
      rotY: number,
      isExecutiveBrass = false,
      height = 1.85,
    ) => {
      const part = new THREE.Group();
      part.position.set(x, 0, z);
      part.rotation.y = rotY;

      const pane = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(length, height, 0.036)),
        kit.darkGlassMat,
      );
      pane.position.y = height / 2 + 0.06;

      const bottomRail = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(length + 0.06, 0.075, 0.095)),
        kit.gunmetalMat,
      );
      bottomRail.position.y = 0.038;

      const topRail = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(length + 0.06, 0.048, 0.08)),
        kit.gunmetalMat,
      );
      topRail.position.y = height + 0.075;

      // Subtle 1px edge highlight trim (brushed brass for Executive, anodized silver-slate elsewhere)
      const edgeHighlightMat = isExecutiveBrass ? kit.brassAccentMat : kit.brushedAlumMat;
      const topEdgeHighlight = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(length - 0.06, 0.012, 0.086)),
        edgeHighlightMat,
      );
      topEdgeHighlight.position.y = height + 0.102;

      const postGeo = kit.trackGeo(new THREE.BoxGeometry(0.068, height + 0.1, 0.095));
      const postL = new THREE.Mesh(postGeo, kit.gunmetalMat);
      postL.position.set(-length / 2, height / 2 + 0.05, 0);
      const postR = new THREE.Mesh(postGeo, kit.gunmetalMat);
      postR.position.set(length / 2, height / 2 + 0.05, 0);
      const postMid = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(0.042, height + 0.04, 0.068)),
        kit.gunmetalMat,
      );
      postMid.position.set(0, height / 2 + 0.05, 0);

      part.add(pane, bottomRail, topRail, topEdgeHighlight, postL, postR, postMid);
      scene.add(part);
    };

    // Clean non-obstructing smoked glass flank dividers framing Executive & SOC wings
    addSmokedGlassPartition(-5.45, -7.1, 4.2, Math.PI / 2, true, 1.75);
    addSmokedGlassPartition(5.45, -7.1, 4.2, Math.PI / 2, true, 1.75);
    addSmokedGlassPartition(-5.7, 8.3, 4.4, Math.PI / 2, false, 1.35);
    addSmokedGlassPartition(5.7, 8.3, 4.4, Math.PI / 2, false, 1.35);

    // Dark honed-slate (`#0A0D12`) architectural cross-walkways connecting all 6 zones to Center Pod
    const walkwayMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0A0D12',
        roughness: 0.42,
        metalness: 0.15,
      }),
    );
    const walkwayH = new THREE.Mesh(
      kit.trackGeo(new THREE.BoxGeometry(36.0, 0.024, 2.5)),
      walkwayMat,
    );
    walkwayH.position.set(0, 0.012, 0.4);
    walkwayH.receiveShadow = !isSoftwareGl;
    const walkwayV = new THREE.Mesh(
      kit.trackGeo(new THREE.BoxGeometry(2.5, 0.024, 20.5)),
      walkwayMat,
    );
    walkwayV.position.set(0, 0.012, 0.4);
    walkwayV.receiveShadow = !isSoftwareGl;
    scene.add(walkwayH, walkwayV);

    // === 6 COLOR-CODED ARCHITECTURAL FLOOR ISLANDS, WARM 3200K CEILING COVES & PLATES ===
    const zoneCountById = new Map(OFFICE_ZONES.map((z) => [z.id, z.agentIds.length]));
    const zoneSigns: THREE.Sprite[] = [];

    const zonePillLabels: Record<OfficeZoneId, string> = {
      executive: '01 · EXECUTIVE & VED POD',
      sales_growth: '02 · SALES & PROSPECTOR',
      engineering: '03 · WEB STUDIO & LAB',
      ops_admin: '04 · ENGINEERING & OPS',
      rnd_data: '05 · ACADEMY & LIBRARY',
      cybersecurity: '06 · SOC & FINANCE VAULT',
    };

    const islandWallMat = kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#202630',
        roughness: 0.64,
        metalness: 0.18,
      }),
    );

    for (const zDef of OFFICE_ZONES_3D) {
      const zoneGroup = new THREE.Group();

      // Stepped architectural dark plinth under each floor island
      const islandPlinth = new THREE.Mesh(
        kit.trackGeo(new THREE.BoxGeometry(zDef.width + 0.16, 0.06, zDef.depth + 0.16)),
        kit.basaltStoneMat,
      );
      islandPlinth.position.set(zDef.cx, 0.03, zDef.cz);
      islandPlinth.receiveShadow = !isSoftwareGl;
      zoneGroup.add(islandPlinth);

      // Matte Department-Tinted Architectural Floor Surface (matches 6-zone blueprint colors)
      const pad = new THREE.Mesh(
        kit.trackGeo(new THREE.PlaneGeometry(zDef.width - 0.14, zDef.depth - 0.14)),
        kit.trackMat(
          new THREE.MeshStandardMaterial({
            color: zDef.floorTintHex,
            roughness: 0.78,
            metalness: 0.06,
            envMapIntensity: 0.22,
          }),
        ),
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(zDef.cx, 0.064, zDef.cz);
      pad.receiveShadow = !isSoftwareGl;
      zoneGroup.add(pad);

      // Department Color-Coded Hairline Architectural Perimeter Inlay
      const inlayMat = kit.trackMat(
        new THREE.MeshStandardMaterial({
          color: zDef.accentHex,
          emissive: zDef.accentHex,
          emissiveIntensity: zDef.id === 'executive' ? 0.42 : 0.24,
          roughness: 0.32,
          metalness: 0.68,
        }),
      );
      const hBarGeo = kit.trackGeo(new THREE.BoxGeometry(zDef.width, 0.016, 0.045));
      const vBarGeo = kit.trackGeo(new THREE.BoxGeometry(0.045, 0.016, zDef.depth));

      const topBar = new THREE.Mesh(hBarGeo, inlayMat);
      topBar.position.set(zDef.cx, 0.068, zDef.cz - zDef.depth / 2 + 0.025);
      const botBar = new THREE.Mesh(hBarGeo, inlayMat);
      botBar.position.set(zDef.cx, 0.068, zDef.cz + zDef.depth / 2 - 0.025);
      const leftBar = new THREE.Mesh(vBarGeo, inlayMat);
      leftBar.position.set(zDef.cx - zDef.width / 2 + 0.025, 0.068, zDef.cz);
      const rightBar = new THREE.Mesh(vBarGeo, inlayMat);
      rightBar.position.set(zDef.cx + zDef.width / 2 - 0.025, 0.068, zDef.cz);
      zoneGroup.add(topBar, botBar, leftBar, rightBar);

      // Low Cutaway Outer Architectural Walls framing outer perimeter edges (blueprint look)
      const wallH = 1.45;
      if (zDef.cx < -4) {
        const outerWallW = new THREE.Mesh(
          kit.trackGeo(new THREE.BoxGeometry(0.18, wallH, zDef.depth)),
          islandWallMat,
        );
        outerWallW.position.set(zDef.cx - zDef.width / 2, wallH / 2 + 0.06, zDef.cz);
        zoneGroup.add(outerWallW);
      } else if (zDef.cx > 4) {
        const outerWallE = new THREE.Mesh(
          kit.trackGeo(new THREE.BoxGeometry(0.18, wallH, zDef.depth)),
          islandWallMat,
        );
        outerWallE.position.set(zDef.cx + zDef.width / 2, wallH / 2 + 0.06, zDef.cz);
        zoneGroup.add(outerWallE);
      }

      // Open-top isometric architectural cutaway (no floating mid-air ceiling bars blocking camera view)

      // Clean Obsidian Architectural Zone Nameplate
      const signTex = kit.trackTex(
        createZonePillTexture(
          zonePillLabels[zDef.id] ?? zDef.name,
          zoneCountById.get(zDef.id) ?? 0,
          zDef.accentHex,
          maxAnisotropy,
        ),
      );
      const signMat = kit.trackMat(
        new THREE.SpriteMaterial({
          map: signTex,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        }),
      );
      const signSprite = new THREE.Sprite(signMat);
      const signY = zDef.id === 'cybersecurity' ? 2.65 : 3.05;
      const signZ =
        zDef.cz > 2
          ? zDef.cz + zDef.depth / 2 - 0.18
          : zDef.cz - zDef.depth / 2 + 0.24;
      signSprite.position.set(zDef.cx, signY, signZ);
      signSprite.scale.set(4.8, 0.62, 1);
      zoneGroup.add(signSprite);
      zoneSigns.push(signSprite);

      scene.add(zoneGroup);
    }

    // === ZONE 01 CENTER: CIRCULAR SMOKED-GLASS EXECUTIVE POD + SUSPENDED BRASS HALO ===
    const warRoom = createHolographicWarRoom(kit);
    scene.add(warRoom.group);

    // === ZONE 04: ENGINEERING & OPS SERVER CABINETS ===
    const socRacks = createSocServerRacks(kit);
    scene.add(socRacks.group);

    // === ZONE 05: TRAINING ACADEMY & BRAIN LIBRARY BOOKSHELVES ===
    const shelfA = createAcademyBookshelf(kit);
    shelfA.position.set(18.2, 0.06, 3.6);
    shelfA.rotation.y = -Math.PI / 2;
    const shelfB = createAcademyBookshelf(kit);
    shelfB.position.set(18.2, 0.06, 6.8);
    shelfB.rotation.y = -Math.PI / 2;
    scene.add(shelfA, shelfB);

    // === ZONE 06: SECURITY SOC & FINANCE VAULT DOOR ===
    const vaultDoor = createFinanceVaultDoor(kit);
    vaultDoor.position.set(0, 0.06, 10.45);
    scene.add(vaultDoor);

    // === ARCHITECTURAL PLANTERS FRAMING CENTRAL GLASS POD WALKWAYS & OUTER CORNERS ===
    const planterCoords: [number, number, number][] = [
      [-5.1, -3.6, 0.92],
      [5.1, -3.6, 0.92],
      [-5.1, 4.4, 0.92],
      [5.1, 4.4, 0.92],
      [-19.2, -10.4, 1.08],
      [19.4, -10.4, 1.08],
      [-18.8, 10.1, 1.04],
      [18.8, 10.1, 1.04],
    ];
    planterCoords.forEach(([px, pz, sc]) => {
      const planter = createConcretePlanter(kit, sc);
      planter.position.set(px, 0, pz);
      scene.add(planter);
    });

    // Shared actor floor shadows, status halos, pulse rings, ASI09 overhead ring, desk lamp bulbs & raycast proxies
    const haloGeo = kit.trackGeo(new THREE.RingGeometry(0.42, 0.54, 28));
    const pulseRingGeo = kit.trackGeo(new THREE.RingGeometry(0.56, 0.66, 28));
    const approvalOverheadGeo = kit.trackGeo(new THREE.TorusGeometry(0.32, 0.028, 10, 32));
    const lampBulbGeo = kit.trackGeo(new THREE.SphereGeometry(0.068, 12, 10));
    const lampConeHaloGeo = kit.trackGeo(new THREE.CircleGeometry(0.24, 18));
    const contactGeo = kit.trackGeo(new THREE.CircleGeometry(0.54, 22));
    const deskShadowGeo = kit.trackGeo(new THREE.CircleGeometry(1.05, 22));
    const hitProxyGeo = kit.trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 2.35, 10));

    const contactMat = kit.trackMat(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    );
    const hitProxyMat = kit.trackMat(new THREE.MeshBasicMaterial({ visible: false }));

    // === BUILD ALL 42 WORKSTATIONS + 42 RIGGED AGENTS (Hero 10 Default Studio <-> All 42 Toggle) ===
    const all42DeskLayout = buildDesk3DLayout();
    const hero10DeskLayout = buildHero10Desk3DLayout();
    const getPoseForMode = (agentId: string, mode: StudioViewMode) => {
      if (mode === 'hero10' && hero10DeskLayout[agentId]) {
        return hero10DeskLayout[agentId];
      }
      return all42DeskLayout[agentId];
    };
    const countCompletedTasksForAgent = (agentId: string): number => {
      let count = 0;
      for (const t of stateRef.current.tasks) {
        if (t.assignedAgentId === agentId && (t.status === 'COMPLETED' || t.status === 'VERIFIED')) {
          count += 1;
        }
      }
      return count;
    };

    const actors = new Map<string, AgentActor3D>();
    const hitTargets: THREE.Object3D[] = [];
    let loadedGlbPack: LoadedGlbAssetPack | null = null;
    const glbAbortController = new AbortController();

    presencesRef.current.forEach((p, actorIndex) => {
      const zone = getZoneForAgentId(p.agent.id);
      const zone3d = ZONE_3D_BY_ID[zone.id];
      const pose = getPoseForMode(p.agent.id, studioViewModeRef.current) ?? {
        agentId: p.agent.id,
        zoneId: zone.id,
        x: 0,
        z: 0,
        facingYaw: 0,
      };

      // Live Procedural Emissive Monitor Screen Material (capped <= 0.35 to prevent glare)
      const deptScreenTex = kit.deptScreenTextures.get(zone.id) ?? null;
      const screenMat = kit.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: deptScreenTex,
          emissive: zone3d?.accentHex ?? zone.accentHex,
          emissiveMap: deptScreenTex,
          emissiveIntensity: 0.30,
          roughness: 0.24,
          metalness: 0.12,
        }),
      );

      // Desk root container positioned on the island floor (`y = 0.065`)
      const deskRoot = new THREE.Group();
      deskRoot.position.set(pose.x, 0.065, pose.z);
      deskRoot.rotation.y = pose.facingYaw;

      // Grounding contact shadow beneath desk pod
      const deskShadow = new THREE.Mesh(deskShadowGeo, contactMat);
      deskShadow.rotation.x = -Math.PI / 2;
      deskShadow.position.y = 0.008;
      deskRoot.add(deskShadow);

      // Procedural Workstation (renders immediately; seamlessly swapped when desk-pod.glb finishes loading)
      const workstation = createCurvedWorkstation(kit, zone, screenMat);
      deskRoot.add(workstation.group);

      // Live Emissive Status Lamp Glow Point at Desk Lamp Corner (capped <= 0.35 for zero bloom wash)
      const lampGlowMat = kit.trackMat(
        new THREE.MeshStandardMaterial({
          color: '#334155',
          emissive: '#334155',
          emissiveIntensity: 0.20,
          roughness: 0.28,
          metalness: 0.05,
        }),
      );
      const lampBulb = new THREE.Mesh(lampBulbGeo, lampGlowMat);
      lampBulb.position.set(-0.54, 1.06, 0.24);
      deskRoot.add(lampBulb);

      const lampHaloMat = kit.trackMat(
        new THREE.MeshBasicMaterial({
          color: '#334155',
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        }),
      );
      const lampGlowSpot = new THREE.Mesh(lampConeHaloGeo, lampHaloMat);
      lampGlowSpot.rotation.x = -Math.PI / 2;
      lampGlowSpot.position.set(-0.54, 0.74, 0.24);
      deskRoot.add(lampGlowSpot);

      scene.add(deskRoot);

      // Agent Root Container (grounded at island floor `y = 0.065`)
      const charRoot = new THREE.Group();
      const seatOffsetX = -Math.sin(pose.facingYaw) * 0.42;
      const seatOffsetZ = -Math.cos(pose.facingYaw) * 0.42;
      const homeX = pose.x + seatOffsetX;
      const homeZ = pose.z + seatOffsetZ;

      // Stand-beside-desk coordinates for WAITING_APPROVAL (ASI09)
      const sideDirX = Math.cos(pose.facingYaw);
      const sideDirZ = -Math.sin(pose.facingYaw);
      const standX = pose.x + sideDirX * 0.96;
      const standZ = pose.z + sideDirZ * 0.96;

      charRoot.position.set(homeX, 0.065, homeZ);
      charRoot.quaternion.setFromAxisAngle(_upAxis, pose.facingYaw);

      // Inner Mascot Animation Rig (holds rigged SkinnedMesh wrapper OR procedural droid fallback)
      const mascotRig = new THREE.Group();
      charRoot.add(mascotRig);

      // Procedural Droid Fallback (hidden once rigged agent-male.glb or agent-female.glb attaches)
      const droid = createSculptedDroidAvatar(kit, zone);
      mascotRig.add(droid.bodyGroup);

      // Grounding Contact Shadow
      const shadowDisc = new THREE.Mesh(contactGeo, contactMat);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.015;
      charRoot.add(shadowDisc);

      // Base Status Halo Ring
      const haloColor = statusHexForState(p.visualState);
      const haloMat = kit.trackMat(
        new THREE.MeshBasicMaterial({
          color: haloColor,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = -Math.PI / 2;
      haloMesh.position.y = 0.025;
      charRoot.add(haloMesh);

      // Active Pulse Ring (TRUTHFULLY visible ONLY when status is WORKING or AWAITING_APPROVAL)
      const pulseMat = kit.trackMat(
        new THREE.MeshBasicMaterial({
          color: haloColor,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const pulseRingMesh = new THREE.Mesh(pulseRingGeo, pulseMat);
      pulseRingMesh.rotation.x = -Math.PI / 2;
      pulseRingMesh.position.y = 0.03;
      pulseRingMesh.visible = false;
      charRoot.add(pulseRingMesh);

      // Overhead Warm-Amber Pulsing Halo Ring for WAITING_APPROVAL (ASI09)
      const approvalHaloMat = kit.trackMat(
        new THREE.MeshStandardMaterial({
          color: '#F59E0B',
          emissive: '#F59E0B',
          emissiveIntensity: 0.95,
          transparent: true,
          opacity: 0.92,
          roughness: 0.24,
          metalness: 0.2,
        }),
      );
      const approvalHaloMesh = new THREE.Mesh(approvalOverheadGeo, approvalHaloMat);
      approvalHaloMesh.rotation.x = Math.PI / 2;
      approvalHaloMesh.position.y = 1.48;
      approvalHaloMesh.visible = false;
      charRoot.add(approvalHaloMesh);

      // Distance-Aware Label Sprite (hidden on idle; shown on hover/tap/active/approval/selected)
      const initExpanded =
        p.visualState === 'WORKING' || p.visualState === 'AWAITING_APPROVAL';
      const badgeTex = kit.trackTex(
        initExpanded
          ? createExpandedBadgeTexture(
              p.shortName,
              p.roleTag,
              p.visualState,
              p.bubbleText,
              false,
              false,
              maxAnisotropy,
            )
          : createCompactNameTexture(p.shortName, p.visualState, maxAnisotropy),
      );
      const badgeMat = kit.trackMat(
        new THREE.SpriteMaterial({
          map: badgeTex,
          transparent: true,
          depthWrite: false,
        }),
      );
      const badgeSprite = new THREE.Sprite(badgeMat);
      const staggerY = (actorIndex % 3) * 0.05;
      badgeSprite.position.set(0, initExpanded ? 2.02 : 1.65 + staggerY, 0);
      badgeSprite.scale.set(
        initExpanded ? 2.18 : 1.12,
        initExpanded ? 0.8 : 0.28,
        1,
      );
      charRoot.add(badgeSprite);

      // Dedicated Invisible Raycast Hit Proxy
      const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
      hitProxy.position.set(0, 1.0, 0);
      hitProxy.userData.agentId = p.agent.id;
      hitProxy.userData.agentName = p.agent.name;
      charRoot.add(hitProxy);
      hitTargets.push(hitProxy);

      scene.add(charRoot);

      actors.set(p.agent.id, {
        agentId: p.agent.id,
        agentName: p.agent.name,
        actorIndex,
        zoneId: zone.id,
        root: charRoot,
        mascotRig,
        proceduralBodyGroup: droid.bodyGroup,
        hasGlbMascot: false,
        rigInstance: null,
        lastCompletedTaskCount: countCompletedTasksForAgent(p.agent.id),
        bodyGroup: droid.bodyGroup,
        headGroup: droid.headGroup,
        leftLeg: droid.leftLeg,
        rightLeg: droid.rightLeg,
        leftArmPivot: droid.leftArmPivot,
        rightArmPivot: droid.rightArmPivot,
        leftForearmPivot: droid.leftForearmPivot,
        rightForearmPivot: droid.rightForearmPivot,
        visorMesh: droid.visorMesh,
        haloMesh,
        pulseRingMesh,
        approvalHaloMesh,
        badgeSprite,
        monitorScreens: workstation.screens,
        deskRoot,
        proceduralDeskGroup: workstation.group,
        lampGlowMat,
        lampHaloMat,
        hitProxy,
        deskPos: { x: homeX, z: homeZ, yaw: pose.facingYaw },
        standPos: { x: standX, z: standZ, yaw: pose.facingYaw },
        waypoints: [],
        currentX: homeX,
        currentZ: homeZ,
        currentYaw: pose.facingYaw,
        targetX: homeX,
        targetZ: homeZ,
        targetYaw: pose.facingYaw,
        visualState: p.visualState,
        inScrum: false,
        isExpandedBadge: initExpanded,
        badgeKey: initExpanded
          ? `E|${p.shortName}|${p.roleTag}|${p.visualState}|${p.bubbleText}|false|false`
          : `C|${p.shortName}|${p.visualState}`,
      });
    });

    // === ASYNC LOAD CUSTOM GLB MODELS ONCE & CLONE RIGGED SKELETONS VIA SkeletonUtils ===
    void loadCorpOsGlbAssets(glbAbortController.signal).then((pack) => {
      if (disposed) {
        pack.dispose();
        return;
      }
      loadedGlbPack = pack;

      for (const actor of actors.values()) {
        // Mount shared-geometry matte walnut desk-pod.glb if loaded
        if (pack.deskPod) {
          const deskMesh = new THREE.Mesh(pack.deskPod.geometry, pack.deskMaterial);
          deskMesh.receiveShadow = !isSoftwareGl;
          deskMesh.castShadow = false; // Contact shadow grounding keeps 60fps on mobile
          deskMesh.frustumCulled = true;
          actor.proceduralDeskGroup.visible = false;
          actor.deskRoot.add(deskMesh);
        }

        // Route automatically to rigged agent-female.glb or agent-male.glb via getAgentGenderModel()
        const gender = getAgentGenderModel(actor.agentName);
        const mascotTemplate = gender === 'female' ? pack.agentFemale : pack.agentMale;
        const deptMat =
          pack.departmentMascotMaterials.get(actor.zoneId) ??
          pack.departmentMascotMaterials.get('executive');

        if (mascotTemplate && deptMat) {
          const rig = instantiateRiggedAgent(mascotTemplate, deptMat, {
            isSoftwareGl,
            phaseOffset: actor.actorIndex * 0.43,
          });
          actor.proceduralBodyGroup.visible = false;
          actor.mascotRig.position.set(0, 0, 0);
          actor.mascotRig.rotation.set(0, 0, 0);
          actor.mascotRig.scale.set(1, 1, 1);
          actor.mascotRig.add(rig.wrapper);
          actor.rigInstance = rig;
          actor.hasGlbMascot = true;

          // Match initial live state right away (AWAITING_APPROVAL waves; others loop relaxed Idle)
          if (actor.visualState === 'AWAITING_APPROVAL') {
            rig.playLoop('wave', 0.25);
          } else {
            rig.playLoop('idle', 0.25);
          }
        }
      }
    });

    let nightStandbyActive = isIstNightStandby();

    // === SYNC REACT STATE -> 3D ACTORS (Hero 10 / All 42 Studio Layout, Truthful Status & Jump/Wave Triggers) ===
    let appliedStudioMode: StudioViewMode = studioViewModeRef.current;

    const applyStudioLayoutPositions = (mode: StudioViewMode) => {
      appliedStudioMode = mode;
      for (const actor of actors.values()) {
        const pose = getPoseForMode(actor.agentId, mode);
        if (!pose) continue;

        actor.deskRoot.position.set(pose.x, 0.065, pose.z);
        actor.deskRoot.rotation.y = pose.facingYaw;

        const seatOffsetX = -Math.sin(pose.facingYaw) * 0.42;
        const seatOffsetZ = -Math.cos(pose.facingYaw) * 0.42;
        const homeX = pose.x + seatOffsetX;
        const homeZ = pose.z + seatOffsetZ;

        const sideDirX = Math.cos(pose.facingYaw);
        const sideDirZ = -Math.sin(pose.facingYaw);
        const standX = pose.x + sideDirX * 0.96;
        const standZ = pose.z + sideDirZ * 0.96;

        actor.deskPos = { x: homeX, z: homeZ, yaw: pose.facingYaw };
        actor.standPos = { x: standX, z: standZ, yaw: pose.facingYaw };

        if (!actor.inScrum) {
          const nextPos = actor.visualState === 'AWAITING_APPROVAL' ? actor.standPos : actor.deskPos;
          actor.currentX = nextPos.x;
          actor.currentZ = nextPos.z;
          actor.currentYaw = nextPos.yaw;
          actor.targetX = nextPos.x;
          actor.targetZ = nextPos.z;
          actor.targetYaw = nextPos.yaw;
          actor.waypoints.length = 0;
          actor.root.position.set(nextPos.x, 0.065, nextPos.z);
          actor.root.quaternion.setFromAxisAngle(_upAxis, nextPos.yaw);
        }
      }
    };

    const syncActors = () => {
      const mode = studioViewModeRef.current;
      if (mode !== appliedStudioMode) {
        applyStudioLayoutPositions(mode);
      }

      const visible = visibleIdsRef.current;
      const selected = selectedIdRef.current;
      const hovered = hoveredIdRef.current;
      const delegated = delegatedAgentIdRef.current;
      const scrum = scrumStateRef.current;

      for (const p of presencesRef.current) {
        const actor = actors.get(p.agent.id);
        if (!actor) continue;

        const inStudioRoster = mode === 'all42' || CORE_HERO_10_SET.has(p.agent.id);
        const isVisible = inStudioRoster && visible.has(p.agent.id);
        actor.deskRoot.visible = inStudioRoster;
        actor.root.visible = isVisible;
        actor.hitProxy.visible = isVisible;
        actor.visualState = p.visualState;

        // Celebrate newly completed/verified tasks with a crisp 1-shot `Jump` animation
        const completedCount = countCompletedTasksForAgent(p.agent.id);
        if (completedCount > actor.lastCompletedTaskCount) {
          actor.lastCompletedTaskCount = completedCount;
          if (isVisible) {
            actor.rigInstance?.playOneShot('jump', 0.18);
          }
        } else if (completedCount < actor.lastCompletedTaskCount) {
          actor.lastCompletedTaskCount = completedCount;
        }

        const scrumSeat = scrum.active ? scrum.seats[p.agent.id] : undefined;
        const wasInScrum = actor.inScrum;
        actor.inScrum = Boolean(scrumSeat);

        let nextTargetX = actor.deskPos.x;
        let nextTargetZ = actor.deskPos.z;
        let nextTargetYaw = actor.deskPos.yaw;

        if (scrumSeat) {
          nextTargetX = scrumSeat.x;
          nextTargetZ = scrumSeat.z;
          nextTargetYaw = scrumSeat.facingYaw;
        } else if (p.visualState === 'AWAITING_APPROVAL') {
          // ASI09: Stand beside desk with pulsing overhead warm-amber halo ring & Wave clip
          nextTargetX = actor.standPos.x;
          nextTargetZ = actor.standPos.z;
          nextTargetYaw = actor.standPos.yaw;
        }

        const destChanged =
          Math.abs(nextTargetX - actor.targetX) > 0.05 ||
          Math.abs(nextTargetZ - actor.targetZ) > 0.05;

        if (destChanged || wasInScrum !== actor.inScrum) {
          actor.targetX = nextTargetX;
          actor.targetZ = nextTargetZ;
          actor.targetYaw = nextTargetYaw;
          if (actor.inScrum !== wasInScrum) {
            actor.waypoints = computeAisleWaypoints(
              actor.zoneId,
              { x: actor.currentX, z: actor.currentZ },
              { x: nextTargetX, z: nextTargetZ },
              actor.inScrum,
            );
          } else {
            actor.waypoints = [{ x: nextTargetX, z: nextTargetZ }];
          }
        }

        const isSelected = selected === p.agent.id;
        const isHovered = hovered === p.agent.id;
        const isDelegated = delegated === p.agent.id;
        const isVedPod = p.agent.id === 'ops-chief-of-staff';
        const isAwaiting = p.visualState === 'AWAITING_APPROVAL';
        const isActiveWork = p.visualState === 'WORKING' || isAwaiting || isDelegated;

        const statusHex = isDelegated
          ? '#D4A853'
          : isSelected
            ? '#38BDF8'
            : isAwaiting
              ? '#F59E0B'
              : isVedPod && p.visualState === 'IDLE'
                ? '#D4A853'
                : statusHexForState(p.visualState);
        const haloMat = actor.haloMesh.material as THREE.MeshBasicMaterial;
        haloMat.color.set(statusHex);
        haloMat.opacity =
          isDelegated || isSelected || isHovered || isActiveWork
            ? 0.92
            : isVedPod
              ? 0.62
              : nightStandbyActive
                ? 0.16
                : 0.3;

        // Truthful Status != Animation: Active pulse ring ONLY on real active/awaiting/delegated agents
        actor.pulseRingMesh.visible = isActiveWork || isSelected || isDelegated;
        const pulseMat = actor.pulseRingMesh.material as THREE.MeshBasicMaterial;
        pulseMat.color.set(statusHex);

        // Overhead warm-amber pulsing halo ring exclusively for WAITING_APPROVAL (ASI09)
        actor.approvalHaloMesh.visible = isAwaiting;

        // Live Desk Lamp Corner Emissive Glow (strictly capped <= 0.35 to eliminate white glare)
        if (isDelegated) {
          actor.lampGlowMat.color.set('#D4A853');
          actor.lampGlowMat.emissive.set('#D4A853');
          actor.lampGlowMat.emissiveIntensity = 0.35;
          actor.lampHaloMat.color.set('#D4A853');
          actor.lampHaloMat.opacity = 0.28;
        } else if (p.visualState === 'WORKING') {
          actor.lampGlowMat.color.set('#10B981');
          actor.lampGlowMat.emissive.set('#10B981');
          actor.lampGlowMat.emissiveIntensity = 0.34;
          actor.lampHaloMat.color.set('#10B981');
          actor.lampHaloMat.opacity = 0.26;
        } else if (isAwaiting) {
          actor.lampGlowMat.color.set('#F59E0B');
          actor.lampGlowMat.emissive.set('#F59E0B');
          actor.lampGlowMat.emissiveIntensity = 0.35;
          actor.lampHaloMat.color.set('#F59E0B');
          actor.lampHaloMat.opacity = 0.30;
        } else if (isVedPod) {
          // Ved stays softly illuminated inside the Executive Command Pod even in Night Standby
          actor.lampGlowMat.color.set('#D4A853');
          actor.lampGlowMat.emissive.set('#D4A853');
          actor.lampGlowMat.emissiveIntensity = nightStandbyActive ? 0.32 : 0.28;
          actor.lampHaloMat.color.set('#D4A853');
          actor.lampHaloMat.opacity = nightStandbyActive ? 0.24 : 0.20;
        } else {
          // Standby (dimmer during 20:00–09:00 IST Night Standby)
          actor.lampGlowMat.color.set('#334155');
          actor.lampGlowMat.emissive.set('#334155');
          actor.lampGlowMat.emissiveIntensity = nightStandbyActive ? 0.06 : 0.16;
          actor.lampHaloMat.color.set('#334155');
          actor.lampHaloMat.opacity = nightStandbyActive ? 0.04 : 0.10;
        }

        // Subtle Live-Status Monitor Glow (procedural fallback, capped <= 0.35)
        const screenMat = actor.monitorScreens[0].material as THREE.MeshStandardMaterial;
        if (isDelegated) {
          screenMat.emissive.set('#D4A853');
          screenMat.emissiveIntensity = 0.35;
        } else if (p.visualState === 'WORKING') {
          screenMat.emissive.set('#10B981');
          screenMat.emissiveIntensity = 0.32;
        } else if (isAwaiting) {
          screenMat.emissive.set('#F59E0B');
          screenMat.emissiveIntensity = 0.35;
        } else if (p.visualState === 'PAUSED' || p.visualState === 'QUARANTINED') {
          screenMat.emissive.set('#0b0e14');
          screenMat.emissiveIntensity = 0.05;
        } else {
          screenMat.emissive.set(isVedPod ? '#D4A853' : '#94a3b8');
          screenMat.emissiveIntensity = isVedPod ? 0.26 : nightStandbyActive ? 0.06 : 0.18;
        }

        // Visor glow reflects real status cleanly (procedural fallback)
        const visorMat = actor.visorMesh.material as THREE.MeshStandardMaterial;
        if (p.visualState === 'PAUSED' || p.visualState === 'QUARANTINED') {
          visorMat.emissive.set('#334155');
          visorMat.emissiveIntensity = 0.10;
        } else if (isActiveWork || isDelegated) {
          visorMat.emissive.set(statusHex);
          visorMat.emissiveIntensity = 0.35;
        } else {
          visorMat.emissive.set(isVedPod ? '#D4A853' : '#94a3b8');
          visorMat.emissiveIntensity = 0.22;
        }

        const shouldExpand = isActiveWork || isSelected || isHovered || isDelegated;
        actor.isExpandedBadge = shouldExpand;

        const nextKey = shouldExpand
          ? `E|${p.shortName}|${p.roleTag}|${p.visualState}|${p.bubbleText}|${actor.inScrum}|${isSelected}`
          : `C|${p.shortName}|${p.visualState}`;

        if (actor.badgeKey !== nextKey) {
          actor.badgeKey = nextKey;
          const spriteMat = actor.badgeSprite.material as THREE.SpriteMaterial;
          const oldMap = spriteMat.map;
          const newTex = shouldExpand
            ? createExpandedBadgeTexture(
                p.shortName,
                p.roleTag,
                p.visualState,
                p.bubbleText,
                actor.inScrum,
                isSelected,
                maxAnisotropy,
              )
            : createCompactNameTexture(p.shortName, p.visualState, maxAnisotropy);
          textures.push(newTex);
          spriteMat.map = newTex;
          spriteMat.needsUpdate = true;
          if (oldMap) oldMap.dispose();

          const staggerY = (actor.actorIndex % 3) * 0.05;
          actor.badgeSprite.position.set(0, shouldExpand ? 2.02 : 1.65 + staggerY, 0);
          actor.badgeSprite.scale.set(
            shouldExpand ? 2.18 : 1.12,
            shouldExpand ? 0.8 : 0.28,
            1,
          );
        }
      }
    };

    syncActorsRef.current = syncActors;
    syncActors();

    // === CAMERA GLIDE CONTROLS (Presets, Hero 10 <-> All 42 Framing, Department Focus & Auto-Tour) ===
    let cameraAnimating = false;

    const flyCameraTo = (
      pos: [number, number, number],
      target: [number, number, number],
    ) => {
      _camPosTarget.set(pos[0], pos[1], pos[2]);
      _camLookTarget.set(target[0], target[1], target[2]);
      cameraAnimating = true;
    };

    syncStudioModeRef.current = (mode: StudioViewMode, glideCamera: boolean) => {
      studioViewModeRef.current = mode;
      applyStudioLayoutPositions(mode);
      syncActors();
      if (glideCamera) {
        const cfg = mode === 'hero10' ? HERO_10_CAMERA_PRESET : CAMERA_PRESETS.isometric;
        flyCameraTo(cfg.pos, cfg.target);
      }
    };

    triggerWaveForAgentRef.current = (agentId: string) => {
      const actor = actors.get(agentId);
      if (actor?.root.visible) {
        actor.rigInstance?.playOneShot('wave', 0.2);
      }
    };

    triggerPresetRef.current = (preset: CameraPresetId) => {
      if (preset === 'isometric' && studioViewModeRef.current === 'hero10') {
        flyCameraTo(HERO_10_CAMERA_PRESET.pos, HERO_10_CAMERA_PRESET.target);
        return;
      }
      const cfg = CAMERA_PRESETS[preset];
      flyCameraTo(cfg.pos, cfg.target);
    };

    triggerZoneFocusRef.current = (zoneId: OfficeZoneId) => {
      const cfg = ZONE_CAMERA_PRESETS_3D[zoneId];
      if (cfg) flyCameraTo(cfg.pos, cfg.target);
    };

    triggerAgentFocusRef.current = (agentId: string) => {
      const actor = actors.get(agentId);
      if (!actor) return;
      const yaw = actor.targetYaw;
      // Position camera cleanly in front & elevated above the agent's curved workstation
      const frontDist = 5.4;
      const sideOffset = 2.6;
      const camX = actor.targetX + Math.sin(yaw) * frontDist + Math.cos(yaw) * sideOffset;
      const camZ = actor.targetZ + Math.cos(yaw) * frontDist - Math.sin(yaw) * sideOffset;
      flyCameraTo([camX, 5.2, camZ], [actor.targetX, 1.05, actor.targetZ]);
    };

    const handleControlStart = () => {
      cameraAnimating = false;
      if (autoTourRef.current) {
        setAutoTour(false);
      }
    };
    controls.addEventListener('start', handleControlStart);

    // === RAYCASTING FOR 3D TAP & HOVER ===
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    let lastHoverTime = 0;

    const getHitAgent = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const first = hits.find((h) => h.object.visible);
      if (!first) return null;
      return {
        agentId: String(first.object.userData.agentId ?? ''),
        agentName: String(first.object.userData.agentName ?? ''),
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (dx * dx + dy * dy > 64) return;
      const hit = getHitAgent(e.clientX, e.clientY);
      if (hit?.agentId) {
        actors.get(hit.agentId)?.rigInstance?.playOneShot('wave', 0.2);
        onSelectRef.current(hit.agentId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;
      const hit = getHitAgent(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      const nextId = hit?.agentId ?? null;
      if (hoveredIdRef.current !== nextId) {
        hoveredIdRef.current = nextId;
        syncActors();
      }
      setHoveredName((prev) => {
        const next = hit?.agentName ?? null;
        return prev === next ? prev : next;
      });
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // === GRACEFUL WEBGL CONTEXT LOSS & RECOVERY ===
    let isContextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      setContextLost(true);
    };
    const onContextRestored = () => {
      isContextLost = false;
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (composer && bloomPass) {
        composer.setSize(w, h);
        bloomPass.resolution.set(w, h);
      }
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // === VISIBILITY-AWARE & SOFTWARE-WEBGL-SAFE ANIMATION LOOP ===
    let disposed = false;
    let frameId = 0;
    let pausedByHidden = typeof document !== 'undefined' && document.hidden;
    const startMs = performance.now();
    let prevMs = startMs;
    let tourAngle = Math.atan2(camera.position.z, camera.position.x);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || pausedByHidden) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const scheduleNext = () => {
      if (disposed || pausedByHidden) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      if (disposed || pausedByHidden) return;
      if (isContextLost) {
        scheduleNext();
        return;
      }

      const nowMs = performance.now();
      const dt = Math.min((nowMs - prevMs) / 1000, 0.05);
      prevMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      const motionScale = reducedMotion ? 0 : 1;

      // Smooth Camera Glide OR Optional User-Triggered Auto-Tour
      if (cameraAnimating) {
        const dampRate = reducedMotion ? 100 : 5.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, dampRate, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, dampRate, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, dampRate, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camLookTarget.x, dampRate, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camLookTarget.y, dampRate, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camLookTarget.z, dampRate, dt);
        if (
          camera.position.distanceToSquared(_camPosTarget) < 0.015 &&
          controls.target.distanceToSquared(_camLookTarget) < 0.015
        ) {
          cameraAnimating = false;
        }
      } else if (autoTourRef.current && !reducedMotion) {
        tourAngle += dt * 0.14;
        const radius = studioViewModeRef.current === 'hero10' ? 19.5 : 26.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          Math.cos(tourAngle) * radius,
          2.2,
          dt,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          Math.sin(tourAngle) * radius,
          2.2,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          (studioViewModeRef.current === 'hero10' ? 12.6 : 16.8) + Math.sin(tourAngle * 2) * 1.4,
          2.0,
          dt,
        );
        controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 2.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, 0.9, 2.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, 0.3, 2.5, dt);
      }

      // === NIGHT STANDBY LIGHTING TRANSITION (20:00–09:00 IST, calibrated for zero glare) ===
      if (Math.floor(elapsed) % 5 === 0 && elapsed > 0.2) {
        const nextNight = isIstNightStandby();
        if (nextNight !== nightStandbyActive) {
          nightStandbyActive = nextNight;
          syncActors();
        }
      }
      const nightFactor = nightStandbyActive ? 1 : 0;
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        nightFactor ? 0.30 : 0.68,
        2.0,
        dt,
      );
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        nightFactor ? 0.55 : 1.25,
        2.0,
        dt,
      );
      warmWestLight.intensity = THREE.MathUtils.damp(
        warmWestLight.intensity,
        nightFactor ? 0.30 : 0.82,
        2.0,
        dt,
      );
      warmEastLight.intensity = THREE.MathUtils.damp(
        warmEastLight.intensity,
        nightFactor ? 0.30 : 0.82,
        2.0,
        dt,
      );
      warmCoveMat.emissiveIntensity = THREE.MathUtils.damp(
        warmCoveMat.emissiveIntensity,
        nightFactor ? 0.18 : 0.32,
        2.0,
        dt,
      );
      // Central Executive & Ved Command Pod stays warmly lit during Night Standby
      vedPodLight.intensity = THREE.MathUtils.damp(
        vedPodLight.intensity,
        nightFactor ? 1.55 : 1.05,
        2.0,
        dt,
      );
      warRoom.brassHaloMat.emissiveIntensity = THREE.MathUtils.damp(
        warRoom.brassHaloMat.emissiveIntensity,
        nightFactor ? 0.62 : 0.42,
        2.0,
        dt,
      );
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(nightFactor ? _nightBgColor : _dayBgColor, Math.min(1, dt * 2.0));
      }

      // === CENTRAL CIRCULAR GLASS POD & HOLOGRAPHIC CORE ANIMATION ===
      const scrumOn = scrumStateRef.current.active;
      warRoom.globeMesh.rotation.y += dt * (scrumOn ? 0.55 : 0.28) * motionScale;
      warRoom.orbitRingA.rotation.z += dt * 0.65 * motionScale;
      warRoom.orbitRingB.rotation.z -= dt * 0.5 * motionScale;
      warRoom.holoArcGroup.rotation.y -= dt * 0.24 * motionScale;
      const holoHover = Math.sin(elapsed * 2.1) * 0.055 * motionScale;
      warRoom.globeMesh.position.y = 2.02 + holoHover;
      warRoom.innerCoreMesh.position.y = 2.02 + holoHover;
      warRoom.orbitRingA.position.y = 2.02 + holoHover;
      warRoom.orbitRingB.position.y = 2.02 + holoHover;
      warRoom.holoCenterMat.emissiveIntensity = scrumOn
        ? 0.68 + Math.sin(elapsed * 3.2) * 0.14 * motionScale
        : 0.52 + Math.sin(elapsed * 1.8) * 0.08 * motionScale;
      warRoom.holoPointLight.intensity = scrumOn ? 1.6 : nightFactor ? 1.3 : 1.15;

      // === SOC / OPS SERVER CABINET BLINKING LEDS ===
      for (let i = 0; i < socRacks.blinkLeds.length; i += 1) {
        const led = socRacks.blinkLeds[i];
        const wave = Math.sin(elapsed * led.speed + led.phase);
        led.material.emissiveIntensity =
          reducedMotion
            ? Math.min(led.baseIntensity, 0.35)
            : wave > -0.1
              ? Math.min(led.baseIntensity + wave * 0.25, 0.65)
              : 0.15;
      }

      // === RIGGED SKELETAL AGENTS (7 Clips via AnimationMixer, Waypoint Walking & Live Behaviors) ===
      let idx = 0;
      const activeDelegatedId = delegatedAgentIdRef.current;
      for (const actor of actors.values()) {
        idx += 1;
        if (!actor.root.visible) continue;

        // Resolve active waypoint (aisle exit -> pod entrance -> final target)
        const activeWp = actor.waypoints.length > 0 ? actor.waypoints[0] : null;
        const stepTargetX = activeWp ? activeWp.x : actor.targetX;
        const stepTargetZ = activeWp ? activeWp.z : actor.targetZ;
        const dx = stepTargetX - actor.currentX;
        const dz = stepTargetZ - actor.currentZ;
        const dist = Math.hypot(dx, dz);
        const isUrgentDispatch =
          activeDelegatedId === actor.agentId || actor.visualState === 'AWAITING_APPROVAL';

        if (dist > 0.08) {
          // Collision-free aisle walking/running with Cartoon walk / Cartoon run skeletal clips
          const walkSpeed = reducedMotion ? 40 : isUrgentDispatch ? 4.4 : 3.2;
          const stepLen = Math.min(dist, walkSpeed * dt);
          actor.currentX += (dx / dist) * stepLen;
          actor.currentZ += (dz / dist) * stepLen;

          if (dist - stepLen <= 0.12 && actor.waypoints.length > 1) {
            actor.waypoints.shift();
          }

          const walkYaw = Math.atan2(dx, dz);
          actor.currentYaw +=
            shortestAngleDelta(actor.currentYaw, walkYaw) * Math.min(1, dt * 10);
          _targetQuat.setFromAxisAngle(_upAxis, actor.currentYaw);
          actor.root.quaternion.slerp(_targetQuat, Math.min(1, dt * 10));

          if (actor.hasGlbMascot && actor.rigInstance) {
            actor.rigInstance.playLoop(isUrgentDispatch ? 'cartoonRun' : 'cartoonWalk', 0.25);
            actor.mascotRig.position.set(0, 0, 0);
            actor.mascotRig.rotation.set(0, 0, 0);
            actor.mascotRig.scale.set(1, 1, 1);
          } else {
            const stridePhase = elapsed * 10.5 + idx;
            actor.mascotRig.position.y = Math.abs(Math.sin(stridePhase)) * 0.072 * motionScale;
            actor.mascotRig.rotation.z = Math.sin(stridePhase) * 0.085 * motionScale;
            actor.mascotRig.rotation.x = 0.075 * motionScale;
            actor.mascotRig.rotation.y = 0;
            actor.mascotRig.scale.set(1, 1, 1);

            const stride = Math.sin(stridePhase) * 0.42 * motionScale;
            actor.leftLeg.rotation.x = stride;
            actor.rightLeg.rotation.x = -stride;
            actor.leftArmPivot.rotation.x = -stride * 0.78;
            actor.rightArmPivot.rotation.x = stride * 0.78;
            actor.leftForearmPivot.rotation.x = -0.35;
            actor.rightForearmPivot.rotation.x = -0.35;
          }
        } else {
          if (actor.waypoints.length > 1) {
            actor.waypoints.shift();
          } else {
            actor.waypoints.length = 0;
            actor.currentX = actor.targetX;
            actor.currentZ = actor.targetZ;
          }

          actor.currentYaw +=
            shortestAngleDelta(actor.currentYaw, actor.targetYaw) * Math.min(1, dt * 7);
          _targetQuat.setFromAxisAngle(_upAxis, actor.currentYaw);
          actor.root.quaternion.slerp(_targetQuat, Math.min(1, dt * 8));

          if (actor.hasGlbMascot && actor.rigInstance) {
            actor.mascotRig.position.set(0, 0, 0);
            actor.mascotRig.rotation.set(0, 0, 0);
            actor.mascotRig.scale.set(1, 1, 1);

            if (actor.visualState === 'AWAITING_APPROVAL') {
              actor.rigInstance.playLoop('wave', 0.25);
              // Animate overhead warm-amber ASI09 attention ring
              const ringPulse = 1 + Math.sin(elapsed * 4.8 + idx) * 0.14 * motionScale;
              actor.approvalHaloMesh.scale.set(ringPulse, ringPulse, 1);
              actor.approvalHaloMesh.position.y = 1.48 + Math.sin(elapsed * 3.4 + idx) * 0.045 * motionScale;
              actor.approvalHaloMesh.rotation.z += dt * 1.4 * motionScale;

              const pulseT = (elapsed * 1.4 + idx * 0.21) % 1;
              const s = 0.95 + pulseT * 0.52;
              actor.pulseRingMesh.scale.set(s, s, 1);
              (actor.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity =
                (1 - pulseT) * 0.95;
            } else {
              actor.rigInstance.playLoop('idle', 0.25);
              if (actor.visualState === 'WORKING') {
                const pulseT = (elapsed * 1.15 + idx * 0.17) % 1;
                const s = 0.92 + pulseT * 0.42;
                actor.pulseRingMesh.scale.set(s, s, 1);
                (actor.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity =
                  (1 - pulseT) * 0.85;
              }
            }
          } else {
            actor.leftLeg.rotation.x = THREE.MathUtils.damp(actor.leftLeg.rotation.x, -0.58, 8, dt);
            actor.rightLeg.rotation.x = THREE.MathUtils.damp(actor.rightLeg.rotation.x, -0.58, 8, dt);

            if (actor.inScrum) {
              const talkBob = Math.abs(Math.sin(elapsed * 4.4 + idx * 1.1)) * 0.036 * motionScale;
              actor.mascotRig.position.y = talkBob;
              actor.mascotRig.rotation.y = Math.sin(elapsed * 1.9 + idx * 0.9) * 0.14 * motionScale;
              actor.mascotRig.rotation.z = Math.sin(elapsed * 2.6 + idx) * 0.045 * motionScale;
              actor.mascotRig.rotation.x = THREE.MathUtils.damp(actor.mascotRig.rotation.x, 0.03 * motionScale, 8, dt);
              actor.mascotRig.scale.set(1, 1 + talkBob * 0.35, 1);
            } else if (actor.visualState === 'WORKING') {
              const typeBounce = Math.sin(elapsed * 10.2 + idx * 1.4) * 0.016 * motionScale;
              const headSway = Math.sin(elapsed * 1.7 + idx) * 0.065 * motionScale;
              actor.mascotRig.position.y = 0.02 + Math.abs(typeBounce);
              actor.mascotRig.rotation.z = headSway * 0.7;
              actor.mascotRig.rotation.y = Math.sin(elapsed * 1.3 + idx * 0.8) * 0.09 * motionScale;
              actor.mascotRig.rotation.x = 0.055 * motionScale + typeBounce * 0.8;
              actor.mascotRig.scale.set(1, 1 + typeBounce * 0.6, 1);

              const typeWave = Math.sin(elapsed * 11.5 + idx * 1.4) * motionScale;
              actor.leftArmPivot.rotation.x = THREE.MathUtils.damp(actor.leftArmPivot.rotation.x, -0.68, 8, dt);
              actor.rightArmPivot.rotation.x = THREE.MathUtils.damp(actor.rightArmPivot.rotation.x, -0.68, 8, dt);
              actor.leftForearmPivot.rotation.x = -0.62 + typeWave * 0.16;
              actor.rightForearmPivot.rotation.x = -0.62 - typeWave * 0.16;
              actor.headGroup.rotation.y = Math.sin(elapsed * 1.4 + idx) * 0.14 * motionScale;

              const pulseT = (elapsed * 1.15 + idx * 0.17) % 1;
              const s = 0.92 + pulseT * 0.42;
              actor.pulseRingMesh.scale.set(s, s, 1);
              (actor.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity =
                (1 - pulseT) * 0.85;
            } else if (actor.visualState === 'AWAITING_APPROVAL') {
              const alertHop = Math.abs(Math.sin(elapsed * 4.2 + idx)) * 0.055 * motionScale;
              actor.mascotRig.position.y = alertHop;
              actor.mascotRig.rotation.z = Math.sin(elapsed * 3.1 + idx) * 0.075 * motionScale;
              actor.mascotRig.rotation.y = Math.sin(elapsed * 2.1 + idx) * 0.16 * motionScale;
              actor.mascotRig.rotation.x = THREE.MathUtils.damp(actor.mascotRig.rotation.x, 0, 8, dt);
              actor.mascotRig.scale.set(1, 1, 1);

              const ringPulse = 1 + Math.sin(elapsed * 4.8 + idx) * 0.14 * motionScale;
              actor.approvalHaloMesh.scale.set(ringPulse, ringPulse, 1);
              actor.approvalHaloMesh.position.y = 1.48 + Math.sin(elapsed * 3.4 + idx) * 0.045 * motionScale;
              actor.approvalHaloMesh.rotation.z += dt * 1.4 * motionScale;

              actor.leftArmPivot.rotation.x = THREE.MathUtils.damp(actor.leftArmPivot.rotation.x, -0.35, 6, dt);
              actor.rightArmPivot.rotation.x = THREE.MathUtils.damp(
                actor.rightArmPivot.rotation.x,
                -1.75 + Math.sin(elapsed * 6 + idx) * 0.18 * motionScale,
                8,
                dt,
              );
              actor.leftForearmPivot.rotation.x = -0.45;
              actor.rightForearmPivot.rotation.x = -0.35;
              actor.headGroup.rotation.y = Math.sin(elapsed * 2.2 + idx) * 0.18 * motionScale;

              const pulseT = (elapsed * 1.4 + idx * 0.21) % 1;
              const s = 0.95 + pulseT * 0.52;
              actor.pulseRingMesh.scale.set(s, s, 1);
              (actor.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity =
                (1 - pulseT) * 0.95;
            } else if (actor.visualState === 'IDLE') {
              const breath = Math.sin(elapsed * 1.65 + idx * 0.65) * motionScale;
              actor.mascotRig.position.y = 0.008 * breath;
              actor.mascotRig.rotation.z = THREE.MathUtils.damp(actor.mascotRig.rotation.z, breath * 0.018, 6, dt);
              actor.mascotRig.rotation.y = THREE.MathUtils.damp(actor.mascotRig.rotation.y, 0, 5, dt);
              actor.mascotRig.rotation.x = THREE.MathUtils.damp(actor.mascotRig.rotation.x, 0, 5, dt);
              actor.mascotRig.scale.set(1, 1 + breath * 0.012, 1);

              actor.leftArmPivot.rotation.x = THREE.MathUtils.damp(actor.leftArmPivot.rotation.x, -0.34, 6, dt);
              actor.rightArmPivot.rotation.x = THREE.MathUtils.damp(actor.rightArmPivot.rotation.x, -0.34, 6, dt);
              actor.leftForearmPivot.rotation.x = THREE.MathUtils.damp(actor.leftForearmPivot.rotation.x, -0.52, 6, dt);
              actor.rightForearmPivot.rotation.x = THREE.MathUtils.damp(actor.rightForearmPivot.rotation.x, -0.52, 6, dt);
              actor.headGroup.rotation.y = THREE.MathUtils.damp(actor.headGroup.rotation.y, 0, 5, dt);
            } else {
              actor.mascotRig.position.y = 0;
              actor.mascotRig.rotation.set(0, 0, 0);
              actor.mascotRig.scale.set(1, 1, 1);
              actor.leftArmPivot.rotation.x = THREE.MathUtils.damp(actor.leftArmPivot.rotation.x, -0.1, 6, dt);
              actor.rightArmPivot.rotation.x = THREE.MathUtils.damp(actor.rightArmPivot.rotation.x, -0.1, 6, dt);
              actor.leftForearmPivot.rotation.x = THREE.MathUtils.damp(actor.leftForearmPivot.rotation.x, -0.15, 6, dt);
              actor.rightForearmPivot.rotation.x = THREE.MathUtils.damp(actor.rightForearmPivot.rotation.x, -0.15, 6, dt);
              actor.headGroup.rotation.y = 0;
            }
          }
        }

        // Advance independent skeletal AnimationMixer for every visible active/idle agent (delta <= 0.05 clamped)
        if (
          actor.rigInstance &&
          !reducedMotion &&
          actor.visualState !== 'PAUSED' &&
          actor.visualState !== 'QUARANTINED'
        ) {
          actor.rigInstance.update(dt);
        }

        actor.root.position.set(actor.currentX, 0.065, actor.currentZ);

        // Zero Cluttered Floating Text Labels:
        // Show crisp architectural tooltips ONLY on hover/tap or for actively working /
        // awaiting-approval / delegated / selected agents — idle desks stay cleanly unobstructed.
        const badgeMat = actor.badgeSprite.material as THREE.SpriteMaterial;
        if (actor.isExpandedBadge) {
          actor.badgeSprite.visible = true;
          badgeMat.opacity = 1;
        } else {
          actor.badgeSprite.visible = false;
        }
      }

      controls.update();

      // Use Selective Bloom Composer in Ultra mode on GPU; direct render on Balanced or Software WebGL
      if (composer && bloomPass && graphicsModeRef.current === 'ultra' && !isSoftwareGl) {
        bloomPass.enabled = true;
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      scheduleNext();
    };

    const onVisibilityChange = () => {
      pausedByHidden = document.hidden;
      if (pausedByHidden) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      } else if (!disposed) {
        prevMs = performance.now();
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    tick();

    return () => {
      disposed = true;
      glbAbortController.abort();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      for (const actor of actors.values()) {
        actor.rigInstance?.dispose();
      }
      composer?.dispose();
      loadedGlbPack?.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync real-time Ved delegated agent highlight into 3D scene without remounting WebGL
  useEffect(() => {
    delegatedAgentIdRef.current = delegatedAgentId;
    syncActorsRef.current?.();
  }, [delegatedAgentId]);

  // Keyboard shortcut H to toggle bottom camera dock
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

  // Graceful Automatic Recoverable 2D Office Fallback when WebGL unavailable or context lost
  if (webglError || contextLost) {
    return (
      <div
        data-testid="webgl-fallback-panel"
        className={`flex flex-col items-center justify-center gap-3 bg-[#070b14] p-8 text-center ${
          fullScreen ? 'h-dvh w-screen' : 'rounded-xl border border-slate-800'
        }`}
      >
        <p className="font-display text-base font-semibold text-slate-100">
          {contextLost
            ? '3D Graphics Context Interrupted'
            : '3D WebGL Viewport Unavailable'}
        </p>
        <p className="max-w-md text-xs text-slate-400">
          {contextLost
            ? 'Your device temporarily paused WebGL acceleration. Switch to the interactive 2D Office view without losing any workspace data.'
            : webglError}
        </p>
        <button
          type="button"
          onClick={onFallbackTo2D}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <MapIcon className="h-4 w-4" />
          <span>Open 2D Office Fallback</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="virtual-office-3d"
      data-scrum-active={scrumState.active ? 'true' : 'false'}
      data-fullscreen={fullScreen ? 'true' : 'false'}
      data-graphics={graphicsMode}
      data-autotour={autoTour ? 'true' : 'false'}
      data-studio-mode={studioViewMode}
      className={
        fullScreen
          ? 'relative h-dvh w-screen overflow-hidden bg-[#05070A]'
          : 'w-full overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#05070A]'
      }
    >
      {/* Relative Canvas Stage */}
      <div className={fullScreen ? 'relative h-full w-full' : 'relative w-full'}>
        <div
          ref={mountRef}
          className={
            fullScreen
              ? 'h-full w-full'
              : 'h-[480px] w-full sm:h-[560px] lg:h-[640px]'
          }
          aria-label={`Interactive 3D Virtual Company Office with ${presences.length} Agents and Executive Conference Table`}
        />

        {/* Embedded mode context strip (hidden in fullScreen where HqCommandBar renders top HUD) */}
        {!fullScreen && (
          <div className="arch-glass pointer-events-none absolute left-3 top-3 z-10 flex max-w-[calc(100%-24px)] flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[10px] px-3 py-1.5 text-[11px] text-[#8B95A7]">
            <span className="font-semibold text-[#F4F6FA]">3D Virtual HQ</span>
            <span aria-hidden="true" className="text-[#556072]">·</span>
            <span className="font-mono tabular-nums text-[#8B95A7]">
              {scrumState.active
                ? `${scrumState.reason} (${scrumState.participantIds.length} at table)`
                : studioViewMode === 'hero10'
                  ? `Hero 10 Studio (${presences.length} active in SQLite) · Drag to orbit`
                  : `${presences.length} specialists · Drag to orbit · Tap any desk`}
            </span>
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

        {/* Sleek Single-Row Bottom Zone Dock (Obsidian Architectural Glass, clear of Ved launcher) */}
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
              aria-label="Expand 3D camera controls"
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
              {/* Compact Hero 10 | All 42 Studio View Toggle */}
              <div
                role="group"
                aria-label="3D Studio Roster Mode"
                className="inline-flex shrink-0 items-center rounded-[8px] bg-white/[0.04] p-0.5 ring-1 ring-white/[0.08]"
              >
                <button
                  type="button"
                  data-testid="studio-mode-hero10"
                  aria-pressed={studioViewMode === 'hero10'}
                  onClick={() => {
                    setAutoTour(false);
                    setActivePreset('isometric');
                    setStudioViewMode('hero10');
                    syncStudioModeRef.current?.('hero10', true);
                  }}
                  className={`min-h-[30px] rounded-[6px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                    studioViewMode === 'hero10'
                      ? 'bg-[#D4A853]/20 text-[#F4F6FA] ring-1 ring-[#D4A853]/50'
                      : 'text-[#8B95A7] hover:text-[#F4F6FA]'
                  }`}
                >
                  Hero 10
                </button>
                <button
                  type="button"
                  data-testid="studio-mode-all42"
                  aria-pressed={studioViewMode === 'all42'}
                  onClick={() => {
                    setAutoTour(false);
                    setActivePreset('isometric');
                    setStudioViewMode('all42');
                    syncStudioModeRef.current?.('all42', true);
                  }}
                  className={`min-h-[30px] rounded-[6px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                    studioViewMode === 'all42'
                      ? 'bg-white/[0.12] text-[#F4F6FA] ring-1 ring-[#38BDF8]/45'
                      : 'text-[#8B95A7] hover:text-[#F4F6FA]'
                  }`}
                >
                  All 42
                </button>
              </div>

              <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-white/[0.08]" />

              {/* Primary Architectural Zone Presets: HQ · Scrum · Sales · Studio · SOC */}
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => {
                const isActive = activePreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setAutoTour(false);
                      setActivePreset(id);
                      triggerPresetRef.current?.(id);
                    }}
                    className={`min-h-[34px] shrink-0 rounded-[8px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:px-3 ${
                      isActive
                        ? 'bg-white/[0.11] text-[#F4F6FA] ring-1 ring-[#38BDF8]/45'
                        : 'text-[#8B95A7] hover:bg-white/[0.06] hover:text-[#F4F6FA]'
                    }`}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                );
              })}

              <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-white/[0.08]" />

              {/* Gather at Executive Conference Table */}
              <button
                type="button"
                onClick={() => setManualScrum((v) => !v)}
                aria-pressed={manualScrum}
                title={manualScrum ? 'Return specialists to desks' : 'Gather team at Executive Table'}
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
                  setAutoTour(false);
                  setActivePreset('isometric');
                  triggerPresetRef.current?.('isometric');
                }}
                aria-label="Reset 3D camera view"
                title="Reset Cam"
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-[#8B95A7] whitespace-nowrap hover:bg-white/[0.06] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Reset Cam</span>
              </button>

              {/* Optional Auto-Tour (desktop) */}
              <button
                type="button"
                onClick={() => setAutoTour((v) => !v)}
                aria-pressed={autoTour}
                aria-label={autoTour ? 'Stop camera auto-tour' : 'Start camera auto-tour'}
                title={autoTour ? 'Stop Orbit' : 'Gentle Orbit'}
                className={`hidden min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-[8px] focus-visible:outline-2 focus-visible:outline-[#38BDF8] md:inline-flex ${
                  autoTour
                    ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/35'
                    : 'text-[#556072] hover:bg-white/[0.06] hover:text-[#F4F6FA]'
                }`}
              >
                {autoTour ? (
                  <Square className="h-3 w-3 shrink-0" />
                ) : (
                  <Play className="h-3 w-3 shrink-0" />
                )}
              </button>

              {/* Collapse Dock */}
              <button
                type="button"
                onClick={() => setDockCollapsed(true)}
                aria-expanded={true}
                aria-label="Collapse 3D camera controls"
                title="Hide Dock (H)"
                className="inline-flex min-h-[34px] min-w-[32px] shrink-0 items-center justify-center rounded-[8px] text-[#556072] hover:bg-white/[0.06] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Ved (वेद) 24/7 Live Voice Chief-of-Staff Floating Orb */}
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
            setAutoTour(false);
            triggerAgentFocusRef.current?.(agentId);
          }}
        />

        {/* Ved Proactive Incoming Call Overlay */}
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
          <span>Tap any 3D specialist workstation to inspect status, SOP & authorized controls.</span>
          <span className="font-mono text-[#556072]">
            Emerald Active · Gold Approval · Slate Standby · Red Critical
          </span>
        </div>
      )}
    </div>
  );
}
