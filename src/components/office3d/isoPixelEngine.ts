/**
 * CorpOS Part 33 — True 2.5D Isometric Projection, Depth Y-Sorting, 6-Zone 42-Desk Floorplan,
 * 5-State Animation Resolver & Exact Hit-Testing Engine (`src/components/office3d/isoPixelEngine.ts`)
 *
 * 100% pure TypeScript with ZERO DOM or Three.js dependencies (hermetically testable in Node).
 */

import {
  OFFICE_ZONES,
  type AgentVisualState,
  type OfficeZoneId,
} from '../../core/virtualOffice.ts';
import {
  getAgentGenderModel,
  isIstNightStandby,
  type AgentGenderModel,
} from '../../core/virtualOffice3d.ts';

export const ISO_TILE_W = 56;
export const ISO_TILE_H = 28;
export const ISO_MIN_ZOOM = 0.55;
export const ISO_MAX_ZOOM = 2.4;

export type IsoFacing = 'NE' | 'NW' | 'SE' | 'SW';

export type IsoAgentAnimState = 'typing' | 'walk' | 'idle_coffee' | 'wave' | 'sleep';

export type IsoCameraPresetId = 'isometric' | 'scrum' | 'sales' | 'studio' | 'soc';

export interface IsoScreenPoint {
  screenX: number;
  screenY: number;
}

export interface IsoGridPoint {
  gx: number;
  gy: number;
  gz?: number;
}

export interface IsoSortable {
  id: string;
  gx: number;
  gy: number;
  zBias?: number;
  layerOrder?: number;
}

export interface IsoZoneIsland {
  id: OfficeZoneId;
  zoneCode: '01' | '02' | '03' | '04' | '05' | '06';
  label: string;
  shortLabel: string;
  accentHex: string;
  topHex: string;
  leftFaceHex: string;
  rightFaceHex: string;
  trimHex: string;
  minGx: number;
  maxGx: number;
  minGy: number;
  maxGy: number;
  elevation: number;
  aisleExit: { gx: number; gy: number };
  scrumApproach: { gx: number; gy: number };
}

export interface IsoDeskPose {
  agentId: string;
  zoneId: OfficeZoneId;
  gx: number;
  gy: number;
  facing: IsoFacing;
  isExecutiveHero: boolean;
}

export interface IsoScrumSeat {
  agentId: string;
  gx: number;
  gy: number;
  facing: IsoFacing;
}

export interface IsoPropPlacement {
  id: string;
  kind:
    | 'bookshelf'
    | 'server_rack'
    | 'vault_door'
    | 'espresso_bar'
    | 'plant'
    | 'glass_partition';
  zoneId: OfficeZoneId;
  gx: number;
  gy: number;
  gx2?: number;
  gy2?: number;
  zBias: number;
}

export interface IsoCameraState {
  /** World-space isometric center X (in projected pixels) */
  x: number;
  /** World-space isometric center Y (in projected pixels) */
  y: number;
  /** Zoom scale clamped between ISO_MIN_ZOOM (0.55) and ISO_MAX_ZOOM (2.4) */
  zoom: number;
}

export interface IsoHitTestCandidate {
  agentId: string;
  gx: number;
  gy: number;
  gz?: number;
  zBias?: number;
}

export const SCRUM_PAVILION_ISO = Object.freeze({
  gx: 0,
  gy: 0,
  plinthRadius: 3.9,
  seatRadius: 3.15,
  tableRadius: 1.75,
  elevation: 10,
});

/**
 * 6 Raised 2.5D Color-Coded Architectural Floor Islands around the Central Scrum Pavilion.
 * Coordinates live in clean isometric grid space `(gx, gy)` with wide walkable dark-basalt aisles.
 */
