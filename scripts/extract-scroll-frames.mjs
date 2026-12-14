#!/usr/bin/env node
/**
 * CorpOS Part 32 — ₹0 Scroll-Frame Video Extractor (`scripts/extract-scroll-frames.mjs`)
 *
 * Pure Node.js ESM, Termux-compatible, ZERO paid video APIs or external npm packages.
 * Converts a user-supplied 4–6 second `.mp4` clip (e.g., from Google Flow) into
 * 60–80 lightweight `.webp` frames + `frames.json` manifest using local `ffmpeg`.
 *
 * Usage:
 *   node scripts/extract-scroll-frames.mjs <input.mp4> [outputDir] [--fps=14] [--max-frames=80] [--width=960] [--quality=78]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const FFMPEG_INSTALL_HINT = [
  'ffmpeg is required to extract WebP scroll frames, but it was not found in PATH.',
  'Install it locally (₹0 / open source):',
  '  • Termux (Android):  pkg install ffmpeg',
  '  • Ubuntu / Debian:   sudo apt-get update && sudo apt-get install -y ffmpeg',
  '  • macOS (Homebrew):  brew install ffmpeg',
].join('\n');

export function parseExtractArgs(argv) {
  const positionals = [];
  const opts = {
    fps: 14,
    maxFrames: 80,
    width: 960,
    quality: 78,
    baseUrl: './frames',
  };

  for (const raw of argv) {
    const arg = String(raw || '').trim();
    if (!arg) continue;
    if (arg.startsWith('--fps=')) {
      opts.fps = Math.max(6, Math.min(30, Number(arg.slice(6)) || 14));
    } else if (arg.startsWith('--max-frames=')) {
      opts.maxFrames = Math.max(24, Math.min(120, Number(arg.slice(13)) || 80));
    } else if (arg.startsWith('--width=')) {
      opts.width = Math.max(320, Math.min(1920, Number(arg.slice(8)) || 960));
    } else if (arg.startsWith('--quality=')) {
      opts.quality = Math.max(40, Math.min(95, Number(arg.slice(10)) || 78));
    } else if (arg.startsWith('--base-url=')) {
      opts.baseUrl = arg.slice(11).replace(/\/+$/, '') || '.';
    } else if (!arg.startsWith('--')) {
      positionals.push(arg);
    }
  }

  const inputPath = positionals[0] || '';
  const outputDir = positionals[1] || path.resolve(process.cwd(), 'public/frames');
  return { inputPath, outputDir, ...opts };
}

export function checkFfmpegAvailable(spawnFn = spawnSync) {
  try {
    const res = spawnFn('ffmpeg', ['-version'], { encoding: 'utf8' });
    return !res.error && res.status === 0;
  } catch {
    return false;
  }
}

export function buildFfmpegArgs({ inputPath, outputDir, fps = 14, maxFrames = 80, width = 960, quality = 78 }) {
  const outPattern = path.join(outputDir, 'frame_%03d.webp');
  return [
    '-y',
    '-i',
    inputPath,
    '-an',
    '-vf',
    `fps=${fps},scale='min(${width},iw)':-2:flags=lanczos`,
    '-vframes',
    String(maxFrames),
    '-c:v',
    'libwebp',
    '-quality',
    String(quality),
    '-compression_level',
    '5',
    outPattern,
  ];
}

export function extractScrollFrames(rawArgs, deps = {}) {
  const spawnFn = deps.spawnFn ?? spawnSync;
  const parsed = Array.isArray(rawArgs) ? parseExtractArgs(rawArgs) : rawArgs;

  if (!parsed.inputPath) {
    return {
      ok: false,
      code: 'MISSING_INPUT',
      message:
        'Usage: node scripts/extract-scroll-frames.mjs <input.mp4> [outputDir] [--fps=14] [--max-frames=80] [--width=960] [--quality=78]',
    };
  }

  if (!checkFfmpegAvailable(spawnFn)) {
    return {
      ok: false,
      code: 'FFMPEG_NOT_FOUND',
      message: FFMPEG_INSTALL_HINT,
    };
  }

  const absInput = path.resolve(parsed.inputPath);
  if (!fs.existsSync(absInput)) {
    return {
      ok: false,
      code: 'INPUT_NOT_FOUND',
      message: `Input video not found: ${absInput}`,
    };
  }

  const absOutDir = path.resolve(parsed.outputDir);
  fs.mkdirSync(absOutDir, { recursive: true });

  const ffArgs = buildFfmpegArgs({
    inputPath: absInput,
    outputDir: absOutDir,
    fps: parsed.fps,
    maxFrames: parsed.maxFrames,
    width: parsed.width,
    quality: parsed.quality,
  });

  const run = spawnFn('ffmpeg', ffArgs, { encoding: 'utf8' });
  if (run.error || run.status !== 0) {
    return {
      ok: false,
      code: 'FFMPEG_FAILED',
      message: `ffmpeg frame extraction failed (exit ${run.status ?? 'error'}): ${(run.stderr || run.error?.message || '').slice(0, 320)}`,
    };
  }

  const frameFiles = fs
    .readdirSync(absOutDir)
    .filter((f) => /^frame_\d+\.webp$/i.test(f))
    .sort();

  const baseUrl = String(parsed.baseUrl || '.').replace(/\/+$/, '');
  const manifest = {
    version: 1,
    fps: parsed.fps,
    width: parsed.width,
    frameCount: frameFiles.length,
    frames: frameFiles.map((f) => (baseUrl === '.' ? `./${f}` : `${baseUrl}/${f}`)),
  };

  const manifestPath = path.join(absOutDir, 'frames.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  return {
    ok: true,
    code: 'OK',
    outputDir: absOutDir,
    manifestPath,
    frameCount: frameFiles.length,
    manifest,
    message: `Extracted ${frameFiles.length} WebP frames + manifest -> ${manifestPath}`,
  };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const result = extractScrollFrames(process.argv.slice(2));
  if (!result.ok) {
    console.error(result.message);
    process.exit(1);
  }
  console.log(result.message);
}
