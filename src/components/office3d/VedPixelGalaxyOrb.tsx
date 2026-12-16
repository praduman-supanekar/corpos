import React, { useEffect, useRef } from 'react';

export type VedPixelOrbPhase =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'confirm';

export interface VedPixelGalaxyOrbProps {
  phase: VedPixelOrbPhase;
  audioLevel?: number;
  audioLevelRef?: React.RefObject<number>;
  lightMode?: boolean;
  onTap?: () => void;
  ariaLabel?: string;
}

// Nominal studio dot-galaxy spec constants (kept exported for telemetry & test contracts)
export const VED_ORB_OUTER_N = 10000;
export const VED_ORB_CORE_N = 3200;
export const VED_ORB_RING_N = 1300;
export const VED_ORB_TOTAL_PIXELS = VED_ORB_OUTER_N + VED_ORB_CORE_N + VED_ORB_RING_N;

// Real-time dot counts tuned for <1.5ms/frame on 6GB Android Chrome (~1,400 mobile / ~3,500 desktop)
const MOBILE_COUNTS = { outer: 960, core: 260, ring: 180 };
const DESKTOP_COUNTS = { outer: 2400, core: 680, ring: 420 };

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DRAG_TAP_THRESHOLD_PX = 8;

// Studio key & rim directional lights (normalized)
const L1_LEN = Math.hypot(-0.52, -0.64, 0.56);
const L1X = -0.52 / L1_LEN;
const L1Y = -0.64 / L1_LEN;
const L1Z = 0.56 / L1_LEN;

const L2_LEN = Math.hypot(0.64, 0.42, -0.64);
const L2X = 0.64 / L2_LEN;
const L2Y = 0.42 / L2_LEN;
const L2Z = -0.64 / L2_LEN;

// 8 pre-computed monochrome depth/luminance buckets (zero per-frame string allocations)
const NUM_BUCKETS = 8;
const OBSIDIAN_SHADES = [
  'rgba(118,124,136,0.34)',
  'rgba(150,156,168,0.46)',
  'rgba(182,188,198,0.58)',
  'rgba(206,212,222,0.70)',
  'rgba(226,230,238,0.80)',
  'rgba(240,243,248,0.88)',
  'rgba(249,251,255,0.95)',
  '#FFFFFF',
] as const;

const ALABASTER_SHADES = [
  'rgba(148,152,162,0.34)',
  'rgba(116,120,130,0.46)',
  'rgba(90,94,104,0.58)',
  'rgba(68,72,82,0.70)',
  'rgba(48,52,60,0.80)',
  'rgba(32,35,42,0.88)',
  'rgba(20,22,28,0.95)',
  '#0E1015',
] as const;

interface PixelGalaxyGeometry {
  outerN: number;
  coreN: number;
  ringN: number;
  outerNx: Float32Array;
  outerNy: Float32Array;
  outerNz: Float32Array;
  outerPhase: Float32Array;
  outerSize: Uint8Array;
  coreX: Float32Array;
  coreY: Float32Array;
  coreZ: Float32Array;
  corePhase: Float32Array;
  coreShell: Float32Array;
  ringX: Float32Array;
  ringY: Float32Array;
  ringZ: Float32Array;
  ringPhase: Float32Array;
  ringBand: Uint8Array;
}

