/**
 * Procedural Architectural 3D Studio Asset Builders for CorpOS Virtual HQ.
 *
 * Aesthetic: Obsidian Architectural Studio (warm matte walnut desks, anodized gunmetal frames,
 * honed dark basalt conference table with brushed brass inlays, smoked architectural glass,
 * and minimalist sculptural agent figurines — 100% zero external GLB dependencies).
 */

import * as THREE from 'three';
import type { OfficeZoneConfig, OfficeZoneId } from '../../core/virtualOffice.ts';
import { OFFICE_ZONES_3D, SCRUM_TABLE_3D } from '../../core/virtualOffice3d.ts';
import {
  createDepartmentScreenTexture,
  createHologramTableTexture,
} from './proceduralTextures.ts';

export interface BlinkingLed3D {
  material: THREE.MeshStandardMaterial;
  baseIntensity: number;
  speed: number;
  phase: number;
}

export interface HologramWarRoomRig {
  group: THREE.Group;
  globeMesh: THREE.Mesh;
  innerCoreMesh: THREE.Mesh;
  orbitRingA: THREE.Mesh;
  orbitRingB: THREE.Mesh;
  holoArcGroup: THREE.Group;
  holoCenterMat: THREE.MeshStandardMaterial;
  brassHaloMat: THREE.MeshStandardMaterial;
  holoPointLight: THREE.PointLight;
}

export interface SculptedDroidParts {
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  visorMesh: THREE.Mesh;
  headGroup: THREE.Group;
}

export interface Office3DAssetKit {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  isSoftwareGl: boolean;
  maxAnisotropy: number;

  // Architectural PBR materials
  gunmetalMat: THREE.MeshStandardMaterial;
  brushedAlumMat: THREE.MeshStandardMaterial;
  walnutWoodMat: THREE.MeshStandardMaterial;
  brassAccentMat: THREE.MeshStandardMaterial;
  basaltStoneMat: THREE.MeshStandardMaterial;
  darkGlassMat: THREE.MeshPhysicalMaterial;
  deskPadMat: THREE.MeshStandardMaterial;
  monitorBezelMat: THREE.MeshStandardMaterial;
  chairMeshMat: THREE.MeshStandardMaterial;
  droidGraphiteMat: THREE.MeshStandardMaterial;
  droidExecSilverMat: THREE.MeshStandardMaterial;
  droidJointMat: THREE.MeshStandardMaterial;
  helmetShellMat: THREE.MeshStandardMaterial;
  concretePotMat: THREE.MeshStandardMaterial;
  soilMat: THREE.MeshStandardMaterial;
  leafDarkMat: THREE.MeshStandardMaterial;
  leafBrightMat: THREE.MeshStandardMaterial;

  zoneAccentMats: Map<OfficeZoneId, THREE.MeshStandardMaterial>;
  zoneTrimMats: Map<OfficeZoneId, THREE.MeshStandardMaterial>;
  deptScreenTextures: Map<OfficeZoneId, THREE.CanvasTexture>;

  // Shared workstation geometries
  deskTopGeo: THREE.BufferGeometry;
  deskSideLegGeo: THREE.BufferGeometry;
  deskCornerCapGeo: THREE.BufferGeometry;
  deskFrontLedGeo: THREE.BufferGeometry;
  deskMatGeo: THREE.BufferGeometry;
  keyboardGeo: THREE.BufferGeometry;
  mouseGeo: THREE.BufferGeometry;
  monitorStandPoleGeo: THREE.BufferGeometry;
  monitorStandArmGeo: THREE.BufferGeometry;
  monitorFrameGeo: THREE.BufferGeometry;
  monitorScreenGeo: THREE.BufferGeometry;
  chairBaseHubGeo: THREE.BufferGeometry;
  chairSpokeGeo: THREE.BufferGeometry;
  chairStemGeo: THREE.BufferGeometry;
  chairSeatGeo: THREE.BufferGeometry;
  chairBackFrameGeo: THREE.BufferGeometry;
  chairHeadrestGeo: THREE.BufferGeometry;
  chairArmrestGeo: THREE.BufferGeometry;

  // Shared sculpted minimalist architectural figurine geometries
  torsoUpperGeo: THREE.BufferGeometry;
  torsoWaistGeo: THREE.BufferGeometry;
  shoulderPadGeo: THREE.BufferGeometry;
  chestTrimGeo: THREE.BufferGeometry;
  neckGeo: THREE.BufferGeometry;
  collarRingGeo: THREE.BufferGeometry;
  helmetDomeGeo: THREE.BufferGeometry;
  visorDomeGeo: THREE.BufferGeometry;
  visorLedStripGeo: THREE.BufferGeometry;
  earPodGeo: THREE.BufferGeometry;
  upperArmGeo: THREE.BufferGeometry;
  elbowJointGeo: THREE.BufferGeometry;
  forearmGeo: THREE.BufferGeometry;
  handGeo: THREE.BufferGeometry;
  thighGeo: THREE.BufferGeometry;
  kneeJointGeo: THREE.BufferGeometry;
  shinGeo: THREE.BufferGeometry;
  bootGeo: THREE.BufferGeometry;

  // Shared planter geometries
  planterPotGeo: THREE.BufferGeometry;
  planterSoilGeo: THREE.BufferGeometry;
  leafFrondGeo: THREE.BufferGeometry;
}

