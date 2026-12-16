/**
 * CorpOS v4.7.0 Pure 3D Virtual Office Spatial Layout, Department Color Coding,
 * Gender Model Routing, Collision-Free Aisle Waypoints & Scrum Engine.
 *
 * 100% pure, deterministic TypeScript (zero DOM/Three.js runtime dependency):
 *   - Maps all 6 color-coded Architectural Floor Islands and 42 unique-named
 *     agent workstations around the Central Circular Smoked-Glass Executive Pod.
 *   - Routes every agent name deterministically to `agent-male.glb` or `agent-female.glb`.
 *   - Computes collision-free aisle waypoints along dark honed-slate walkways (`#0A0D12`)
 *     for Scrum/Meeting walks into the central circular glass pod.
 *   - Detects IST Night Standby window (20:00–09:00 IST) deterministically.
 */

import type { PersistedCorpState } from './types.ts';
import { OFFICE_ZONES, type AgentOfficePresence, type OfficeZoneId } from './virtualOffice.ts';

export interface Vec2XZ {
  x: number;
  z: number;
}

export type AgentGenderModel = 'male' | 'female';

export interface Zone3DFloorRect {
  id: OfficeZoneId;
  zoneCode: '01' | '02' | '03' | '04' | '05' | '06';
  name: string;
  accentHex: string;
  /** Tactile matte-vinyl mascot tint hex for this department */
  mascotHex: string;
  /** Subtle tinted architectural floor carpet/pad hex */
  floorTintHex: string;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  /** Walkway exit node used for collision-free waypoint pathfinding */
  aisleExit: Vec2XZ;
  /** Nearest open arch entrance on the central circular glass pod */
  podEntrance: Vec2XZ;
}

export interface Desk3DPose {
  agentId: string;
  zoneId: OfficeZoneId;
  x: number;
  z: number;
  /** Y-axis rotation in radians so the agent & monitor face the room aisle / center */
  facingYaw: number;
}

export interface ScrumSeat3DPose {
  agentId: string;
  x: number;
  z: number;
  facingYaw: number;
}

export interface ScrumState3D {
  active: boolean;
  reason: string;
  participantIds: string[];
  seats: Record<string, ScrumSeat3DPose>;
}

/** Central Circular Smoked-Glass Executive Pod & Round Conference Table metrics (meters) */
export const SCRUM_TABLE_3D = {
  cx: 0,
  cz: 0.4,
  tableRadius: 2.15,
  rugRadius: 3.9,
  seatRadius: 3.05,
  podGlassRadius: 4.35,
} as const;

/** Architectural outer dark honed-slate floor platform dimensions (`#0A0D12`) */
export const OFFICE_FLOOR_3D = {
  width: 42,
  depth: 25,
} as const;

/**
 * Exact 6-Zone Color-Coded Architectural Floor Islands connected by `#0A0D12` walkways:
 *   01 — Executive & Vedika Command Pod (`#D4A853` Brushed Brass Gold) — Center + North-Center Deck
 *   02 — Sales & Prospector Floor (`#C86446` Warm Terracotta) — NW Island (10 desks)
 *   03 — Web Studio & Creative Lab (`#D99B38` Warm Amber) — SW Island (6 desks)
 *   04 — Engineering & Ops Deck (`#38A3B8` Slate Cyan-Teal) — NE Island (11 desks)
 *   05 — Training Academy & Brain Library (`#6B9E78` Sage Green) — East Island (9 desks)
 *   06 — Security SOC & Finance Vault (`#8A7356` Obsidian Bronze) — South Vault Island (3 desks)
 */
