/**
 * CorpOS Vedika UI — Photorealistic 3D WebGL Holographic Acoustic Core
 * (`src/components/office3d/VedHoloCore.tsx`)
 *
 * Features:
 *   - Deep obsidian studio backdrop (`#030508`) with radial atmospheric depth
 *   - Central Liquid-Titanium / Fresnel Plasma Sphere (custom GLSL 3D simplex noise
 *     micro-displacement, finite-difference perturbed normals, metallic core + realistic Fresnel rim):
 *       * Listening / Idle : ice-cyan `#38bdf8` + platinum silver `#e2e8f0`
 *       * Thinking         : warm amber-gold `#f59e0b` + burnished platinum
 *       * Speaking/Ringing : luminous electric sapphire-teal `#0ea5e9` + `#22d3ee`
 *   - 3 Ultra-thin concentric 3D orbital gyroscope rings with etched micro-tick geometry
 *   - ~750 crisp sub-pixel 3D neural particles orbiting with additive depth glow
 *   - Live razor-thin 32-bar precision audio waveform strip synced to AnalyserNode / audioLevel
 *   - Mobile 60fps guard: DPR capped at Math.min(window.devicePixelRatio, 2), software-WebGL
 *     fence pacing, full geometry/material/renderer disposal on unmount, and a high-craft
 *     Canvas 2D fallback when WebGL is unavailable or `prefers-reduced-motion` is enabled.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type VedHoloPhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'ringing';

export interface VedHoloCoreProps {
  phase: VedHoloPhase;
  audioLevel: number;
  analyserRef?: React.RefObject<AnalyserNode | null>;
  size?: number;
  showWaveform?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

interface PhasePalette {
  rimA: THREE.Color;
  rimB: THREE.Color;
  ring: THREE.Color;
  particle: THREE.Color;
  barA: string;
  barB: string;
  turbulence: number;
  spinSpeed: number;
  glowCss: string;
}

const PALETTES: Record<VedHoloPhase, PhasePalette> = {
  idle: {
    rimA: new THREE.Color('#38bdf8'),
    rimB: new THREE.Color('#e2e8f0'),
    ring: new THREE.Color('#94a3b8'),
    particle: new THREE.Color('#7dd3fc'),
    barA: '#38bdf8',
    barB: '#e2e8f0',
    turbulence: 0.22,
    spinSpeed: 0.42,
    glowCss: 'rgba(56, 189, 248, 0.16)',
  },
  listening: {
    rimA: new THREE.Color('#38bdf8'),
    rimB: new THREE.Color('#e2e8f0'),
    ring: new THREE.Color('#bae6fd'),
    particle: new THREE.Color('#38bdf8'),
    barA: '#38bdf8',
    barB: '#e2e8f0',
    turbulence: 0.48,
    spinSpeed: 0.82,
    glowCss: 'rgba(56, 189, 248, 0.24)',
  },
  thinking: {
    rimA: new THREE.Color('#f59e0b'),
    rimB: new THREE.Color('#fde68a'),
    ring: new THREE.Color('#fbbf24'),
    particle: new THREE.Color('#f59e0b'),
    barA: '#f59e0b',
    barB: '#fde68a',
    turbulence: 0.56,
    spinSpeed: 1.28,
    glowCss: 'rgba(245, 158, 11, 0.22)',
  },
  speaking: {
    rimA: new THREE.Color('#0ea5e9'),
    rimB: new THREE.Color('#22d3ee'),
    ring: new THREE.Color('#38bdf8'),
    particle: new THREE.Color('#22d3ee'),
    barA: '#0ea5e9',
    barB: '#22d3ee',
    turbulence: 0.64,
    spinSpeed: 1.05,
    glowCss: 'rgba(14, 165, 233, 0.28)',
  },
  ringing: {
    rimA: new THREE.Color('#0ea5e9'),
    rimB: new THREE.Color('#22d3ee'),
    ring: new THREE.Color('#7dd3fc'),
    particle: new THREE.Color('#38bdf8'),
    barA: '#0ea5e9',
    barB: '#22d3ee',
    turbulence: 0.52,
    spinSpeed: 0.96,
    glowCss: 'rgba(34, 211, 238, 0.24)',
  },
};

// Reusable pre-allocated math colors (zero GC inside animation loop)
const _tmpRimA = new THREE.Color();
const _tmpRimB = new THREE.Color();
const _tmpRing = new THREE.Color();
const _tmpParticle = new THREE.Color();

// 3D Simplex Noise (Ashima Arts) + Liquid-Titanium Fresnel Plasma Vertex Shader
const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAudioLevel;
  uniform float uTurbulence;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float computeField(vec3 p) {
    float t = uTime * (0.48 + uTurbulence * 0.45);
    float n1 = snoise(p * 1.95 + vec3(t * 0.42, -t * 0.31, t * 0.27));
    float n2 = snoise(p * 3.85 - vec3(t * 0.65, t * 0.52, -t * 0.44)) * 0.45;
    float wave = sin(p.y * 5.2 - uTime * 2.8) * 0.14 * uAudioLevel;
    return (n1 * 0.68 + n2 * 0.32 + wave) * (0.042 + uTurbulence * 0.042 + uAudioLevel * 0.115);
  }

  void main() {
    vec3 dir = normalize(position);
    float disp = computeField(dir);
    vDisplacement = disp;

    // Analytical tangent-plane normal perturbation for sharp liquid-titanium speculars
    vec3 upRef = abs(dir.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, dir));
    vec3 bitangent = normalize(cross(dir, tangent));
    float eps = 0.035;
    vec3 p0 = dir * (length(position) + disp);
    vec3 pT = normalize(dir + tangent * eps);
    vec3 pB = normalize(dir + bitangent * eps);
    pT *= (length(position) + computeField(pT));
    pB *= (length(position) + computeField(pB));
    vec3 perturbedNormal = normalize(cross(pT - p0, pB - p0));
    if (dot(perturbedNormal, dir) < 0.0) {
      perturbedNormal = -perturbedNormal;
    }

    vec3 displaced = position + normal * disp;
    vLocalPos = displaced;

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * perturbedNormal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAudioLevel;
  uniform vec3 uRimColorA;
  uniform vec3 uRimColorB;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Sharp realistic Fresnel crown + subtle secondary grazing rim
    float fresnelSharp = pow(1.0 - ndotv, 2.85);
    float fresnelBroad = pow(1.0 - ndotv, 1.45);

    // Dual studio key/fill specular highlights across liquid-titanium facets
    vec3 keyDir = normalize(vec3(0.58, 0.72, 0.65));
    vec3 fillDir = normalize(vec3(-0.74, -0.32, 0.52));
    vec3 H1 = normalize(keyDir + V);
    vec3 H2 = normalize(fillDir + V);
    float specKey = pow(max(dot(N, H1), 0.0), 72.0);
    float specFill = pow(max(dot(N, H2), 0.0), 28.0);

    // Deep obsidian-titanium metallic core (zero cartoon flat color)
    vec3 obsidianBase = vec3(0.015, 0.024, 0.042);
    vec3 titaniumMid = vec3(0.055, 0.082, 0.125);
    float crest = smoothstep(-0.04, 0.08, vDisplacement);

    // Subtle internal acoustic plasma contour lines
    float latBands = abs(sin((vLocalPos.y * 14.0) - uTime * 1.4 + vDisplacement * 16.0));
    float contour = smoothstep(0.92, 0.995, latBands) * (0.14 + uAudioLevel * 0.28);

    vec3 rimMix = mix(uRimColorA, uRimColorB, clamp(fresnelSharp * 1.15 + crest * 0.35, 0.0, 1.0));
    vec3 color = mix(obsidianBase, titaniumMid, fresnelBroad * 0.65 + crest * 0.22);

    // Layer metallic speculars + glowing Fresnel plasma rim
    color += rimMix * fresnelSharp * (1.25 + uAudioLevel * 0.85);
    color += uRimColorA * fresnelBroad * (0.18 + uAudioLevel * 0.24);
    color += mix(uRimColorB, vec3(1.0), 0.45) * specKey * 0.72;
    color += uRimColorA * specFill * 0.28;
    color += rimMix * contour * (0.32 + fresnelBroad * 0.68);

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Volumetric Neural Particle Field Shader (crisp sub-pixel additive points)
const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAudioLevel;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vHeat;

  void main() {
    float angle = uTime * aSpeed + aPhase;
    float c = cos(angle);
    float s = sin(angle);

    // Gentle 3D orbital precession + acoustic radial expansion
    vec3 p = position;
    p.xz = mat2(c, -s, s, c) * p.xz;
    float pulse = 1.0 + uAudioLevel * (0.16 + 0.08 * sin(aPhase * 3.0 + uTime * 4.0));
    p *= pulse;
    p.y += sin(uTime * 1.1 + aPhase * 2.0) * 0.035;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float distScale = clamp(5.2 / max(1.0, -mvPos.z), 0.5, 2.2);
    gl_PointSize = aSize * uPixelRatio * distScale * (1.0 + uAudioLevel * 0.42);

    float twinkle = 0.58 + 0.42 * sin(uTime * 2.2 + aPhase * 6.2831);
    vAlpha = twinkle * (0.42 + uAudioLevel * 0.46);
    vHeat = fract(aPhase * 1.73);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vAlpha;
  varying float vHeat;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp photonic core + soft optical bloom halo
    float core = smoothstep(0.5, 0.08, d);
    float sparkle = pow(core, 2.1);
    vec3 col = mix(uColorA, uColorB, vHeat);
    gl_FragColor = vec4(col, sparkle * vAlpha);
  }
`;

function buildEtchedTicksGeometry(
  radius: number,
  tickCount: number,
  minorLen: number,
  majorLen: number,
  majorEvery: number,
): THREE.BufferGeometry {
  const positions = new Float32Array(tickCount * 2 * 3);
  for (let i = 0; i < tickCount; i += 1) {
    const theta = (i / tickCount) * Math.PI * 2;
    const isMajor = i % majorEvery === 0;
    const len = isMajor ? majorLen : minorLen;
    const rIn = radius - len * 0.5;
    const rOut = radius + len * 0.5;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const base = i * 6;
    positions[base] = cos * rIn;
    positions[base + 1] = sin * rIn;
    positions[base + 2] = 0;
    positions[base + 3] = cos * rOut;
    positions[base + 4] = sin * rOut;
    positions[base + 5] = 0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geo;
}

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function drawWaveformStrip(
  canvas: HTMLCanvasElement | null,
  phase: VedHoloPhase,
  audioLevel: number,
  elapsed: number,
  analyser: AnalyserNode | null,
  freqBuffer: Uint8Array<ArrayBuffer> | null,
): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const barCount = 32;
  const palette = PALETTES[phase];
  const gap = Math.max(2, Math.floor(width / (barCount * 2.55)));
  const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
  const centerY = height * 0.5;

  let hasSpectrum = false;
  if (analyser && freqBuffer) {
    try {
      analyser.getByteFrequencyData(freqBuffer);
      let energy = 0;
      for (let i = 0; i < Math.min(24, freqBuffer.length); i += 1) {
        energy += freqBuffer[i];
      }
      hasSpectrum = energy > 12;
    } catch {
      hasSpectrum = false;
    }
  }

  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, palette.barA);
  grad.addColorStop(0.5, palette.barB);
  grad.addColorStop(1, palette.barA);
  ctx.fillStyle = grad;

  for (let i = 0; i < barCount; i += 1) {
    // Symmetric center-weighted acoustic mirror
    const normIdx = Math.abs((i / (barCount - 1)) * 2 - 1);
    const envelope = Math.max(0.14, 1 - normIdx * normIdx * 0.78);

    let magnitude = 0.08;
    if (hasSpectrum && freqBuffer) {
      const bin = Math.min(
        freqBuffer.length - 1,
        Math.floor((1 - normIdx) * Math.min(22, freqBuffer.length - 1)),
      );
      const raw = freqBuffer[bin] / 255;
      magnitude = Math.max(0.08, Math.min(1, raw * 1.15 * envelope + audioLevel * 0.22));
    } else {
      const baseActivity =
        phase === 'idle'
          ? 0.1
          : phase === 'thinking'
            ? 0.26
            : Math.max(0.18, audioLevel * 0.92);
      const harmonic =
        0.5 +
        0.5 *
          Math.sin(
            elapsed * (phase === 'thinking' ? 4.8 : 6.4) + i * 0.48 - normIdx * 2.2,
          );
      magnitude = Math.max(
        0.07,
        Math.min(1, (baseActivity * (0.45 + harmonic * 0.55) + audioLevel * 0.58) * envelope),
      );
    }

    const barH = Math.max(3, magnitude * (height - 4));
    const x = i * (barWidth + gap);
    const y = centerY - barH * 0.5;
    const radius = barWidth * 0.5;

    ctx.globalAlpha = phase === 'idle' ? 0.34 + envelope * 0.22 : 0.45 + magnitude * 0.55;
    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, barH, radius);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCanvas2DFallback(
  canvas: HTMLCanvasElement,
  phase: VedHoloPhase,
  audioLevel: number,
  elapsed: number,
  reducedMotion: boolean,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseR = Math.min(w, h) * 0.24;
  const palette = PALETTES[phase];
  const pulse = reducedMotion ? 1 : 1 + audioLevel * 0.12 + Math.sin(elapsed * 2.2) * 0.015;
  const r = baseR * pulse;

  ctx.clearRect(0, 0, w, h);

  // Subtle ambient obsidian halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.1);
  halo.addColorStop(0, palette.glowCss);
  halo.addColorStop(0.55, 'rgba(3, 5, 8, 0.12)');
  halo.addColorStop(1, 'rgba(3, 5, 8, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 3 Precision tilted orbital rings
  const ringSpecs = [
    { rx: r * 1.38, ry: r * 0.62, rot: (reducedMotion ? 0.4 : elapsed * 0.28) + 0.35, alpha: 0.42 },
    { rx: r * 1.62, ry: r * 0.78, rot: (reducedMotion ? -0.6 : -elapsed * 0.22) - 0.52, alpha: 0.3 },
    { rx: r * 1.84, ry: r * 0.92, rot: (reducedMotion ? 1.05 : elapsed * 0.16) + 1.05, alpha: 0.22 },
  ];
  for (const ring of ringSpecs) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ring.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = palette.barA;
    ctx.globalAlpha = ring.alpha;
    ctx.lineWidth = Math.max(1, w * 0.0028);
    ctx.stroke();
    ctx.restore();
  }

  // Central Obsidian Liquid-Titanium Fresnel Sphere
  ctx.save();
  const sphereGrad = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.08, cx, cy, r);
  sphereGrad.addColorStop(0, '#141e30');
  sphereGrad.addColorStop(0.58, '#060a12');
  sphereGrad.addColorStop(0.86, '#0c1a2e');
  sphereGrad.addColorStop(1, palette.barA);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = sphereGrad;
  ctx.fill();

  // Sharp Fresnel rim crown
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = palette.barB;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = Math.max(1.5, w * 0.0055);
  ctx.stroke();
  ctx.restore();
}

export function VedHoloCore({
  phase,
  audioLevel,
  analyserRef,
  size = 272,
  showWaveform = true,
  onClick,
  ariaLabel,
  className = '',
}: VedHoloCoreProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const phaseRef = useRef<VedHoloPhase>(phase);
  const audioLevelRef = useRef<number>(audioLevel);
  const smoothedAudioRef = useRef<number>(0);

  const [useFallback2D, setUseFallback2D] = useState<boolean>(() => prefersReducedMotionNow());

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    audioLevelRef.current = Math.max(0, Math.min(1, audioLevel));
  }, [audioLevel]);

  // Primary Three.js WebGL Holographic Acoustic Core lifecycle
  useEffect(() => {
    if (useFallback2D) return;
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseFallback2D(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    // Subtle studio 3-point light rig for metallic gimbal rings
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    keyLight.position.set(3.2, 4.0, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.HemisphereLight(0x38bdf8, 0x050811, 0.9);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 2.4, 12);
    rimLight.position.set(-2.6, -1.8, 2.2);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const initPalette = PALETTES[phaseRef.current];
    _tmpRimA.copy(initPalette.rimA);
    _tmpRimB.copy(initPalette.rimB);
    _tmpRing.copy(initPalette.ring);
    _tmpParticle.copy(initPalette.particle);

    // 1. Central Liquid-Titanium / Fresnel Plasma Sphere
    const sphereGeo = new THREE.IcosahedronGeometry(0.92, isSoftwareGl ? 4 : 6);
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAudioLevel: { value: 0 },
        uTurbulence: { value: initPalette.turbulence },
        uRimColorA: { value: _tmpRimA.clone() },
        uRimColorB: { value: _tmpRimB.clone() },
      },
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
    });
    const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
    rootGroup.add(coreSphere);

    // Subtle inner wireframe harmonic cage for holographic optical depth
    const innerCageGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.62, 1));
    const innerCageMat = new THREE.LineBasicMaterial({
      color: initPalette.rimA.clone(),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerCage = new THREE.LineSegments(innerCageGeo, innerCageMat);
    rootGroup.add(innerCage);

    // 2. Three Precision Orbital Gyroscope Rings with Etched Micro-Tick Geometry
    const ringMatPrimary = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: initPalette.rimA.clone(),
      emissiveIntensity: 0.55,
      metalness: 0.92,
      roughness: 0.18,
      transparent: true,
      opacity: 0.88,
    });

    const ringMatSecondary = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: initPalette.ring.clone(),
      emissiveIntensity: 0.42,
      metalness: 0.88,
      roughness: 0.24,
      transparent: true,
      opacity: 0.74,
    });

    const tickMat = new THREE.LineBasicMaterial({
      color: initPalette.rimB.clone(),
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const tickMatOuter = new THREE.LineBasicMaterial({
      color: initPalette.rimA.clone(),
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Ring 1 — Inner Equatorial Precision Gimbal
    const gyro1 = new THREE.Group();
    gyro1.rotation.set(0.46, 0.22, 0.12);
    const torus1Geo = new THREE.TorusGeometry(1.24, 0.0085, 10, 96);
    const torus1 = new THREE.Mesh(torus1Geo, ringMatPrimary);
    const ticks1Geo = buildEtchedTicksGeometry(1.24, 72, 0.036, 0.075, 6);
    const ticks1 = new THREE.LineSegments(ticks1Geo, tickMat);
    gyro1.add(torus1, ticks1);

    // 4 Cardinal optical vernier nodes on Ring 1
    const nodeGeo = new THREE.OctahedronGeometry(0.026, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: initPalette.rimB.clone(),
      transparent: true,
      opacity: 0.9,
    });
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
      gyro1.add(node);
    }
    rootGroup.add(gyro1);

    // Ring 2 — Mid-Axis Optical Gyroscope (tilted 58°)
    const gyro2 = new THREE.Group();
    gyro2.rotation.set(1.02, -0.54, 0.42);
    const torus2Geo = new THREE.TorusGeometry(1.46, 0.0065, 10, 108);
    const torus2 = new THREE.Mesh(torus2Geo, ringMatSecondary);
    const ticks2Geo = buildEtchedTicksGeometry(1.46, 60, 0.03, 0.068, 5);
    const ticks2 = new THREE.LineSegments(ticks2Geo, tickMatOuter);
    gyro2.add(torus2, ticks2);
    rootGroup.add(gyro2);

    // Ring 3 — Outer Telemetry Azimuth Ring (counter-rotating, tilted -42°)
    const gyro3 = new THREE.Group();
    gyro3.rotation.set(-0.74, 0.68, -0.36);
    const torus3Geo = new THREE.TorusGeometry(1.68, 0.005, 8, 120);
    const torus3 = new THREE.Mesh(torus3Geo, ringMatSecondary);
    const ticks3Geo = buildEtchedTicksGeometry(1.68, 96, 0.024, 0.056, 8);
    const ticks3 = new THREE.LineSegments(ticks3Geo, tickMatOuter);
    gyro3.add(torus3, ticks3);
    rootGroup.add(gyro3);

    // 3. Volumetric Neural Particle Field (~760 crisp sub-pixel 3D points)
    const particleCount = isSoftwareGl ? 620 : 760;
    const pPositions = new Float32Array(particleCount * 3);
    const pPhases = new Float32Array(particleCount);
    const pSizes = new Float32Array(particleCount);
    const pSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      // Fibonacci-jittered multi-shell orbital sphere
      const u = (i + 0.5) / particleCount;
      const phi = Math.acos(1 - 2 * u);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const shellBias = i % 3 === 0 ? 1.18 : i % 3 === 1 ? 1.54 : 1.92;
      const r = shellBias + (((i * 7919) % 100) / 100) * 0.34;
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.cos(phi);
      pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      pPhases[i] = ((i * 104729) % 1000) / 1000 * Math.PI * 2;
      pSizes[i] = 1.6 + (((i * 3571) % 100) / 100) * 2.4;
      pSpeeds[i] = (i % 2 === 0 ? 1 : -1) * (0.08 + (((i * 2297) % 100) / 100) * 0.16);
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
    particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    particleGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpeeds, 1));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAudioLevel: { value: 0 },
        uPixelRatio: { value: dpr },
        uColorA: { value: initPalette.rimA.clone() },
        uColorB: { value: initPalette.rimB.clone() },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particleField = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particleField);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    let contextLost = false;
    let currentTurbulence = initPalette.turbulence;
    let currentSpin = initPalette.spinSpeed;
    const clock = new THREE.Clock();
    const freqBuffer = new Uint8Array(new ArrayBuffer(64));

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl?.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const activePhase = phaseRef.current;
      const targetPal = PALETTES[activePhase];

      // Read live audio RMS directly from AnalyserNode when available (zero React re-render overhead)
      let liveAudio = audioLevelRef.current;
      const analyser = analyserRef?.current ?? null;
      if (analyser) {
        try {
          analyser.getByteTimeDomainData(freqBuffer);
          let sum = 0;
          for (let i = 0; i < freqBuffer.length; i += 1) {
            const n = (freqBuffer[i] - 128) / 128;
            sum += n * n;
          }
          const rms = Math.sqrt(sum / freqBuffer.length);
          liveAudio = Math.max(liveAudio, Math.min(1, rms * 3.8));
        } catch {
          // ignore
        }
      } else if (activePhase === 'ringing') {
        liveAudio = 0.25 + 0.22 * Math.max(0, Math.sin(elapsed * 4.2));
      }

      smoothedAudioRef.current = THREE.MathUtils.damp(
        smoothedAudioRef.current,
        liveAudio,
        10,
        dt,
      );
      const audio = smoothedAudioRef.current;

      // Smoothly damp shader colors, turbulence, and rotational velocity
      const colorAlpha = 1 - Math.exp(-5.5 * dt);
      sphereMat.uniforms.uRimColorA.value.lerp(targetPal.rimA, colorAlpha);
      sphereMat.uniforms.uRimColorB.value.lerp(targetPal.rimB, colorAlpha);
      particleMat.uniforms.uColorA.value.lerp(targetPal.particle, colorAlpha);
      particleMat.uniforms.uColorB.value.lerp(targetPal.rimB, colorAlpha);

      ringMatPrimary.emissive.lerp(targetPal.rimA, colorAlpha);
      ringMatSecondary.emissive.lerp(targetPal.ring, colorAlpha);
      tickMat.color.lerp(targetPal.rimB, colorAlpha);
      tickMatOuter.color.lerp(targetPal.rimA, colorAlpha);
      nodeMat.color.lerp(targetPal.rimB, colorAlpha);
      innerCageMat.color.lerp(targetPal.rimA, colorAlpha);
      rimLight.color.lerp(targetPal.rimA, colorAlpha);

      currentTurbulence = THREE.MathUtils.damp(currentTurbulence, targetPal.turbulence, 5, dt);
      currentSpin = THREE.MathUtils.damp(currentSpin, targetPal.spinSpeed + audio * 0.9, 5, dt);

      sphereMat.uniforms.uTime.value = elapsed;
      sphereMat.uniforms.uAudioLevel.value = audio;
      sphereMat.uniforms.uTurbulence.value = currentTurbulence;

      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uAudioLevel.value = audio;

      // Precision multi-axis gyroscope kinematics
      coreSphere.rotation.y += dt * (0.22 + currentSpin * 0.18);
      coreSphere.rotation.x = Math.sin(elapsed * 0.45) * 0.12;
      const coreScale = 1 + audio * 0.085;
      coreSphere.scale.setScalar(coreScale);

      innerCage.rotation.y -= dt * (0.35 + currentSpin * 0.28);
      innerCage.rotation.z += dt * 0.22;
      innerCageMat.opacity = 0.14 + audio * 0.24;

      gyro1.rotation.z += dt * (0.36 * currentSpin);
      gyro1.rotation.x = 0.46 + Math.sin(elapsed * 0.65) * 0.16;

      gyro2.rotation.z -= dt * (0.28 * currentSpin);
      gyro2.rotation.y = -0.54 + Math.cos(elapsed * 0.52) * 0.22;

      gyro3.rotation.z += dt * (0.19 * currentSpin);
      gyro3.rotation.x = -0.74 + Math.sin(elapsed * 0.38) * 0.14;

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (showWaveform) {
        drawWaveformStrip(
          waveformCanvasRef.current,
          activePhase,
          audio,
          elapsed,
          analyser,
          freqBuffer,
        );
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        const meshLike = obj as {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        if (meshLike.geometry) {
          meshLike.geometry.dispose();
        }
        if (Array.isArray(meshLike.material)) {
          meshLike.material.forEach((m) => m.dispose());
        } else if (meshLike.material) {
          meshLike.material.dispose();
        }
      });

      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [analyserRef, showWaveform, size, useFallback2D]);

  // High-craft Canvas 2D fallback (when WebGL unavailable or prefers-reduced-motion)
  useEffect(() => {
    if (!useFallback2D) return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const reducedMotion = prefersReducedMotionNow();
    const freqBuffer = new Uint8Array(new ArrayBuffer(64));
    let raf = 0;
    const start = performance.now();

    const render2D = (now: number) => {
      const elapsed = (now - start) / 1000;
      drawCanvas2DFallback(canvas, phaseRef.current, audioLevelRef.current, elapsed, reducedMotion);
      if (showWaveform) {
        drawWaveformStrip(
          waveformCanvasRef.current,
          phaseRef.current,
          audioLevelRef.current,
          elapsed,
          analyserRef?.current ?? null,
          freqBuffer,
        );
      }
      if (!reducedMotion) {
        raf = requestAnimationFrame(render2D);
      }
    };

    render2D(start);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [analyserRef, phase, audioLevel, showWaveform, size, useFallback2D]);

  // Size waveform canvas cleanly for crisp retina bars
  useEffect(() => {
    if (!showWaveform) return;
    const wf = waveformCanvasRef.current;
    if (!wf) return;
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    wf.width = Math.round(256 * dpr);
    wf.height = Math.round(28 * dpr);
  }, [showWaveform]);

  const activePalette = PALETTES[phase];

  const coreVisual = (
    <div
      className="relative flex items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 50% 50%, ${activePalette.glowCss} 0%, rgba(3,5,8,0.4) 56%, rgba(3,5,8,0) 76%)`,
      }}
    >
      {useFallback2D ? (
        <canvas
          ref={fallbackCanvasRef}
          aria-hidden="true"
          className="h-full w-full"
        />
      ) : (
        <div
          ref={mountRef}
          data-testid="ved-holo-webgl-mount"
          className="h-full w-full"
        />
      )}
    </div>
  );

  return (
    <div
      data-testid="ved-holo-core"
      className={`relative flex flex-col items-center justify-center ${className}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel || 'Interact with Vedika holographic core'}
          className="group relative flex items-center justify-center rounded-full transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {coreVisual}
        </button>
      ) : (
        coreVisual
      )}

      {showWaveform && (
        <div
          className="mt-2 flex h-7 w-64 items-center justify-center"
          aria-hidden="true"
        >
          <canvas
            ref={waveformCanvasRef}
            data-testid="ved-holo-waveform"
            className="h-7 w-64"
          />
        </div>
      )}
    </div>
  );
}