export function createOffice3DAssetKit(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  textures: THREE.Texture[],
): Office3DAssetKit {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Anodized dark gunmetal, warm matte walnut wood, brushed brass, honed basalt, smoked glass
  const gunmetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#191e27',
      roughness: 0.34,
      metalness: 0.84,
    }),
  );
  const brushedAlumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#222833',
      roughness: 0.36,
      metalness: 0.72,
    }),
  );
  const walnutWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#3d2b1f',
      roughness: 0.56,
      metalness: 0.06,
    }),
  );
  const brassAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D4A853',
      roughness: 0.28,
      metalness: 0.9,
    }),
  );
  const basaltStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#11151d',
      roughness: 0.44,
      metalness: 0.14,
    }),
  );
  const darkGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#16202e',
      transparent: true,
      opacity: 0.24,
      roughness: 0.12,
      metalness: 0.08,
      reflectivity: 0.75,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const deskPadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0c1017',
      roughness: 0.88,
      metalness: 0.04,
    }),
  );
  const monitorBezelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0b0e14',
      roughness: 0.26,
      metalness: 0.78,
    }),
  );
  const chairMeshMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#151a24',
      roughness: 0.82,
      metalness: 0.08,
    }),
  );

  // Minimalist sculptural architectural figurine materials (matte obsidian graphite + brushed executive titanium)
  const droidGraphiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1c222e',
      roughness: 0.5,
      metalness: 0.38,
    }),
  );
  const droidExecSilverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#c4cdd9',
      roughness: 0.34,
      metalness: 0.55,
    }),
  );
  const droidJointMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2e3748',
      roughness: 0.26,
      metalness: 0.84,
    }),
  );
  const helmetShellMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#181e29',
      roughness: 0.22,
      metalness: 0.66,
    }),
  );

  // Architectural basalt-concrete planters & botanical foliage
  const concretePotMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#343b46',
      roughness: 0.84,
      metalness: 0.08,
    }),
  );
  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#181513',
      roughness: 0.96,
      metalness: 0.0,
    }),
  );
  const leafDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#164e31',
      roughness: 0.64,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );
  const leafBrightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1f7a4c',
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );

  // Restrained architectural anodized accents (no loud neon emission)
  const zoneAccentMats = new Map<OfficeZoneId, THREE.MeshStandardMaterial>();
  const zoneTrimMats = new Map<OfficeZoneId, THREE.MeshStandardMaterial>();
  const deptScreenTextures = new Map<OfficeZoneId, THREE.CanvasTexture>();

  for (const zDef of OFFICE_ZONES_3D) {
    zoneAccentMats.set(
      zDef.id,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#2a3240',
          emissive: zDef.accentHex,
          emissiveIntensity: 0.22,
          roughness: 0.32,
          metalness: 0.72,
        }),
      ),
    );
    zoneTrimMats.set(
      zDef.id,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: zDef.id === 'executive' ? '#D4A853' : '#64748b',
          emissive: zDef.id === 'executive' ? '#D4A853' : zDef.accentHex,
          emissiveIntensity: 0.24,
          roughness: 0.28,
          metalness: 0.82,
        }),
      ),
    );
    deptScreenTextures.set(
      zDef.id,
      trackTex(createDepartmentScreenTexture(zDef.id, maxAnisotropy)),
    );
  }

  return {
    trackGeo,
    trackMat,
    trackTex,
    isSoftwareGl,
    maxAnisotropy,
    gunmetalMat,
    brushedAlumMat,
    walnutWoodMat,
    brassAccentMat,
    basaltStoneMat,
    darkGlassMat,
    deskPadMat,
    monitorBezelMat,
    chairMeshMat,
    droidGraphiteMat,
    droidExecSilverMat,
    droidJointMat,
    helmetShellMat,
    concretePotMat,
    soilMat,
    leafDarkMat,
    leafBrightMat,
    zoneAccentMats,
    zoneTrimMats,
    deptScreenTextures,

    // Refined walnut & anodized gunmetal workstation geometries
    deskTopGeo: trackGeo(new THREE.BoxGeometry(1.44, 0.055, 0.74)),
    deskSideLegGeo: trackGeo(new THREE.BoxGeometry(0.055, 0.69, 0.68)),
    deskCornerCapGeo: trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.72, 12)),
    deskFrontLedGeo: trackGeo(new THREE.BoxGeometry(1.36, 0.012, 0.014)),
    deskMatGeo: trackGeo(new THREE.BoxGeometry(0.76, 0.01, 0.27)),
    keyboardGeo: trackGeo(new THREE.BoxGeometry(0.42, 0.02, 0.14)),
    mouseGeo: trackGeo(new THREE.CapsuleGeometry(0.024, 0.044, 4, 8)),
    monitorStandPoleGeo: trackGeo(new THREE.CylinderGeometry(0.024, 0.032, 0.35, 12)),
    monitorStandArmGeo: trackGeo(new THREE.BoxGeometry(0.6, 0.024, 0.028)),
    monitorFrameGeo: trackGeo(new THREE.BoxGeometry(0.58, 0.34, 0.018)),
    monitorScreenGeo: trackGeo(new THREE.PlaneGeometry(0.55, 0.31)),

    // Ergonomic studio chair geometries
    chairBaseHubGeo: trackGeo(new THREE.CylinderGeometry(0.055, 0.07, 0.055, 12)),
    chairSpokeGeo: trackGeo(new THREE.BoxGeometry(0.48, 0.022, 0.03)),
    chairStemGeo: trackGeo(new THREE.CylinderGeometry(0.026, 0.03, 0.34, 10)),
    chairSeatGeo: trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.44)),
    chairBackFrameGeo: trackGeo(new THREE.BoxGeometry(0.42, 0.5, 0.048)),
    chairHeadrestGeo: trackGeo(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8)),
    chairArmrestGeo: trackGeo(new THREE.BoxGeometry(0.045, 0.22, 0.28)),

    // Minimalist sculptural architectural figurine geometries
    torsoUpperGeo: trackGeo(new THREE.CylinderGeometry(0.195, 0.145, 0.39, 16)),
    torsoWaistGeo: trackGeo(new THREE.CylinderGeometry(0.142, 0.158, 0.15, 14)),
    shoulderPadGeo: trackGeo(new THREE.SphereGeometry(0.082, 14, 10)),
    chestTrimGeo: trackGeo(new THREE.BoxGeometry(0.018, 0.3, 0.02)),
    neckGeo: trackGeo(new THREE.CylinderGeometry(0.052, 0.066, 0.11, 12)),
    collarRingGeo: trackGeo(new THREE.TorusGeometry(0.104, 0.014, 8, 20)),
    helmetDomeGeo: trackGeo(new THREE.SphereGeometry(0.158, 20, 16)),
    visorDomeGeo: trackGeo(
      new THREE.SphereGeometry(
        0.162,
        20,
        14,
        -Math.PI * 0.36,
        Math.PI * 0.72,
        Math.PI * 0.24,
        Math.PI * 0.42,
      ),
    ),
    visorLedStripGeo: trackGeo(
      new THREE.TorusGeometry(0.148, 0.008, 8, 20, Math.PI * 0.58),
    ),
    earPodGeo: trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.024, 12)),
    upperArmGeo: trackGeo(new THREE.CapsuleGeometry(0.044, 0.16, 6, 12)),
    elbowJointGeo: trackGeo(new THREE.SphereGeometry(0.04, 10, 8)),
    forearmGeo: trackGeo(new THREE.CapsuleGeometry(0.036, 0.15, 6, 12)),
    handGeo: trackGeo(new THREE.SphereGeometry(0.038, 10, 8)),
    thighGeo: trackGeo(new THREE.CapsuleGeometry(0.056, 0.2, 6, 12)),
    kneeJointGeo: trackGeo(new THREE.SphereGeometry(0.044, 10, 8)),
    shinGeo: trackGeo(new THREE.CapsuleGeometry(0.044, 0.19, 6, 12)),
    bootGeo: trackGeo(new THREE.BoxGeometry(0.095, 0.06, 0.155)),

    // Faceted concrete planter geometries
    planterPotGeo: trackGeo(new THREE.CylinderGeometry(0.36, 0.26, 0.48, 8)),
    planterSoilGeo: trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 8)),
    leafFrondGeo: trackGeo(new THREE.ConeGeometry(0.115, 0.52, 5)),
  };
}

