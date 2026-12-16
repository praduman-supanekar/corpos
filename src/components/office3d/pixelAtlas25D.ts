/**
 * CorpOS Part 33 — Hi-Bit 64x64 Pixel Art Sprite Atlas & 2.5D Architectural Props
 * (`src/components/office3d/pixelAtlas25D.ts`)
 *
 * Pre-renders crisp nearest-neighbor (`imageSmoothingEnabled = false`) 64x64 Hi-Bit
 * pixel art sprites and 2.5D extruded studio props onto offscreen HTML5 canvases so the
 * main 60fps HQ loop performs only fast integer-aligned `drawImage()` blits.
 */

import {
  ISO_TILE_H,
  ISO_TILE_W,
  projectIso25D,
  type AgentSpriteStyleProfile,
  type IsoAgentAnimState,
  type IsoFacing,
  type IsoZoneIsland,
} from './isoPixelEngine.ts';

export const CHARACTER_SPRITE_SIZE = 64;
export const DESK_SPRITE_W = 88;
export const DESK_SPRITE_H = 76;

function createOffscreenCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
  }
  return c;
}

/** Draws a crisp integer-aligned pixel rectangle on a 32x32 logical grid scaled 2x -> 64x64 */
function px2(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * 2, Math.round(y) * 2, Math.round(w) * 2, Math.round(h) * 2);
}

/** Shifts a hex color lighter (+) or darker (-) by delta (-255..255) */
export function shadeHex(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (num & 255) + delta));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/**
 * Draws a true 2.5D extruded isometric architectural block with crisp top, left, and right
 * shaded faces + optional brass/specular top bevel and drop shadow.
 */