export const OFFICE_ZONES_3D: readonly Zone3DFloorRect[] = [
  {
    id: 'executive',
    zoneCode: '01',
    name: 'Executive & Vedika Command Pod',
    accentHex: '#D4A853',
    mascotHex: '#D4A853',
    floorTintHex: '#2a2417',
    cx: 0,
    cz: -7.1,
    width: 9.2,
    depth: 4.4,
    aisleExit: { x: 0, z: -4.45 },
    podEntrance: { x: 0, z: -3.95 },
  },
  {
    id: 'sales_growth',
    zoneCode: '02',
    name: 'Sales & Prospector Floor',
    accentHex: '#C86446',
    mascotHex: '#C86446',
    floorTintHex: '#351f19',
    cx: -12.8,
    cz: -6.8,
    width: 12.8,
    depth: 7.4,
    aisleExit: { x: -5.4, z: -2.2 },
    podEntrance: { x: -4.45, z: 0.4 },
  },
  {
    id: 'engineering',
    zoneCode: '03',
    name: 'Web Studio & Creative Lab',
    accentHex: '#D99B38',
    mascotHex: '#D99B38',
    floorTintHex: '#332613',
    cx: -12.6,
    cz: 6.4,
    width: 11.4,
    depth: 6.8,
    aisleExit: { x: -5.5, z: 2.3 },
    podEntrance: { x: -4.45, z: 0.4 },
  },
  {
    id: 'ops_admin',
    zoneCode: '04',
    name: 'Engineering & Ops Deck',
    accentHex: '#38A3B8',
    mascotHex: '#38A3B8',
    floorTintHex: '#132a31',
    cx: 13.0,
    cz: -6.8,
    width: 13.6,
    depth: 7.4,
    aisleExit: { x: 5.4, z: -2.2 },
    podEntrance: { x: 4.45, z: 0.4 },
  },
  {
    id: 'rnd_data',
    zoneCode: '05',
    name: 'Training Academy & Brain Library',
    accentHex: '#6B9E78',
    mascotHex: '#6B9E78',
    floorTintHex: '#1a2c20',
    cx: 12.8,
    cz: 5.5,
    width: 11.6,
    depth: 8.6,
    aisleExit: { x: 5.5, z: 2.3 },
    podEntrance: { x: 4.45, z: 0.4 },
  },
  {
    id: 'cybersecurity',
    zoneCode: '06',
    name: 'Security SOC & Finance Vault',
    accentHex: '#8A7356',
    mascotHex: '#8A7356',
    floorTintHex: '#272018',
    cx: 0,
    cz: 8.3,
    width: 9.8,
    depth: 4.8,
    aisleExit: { x: 0, z: 5.35 },
    podEntrance: { x: 0, z: 4.75 },
  },
] as const;

export const ZONE_3D_BY_ID: Readonly<Record<OfficeZoneId, Zone3DFloorRect>> = Object.fromEntries(
  OFFICE_ZONES_3D.map((z) => [z.id, z]),
) as Record<OfficeZoneId, Zone3DFloorRect>;

export const ZONE_CAMERA_PRESETS_3D: Record<
  OfficeZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  executive: { pos: [0.4, 10.6, 5.2], target: [0, 0.95, -5.6] },
  sales_growth: { pos: [-20.8, 12.2, 4.4], target: [-12.8, 0.85, -6.8] },
  engineering: { pos: [-20.2, 11.4, 15.8], target: [-12.6, 0.85, 6.4] },
  ops_admin: { pos: [21.2, 12.4, 4.4], target: [13.0, 0.85, -6.8] },
  rnd_data: { pos: [20.6, 11.8, 15.4], target: [12.8, 0.85, 5.5] },
  cybersecurity: { pos: [0.6, 10.6, 18.8], target: [0, 0.95, 8.3] },
};

const ZONE_GRID_COLS: Record<OfficeZoneId, number> = {
  executive: 3,
  sales_growth: 5,
  engineering: 3,
  ops_admin: 6,
  rnd_data: 3,
  cybersecurity: 3,
};

/**
 * Female agent first names across all 42 CorpOS agents + common Indian/international aliases.
 */
const FEMALE_AGENT_FIRST_NAMES: ReadonlySet<string> = new Set([
  'meera',
  'zoya',
  'priya',
  'kavya',
  'ananya',
  'aditi',
  'naina',
  'meenakshi',
  'devika',
  'riya',
  'tara',
  'sanya',
  'neha',
  'pooja',
  'isha',
  'kriti',
  'shruti',
  'simran',
  'diya',
  'aisha',
  'anjali',
  'sana',
  'tanvi',
  'kavita',
  'sneha',
  'shreya',
  'nidhi',
  'swati',
  'radhika',
  'pallavi',
  'vedika',
]);

/**
 * Maps any CorpOS agent display name (e.g. "Meera (Outreach)", "Vedika (Chief-of-Staff)", "Zoya")
 * deterministically to `"female"` (`/models/agent-female.glb`) or `"male"` (`/models/agent-male.glb`).
 */
export function getAgentGenderModel(agentName: string): AgentGenderModel {
  const cleaned = String(agentName || '')
    .replace(/\([^)]*\)/g, ' ')
    .trim()
    .toLowerCase();
  if (!cleaned) return 'male';
  const firstToken = cleaned.split(/[\s\-_.]+/)[0] ?? '';
  return FEMALE_AGENT_FIRST_NAMES.has(firstToken) ? 'female' : 'male';
}

/**
 * Returns whether the current IST (`Asia/Kolkata`, UTC+5:30) wall clock is in
 * cozy Night Standby mode (`20:00–09:00 IST`).
 */
export function isIstNightStandby(now: Date = new Date()): boolean {
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const istDate = new Date(utcMs + 5.5 * 3_600_000);
  const hour = istDate.getHours();
  return hour >= 20 || hour < 9;
}

/**
 * Part 31 — Core 10 Hero Studio Roster (default spacious 3D view; all 42 agents remain
 * active in SQLite, 2D view, Search, and when toggling to "All 42" in the 3D dock).
 */