/**
 * Builds a minimalist sculptural architectural figurine for each CorpOS specialist.
 * Matte basalt-graphite / executive titanium form with refined 1px metallic trim and sleek visor.
 */
export function createSculptedDroidAvatar(
  kit: Office3DAssetKit,
  zone: OfficeZoneConfig,
): SculptedDroidParts {
  const bodyGroup = new THREE.Group();
  const isExecutive = zone.id === 'executive';
  const suitMat = isExecutive ? kit.droidExecSilverMat : kit.droidGraphiteMat;
  const trimMat = isExecutive
    ? kit.brassAccentMat
    : (kit.zoneTrimMats.get(zone.id) ?? kit.gunmetalMat);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.1, 0.54, 0);

    const thigh = new THREE.Mesh(kit.thighGeo, suitMat);
    thigh.position.set(0, -0.14, 0);
    const knee = new THREE.Mesh(kit.kneeJointGeo, kit.droidJointMat);
    knee.position.set(0, -0.27, 0.01);
    const shin = new THREE.Mesh(kit.shinGeo, suitMat);
    shin.position.set(0, -0.4, 0);
    const boot = new THREE.Mesh(kit.bootGeo, kit.droidJointMat);
    boot.position.set(0, -0.505, 0.025);

    legPivot.add(thigh, knee, shin, boot);
    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const waist = new THREE.Mesh(kit.torsoWaistGeo, kit.droidJointMat);
  waist.position.set(0, 0.58, 0);

  const torso = new THREE.Mesh(kit.torsoUpperGeo, suitMat);
  torso.position.set(0, 0.83, 0);
  torso.scale.set(1.1, 1.0, 0.7);
  torso.castShadow = !kit.isSoftwareGl;

  // Minimal single architectural sternum inlay line
  const centerTrim = new THREE.Mesh(kit.chestTrimGeo, trimMat);
  centerTrim.position.set(0, 0.84, 0.136);

  const collarRing = new THREE.Mesh(kit.collarRingGeo, trimMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 1.03, 0);

  const neck = new THREE.Mesh(kit.neckGeo, kit.droidJointMat);
  neck.position.set(0, 1.07, 0);

  // Sculpted minimalist head silhouette with smoked obsidian visor + subtle status strip
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0);

  const helmet = new THREE.Mesh(
    kit.helmetDomeGeo,
    isExecutive ? kit.droidExecSilverMat : kit.helmetShellMat,
  );
  helmet.scale.set(0.92, 1.08, 1.0);
  helmet.castShadow = !kit.isSoftwareGl;

  const visorMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0e1420',
      emissive: isExecutive ? '#D4A853' : '#94a3b8',
      emissiveIntensity: 0.35,
      roughness: 0.1,
      metalness: 0.88,
    }),
  );
  const visorMesh = new THREE.Mesh(kit.visorDomeGeo, visorMat);
  visorMesh.scale.set(0.94, 1.04, 1.03);
  visorMesh.rotation.y = -Math.PI / 2;

  const visorStrip = new THREE.Mesh(kit.visorLedStripGeo, visorMat);
  visorStrip.position.set(0, 0.015, 0.018);
  visorStrip.rotation.x = Math.PI / 2;
  visorStrip.rotation.z = Math.PI * 0.21;

  const earL = new THREE.Mesh(kit.earPodGeo, kit.droidJointMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.148, 0, 0);

  const earR = new THREE.Mesh(kit.earPodGeo, kit.droidJointMat);
  earR.rotation.z = Math.PI / 2;
  earR.position.set(0.148, 0, 0);

  headGroup.add(helmet, visorMesh, visorStrip, earL, earR);

  const buildArm = (
    side: -1 | 1,
  ): { shoulderPivot: THREE.Group; forearmPivot: THREE.Group } => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.24, 0.96, 0);

    const shoulderPad = new THREE.Mesh(kit.shoulderPadGeo, suitMat);
    const upperArm = new THREE.Mesh(kit.upperArmGeo, suitMat);
    upperArm.position.set(0, -0.14, 0);

    const elbow = new THREE.Mesh(kit.elbowJointGeo, kit.droidJointMat);
    elbow.position.set(0, -0.26, 0);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.26, 0);

    const forearm = new THREE.Mesh(kit.forearmGeo, suitMat);
    forearm.position.set(0, -0.12, 0);

    const hand = new THREE.Mesh(kit.handGeo, kit.droidJointMat);
    hand.position.set(0, -0.245, 0.015);

    forearmPivot.add(forearm, hand);
    shoulderPivot.add(shoulderPad, upperArm, elbow, forearmPivot);

    return { shoulderPivot, forearmPivot };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  bodyGroup.add(
    leftLeg,
    rightLeg,
    waist,
    torso,
    centerTrim,
    collarRing,
    neck,
    headGroup,
    leftArm.shoulderPivot,
    rightArm.shoulderPivot,
  );

  return {
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArmPivot: leftArm.shoulderPivot,
    rightArmPivot: rightArm.shoulderPivot,
    leftForearmPivot: leftArm.forearmPivot,
    rightForearmPivot: rightArm.forearmPivot,
    visorMesh,
    headGroup,
  };
}