export const ISO_ZONE_ISLANDS: readonly IsoZoneIsland[] = Object.freeze([
  {
    id: 'executive',
    zoneCode: '01',
    label: 'Executive & Vedika Pod',
    shortLabel: 'Executive',
    accentHex: '#D4A853',
    topHex: '#241E14',
    leftFaceHex: '#18130C',
    rightFaceHex: '#120E09',
    trimHex: '#D4A853',
    minGx: -4.4,
    maxGx: 4.4,
    minGy: -10.8,
    maxGy: -6.2,
    elevation: 9,
    aisleExit: { gx: 0, gy: -5.4 },
    scrumApproach: { gx: 0, gy: -4.1 },
  },
  {
    id: 'sales_growth',
    zoneCode: '02',
    label: 'Sales & Prospector',
    shortLabel: 'Sales',
    accentHex: '#D97745',
    topHex: '#271A15',
    leftFaceHex: '#1A110E',
    rightFaceHex: '#130C0A',
    trimHex: '#D97745',
    minGx: -17.6,
    maxGx: -6.0,
    minGy: -10.4,
    maxGy: -2.4,
    elevation: 7,
    aisleExit: { gx: -5.2, gy: -3.2 },
    scrumApproach: { gx: -4.2, gy: -1.1 },
  },
  {
    id: 'engineering',
    zoneCode: '03',
    label: 'Studio & Design',
    shortLabel: 'Studio',
    accentHex: '#1F9D8B',
    topHex: '#122422',
    leftFaceHex: '#0C1817',
    rightFaceHex: '#081211',
    trimHex: '#1F9D8B',
    minGx: -16.8,
    maxGx: -6.0,
    minGy: 2.2,
    maxGy: 10.0,
    elevation: 7,
    aisleExit: { gx: -5.2, gy: 3.4 },
    scrumApproach: { gx: -4.2, gy: 1.2 },
  },
  {
    id: 'ops_admin',
    zoneCode: '04',
    label: 'Engineering',
    shortLabel: 'Eng & Ops',
    accentHex: '#3B82F6',
    topHex: '#131D2E',
    leftFaceHex: '#0C131F',
    rightFaceHex: '#090E17',
    trimHex: '#3B82F6',
    minGx: 6.0,
    maxGx: 18.6,
    minGy: -10.4,
    maxGy: -2.2,
    elevation: 7,
    aisleExit: { gx: 5.2, gy: -3.2 },
    scrumApproach: { gx: 4.2, gy: -1.1 },
  },
  {
    id: 'rnd_data',
    zoneCode: '05',
    label: 'Academy & Library',
    shortLabel: 'Academy',
    accentHex: '#6B9E78',
    topHex: '#16241B',
    leftFaceHex: '#0E1812',
    rightFaceHex: '#0A120D',
    trimHex: '#6B9E78',
    minGx: 6.0,
    maxGx: 16.4,
    minGy: 2.2,
    maxGy: 11.4,
    elevation: 7,
    aisleExit: { gx: 5.2, gy: 3.4 },
    scrumApproach: { gx: 4.2, gy: 1.2 },
  },
  {
    id: 'cybersecurity',
    zoneCode: '06',
    label: 'SOC & Finance Vault',
    shortLabel: 'SOC & Vault',
    accentHex: '#A8556F',
    topHex: '#25151E',
    leftFaceHex: '#180E14',
    rightFaceHex: '#11090E',
    trimHex: '#A8556F',
    minGx: -4.8,
    maxGx: 4.8,
    minGy: 6.2,
    maxGy: 11.0,
    elevation: 8,
    aisleExit: { gx: 0, gy: 5.4 },
    scrumApproach: { gx: 0, gy: 4.1 },
  },
]);

export const ISO_ZONE_BY_ID: Readonly<Record<OfficeZoneId, IsoZoneIsland>> = Object.fromEntries(
  ISO_ZONE_ISLANDS.map((z) => [z.id, z]),
) as Record<OfficeZoneId, IsoZoneIsland>;

/**
 * True 2:1 2.5D Isometric Projection:
 *   screenX = (gx - gy) * tileW / 2
 *   screenY = (gx + gy) * tileH / 2 - gz
 */
export function projectIso25D(
  gx: number,
  gy: number,
  gz = 0,
  tileW = ISO_TILE_W,
  tileH = ISO_TILE_H,
): IsoScreenPoint {
  return {
    screenX: (gx - gy) * (tileW / 2),
    screenY: (gx + gy) * (tileH / 2) - gz,
  };
}

/**
 * Inverse of 2:1 isometric projection on the `gz = 0` ground plane.
 */
export function unprojectIso25D(
  screenX: number,
  screenY: number,
  tileW = ISO_TILE_W,
  tileH = ISO_TILE_H,
): { gx: number; gy: number } {
  const halfW = tileW / 2;
  const halfH = tileH / 2;
  const gx = (screenX / halfW + screenY / halfH) / 2;
  const gy = (screenY / halfH - screenX / halfW) / 2;
  return { gx, gy };
}

