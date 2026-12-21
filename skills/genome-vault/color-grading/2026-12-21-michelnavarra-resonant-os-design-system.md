---
vault: color-grading
repo: michelnavarra/resonant-os-design-system
stars: 3
ai_score: 8/10
query: css design tokens color system
url: https://github.com/michelnavarra/resonant-os-design-system
harvested: 2026-12-21
---
# resonant-os-design-system (color-grading · Score 8/10)
> ROSI — Resonant OS Interface Design Tokens. W3C spec color tokens, CSS custom properties, and visual design system guide for the ResonantOS community.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# ROSI — Resonant OS Interface Design System

> Public design system for the [ResonantOS](https://github.com/ResonantOS) community.
> Built from the real Browser extension UI, extracted into atomic tokens, and shipped as a living system.

## Quick Start

```css
@import url('./tokens/tokens.css');

.my-card {
  background-color: var(--rosi-color-surface-raised);
  border: 1px solid var(--rosi-color-border-default);
  color: var(--rosi-color-text-primary);
}
```

## Structure

```
├── tokens/                  ← Source of truth
│   ├── tokens.json          W3C Design Tokens spec (60 tokens)
│   ├── tokens.css           CSS custom properties (--rosi-color-*)
│   ├── color-palette-v0.2.md  Current palette documentation
│   └── color-palette-v0.1.md  Archived (Phosphor Green era)
├── guide/                   ← Visual documentation
│   └── rosi-color-design-system-guide.html
├── reference/               ← Source material from Browser extension
│   ├── browser-live.css     Live CSS from ResonantOS Browser module
│   ├── base-styles.css      Base CSS variables from the app shell
│   ├── shell-styles.css     App shell layout styles
│   ├── ADR-017-resonant-browser-addon.md  Architecture decision
│   ├── UX-001-resonantos-app-shell.md     UX specification
│   └── screenshots/         UI reference screenshots
├── components/              ← Phase 1 (coming soon)
│   ├── atoms/
│   ├── molecules/
│   └── organisms/
├── dashboard/               ← Phase 2 (self-updating status)
├── .github/workflows/       ← CI/CD (token-sync, visual-regression)
└── ROADMAP.md               ← Full project roadmap
```

## Token System

**v0.2 — 60 tokens across 12 categories:**

| Category | Tokens | Description |
|----------|--------|-------------|
| Surfaces | 5 | Depth layers `#1A1E21` → `#323940` |
| Borders | 3 | default, subtle, strong |
| Text | 4 | primary, secondary, tertiary, inverse |
| Accent | 4 | Muted sage green family |
| Semantic | 6 | success, warning, error (fg + bg) |
| Chrome | 4 | Tab bar, active tab, toolbar |
| Typography | 9 | Family, sizes, weights, line-height |
| Spacing | 8 | 2px → 64px scale |
| Radius | 4 | 4/8/12/16px |
| Elevation | 4 | Shadow levels |
| Motion | 4 | Duration tokens |
| Z-Index | 7 | Layer stacking |

## Design Principles

1. **The token layer is the contract.** No raw values in components.
2. **Dark only.** No light theme for ROSI.
3. **One accent.** Sage green `#8AB4A0`. No violet, no phosphor.
4. **Tonal layering, no shadows.** Surfaces differentiate by lightness.
5. **system-ui first.** Inter for display only.
6. **Source of truth = the real Browser UI.** Not a concept, not a mockup.

## Credits

- **Michel Navarra** — Lead Designer
- **Maestro / Luma** — Orchestration and visual guide
- **Sokar** — Design architecture
- **Nstudio** — Build system

## License

MIT

---

*Part of the [ResonantOS](https://github.com/ResonantOS) project.*


## Extracted Code Structure & Patterns

### Source File: `guide/rosi-design-system.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ROSI Design System — ResonantOS Browser · 5-Direction Comparison</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

/* ── Base ── */
/* Defaults: Direction A (Coherent Verdant). Other directions override via :root[data-palette]. */
:root {
  /* ROSI v0.3 — ResonantOS Browser Tokens, Direction A default */
  --surface-deepest: #0F1411;
  --surface-deep: #0B100E;
  --surface-raised: rgba(20, 28, 24, 0.72);
  --surface-overlay: rgba(28, 36, 31, 0.94);
  --surface-hover: rgba(255, 255, 255, 0.055);
  --border-subtle: rgba(63, 178, 134, 0.14);
  --border-strong: rgba(63, 178, 134, 0.40);
  --text-primary: #EAF1EC;
  --text-secondary: #A3B1A8;
  --text-tertiary: #6E7C73;
  --text-on-accent: #06110D;
  --accent: #3FB286;
  --accent-strong: #2DA176;
  --accent-muted: rgba(63, 178, 134, 0.12);
  --accent-hover: #5DCE9F;
  --status-success: #3FB286;
  --status-running: #3FB286;
  --status-info: #5BA3C7;
  --status-warning: #E5A84B;
  --status-error: #E06C75;
  --chrome-tab-bg: #161B17;
  --chrome-tab-active: #0F1411;
  --chrome-toolbar: #161B17;
  --chrome-icon: #A3B1A8;
}
/* ── Direction B: Lean Implementation (current dev team phosphor) ── */
:root[data-palette="b"] {
  --surface-deepest: #070a08;
  --surface-deep: #050706;
  --surface-raised: rgba(17, 22, 19, 0.86);
  --surface-overlay: rgba(22, 28, 24, 0.94);
  --surface-hover: rgba(255, 255, 255, 0.045);
  --border-subtle: rgba(148, 255, 198, 0.13);
  --border-strong: rgba(36, 209, 143, 0.46);
  --text-primary: #EEF7F0;
  --text-secondary: #909D95;
  --text-tertiary: #5C6960;
  --text-on-accent: #06110D;
  --accent: #24D18F;
  --accent-strong: #18BD7D;
  --accent-muted: rgba(36, 209, 143, 0.12);
  --accent-hover: #2DE89D;
  --status-success: #24D18F;
  --status-running: #24D18F;
  --status-info: #5BA3C7;
  --status-warning: #E5A84B;
  --status-error: #E06C75;
  --chrome-tab-bg: #0B100D;
  --chrome-tab-active: #070A08;
  --chrome-toolbar: #0B100D;
  --chrome-icon: #909D95;
}
/* ── Direction C: Lean Documentation (v0.2 sage on blue-gray) ── */
:root[data-palette="c"] {
  --surface-deepest: #1A1E21;
  --surface-deep: #1E2327;
  --surface-raised: #262B30;
  --surface-overlay: #2A3038;
  --surface-hover: #323940;
  --border-subtle: #363D44;
  --border-strong: #4A5259;
  --text-primary: #E8EAED;
  --text-secondary: #9AA0A6;
  --text-tertiary: #6B7280;
  --text-on-accent: #1A1E21;
  --accent: #8AB4A0;
  --accent-strong: #6BC49F;
  --accent-muted: #3D5A4D;
  --accent-hover: #7ECFAA;
  --status-success: #6BC49F;
  --status-running: #6BC49F;
  --status-info: #8AB4A0;
  --status-warning: #F0B429;
  --status-error: #EF4444;
  --chrome-tab-bg: #292D32;
  --chrome-tab-active: #1E2327;
  --chrome-toolbar: #1E2327;
  --chrome-icon: #9AA0A6;
}
/* ── Direction D: Mint Cyan (cool departure) — STUB ── */
/* Accent and base only. Full surface/text/status tokens pending v3 doc update. */
:root[data-palette="d"] {
  --surface-deepest: #0E1416;
  --accent: #4DC9C9;
  --accent-strong: #2DA8A8;
  --accent-muted: rgba(77, 201, 201, 0.12);
  --accent-hover: #6CDCDC;
  --status-success: #4DC9C9;
  --status-running: #4DC9C9;
}
/* ── Direction E: Warm Amber (warm departure) — STUB ── */
/* Accent and base only. Full surface/text/status tokens pending v3 doc update. */
:root[data-palette="e"] {
  --surface-deepest: #14110C;
  --accent: #E0A659;
  --accent-strong: #B5833A;
  --accent-muted: rgba(224, 166, 89, 0.14);
  --accent-hover: #EFB873;
  --status-success: #E0A659;
  --status-running: #E0A659;
}

:root {
  /* Spacing */
  --sp-1: 2px;
  --sp-2: 4px;
  --sp-3: 8px;
  --sp-4: 12px;
  --sp-5: 16px;
  --sp-6: 24px;
  --sp-7: 32px;
  --sp-8: 48px;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Elevation */
  --shadow-none: none;
  --shadow-panel: 0 0 20px rgba(0,0,0,0.3);
  --shadow-card: 0 1px 3px rgba(0,0,0,0.15);
  --shadow-dropdown: 0 4px 12px rgba(0,0,0,0.25);

  /* Guide chrome — tracks the active palette's surface ramp */
  --guide-bg: var(--surface-deepest);
  --guide-surface: var(--surface-raised);
  --guide-surface-hover: var(--surface-hover);

  /* Layout */
  --sidebar-w: 16rem;
  --header-h: 3.5rem;
  --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-sans);
  background: var(--guide-bg);
  color: var(--text-primary);
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: var(--guide-bg); }
::-webkit-scrollbar-thumb { background: var(--border-subtle); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--border-strong); }