/**
 * Builds a warm matte walnut & anodized gunmetal workstation with ultra-thin dual curved monitors
 * and a minimalist brushed-brass / anodized edge inlay (zero harsh neon desk bars).
 */
export function createCurvedWorkstation(
  kit: Office3DAssetKit,
  zone: OfficeZoneConfig,
  screenMat: THREE.MeshStandardMaterial,
): { group: THREE.Group; screens: [THREE.Mesh, THREE.Mesh] } {
  const deskGroup = new THREE.Group();

  // Warm matte walnut slab tabletop
  const tabletop = new THREE.Mesh(kit.deskTopGeo, kit.walnutWoodMat);
  tabletop.position.set(0, 0.72, 0.34);
  tabletop.castShadow = !kit.isSoftwareGl;
  tabletop.receiveShadow = !kit.isSoftwareGl;
  deskGroup.add(tabletop);

  // Anodized gunmetal rounded side bevels & architectural legs
  const leftCap = new THREE.Mesh(kit.deskCornerCapGeo, kit.gunmetalMat);
  leftCap.rotation.x = Math.PI / 2;
  leftCap.position.set(-0.72, 0.71, 0.34);
  const rightCap = new THREE.Mesh(kit.deskCornerCapGeo, kit.gunmetalMat);
  rightCap.rotation.x = Math.PI / 2;
  rightCap.position.set(0.72, 0.71, 0.34);

  const leftLegSlab = new THREE.Mesh(kit.deskSideLegGeo, kit.gunmetalMat);
  leftLegSlab.position.set(-0.71, 0.35, 0.34);
  leftLegSlab.castShadow = !kit.isSoftwareGl;

  const rightLegSlab = new THREE.Mesh(kit.deskSideLegGeo, kit.gunmetalMat);
  rightLegSlab.position.set(0.71, 0.35, 0.34);
  rightLegSlab.castShadow = !kit.isSoftwareGl;

  // Hairline 1px brushed brass (executive) or gunmetal front inlay trim
  const deskAccent = new THREE.Mesh(
    kit.deskFrontLedGeo,
    zone.id === 'executive' ? kit.brassAccentMat : kit.gunmetalMat,
  );
  deskAccent.position.set(0, 0.72, 0.714);

  // Ultra-thin Dual Curved Architectural Monitors
  const pole = new THREE.Mesh(kit.monitorStandPoleGeo, kit.gunmetalMat);
  pole.position.set(0, 0.9, 0.56);
  const arm = new THREE.Mesh(kit.monitorStandArmGeo, kit.gunmetalMat);
  arm.position.set(0, 1.03, 0.54);

  const leftMonGrp = new THREE.Group();
  leftMonGrp.position.set(-0.305, 1.08, 0.49);
  leftMonGrp.rotation.y = 0.22;
  const leftBezel = new THREE.Mesh(kit.monitorFrameGeo, kit.monitorBezelMat);
  const leftScreen = new THREE.Mesh(kit.monitorScreenGeo, screenMat);
  leftScreen.position.z = -0.011;
  leftScreen.rotation.y = Math.PI;
  leftMonGrp.add(leftBezel, leftScreen);

  const rightMonGrp = new THREE.Group();
  rightMonGrp.position.set(0.305, 1.08, 0.49);
  rightMonGrp.rotation.y = -0.22;
  const rightBezel = new THREE.Mesh(kit.monitorFrameGeo, kit.monitorBezelMat);
  const rightScreen = new THREE.Mesh(kit.monitorScreenGeo, screenMat);
  rightScreen.position.z = -0.011;
  rightScreen.rotation.y = Math.PI;
  rightMonGrp.add(rightBezel, rightScreen);

  // Matte obsidian desk pad + low-profile mechanical keyboard + mouse
  const deskPad = new THREE.Mesh(kit.deskMatGeo, kit.deskPadMat);
  deskPad.position.set(0, 0.752, 0.22);
  const kb = new THREE.Mesh(kit.keyboardGeo, kit.monitorBezelMat);
  kb.position.set(-0.07, 0.768, 0.22);
  const mouse = new THREE.Mesh(kit.mouseGeo, kit.monitorBezelMat);
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.24, 0.766, 0.22);

  // Ergonomic studio swivel chair
  const chairGrp = new THREE.Group();
  chairGrp.position.set(0, 0, -0.34);

  const baseHub = new THREE.Mesh(kit.chairBaseHubGeo, kit.gunmetalMat);
  baseHub.position.y = 0.05;
  const spokeA = new THREE.Mesh(kit.chairSpokeGeo, kit.gunmetalMat);
  spokeA.position.y = 0.04;
  const spokeB = new THREE.Mesh(kit.chairSpokeGeo, kit.gunmetalMat);
  spokeB.position.y = 0.04;
  spokeB.rotation.y = Math.PI / 3;
  const spokeC = new THREE.Mesh(kit.chairSpokeGeo, kit.gunmetalMat);
  spokeC.position.y = 0.04;
  spokeC.rotation.y = (Math.PI * 2) / 3;

  const stem = new THREE.Mesh(kit.chairStemGeo, kit.gunmetalMat);
  stem.position.y = 0.24;
  const seat = new THREE.Mesh(kit.chairSeatGeo, kit.chairMeshMat);
  seat.position.y = 0.44;
  const back = new THREE.Mesh(kit.chairBackFrameGeo, kit.chairMeshMat);
  back.position.set(0, 0.72, -0.2);
  back.rotation.x = -0.1;
  const headrest = new THREE.Mesh(kit.chairHeadrestGeo, kit.chairMeshMat);
  headrest.rotation.z = Math.PI / 2;
  headrest.position.set(0, 1.03, -0.22);
  const armL = new THREE.Mesh(kit.chairArmrestGeo, kit.gunmetalMat);
  armL.position.set(-0.24, 0.56, -0.02);
  const armR = new THREE.Mesh(kit.chairArmrestGeo, kit.gunmetalMat);
  armR.position.set(0.24, 0.56, -0.02);

  chairGrp.add(baseHub, spokeA, spokeB, spokeC, stem, seat, back, headrest, armL, armR);

  deskGroup.add(
    leftCap,
    rightCap,
    leftLegSlab,
    rightLegSlab,
    deskAccent,
    pole,
    arm,
    leftMonGrp,
    rightMonGrp,
    deskPad,
    kb,
    mouse,
    chairGrp,
  );

  return { group: deskGroup, screens: [leftScreen, rightScreen] };
}

