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

const MOBILE_LITE = typeof window !== 'undefined' && window.innerWidth < 768;
const CANVAS_SIZE = MOBILE_LITE ? 240 : 520;
const HALF_SIZE = CANVAS_SIZE * 0.5;
const BASE_RADIUS = MOBILE_LITE ? 82 : 178;
const CAMERA_FOV = MOBILE_LITE ? 295 : 640;
const CAMERA_Z = MOBILE_LITE ? 238 : 515;

export const VED_ORB_OUTER_N = 10000;
export const VED_ORB_CORE_N = 3200;
export const VED_ORB_RING_N = 1300;
export const VED_ORB_TOTAL_PIXELS = VED_ORB_OUTER_N + VED_ORB_CORE_N + VED_ORB_RING_N;

const OUTER_N = VED_ORB_OUTER_N;
const CORE_N = VED_ORB_CORE_N;
const RING_N = VED_ORB_RING_N;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Studio key & rim directional lights (normalized)
const L1_LEN = Math.hypot(-0.52, -0.64, 0.56);
const L1X = -0.52 / L1_LEN;
const L1Y = -0.64 / L1_LEN;
const L1Z = 0.56 / L1_LEN;

const L2_LEN = Math.hypot(0.64, 0.42, -0.64);
const L2X = 0.64 / L2_LEN;
const L2Y = 0.42 / L2_LEN;
const L2Z = -0.64 / L2_LEN;

const DRAG_TAP_THRESHOLD_PX = 8;

