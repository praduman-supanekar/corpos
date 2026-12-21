---
vault: color-grading
repo: WebmonsterC/pimentCSS
stars: 3
ai_score: 8/10
query: css design tokens color system
url: https://github.com/WebmonsterC/pimentCSS
harvested: 2026-12-21
---
# pimentCSS (color-grading · Score 8/10)
> PimentCSS is not another corporate gray kit. It is a web design system born between Martinique, Guadeloupe, and Guyane: semantic tokens, OKLCH palettes, and components tested for WCAG 2.2 AA. Calm interfaces. Bold color.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# PimentCSS

[![npm version](https://img.shields.io/npm/v/pimentcss-design-system.svg)](https://www.npmjs.com/package/pimentcss-design-system)
[![npm downloads](https://img.shields.io/npm/dm/pimentcss-design-system.svg)](https://www.npmjs.com/package/pimentcss-design-system)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/WebmonsterC/pimentCSS/actions/workflows/ci.yml/badge.svg)](https://github.com/WebmonsterC/pimentCSS/actions/workflows/ci.yml)
[![Documentation](https://img.shields.io/badge/docs-piment.webmonster.tech-blue)](https://piment.webmonster.tech/docs)
[![GitHub release](https://img.shields.io/github/v/release/WebmonsterC/pimentCSS)](https://github.com/WebmonsterC/pimentCSS/releases)
[![Context7](https://img.shields.io/badge/Context7-webmonsterc%2Fpimentcss-0070f3)](https://context7.com/webmonsterc/pimentcss)

**Latest:** [v1.0.1](https://github.com/WebmonsterC/pimentCSS/releases/tag/v1.0.1) · [Changelog](CHANGELOG.md) · [npm](https://www.npmjs.com/package/pimentcss-design-system) · [Context7](https://context7.com/webmonsterc/pimentcss)

**PimentCSS** is the accessible design system from [Webmonster.tech](https://www.webmonster.tech), published at [piment.webmonster.tech](https://piment.webmonster.tech) (documentation at [/docs](https://piment.webmonster.tech/docs)). It extends the [Piment-Css](https://github.com/freepiment/Piment-Css) micro-framework with OKLCH tokens, a customizable Sass layer, and ready-to-use component classes.

This project is the result of a collaboration between [Webmonster](https://www.webmonster.tech) and [numera11y](https://www.numera11y.fr).

## Installation

### 1. Ready-to-use CSS (npm)

```bash
npm install pimentcss-design-system
```

```html
<link rel="stylesheet" href="node_modules/pimentcss-design-system/dist/pimentcss.min.css" />
<button type="button" class="btn btn--primary">Submit</button>
```

With a bundler (Vite, webpack, etc.):

```js
import "pimentcss-design-system/dist/pimentcss.min.css";
```

### 2. Custom Sass theme

```scss
// my-theme.scss
@use "pimentcss-design-system" with (
  $font-family-heading: "Inter", system-ui, sans-serif,
  $btn-min-height: 2.75rem,
  $surface-action: #0b5ed7,
  $border-radius-8: 0.375rem,
);
```

```bash
npx sass my-theme.scss dist/my-theme.css
```

### 3. Partial imports (tokens or components only)

```scss
@use "pimentcss-design-system/core";           // tokens, layout, utilities
@use "pimentcss-design-system/components";    // component classes (after core)
```

Canonical CSS tokens: `import "pimentcss-design-system/tokens/colors.css"` (or a `<link>` tag).

### Repository development

```bash
npm install
npm run build:css   # dist/pimentcss.css + .min.css
npm run docs        # http://localhost:5173/ (docs: /docs)
```

## Repository structure

```
scss/
  abstracts/          # !default variables, mixins, palettes (generated)
  tokens/             # :root (OKLCH colors, typography, semantic, a11y)
  components/         # buttons, badges, forms, navigation?
  layout/             # container, 12-column grid
  utilities/          # spacing, flex, display
  core.scss           # tokens + layout + utilities (partial entry)
  components.scss     # all components (partial entry)
  pimentcss.scss      # npm bundle
  custom.example.scss # theme example
tokens/               # canonical colors (OKLCH)
docs-site/            # Astro documentation (source, not in npm)
  src/data/           # nav.json, pages.json
  src/generated/      # palettes-grid.html (from generate:palettes)
  src/lib/*-content.ts
dist-docs/            # `astro build` output (deploy → piment.webmonster.tech)
dist/                 # compiled CSS published to npm
tests/ux/             # Playwright tests (mobile, tablet, desktop)
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for GitHub Pages or Netlify.

**Release notes**: [CHANGELOG.md](CHANGELOG.md) and the doc site page [What's new in v1](https://piment.webmonster.tech/docs/whats-new).

The npm tarball includes only `dist/`, `scss/`, `tokens/`, `styles/palettes.css`, and `README.md` (not the documentation site or doc assets).

## Sass customization (local repo)

```scss
// my-theme.scss
@use "./scss/pimentcss" with (
  $font-family-heading: "Inter", system-ui, sans-serif,
  $btn-min-height: 2.75rem,
  $surface-action: #0b5ed7,
  $border-radius-8: 0.375rem,
);
```

Then: `npx sass my-theme.scss dist/my-theme.css`

**Recolor a palette**: edit `tokens/colors.css`, then:

```bash
npm run generate:palettes
npm run build:css
```

## Light and dark mode

PimentCSS uses **semantic CSS variables** (`--surface-page`, `--text-body`, `--border-default`, etc.) that adapt when you set a color mode on the document root:

```html
<html lang="en" data-theme="light">
  <link rel="stylesheet" href="node_modules/pimentcss-design-system/dist/pimentcss.min.css" />
  <!-- components use semantic tokens automatically -->
</html>
```

- **`data-theme="dark"`** ? full dark semantic overrides (buttons, fields, alerts, cards, ?).
- **No attribute + `prefers-color-scheme: dark`** ? system preference applies when the user has not chosen a mode.
- **`data-theme="light"`** ? forces light mode even if the OS prefers dark.

**Typography:** Zodiak Bold (headings) + Plus Jakarta Sans (body). With licensed files in [`fonts/`](fonts/README.md), run `npm run build:fonts` then `npm run build:css` for self-hosted **woff2**. Otherwise CDN fallbacks (Fontshare + Google Fonts) apply when local files are missing.

**Theme toggle component** (`.theme-toggle`) for headers, sidebars, or settings:

```html
<div class="theme-toggle theme-toggle--compact" role="group" aria-label="Color mode" data-theme-toggle>
  <button type="button" class="theme-toggle__option is-active" data-theme-value="light" aria-pressed="true" aria-label="Light mode">?</button>
  <button type="button" class="theme-toggle__option" data-theme-value="dark" aria-pressed="false" aria-label="Dark mode">?</button>
</div>
```

Wire with a short script: set `document.documentElement.dataset.theme` and optionally persist `localStorage`. See the [theme toggle doc](https://piment.webmonster.tech/docs/theme-toggle) and `docs-site/src/lib/theme.ts` on this site.

Sass: dark tokens are included by default (`$enable-dark-theme: true` in `scss/abstracts/_variables.scss`).

## Components

| Component | Main classes | Docs |
|-----------|--------------|------|
| Buttons | `.btn`, `--primary`, `--outline`, `--transparent` | [Buttons](https://piment.webmonster.tech/docs/buttons) |
| Fields | `.field`, `.input`, labels, textarea | [Input fields](https://piment.webmonster.tech/docs/input-fields) |
| Menu / Dropdown | `.menu`, `.dropdown` | [Menu & dropdown](https://piment.webmonster.tech/docs/menu-dropdown) |
| Checkbox / Radio / Switch | `.checkbox`, `.radio`, `.switch` | [Selection controls](https://piment.webmonster.tech/docs/checkboxes-radios-switch) |
| Alerts, cards, feedback | `.alert`, `.card`, `.modal`, … | [Alerts](https://piment.webmonster.tech/docs/alerts) |
| Layout | `.container`, `.row`, `.col-*` | [Layout](https://piment.webmonster.tech/docs/layout) |
| Theme toggle | `.theme-toggle`, `--compact` | [Theme toggle](https://piment.webmonster.tech/docs/theme-toggle) |
| Accessibility | `.focus-visible`, `.sr-only`, `prefers-reduced-motion` | [A11y guide](https://piment.webmonster.tech/docs/a11y) |

Classes use BEM-style modifiers (`btn--primary`, `field--error`, ?). Override `$prefix` in Sass if you need a namespace.

## Palettes (OKLCH)

| Palette | Alias | Steps |
|---------|-------|-------|
| Primary | Blue | 100?900 + default (500) |
| Accent | Yellow | 100?900 |
| Neutral | Grey | 100?900, 450, white/black |
| Information | Azure | 100?900 |
| Success | Green | 100?900, 650 |
| Warning | Orange | 100?900 |
| Error | Red | 100?900, 450 |

Values in **OKLCH** with hex fallback (`@supports not (color: oklch(...))`).

## npm scripts

| Script | Description |
|--------|-------------|
| `npm run build:css` | Palettes + `dist/pimentcss.css`, `.min.css` |
| `npm run build:css:min` | Alias for `build:css` |
| `prepublishOnly` | Automatic build before `npm publish` |
| `npm run generate:palettes` | `tokens/colors.css` ? `_palettes.generated.scss` |
| `npm run watch:css` | Recompile on every SCSS change |
| `npm run build:docs` | Sync `pages.json`, palette grid, and `docs-site/public/` |
| `npm run docs:preview` | Preview `dist-docs/` locally |
| `npm run build:docs:astro` | Production build → `dist-docs/` |
| `npm run docs` | Astro dev (`http://localhost:5173/`) — [Astro](https://astro.build/) |
| `npm run sync:doc-metadata` | Refresh English leads in `docs-site/src/data/pages.json` |
| `npm run test:e2e` | Playwright UX tests (3 viewports) |
| `npm run test:e2e:heal` | Test loop ? auto-fix ? rebuild ? re-test |
| `npm run test:e2e:mobile` | Mobile viewport (Pixel 5) |
| `npm run test:e2e:tablet` | Tablet viewport (iPad) |
| `npm run test:e2e:desktop` | Desktop viewport |

## UX tests (Playwright)

E2E suite on Astro doc pages, in **mobile**, **tablet**, and **desktop**:

- loads `pimentcss.css`, H1 title, no horizontal scroll;
- touch targets ? 44px (mobile/tablet);
- interactions (buttons, form, checkbox/radio/switch, navigation).

**Auto-fix** enabled by default (`PLAYWRIGHT_AUTO_FIX=1`): log in `.playwright-auto-fix/fixes-log.jsonl`.

```bash
npm run test:e2e
npm run test:e2e:heal
# Disable: $env:PLAYWRIGHT_AUTO_FIX='0'; npm run test:e2e
```

## Accessibility tests (axe / WCAG 2.2 AA)

**axe-core** audit on all Astro doc pages (`dist-docs/`), tags `wcag2aa` / `wcag21aa` / `wcag22aa`. Component previews (`.pdoc-demo__preview`) use the design system surface; the doc shell is checked outside excluded zones.

```bash
npm run build:docs:astro
npm run test:e2e:a11y
```

## Relationship with Piment-Css

| | Piment-Css (upstream) | PimentCSS v1 (this repo) |
|--|----------------------|---------------------------|
| Repository | [freepiment/Piment-Css](https://github.com/freepiment/Piment-Css) | [WebmonsterC/pimentCSS](https://github.com/WebmonsterC/pimentCSS) |
| Role | Lightweight CSS micro-framework | OKLCH tokens, Sass, WCAG 2.2 a11y, docs + tests |
| Docs | [piment.webmonster.tech/docs](https://piment.webmonster.tech/docs) | Astro site (`docs-site/` → `dist-docs/`) |

## Credits

*Piment wasn't built alone.*

Contributors (alphabetical by first name):

- **Cédric Martial** — Design system
- **Ronny Laposte** — Technical contributor
- **Sébastien Jacobin** — Engineer and developer
- **Xavier Simacourbe** — Technical designer

## License

[MIT](LICENSE) — see [LICENSE](https://github.com/WebmonsterC/pimentCSS/blob/main/LICENSE) on GitHub.  
Collaboration [Webmonster.tech](https://www.webmonster.tech) · [numera11y](https://www.numera11y.fr).

## Releases

- **v1.0.0** — [Release notes](https://github.com/WebmonsterC/pimentCSS/releases/tag/v1.0.0) · [CHANGELOG](CHANGELOG.md)
- Publishing guide: [RELEASING.md](RELEASING.md)


## Extracted Code Structure & Patterns

### Source File: `.agents/skills/impeccable/scripts/live-browser-session.js`
```js
/**
 * Browser-side durable session helpers for Impeccable live mode.
 *
 * Kept separate from live-browser.js so recovery state can be tested without
 * booting the full overlay UI. Served before live-browser.js and attached to
 * window.__IMPECCABLE_LIVE_SESSION__.
 */
(function (root) {
  'use strict';

  function createLiveBrowserSessionState({ prefix, storage, idFactory }) {
    if (!prefix) throw new Error('prefix required');
    const store = storage || root.localStorage;
    const makeId = idFactory || function () { return Math.random().toString(16).slice(2, 10); };
    const sessionKey = prefix + '-session';
    const handledKey = sessionKey + '-handled';
    const scrollKey = sessionKey + '-scroll';
    let checkpointRevision = 0;
    const owner = makeId();

    function safeRead(key) {
      try { return store.getItem(key); } catch { return null; }
    }

    function safeWrite(key, value) {
      try { store.setItem(key, value); } catch { /* quota exceeded or private mode */ }
    }

    function safeRemove(key) {
      try { store.removeItem(key); } catch { /* unavailable storage */ }
    }

    function loadSession() {
      try {
        const raw = safeRead(sessionKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Number.isInteger(parsed.checkpointRevision)) {
          checkpointRevision = Math.max(checkpointRevision, parsed.checkpointRevision);
        }
        return parsed;
      } catch { return null; }
    }

    function saveSession(session) {
      if (!session || !session.id) return;
      const payload = {
        ...session,
        checkpointRevision,
      };
      safeWrite(sessionKey, JSON.stringify(payload));
    }

    function clearSession() {
      safeRemove(sessionKey);
    }

    function nextCheckpointRevision() {
      checkpointRevision += 1;
      const existing = loadSession();
      if (existing?.id) saveSession(existing);
      return checkpointRevision;
    }

    function seedCheckpointRevision(value) {
      if (Number.isInteger(value)) checkpointRevision = Math.max(checkpointRevision, value);
      return checkpointRevision;
    }

    function currentCheckpointRevision() {
      return checkpointRevision;
    }

    function markHandled(id) {
      if (!id) return;
      safeWrite(handledKey, id);
    }

    function isHandled(id) {
      return !!id && safeRead(handledKey) === id;
    }

    function clearHandled() {
      safeRemove(handledKey);
    }

    function writeScrollY(y) {
      safeWrite(scrollKey, String(y));
    }

    function readScrollY() {
      const raw = safeRead(scrollKey);
      if (raw == null) return null;
      const n = parseFloat(raw);
      return isFinite(n) ? n : null;
    }

    function clearScrollY() {
      safeRemove(scrollKey);
    }

    return {
      owner,
      sessionKey,
      handledKey,
      scrollKey,
      saveSession,
      loadSession,
      clearSession,
      nextCheckpointRevision,
      seedCheckpointRevision,
      currentCheckpointRevision,
      markHandled,
      isHandled,
      clearHandled,
      writeScrollY,
      readScrollY,
      clearScrollY,
    };
  }

  root.__IMPECCABLE_LIVE_SESSION__ = { createLiveBrowserSessionState };
})(typeof window !== 'undefined' ? window : globalThis);

```

### Source File: `.agents/skills/impeccable/scripts/live-browser.js`
```js
/**
 * Impeccable Live Variant Mode — Browser Script
 *
 * Injected into the user's page via <script src="http://localhost:PORT/live.js">.
 * The server prepends window.__IMPECCABLE_TOKEN__ and window.__IMPECCABLE_PORT__
 * before this code.
 *
 * UI: a single floating bar that morphs between three states —
 * configure (pick action + go), generating (progressive dots), and cycling
 * (prev/next + accept/discard). Feels like Spotlight, not a modal.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  // Guard against double-init. Bun's HTML loader may process the <script> tag
  // and create a bundled copy alongside the external load, or HMR may re-execute.
  // Check BEFORE reading token/port to catch all cases.
  if (window.__IMPECCABLE_LIVE_INIT__) return;
  window.__IMPECCABLE_LIVE_INIT__ = true;

  const TOKEN = window.__IMPECCABLE_TOKEN__;
  const PORT = window.__IMPECCABLE_PORT__;
  if (!TOKEN || !PORT) {
    window.__IMPECCABLE_LIVE_INIT__ = false; // reset so the real load can init
    return;
  }

  // ---------------------------------------------------------------------------
  // Design tokens
  // ---------------------------------------------------------------------------

  // Brand magenta is pinned to the site token (--color-accent in main.css)
  // so Accept / knobs / cycle-dots match the site's accent, not a washed
  // theme-adjusted one.
  const C = {
    brand:     'oklch(60% 0.25 350)',
    brandHov:  'oklch(52% 0.25 350)',
    brandSoft: 'oklch(60% 0.25 350 / 0.15)',
    ink:       'oklch(15% 0.01 350)',
    ash:       'oklch(55% 0 0)',
    paper:     'oklch(98% 0.005 350 / 0.92)',
    paperSolid:'oklch(98% 0.005 350)',
    mist:      'oklch(90% 0.01 350 / 0.6)',
    white:     'oklch(99% 0 0)',
  };
  const FONT = 'system-ui, -apple-system, sans-serif';
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  // z-index: detect overlays use 99999, so our UI must be above them
  const Z = { highlight: 100001, bar: 100005, picker: 100007, toast: 100010 };
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'; // ease-out-quint
  const PREFIX = 'impeccable-live';
  const sessionState = window.__IMPECCABLE_LIVE_SESSION__?.createLiveBrowserSessionState({
    prefix: PREFIX,
    storage: localStorage,
    idFactory: () => crypto.randomUUID().replace(/-/g, '').slice(0, 8),
  });
  if (!sessionState) {
    console.error('[impeccable] live-browser-session.js was not loaded. Live mode cannot start safely.');
    window.__IMPECCABLE_LIVE_INIT__ = false;
    return;
  }
  const HIGHLIGHT_TRANSITION =
    'top 140ms ' + EASE +
    ', left 140ms ' + EASE +
    ', width 140ms ' + EASE +
    ', height 140ms ' + EASE +
    ', opacity 150ms ease';
  const TOOLTIP_TRANSITION =
    'top 140ms ' + EASE + ', left 140ms ' + EASE + ', opacity 150ms ease';

  const SKIP_TAGS = new Set([
    'html', 'head', 'body', 'script', 'style', 'link', 'meta', 'noscript', 'br', 'wbr',
  ]);

  // SVG icons stack above each chip label. All strokes use currentColor so the
  // icon recolors to C.brand when its chip is selected. 20x20 render, 24-viewBox,
  // 1.5 stroke — visually consistent with the Foundation grid on the homepage.
  const ICON_ATTRS = 'width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display:block"';
  const ICONS = {
    impeccable: `<svg ${ICON_ATTRS}><path d="M4 20l4-1L18 9l-3-3L5 16z"/><path d="M14 7l3 3"/></svg>`,
    bolder:     `<svg ${ICON_ATTRS}><rect x="6" y="12" width="4" height="7" rx="0.5"/><rect x="14" y="5" width="4" height="14" rx="0.5"/></svg>`,
    quieter:    `<svg ${ICON_ATTRS}><rect x="6" y="5" width="4" height="14" rx="0.5"/><rect x="14" y="12" width="4" height="7" rx="0.5"/></svg>`,
    distill:    `<svg ${ICON_ATTRS}><path d="M4 5h16l-6 8v7l-4-2v-5z"/></svg>`,
    polish:     `<svg ${ICON_ATTRS}><path d="M15 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M7 13l0.6 1.8 1.8 0.6-1.8 0.6-0.6 1.8-0.6-1.8-1.8-0.6 1.8-0.6z"/></svg>`,
    typeset:    `<svg ${ICON_ATTRS}><path d="M5 6h14" stroke-width="2.6"/><path d="M5 12h9" stroke-width="1.9"/><path d="M5 18h5" stroke-width="1.3"/></svg>`,
    colorize:   `<svg ${ICON_ATTRS}><circle cx="9" cy="10" r="5"/><circle cx="15" cy="10" r="5"/><circle cx="12" cy="15" r="5"/></svg>`,
    layout:     `<svg ${ICON_ATTRS}><rect x="3" y="4" width="8" height="16" rx="0.5"/><rect x="13" y="4" width="8" height="7" rx="0.5"/><rect x="13" y="13" width="8" height="7" rx="0.5"/></svg>`,
    adapt:      `<svg ${ICON_ATTRS}><rect x="2.5" y="5" width="12" height="11" rx="1"/><line x1="2.5" y1="19" x2="14.5" y2="19"/><rect x="16.5" y="8" width="5" height="11" rx="1"/></svg>`,
    animate:    `<svg ${ICON_ATTRS}><path d="M3 18c4-4 6-10 10-10"/><path d="M13 8c3 0 5 5 8 10"/><circle cx="13" cy="8" r="1.6" fill="currentColor" stroke="none"/></svg>`,
    delight:    `<svg ${ICON_ATTRS}><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`,
    overdrive:  `<svg ${ICON_ATTRS}><path d="M13 3L5 13h5l-1 8 9-12h-6z"/></svg>`,
  };

  const ACTIONS = [
    { value: 'impeccable', label: 'Freeform' },
    { value: 'bolder',     label: 'Bolder' },
    { value: 'quieter',    label: 'Quieter' },
    { value: 'distill',    label: 'Distill' },
    { value: 'polish',     label: 'Polish' },
    { value: 'typeset',    label: 'Typeset' },
    { value: 'colorize',   label: 'Colorize' },
    { value: 'layout',     label: 'Layout' },
    { value: 'adapt',      label: 'Adapt' },
    { value: 'animate',    label: 'Animate' },
    { value: 'delight',    label: 'Delight' },
    { value: 'overdrive',  label: 'Overdrive' },
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  let state = 'IDLE';
  let hoveredElement = null;
  let selectedElement = null;
  let currentSessionId = null;
  let expectedVariants = 0;
  let arrivedVariants = 0;
  let visibleVariant = 0;
  let variantObserver = null;
  let hasProjectContext = false;
  let selectedAction = 'impeccable';
  let selectedCount = 3;
  const browserOwner = sessionState.owner;
  let checkpointTimer = null;

  // Scroll lock — holds window.scrollY at a fixed value while the session is
  // active, so HMR DOM patches and variant swaps can't drift the page. See
  // startScrollLock / stopScrollLock below.
  let scrollLockObserver = null;
  let scrollLockTargetY
```

### Source File: `.agents/skills/impeccable/scripts/modern-screenshot.umd.js`
```js
(function(y,v){typeof exports=="object"&&typeof module!="undefined"?v(exports):typeof define=="function"&&define.amd?define(["exports"],v):(y=typeof globalThis!="undefined"?globalThis:y||self,v(y.modernScreenshot={}))})(this,function(y){"use strict";var rr=Object.defineProperty,nr=Object.defineProperties;var or=Object.getOwnPropertyDescriptors;var Z=Object.getOwnPropertySymbols;var xe=Object.prototype.hasOwnProperty,Me=Object.prototype.propertyIsEnumerable;var Oe=Math.pow,Le=(y,v,N)=>v in y?rr(y,v,{enumerable:!0,configurable:!0,writable:!0,value:N}):y[v]=N,D=(y,v)=>{for(var N in v||(v={}))xe.call(v,N)&&Le(y,N,v[N]);if(Z)for(var N of Z(v))Me.call(v,N)&&Le(y,N,v[N]);return y},M=(y,v)=>nr(y,or(v));var je=(y,v)=>{var N={};for(var R in y)xe.call(y,R)&&v.indexOf(R)<0&&(N[R]=y[R]);if(y!=null&&Z)for(var R of Z(y))v.indexOf(R)<0&&Me.call(y,R)&&(N[R]=y[R]);return N};var C=(y,v,N)=>new Promise((R,O)=>{var X=P=>{try{q(N.next(P))}catch(W){O(W)}},j=P=>{try{q(N.throw(P))}catch(W){O(W)}},q=P=>P.done?R(P.value):Promise.resolve(P.value).then(X,j);q((N=N.apply(y,v)).next())});var Be;function v(e,t){return e[13]=1,e[14]=t>>8,e[15]=t&255,e[16]=t>>8,e[17]=t&255,e}const N=112,R=72,O=89,X=115;let j;function q(){const e=new Int32Array(256);for(let t=0;t<256;t++){let r=t;for(let n=0;n<8;n++)r=r&1?3988292384^r>>>1:r>>>1;e[t]=r}return e}function P(e){let t=-1;j||(j=q());for(let r=0;r<e.length;r++)t=j[(t^e[r])&255]^t>>>8;return t^-1}function W(e){const t=e.length-1;for(let r=t;r>=4;r--)if(e[r-4]===9&&e[r-3]===N&&e[r-2]===R&&e[r-1]===O&&e[r]===X)return r-3;return 0}function ae(e,t,r=!1){const n=new Uint8Array(13);t*=39.3701,n[0]=N,n[1]=R,n[2]=O,n[3]=X,n[4]=t>>>24,n[5]=t>>>16,n[6]=t>>>8,n[7]=t&255,n[8]=n[4],n[9]=n[5],n[10]=n[6],n[11]=n[7],n[12]=1;const i=P(n),a=new Uint8Array(4);if(a[0]=i>>>24,a[1]=i>>>16,a[2]=i>>>8,a[3]=i&255,r){const s=W(e);return e.set(n,s),e.set(a,s+13),e}else{const s=new Uint8Array(4);s[0]=0,s[1]=0,s[2]=0,s[3]=9;const o=new Uint8Array(54);return o.set(e,0),o.set(s,33),o.set(n,37),o.set(a,50),o}}const qe="AAlwSFlz",We="AAAJcEhZ",He="AAAACXBI";function Ve(e){let t=e.indexOf(qe);return t===-1&&(t=e.indexOf(We)),t===-1&&(t=e.indexOf(He)),t}const se="[modern-screenshot]",U=typeof window!="undefined",ze=U&&"Worker"in window,ie=U&&"atob"in window,Xe=U&&"btoa"in window,ee=U?(Be=window.navigator)==null?void 0:Be.userAgent:"",le=ee.includes("Chrome"),G=ee.includes("AppleWebKit")&&!le,te=ee.includes("Firefox"),Ge=e=>e&&"__CONTEXT__"in e,Ye=e=>e.constructor.name==="CSSFontFaceRule",Je=e=>e.constructor.name==="CSSImportRule",Ke=e=>e.constructor.name==="CSSLayerBlockRule",I=e=>e.nodeType===1,H=e=>typeof e.className=="object",ce=e=>e.tagName==="image",Qe=e=>e.tagName==="use",V=e=>I(e)&&typeof e.style!="undefined"&&!H(e),Ze=e=>e.nodeType===8,et=e=>e.nodeType===3,$=e=>e.tagName==="IMG",Y=e=>e.tagName==="VIDEO",tt=e=>e.tagName==="CANVAS",rt=e=>e.tagName==="TEXTAREA",nt=e=>e.tagName==="INPUT",ot=e=>e.tagName==="STYLE",at=e=>e.tagName==="SCRIPT",st=e=>e.tagName==="SELECT",it=e=>e.tagName==="SLOT",lt=e=>e.tagName==="IFRAME",ct=(...e)=>console.warn(se,...e);function ut(e){var r;const t=(r=e==null?void 0:e.createElement)==null?void 0:r.call(e,"canvas");return t&&(t.height=t.width=1),!!t&&"toDataURL"in t&&!!t.toDataURL("image/webp").includes("image/webp")}const re=e=>e.startsWith("data:");function ue(e,t){if(e.match(/^[a-z]+:\/\//i))return e;if(U&&e.match(/^\/\//))return window.location.protocol+e;if(e.match(/^[a-z]+:/i)||!U)return e;const r=J().implementation.createHTMLDocument(),n=r.createElement("base"),i=r.createElement("a");return r.head.appendChild(n),r.body.appendChild(i),t&&(n.href=t),i.href=e,i.href}function J(e){var t;return(t=e&&I(e)?e==null?void 0:e.ownerDocument:e)!=null?t:window.document}const K="http://www.w3.org/2000/svg";function fe(e,t,r){const n=J(r).createElementNS(K,"svg");return n.setAttributeNS(null,"width",e.toString()),n.setAttributeNS(null,"height",t.toString()),n.setAttributeNS(null,"viewBox",`0 0 ${e} ${t}`),n}function de(e,t){let r=new XMLSerializer().serializeToString(e);return t&&(r=r.replace(/[\u0000-\u0008\v\f\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu,"")),`data:image/svg+xml;charset=utf-8,${encodeURIComponent(r)}`}function ft(e,t="image/png",r=1){return C(this,null,function*(){try{return yield new Promise((n,i)=>{e.toBlob(a=>{a?n(a):i(new Error("Blob is null"))},t,r)})}catch(n){if(ie)return dt(e.toDataURL(t,r));throw n}})}function dt(e){var o,c;const[t,r]=e.split(","),n=(c=(o=t.match(/data:(.+);/))==null?void 0:o[1])!=null?c:void 0,i=window.atob(r),a=i.length,s=new Uint8Array(a);for(let u=0;u<a;u+=1)s[u]=i.charCodeAt(u);return new Blob([s],{type:n})}function ge(e,t){return new Promise((r,n)=>{const i=new FileReader;i.onload=()=>r(i.result),i.onerror=()=>n(i.error),i.onabort=()=>n(new Error(`Failed read blob to ${t}`)),t==="dataUrl"?i.readAsDataURL(e):t==="arrayBuffer"&&i.readAsArrayBuffer(e)})}const gt=e=>ge(e,"dataUrl"),mt=e=>ge(e,"arrayBuffer");function _(e,t){const r=J(t).createElement("img");return r.decoding="sync",r.loading="eager",r.src=e,r}function L(e,t){return new Promise(r=>{const{timeout:n,ownerDocument:i,onError:a,onWarn:s}=t!=null?t:{},o=typeof e=="string"?_(e,J(i)):e;let c=null,u=null;function l(){r(o),c&&clearTimeout(c),u==null||u()}if(n&&(c=setTimeout(l,n)),Y(o)){const d=o.currentSrc||o.src;if(!d)return o.poster?L(o.poster,t).then(r):l();if(o.readyState>=2)return l();const m=l,f=h=>{s==null||s("Failed video load",d,h),a==null||a(h),l()};u=()=>{o.removeEventListener("loadeddata",m),o.removeEventListener("error",f)},o.addEventListener("loadeddata",m,{once:!0}),o.addEventListener("error",f,{once:!0})}else{const d=ce(o)?o.href.baseVal:o.currentSrc||o.src;if(!d)return l();const m=()=>C(this,null,function*(){if($(o)&&"decode"in o)try{yield o.decode()}catch(h){s==null||s("Failed to decode image, trying to render anyway",o.dataset.originalSrc||d,h)}l()}),f=h=>{s==null||s("Failed image load",o.dataset.originalSrc||d,h),l()};if($(o)&&o.complete)return m();u=()=>{o.removeEventListener("load",m),o.removeEventListener("error",f)},o.addEventListener("load",m,{once:!0}),o.addEventListener("error",f,{once:!0})}})}function me(e,t){return C(this,null,function*(){V(e)&&($(e)||Y(e)?yield L(e,t):yield Promise.all(["img","video"].flatMap(r=>Array.from(e.querySelectorAll(r)).map(n=>L(n,t)))))})}const he=function(){let t=0;const r=()=>`0000${(Math.random()*Oe(36,4)<<0).toString(36)}`.slice(-4);return()=>(t+=1,`u${r()}${t}`)}();function we(e){return e==null?void 0:e.split(",").map(t=>
```