/**
 * Builds the signature Dark-Stone Round Executive Conference Table:
 * - Stepped dark honed basalt dais with 1px brushed-brass perimeter inlays
 * - Sculptural gunmetal pedestal & monolithic dark-stone circular tabletop
 * - 10 minimalist executive chairs
 * - Refined subtle architectural holographic centerpiece (cool silver-cyan + brass halo)
 */
export function createHolographicWarRoom(kit: Office3DAssetKit): HologramWarRoomRig {
  const group = new THREE.Group();
  group.position.set(SCRUM_TABLE_3D.cx, 0, SCRUM_TABLE_3D.cz);

  // Stepped honed basalt circular dais
  const step1 = new THREE.Mesh(
    kit.trackGeo(
      new THREE.CylinderGeometry(
        SCRUM_TABLE_3D.rugRadius + 0.22,
        SCRUM_TABLE_3D.rugRadius + 0.3,
        0.055,
        56,
      ),
    ),
    kit.basaltStoneMat,
  );
  step1.position.y = 0.028;
  step1.receiveShadow = !kit.isSoftwareGl;

  const step2 = new THREE.Mesh(
    kit.trackGeo(
      new THREE.CylinderGeometry(
        SCRUM_TABLE_3D.rugRadius - 0.2,
        SCRUM_TABLE_3D.rugRadius - 0.14,
        0.06,
        56,
      ),
    ),
    kit.basaltStoneMat,
  );
  step2.position.y = 0.08;
  step2.receiveShadow = !kit.isSoftwareGl;

  // Razor-thin brushed executive brass perimeter inlays (replaces garish neon floor rings)
  const outerBrassRing = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(SCRUM_TABLE_3D.rugRadius + 0.22, 0.014, 8, 64)),
    kit.brassAccentMat,
  );
  outerBrassRing.rotation.x = Math.PI / 2;
  outerBrassRing.position.y = 0.058;

  const innerBrassRing = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(SCRUM_TABLE_3D.rugRadius - 0.19, 0.011, 8, 60)),
    kit.brassAccentMat,
  );
  innerBrassRing.rotation.x = Math.PI / 2;
  innerBrassRing.position.y = 0.112;

  group.add(step1, step2, outerBrassRing, innerBrassRing);

  // Sculptural dark gunmetal pedestal with brushed brass collar
  const pedFoot = new THREE.Mesh(
    kit.trackGeo(new THREE.CylinderGeometry(0.9, 1.2, 0.12, 28)),
    kit.gunmetalMat,
  );
  pedFoot.position.y = 0.17;
  const pedMid = new THREE.Mesh(
    kit.trackGeo(new THREE.CylinderGeometry(0.48, 0.66, 0.58, 24)),
    kit.gunmetalMat,
  );
  pedMid.position.y = 0.52;
  const pedCollar = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(0.54, 0.018, 8, 32)),
    kit.brassAccentMat,
  );
  pedCollar.rotation.x = Math.PI / 2;
  pedCollar.position.y = 0.79;
  group.add(pedFoot, pedMid, pedCollar);

  // Monolithic Dark Honed Basalt Round Executive Table Top with recessed brass calibration map
  const holoTableTex = kit.trackTex(createHologramTableTexture(kit.maxAnisotropy));
  const tableStoneMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: holoTableTex,
      roughness: 0.36,
      metalness: 0.24,
    }),
  );
  const tableTop = new THREE.Mesh(
    kit.trackGeo(
      new THREE.CylinderGeometry(
        SCRUM_TABLE_3D.tableRadius,
        SCRUM_TABLE_3D.tableRadius * 0.98,
        0.085,
        52,
      ),
    ),
    tableStoneMat,
  );
  tableTop.position.y = 0.88;
  tableTop.castShadow = !kit.isSoftwareGl;
  tableTop.receiveShadow = !kit.isSoftwareGl;

  // Brushed brass perimeter edge inlay on the executive stone table
  const tableRimBrass = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(SCRUM_TABLE_3D.tableRadius + 0.008, 0.016, 10, 64)),
    kit.brassAccentMat,
  );
  tableRimBrass.rotation.x = Math.PI / 2;
  tableRimBrass.position.y = 0.895;
  group.add(tableTop, tableRimBrass);

  // Recessed central architectural projection ring
  const holoCenterMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.65,
    }),
  );
  const holoEmitter = new THREE.Mesh(
    kit.trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 0.036, 32)),
    holoCenterMat,
  );
  holoEmitter.position.y = 0.935;
  group.add(holoEmitter);

  // === RESTRAINED ARCHITECTURAL HOLOGRAPHIC CENTERPIECE ===
  const globeMat = kit.trackMat(
    new THREE.MeshBasicMaterial({
      color: '#94a3b8',
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    }),
  );
  const globeMesh = new THREE.Mesh(
    kit.trackGeo(new THREE.IcosahedronGeometry(0.68, 2)),
    globeMat,
  );
  globeMesh.position.y = 1.98;

  const innerCoreMat = kit.trackMat(
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  const innerCoreMesh = new THREE.Mesh(
    kit.trackGeo(new THREE.SphereGeometry(0.48, 20, 16)),
    innerCoreMat,
  );
  innerCoreMesh.position.y = 1.98;

  const orbitMatA = kit.trackMat(
    new THREE.MeshBasicMaterial({
      color: '#D4A853',
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const orbitRingA = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(0.98, 0.01, 8, 56)),
    orbitMatA,
  );
  orbitRingA.position.y = 1.98;
  orbitRingA.rotation.x = Math.PI * 0.38;
  orbitRingA.rotation.y = 0.35;

  const orbitMatB = kit.trackMat(
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const orbitRingB = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(1.16, 0.008, 8, 56)),
    orbitMatB,
  );
  orbitRingB.position.y = 1.98;
  orbitRingB.rotation.x = -Math.PI * 0.32;
  orbitRingB.rotation.z = 0.45;

  const holoArcGroup = new THREE.Group();
  holoArcGroup.position.y = 1.46;
  const arcMat = kit.trackMat(
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const arcGeo = kit.trackGeo(
    new THREE.CylinderGeometry(1.3, 1.3, 0.28, 16, 1, true, 0, Math.PI * 0.28),
  );
  for (let i = 0; i < 3; i += 1) {
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.rotation.y = (i / 3) * Math.PI * 2;
    holoArcGroup.add(arc);
  }

  // Soft warm-neutral studio pool above conference table
  const holoPointLight = new THREE.PointLight('#ffdcb8', 1.8, 12, 1.8);
  holoPointLight.position.set(0, 2.35, 0);

  group.add(globeMesh, innerCoreMesh, orbitRingA, orbitRingB, holoArcGroup, holoPointLight);

  // === CIRCULAR SMOKED-GLASS EXECUTIVE POD ENCLOSURE (4 curved glass bays with N/S/E/W open walkway arches) ===
  const podR = SCRUM_TABLE_3D.podGlassRadius;
  const podH = 2.68;
  const bayArc = Math.PI * 0.34;
  const bayOffsets = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];

  const glassBayGeo = kit.trackGeo(
    new THREE.CylinderGeometry(podR, podR, podH, 24, 1, true, -bayArc / 2, bayArc),
  );
  const topRailArcGeo = kit.trackGeo(
    new THREE.TorusGeometry(podR, 0.042, 8, 28, bayArc),
  );
  const baseRailArcGeo = kit.trackGeo(
    new THREE.TorusGeometry(podR, 0.055, 8, 28, bayArc),
  );
  const podPostGeo = kit.trackGeo(new THREE.CylinderGeometry(0.044, 0.048, podH + 0.14, 10));

  for (const centerAng of bayOffsets) {
    const bayGlass = new THREE.Mesh(glassBayGeo, kit.darkGlassMat);
    bayGlass.position.y = podH / 2 + 0.06;
    bayGlass.rotation.y = centerAng;
    group.add(bayGlass);

    const topArc = new THREE.Mesh(topRailArcGeo, kit.gunmetalMat);
    topArc.rotation.x = Math.PI / 2;
    topArc.rotation.z = -centerAng + Math.PI / 2 - bayArc / 2;
    topArc.position.y = podH + 0.09;
    group.add(topArc);

    const baseArc = new THREE.Mesh(baseRailArcGeo, kit.gunmetalMat);
    baseArc.rotation.x = Math.PI / 2;
    baseArc.rotation.z = -centerAng + Math.PI / 2 - bayArc / 2;
    baseArc.position.y = 0.06;
    group.add(baseArc);

    // Mullion posts framing each open entrance arch
    for (const side of [-1, 1]) {
      const postAng = centerAng + (side * bayArc) / 2;
      const post = new THREE.Mesh(podPostGeo, kit.gunmetalMat);
      post.position.set(Math.sin(postAng) * podR, podH / 2 + 0.06, Math.cos(postAng) * podR);
      group.add(post);
    }
  }

  // Full circular upper ring crown tying the circular glass pod together
  const podCrownRing = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(podR, 0.036, 10, 72)),
    kit.gunmetalMat,
  );
  podCrownRing.rotation.x = Math.PI / 2;
  podCrownRing.position.y = podH + 0.12;
  group.add(podCrownRing);

  // Signature Suspended Warm Brushed-Brass Halo Chandelier Ring (matches Zone 01 Blueprint)
  const brassHaloMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D4A853',
      emissive: '#D4A853',
      emissiveIntensity: 0.78,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );
  const suspendedBrassHalo = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(2.55, 0.095, 14, 72)),
    brassHaloMat,
  );
  suspendedBrassHalo.rotation.x = Math.PI / 2;
  suspendedBrassHalo.position.y = 3.25;
  group.add(suspendedBrassHalo);

  // Subtle recessed warm inner glow band beneath the suspended brass halo
  const haloGlowUnderside = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(2.55, 0.038, 8, 64)),
    kit.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#ffe4b5',
        transparent: true,
        opacity: 0.82,
      }),
    ),
  );
  haloGlowUnderside.rotation.x = Math.PI / 2;
  haloGlowUnderside.position.y = 3.16;
  group.add(haloGlowUnderside);

  // Thin brushed-brass suspension cables anchoring the halo ring
  const cableGeo = kit.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 1.35, 6));
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const cable = new THREE.Mesh(cableGeo, kit.brassAccentMat);
    cable.position.set(Math.cos(a) * 2.55, 3.92, Math.sin(a) * 2.55);
    group.add(cable);
  }

  // 10 Executive Chairs around the Dark-Stone Round Table
  for (let i = 0; i < 10; i += 1) {
    const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const sx = Math.cos(ang) * (SCRUM_TABLE_3D.tableRadius + 0.66);
    const sz = Math.sin(ang) * (SCRUM_TABLE_3D.tableRadius + 0.66);
    const chairGrp = new THREE.Group();
    chairGrp.position.set(sx, 0.11, sz);
    chairGrp.rotation.y = Math.atan2(-sx, -sz);

    const cHub = new THREE.Mesh(kit.chairBaseHubGeo, kit.gunmetalMat);
    cHub.position.y = 0.04;
    const cSpokeA = new THREE.Mesh(kit.chairSpokeGeo, kit.gunmetalMat);
    cSpokeA.position.y = 0.03;
    const cSpokeB = new THREE.Mesh(kit.chairSpokeGeo, kit.gunmetalMat);
    cSpokeB.position.y = 0.03;
    cSpokeB.rotation.y = Math.PI / 2;
    const cStem = new THREE.Mesh(kit.chairStemGeo, kit.gunmetalMat);
    cStem.position.y = 0.22;
    const cSeat = new THREE.Mesh(kit.chairSeatGeo, kit.chairMeshMat);
    cSeat.position.y = 0.42;
    const cBack = new THREE.Mesh(kit.chairBackFrameGeo, kit.chairMeshMat);
    cBack.position.set(0, 0.69, -0.2);
    cBack.rotation.x = -0.1;
    chairGrp.add(cHub, cSpokeA, cSpokeB, cStem, cSeat, cBack);
    group.add(chairGrp);
  }

  return {
    group,
    globeMesh,
    innerCoreMesh,
    orbitRingA,
    orbitRingB,
    holoArcGroup,
    holoCenterMat,
    brassHaloMat,
    holoPointLight,
  };
}