/**
 * Painter's Algorithm depth key (`gx + gy + zBias`).
 * Higher depth keys render later (in front of lower depth keys).
 */
export function computeDepthKey(gx: number, gy: number, zBias = 0): number {
  return gx + gy + zBias;
}

/**
 * Deterministic Painter's Algorithm depth sorter for all 2.5D props, desks, partitions & characters.
 */
export function sortIsoDrawables<T extends IsoSortable>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => {
    const da = computeDepthKey(a.gx, a.gy, a.zBias ?? 0);
    const db = computeDepthKey(b.gx, b.gy, b.zBias ?? 0);
    if (Math.abs(da - db) > 1e-6) return da - db;
    const la = a.layerOrder ?? 0;
    const lb = b.layerOrder ?? 0;
    if (la !== lb) return la - lb;
    if (a.gx !== b.gx) return a.gx - b.gx;
    return a.id.localeCompare(b.id);
  });
}

export function clampIsoZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.max(ISO_MIN_ZOOM, Math.min(ISO_MAX_ZOOM, zoom));
}

export function resolveIsoFacing(dx: number, dy: number, fallback: IsoFacing = 'SE'): IsoFacing {
  if (Math.hypot(dx, dy) < 1e-4) return fallback;
  if (dx >= 0 && dy >= 0) return 'SE';
  if (dx < 0 && dy >= 0) return 'SW';
  if (dx >= 0 && dy < 0) return 'NE';
  return 'NW';
}

const ZONE_DESK_COLUMNS: Record<OfficeZoneId, number> = {
  executive: 3,
  sales_growth: 5,
  engineering: 3,
  ops_admin: 6,
  rnd_data: 3,
  cybersecurity: 3,
};

const ZONE_DEFAULT_FACING: Record<OfficeZoneId, IsoFacing> = {
  executive: 'SE',
  sales_growth: 'SE',
  engineering: 'NE',
  ops_admin: 'SW',
  rnd_data: 'NW',
  cybersecurity: 'NW',
};

/**
 * Builds deterministic, strictly non-overlapping 2.5D grid coordinates for ALL 42 CorpOS agents
 * across all 6 color-coded raised islands, leaving clear space for props and the central Scrum Pavilion.
 */
export function buildIso25DLayout(): Record<string, IsoDeskPose> {
  const layout: Record<string, IsoDeskPose> = {};

  for (const zone of OFFICE_ZONES) {
    const island = ISO_ZONE_BY_ID[zone.id];
    const agentIds = [...zone.agentIds];

    // Place Vedika (ops-chief-of-staff) dead center in Executive & Vedika Pod
    if (zone.id === 'executive') {
      const vedIdx = agentIds.indexOf('ops-chief-of-staff');
      if (vedIdx >= 0 && agentIds.length === 3) {
        const others = agentIds.filter((id) => id !== 'ops-chief-of-staff');
        agentIds.splice(0, agentIds.length, others[0], 'ops-chief-of-staff', others[1]);
      }
    }

    const cols = Math.min(ZONE_DESK_COLUMNS[zone.id] ?? 3, Math.max(1, agentIds.length));
    const rows = Math.ceil(agentIds.length / cols);

    const padX = 1.25;
    const padY = 1.25;
    const usableW = Math.max(1, island.maxGx - island.minGx - padX * 2);
    const usableH = Math.max(1, island.maxGy - island.minGy - padY * 2);

    const stepX = cols > 1 ? usableW / (cols - 1) : 0;
    const stepY = rows > 1 ? usableH / (rows - 1) : 0;

    agentIds.forEach((agentId, idx) => {
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const gx =
        cols === 1
          ? (island.minGx + island.maxGx) / 2
          : island.minGx + padX + col * stepX;
      const gy =
        rows === 1
          ? (island.minGy + island.maxGy) / 2
          : island.minGy + padY + row * stepY;

      layout[agentId] = {
        agentId,
        zoneId: zone.id,
        gx: Number(gx.toFixed(2)),
        gy: Number(gy.toFixed(2)),
        facing: ZONE_DEFAULT_FACING[zone.id],
        isExecutiveHero: agentId === 'ops-chief-of-staff',
      };
    });
  }

  return layout;
}

