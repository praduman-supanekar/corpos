/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/generateOgImages.js */
import { Buffer } from 'buffer';
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import process from 'process';
import { fileURLToPath, pathToFileURL } from 'url';
import { TOOLS } from '../src/constants/Tools.js';
import { getComponentCatalog } from '../src/utils/catalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public/og');
const BASE_IMAGE = path.join(ROOT, 'scripts/og/base.png');
const TEMPLATE = path.join(ROOT, 'scripts/og/card.html');
const LOGO = path.join(ROOT, 'src/assets/logos/react-bits-logo.svg');
const ANNOUNCEMENT = path.join(ROOT, 'src/components/common/AnnouncementModal/AnnouncementModal.jsx');
const FONT_DIR = path.join(ROOT, 'node_modules/geist/dist/fonts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const WIDTH = 1200;
const HEIGHT = 630;
const JPEG_QUALITY = 86;
const CARD_SCALE = 2;
const RENDER_TIMEOUT_MS = 20000;
const LIVE_WIDTH = 1440;
const LIVE_HEIGHT = 1200;
const LIVE_SCALE = 2;
const LIVE_SETTLE_MS = 2200;
const LIVE_TABS = 3;
const LIVE_INSET = 2;
const IMAGE_WAIT_MS = 8000;
const LIVE_THEME = 'light';
const TOOL_WIDTH = 1440;
const TOOL_HEIGHT = 900;
const TOOL_SETTLE_MS = 6000;
const LIVE_STYLE = [
  'button[aria-label="Refresh animation"], .demo-hint, .background-demo-content, .bgc { display: none !important; }',
  '.demo-container { border: 0 !important; border-radius: 0 !important; }'
].join(' ');

const VIDEO_FIRST = new Set([
  'card-nav',
  'falling-text',
  'ghost-cursor',
  'glow-cursor',
  'image-trail',
  'pixel-trail',
  'staggered-menu',
  'swipe-toast',
  'text-cursor',
  'wake-slider'
]);

const CATEGORY_LINES = {
  backgrounds: 'Free animated background for React/Next.js',
  'text-animations': 'Free text animation for React/Next.js',
  animations: 'Free animation for React/Next.js',
  components: 'Free animated component for React/Next.js',
  micro: 'Free micro-interaction for React/Next.js'
};

const TOOLS_INDEX = {
  id: 'index',
  path: '/tools',
  label: 'Creative tools',
  line: 'Free tools that run in your browser',
  frame: { selector: '.tl-grid', pad: 20 },
  sources: ['src/tools/ToolsIndex.jsx', 'src/pages/ToolsPage.jsx', 'src/css/tools-index.css']
};

const toolCards = () => [
  TOOLS_INDEX,
  ...TOOLS.map(tool => ({
    id: tool.id,
    path: tool.path,
    label: tool.label,
    line: `Free tool for ${tool.tagline.charAt(0).toLowerCase()}${tool.tagline.slice(1)}`,
    frame: { below: '.ln-navbar' },
    sources: [`src/tools/${tool.id}`]
  }))
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg'
};

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser'
];

const parseArgs = argv => {
  const options = { force: false, only: null, out: OUT_DIR, site: null, live: true, debug: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--force') options.force = true;
    else if (arg === '--only') options.only = new Set(argv[++i].split(',').map(value => value.trim()));
    else if (arg === '--out') options.out = path.resolve(argv[++i]);
    else if (arg === '--site') options.site = argv[++i];
    else if (arg === '--no-live') options.live = fals