interface PixelGalaxyGeometry {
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

let cachedGeometry: PixelGalaxyGeometry | null = null;

function getPixelGalaxyGeometry(): PixelGalaxyGeometry {
  if (cachedGeometry) return cachedGeometry;

  const outerNx = new Float32Array(OUTER_N);
  const outerNy = new Float32Array(OUTER_N);
  const outerNz = new Float32Array(OUTER_N);
  const outerPhase = new Float32Array(OUTER_N);
  const outerSize = new Uint8Array(OUTER_N);

  for (let i = 0; i < OUTER_N; i++) {
    const y = 1 - (i / (OUTER_N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    outerNx[i] = Math.cos(theta) * r;
    outerNy[i] = y;
    outerNz[i] = Math.sin(theta) * r;
    outerPhase[i] = deterministicHash(i + 1) * Math.PI * 2;
    outerSize[i] = i % 11 === 0 ? 2 : 1;
  }

  const coreX = new Float32Array(CORE_N);
  const coreY = new Float32Array(CORE_N);
  const coreZ = new Float32Array(CORE_N);
  const corePhase = new Float32Array(CORE_N);
  const coreShell = new Float32Array(CORE_N);

  for (let i = 0; i < CORE_N; i++) {
    const y = 1 - (i / (CORE_N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * (i * 1.37 + 19.4);
    const u = deterministicHash(i + 20001);
    const shell = 0.16 + Math.pow(u, 0.72) * (0.94 - 0.16);
    coreX[i] = Math.cos(theta) * r * shell;
    coreY[i] = y * shell;
    coreZ[i] = Math.sin(theta) * r * shell;
    corePhase[i] = deterministicHash(i + 40001) * Math.PI * 2;
    coreShell[i] = shell;
  }

  const ringX = new Float32Array(RING_N);
  const ringY = new Float32Array(RING_N);
  const ringZ = new Float32Array(RING_N);
  const ringPhase = new Float32Array(RING_N);
  const ringBand = new Uint8Array(RING_N);

  const ringRadii = [1.15, 1.24, 1.32];
  const ringTiltsX = [0.46, -0.58, 0.92];
  const ringTiltsZ = [-0.34, 0.52, -0.74];

  for (let i = 0; i < RING_N; i++) {
    const band = i % 3;
    const angle = (i / RING_N) * Math.PI * 2 * 13 + deterministicHash(i + 60001) * 0.45;
    const radialJitter = (deterministicHash(i + 70001) - 0.5) * 0.048;
    const rad = ringRadii[band] + radialJitter;
    const thickness = (deterministicHash(i + 80001) - 0.5) * 0.032;

    let x = Math.cos(angle) * rad;
    let y = thickness;
    let z = Math.sin(angle) * rad;

    // Tilt around X
    const cx = Math.cos(ringTiltsX[band]);
    const sx = Math.sin(ringTiltsX[band]);
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;

    // Tilt around Z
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

  cachedGeometry = {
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
  return cachedGeometry;
}

/**
 * Packs RGBA into little-endian ABGR 32-bit unsigned integer for direct `Uint32Array` framebuffer writes.
 */
function packAbgr(r: number, g: number, b: number, a: number): number {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

/**
 * Real-Time Z-Buffered 14,500 Micro-Pixel Galaxy Sphere (`<canvas style={typeof window !== "undefined" && window.innerWidth < 768 ? { borderRadius: "9999px", background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.22) 0%, rgba(160,185,255,0.10) 38%, rgba(2,2,3,0) 70%)", boxShadow: phase === "speaking" ? "0 0 65px rgba(255,255,255,0.26)" : phase === "listening" ? "0 0 45px rgba(180,210,255,0.18)" : "0 0 24px rgba(255,255,255,0.08)", transition: "box-shadow 180ms ease" } : undefined}>`) for Ved Chief-of-Staff.
 * Pure monochrome silver-white / obsidian pixel framebuffer with zero `arc()` calls,
 * interactive 3D drag-to-spin inertia, vocal spherical-harmonic vibration, star twinkle glints,
 * and adaptive 60 FPS auto-scaling for mid-range mobile GPUs/CPUs.
 */
export const VedPixelGalaxyOrb: React.FC<VedPixelGalaxyOrbProps> = ({
  phase,
  audioLevel = 0,
  audioLevelRef,
  lightMode = false,
  onTap,
  ariaLabel = 'Interactive Ved 3D pixel galaxy orb',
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
    const MOBILE_PURE_GPU = typeof window !== 'undefined' && window.innerWidth < 768;
    if (MOBILE_PURE_GPU) {
      (window as any).__CORPOS_VED_FULLSCREEN__ = true;
      return () => { (window as any).__CORPOS_VED_FULLSCREEN__ = false; };
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const W = CANVAS_SIZE;
    const H = CANVAS_SIZE;
    const geom = getPixelGalaxyGeometry();
    const imgData = ctx.createImageData(W, H);
    const pixels32 = new Uint32Array(imgData.data.buffer);
    const zBuffer = new Float32Array(W * H);

    const reducedMotionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    (window as any).__CORPOS_VED_FULLSCREEN__ = true;
    let rafId = 0;
    let lastTs = performance.now();
    let elapsedSec = 0;
    let smoothEnergy = 0.04;
    let fpsAccumFrames = 0;
    let fpsAccumMs = 0;
    // Adaptive quality level: 0 = full 14.5K, 1 = light stride on core/rings, 2 = mobile high-FPS stride
    const isMobileDevice = typeof window !== 'undefined' && window.innerWidth < 768;
    let qualityTier: 0 | 1 | 2 = isMobileDevice ? 2 : 0;
    let lastDrawAt = 0;
    const minFrameMs = isMobileDevice ? 95 : 16;

    const plotPixel = (x: number, y: number, z: number, color: number) => {
      if (x < 0 || x >= W || y < 0 || y >= H) return;
      const idx = y * W + x;
      if (z > zBuffer[idx]) {
        zBuffer[idx] = z;
        pixels32[idx] = color;
      }
    };

    const plotSquare2 = (x: number, y: number, z: number, color: number) => {
      plotPixel(x, y, z, color);
      plotPixel(x + 1, y, z, color);
      plotPixel(x, y + 1, z, color);
      plotPixel(x + 1, y + 1, z, color);
    };

    const renderFrame = (now: number) => {
      if (now - lastDrawAt < minFrameMs) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawAt = now;
      const dtMs = Math.min(64, Math.max(4, now - lastTs));
      lastTs = now;
      const dtSec = dtMs * 0.001;
      const reducedMotion = Boolean(reducedMotionQuery?.matches);

      // Rolling FPS telemetry for adaptive 60 FPS auto-scaling
      fpsAccumFrames += 1;
      fpsAccumMs += dtMs;
      if (fpsAccumMs >= 650) {
        const rollingFps = (fpsAccumFrames * 1000) / fpsAccumMs;
        if (rollingFps < 45 && qualityTier < 2) {
          qualityTier = (qualityTier + 1) as 1 | 2;
        } else if (rollingFps >= 55 && qualityTier > 0) {
          qualityTier = (qualityTier - 1) as 0 | 1;
        }
        fpsAccumFrames = 0;
        fpsAccumMs = 0;
      }

      elapsedSec += reducedMotion ? dtSec * 0.18 : dtSec;
      const t = elapsedSec;
      const currentPhase = phaseRef.current;
      const isLight = lightModeRef.current;

      // Compute vocal vibration energy
      const liveLevel = Math.max(
        0,
        Math.min(1, audioLevelRef?.current ?? audioPropRef.current ?? 0),
      );
      let targetEnergy = 0.025;
      if (currentPhase === 'speaking') {
        targetEnergy = 0.56 + liveLevel * 0.58 + 0.14 * Math.sin(t * 7.8);
      } else if (currentPhase === 'listening') {
        targetEnergy = 0.34 + liveLevel * 0.68;
      } else if (currentPhase === 'thinking') {
        targetEnergy = 0.28 + 0.12 * Math.sin(t * 5.2);
      } else if (currentPhase === 'confirm') {
        targetEnergy = 0.2 + 0.08 * Math.sin(t * 3.4);
      }
      if (reducedMotion) {
        targetEnergy *= 0.25;
      }
      smoothEnergy += (targetEnergy - smoothEnergy) * Math.min(1, dtSec * 10);
      const energy = smoothEnergy;

      // Update rotation with drag inertia + gentle studio spin
      const rot = rotRef.current;
      if (!rot.dragging) {
        const baseSpin =
          currentPhase === 'thinking'
            ? 0.014
            : currentPhase === 'speaking'
              ? 0.009
              : currentPhase === 'listening'
                ? 0.0075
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

      // Clear framebuffer and reset Z-buffer
      pixels32.fill(0);
      zBuffer.fill(-99999);

      const outerStep = qualityTier === 2 ? 5 : 1;
      const coreStep = qualityTier === 0 ? 1 : 2;
      const ringStep = qualityTier === 0 ? 1 : 2;
      const isVocalActive =
        currentPhase === 'listening' ||
        currentPhase === 'thinking' ||
        currentPhase === 'speaking';

      // 1. OUTER FIBONACCI SPHERE (10,000 micro-pixels)
      const { outerNx, outerNy, outerNz, outerPhase, outerSize } = geom;
      for (let i = 0; i < OUTER_N; i += outerStep) {
        const nx = outerNx[i];
        const ny = outerNy[i];
        const nz = outerNz[i];
        const ph = outerPhase[i];

        const vib = isVocalActive
          ? energy *
            (0.125 * Math.sin(ny * 9 + t * 11.2 + ph) +
              0.085 * Math.cos(nx * 7.4 - t * 8.8) +
              0.065 * Math.sin(nx * nz * 12 + t * 15.2))
          : energy * 0.08 * Math.sin(ny * 5 + t * 2.4 + ph);

        const r = BASE_RADIUS * (1 + vib);

        // Rotate Y then X
        const x1 = nx * cosY - nz * sinY;
        const z1 = nx * sinY + nz * cosY;
        const y2 = ny * cosX - z1 * sinX;
        const nz2 = ny * sinX + z1 * cosX;

        // Back-hemisphere culling for crisp studio depth while keeping subtle silhouette rim
        if (nz2 < -0.26) continue;

        const px3 = x1 * r;
        const py3 = y2 * r;
        const pz3 = nz2 * r;

        const depth = CAMERA_Z - pz3;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF_SIZE + px3 * scale) | 0;
        const sy = (HALF_SIZE + py3 * scale) | 0;
        if (sx < 1 || sx >= W - 2 || sy < 1 || sy >= H - 2) continue;

        // Studio Key + Rim + Fresnel silver edge illumination
        const diff1 = Math.max(0, x1 * L1X + y2 * L1Y + nz2 * L1Z);
        const diff2 = Math.max(0, x1 * L2X + y2 * L2Y + nz2 * L2Z);
        const fresnel = Math.pow(1 - Math.max(0, nz2), 2.35);
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3.1 + ph * 3.7);
        const shade = Math.min(
          1,
          0.14 + diff1 * 0.72 + diff2 * 0.34 + fresnel * 0.42 + energy * 0.16 + twinkle * 0.08,
        );

        let rCol: number;
        let gCol: number;
        let bCol: number;
        let aCol: number;

        if (isLight) {
          // Alabaster Gallery Light: crisp obsidian-graphite micro-pixels
          const ink = Math.max(12, Math.min(185, Math.round(170 - shade * 152)));
          rCol = ink;
          gCol = ink;
          bCol = Math.min(200, ink + 6);
          aCol = Math.max(95, Math.min(255, Math.round(105 + shade * 150)));
        } else {
          // Obsidian Noir: luminous monochrome silver-white star-dots
          const lum = Math.max(46, Math.min(255, Math.round(48 + shade * 207)));
          rCol = lum;
          gCol = lum;
          bCol = Math.min(255, lum + 5);
          aCol = Math.max(85, Math.min(255, Math.round(96 + shade * 159)));
        }

        const color = packAbgr(rCol, gCol, bCol, aCol);
        if (outerSize[i] === 2 && nz2 > 0.25) {
          plotSquare2(sx, sy, pz3, color);
        } else {
          plotPixel(sx, sy, pz3, color);
        }

        // 4-point 1px cross star glint on every 13th outer pixel
        if (i % 13 === 0 && twinkle > 0.72 && nz2 > 0.15) {
          const glintLum = isLight ? 16 : 255;
          const glintColor = packAbgr(glintLum, glintLum, glintLum, 240);
          const armColor = packAbgr(glintLum, glintLum, glintLum, 165);
          const gz = pz3 + 1.5;
          plotPixel(sx, sy, gz, glintColor);
          plotPixel(sx - 1, sy, gz, armColor);
          plotPixel(sx + 1, sy, gz, armColor);
          plotPixel(sx, sy - 1, gz, armColor);
          plotPixel(sx, sy + 1, gz, armColor);
        }
      }

      // 2. INTERIOR MULTI-SHELL CORE (3,200 micro-pixels, 0.16 -> 0.94)
      const { coreX, coreY, coreZ, corePhase, coreShell } = geom;
      const coreCos = Math.cos(rot.ry * -0.55 + t * 0.22);
      const coreSin = Math.sin(rot.ry * -0.55 + t * 0.22);
      for (let i = 0; i < CORE_N; i += coreStep) {
        const cx0 = coreX[i];
        const cy0 = coreY[i];
        const cz0 = coreZ[i];
        const ph = corePhase[i];
        const shell = coreShell[i];

        const pulse = 1 + energy * 0.18 * Math.sin(t * 9.5 + ph + shell * 6);
        const x0 = (cx0 * coreCos - cz0 * coreSin) * BASE_RADIUS * pulse;
        const z0 = (cx0 * coreSin + cz0 * coreCos) * BASE_RADIUS * pulse;
        const y0 = cy0 * BASE_RADIUS * pulse;

        const y2 = y0 * cosX - z0 * sinX;
        const z2 = y0 * sinX + z0 * cosX;

        const depth = CAMERA_Z - z2;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF_SIZE + x0 * scale) | 0;
        const sy = (HALF_SIZE + y2 * scale) | 0;
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;

        const coreGlow = Math.min(1, (1 - shell * 0.62) + energy * 0.35);
        if (isLight) {
          const v = Math.max(24, Math.min(165, Math.round(140 - coreGlow * 98)));
          plotPixel(sx, sy, z2, packAbgr(v, v, v + 4, Math.round(80 + coreGlow * 135)));
        } else {
          const v = Math.max(70, Math.min(248, Math.round(78 + coreGlow * 168)));
          plotPixel(sx, sy, z2, packAbgr(v, v, Math.min(255, v + 4), Math.round(88 + coreGlow * 145)));
        }
      }

      // 3. THREE TILTED STARDUST RINGS (1,300 micro-pixels at 1.15, 1.24, 1.32)
      const { ringX, ringY, ringZ, ringPhase, ringBand } = geom;
      const ringSpin = t * (currentPhase === 'thinking' ? 0.55 : 0.24);
      const rc = Math.cos(ringSpin);
      const rs = Math.sin(ringSpin);
      for (let i = 0; i < RING_N; i += ringStep) {
        const rx0 = ringX[i];
        const ry0 = ringY[i];
        const rz0 = ringZ[i];
        const ph = ringPhase[i];
        const band = ringBand[i];

        const wave = 1 + energy * 0.09 * Math.sin(t * 8.4 + ph + band * 1.9);
        const sx0 = (rx0 * rc - rz0 * rs) * BASE_RADIUS * wave;
        const sz0 = (rx0 * rs + rz0 * rc) * BASE_RADIUS * wave;
        const sy0 = ry0 * BASE_RADIUS * wave;

        // Apply user drag rotation softly to orbital rings
        const x1 = sx0 * cosY - sz0 * sinY;
        const z1 = sx0 * sinY + sz0 * cosY;
        const y2 = sy0 * cosX - z1 * sinX;
        const z2 = sy0 * sinX + z1 * cosX;

        const depth = CAMERA_Z - z2;
        if (depth <= 10) continue;
        const scale = CAMERA_FOV / depth;
        const sx = (HALF_SIZE + x1 * scale) | 0;
        const sy = (HALF_SIZE + y2 * scale) | 0;
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;

        const frontFactor = Math.max(0.18, Math.min(1, (z2 + BASE_RADIUS * 1.35) / (BASE_RADIUS * 2.7)));
        const sparkle = 0.65 + 0.35 * Math.sin(t * 4.2 + ph * 2.5);
        const alpha = Math.round((56 + frontFactor * 168) * sparkle);

        if (isLight) {
          const v = Math.max(20, Math.min(155, Math.round(145 - frontFactor * 105)));
          plotPixel(sx, sy, z2, packAbgr(v, v, v + 5, alpha));
        } else {
          const v = Math.max(92, Math.min(255, Math.round(96 + frontFactor * 159)));
          plotPixel(sx, sy, z2, packAbgr(v, v, Math.min(255, v + 6), alpha));
        }
      }

      ctx.putImageData(imgData, 0, 0);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      (window as any).__CORPOS_VED_FULLSCREEN__ = false;
      window.cancelAnimationFrame(rafId);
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
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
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

export default VedPixelGalaxyOrb;