/**
 * Builds sleek architectural matte-obsidian SOC server cabinets with restrained micro-status LEDs.
 */
export function createSocServerRacks(
  kit: Office3DAssetKit,
): { group: THREE.Group; blinkLeds: BlinkingLed3D[] } {
  const group = new THREE.Group();
  // Positioned cleanly along the rear wall of Zone 04 (Engineering & Ops Deck) facing inward
  group.position.set(13.0, 0, -10.1);

  const rackBodyMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0c1018',
      roughness: 0.34,
      metalness: 0.82,
    }),
  );

  const bodyGeo = kit.trackGeo(new THREE.BoxGeometry(0.96, 2.42, 0.76));
  const capGeo = kit.trackGeo(new THREE.BoxGeometry(1.02, 0.07, 0.82));
  const glassDoorGeo = kit.trackGeo(new THREE.BoxGeometry(0.84, 2.24, 0.025));
  const bladeGeo = kit.trackGeo(new THREE.BoxGeometry(0.78, 0.22, 0.035));
  const ledStripGeo = kit.trackGeo(new THREE.BoxGeometry(0.42, 0.018, 0.024));
  const ledDotGeo = kit.trackGeo(new THREE.BoxGeometry(0.035, 0.02, 0.028));

  const blinkLeds: BlinkingLed3D[] = [];
  const positions = [-2.55, -1.28, 0, 1.28, 2.55];

  positions.forEach((rx, rIdx) => {
    const rack = new THREE.Group();
    rack.position.set(rx, 0, 0);

    const body = new THREE.Mesh(bodyGeo, rackBodyMat);
    body.position.y = 1.21;
    body.castShadow = !kit.isSoftwareGl;

    const cap = new THREE.Mesh(capGeo, kit.gunmetalMat);
    cap.position.y = 2.45;

    const glassDoor = new THREE.Mesh(glassDoorGeo, kit.darkGlassMat);
    glassDoor.position.set(0, 1.21, 0.395);

    rack.add(body, cap, glassDoor);

    for (let u = 0; u < 6; u += 1) {
      const y = 0.36 + u * 0.34;
      const blade = new THREE.Mesh(bladeGeo, kit.monitorBezelMat);
      blade.position.set(0, y, 0.365);
      rack.add(blade);

      // Restrained emerald / brass / subtle critical micro-LEDs
      const hex = u === 5 && rIdx % 2 === 0 ? '#EF4444' : u % 3 === 0 ? '#D4A853' : '#10B981';
      const ledMat = kit.trackMat(
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.78,
          roughness: 0.24,
          metalness: 0.15,
        }),
      );
      const ledBar = new THREE.Mesh(ledStripGeo, ledMat);
      ledBar.position.set(-0.1, y, 0.386);
      const dot = new THREE.Mesh(ledDotGeo, ledMat);
      dot.position.set(0.32, y, 0.388);
      rack.add(ledBar, dot);

      blinkLeds.push({
        material: ledMat,
        baseIntensity: 0.72,
        speed: 1.6 + ((rIdx * 6 + u) % 5) * 0.65,
        phase: rIdx * 1.4 + u * 0.85,
      });
    }

    group.add(rack);
  });

  return { group, blinkLeds };
}

