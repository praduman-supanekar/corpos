/**
 * CorpOS Part 31 — Rigged Skeletal GLB Asset Loader (`SkeletonUtils` + `AnimationMixer`),
 * Box3 Normalization & Cinematic Matte Clay-Wood PBR Shading.
 *
 * Loads handcrafted `.glb` models ONCE via `GLTFLoader`:
 *   - `/models/desk-pod.glb` (static workstation normalized to ~1.75 world units wide, y = 0)
 *   - `/models/agent-male.glb` (rigged SkinnedMesh + 7 skeletal animation clips, normalized to ~1.15 tall)
 *   - `/models/agent-female.glb` (rigged SkinnedMesh + 7 skeletal animation clips, normalized to ~1.15 tall)
 *
 * Critical rigging invariants:
 *   1. Rigged `SkinnedMesh` scenes are cloned strictly with `SkeletonUtils.clone(template.scene)`
 *      so bone bindings remain intact and characters animate smoothly (ZERO stuck A-Pose).
 *   2. Normalization scale & bottom-to-y=0 offset are applied via a parent wrapper transform
 *      (never mutating rigged `SkinnedMesh` vertex buffers or inverseBindMatrices).
 *   3. Each rendered agent owns an independent `THREE.AnimationMixer` with case-insensitive mapping
 *      for all 7 embedded clips (`idle`, `walk`, `run`, `walk-cartoon`/`Cartoon walk`,
 *      `run-cartoon`/`Cartoon run`, `wave`, `jump`), smooth 0.25s crossfades, and 1-shot returns.
 *   4. Matte walnut (`#5C4030`, `roughness: 0.72`) and department-tinted tactile matte-clay
 *      (`roughness: 0.65`, `metalness: 0.05`) materials prevent blown-out white glare.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import type { OfficeZoneId } from '../../core/virtualOffice.ts';
import { OFFICE_ZONES_3D } from '../../core/virtualOffice3d.ts';

export const GLB_MODEL_PATHS = {
  deskPod: '/models/desk-pod.glb',
  agentMale: '/models/agent-male.glb',
  agentFemale: '/models/agent-female.glb',
} as const;

export const DESK_TARGET_WIDTH = 1.75;
export const AGENT_TARGET_HEIGHT = 1.15;

export type AgentAnimClipKey =
  | 'idle'
  | 'walk'
  | 'run'
  | 'cartoonWalk'
  | 'cartoonRun'
  | 'wave'
  | 'jump';

export interface NormalizedStaticGlbAsset {
  geometry: THREE.BufferGeometry;
  width: number;
  height: number;
  depth: number;
  scaleFactor: number;
}

export interface RiggedGlbTemplate {
  scene: THREE.Object3D;
  animations: THREE.AnimationClip[];
  clips: Partial<Record<AgentAnimClipKey, THREE.AnimationClip>>;
  scaleFactor: number;
  offset: THREE.Vector3;
  rawHeight: number;
  hasSkeleton: boolean;
}

export interface RiggedAgentInstance {
  wrapper: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  playLoop: (clipKey: AgentAnimClipKey, fadeSeconds?: number) => void;
  playOneShot: (clipKey: 'wave' | 'jump', fadeSeconds?: number) => void;
  update: (deltaSeconds: number) => void;
  dispose: () => void;
}

export interface LoadedGlbAssetPack {
  deskPod: NormalizedStaticGlbAsset | null;
  agentMale: RiggedGlbTemplate | null;
  agentFemale: RiggedGlbTemplate | null;
  deskMaterial: THREE.MeshStandardMaterial;
  departmentMascotMaterials: Map<OfficeZoneId, THREE.MeshStandardMaterial>;
  dispose: () => void;
}

function resolvePublicModelUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  if (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) {
    const base = String(import.meta.env.BASE_URL);
    if (base === './' || base === '.') {
      return `./${clean}`;
    }
    return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
  }
  return `/${clean}`;
}

/**
 * Case-insensitively maps embedded GLTF animation clips (`idle`, `walk`, `run`,
 * `walk-cartoon` / `Cartoon walk`, `run-cartoon` / `Cartoon run`, `wave`, `jump`)
 * into canonical keys with sensible fallbacks.
 */
