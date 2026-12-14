/**
 * Procedural Zero-Dependency Three.js CanvasTextures for CorpOS Architectural 3D Virtual HQ.
 *
 * Aesthetic: Obsidian Architectural Studio (honed dark basalt slabs, restrained brass/glass
 * nomenclature, crisp status signals, zero external CDN assets — 100% offline-safe).
 */

import * as THREE from 'three';
import type { AgentVisualState, OfficeZoneId } from '../../core/virtualOffice.ts';

export function statusHexForState(visualState: AgentVisualState): string {
  switch (visualState) {
    case 'WORKING':
      return '#10B981'; // Emerald Live Active
    case 'AWAITING_APPROVAL':
      return '#D4A853'; // Executive Gold / Amber Thinking & Approval
    case 'QUARANTINED':
      return '#EF4444'; // Critical Red
    case 'PAUSED':
      return '#475569'; // Muted Architectural Slate
    case 'IDLE':
    default:
      return '#475569'; // Calm Muted Slate Standby
  }
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Generates honed dark matte basalt / architectural slate floor slabs
 * (albedo + bump + roughness) with subtle architectural expansion joints.
 * Calibrated for matte basalt realism (roughness ~0.42, metalness ~0.15) — zero neon grid glare.
 */
export function createObsidianSlateFloorTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const tiles = 4;
  const tileSize = size / tiles;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && bCtx && rCtx) {
    // Deep architectural expansion joint channel
    ctx.fillStyle = '#05070A';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#1c1c1c';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#dcdcdc'; // Matte expansion seam
    rCtx.fillRect(0, 0, size, size);

    let seed = 7331;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let ty = 0; ty < tiles; ty += 1) {
      for (let tx = 0; tx < tiles; tx += 1) {
        const x = tx * tileSize;
        const y = ty * tileSize;
        const inset = 3; // Crisp architectural hairline expansion joint
        const w = tileSize - inset * 2;
        const h = tileSize - inset * 2;

        // Subtle honed basalt slab tonal variation (cool charcoal / dark basalt)
        const shadeDelta = ((tx + ty) % 2 === 0 ? 2 : -1) + Math.floor(rand() * 4);
        const rCol = 15 + shadeDelta;
        const gCol = 18 + shadeDelta;
        const bCol = 24 + shadeDelta;

        const grad = ctx.createLinearGradient(x, y, x + tileSize, y + tileSize);
        grad.addColorStop(0, `rgb(${rCol + 3}, ${gCol + 3}, ${bCol + 4})`);
        grad.addColorStop(0.55, `rgb(${rCol}, ${gCol}, ${bCol})`);
        grad.addColorStop(
          1,
          `rgb(${Math.max(8, rCol - 3)}, ${Math.max(10, gCol - 3)}, ${Math.max(14, bCol - 3)})`,
        );

        ctx.fillStyle = grad;
        ctx.fillRect(x + inset, y + inset, w, h);

        // Subtle organic basalt mineral grain (no neon tint)
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + inset, y + inset, w, h);
        ctx.clip();
        for (let v = 0; v < 3; v += 1) {
          ctx.beginPath();
          const vx0 = x + rand() * tileSize;
          const vy0 = y + rand() * tileSize;
          ctx.moveTo(vx0, vy0);
          ctx.bezierCurveTo(
            vx0 + (rand() - 0.5) * 140,
            vy0 + (rand() - 0.5) * 140,
            vx0 + (rand() - 0.5) * 180,
            vy0 + (rand() - 0.5) * 180,
            vx0 + (rand() - 0.5) * 210,
            vy0 + (rand() - 0.5) * 210,
          );
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.028)';
          ctx.lineWidth = 1.0 + rand() * 1.4;
          ctx.stroke();
        }
        // Fine honed stone speckle
        for (let s = 0; s < 32; s += 1) {
          const sx = x + inset + rand() * w;
          const sy = y + inset + rand() * h;
          const alpha = 0.014 + rand() * 0.018;
          ctx.fillStyle = s % 2 === 0 ? `rgba(244,246,250,${alpha})` : `rgba(2,4,8,${alpha * 1.8})`;
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.restore();

        // Micro-chamfer hairline edge highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + inset, y + inset + h);
        ctx.lineTo(x + inset, y + inset);
        ctx.lineTo(x + inset + w, y + inset);
        ctx.stroke();

        // Subtle bevel shadow
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + inset + w, y + inset);
        ctx.lineTo(x + inset + w, y + inset + h);
        ctx.lineTo(x + inset, y + inset + h);
        ctx.stroke();

        // Bump map raised honed slab
        bCtx.fillStyle = '#cfcfcf';
        bCtx.fillRect(x + inset + 1, y + inset + 1, w - 2, h - 2);
        bCtx.strokeStyle = '#808080';
        bCtx.lineWidth = 2;
        bCtx.strokeRect(x + inset, y + inset, w, h);

        // Roughness map (~0.42 matte-honed basalt sheen)
        const roughBase = 98 + Math.floor(rand() * 24);
        rCtx.fillStyle = `rgb(${roughBase}, ${roughBase}, ${roughBase})`;
        rCtx.fillRect(x + inset + 2, y + inset + 2, w - 4, h - 4);
      }
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 3.75);
  map.anisotropy = Math.min(8, maxAnisotropy);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 3.75);
  bumpMap.anisotropy = Math.min(4, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 3.75);
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates restrained architectural studio monitor screen textures per department.
 */
