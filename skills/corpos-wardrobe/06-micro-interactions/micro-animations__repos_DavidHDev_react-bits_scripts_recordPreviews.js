/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/recordPreviews.js */
import { Buffer } from 'buffer';
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import process from 'process';
import { fileURLToPath } from 'url';
import { componentMetadata } from '../src/constants/Information.js';
import { DEMO_PAGE_FILL } from '../src/constants/demoColors.js';
import { pageScript } from './previews/page.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPECS = path.join(ROOT, 'scripts/previews/choreography.json');
const ANNOUNCEMENT = path.join(ROOT, 'src/components/common/AnnouncementModal/AnnouncementModal.jsx');
const ROUTES = path.join(ROOT, 'src/constants/Components.js');
const VIDEO_DIR = path.join(ROOT, 'public/assets/video');
const ASPECT = 1.6;
const OUT_WIDTH = 960;
const OUT_HEIGHT = 600;
const SCALE = 2;
const VIEW_WIDTH = 1680;
const VIEW_HEIGHT = 1200;
const CROSSFADE = 0.5;
const DIP = 0.35;
const FADE_IN = 0.2;
const GLIDE = 0.45;
const MAX_ZOOM = 2.6;
const BUDGET = 90;
const AMBIENT_BUDGET = 70;
const FINAL_WIDTH = 800;
const FINAL_HEIGHT = 500;
const PROBE_RATIO = 0.7;
const CALL_TIMEOUT = 60000;
const AUTO_SCALE = 3.2;
const BACKDROP = Object.fromEntries(
  Object.entries(DEMO_PAGE_FILL).map(([theme, hex]) => [theme, Buffer.from(hex.slice(1), 'hex')])
);
const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser'
];
const LOCK_CSS = 'html, body { overflow: hidden !important; }';
const SCROLL_CSS = 'html, body { scroll-behavior: auto !important; }';
const HIDE_CSS = [
  '.demo-container button[aria-label="Refresh animation"], .background-demo-content, .bgc, .demo-scroll-hint { display: none !important; }',
  '.demo-container { border: 0 !important; border-radius: 0 !important; box-shadow: none !important; }',
  '.demo-container::after, .demo-container::before { display: none !important; }',
  '.ln-navbar { visibility: hidden !important; }',
  '.right-panel, .pro-mobile-bar { display: none !important; }',
  '[data-sonner-toaster], .sidebar-hover-preview { display: none !important; }'
].join(' ');
const DEFAULTS = {
  Backgrounds: { duration: 6, loop: 'crossfade', frame: 'full', cursor: 'none' },
  other: { duration: 5, loop: 'replay', frame: 'auto', cursor: 'auto' }
};
const KEYS = {
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Enter: 13,
  Escape: 27,
  Tab: 9,
  Backspace: 8,
  Home: 36,
  End: 35,
  PageUp: 33,
  PageDown: 34,
  ' ': 32,
  Space: 32
};

const parseArgs = argv => {
  const options = {
    only: null,
    category: null,
    modes: ['dark', 'light'],
    site: null,
    workers: 3,
    out: VIDEO_DIR,
    masters: path.join(os.tmpdir(), 'react-bits-preview-masters'),
    fps: 60,
    force: false,
    keep: false,
    encode: true,
    reencode: false,
    mp4Only: false,
    postersOnly: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--only') options.only = new Set(argv[++i].split(',').map(value => value.trim()));
    else if (arg === '--category') options.category = new Set(argv[++i].split(',').map(value => value.trim()));
    else if (arg === '--mode') options.modes = argv[++i] === 'both' ? ['dark', 'light'] : [argv[i]];
    else if (arg === '--site') options.site = argv[++i].replace(/\/$/, '');
    else if (arg === '--workers') options.workers = Math.max(1, Number(argv[++i]) || 1);
    else if (arg === '--out') options.out