/* ── Palette switcher (header) ── */
.palette-switch {
  display: flex; gap: 0.25rem; align-items: center;
  background: var(--guide-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 9999px;
  padding: 0.2rem;
}
.palette-switch-label {
  font-size: 0.625rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--text-tertiary);
  padding: 0 0.5rem 0 0.625rem;
  font-family: var(--font-sans);
}
.palette-pill {
  appearance: none; background: transparent;
  border: none; cursor: pointer;
  font-family: var(--font-sans);
  font-size: 0.6875rem; font-weight: 600;
  color: var(--text-secondary);
  padding: 0.3rem 0.625rem;
  border-radius: 9999px;
  display: inline-flex; align-items: center; gap: 0.4rem;
  transition: all 0.12s ease;
  letter-spacing: 0.01em;
}
.palette-pill:hover {
  color: var(--text-primary);
  background: var(--surface-hover);
}
.palette-pill[aria-pressed="true"] {
  background: var(--accent);
  color: var(--text-on-accent);
}
.palette-pill.is-stub .pill-name::after {
  content: ' *';
  font-weight: 400;
  opacity: 0.7;
}
.palette-pill.is-stub[aria-pressed="true"] {
  background: var(--accent);
  color: var(--text-on-accent);
  position: relative;
}
.palette-pill.is-stub[aria-pressed="true"]::before {
  content: 'STUB';
  position: absolute;
  top: -6px; right: -6px;
  font-size: 0.5rem; font-weight
```

### Source File: `reference/base-styles.css`
```css
@import url("https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800&family=JetBrains+Mono:wght@400;500;600&display=swap");

:root {
  color-scheme: dark;
  font-family: "DM Sans", system-ui, sans-serif;
  --bg-primary: #151413;
  --bg-secondary: #201d1a;
  --bg-tertiary: #29241f;
  --bg-elevated: rgba(255, 248, 236, 0.04);
  --text-primary: #e8e3d8;
  --text-secondary: #c4baa8;
  --text-muted: #8a8070;
  --accent: #10b981;
  --accent-hover: #059669;
  --accent-muted: rgba(16, 185, 129, 0.15);
  --secondary: #d97706;
  --secondary-muted: rgba(217, 119, 6, 0.15);
  --info: #60a5fa;
  --warning: #fbbf24;
  --danger: #f87171;
  --border: rgba(138, 128, 112, 0.18);
  --shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
  --radius: 18px;
}

* {
  box-sizing: border-box;
}

html,
#root {
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: hidden;
}