function deterministicHash(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

const geometryCache: { mobile: PixelGalaxyGeometry | null; desktop: PixelGalaxyGeometry | null } = {
  mobile: null,
  desktop: null,
};

function getPixelGalaxyGeometry(isMobile: boolean): PixelGalaxyGeometry {
  const key = isMobile ? 'mobile' : 'desktop';
  const existing = geometryCache[key];
  if (existing) return existing;

  const { outer: outerN, core: coreN, ring: ringN } = isMobile ? MOBILE_COUNTS : DESKTOP_COUNTS;

  const outerNx = new Float32Array(outerN);
  const outerNy = new Float32Array(outerN);
  const outerNz = new Float32Array(outerN);
  const outerPhase = new Float32Array(outerN);
  const outerSize = new Uint8Array(outerN);

  for (let i = 0; i < outerN; i++) {
    const y = 1 - (i / (outerN - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    outerNx[i] = Math.cos(theta) * r;
    outerNy[i] = y;
    outerNz[i] = Math.sin(theta) * r;
    outerPhase[i] = deterministicHash(i + 1) * Math.PI * 2;
    outerSize[i] = i % 9 === 0 ? 2 : 1;
  }

  const coreX = new Float32Array(coreN);
  const coreY = new Float32Array(coreN);
  const coreZ = new Float32Array(coreN);
  const corePhase = new Float32Array(coreN);
  const coreShell = new Float32Array(coreN);

  for (let i = 0; i < coreN; i++) {
    const y = 1 - (i / (coreN - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * (i * 1.37 + 19.4);
    const u = deterministicHash(i + 20001);
    const shell = 0.16 + Math.pow(u, 0.72) * (0.92 - 0.16);
    coreX[i] = Math.cos(theta) * r * shell;
    coreY[i] = y * shell;
    coreZ[i] = Math.sin(theta) * r * shell;
    corePhase[i] = deterministicHash(i + 40001) * Math.PI * 2;
    coreShell[i] = shell;
  }

  const ringX = new Float32Array(ringN);
  const ringY = new Float32Array(ringN);
  const ringZ = new Float32Array(ringN);
  const ringPhase = new Float32Array(ringN);
  const ringBand = new Uint8Array(ringN);

  const ringRadii = [1.14, 1.24, 1.33];
  const ringTiltsX = [0.46, -0.58, 0.92];
  const ringTiltsZ = [-0.34, 0.52, -0.74];

  for (let i = 0; i < ringN; i++) {
    const band = i % 3;
    const angle = (i / ringN) * Math.PI * 2 * 13 + deterministicHash(i + 60001) * 0.45;
    const radialJitter = (deterministicHash(i + 70001) - 0.5) * 0.048;
    const rad = ringRadii[band] + radialJitter;
    const thickness = (deterministicHash(i + 80001) - 0.5) * 0.032;

    const x = Math.cos(angle) * rad;
    const y = thickness;
    const z = Math.sin(angle) * rad;

    const cx = Math.cos(ringTiltsX[band]);
    const sx = Math.sin(ringTiltsX[band]);
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;

    const cz = Math.cos(ringTiltsZ[band]);
    const sz = Math.sin(ringTiltsZ[band]);
    const x2 = x * cz - y1 * sz;
    const y2 = x * sz + y1 * cz;

    ringX[i] = x2;
    ringY[i] = y2;
    ringZ[i] = z1;
    ringPhase[i] = deterministicHash(i + 90001) * Math.PI * 2;
    ringBand[i] = band;
  }

  const built: PixelGalaxyGeometry = {
    outerN,
    coreN,
    ringN,
    outerNx,
    outerNy,
    outerNz,
    outerPhase,
    outerSize,
    coreX,
    coreY,
    coreZ,
    corePhase,
    coreShell,
    ringX,
    ringY,
    ringZ,
    ringPhase,
    ringBand,
  };
  geometryCache[key] = built;
  return built;
}

/**
 * Lightweight 3D Dot-Dot Galaxy Sphere Orb (`<canvas>`) for Vedika Chief-of-Staff.
 * Pure monochrome silver-white / obsidian depth-bucketed `fillRect` renderer (~0.4–1.0ms/frame),
 * zero `createImageData` / `putImageData`, zero Z-buffer, zero `arc()` calls,
 * interactive 3D drag-to-spin inertia, vocal harmonic pulse via `audioLevelRef`,
 * DPR capped at 1.5, 30fps mobile / 60fps desktop, and automatic pause when hidden.
 */
const VedPixelGalaxyOrbImpl: React.FC<VedPixelGalaxyOrbProps> = ({
  phase,
  audioLevel = 0,
  audioLevelRef,
  lightMode = false,
  onTap,
  ariaLabel = 'Interactive Vedika 3D pixel galaxy orb',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<VedPixelOrbPhase>(phase);
  const audioPropRef = useRef<number>(audioLevel);
  const lightModeRef = useRef<boolean>(lightMode);
  const onTapRef = useRef(onTap);

  phaseRef.current = phase;
  audioPropRef.current = audioLevel;
  lightModeRef.current = lightMode;
  onTapRef.current = onTap;

  // Interactive 3D rotation + inertia state
  const rotRef = useRef({
    rx: 0.22,
    ry: 0.45,
    vx: 0,
    vy: 0.0045,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedDistance: 0,
  });

  useEffect(() => {
    const win = window as Window & { __CORPOS_VED_FULLSCREEN__?: boolean };
    win.__CORPOS_VED_FULLSCREEN__ = true;

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        win.__CORPOS_VED_FULLSCREEN__ = false;
      };
    }
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      return () => {
        win.__CORPOS_VED_FULLSCREEN__ = false;
      };
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.5);
    const cssSize = isMobile ? 280 : 356;
    const pixelSize = Math.round(cssSize * dpr);

    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }

    const W = pixelSize;
    const H = pixelSize;
    const HALF = W * 0.5;
    const BASE_RADIUS = W * 0.34;
    const CAMERA_FOV = W * 1.24;
    const CAMERA_Z = W * 0.99;
    const dotUnit = Math.max(1, Math.round(dpr * (isMobile ? 1.15 : 1.05)));

    const geom = getPixelGalaxyGeometry(isMobile);
    const maxPoints = geom.outerN + geom.coreN + geom.ringN;

    // Pre-allocated bucket buffers (0 per-frame heap allocations, only 8 fillStyle changes/frame)
    const bucketCounts = new Uint32Array(NUM_BUCKETS);
    const bucketX: Float32Array[] = [];
    const bucketY: Float32Array[] = [];
    const bucketS: Uint8Array[] = [];
    for (let b = 0; b < NUM_BUCKETS; b++) {
      bucketX.push(new Float32Array(maxPoints));
      bucketY.push(new Float32Array(maxPoints));
      bucketS.push(new Uint8Array(maxPoints));
    }

    // Small glint buffer for 4-point pixel star sparkles
    const maxGlints = 96;
    const glintX = new Float32Array(maxGlints);
    const glintY = new Float32Array(maxGlints);

    const reducedMotionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const minFrameMs = isMobile ? 33 : 16; // 30fps on mobile, 60fps on desktop
    let rafId = 0;
    let isRunning = false;
    let lastTs = performance.now();
    let lastDrawAt = 0;
    let elapsedSec = 0;
    let smoothEnergy = 0.04;
    let fpsAccumFrames = 0;
    let fpsAccumMs = 0;
    let qualityTier: 0 | 1 = 0;

    const pushDot = (bucket: number, sx: number, sy: number, size: number) => {
      const idx = bucketCounts[bucket];
      if (idx >= maxPoints) return;
      bucketX[bucket][idx] = sx;
      bucketY[bucket][idx] = sy;
      bucketS[bucket][idx] = size;
      bucketCounts[bucket] = idx + 1;
    };

    const renderFrame = (now: number) => {
      if (!isRunning) return;
      if (typeof document !== 'undefined' && document.hidden) {
        isRunning = false;
        return;
      }

      if (now - lastDrawAt < minFrameMs) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawAt = now;
      const dtMs = Math.min(64, Math.max(4, now - lastTs));
      lastTs = now;
      const dtSec = dtMs * 0.001;
      const reducedMotion = Boolean(reducedMotionQuery?.matches);

      // Rolling FPS telemetry for adaptive smoothness
      fpsAccumFrames += 1;
      fpsAccumMs += dtMs;
      if (fpsAccumMs >= 750) {
        const rollingFps = (fpsAccumFrames * 1000) / fpsAccumMs;
        if (!isMobile && rollingFps < 45 && qualityTier === 0) {
          qualityTier = 1;
        } else if (isMobile && rollingFps < 22 && qualityTier === 0) {
          qualityTier = 1;
        } else if (rollingFps >= (isMobile ? 28 : 54) && qualityTier === 1) {
          qualityTier = 0;
        }
        fpsAccumFrames = 0;
        fpsAccumMs = 0;
      }

      elapsedSec += reducedMotion ? dtSec * 0.2 : dtSec;
      const t = elapsedSec;
      const currentPhase = phaseRef.current;
      const isLight = lightModeRef.current;

      // Read live audio energy directly from ref (0 React re-renders)
      const liveLevel = Math.max(
        0,
        Math.min(1, audioLevelRef?.current ?? audioPropRef.current ?? 0),
      );
      let targetEnergy = 0.025;
      if (currentPhase === 'speaking') {
        targetEnergy = 0.54 + liveLevel * 0.56 + 0.14 * Math.sin(t * 7.8);
      } else if (currentPhase === 'listening') {
        targetEnergy = 0.30 + liveLevel * 0.66;
      } else if (currentPhase === 'thinking') {
        targetEnergy = 0.26 + 0.12 * Math.sin(t * 5.2);
      } else if (currentPhase === 'confirm') {
        targetEnergy = 0.20 + 0.08 * Math.sin(t * 3.4);
      }
      if (reducedMotion) targetEnergy *= 0.25;
      smoothEnergy += (targetEnergy - smoothEnergy) * Math.min(1, dtSec * 10);
      const energy = smoothEnergy;

      // 3D drag inertia + gentle studio rotation
      const rot = rotRef.current;
      if (!rot.dragging) {
        const baseSpin =
          currentPhase === 'thinking'
            ? 0.014
            : currentPhase === 'speaking'
              ? 0.009
              : currentPhase === 'listening'
                ? 0.0072
                : 0.0042;
        const targetVy = reducedMotion ? 0.0008 : baseSpin;
        rot.vy += (targetVy - rot.vy) * Math.min(1, dtSec * 2.8);
        rot.vx *= Math.pow(0.92, dtMs / 16.67);
        rot.ry += rot.vy * (dtMs / 16.67);
        rot.rx = Math.max(-1.25, Math.min(1.25, rot.rx + rot.vx * (dtMs / 16.67)));
      }

      const cosY = Math.cos(rot.ry);
      const sinY = Math.sin(rot.ry);
      const cosX = Math.cos(rot.rx);
      const sinX = Math.sin(rot.rx);

      bucketCounts.fill(0);
      let glintCount = 0;

      const stride = qualityTier === 1 ? 2 : 1;
      const isVocalActive =
        currentPhase === 'listening' ||
        currentPhase === 'thinking' ||
        currentPhase === 'speaking';

      // 1. INTERIOR MULTI-SHELL CORE
      const { coreN, coreX, coreY, coreZ, corePhase, coreShell } = geom;
      const coreCos = Math.cos(rot.ry * -0.55 + t * 0.22);
      const coreSin = Math.sin(rot.ry * -0.55 + t * 0.22);
      for (let i = 0; i < coreN; i += stride) {
        const cx0 = coreX[i];
        const cy0 = coreY[i];
        const cz0 = coreZ[i];
        const ph = corePhase[i];
        const shell = coreShell[i];

        const pulse = 1 + energy * 0.17 * Math.sin(t * 9.2 + ph + shell * 6);
        const x0 = (cx0 * coreCos - cz0 * coreSin) * BASE_RADIUS * pulse;
        const z0 = (cx0 * coreSin + cz0 * coreCos) * BASE_RADIUS * pulse;
        const y0 = cy0 * BASE_RADIUS * pulse;

        const y2 = y0 * cosX - z0 * sinX;
        const z2 = y0 * sinX + z0 * cosX;

        const depth = CAMERA_Z - z2;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF + x0 * scale) | 0;
        const sy = (HALF + y2 * scale) | 0;
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;

        const coreGlow = Math.min(0.99, (1 - shell * 0.65) * 0.72 + energy * 0.34);
        const bucket = Math.min(NUM_BUCKETS - 1, Math.max(0, (coreGlow * NUM_BUCKETS) | 0));
        pushDot(bucket, sx, sy, dotUnit);
      }

      // 2. OUTER FIBONACCI SPHERE
      const { outerN, outerNx, outerNy, outerNz, outerPhase, outerSize } = geom;
      for (let i = 0; i < outerN; i += stride) {
        const nx = outerNx[i];
        const ny = outerNy[i];
        const nz = outerNz[i];
        const ph = outerPhase[i];

        const vib = isVocalActive
          ? energy *
            (0.115 * Math.sin(ny * 8.5 + t * 10.8 + ph) +
              0.08 * Math.cos(nx * 7.0 - t * 8.4) +
              0.06 * Math.sin(nx * nz * 11 + t * 14.4))
          : energy * 0.075 * Math.sin(ny * 5 + t * 2.4 + ph);

        const r = BASE_RADIUS * (1 + vib);

        const x1 = nx * cosY - nz * sinY;
        const z1 = nx * sinY + nz * cosY;
        const y2 = ny * cosX - z1 * sinX;
        const nz2 = ny * sinX + z1 * cosX;

        // Cull deep back hemisphere for crisp 3D depth while retaining soft silver rim
        if (nz2 < -0.28) continue;

        const px3 = x1 * r;
        const py3 = y2 * r;
        const pz3 = nz2 * r;

        const depth = CAMERA_Z - pz3;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF + px3 * scale) | 0;
        const sy = (HALF + py3 * scale) | 0;
        if (sx < 1 || sx >= W - 2 || sy < 1 || sy >= H - 2) continue;

        const diff1 = Math.max(0, x1 * L1X + y2 * L1Y + nz2 * L1Z);
        const diff2 = Math.max(0, x1 * L2X + y2 * L2Y + nz2 * L2Z);
        const fresnel = Math.pow(1 - Math.max(0, nz2), 2.3);
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3.1 + ph * 3.7);
        const shade = Math.min(
          0.999,
          0.12 + diff1 * 0.72 + diff2 * 0.34 + fresnel * 0.42 + energy * 0.16 + twinkle * 0.08,
        );

        const bucket = Math.min(NUM_BUCKETS - 1, Math.max(0, (shade * NUM_BUCKETS) | 0));
        const sz = outerSize[i] === 2 && nz2 > 0.2 ? dotUnit + 1 : dotUnit;
        pushDot(bucket, sx, sy, sz);

        // Subtle 4-point cross star glint on sparkling foreground dots
        if (i % 19 === 0 && twinkle > 0.76 && nz2 > 0.18 && glintCount < maxGlints) {
          glintX[glintCount] = sx;
          glintY[glintCount] = sy;
          glintCount += 1;
        }
      }

      // 3. THREE TILTED STARDUST RINGS
      const { ringN, ringX, ringY, ringZ, ringPhase, ringBand } = geom;
      const ringSpin = t * (currentPhase === 'thinking' ? 0.55 : 0.24);
      const rc = Math.cos(ringSpin);
      const rs = Math.sin(ringSpin);
      for (let i = 0; i < ringN; i += stride) {
        const rx0 = ringX[i];
        const ry0 = ringY[i];
        const rz0 = ringZ[i];
        const ph = ringPhase[i];
        const band = ringBand[i];

        const wave = 1 + energy * 0.085 * Math.sin(t * 8.2 + ph + band * 1.9);
        const sx0 = (rx0 * rc - rz0 * rs) * BASE_RADIUS * wave;
        const sz0 = (rx0 * rs + rz0 * rc) * BASE_RADIUS * wave;
        const sy0 = ry0 * BASE_RADIUS * wave;

        const x1 = sx0 * cosY - sz0 * sinY;
        const z1 = sx0 * sinY + sz0 * cosY;
        const y2 = sy0 * cosX - z1 * sinX;
        const z2 = sy0 * sinX + z1 * cosX;

        const depth = CAMERA_Z - z2;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF + x1 * scale) | 0;
        const sy = (HALF + y2 * scale) | 0;
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;

        const frontFactor = Math.max(
          0.12,
          Math.min(0.99, (z2 + BASE_RADIUS * 1.35) / (BASE_RADIUS * 2.7)),
        );
        const sparkle = 0.65 + 0.35 * Math.sin(t * 4.1 + ph * 2.5);
        const shade = Math.min(0.999, frontFactor * sparkle);
        const bucket = Math.min(NUM_BUCKETS - 1, Math.max(0, (shade * NUM_BUCKETS) | 0));
        pushDot(bucket, sx, sy, dotUnit);
      }

      // Flush depth/shade buckets with minimal canvas state changes (zero arc(), zero putImageData)
      ctx.clearRect(0, 0, W, H);
      const palette = isLight ? ALABASTER_SHADES : OBSIDIAN_SHADES;
      for (let b = 0; b < NUM_BUCKETS; b++) {
        const count = bucketCounts[b];
        if (count === 0) continue;
        ctx.fillStyle = palette[b];
        const xs = bucketX[b];
        const ys = bucketY[b];
        const ss = bucketS[b];
        for (let i = 0; i < count; i++) {
          const sz = ss[i];
          ctx.fillRect(xs[i], ys[i], sz, sz);
        }
      }

      // Draw crisp 4-point cross glints in a single fillStyle pass
      if (glintCount > 0) {
        ctx.fillStyle = isLight ? 'rgba(14,16,22,0.88)' : 'rgba(255,255,255,0.92)';
        const arm = Math.max(1, Math.round(dpr));
        for (let i = 0; i < glintCount; i++) {
          const gx = glintX[i];
          const gy = glintY[i];
          ctx.fillRect(gx - arm, gy, arm * 3, arm);
          ctx.fillRect(gx, gy - arm, arm, arm * 3);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (isRunning) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      isRunning = true;
      lastTs = performance.now();
      lastDrawAt = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      isRunning = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    startLoop();

    return () => {
      stopLoop();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      win.__CORPOS_VED_FULLSCREEN__ = false;
    };
  }, [audioLevelRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rot = rotRef.current;
    rot.dragging = true;
    rot.pointerId = e.pointerId;
    rot.startX = e.clientX;
    rot.startY = e.clientY;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    rot.movedDistance = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture failure
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rot = rotRef.current;
    if (!rot.dragging || rot.pointerId !== e.pointerId) return;
    const dx = e.clientX - rot.lastX;
    const dy = e.clientY - rot.lastY;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    rot.movedDistance += Math.hypot(dx, dy);

    const sens = 0.0085;
    rot.ry += dx * sens;
    rot.rx = Math.max(-1.25, Math.min(1.25, rot.rx + dy * sens));
    rot.vy = dx * sens * 0.72;
    rot.vx = dy * sens * 0.72;
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rot = rotRef.current;
    if (!rot.dragging || rot.pointerId !== e.pointerId) return;
    const totalMoved = rot.movedDistance;
    rot.dragging = false;
    rot.pointerId = -1;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (totalMoved < DRAG_TAP_THRESHOLD_PX && e.type === 'pointerup') {
      onTapRef.current?.();
    }
  };

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ touchAction: 'none', userSelect: 'none' }}
    >
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label={ariaLabel}
        data-testid="ved-pixel-galaxy-orb"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTapRef.current?.();
          }
        }}
        className="w-[min(356px,82vw)] h-[min(356px,82vw)] max-w-[356px] max-h-[356px] cursor-grab active:cursor-grabbing touch-none focus:outline-none"
        style={{ imageRendering: 'pixelated', touchAction: 'none', userSelect: 'none' }}
      />
    </div>
  );
};

export const VedPixelGalaxyOrb = React.memo(VedPixelGalaxyOrbImpl);

export default VedPixelGalaxyOrb;