/**
 * Static 2.5D architectural props (bookshelves, SOC blinking server racks, brass Finance Vault door,
 * espresso coffee bar, potted plants & smoked-glass low partitions) placed clear of all 42 desks.
 */
export function buildIso25DProps(): IsoPropPlacement[] {
  return [
    // Academy tall 2.5D bookshelves along East/South edge of Academy island
    { id: 'prop-bookshelf-1', kind: 'bookshelf', zoneId: 'rnd_data', gx: 15.8, gy: 3.2, zBias: 0.1 },
    { id: 'prop-bookshelf-2', kind: 'bookshelf', zoneId: 'rnd_data', gx: 15.8, gy: 6.4, zBias: 0.1 },
    { id: 'prop-bookshelf-3', kind: 'bookshelf', zoneId: 'rnd_data', gx: 15.8, gy: 9.6, zBias: 0.1 },

    // SOC blinking server racks + brass Finance Vault door on South SOC island
    { id: 'prop-server-1', kind: 'server_rack', zoneId: 'cybersecurity', gx: -4.1, gy: 10.3, zBias: 0.12 },
    { id: 'prop-server-2', kind: 'server_rack', zoneId: 'cybersecurity', gx: -2.4, gy: 10.3, zBias: 0.12 },
    { id: 'prop-vault-door', kind: 'vault_door', zoneId: 'cybersecurity', gx: 3.7, gy: 10.2, zBias: 0.15 },

    // Espresso Coffee Bar near Executive/Studio walkway
    { id: 'prop-espresso-bar', kind: 'espresso_bar', zoneId: 'engineering', gx: -6.8, gy: 9.1, zBias: 0.1 },

    // Architectural Potted Pixel Plants framing island corners
    { id: 'prop-plant-1', kind: 'plant', zoneId: 'executive', gx: -4.0, gy: -10.2, zBias: 0.05 },
    { id: 'prop-plant-2', kind: 'plant', zoneId: 'executive', gx: 4.0, gy: -10.2, zBias: 0.05 },
    { id: 'prop-plant-3', kind: 'plant', zoneId: 'sales_growth', gx: -6.4, gy: -9.8, zBias: 0.05 },
    { id: 'prop-plant-4', kind: 'plant', zoneId: 'ops_admin', gx: 6.5, gy: -9.8, zBias: 0.05 },
    { id: 'prop-plant-5', kind: 'plant', zoneId: 'engineering', gx: -16.1, gy: 9.2, zBias: 0.05 },
    { id: 'prop-plant-6', kind: 'plant', zoneId: 'rnd_data', gx: 6.5, gy: 10.7, zBias: 0.05 },

    // Smoked-glass low architectural partitions framing islands toward the central corridor
    { id: 'prop-glass-sales', kind: 'glass_partition', zoneId: 'sales_growth', gx: -6.0, gy: -6.8, gx2: -6.0, gy2: -3.2, zBias: 0.25 },
    { id: 'prop-glass-eng', kind: 'glass_partition', zoneId: 'ops_admin', gx: 6.0, gy: -6.8, gx2: 6.0, gy2: -3.2, zBias: 0.25 },
    { id: 'prop-glass-studio', kind: 'glass_partition', zoneId: 'engineering', gx: -6.0, gy: 3.4, gx2: -6.0, gy2: 7.4, zBias: 0.25 },
    { id: 'prop-glass-acad', kind: 'glass_partition', zoneId: 'rnd_data', gx: 6.0, gy: 3.4, gx2: 6.0, gy2: 7.4, zBias: 0.25 },
  ];
}

/**
 * Collision-free aisle waypoints between any desk and a Scrum Pavilion seat.
 */
export function computeIsoAislePath(
  zoneId: OfficeZoneId,
  from: { gx: number; gy: number },
  to: { gx: number; gy: number },
  enteringScrum: boolean,
): Array<{ gx: number; gy: number }> {
  const island = ISO_ZONE_BY_ID[zoneId];
  if (!island) return [to];
  if (enteringScrum) {
    return [
      { gx: island.aisleExit.gx, gy: island.aisleExit.gy },
      { gx: island.scrumApproach.gx, gy: island.scrumApproach.gy },
      to,
    ];
  }
  return [
    { gx: island.scrumApproach.gx, gy: island.scrumApproach.gy },
    { gx: island.aisleExit.gx, gy: island.aisleExit.gy },
    to,
  ];
}