export function mapEmbeddedAnimationClips(
  animations: readonly THREE.AnimationClip[],
): Partial<Record<AgentAnimClipKey, THREE.AnimationClip>> {
  const byNorm = new Map<string, THREE.AnimationClip>();
  for (const clip of animations) {
    const norm = clip.name.trim().toLowerCase().replace(/[\s_]+/g, '-');
    byNorm.set(norm, clip);
  }

  const find = (...candidates: string[]): THREE.AnimationClip | undefined => {
    for (const c of candidates) {
      const exact = byNorm.get(c);
      if (exact) return exact;
    }
    for (const [k, clip] of byNorm.entries()) {
      if (candidates.some((c) => k.includes(c))) return clip;
    }
    return undefined;
  };

  const idle = find('idle', 'stand', 'breathe');
  const walk = find('walk');
  const run = find('run');
  const cartoonWalk = find('walk-cartoon', 'cartoon-walk') ?? walk;
  const cartoonRun = find('run-cartoon', 'cartoon-run') ?? run;
  const wave = find('wave', 'greet', 'hello');
  const jump = find('jump', 'cheer', 'celebrate');

  return {
    idle,
    walk: walk ?? cartoonWalk,
    run: run ?? cartoonRun,
    cartoonWalk,
    cartoonRun,
    wave,
    jump,
  };
}

/**
 * Normalizes a static single-mesh GLB (like `desk-pod.glb`) into a single shared `BufferGeometry`
 * centered on X/Z, grounded flush at y = 0, scaled to targetWidth, with smooth vertex normals.
 */
function normalizeStaticGltfToSharedGeometry(
  scene: THREE.Object3D,
  options: { targetWidth?: number; targetHeight?: number; rotateY?: number },
): NormalizedStaticGlbAsset | null {
  let sourceMesh: THREE.Mesh | null = null;
  let maxVerts = 0;

  scene.updateMatrixWorld(true);
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      const pos = mesh.geometry.getAttribute('position');
      const count = pos ? pos.count : 0;
      if (count > maxVerts) {
        maxVerts = count;
        sourceMesh = mesh;
      }
    }
  });

  if (!sourceMesh) return null;
  const meshRef = sourceMesh as THREE.Mesh;
  const geometry = meshRef.geometry.clone();

  geometry.applyMatrix4(meshRef.matrixWorld);
  if (options.rotateY) {
    geometry.rotateY(options.rotateY);
  }

  geometry.computeBoundingBox();
  const box = geometry.boundingBox ? geometry.boundingBox.clone() : new THREE.Box3();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  geometry.translate(-center.x, -box.min.y, -center.z);

  let scaleFactor = 1;
  if (options.targetWidth && size.x > 0.0001) {
    scaleFactor = options.targetWidth / size.x;
  } else if (options.targetHeight && size.y > 0.0001) {
    scaleFactor = options.targetHeight / size.y;
  }

  geometry.scale(scaleFactor, scaleFactor, scaleFactor);

  if (!geometry.getAttribute('normal')) {
    geometry.computeVertexNormals();
  }

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const finalSize = new THREE.Vector3();
  geometry.boundingBox?.getSize(finalSize);

  scene.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.isMesh) {
      m.geometry?.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else if (m.material) {
        m.material.dispose();
      }
    }
  });

  return {
    geometry,
    width: finalSize.x,
    height: finalSize.y,
    depth: finalSize.z,
    scaleFactor,
  };
}

/**
 * Prepares a rigged `SkinnedMesh` GLTF template WITHOUT mutating its geometry buffers
 * so skeleton `inverseBindMatrices` and all 7 embedded skeletal animations remain 100% intact.
 * Computes exact `Box3` scale + bottom-to-y=0 offset for wrapper-group normalization.
 */
function prepareRiggedGltfTemplate(
  scene: THREE.Object3D,
  animations: THREE.AnimationClip[],
  targetHeight = AGENT_TARGET_HEIGHT,
): RiggedGlbTemplate {
  let hasSkeleton = false;
  scene.updateMatrixWorld(true);
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      hasSkeleton = true;
    }
    if (mesh.isMesh && mesh.geometry && !mesh.geometry.getAttribute('normal')) {
      mesh.geometry.computeVertexNormals();
    }
  });

  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const rawHeight = size.y > 0.001 ? size.y : 1.96;
  const scaleFactor = targetHeight / rawHeight;
  const offset = new THREE.Vector3(
    -center.x * scaleFactor,
    -box.min.y * scaleFactor,
    -center.z * scaleFactor,
  );

  return {
    scene,
    animations,
    clips: mapEmbeddedAnimationClips(animations),
    scaleFactor,
    offset,
    rawHeight,
    hasSkeleton,
  };
}