export function createDepartmentScreenTexture(
  zoneId: OfficeZoneId,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512;
  const h = 288;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#070A10';
    ctx.fillRect(0, 0, w, h);

    // Hairline architectural grid
    ctx.strokeStyle = 'rgba(244, 246, 250, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Minimal dark title bar
    ctx.fillStyle = '#0E131D';
    ctx.fillRect(0, 0, w, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 25, w, 1);

    if (zoneId === 'engineering') {
      ctx.fillStyle = '#0B0F17';
      ctx.fillRect(0, 26, 92, h - 26);
      ctx.fillStyle = '#38BDF8';
      ctx.font = '600 12px monospace';
      ctx.fillText('STUDIO // BUILD & QA PIPELINE', 14, 17);

      for (let i = 0; i < 8; i += 1) {
        ctx.fillStyle = i === 2 ? '#38BDF8' : '#2A3342';
        ctx.fillRect(14, 44 + i * 24, 52 + ((i * 19) % 24), 5);
      }

      const codeColors = ['#8B95A7', '#38BDF8', '#CBD5E1', '#10B981', '#64748B'];
      for (let line = 0; line < 10; line += 1) {
        const y = 46 + line * 17;
        const indent = (line % 3) * 14;
        ctx.fillStyle = codeColors[line % codeColors.length];
        ctx.fillRect(112 + indent, y, 56 + ((line * 37) % 116), 5);
        ctx.fillStyle = '#2A3342';
        ctx.fillRect(180 + indent + ((line * 29) % 72), y, 42 + ((line * 17) % 66), 5);
      }

      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fillRect(108, 228, w - 122, 44);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(108, 228, w - 122, 44);
      ctx.fillStyle = '#10B981';
      ctx.font = '600 13px monospace';
      ctx.fillText('VERIFIED · ZERO REGRESSIONS · 0 ERR', 124, 255);
    } else if (zoneId === 'cybersecurity') {
      ctx.fillStyle = '#EF4444';
      ctx.font = '600 12px monospace';
      ctx.fillText('SOC // OWASP ASI01-ASI10 SENTINEL', 14, 17);

      const cx = 148;
      const cy = 156;
      [88, 62, 36, 14].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(cx - 94, cy);
      ctx.lineTo(cx + 94, cy);
      ctx.moveTo(cx, cy - 94);
      ctx.lineTo(cx, cy + 94);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 88, -0.7, 0.25);
      ctx.closePath();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.fill();

      for (let i = 0; i < 6; i += 1) {
        const y = 52 + i * 34;
        ctx.fillStyle = '#131924';
        ctx.fillRect(276, y, 212, 20);
        ctx.fillStyle = i === 1 ? '#D4A853' : '#10B981';
        ctx.fillRect(276, y, 88 + ((i * 41) % 108), 20);
      }
    } else if (zoneId === 'sales_growth') {
      ctx.fillStyle = '#10B981';
      ctx.font = '600 12px monospace';
      ctx.fillText('SALES & GROWTH // DEAL PIPELINE', 14, 17);

      const bars = [0.4, 0.58, 0.52, 0.72, 0.86, 0.8, 0.94];
      bars.forEach((ratio, idx) => {
        const bh = Math.round(ratio * 145);
        const bx = 28 + idx * 38;
        ctx.fillStyle = idx >= 5 ? '#10B981' : '#334155';
        ctx.fillRect(bx, 234 - bh, 22, bh);
      });

      const stages = [174, 144, 118, 92, 72];
      stages.forEach((sw, idx) => {
        ctx.fillStyle = idx === 4 ? '#D4A853' : 'rgba(16, 185, 129, 0.42)';
        drawRoundedRect(ctx, 314 + (174 - sw) / 2, 54 + idx * 38, sw, 24, 5);
        ctx.fill();
      });
    } else if (zoneId === 'executive') {
      ctx.fillStyle = '#D4A853';
      ctx.font = '600 12px monospace';
      ctx.fillText('EXECUTIVE SUITE // BOARD TELEMETRY', 14, 17);

      for (let i = 0; i < 3; i += 1) {
        drawRoundedRect(ctx, 18 + i * 162, 44, 148, 62, 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fill();
        ctx.strokeStyle = i === 2 ? 'rgba(212, 168, 83, 0.45)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#F4F6FA';
        ctx.font = '600 20px monospace';
        ctx.fillText(i === 0 ? '42' : i === 1 ? '100%' : '₹0/M', 32 + i * 162, 83);
      }

      ctx.beginPath();
      ctx.moveTo(24, 244);
      ctx.bezierCurveTo(140, 228, 210, 152, 310, 166);
      ctx.bezierCurveTo(380, 176, 430, 126, 488, 134);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.lineTo(488, 260);
      ctx.lineTo(24, 260);
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.fill();
    } else if (zoneId === 'ops_admin') {
      ctx.fillStyle = '#8B95A7';
      ctx.font = '600 12px monospace';
      ctx.fillText('OPS · FINANCE · LEGAL // LEDGER', 14, 17);

      for (let col = 0; col < 3; col += 1) {
        const cx = 18 + col * 162;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        drawRoundedRect(ctx, cx, 42, 148, 226, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        for (let card = 0; card < 4; card += 1) {
          ctx.fillStyle = card === 0 ? 'rgba(212, 168, 83, 0.42)' : 'rgba(139, 149, 167, 0.22)';
          drawRoundedRect(ctx, cx + 10, 56 + card * 48, 128, 32, 5);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = '#D4A853';
      ctx.font = '600 12px monospace';
      ctx.fillText('R&D · DATA · ACADEMY // LAB', 14, 17);

      const nodes: [number, number][] = [
        [86, 110],
        [176, 86],
        [152, 198],
        [264, 142],
        [356, 98],
        [374, 212],
        [446, 148],
      ];
      ctx.strokeStyle = 'rgba(212, 168, 83, 0.36)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < nodes.length - 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(nodes[i][0], nodes[i][1]);
        ctx.lineTo(nodes[i + 1][0], nodes[i + 1][1]);
        ctx.stroke();
      }
      nodes.forEach(([nx, ny], idx) => {
        ctx.beginPath();
        ctx.arc(nx, ny, idx === 3 ? 11 : 7, 0, Math.PI * 2);
        ctx.fillStyle = idx === 3 ? '#D4A853' : '#8B95A7';
        ctx.fill();
      });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

/**
 * Generates dark honed basalt stone surface with recessed executive brass calibration rings
 * for the signature Round Executive Conference Table.
 */
export function createHologramTableTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Dark honed stone gradient
    const bg = ctx.createRadialGradient(c, c, 14, c, c, c);
    bg.addColorStop(0, 'rgba(24, 31, 44, 0.96)');
    bg.addColorStop(0.28, 'rgba(15, 19, 28, 0.98)');
    bg.addColorStop(0.86, 'rgba(10, 13, 20, 0.99)');
    bg.addColorStop(1, 'rgba(212, 168, 83, 0.35)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(c, c, c - 3, 0, Math.PI * 2);
    ctx.fill();

    // Precision architectural brass & titanium inlay rings
    [244, 214, 166, 118, 72].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 0
          ? 'rgba(212, 168, 83, 0.72)'
          : idx === 4
            ? 'rgba(56, 189, 248, 0.55)'
            : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = idx === 0 ? 2.5 : 1.1;
      if (idx === 2) ctx.setLineDash([10, 12]);
      else ctx.setLineDash([]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Minimal architectural compass ticks
    for (let i = 0; i < 36; i += 1) {
      const ang = (i / 36) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 204 : 210;
      const r1 = 224;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(ang) * r0, c + Math.sin(ang) * r0);
      ctx.lineTo(c + Math.cos(ang) * r1, c + Math.sin(ang) * r1);
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(212, 168, 83, 0.45)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Refined Obsidian Architectural Zone Plate (subtle frosted obsidian + 1px hairline + brass/signal dot).
 */
export function createZonePillTexture(
  label: string,
  agentCount: number,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 560;
  const height = 76;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    drawRoundedRect(ctx, 10, 10, width - 20, height - 20, 12);
    ctx.fillStyle = 'rgba(11, 14, 20, 0.84)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    // Subtle left indicator dot
    ctx.beginPath();
    ctx.arc(38, height / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = accentHex;
    ctx.fill();

    // Architectural uppercase title
    ctx.fillStyle = '#F4F6FA';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const shortTitle = label.length > 29 ? `${label.slice(0, 28)}…` : label;
    ctx.fillText(shortTitle.toUpperCase(), 58, height / 2 + 1);

    // Tabular desk count in secondary brass/slate ink
    ctx.fillStyle = '#8B95A7';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${agentCount}`, width - 28, height / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

/**
 * Minimalist compact tooltip texture (kept for API compatibility; hidden for idle agents).
 */
export function createCompactNameTexture(
  shortName: string,
  visualState: AgentVisualState,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 188;
  const height = 44;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    const accent = statusHexForState(visualState);

    drawRoundedRect(ctx, 5, 5, width - 10, height - 10, 10);
    ctx.fillStyle = 'rgba(11, 14, 20, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(22, height / 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#F4F6FA';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortName.slice(0, 11), width / 2 + 8, height / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

/**
 * Crisp Obsidian Architectural Hover/Active Tooltip Card
 * (shown ONLY on hover/tap or for actively working / awaiting-approval / delegated / selected agents).
 */
export function createExpandedBadgeTexture(
  shortName: string,
  roleTag: string,
  visualState: AgentVisualState,
  bubbleText: string | null,
  inScrum: boolean,
  isSelected: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 340;
  const height = 116;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    const signalHex = isSelected ? '#38BDF8' : statusHexForState(visualState);

    const cleanBubble = (
      visualState === 'AWAITING_APPROVAL'
        ? 'Approval Needed'
        : bubbleText || (inScrum ? 'Executive Scrum' : visualState === 'WORKING' ? 'Active' : 'Standby')
    ).slice(0, 28);

    // Subtle status pill header
    drawRoundedRect(ctx, 36, 6, width - 72, 30, 8);
    ctx.fillStyle = 'rgba(11, 14, 20, 0.94)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = signalHex;
    ctx.stroke();

    ctx.fillStyle =
      visualState === 'AWAITING_APPROVAL'
        ? '#D4A853'
        : visualState === 'WORKING'
          ? '#10B981'
          : isSelected
            ? '#38BDF8'
            : '#8B95A7';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanBubble, width / 2, 21);

    // Main Obsidian Tooltip Plate
    drawRoundedRect(ctx, 12, 42, width - 24, 66, 12);
    ctx.fillStyle = 'rgba(11, 14, 20, 0.94)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isSelected ? '#38BDF8' : 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    ctx.fillStyle = '#F4F6FA';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(shortName.slice(0, 14), width / 2, 66);

    const subtitle = inScrum ? `${roleTag} · Scrum` : roleTag;
    ctx.fillStyle = '#8B95A7';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(subtitle.slice(0, 22), width / 2, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}