/**
 * Computes evenly spaced seats around the Central Elevated Circular Executive Scrum Pavilion.
 */
export function buildScrumRingSeats25D(
  participantIds: readonly string[],
): Record<string, IsoScrumSeat> {
  const seats: Record<string, IsoScrumSeat> = {};
  const count = Math.max(1, participantIds.length);
  participantIds.forEach((agentId, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    const gx = Number((SCRUM_PAVILION_ISO.gx + Math.cos(angle) * SCRUM_PAVILION_ISO.seatRadius).toFixed(2));
    const gy = Number((SCRUM_PAVILION_ISO.gy + Math.sin(angle) * SCRUM_PAVILION_ISO.seatRadius).toFixed(2));
    seats[agentId] = {
      agentId,
      gx,
      gy,
      facing: resolveIsoFacing(-gx, -gy, 'SE'),
    };
  });
  return seats;
}

export interface ResolveIsoAgentAnimInput {
  agentId: string;
  visualState: AgentVisualState;
  isMoving: boolean;
  isWaving: boolean;
  isNightStandby: boolean;
  clockSec: number;
  seedIndex: number;
}

/**
 * Resolves the exact 5-state pixel animation (`typing` | `walk` | `idle_coffee` | `wave` | `sleep`).
 * During 20:00–09:00 IST Night Standby, sleeping agents render cozy `sleep` + floating `Zzz`
 * while Vedika (`ops-chief-of-staff`) stays awake and warmly lit!
 */
export function resolveIsoAgentAnimState(input: ResolveIsoAgentAnimInput): IsoAgentAnimState {
  const isVed = input.agentId === 'ops-chief-of-staff';
  if (input.isMoving) return 'walk';
  if (input.isWaving) return 'wave';

  if (
    input.isNightStandby &&
    !isVed &&
    input.visualState !== 'WORKING' &&
    input.visualState !== 'AWAITING_APPROVAL' &&
    input.visualState !== 'QUARANTINED'
  ) {
    return 'sleep';
  }

  if (
    input.visualState === 'WORKING' ||
    input.visualState === 'AWAITING_APPROVAL'
  ) {
    return 'typing';
  }

  // Deterministic coffee/stretch rhythm for awake idle agents (including Vedika on Night Standby)
  const phase = Math.floor((input.clockSec + input.seedIndex * 3.7) / 6) % 4;
  return phase === 1 ? 'idle_coffee' : 'typing';
}

export function isAgentLitAtNight(
  agentId: string,
  visualState: AgentVisualState,
  now?: Date,
): { nightMode: boolean; warmlyLit: boolean; awake: boolean } {
  const nightMode = isIstNightStandby(now);
  const isVed = agentId === 'ops-chief-of-staff';
  const busy =
    visualState === 'WORKING' ||
    visualState === 'AWAITING_APPROVAL' ||
    visualState === 'QUARANTINED';
  const awake = !nightMode || isVed || busy;
  const warmlyLit = isVed || busy || !nightMode;
  return { nightMode, warmlyLit, awake };
}

/**
 * Camera preset targets in isometric world space `(x, y, zoom)`.
 */
function zoneCenterPreset(zoneId: OfficeZoneId, zoom: number): IsoCameraState {
  const island = ISO_ZONE_BY_ID[zoneId];
  const centerGx = (island.minGx + island.maxGx) / 2;
  const centerGy = (island.minGy + island.maxGy) / 2;
  const p = projectIso25D(centerGx, centerGy, island.elevation);
  return { x: p.screenX, y: p.screenY, zoom };
}

export const ISO_CAMERA_PRESETS: Readonly<
  Record<IsoCameraPresetId, { label: string; target: IsoCameraState }>
> = Object.freeze({
  isometric: {
    label: 'HQ',
    target: { x: 0, y: 8, zoom: 0.78 },
  },
  scrum: {
    label: 'Scrum',
    target: { x: 0, y: -6, zoom: 1.55 },
  },
  sales: {
    label: 'Sales',
    target: zoneCenterPreset('sales_growth', 1.32),
  },
  studio: {
    label: 'Studio',
    target: zoneCenterPreset('engineering', 1.38),
  },
  soc: {
    label: 'SOC',
    target: zoneCenterPreset('cybersecurity', 1.48),
  },
});