export function drawIsoExtrudedBlock(
  ctx: CanvasRenderingContext2D,
  minGx: number,
  maxGx: number,
  minGy: number,
  maxGy: number,
  baseZ: number,
  height: number,
  colors: {
    top: string;
    left: string;
    right: string;
    trim?: string;
    shadowAlpha?: number;
  },
): void {
  const n = projectIso25D(minGx, minGy, baseZ + height);
  const e = projectIso25D(maxGx, minGy, baseZ + height);
  const s = projectIso25D(maxGx, maxGy, baseZ + height);
  const w = projectIso25D(minGx, maxGy, baseZ + height);

  const eb = projectIso25D(maxGx, minGy, baseZ);
  const sb = projectIso25D(maxGx, maxGy, baseZ);
  const wb = projectIso25D(minGx, maxGy, baseZ);

  // Soft grounded floor drop shadow offset slightly SE
  if ((colors.shadowAlpha ?? 0.34) > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(2, 4, 9, ${colors.shadowAlpha ?? 0.34})`;
    ctx.beginPath();
    ctx.moveTo(wb.screenX, wb.screenY + 4);
    ctx.lineTo(sb.screenX + 2, sb.screenY + 7);
    ctx.lineTo(eb.screenX + 6, eb.screenY + 4);
    ctx.lineTo(eb.screenX, eb.screenY);
    ctx.lineTo(sb.screenX, sb.screenY);
    ctx.lineTo(wb.screenX, wb.screenY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Left visible face (W -> S)
  ctx.fillStyle = colors.left;
  ctx.beginPath();
  ctx.moveTo(w.screenX, w.screenY);
  ctx.lineTo(s.screenX, s.screenY);
  ctx.lineTo(sb.screenX, sb.screenY);
  ctx.lineTo(wb.screenX, wb.screenY);
  ctx.closePath();
  ctx.fill();

  // Right visible face (S -> E)
  ctx.fillStyle = colors.right;
  ctx.beginPath();
  ctx.moveTo(s.screenX, s.screenY);
  ctx.lineTo(e.screenX, e.screenY);
  ctx.lineTo(eb.screenX, eb.screenY);
  ctx.lineTo(sb.screenX, sb.screenY);
  ctx.closePath();
  ctx.fill();

  // Top face (N -> E -> S -> W)
  ctx.fillStyle = colors.top;
  ctx.beginPath();
  ctx.moveTo(n.screenX, n.screenY);
  ctx.lineTo(e.screenX, e.screenY);
  ctx.lineTo(s.screenX, s.screenY);
  ctx.lineTo(w.screenX, w.screenY);
  ctx.closePath();
  ctx.fill();

  // Crisp architectural bevel / trim hairline
  if (colors.trim) {
    ctx.strokeStyle = colors.trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(n.screenX, n.screenY);
    ctx.lineTo(e.screenX, e.screenY);
    ctx.lineTo(s.screenX, s.screenY);
    ctx.lineTo(w.screenX, w.screenY);
    ctx.closePath();
    ctx.stroke();
  }
}

/**
 * Draws one of the 6 raised 2.5D department floor islands with subtle isometric tile grid,
 * color-coded accent border, and warm architectural brass corner trim.
 */
export function drawIsoZoneIsland(
  ctx: CanvasRenderingContext2D,
  island: IsoZoneIsland,
  dimFactor = 1,
): void {
  const topCol = dimFactor < 0.9 ? shadeHex(island.topHex, -10) : island.topHex;
  const leftCol = dimFactor < 0.9 ? shadeHex(island.leftFaceHex, -6) : island.leftFaceHex;
  const rightCol = dimFactor < 0.9 ? shadeHex(island.rightFaceHex, -5) : island.rightFaceHex;

  drawIsoExtrudedBlock(
    ctx,
    island.minGx,
    island.maxGx,
    island.minGy,
    island.maxGy,
    0,
    island.elevation,
    {
      top: topCol,
      left: leftCol,
      right: rightCol,
      trim: `${island.trimHex}${dimFactor < 0.9 ? '55' : 'AA'}`,
      shadowAlpha: 0.42,
    },
  );

  // Subtle architectural stone tile lines on top deck
  ctx.save();
  ctx.strokeStyle = `rgba(244, 246, 250, ${dimFactor < 0.9 ? 0.03 : 0.055})`;
  ctx.lineWidth = 1;
  const step = 2;
  for (let gx = Math.ceil(island.minGx) + 1; gx < island.maxGx; gx += step) {
    const a = projectIso25D(gx, island.minGy, island.elevation);
    const b = projectIso25D(gx, island.maxGy, island.elevation);
    ctx.beginPath();
    ctx.moveTo(a.screenX, a.screenY);
    ctx.lineTo(b.screenX, b.screenY);
    ctx.stroke();
  }
  for (let gy = Math.ceil(island.minGy) + 1; gy < island.maxGy; gy += step) {
    const a = projectIso25D(island.minGx, gy, island.elevation);
    const b = projectIso25D(island.maxGx, gy, island.elevation);
    ctx.beginPath();
    ctx.moveTo(a.screenX, a.screenY);
    ctx.lineTo(b.screenX, b.screenY);
    ctx.stroke();
  }

  // Front brass/department strip along the visible front edges
  const s = projectIso25D(island.maxGx, island.maxGy, island.elevation - 1);
  const w = projectIso25D(island.minGx, island.maxGy, island.elevation - 1);
  const e = projectIso25D(island.maxGx, island.minGy, island.elevation - 1);
  ctx.strokeStyle = `${island.accentHex}${dimFactor < 0.9 ? '48' : 'CC'}`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w.screenX, w.screenY + 1);
  ctx.lineTo(s.screenX, s.screenY + 1);
  ctx.lineTo(e.screenX, e.screenY + 1);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a 64x64 Hi-Bit upright pixel art character sprite onto an offscreen canvas.
 * Supports all 5 animations (`typing`, `walk`, `idle_coffee`, `wave`, `sleep`),
 * 4 isometric facings (`NE`, `NW`, `SE`, `SW`), gender-matched hairstyles/silhouettes,
 * department outfits, and Vedika's signature brushed-gold executive trim.
 */
function renderCharacterSprite64(
  profile: AgentSpriteStyleProfile,
  anim: IsoAgentAnimState,
  frameIdx: number,
  facing: IsoFacing,
): HTMLCanvasElement {
  const canvas = createOffscreenCanvas(CHARACTER_SPRITE_SIZE, CHARACTER_SPRITE_SIZE);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const outline = '#090B10';
  const skin = profile.skinHex;
  const skinShade = shadeHex(skin, -24);
  const hair = profile.hairHex;
  const hairLight = shadeHex(hair, 22);
  const outfit = profile.outfitPrimary;
  const outfitLight = shadeHex(outfit, 24);
  const outfitDark = shadeHex(outfit, -34);
  const pants = profile.isVed ? '#12151C' : '#1E2430';
  const pantsDark = '#0F131B';
  const shoes = '#0B0D12';
  const isBackFacing = facing === 'NE' || facing === 'NW';
  const flipX = facing === 'SW' || facing === 'NW';

  const f = frameIdx % 4;
  const bobY =
    anim === 'walk'
      ? f === 1 || f === 3
        ? -1
        : 0
      : anim === 'typing'
        ? f % 2 === 1
          ? 1
          : 0
        : anim === 'sleep'
          ? 2
          : 0;

  // Soft elliptical pixel ground shadow (centered at x=32, y=58)
  ctx.fillStyle = 'rgba(2, 5, 11, 0.45)';
  ctx.fillRect(18, 55, 28, 6);
  ctx.fillRect(22, 53, 20, 10);

  ctx.save();
  if (flipX) {
    ctx.translate(CHARACTER_SPRITE_SIZE, 0);
    ctx.scale(-1, 1);
  }

  // ---- LEGS & SHOES ----
  const leftLegOff = anim === 'walk' ? (f === 1 ? -1 : f === 3 ? 1 : 0) : 0;
  const rightLegOff = anim === 'walk' ? (f === 1 ? 1 : f === 3 ? -1 : 0) : 0;

  // Left leg
  px2(ctx, 13, 22 + leftLegOff, 3, 5, outline);
  px2(ctx, 13, 22 + leftLegOff, 2, 4, pants);
  px2(ctx, 13, 26 + leftLegOff, 3, 2, shoes);

  // Right leg
  px2(ctx, 17, 22 + rightLegOff, 3, 5, outline);
  px2(ctx, 17, 22 + rightLegOff, 2, 4, pantsDark);
  px2(ctx, 17, 26 + rightLegOff, 3, 2, shoes);

  // ---- TORSO / BLAZER ----
  const ty = 13 + bobY;
  // Crisp outer silhouette
  px2(ctx, 11, ty - 1, 10, 11, outline);
  // Blazer main body
  px2(ctx, 12, ty, 8, 9, outfit);
  // Shaded right half for 2.5D volume
  px2(ctx, 17, ty, 3, 9, outfitDark);
  // Left shoulder highlight
  px2(ctx, 12, ty, 2, 7, outfitLight);

  if (!isBackFacing) {
    // Shirt collar / executive V-lapel
    px2(ctx, 15, ty, 2, 4, profile.trimHex);
    if (profile.isVed) {
      // Vedika's brushed-gold executive blazer lapels & crest pin
      px2(ctx, 14, ty, 1, 5, '#D4A853');
      px2(ctx, 17, ty, 1, 5, '#D4A853');
      px2(ctx, 15, ty + 1, 2, 3, '#F4F6FA');
      px2(ctx, 15, ty + 2, 1, 4, '#E6C275'); // Gold tie
      px2(ctx, 13, ty + 2, 1, 1, '#F5D68E'); // Gold lapel pin
      px2(ctx, 12, ty + 8, 8, 1, '#D4A853'); // Executive gold trim hem
    } else if (profile.gender === 'female') {
      // Tailored neckline + subtle pendant/trim
      px2(ctx, 14, ty, 4, 2, skin);
      px2(ctx, 15, ty + 2, 2, 1, profile.trimHex);
      px2(ctx, 12, ty + 7, 8, 2, outfitDark);
    } else {
      // Crisp shirt collar & tie/pocket accent
      px2(ctx, 15, ty, 2, 2, '#F4F6FA');
      px2(ctx, 15, ty + 2, 1, 4, shadeHex(outfit, -52));
      px2(ctx, 13, ty + 2, 1, 1, profile.trimHex);
    }
  } else if (profile.isVed) {
    // Vedika gold collar & shoulder trim from back
    px2(ctx, 12, ty, 8, 1, '#D4A853');
    px2(ctx, 12, ty + 8, 8, 1, '#D4A853');
  }

  // ---- ARMS & ANIMATION POSES ----
  if (anim === 'typing') {
    const handShift = f % 2 === 0 ? 0 : 1;
    // Left arm forward typing
    px2(ctx, 9, ty + 1, 3, 5, outline);
    px2(ctx, 10, ty + 2, 2, 3, outfitLight);
    px2(ctx, 10 + handShift, ty + 5, 2, 2, skin);
    // Right arm forward typing
    px2(ctx, 20, ty + 1, 3, 5, outline);
    px2(ctx, 20, ty + 2, 2, 3, outfitDark);
    px2(ctx, 19 - handShift, ty + 5, 2, 2, skinShade);
  } else if (anim === 'wave') {
    const waveTilt = f % 2 === 0 ? 0 : 1;
    // Left arm resting
    px2(ctx, 10, ty + 1, 2, 6, outfitLight);
    px2(ctx, 10, ty + 7, 2, 2, skin);
    // Right arm raised waving cheerfully!
    px2(ctx, 20, ty - 4 + waveTilt, 3, 7, outline);
    px2(ctx, 20, ty - 2 + waveTilt, 2, 5, outfitLight);
    px2(ctx, 20 + waveTilt, ty - 5 + waveTilt, 3, 3, skin);
  } else if (anim === 'idle_coffee') {
    const sipLift = f % 2 === 1 ? -1 : 0;
    // Left arm relaxed
    px2(ctx, 10, ty + 1, 2, 6, outfitLight);
    px2(ctx, 10, ty + 7, 2, 2, skin);
    // Right arm holding ceramic pixel espresso mug
    px2(ctx, 20, ty + 2 + sipLift, 3, 5, outfitDark);
    px2(ctx, 21, ty + 4 + sipLift, 2, 2, skin);
    // Espresso cup + brass rim + pixel steam
    px2(ctx, 22, ty + 2 + sipLift, 3, 4, outline);
    px2(ctx, 22, ty + 3 + sipLift, 2, 2, '#F4F1E8');
    px2(ctx, 22, ty + 2 + sipLift, 2, 1, '#8A5630');
    px2(ctx, 23, ty - 1 + (f % 2), 1, 2, 'rgba(244, 246, 250, 0.7)');
  } else if (anim === 'sleep') {
    // Folded resting arms on desk
    px2(ctx, 10, ty + 4, 4, 3, outfitLight);
    px2(ctx, 18, ty + 4, 4, 3, outfitDark);
    px2(ctx, 13, ty + 5, 6, 2, skin);
  } else {
    // 4-frame walking arm swing
    const swing = f === 1 ? -1 : f === 3 ? 1 : 0;
    px2(ctx, 10, ty + 1 + swing, 2, 6, outfitLight);
    px2(ctx, 10, ty + 7 + swing, 2, 2, skin);
    px2(ctx, 20, ty + 1 - swing, 2, 6, outfitDark);
    px2(ctx, 20, ty + 7 - swing, 2, 2, skinShade);
  }

  // ---- HEAD, FACE & GENDER-MATCHED HAIRSTYLE ----
  const hy = (anim === 'sleep' ? 6 : 4) + bobY;
  // Neck
  px2(ctx, 15, hy + 8, 2, 2, skinShade);
  // Head outline
  px2(ctx, 11, hy - 1, 10, 10, outline);
  // Face base
  px2(ctx, 12, hy, 8, 8, skin);
  // Right cheek shading
  px2(ctx, 18, hy + 1, 2, 7, skinShade);

  // Hair styles (distinct male / female silhouettes)
  if (isBackFacing) {
    // Full back hair coverage
    px2(ctx, 11, hy - 2, 10, 9, hair);
    px2(ctx, 12, hy - 1, 6, 3, hairLight);
    if (profile.gender === 'female') {
      px2(ctx, 11, hy + 6, 10, 4, hair);
      if (profile.hairStyleIndex === 1) {
        // High bun
        px2(ctx, 14, hy - 4, 4, 3, hair);
        px2(ctx, 15, hy - 3, 2, 1, profile.trimHex);
      }
    }
  } else {
    // Top crown hair
    px2(ctx, 11, hy - 2, 10, 4, hair);
    px2(ctx, 12, hy - 2, 5, 2, hairLight);

    if (profile.gender === 'female') {
      // Side locks framing face
      px2(ctx, 11, hy + 1, 2, 8, hair);
      px2(ctx, 19, hy + 1, 2, 8, hair);
      if (profile.hairStyleIndex === 1) {
        // High executive bun
        px2(ctx, 14, hy - 4, 4, 3, hair);
        px2(ctx, 15, hy - 3, 2, 1, '#D4A853');
      } else if (profile.hairStyleIndex === 2) {
        // Side-swept bangs
        px2(ctx, 12, hy + 1, 4, 2, hair);
      } else if (profile.hairStyleIndex === 3) {
        // Long layered shoulder hair
        px2(ctx, 10, hy + 4, 2, 6, hair);
        px2(ctx, 20, hy + 4, 2, 6, hair);
      }
    } else {
      // Male architectural side-part / executive crop
      px2(ctx, 11, hy + 1, 1, 3, hair);
      px2(ctx, 20, hy + 1, 1, 3, hair);
      if (profile.isVed) {
        // Vedika sleek executive quiff
        px2(ctx, 12, hy - 3, 7, 2, hair);
        px2(ctx, 13, hy - 3, 4, 1, hairLight);
      } else if (profile.hairStyleIndex === 2) {
        px2(ctx, 13, hy - 3, 6, 2, hair);
      }
    }

    // Expressive pixel eyes & blink / sleep lids
    const isBlinking = anim === 'typing' && f === 3;
    if (anim === 'sleep' || isBlinking) {
      px2(ctx, 13, hy + 4, 2, 1, '#141720');
      px2(ctx, 17, hy + 4, 2, 1, '#141720');
    } else {
      // Crisp pixel eyes with tiny specular sparkle
      px2(ctx, 13, hy + 3, 2, 2, '#10141C');
      px2(ctx, 17, hy + 3, 2, 2, '#10141C');
      px2(ctx, 13, hy + 3, 1, 1, '#F4F6FA');
      px2(ctx, 17, hy + 3, 1, 1, '#F4F6FA');
    }

    // Optional studio glasses
    if (profile.hasGlasses) {
      px2(ctx, 12, hy + 3, 4, 1, '#94A3B8');
      px2(ctx, 16, hy + 3, 4, 1, '#94A3B8');
    }

    // Subtle smile / warm expression
    if (anim === 'wave') {
      px2(ctx, 15, hy + 6, 2, 1, '#7C3F35');
    } else if (anim !== 'sleep') {
      px2(ctx, 15, hy + 6, 2, 1, shadeHex(skin, -42));
    }
  }

  ctx.restore();
  return canvas;
}

/**
 * Pre-renders a 2.5D extruded walnut-wood L-desk with glowing dual pixel monitors,
 * warm brass desk lamp, and rolling studio chair onto an offscreen canvas.
 */
function renderDeskPodSprite(
  accentHex: string,
  monitorHex: string,
  isExecutiveHero: boolean,
  lampLit: boolean,
): HTMLCanvasElement {
  const canvas = createOffscreenCanvas(DESK_SPRITE_W, DESK_SPRITE_H);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const cx = Math.floor(DESK_SPRITE_W / 2);
  const cy = Math.floor(DESK_SPRITE_H / 2) + 8;

  ctx.save();
  ctx.translate(cx, cy);

  // Subtle rolling chair silhouette behind desk
  ctx.fillStyle = '#141821';
  ctx.fillRect(-10, -14, 14, 12);
  ctx.fillStyle = '#242A36';
  ctx.fillRect(-8, -12, 10, 4);

  // Main extruded walnut-wood L-desk block (top/left/right 2.5D shaded faces)
  const deskTop = isExecutiveHero ? '#7D5838' : '#6A4A33';
  const deskLeft = isExecutiveHero ? '#5B3E26' : '#4E3422';
  const deskRight = isExecutiveHero ? '#412B19' : '#382417';

  drawIsoExtrudedBlock(ctx, -0.78, 0.78, -0.42, 0.42, 0, 11, {
    top: deskTop,
    left: deskLeft,
    right: deskRight,
    trim: isExecutiveHero ? '#D4A853' : 'rgba(244, 246, 250, 0.14)',
    shadowAlpha: 0.35,
  });

  // L-return wing
  drawIsoExtrudedBlock(ctx, 0.25, 0.82, 0.36, 0.84, 0, 10, {
    top: shadeHex(deskTop, -5),
    left: deskLeft,
    right: deskRight,
    trim: isExecutiveHero ? 'rgba(212, 168, 83, 0.7)' : 'rgba(244, 246, 250, 0.1)',
    shadowAlpha: 0.22,
  });

  // Desk edge metal trim
  ctx.fillStyle = '#0D1017';
  ctx.fillRect(-20, -2, 3, 12);
  ctx.fillRect(17, -2, 3, 12);

  // Dual glowing pixel monitors
  const m1 = projectIso25D(-0.28, -0.1, 11, ISO_TILE_W, ISO_TILE_H);
  const m2 = projectIso25D(0.24, -0.1, 11, ISO_TILE_W, ISO_TILE_H);
  for (const m of [m1, m2]) {
    const mx = Math.round(m.screenX);
    const my = Math.round(m.screenY);
    // Stand
    ctx.fillStyle = '#1D222E';
    ctx.fillRect(mx - 2, my - 3, 4, 4);
    // Bezel
    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(mx - 8, my - 13, 16, 11);
    // Glowing screen
    ctx.fillStyle = monitorHex;
    ctx.fillRect(mx - 6, my - 11, 12, 7);
    // Tiny code / UI pixel lines on monitor
    ctx.fillStyle = '#F4F6FA';
    ctx.fillRect(mx - 4, my - 9, 6, 1);
    ctx.fillRect(mx - 4, my - 7, 9, 1);
    ctx.fillStyle = accentHex;
    ctx.fillRect(mx - 4, my - 5, 4, 1);
  }

  // Pixel keyboard on walnut surface
  ctx.fillStyle = '#181C26';
  ctx.fillRect(-6, -12, 12, 4);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(-5, -11, 10, 1);

  // Warm brass architectural desk lamp
  const lp = projectIso25D(0.56, 0.56, 10, ISO_TILE_W, ISO_TILE_H);
  const lx = Math.round(lp.screenX);
  const ly = Math.round(lp.screenY);
  ctx.fillStyle = '#9E7B3B';
  ctx.fillRect(lx - 2, ly - 10, 2, 10);
  ctx.fillStyle = '#D4A853';
  ctx.fillRect(lx - 5, ly - 14, 8, 5);
  if (lampLit) {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(lx - 3, ly - 10, 4, 2);
  }

  ctx.restore();
  return canvas;
}

/**
 * Pre-renders static 2.5D studio props (bookshelf, blinking server rack, brass Finance Vault door,
 * espresso coffee bar, fluted concrete potted plant) onto crisp offscreen canvases.
 */
function renderPropSprite(
  kind: 'bookshelf' | 'server_rack' | 'vault_door' | 'espresso_bar' | 'plant',
  blinkPhase: number,
): HTMLCanvasElement {
  const canvas = createOffscreenCanvas(68, 76);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  ctx.save();
  ctx.translate(34, 52);

  if (kind === 'bookshelf') {
    drawIsoExtrudedBlock(ctx, -0.45, 0.45, -0.25, 0.25, 0, 34, {
      top: '#6B4C35',
      left: '#4A3323',
      right: '#342217',
      trim: '#D4A853',
      shadowAlpha: 0.35,
    });
    // Multi-tone pixel books on 3 shelves
    const bookColors = ['#D4A853', '#6B9E78', '#C86446', '#38A3B8', '#E2E8F0'];
    for (let row = 0; row < 3; row += 1) {
      const sy = -28 + row * 9;
      ctx.fillStyle = '#1A130E';
      ctx.fillRect(-13, sy, 12, 6);
      for (let b = 0; b < 5; b += 1) {
        ctx.fillStyle = bookColors[(row * 2 + b) % bookColors.length];
        ctx.fillRect(-12 + b * 2, sy + 1, 2, 5);
      }
    }
  } else if (kind === 'server_rack') {
    drawIsoExtrudedBlock(ctx, -0.38, 0.38, -0.38, 0.38, 0, 38, {
      top: '#1F2633',
      left: '#141924',
      right: '#0D1119',
      trim: 'rgba(168, 85, 111, 0.7)',
      shadowAlpha: 0.4,
    });
    // Server blades + blinking telemetry LEDs
    for (let i = 0; i < 6; i += 1) {
      const y = -30 + i * 5;
      ctx.fillStyle = '#090C12';
      ctx.fillRect(-10, y, 9, 3);
      const on = (i + blinkPhase) % 2 === 0;
      ctx.fillStyle = i === 0 ? '#F59E0B' : on ? '#38BDF8' : '#10B981';
      ctx.fillRect(-9, y + 1, 2, 1);
      ctx.fillStyle = on ? '#A8556F' : '#334155';
      ctx.fillRect(-5, y + 1, 2, 1);
    }
  } else if (kind === 'vault_door') {
    drawIsoExtrudedBlock(ctx, -0.5, 0.5, -0.25, 0.25, 0, 34, {
      top: '#3B3226',
      left: '#2A231B',
      right: '#1C1712',
      trim: '#D4A853',
      shadowAlpha: 0.42,
    });
    // Heavy circular brushed-brass Finance Vault wheel
    ctx.fillStyle = '#B88C3E';
    ctx.fillRect(-10, -24, 14, 14);
    ctx.fillStyle = '#E6C275';
    ctx.fillRect(-8, -22, 10, 10);
    ctx.fillStyle = '#2A231B';
    ctx.fillRect(-5, -19, 4, 4);
    ctx.fillStyle = '#F5D68E';
    ctx.fillRect(-4, -22, 2, 10);
    ctx.fillRect(-8, -18, 10, 2);
  } else if (kind === 'espresso_bar') {
    drawIsoExtrudedBlock(ctx, -0.65, 0.65, -0.35, 0.35, 0, 16, {
      top: '#5C4030',
      left: '#432D20',
      right: '#2F1F16',
      trim: '#D4A853',
      shadowAlpha: 0.35,
    });
    // Brushed-brass espresso machine + pixel cups
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(-8, -26, 14, 11);
    ctx.fillStyle = '#D4A853';
    ctx.fillRect(-7, -25, 12, 3);
    ctx.fillStyle = '#F4F1E8';
    ctx.fillRect(-5, -19, 3, 3);
    ctx.fillRect(0, -19, 3, 3);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(3, -24, 2, 1);
  } else if (kind === 'plant') {
    // Fluted architectural concrete planter
    drawIsoExtrudedBlock(ctx, -0.32, 0.32, -0.32, 0.32, 0, 10, {
      top: '#3A404D',
      left: '#2B303B',
      right: '#1E222B',
      trim: 'rgba(244, 246, 250, 0.16)',
      shadowAlpha: 0.3,
    });
    // Layered pixel botanical foliage
    ctx.fillStyle = '#1E462C';
    ctx.fillRect(-10, -24, 20, 12);
    ctx.fillStyle = '#2E6B42';
    ctx.fillRect(-8, -30, 16, 12);
    ctx.fillStyle = '#4B9B64';
    ctx.fillRect(-6, -34, 10, 8);
    ctx.fillStyle = '#74C68B';
    ctx.fillRect(-4, -32, 4, 4);
  }

  ctx.restore();
  return canvas;
}

/**
 * Draws the Central Elevated Circular Executive Scrum Pavilion with stepped obsidian plinth,
 * warm brass trim ring, round walnut table, and hovering animated pixel holo-globe.
 */
export function drawScrumPavilion25D(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  scrumActive: boolean,
  isNight: boolean,
): void {
  const center = projectIso25D(0, 0, 0);
  const cx = center.screenX;
  const cy = center.screenY;

  ctx.save();

  // Outer drop shadow
  ctx.fillStyle = 'rgba(2, 4, 10, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 152, 76, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower obsidian architectural step skirt
  ctx.fillStyle = '#10141D';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 146, 73, 0, 0, Math.PI * 2);
  ctx.fill();

  // Elevated circular obsidian deck
  ctx.fillStyle = isNight ? '#161A26' : '#1B202C';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 6, 144, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brushed brass perimeter ring
  ctx.strokeStyle = scrumActive ? '#F5D68E' : '#D4A853';
  ctx.lineWidth = scrumActive ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 6, 144, 72, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner concentric brass hairline
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.34)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 6, 106, 53, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Round walnut executive conference table
  ctx.fillStyle = '#3B2618';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 12, 64, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6E4C32';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 19, 64, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#D4A853';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 19, 64, 32, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Center holographic emitter core
  ctx.fillStyle = '#0B0F17';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 19, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hovering animated pixel holo-globe
  const hoverY = Math.round(Math.sin(timeSec * 2.2) * 4);
  const gy = cy - 48 + hoverY;

  // Soft vertical holo projection cone
  const coneGrad = ctx.createLinearGradient(cx, cy - 19, cx, gy - 14);
  coneGrad.addColorStop(0, scrumActive ? 'rgba(212, 168, 83, 0.36)' : 'rgba(56, 189, 248, 0.28)');
  coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy - 19);
  ctx.lineTo(cx + 18, cy - 19);
  ctx.lineTo(cx + 28, gy);
  ctx.lineTo(cx - 28, gy);
  ctx.closePath();
  ctx.fill();

  // Pixelated holographic sphere + rotating latitude pixels
  const phase = Math.floor(timeSec * 5) % 8;
  const globePrimary = scrumActive ? '#E6C275' : '#38BDF8';
  const globeHighlight = scrumActive ? '#FEF3C7' : '#BAE6FD';
  ctx.fillStyle = 'rgba(11, 18, 30, 0.72)';
  ctx.fillRect(cx - 12, gy - 12, 24, 24);
  ctx.fillStyle = globePrimary;
  ctx.fillRect(cx - 10, gy - 14, 20, 2);
  ctx.fillRect(cx - 14, gy - 10, 28, 20);
  ctx.fillRect(cx - 10, gy + 12, 20, 2);
  // Dark interior scanlines for retro pixel holo-globe look
  ctx.fillStyle = '#091422';
  for (let row = -10; row <= 10; row += 4) {
    ctx.fillRect(cx - 12, gy + row, 24, 2);
  }
  // Orbiting meridian highlight pixels
  const merX = cx - 10 + ((phase * 3) % 20);
  ctx.fillStyle = globeHighlight;
  ctx.fillRect(merX, gy - 10, 4, 20);
  ctx.fillRect(cx - 6, gy - 8, 4, 4);

  // Tilted brass orbital ring
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, gy, 24, 8, -0.22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a crisp smoked-glass low architectural partition segment in 2.5D isometric space.
 */
export function drawSmokedGlassPartition25D(
  ctx: CanvasRenderingContext2D,
  gx1: number,
  gy1: number,
  gx2: number,
  gy2: number,
  baseZ: number,
  height = 24,
): void {
  const b1 = projectIso25D(gx1, gy1, baseZ);
  const b2 = projectIso25D(gx2, gy2, baseZ);
  const t1 = projectIso25D(gx1, gy1, baseZ + height);
  const t2 = projectIso25D(gx2, gy2, baseZ + height);

  ctx.save();
  ctx.fillStyle = 'rgba(148, 184, 214, 0.14)';
  ctx.beginPath();
  ctx.moveTo(b1.screenX, b1.screenY);
  ctx.lineTo(b2.screenX, b2.screenY);
  ctx.lineTo(t2.screenX, t2.screenY);
  ctx.lineTo(t1.screenX, t1.screenY);
  ctx.closePath();
  ctx.fill();

  // Warm brass top handrail & corner mullions
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(t1.screenX, t1.screenY);
  ctx.lineTo(t2.screenX, t2.screenY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(244, 246, 250, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(b1.screenX, b1.screenY);
  ctx.lineTo(t1.screenX, t1.screenY);
  ctx.moveTo(b2.screenX, b2.screenY);
  ctx.lineTo(t2.screenX, t2.screenY);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws crisp pixel speech bubbles (`ASI09 !`, `...`, `✓`, or floating `Zzz`).
 */
export function drawPixelSpeechBubble25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'approval' | 'working' | 'done' | 'sleep',
  timeSec: number,
): void {
  ctx.save();
  const px = Math.round(x);
  const py = Math.round(y);

  if (kind === 'sleep') {
    const floatOffset = Math.round(Math.sin(timeSec * 2.2) * 3);
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('z', px + 8, py + 4 + floatOffset);
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('Z', px + 14, py - 4 - floatOffset);
    ctx.restore();
    return;
  }

  let label = '...';
  let bg = '#0F172A';
  let border = '#38BDF8';
  let textCol = '#E0F2FE';
  let w = 28;

  if (kind === 'approval') {
    label = 'ASI09 !';
    bg = '#2A1905';
    border = '#F59E0B';
    textCol = '#FDE68A';
    w = 54;
  } else if (kind === 'done') {
    label = '✓';
    bg = '#052E16';
    border = '#10B981';
    textCol = '#A7F3D0';
    w = 22;
  } else {
    const dots = (Math.floor(timeSec * 3) % 3) + 1;
    label = '.'.repeat(dots);
  }

  const h = 18;
  const pulseY = kind === 'approval' ? Math.round(Math.sin(timeSec * 5.2) * 2) : 0;
  const bx = Math.round(px - w / 2);
  const by = Math.round(py - h + pulseY);

  // Pixel border box
  ctx.fillStyle = '#05070A';
  ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
  ctx.fillStyle = bg;
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);

  // Tiny pixel speech pointer
  ctx.fillStyle = border;
  ctx.fillRect(px - 2, by + h, 4, 3);

  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textCol;
  ctx.fillText(label, px, by + h / 2 + 0.5);
  ctx.restore();
}

/**
 * Offscreen sprite cache holding all pre-rendered 64x64 character frames & 2.5D studio props.
 */
export class PixelAtlas25D {
  private readonly charCache = new Map<string, HTMLCanvasElement>();
  private readonly deskCache = new Map<string, HTMLCanvasElement>();
  private readonly propCache = new Map<string, HTMLCanvasElement>();

  getCharacterFrame(
    profile: AgentSpriteStyleProfile,
    anim: IsoAgentAnimState,
    frameIdx: number,
    facing: IsoFacing,
  ): HTMLCanvasElement {
    const f = anim === 'walk' ? frameIdx % 4 : frameIdx % 2;
    const key = `${profile.agentId}:${anim}:${f}:${facing}`;
    let sprite = this.charCache.get(key);
    if (!sprite) {
      sprite = renderCharacterSprite64(profile, anim, f, facing);
      this.charCache.set(key, sprite);
    }
    return sprite;
  }

  getDeskPod(
    accentHex: string,
    monitorHex: string,
    isExecutiveHero: boolean,
    lampLit: boolean,
  ): HTMLCanvasElement {
    const key = `${accentHex}:${monitorHex}:${isExecutiveHero ? 1 : 0}:${lampLit ? 1 : 0}`;
    let sprite = this.deskCache.get(key);
    if (!sprite) {
      sprite = renderDeskPodSprite(accentHex, monitorHex, isExecutiveHero, lampLit);
      this.deskCache.set(key, sprite);
    }
    return sprite;
  }

  getProp(
    kind: 'bookshelf' | 'server_rack' | 'vault_door' | 'espresso_bar' | 'plant',
    blinkPhase = 0,
  ): HTMLCanvasElement {
    const phase = kind === 'server_rack' ? blinkPhase % 2 : 0;
    const key = `${kind}:${phase}`;
    let sprite = this.propCache.get(key);
    if (!sprite) {
      sprite = renderPropSprite(kind, phase);
      this.propCache.set(key, sprite);
    }
    return sprite;
  }

  dispose(): void {
    this.charCache.clear();
    this.deskCache.clear();
    this.propCache.clear();
  }
}