/**
 * Builds a minimalist architectural basalt-concrete planter with botanical foliage.
 */
export function createConcretePlanter(
  kit: Office3DAssetKit,
  scale = 1,
): THREE.Group {
  const plant = new THREE.Group();

  const pot = new THREE.Mesh(kit.planterPotGeo, kit.concretePotMat);
  pot.position.y = 0.24;
  pot.castShadow = !kit.isSoftwareGl;

  const soil = new THREE.Mesh(kit.planterSoilGeo, kit.soilMat);
  soil.position.y = 0.47;

  plant.add(pot, soil);

  const leafCount = 9;
  for (let i = 0; i < leafCount; i += 1) {
    const ang = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.25;
    const isOuter = i % 2 === 0;
    const frond = new THREE.Mesh(
      kit.leafFrondGeo,
      isOuter ? kit.leafDarkMat : kit.leafBrightMat,
    );
    const tilt = isOuter ? 0.56 : 0.28;
    const r = isOuter ? 0.14 : 0.07;
    frond.position.set(
      Math.cos(ang) * r,
      isOuter ? 0.72 : 0.82,
      Math.sin(ang) * r,
    );
    frond.rotation.y = -ang + Math.PI / 2;
    frond.rotation.x = tilt;
    frond.scale.set(isOuter ? 1.15 : 0.88, isOuter ? 1.12 : 0.95, 0.32);
    plant.add(frond);
  }

  plant.scale.setScalar(scale);
  return plant;
}