export const ISO_ZONE_CAMERA_TARGETS: Readonly<Record<OfficeZoneId, IsoCameraState>> =
  Object.freeze({
    executive: zoneCenterPreset('executive', 1.48),
    sales_growth: zoneCenterPreset('sales_growth', 1.32),
    engineering: zoneCenterPreset('engineering', 1.38),
    ops_admin: zoneCenterPreset('ops_admin', 1.28),
    rnd_data: zoneCenterPreset('rnd_data', 1.32),
    cybersecurity: zoneCenterPreset('cybersecurity', 1.48),
  });

/**
 * Converts an isometric world-space point into CSS canvas viewport coordinates.
 */
export function worldToCanvas25D(
  worldX: number,
  worldY: number,
  camera: IsoCameraState,
  viewportW: number,
  viewportH: number,
): { canvasX: number; canvasY: number } {
  return {
    canvasX: viewportW / 2 + (worldX - camera.x) * camera.zoom,
    canvasY: viewportH / 2 + (worldY - camera.y) * camera.zoom,
  };
}

/**
 * Exact 2.5D hit-testing in screen space (tests front-most Painter-sorted agents first).
 */
export function hitTestAgent25D(
  pointerX: number,
  pointerY: number,
  candidates: readonly IsoHitTestCandidate[],
  camera: IsoCameraState,
  viewportW: number,
  viewportH: number,
): string | null {
  const sorted = sortIsoDrawables(
    candidates.map((c) => ({
      id: c.agentId,
      gx: c.gx,
      gy: c.gy,
      gz: c.gz ?? 0,
      zBias: c.zBias ?? 0.2,
    })),
  );

  // Hit-test from front-most (highest depthKey) to back-most
  const halfHitW = 24 * camera.zoom;
  const hitTop = 58 * camera.zoom;
  const hitBottom = 10 * camera.zoom;

  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const item = sorted[i];
    const proj = projectIso25D(item.gx, item.gy, item.gz);
    const { canvasX, canvasY } = worldToCanvas25D(
      proj.screenX,
      proj.screenY,
      camera,
      viewportW,
      viewportH,
    );
    if (
      pointerX >= canvasX - halfHitW &&
      pointerX <= canvasX + halfHitW &&
      pointerY >= canvasY - hitTop &&
      pointerY <= canvasY + hitBottom
    ) {
      return item.id;
    }
  }
  return null;
}

export interface AgentSpriteStyleProfile {
  agentId: string;
  gender: AgentGenderModel;
  isVed: boolean;
  outfitPrimary: string;
  outfitShadow: string;
  trimHex: string;
  hairHex: string;
  skinHex: string;
  hairStyleIndex: number;
  hasGlasses: boolean;
}

const HAIR_PALETTE = ['#1A1614', '#2C2119', '#3D2B1F', '#161A22', '#4A3322', '#262129'] as const;
const SKIN_PALETTE = ['#E8B894', '#DDA37C', '#C98A63', '#F0C5A2', '#BA7B55'] as const;

function hashStringDeterministic(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministically derives a unique, gender-matched, department-styled Hi-Bit character profile
 * for every single one of the 42 CorpOS employees.
 */
export function buildAgentSpriteProfile(
  agentId: string,
  agentName: string,
  zoneId: OfficeZoneId,
): AgentSpriteStyleProfile {
  const isVed = agentId === 'ops-chief-of-staff';
  const gender = getAgentGenderModel(agentName);
  const island = ISO_ZONE_BY_ID[zoneId] ?? ISO_ZONE_BY_ID.executive;
  const h = hashStringDeterministic(agentId);

  return {
    agentId,
    gender,
    isVed,
    outfitPrimary: isVed ? '#1E222B' : island.accentHex,
    outfitShadow: isVed ? '#11141B' : island.topHex,
    trimHex: isVed ? '#E6C275' : '#F4F1E8',
    hairHex: isVed ? '#19171B' : HAIR_PALETTE[h % HAIR_PALETTE.length],
    skinHex: SKIN_PALETTE[(h >> 3) % SKIN_PALETTE.length],
    hairStyleIndex: (h >> 6) % 4,
    hasGlasses: !isVed && (h % 5 === 0 || agentId.includes('auditor') || agentId.includes('analyst')),
  };
}
