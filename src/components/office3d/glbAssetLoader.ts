/**
 * CorpOS Part 30 — Stylized GLB Asset Loader, Box3 Normalization & Tactile Clay-Wood PBR Shading.
 *
 * Loads custom handcrafted `.glb` models ONCE via `GLTFLoader`:
 *   - `/models/desk-pod.glb` (normalized to ~1.75 world units wide, grounded at y = 0)
 *   - `/models/agent-male.glb` (normalized to ~1.15 world units tall, grounded at y = 0)
 *   - `/models/agent-female.glb` (normalized to ~1.15 world units tall, grounded at y = 0)
 *
 * Key engineering invariants:
 *   1. Shared `BufferGeometry` across all 42 workstation & 42 agent clones (zero GPU memory duplication).
 *   2. Automatic `computeVertexNormals()` for untextured sculpt meshes + `Box3` X/Z centering + bottom-to-y=0 snapping.
 *   3. Tactile `MeshStandardMaterial` (`roughness: 0.62`, `metalness: 0.08`) enhanced via subtle
 *      object-space PBR `onBeforeCompile` height/curvature shading so warm walnut wood (`#5C4030`),
 *      dark-slate accents, brushed brass desk lamp, and department-tinted matte-vinyl mascots
 *      (ears, glasses, blazer, sneakers) pop cleanly under RoomEnvironment + warm 3200K lighting.
 *   4. Graceful fallback if a `.glb` fails to load or in headless environments without interrupting WebGL.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { OfficeZoneId } from '../../core/virtualOffice.ts';
import { OFFICE_ZONES_3D } from '../../core/virtualOffice3d.ts';

export const GLB_MODEL_PATHS = {
  deskPod: '/models/desk-pod.glb',
  agentMale: '/models/agent-male.glb',
  agentFemale: '/models/agent-female.glb',
} as const;

export const DESK_TARGET_WIDTH = 1.75;
export const AGENT_TARGET_HEIGHT = 1.15;

export interface NormalizedGlbAsset {
  geometry: THREE.BufferGeometry;
  width: number;
  height: number;
  depth: number;
  scaleFactor: number;
}

export interface LoadedGlbAssetPack {
  deskPod: NormalizedGlbAsset | null;
  agentMale: NormalizedGlbAsset | null;
  agentFemale: NormalizedGlbAsset | null;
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
 * Extracts and normalizes the primary mesh geometry from a loaded GLTF scene:
 *   - Computes smooth vertex normals if absent (critical for untextured sculpt `.glb` assets)
 *   - Applies optional Y rotation so front aligns with +Z
 *   - Computes `Box3`, centers X & Z pivot, snaps bottom cleanly to `y = 0`
 *   - Scales uniformly to targetWidth (for desk) or targetHeight (for agents)
 *   - Bakes transform once into the single shared `BufferGeometry` so all 42 clones share 1 GPU buffer
 */