export const CORE_HERO_10_AGENT_IDS: readonly string[] = [
  'ops-chief-of-staff', // Vedika (Executive Center)
  'sales-prospector', // Raghav (Sales Prospector)
  'sales-auditor', // Kavya (Auditor)
  'sales-copywriter', // Meera (Copywriter)
  'sales-followup', // Kabir (Follow-Up)
  'sales-support', // Priya (Client Onboarding)
  'eng-frontend', // Devansh (Web Studio)
  'qa-design-critic', // Zoya (Design Critic)
  'ops-auth-keeper', // Aryan (Ops / Health)
  'sec-appsec', // Arjun (Security SOC)
] as const;

export const CORE_HERO_10_SET: ReadonlySet<string> = new Set(CORE_HERO_10_AGENT_IDS);

/**
 * Spacious, zoomed-in workstation ring around the Central Circular Smoked-Glass Executive Pod
 * for Core 10 Hero Studio Mode (guaranteed >= 3.0m pairwise desk spacing and generous pod clearance).
 */
export function buildHero10Desk3DLayout(): Record<string, Desk3DPose> {
  return {
    'ops-chief-of-staff': {
      agentId: 'ops-chief-of-staff',
      zoneId: 'executive',
      x: 0,
      z: -6.5,
      facingYaw: 0,
    },
    'sales-prospector': {
      agentId: 'sales-prospector',
      zoneId: 'sales_growth',
      x: -7.2,
      z: -5.4,
      facingYaw: Math.PI * 0.28,
    },
    'sales-auditor': {
      agentId: 'sales-auditor',
      zoneId: 'sales_growth',
      x: -10.5,
      z: -3.2,
      facingYaw: Math.PI * 0.36,
    },
    'sales-copywriter': {
      agentId: 'sales-copywriter',
      zoneId: 'sales_growth',
      x: -7.6,
      z: -1.1,
      facingYaw: Math.PI * 0.45,
    },
    'sales-followup': {
      agentId: 'sales-followup',
      zoneId: 'sales_growth',
      x: -7.6,
      z: 3.1,
      facingYaw: Math.PI * 0.62,
    },
    'sales-support': {
      agentId: 'sales-support',
      zoneId: 'sales_growth',
      x: -10.4,
      z: 5.8,
      facingYaw: Math.PI * 0.68,
    },
    'eng-frontend': {
      agentId: 'eng-frontend',
      zoneId: 'engineering',
      x: 7.6,
      z: 3.1,
      facingYaw: -Math.PI * 0.62,
    },
    'qa-design-critic': {
      agentId: 'qa-design-critic',
      zoneId: 'engineering',
      x: 10.4,
      z: 5.8,
      facingYaw: -Math.PI * 0.68,
    },
    'ops-auth-keeper': {
      agentId: 'ops-auth-keeper',
      zoneId: 'ops_admin',
      x: 7.6,
      z: -4.2,
      facingYaw: -Math.PI * 0.34,
    },
    'sec-appsec': {
      agentId: 'sec-appsec',
      zoneId: 'cybersecurity',
      x: 0,
      z: 7.5,
      facingYaw: Math.PI,
    },
  };
}

/**
 * Computes deterministic, zero-collision 3D desk poses for all 42 agents across
 * the 6 architectural floor islands (guaranteed pairwise clearance >= 2.0m for 1.75m desks).
 */
export function buildDesk3DLayout(): Record<string, Desk3DPose> {
  const layout: Record<string, Desk3DPose> = {};
  const zoneRectById = new Map(OFFICE_ZONES_3D.map((z) => [z.id, z]));

  for (const zone of OFFICE_ZONES) {
    const rect = zoneRectById.get(zone.id);
    if (!rect) continue;

    const ids = zone.agentIds;
    const cols = Math.min(ZONE_GRID_COLS[zone.id], Math.max(1, ids.length));
    const rows = Math.max(1, Math.ceil(ids.length / cols));

    const padX = zone.id === 'ops_admin' ? 1.35 : zone.id === 'sales_growth' ? 1.4 : 1.65;
    const padZ = rows > 1 ? 1.55 : 1.2;
    const usableW = Math.max(1, rect.width - padX * 2);
    const usableD = Math.max(1, rect.depth - padZ * 2);

    ids.forEach((agentId, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const itemsInRow = row === rows - 1 ? ids.length - row * cols : cols;

      const xStart = rect.cx - usableW / 2;
      const zStart = rect.cz - usableD / 2;

      const stepX = itemsInRow > 1 ? usableW / (itemsInRow - 1) : 0;
      const stepZ = rows > 1 ? usableD / (rows - 1) : 0;

      const x = itemsInRow > 1 ? xStart + col * stepX : rect.cx;
      const z = rows > 1 ? zStart + row * stepZ : rect.cz;

      // Orient each workstation cleanly inward toward the central glass pod & walkways
      let facingYaw = 0;
      if (zone.id === 'cybersecurity') facingYaw = Math.PI; // South island faces North
      else if (zone.id === 'executive') facingYaw = 0; // North Executive deck faces South toward center pod
      else if (zone.id === 'sales_growth') facingYaw = Math.PI * 0.22; // NW island faces SE toward center
      else if (zone.id === 'engineering') facingYaw = Math.PI * 0.78; // SW island faces NE toward center
      else if (zone.id === 'ops_admin') facingYaw = -Math.PI * 0.22; // NE island faces SW toward center
      else if (zone.id === 'rnd_data') facingYaw = -Math.PI * 0.78; // East/SE island faces NW toward center

      layout[agentId] = {
        agentId,
        zoneId: zone.id,
        x: Math.round(x * 100) / 100,
        z: Math.round(z * 100) / 100,
        facingYaw,
      };
    });
  }

  return layout;
}