/**
 * Clones a rigged GLB template strictly using `SkeletonUtils.clone(template.scene)`,
 * normalizes its pivot & height cleanly on a wrapper group, assigns the shared matte-clay
 * department PBR material, and boots an independent `THREE.AnimationMixer` immediately into
 * relaxed `Idle` (zero stuck A-Pose!).
 */
export function instantiateRiggedAgent(
  template: RiggedGlbTemplate,
  departmentMaterial: THREE.MeshStandardMaterial,
  options: { isSoftwareGl: boolean; phaseOffset: number },
): RiggedAgentInstance {
  const clonedScene = SkeletonUtils.clone(template.scene);
  clonedScene.scale.setScalar(template.scaleFactor);
  clonedScene.position.copy(template.offset);

  clonedScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.material = departmentMaterial;
      mesh.receiveShadow = !options.isSoftwareGl;
      mesh.castShadow = false;
      // Prevent SkinnedMesh bounding-sphere over-culling during Jump / Wave animations
      mesh.frustumCulled = false;
    }
  });

  const wrapper = new THREE.Group();
  wrapper.add(clonedScene);

  if (!template.animations.length) {
    return {
      wrapper,
      mixer: null,
      playLoop: () => {},
      playOneShot: () => {},
      update: () => {},
      dispose: () => {},
    };
  }

  const mixer = new THREE.AnimationMixer(clonedScene);
  const actions: Partial<Record<AgentAnimClipKey, THREE.AnimationAction>> = {};
  (Object.keys(template.clips) as AgentAnimClipKey[]).forEach((key) => {
    const clip = template.clips[key];
    if (clip) {
      actions[key] = mixer.clipAction(clip);
    }
  });

  let currentBaseLoopKey: AgentAnimClipKey = 'idle';
  let activeAction: THREE.AnimationAction | null = null;
  let playingOneShot = false;

  // Boot immediately into relaxed `Idle` with per-agent phase offset (zero A-Pose flash)
  const idleAction = actions.idle ?? Object.values(actions)[0] ?? null;
  if (idleAction) {
    idleAction.setLoop(THREE.LoopRepeat, Infinity);
    idleAction.reset().play();
    const dur = idleAction.getClip().duration || 1;
    idleAction.time = ((options.phaseOffset % dur) + dur) % dur;
    activeAction = idleAction;
    mixer.update(0);
  }

  const crossFadeToAction = (
    next: THREE.AnimationAction,
    fadeSeconds: number,
    loopMode: THREE.AnimationActionLoopStyles,
    repetitions: number,
  ) => {
    if (activeAction === next && next.isRunning() && loopMode === THREE.LoopRepeat) {
      return;
    }
    next.enabled = true;
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.setLoop(loopMode, repetitions);
    next.clampWhenFinished = loopMode === THREE.LoopOnce;
    next.reset().play();
    if (activeAction && activeAction !== next) {
      activeAction.crossFadeTo(next, fadeSeconds, false);
    }
    activeAction = next;
  };

  const onMixerFinished = (e: { action: THREE.AnimationAction }) => {
    if (!playingOneShot) return;
    if (e.action !== activeAction) return;
    playingOneShot = false;
    const returnAction = actions[currentBaseLoopKey] ?? actions.idle;
    if (returnAction) {
      crossFadeToAction(returnAction, 0.25, THREE.LoopRepeat, Infinity);
    }
  };
  mixer.addEventListener('finished', onMixerFinished);

  return {
    wrapper,
    mixer,
    playLoop: (clipKey: AgentAnimClipKey, fadeSeconds = 0.25) => {
      currentBaseLoopKey = clipKey;
      if (playingOneShot) return;
      const target = actions[clipKey] ?? actions.idle;
      if (!target) return;
      crossFadeToAction(target, fadeSeconds, THREE.LoopRepeat, Infinity);
    },
    playOneShot: (clipKey: 'wave' | 'jump', fadeSeconds = 0.2) => {
      const target = actions[clipKey];
      if (!target) return;
      playingOneShot = true;
      crossFadeToAction(target, fadeSeconds, THREE.LoopOnce, 1);
    },
    update: (deltaSeconds: number) => {
      const clampedDelta = Math.min(Math.max(deltaSeconds, 0), 0.05);
      mixer.update(clampedDelta);
    },
    dispose: () => {
      mixer.removeEventListener('finished', onMixerFinished);
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
    },
  };
}