function normalizeGltfToSharedGeometry(
  scene: THREE.Object3D,
  options: { targetWidth?: number; targetHeight?: number; rotateY?: number },
): NormalizedGlbAsset | null {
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

  // Apply the mesh's own world transform into geometry space so normalization is exact
  geometry.applyMatrix4(meshRef.matrixWorld);

  if (options.rotateY) {
    geometry.rotateY(options.rotateY);
  }

  // Compute Box3 bounds and normalize pivot (X/Z centered, bottom cleanly at y = 0)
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

  // Untextured sculpt meshes often lack precomputed vertex normals — compute once for smooth PBR
  if (!geometry.getAttribute('normal')) {
    geometry.computeVertexNormals();
  }

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const finalSize = new THREE.Vector3();
  geometry.boundingBox?.getSize(finalSize);

  // Dispose original un-normalized scene geometries/materials immediately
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
 * Tactile Warm Walnut Wood + Dark-Slate & Brushed Brass PBR Shader for untextured `desk-pod.glb`.
 * Keeps full Three.js `MeshStandardMaterial` PBR lighting (`roughness: 0.62`, `metalness: 0.08`)
 * while injecting subtle object-space walnut wood grain, dark-slate drawer/chair contrast,
 * matte cream monitor bezel, and warm brushed-brass lamp shade tones.
 */
export function createDeskPodPbrMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: '#5C4030',
    roughness: 0.62,
    metalness: 0.08,
    envMapIntensity: 0.72,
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
        // Tactile matte walnut grain + subtle architectural dark-slate & brass accents
        float grain = sin(vDeskLocalPos.x * 38.0 + sin(vDeskLocalPos.z * 14.0) * 1.8) * 0.045;
        vec3 walnutCol = vec3(0.361, 0.251, 0.188) + vec3(grain * 0.9, grain * 0.62, grain * 0.42);
        vec3 slateAccent = vec3(0.145, 0.176, 0.224);
        vec3 creamMonitor = vec3(0.76, 0.72, 0.64);
        vec3 brassLamp = vec3(0.76, 0.61, 0.31);
        vec3 chairLeather = vec3(0.46, 0.27, 0.19);

        vec3 col = walnutCol;

        // Swivel chair zone on -Z side: dark slate base/backrest + warm cognac cushion
        float chairMask = 1.0 - smoothstep(-0.22, -0.08, vDeskLocalPos.z);
        float cushionBand = smoothstep(0.28, 0.44, vDeskLocalPos.y) * (1.0 - smoothstep(0.56, 0.72, vDeskLocalPos.y));
        vec3 chairCol = mix(slateAccent, chairLeather, cushionBand * 0.75);
        col = mix(col, chairCol, chairMask * 0.88);

        // Monitor housing on upper +Z center-right
        float monMask = smoothstep(0.84, 0.96, vDeskLocalPos.y)
          * smoothstep(0.06, 0.18, vDeskLocalPos.z)
          * smoothstep(-0.54, -0.42, vDeskLocalPos.x);
        col = mix(col, creamMonitor, monMask * 0.78);

        // Brushed brass lamp corner on upper-left +Z (after Math.PI alignment)
        float lampMask = smoothstep(0.78, 0.92, vDeskLocalPos.y)
          * (1.0 - smoothstep(-0.50, -0.34, vDeskLocalPos.x))
          * smoothstep(0.0, 0.18, vDeskLocalPos.z);
        col = mix(col, brassLamp, lampMask * 0.85);

        // Subtle crevice & upward ambient bounce for crisp sculpted depth
        float heightAo = mix(0.78, 1.08, clamp(vDeskLocalPos.y / 1.35, 0.0, 1.0));
        float upBounce = mix(0.88, 1.06, vDeskLocalNormal.y * 0.5 + 0.5);
        diffuseColor.rgb = col * heightAo * upBounce;`,
      );
  };
  mat.customProgramCacheKey = () => 'corpos-desk-pod-walnut-pbr-v1';

  return mat;
}

/**
 * Tactile Matte-Vinyl Sculpted Mascot PBR Material cloned per department.
 * Preserves full `MeshStandardMaterial` (`roughness: 0.62`, `metalness: 0.08`) while
 * tinting cleanly with the department's signature color and adding subtle vertical
 * figurine contrast (cream sneakers, tailored charcoal trousers, department blazer,
 * warm sculpted head/ears + crisp rim AO so glasses & silhouette pop in 3D).
 */
export function createDepartmentMascotPbrMaterial(
  zoneId: OfficeZoneId,
  departmentHex: string,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: departmentHex,
    roughness: 0.62,
    metalness: 0.08,
    envMapIntensity: 0.78,
  });

  const deptColor = new THREE.Color(departmentHex);
  const r = deptColor.r.toFixed(4);
  const g = deptColor.g.toFixed(4);
  const b = deptColor.b.toFixed(4);

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMascotLocalPos;
        varying vec3 vMascotLocalNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vMascotLocalPos = position;
        vMascotLocalNormal = normalize(normal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMascotLocalPos;
        varying vec3 vMascotLocalNormal;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float h = clamp(vMascotLocalPos.y / 1.15, 0.0, 1.0);
        vec3 deptCol = vec3(${r}, ${g}, ${b});
        vec3 sneakerCream = vec3(0.84, 0.81, 0.75);
        vec3 trouserCharcoal = mix(vec3(0.16, 0.18, 0.22), deptCol, 0.22);
        vec3 headWarmTint = mix(deptCol, vec3(0.92, 0.87, 0.81), 0.36);

        // Bottom sneakers -> tailored trousers -> crisp department blazer -> sculpted head/ears
        vec3 vinylCol = deptCol;
        float shoeMask = 1.0 - smoothstep(0.08, 0.145, h);
        float pantsMask = smoothstep(0.12, 0.17, h) * (1.0 - smoothstep(0.34, 0.42, h));
        float headMask = smoothstep(0.56, 0.66, h);

        vinylCol = mix(vinylCol, trouserCharcoal, pantsMask * 0.82);
        vinylCol = mix(vinylCol, sneakerCream, shoeMask * 0.9);
        vinylCol = mix(vinylCol, headWarmTint, headMask * 0.62);

        // Soft studio clay depth & facial contour definition (makes glasses, ears, lapels pop)
        float cavityAo = mix(0.80, 1.08, vMascotLocalNormal.y * 0.5 + 0.5);
        float frontPop = 1.0 + max(0.0, vMascotLocalNormal.z) * 0.08;
        diffuseColor.rgb = vinylCol * cavityAo * frontPop;`,
      );
  };
  mat.customProgramCacheKey = () => `corpos-mascot-vinyl-${zoneId}-v1`;

  return mat;
}

