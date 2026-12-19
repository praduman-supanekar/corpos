/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/generateStudioThumbs.js */
import { Buffer } from 'buffer';
import { createHash } from 'crypto';
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import process from 'process';
import { fileURLToPath } from 'url';
import { DEMO_PAGE_FILL as FILL } from '../src/constants/demoColors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public/assets/studio');
const MANIFEST = path.join(OUT_DIR, 'thumbs.json');
const REGISTRY = path.join(ROOT, 'src/tools/background-studio/backgrounds/index.js');
const LIGHT_PROPS = path.join(ROOT, 'src/constants/backgroundThemeProps.js');
const FRAME_FILES = [
  path.join(ROOT, 'src/constants/demoColors.js'),
  path.join(ROOT, 'src/tools/background-studio/frame/clock.js'),
  path.join(ROOT, 'src/tools/background-studio/frame/main.jsx'),
  path.join(ROOT, 'scripts/generateStudioThumbs.js')
];
const LAYOUT = { width: 960, height: 600 };
const OUTPUT = { width: 480, height: 300 };
const MOMENT = 4.2;
const TABS = 3;
const THEMES = ['dark', 'light'];
const OVERRIDES = { noise: { blendMode: 'normal', opacity: 0.32 } };

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser'
];

const parseArgs = argv => {
  const options = { force: false, only: null, site: null, themes: THEMES };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--force') options.force = true;
    else if (arg === '--mode') {
      const mode = argv[++i];
      if (mode !== 'both' && !THEMES.includes(mode)) throw new Error('Expected --mode dark, light or both.');
      options.themes = mode === 'both' ? THEMES : [mode];
    } else if (arg === '--only') options.only = new Set(argv[++i].split(',').map(value => value.trim()));
    else if (arg === '--site') options.site = argv[++i].replace(/\/$/, '');
  }
  return options;
};

const findChrome = () => {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.startsWith('/')) {
      if (fs.existsSync(candidate)) return candidate;
      continue;
    }
    try {
      return execFileSync('which', [candidate], { encoding: 'utf8' }).trim();
    } catch {
      continue;
    }
  }
  throw new Error('Chrome was not found. Set CHROME_PATH to a Chrome or Chromium binary.');
};

const launchChrome = binary =>
  new Promise((resolve, reject) => {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'react-bits-thumbs-'));
    const chrome = spawn(binary, [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--mute-audio',
      '--force-color-profile=srgb',
      '--enable-unsafe-swiftshader',
      'about:blank'
    ]);
    const cleanup = () => {
      try {
        chrome.kill('SIGKILL');
      } catch {
        return;
      }
    };
    process.once('exit', cleanup);
    const timer = setTimeout(() => reject(new Error('Chrome did not start in time.')), 15000);
    let output = '';
    chrome.stderr.on('data', chunk => {
      output += chunk;
      const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(output);
      if (match) {
        clearTimeout(timer);
        resolve({
          endpoint: new URL(match[1]),
          close: () =>
            new Promise(done => {
 