/**
 * Builds a warm walnut Training Academy & Brain Library bookshelf (Zone 05).
 */
export function createAcademyBookshelf(kit: Office3DAssetKit): THREE.Group {
  const group = new THREE.Group();

  const frameGeo = kit.trackGeo(new THREE.BoxGeometry(2.1, 2.0, 0.42));
  const frame = new THREE.Mesh(frameGeo, kit.walnutWoodMat);
  frame.position.y = 1.0;
  group.add(frame);

  const bookColors = ['#6B9E78', '#D4A853', '#C86446', '#38A3B8', '#8A7356'];
  const bookMats = bookColors.map((hex) =>
    kit.trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.68,
        metalness: 0.06,
      }),
    ),
  );
  const bookBlockGeo = kit.trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.34));

  for (let row = 0; row < 4; row += 1) {
    const y = 0.32 + row * 0.44;
    for (let col = 0; col < 5; col += 1) {
      const b = new THREE.Mesh(bookBlockGeo, bookMats[(row + col) % bookMats.length]);
      b.position.set(-0.76 + col * 0.38, y, 0.07);
      group.add(b);
    }
  }

  return group;
}

/**
 * Builds the Obsidian Bronze Security SOC & Finance Vault circular vault door (Zone 06).
 */
export function createFinanceVaultDoor(kit: Office3DAssetKit): THREE.Group {
  const group = new THREE.Group();

  const bronzeMat = kit.trackMat(
    new THREE.MeshStandardMaterial({
      color: '#8A7356',
      roughness: 0.36,
      metalness: 0.78,
    }),
  );

  const bulkhead = new THREE.Mesh(
    kit.trackGeo(new THREE.BoxGeometry(2.2, 2.25, 0.36)),
    kit.basaltStoneMat,
  );
  bulkhead.position.y = 1.125;

  const doorRim = new THREE.Mesh(
    kit.trackGeo(new THREE.CylinderGeometry(0.76, 0.8, 0.14, 28)),
    bronzeMat,
  );
  doorRim.rotation.x = Math.PI / 2;
  doorRim.position.set(0, 1.1, -0.2);

  const wheel = new THREE.Mesh(
    kit.trackGeo(new THREE.TorusGeometry(0.32, 0.036, 10, 24)),
    kit.brassAccentMat,
  );
  wheel.position.set(0, 1.1, -0.3);

  const hub = new THREE.Mesh(
    kit.trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 14)),
    kit.brassAccentMat,
  );
  hub.rotation.x = Math.PI / 2;
  hub.position.set(0, 1.1, -0.28);

  group.add(bulkhead, doorRim, wheel, hub);
  return group;
}