/**
 * Loads `/models/desk-pod.glb`, `/models/agent-male.glb`, and `/models/agent-female.glb`
 * in parallel once, normalizes them with `Box3`, and returns shared geometries +
 * department-tinted tactile PBR materials. Any individual failure resolves safely to `null`
 * so the procedural fallback remains intact without breaking the scene.
 */
export async function loadCorpOsGlbAssets(
  signal?: AbortSignal,
): Promise<LoadedGlbAssetPack> {
  const loader = new GLTFLoader();

  const loadOne = async (
    modelPath: string,
    opts: { targetWidth?: number; targetHeight?: number; rotateY?: number },
  ): Promise<NormalizedGlbAsset | null> => {
    if (signal?.aborted) return null;
    const url = resolvePublicModelUrl(modelPath);
    try {
      const gltf = await loader.loadAsync(url);
      if (signal?.aborted) {
        gltf.scene.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.isMesh) m.geometry?.dispose();
        });
        return null;
      }
      return normalizeGltfToSharedGeometry(gltf.scene, opts);
    } catch {
      return null;
    }
  };

  const [deskPod, agentMale, agentFemale] = await Promise.all([
    // Rotate desk-pod.glb by Math.PI so monitor/lamp sit on +Z and swivel chair on -Z
    loadOne(GLB_MODEL_PATHS.deskPod, {
      targetWidth: DESK_TARGET_WIDTH,
      rotateY: Math.PI,
    }),
    loadOne(GLB_MODEL_PATHS.agentMale, {
      targetHeight: AGENT_TARGET_HEIGHT,
    }),
    loadOne(GLB_MODEL_PATHS.agentFemale, {
      targetHeight: AGENT_TARGET_HEIGHT,
    }),
  ]);

  const deskMaterial = createDeskPodPbrMaterial();
  const departmentMascotMaterials = new Map<OfficeZoneId, THREE.MeshStandardMaterial>();
  for (const zone of OFFICE_ZONES_3D) {
    departmentMascotMaterials.set(
      zone.id,
      createDepartmentMascotPbrMaterial(zone.id, zone.mascotHex),
    );
  }

  return {
    deskPod,
    agentMale,
    agentFemale,
    deskMaterial,
    departmentMascotMaterials,
    dispose: () => {
      deskPod?.geometry.dispose();
      agentMale?.geometry.dispose();
      agentFemale?.geometry.dispose();
      deskMaterial.dispose();
      departmentMascotMaterials.forEach((m) => m.dispose());
    },
  };
}
