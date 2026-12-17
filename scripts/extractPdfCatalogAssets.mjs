#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const pdfPath = process.argv[2];
const outDir = process.argv[3] || path.join('output', 'pdf-extracted');

if (!pdfPath || !fs.existsSync(pdfPath)) {
  console.error('Usage: node scripts/extractPdfCatalogAssets.mjs <client-catalog.pdf> [output-dir]');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const imgDir = path.join(outDir, 'images');
fs.mkdirSync(imgDir, { recursive: true });

try {
  execFileSync('pdftotext', ['-layout', pdfPath, path.join(outDir, 'extracted-text.txt')], { stdio: 'inherit' });
  execFileSync('pdfimages', ['-png', pdfPath, path.join(imgDir, 'item')], { stdio: 'inherit' });
} catch (err) {
  console.error('Poppler not installed. Run: pkg install poppler (Termux) OR sudo apt install poppler-utils (Ubuntu)');
  process.exit(1);
}

const imgs = fs.readdirSync(imgDir).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
console.log(JSON.stringify({
  ok: true,
  pdf: path.resolve(pdfPath),
  outDir: path.resolve(outDir),
  textFile: path.resolve(outDir, 'extracted-text.txt'),
  extractedImageCount: imgs.length,
}, null, 2));