/**
 * Computes collision-free aisle waypoints between a workstation desk and a Central
 * Circular Glass Pod Scrum seat (or back to desk), routing agents along the `#0A0D12`
 * walkways and through the nearest glass pod arch instead of cutting through walls.
 */
export function computeAisleWaypoints(
  zoneId: OfficeZoneId,
  from: Vec2XZ,
  to: Vec2XZ,
  enteringPod: boolean,
): Vec2XZ[] {
  const zone = ZONE_3D_BY_ID[zoneId];
  if (!zone) return [to];

  const distDirect = Math.hypot(to.x - from.x, to.z - from.z);
  if (distDirect < 1.2) return [to];

  if (enteringPod) {
    return [zone.aisleExit, zone.podEntrance, to];
  }
  return [zone.podEntrance, zone.aisleExit, to];
}

/**
 * Core Scrum Team for active Agency Deals & Blackboard Standups.
 */
export const SCRUM_CORE_AGENT_IDS: readonly string[] = [
  'exec-ceo', // Aarav
  'ops-chief-of-staff', // Vedika
  'sales-director', // Rajesh
  'sales-prospector', // Raghav
  'sales-auditor', // Kavya
  'sales-copywriter', // Meera
  'sales-followup', // Kabir
  'eng-dev', // Rohan
  'eng-qa', // Isha
  'fin-cfo', // Nikhil
];

/**
 * Derives whether agents should gather at the Central Round Conference Table
 * (triggered by an active Agency Deal, a recent Blackboard Standup, or explicit Owner toggle)
 * and computes evenly spaced seat coordinates facing the table center.
 */
export function deriveScrumState3D(
  state: PersistedCorpState,
  presences: AgentOfficePresence[],
  manualScrumActive = false,
): ScrumState3D {
  const activeDeal = (state.agencyDeals || []).find(
    (d) =>
      d.status !== 'DELIVERED_AND_PAID' &&
      d.status !== 'REJECTED_BY_OWNER' &&
      d.status !== 'HARD_OPT_OUT',
  );

  const recentStandup = (state.meetings || []).some((m) => {
    const ts = Date.parse(m.createdAt);
    return Number.isFinite(ts) && Date.now() - ts < 15 * 60_000;
  });

  const active = Boolean(manualScrumActive || activeDeal || recentStandup);

  if (!active) {
    return {
      active: false,
      reason: 'Standby at desks',
      participantIds: [],
      seats: {},
    };
  }

  const presenceById = new Map(presences.map((p) => [p.agent.id, p]));
  const participantIds = SCRUM_CORE_AGENT_IDS.filter((id) => {
    const p = presenceById.get(id);
    if (!p) return false;
    return p.visualState !== 'PAUSED' && p.visualState !== 'QUARANTINED';
  });

  const seats: Record<string, ScrumSeat3DPose> = {};
  const count = Math.max(1, participantIds.length);
  participantIds.forEach((agentId, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    const x = SCRUM_TABLE_3D.cx + Math.cos(angle) * SCRUM_TABLE_3D.seatRadius;
    const z = SCRUM_TABLE_3D.cz + Math.sin(angle) * SCRUM_TABLE_3D.seatRadius;
    const facingYaw = Math.atan2(
      SCRUM_TABLE_3D.cx - x,
      SCRUM_TABLE_3D.cz - z,
    );
    seats[agentId] = {
      agentId,
      x: Math.round(x * 100) / 100,
      z: Math.round(z * 100) / 100,
      facingYaw,
    };
  });

  const reason = manualScrumActive
    ? 'Live Owner Scrum Huddle'
    : activeDeal
      ? `Deal Scrum · ${activeDeal.clientName}`
      : 'Blackboard Standup Huddle';

  return {
    active: true,
    reason,
    participantIds,
    seats,
  };
}