/**
 * Rich Matte Walnut Wood + Dark-Slate & Brushed Brass PBR Shader for `desk-pod.glb`.
 * Calibrated (`roughness: 0.72`, `metalness: 0.06`, restrained neutral monitor bezel)
 * to eliminate blown-out white glare under ACESFilmicToneMapping + selective bloom.
 */
export function createDeskPodPbrMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: '#5C4030',
    roughness: 0.72,
    metalness: 0.06,
    envMapIntensity: 0.42,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDeskLocalPos;
        varying vec3 vDeskLocalNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vDeskLocalPos = position;
        vDeskLocalNormal = normalize(normal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDeskLocalPos;
        varying vec3 vDeskLocalNormal;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Rich matte walnut wood grain + architectural dark-slate & muted brushed brass accents
        float grain = sin(vDeskLocalPos.x * 38.0 + sin(vDeskLocalPos.z * 14.0) * 1.8) * 0.038;
        vec3 walnutCol = vec3(0.361, 0.251, 0.188) + vec3(grain * 0.85, grain * 0.58, grain * 0.4);
        vec3 slateAccent = vec3(0.13, 0.16, 0.21);
        vec3 warmStoneMonitor = vec3(0.52, 0.49, 0.44);
        vec3 brassLamp = vec3(0.68, 0.54, 0.27);
        vec3 chairLeather = vec3(0.42, 0.25, 0.18);

        vec3 col = walnutCol;

        // Swivel chair zone on -Z side: dark slate base/backrest + warm cognac cushion
        float chairMask = 1.0 - smoothstep(-0.22, -0.08, vDeskLocalPos.z);
        float cushionBand = smoothstep(0.28, 0.44, vDeskLocalPos.y) * (1.0 - smoothstep(0.56, 0.72, vDeskLocalPos.y));
        vec3 chairCol = mix(slateAccent, chairLeather, cushionBand * 0.75);
        col = mix(col, chairCol, chairMask * 0.88);

        // Matte warm-stone monitor housing on upper +Z (toned down to prevent white bloom)
        float monMask = smoothstep(0.84, 0.96, vDeskLocalPos.y)
          * smoothstep(0.06, 0.18, vDeskLocalPos.z)
          * smoothstep(-0.54, -0.42, vDeskLocalPos.x);
        col = mix(col, warmStoneMonitor, monMask * 0.72);

        // Brushed brass lamp shade on upper-left +Z (after Math.PI alignment)
        float lampMask = smoothstep(0.78, 0.92, vDeskLocalPos.y)
          * (1.0 - smoothstep(-0.50, -0.34, vDeskLocalPos.x))
          * smoothstep(0.0, 0.18, vDeskLocalPos.z);
        col = mix(col, brassLamp, lampMask * 0.85);

        float heightAo = mix(0.78, 1.04, clamp(vDeskLocalPos.y / 1.35, 0.0, 1.0));
        float upBounce = mix(0.86, 1.04, vDeskLocalNormal.y * 0.5 + 0.5);
        diffuseColor.rgb = col * heightAo * upBounce;`,
      );
  };
  mat.customProgramCacheKey = () => 'corpos-desk-pod-walnut-pbr-v2';

  return mat;
}

/**
 * Tactile Matte-Clay Figurine PBR Material cloned per department (`roughness: 0.65`, `metalness: 0.05`).
 * Uses bind-pose `position.y` normalized by the template's raw height (~1.96) so cream sneakers,
 * tailored charcoal trousers, department blazer, and warm sculpted head/glasses stay locked
 * seamlessly to the skeleton during Walk, Run, Wave, and Jump animations!
 */
export function createDepartmentMascotPbrMaterial(
  zoneId: OfficeZoneId,
  departmentHex: string,
  rawModelHeight = 1.96,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: departmentHex,
    roughness: 0.65,
    metalness: 0.05,
    envMapIntensity: 0.46,
  });

  const deptColor = new THREE.Color(departmentHex);
  const r = deptColor.r.toFixed(4);
  const g = deptColor.g.toFixed(4);
  const b = deptColor.b.toFixed(4);
  const hNorm = Math.max(0.5, rawModelHeight).toFixed(4);

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMascotBindPos;
        varying vec3 vMascotBindNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vMascotBindPos = position;
        vMascotBindNormal = normalize(normal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMascotBindPos;
        varying vec3 vMascotBindNormal;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float h = clamp(vMascotBindPos.y / ${hNorm}, 0.0, 1.0);
        vec3 deptCol = vec3(${r}, ${g}, ${b});
        vec3 sneakerCream = vec3(0.72, 0.69, 0.63);
        vec3 trouserCharcoal = mix(vec3(0.14, 0.16, 0.20), deptCol, 0.20);
        vec3 headWarmTint = mix(deptCol, vec3(0.78, 0.73, 0.66), 0.34);

        // Bind-pose height bands stay locked to sneakers, trousers, blazer & head through all bone animations
        vec3 clayCol = deptCol;
        float shoeMask = 1.0 - smoothstep(0.075, 0.135, h);
        float pantsMask = smoothstep(0.115, 0.165, h) * (1.0 - smoothstep(0.35, 0.43, h));
        float headMask = smoothstep(0.57, 0.67, h);

        clayCol = mix(clayCol, trouserCharcoal, pantsMask * 0.84);
        clayCol = mix(clayCol, sneakerCream, shoeMask * 0.88);
        clayCol = mix(clayCol, headWarmTint, headMask * 0.58);

        // Subtle sculpted clay cavity definition so eyes, glasses, ears & lapels read crisply
        float cavityAo = mix(0.78, 1.05, vMascotBindNormal.y * 0.5 + 0.5);
        float frontPop = 1.0 + max(0.0, vMascotBindNormal.z) * 0.06;
        diffuseColor.rgb = clayCol * cavityAo * frontPop;`,
      );
  };
  mat.customProgramCacheKey = () => `corpos-mascot-clay-${zoneId}-v2`;

  return mat;
}