body {
  margin: 0;
  min-width: 0;
  height: 100vh;
  color: var(--text-primary);
  overflow: hidden;
  background:
    radial-gradient(circle at 14% 12%, rgba(16, 185, 129, 0.1), transparent 24rem),
    radial-gradient(circle at 84% 8%, rgba(217, 119, 6, 0.1), transparent 22rem),
    linear-gradient(160deg, #13110f 0%, #181411 42%, #0f0d0b 100%);
}

body,
button,
input,
select,
textarea {
  line-height: 1.45;
}

:where(h1, h2, h3, h4, p, li, strong, span, small, label, button, input, select, textarea, summary, td, th) {
  min-width: 0;
}

:where(p, li, input, textarea, summary, td, th) {
  overflow-wrap: anywhere;
}

button,
input,
select {
  font: inherit;
}

button,
input,
select {
  border-radius: 12px;
}

button {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

input,
select {
  width: 100%;
  border: 1px solid var(--border);
  background: rgba(255, 248, 236, 0.04);
  color: var(--text-primary);
  padding: 0.8rem 0.9rem;
}


```

### Source File: `reference/browser-live.css`
```css
/* Intent citation: docs/architecture/ADR-017-resonant-browser-addon.md */
/* UX citation: docs/product/UX-001-resonantos-app-shell.md */

.content-grid.browser-active {
  height: 100%;
  min-height: 0;
  overflow: hidden;
  padding-right: 0;
  align-content: stretch;
  grid-auto-rows: minmax(0, 1fr);
}

.browser-workspace {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(138, 128, 112, 0.18);
  border-radius: 24px;
  background: #101112;
}

.browser-gate,
.browser-live-session {
  min-width: 0;
  min-height: 0;
  border: 0;
  background: #101112;
}

.browser-gate {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
}

.browser-gate h4 {
  margin: 0.2rem 0 0;
  letter-spacing: -0.04em;
}

.browser-gate p {
  margin: 0.35rem 0 0;
  color: var(--text-secondary);
  font-size: 0.82rem;
  line-height: 1.45;
}

.browser-live-session {
  display: grid;
  grid-template-rows: auto auto auto auto minmax(0, 1fr);
  overflow: hidden;
}

.browser-menu-bar {
  display: flex;
  align-items: center;
  gap: clamp(0.45rem, 1.5vw, 1.2rem);
  min-width: 0;
  min-height: 34px;
  padding: 0 0.72rem;
  border-bottom: 1px solid rgba(255, 248, 236, 0.08);
  background: #050606;
  color: rgba(255, 248, 236, 0.88);
  overflow-x: auto;
  scrollbar-width: none;
  position: relative;
  z-index: 4;
}

.browser-menu-bar::-webkit-scrollbar {
  display: none;
}

.browser-menu-bar strong {
  flex: 0 0 auto;
  color: #f9fafb;
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.browser-menu-item {
  position: relative;
  flex: 0 0 auto;
}

.browser-menu-bar button {
  flex: 0 0 auto;
  min-height: 28px;
  padding: 0 0.1rem;
  border: 0;
  border-radius: 8px;
  color: rgba(255, 248, 236, 0.82);
  background: transparent;
  font-size: 0.76rem;
}

.browser-menu-bar button:hover {
  color: #ffffff;
  background: rgba(255, 248, 236, 0.08);
}

.browser-menu-popover {
  position: fixed;
  top: 34px;
  z-index: 20;
  display: grid;
  min-width: 13rem;
  padding: 0.38rem;
  border: 1px solid rgba(255, 248, 236, 0.14);
  border-radius: 12px;
  background: rgba(22, 23, 24, 0.98);
  box-shadow: 0 22px 70px rgba(0, 0, 0, 0.42);
}

.browser-menu-popover button {
  justify-content: start;
  min-height: 30px;
  padding: 0 0.55rem;
  color: rgba(255, 248, 236, 0.86);
  text-align: left;
  font-size: 0.74rem;
}

.browser-menu-popover button:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.browser-menu-status {
  min-width: 0;
  margin-left: auto;
  overflow: hidden;
  color: rgba(94, 234, 212, 0.82);
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.browser-menu-status-error {
  color: #fca5a5;
}

.browser-tab-strip {
  display: flex;
  align-items: end;
  gap: 0.42rem;
  min-width: 0;
  padding: 0.45rem 0.58rem 0;
  border-bottom: 1px solid rgba(255, 248, 236, 0.08);
  background: linear-gradient(180deg, #1f2022, #151617);
}

.browser-tab {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.35rem;
  width: min(18rem, 32%);
  min-width: 7rem;
  min-height: 38px;
  padding: 0 0.2rem 0 0.62rem;
  border: 1px solid rgba(255, 248, 236, 0.08);
  border-bottom: 0;
  border-radius: 14px 14px 0 0;
  background: rgba(255, 248, 236, 0.075);
}

.browser-tab.active {
  background: #303133;
}

.browser-tab button {
  min-width: 0;
  min-height: 28px;
  padding: 0;
  border: 0;
  color: rgba(255, 248, 236, 0.8);
  background: transparent;
  font-size: 0.78rem;
}

.browser-tab button:first-child {
  justify-content: start;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.browser-tab button:last-child {
  width: 28px;
  border-radius: 999px;
  color: rgba(255, 248, 236, 0.52);
}

.browser-tab button:last-child:hover {
  color: var(--text-primary);
  background: rgba(255, 248, 236, 0.08);
}

.browser-toolbar {
  display: grid;
  grid-template-columns: auto minmax(14rem, 1fr) auto;
  gap: 0.62rem;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0.5rem 0.7rem;
  border-bottom: 1px solid rgba(255, 248, 236, 0.08);
  background: #303133;
}

.browser-nav-cluster {
  display: flex;
  align-items: center;
  gap: 0.34rem;
  min-width: 0;
}

.browser-nav-cluster-right {
  justify-content: end;
  overflow-x: auto;
  scrollbar-width: none;
}

.browser-nav-cluster-right::-webkit-scrollbar {
  display: none;
}

.browser-icon-button {
  display: inline-grid;
  place-items: center;
  min-width: 38px;
  min-height: 38px;
  padding: 0 0.45rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 248, 236, 0.1);
  color: rgba(255, 248, 236, 0.76);
  background: rgba(255, 248, 236, 0.06);
  font-size: 1.15rem;
  line-height: 1;
}

.browser-icon-button:hover:not(:disabled) {
  color: var(--text-primary);
  background: rgba(255, 248, 236, 0.12);
}

.browser-icon-button:disabled {
  cursor: not-allowed;
  opacity: 0.34;
}

.browser-go-button {
  color: #062016;
  border-color: rgba(92, 211, 151, 0.64);
  background: var(--accent);
}

.browser-ai-mode-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 0.86rem;
  border-radius: 999px;
  border: 1px solid rgba(96, 165, 250, 0.72);
  color: #bfdbfe;
  background: rgba(14, 116, 144, 0.44);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.browser-ai-mode-pill:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.browser-extension-button {
  color: #d9f99d;
  border-color: rgba(255, 248, 236, 0.14);
  background: rgba(255, 248, 236, 0.08);
  font-size: 0.76rem;
  font-weight: 800;
}

.browser-toolbar input {
  width: 100%;
  min-width: 0;
  min-height: 42px;
  border-radius: 999px;
  border: 1px solid rgba(255, 248, 236, 0.14);
  background: rgba(5, 7, 8, 0.36);
  color: var(--text-primary);
  padding: 0 1rem;
  text-align: center;
  font-size: 0.9rem;
}

.browser-toolbar input:focus {
  border-color: rgba(96, 165, 250, 0.8);
  outline: 3px solid rgba(96, 165, 250, 0.2);
}

.browser-bookmarks-bar {
  display: flex;
  align-items: center;
  gap: 0.48rem;
  min-width: 0;
  min-height: 34px;
  padding: 0 0.72rem;
  border-bottom: 1px solid rgba(255, 248, 236, 0.08);
  background: #202123;
  overflow-x: auto;
  scrollbar-width: none;
}

.browser-bookmarks-bar::-webkit-scrollbar {
  display
```