/**
 * Loads `/models/desk-pod.glb`, `/models/agent-male.glb`, and `/models/agent-female.glb`
 * in parallel once. Desk geometry is shared across clones; rigged agents retain their full
 * skeleton & 7 animations for `SkeletonUtils.clone()` instantiation per agent.
 */
export async function loadCorpOsGlbAssets(
  signal?: AbortSignal,
): Promise<LoadedGlbAssetPack> {
  const loader = new GLTFLoader();

  const loadDesk = async (): Promise<NormalizedStaticGlbAsset | null> => {
    if (signal?.aborted) return null;
    try {
      const gltf = await loader.loadAsync(resolvePublicModelUrl(GLB_MODEL_PATHS.deskPod));
      if (signal?.aborted) return null;
      return normalizeStaticGltfToSharedGeometry(gltf.scene, {
        targetWidth: DESK_TARGET_WIDTH,
        rotateY: Math.PI,
      });
    } catch {
      return null;
    }
  };

  const loadRiggedAgent = async (modelPath: string): Promise<RiggedGlbTemplate | null> => {
    if (signal?.aborted) return null;
    try {
      const gltf = await loader.loadAsync(resolvePublicModelUrl(modelPath));
      if (signal?.aborted) return null;
      return prepareRiggedGltfTemplate(gltf.scene, gltf.animations || [], AGENT_TARGET_HEIGHT);
    } catch {
      return null;
    }
  };

  const [deskPod, agentMale, agentFemale] = await Promise.all([
    loadDesk(),
    loadRiggedAgent(GLB_MODEL_PATHS.agentMale),
    loadRiggedAgent(GLB_MODEL_PATHS.agentFemale),
  ]);

  const rawHeight = agentMale?.rawHeight ?? agentFemale?.rawHeight ?? 1.96;
  const deskMaterial = createDeskPodPbrMaterial();
  const departmentMascotMaterials = new Map<OfficeZoneId, THREE.MeshStandardMaterial>();
  for (const zone of OFFICE_ZONES_3D) {
    departmentMascotMaterials.set(
      zone.id,
      createDepartmentMascotPbrMaterial(zone.id, zone.mascotHex, rawHeight),
    );
  }

  const disposeTemplate = (tpl: RiggedGlbTemplate | null) => {
    if (!tpl) return;
    tpl.scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else if (m.material) {
          m.material.dispose();
        }
      }
    });
  };

  return {
    deskPod,
    agentMale,
    agentFemale,
    deskMaterial,
    departmentMascotMaterials,
    dispose: () => {
      deskPod?.geometry.dispose();
      disposeTemplate(agentMale);
      disposeTemplate(agentFemale);
      deskMaterial.dispose();
      departmentMascotMaterials.forEach((m) => m.dispose());
    },
  };
}
