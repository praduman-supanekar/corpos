---
vault: color-grading
repo: kylesnav/delightful-design-system
stars: 5
ai_score: 8/10
query: css design tokens color system
url: https://github.com/kylesnav/delightful-design-system
harvested: 2026-12-21
---
# delightful-design-system (color-grading · Score 8/10)
> A neo-brutalist design system built on OKLCH color science — tokens, components, and multi-platform themes

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# Delightful

A warm, neo-brutalist design system for editors, terminals, notes, agents, and personal tooling.

[Visit delightful.build](https://delightful.build/) · [Design System](delightful-design-system.html) · [Color](delightful-color.html) · [Motion](delightful-motion.html) · [Animation](delightful-animation.html) · [Issues](https://github.com/kylesnav/delightful-design-system/issues)

![Delightful design system preview](screenshots/Delightful-Light.png)

Delightful is built around OKLCH color, sturdy 2px borders, hard offset shadows, and motion that feels quick without feeling twitchy. This repo is the public `delightful.build` site and the source-of-truth reference for the system. The root URL redirects to the canonical design-system page.

## Explore

| Page | What it is |
|---|---|
| [Root redirect](index.html) | GitHub Pages entrypoint that forwards to the design-system reference. |
| [Design System](delightful-design-system.html) | Canonical reference for tokens, components, interactions, and composition. |
| [Color](delightful-color.html) | OKLCH primitives, semantic roles, component bindings, and palette exploration. |
| [Motion](delightful-motion.html) | CSS motion vocabulary, timing tokens, reduced-motion behavior, and animation patterns. |
| [Animation](delightful-animation.html) | JavaScript springs, particles, FLIP, gestures, and generative animation demos. |
| [Screenshots](screenshots/) | Public visual assets used by the site and ecosystem previews. |
| [Tests](tests/) | Playwright checks for token consistency, interaction behavior, animations, and visual coverage. |

## Ecosystem

Delightful ships across the tools I actually use. This repo is the hub and site source; platform ports now live in standalone repos instead of copied directories here.

| Surface | Repo | What it gives you |
|---|---|---|
| Claude Code | [delightful-claude-plugin](https://github.com/kylesnav/delightful-claude-plugin) | Skills, agents, MCP tools, and design-system context. |
| VS Code | [delightful-vscode](https://github.com/kylesnav/delightful-vscode) | Light and dark editor color themes. |
| Obsidian | [obsidian-delightful](https://github.com/kylesnav/obsidian-delightful) | Community theme with modular CSS source. |
| Ghostty | [delightful-ghostty](https://github.com/kylesnav/delightful-ghostty) | Terminal themes, config, and optional shaders. |
| iTerm2 | [delightful-iterm2](https://github.com/kylesnav/delightful-iterm2) | Generated `.itermcolors` profiles. |
| Starship | [delightful-starship](https://github.com/kylesnav/delightful-starship) | Rainbow powerline prompt theme. |
| Shell | [delightful-shell](https://github.com/kylesnav/delightful-shell) | tmux, zsh, auto-attach, and smart-open utilities. |
| Setup | [claude-setup](https://github.com/kylesnav/claude-setup) | Machine setup orchestration for the full environment. |

## Design Principles

- **OKLCH color**: perceptual color primitives with warm neutrals and bright, controlled accents.
- **Three-tier tokens**: primitives feed semantic tokens, and semantic tokens feed component tokens.
- **Physical depth**: hard zero-blur shadow offsets pair with ambient depth layers.
- **Confident structure**: 2px solid borders are the default, with softer states documented where needed.
- **Motion with respect**: light/dark themes and reduced-motion behavior are first-class parts of the system.

## For Contributors

This is a static site repo. Open the HTML files directly or serve the folder with any local static server.

```sh
npm install
npm test
```

Use `npm run bump <version>` only when cutting a site/design-system release. It updates this repo's root package version and creates a tag. Platform ports release from their own repos.

Detailed operating rules live in [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md).

## License

[MIT](LICENSE)


## Extracted Code Structure & Patterns

### Source File: `delightful-animation.html`
```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Delightful — Animation System</title>
  <meta name="description" content="JS-powered animations: spring physics, particles, generative art, and interactive playgrounds. Part of the Delightful Design System." />
  <meta property="og:title" content="Delightful — Animation System" />
  <meta property="og:description" content="Spring physics, particles, FLIP, gestures, generative art — all vanilla JS, all token-driven." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap" rel="stylesheet" />

  <style>
    /* Cascade layer order — earlier layers have lower priority */
    @layer reset, primitives, semantic, component, utilities;

    /* ==========================================================================
       TIER 1 — PRIMITIVES
       Raw oklch values. Named by scale, no semantic meaning.
       ========================================================================== */
    @layer primitives {
    :root {
      --primitive-neutral-0: oklch(1.00 0.000 0);
      --primitive-neutral-25: oklch(0.988 0.006 70);
      --primitive-neutral-50: oklch(0.980 0.008 70);
      --primitive-neutral-100: oklch(0.960 0.010 70);
      --primitive-neutral-150: oklch(0.940 0.012 70);
      --primitive-neutral-200: oklch(0.920 0.012 70);
      --primitive-neutral-300: oklch(0.860 0.014 70);
      --primitive-neutral-400: oklch(0.750 0.014 70);
      --primitive-neutral-500: oklch(0.600 0.012 70);
      --primitive-neutral-600: oklch(0.480 0.010 70);
      --primitive-neutral-700: oklch(0.350 0.010 70);
      --primitive-neutral-800: oklch(0.250 0.012 60);
      --primitive-neutral-900: oklch(0.180 0.012 60);
      --primitive-neutral-950: oklch(0.140 0.012 60);

      --primitive-pink-100: oklch(0.920 0.060 350);
      --primitive-pink-200: oklch(0.840 0.140 350);
      --primitive-pink-300: oklch(0.720 0.220 350);
      --primitive-pink-400: oklch(0.640 0.270 350);
      --primitive-pink-500: oklch(0.560 0.280 350);

      --primitive-red-100: oklch(0.930 0.050 20);
      --primitive-red-200: oklch(0.850 0.110 20);
      --primitive-red-300: oklch(0.720 0.180 20);
      --primitive-red-400: oklch(0.620 0.220 20);
      --primitive-red-500: oklch(0.540 0.230 20);

      --primitive-gold-100: oklch(0.960 0.050 85);
      --primitive-gold-200: oklch(0.920 0.110 85);
      --primitive-gold-300: oklch(0.870 0.160 85);
      --primitive-gold-400: oklch(0.840 0.175 85);
      --primitive-gold-500: oklch(0.820 0.165 84);

      /* Cyan-blue (tertiary brand — hue 210) */
      --primitive-cyan-100: oklch(0.930 0.038 210);
      --primitive-cyan-200: oklch(0.850 0.085 210);
      --primitive-cyan-300: oklch(0.740 0.125 210);
      --primitive-cyan-400: oklch(0.650 0.148 210);
      --primitive-cyan-500: oklch(0.570 0.155 210);

      /* Green (success/safe semantic — hue 148) */
      --primitive-green-100: oklch(0.930 0.042 148);
      --primitive-green-200: oklch(0.840 0.095 148);
      --primitive-green-300: oklch(0.730 0.145 148);
      --primitive-green-400: oklch(0.630 0.170 148);
      --primitive-green-500: oklch(0.540 0.165 148);

      /* Purple/Violet (hue 300) */
      --primitive-purple-100: oklch(0.940 0.040 300);
      --primitive-purple-200: oklch(0.860 0.080 300);
      --primitive-purple-300: oklch(0.720 0.160 300);
      --primitive-purple-400: oklch(0.640 0.220 300);
      --primitive-purple-500: oklch(0.560 0.260 300);
    }
    } /* end @layer primitives */

    /* ==========================================================================
       TIER 2 — SEMANTIC TOKENS (Light) - V3 NEO-BRUTALIST
       ========================================================================== */
    @layer semantic {
    :root,
    [data-theme="light"] {
      --bg-page: oklch(0.982 0.008 70);
      /* Warm cream from code-editor palette */
      --bg-surface: oklch(0.995 0.004 70);
      --bg-elevated: oklch(1.00 0.00 0);
      --bg-subtle: oklch(0.965 0.012 70);
      --bg-muted: oklch(0.948 0.014 70);

      --text-primary: oklch(0.200 0.015 60);
      --text-secondary: oklch(0.420 0.015 60);
      --text-muted: oklch(0.560 0.012 60);
      --text-on-accent: oklch(1.00 0.000 0);
      --text-on-gold: oklch(0.220 0.020 70);

      --border-default: oklch(0.340 0.025 60);
      --border-strong: oklch(0.250 0.020 60);
      --border-subtle: oklch(0.820 0.015 70);

      /* Vibrant Accents — Warm Palette */
      --accent-primary: oklch(0.640 0.270 350);
      /* Hot pink / fuchsia */
      --accent-primary-hover: oklch(0.580 0.280 350);
      --accent-primary-subtle: oklch(0.955 0.040 350);
      --accent-primary-text: oklch(0.560 0.270 350);

      --accent-danger: oklch(0.620 0.220 20);
      /* Warm red for danger */
      --accent-danger-hover: oklch(0.570 0.230 20);
      --accent-danger-subtle: oklch(0.950 0.040 20);
      --accent-danger-text: oklch(0.570 0.220 20);

      --accent-gold: oklch(0.840 0.175 85);
      /* Bright gold — highlight accent */
      --accent-gold-hover: oklch(0.820 0.165 84);
      --accent-gold-subtle: oklch(0.965 0.060 85);
      --accent-gold-text: oklch(0.560 0.170 85);

      --accent-cyan: oklch(0.650 0.148 210);
      /* Cyan-blue (tertiary brand) */
      --accent-cyan-hover: oklch(0.600 0.150 210);
      --accent-cyan-subtle: oklch(0.945 0.030 210);
      --accent-cyan-text: oklch(0.560 0.148 210);

      --accent-green: oklch(0.630 0.170 148);
      /* Green (success/safe) */
      --accent-green-hover: oklch(0.580 0.165 148);
      --accent-green-subtle: oklch(0.945 0.035 148);
      --accent-green-text: oklch(0.520 0.170 148);

      --accent-purple: oklch(0.640 0.220 300);
      /* Purple/Violet */
      --accent-purple-hover: oklch(0.580 0.230 300);
      --accent-purple-subtle: oklch(0.950 0.035 300);
      --accent-purple-text: oklch(0.560 0.230 300);

      --status-info: var(--accent-primary);
      --status-error: var(--accent-danger);
      --status-warning: var(--accent-gold);
      --status-success: var(--accent-green);

      --focus-ring: var(--accent-primary);
      --overlay-bg: oklch(0.200 0.015 60 / 0.30);
```

### Source File: `delightful-color.html`
```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Delightful — Color System</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap" rel="stylesheet" />

  <style>
    /* Cascade layer order — earlier layers have lower priority */
    @layer reset, primitives, semantic, component, utilities;

    /* ==========================================================================
       TIER 1 — PRIMITIVES
       Raw oklch values. Named by scale, no semantic meaning.
       ========================================================================== */
    @layer primitives {
    :root {
      --primitive-neutral-0: oklch(1.00 0.000 0);
      --primitive-neutral-25: oklch(0.988 0.006 70);
      --primitive-neutral-50: oklch(0.980 0.008 70);
      --primitive-neutral-100: oklch(0.960 0.010 70);
      --primitive-neutral-150: oklch(0.940 0.012 70);
      --primitive-neutral-200: oklch(0.920 0.012 70);
      --primitive-neutral-300: oklch(0.860 0.014 70);
      --primitive-neutral-400: oklch(0.750 0.014 70);
      --primitive-neutral-500: oklch(0.600 0.012 70);
      --primitive-neutral-600: oklch(0.480 0.010 70);
      --primitive-neutral-700: oklch(0.350 0.010 70);
      --primitive-neutral-800: oklch(0.250 0.012 60);
      --primitive-neutral-900: oklch(0.180 0.012 60);
      --primitive-neutral-950: oklch(0.140 0.012 60);

      --primitive-pink-100: oklch(0.920 0.060 350);
      --primitive-pink-200: oklch(0.840 0.140 350);
      --primitive-pink-300: oklch(0.720 0.220 350);
      --primitive-pink-400: oklch(0.640 0.270 350);
      --primitive-pink-500: oklch(0.560 0.280 350);

      --primitive-red-100: oklch(0.930 0.050 20);
      --primitive-red-200: oklch(0.850 0.110 20);
      --primitive-red-300: oklch(0.720 0.180 20);
      --primitive-red-400: oklch(0.620 0.220 20);
      --primitive-red-500: oklch(0.540 0.230 20);

      --primitive-gold-100: oklch(0.960 0.050 85);
      --primitive-gold-200: oklch(0.920 0.110 85);
      --primitive-gold-300: oklch(0.870 0.160 85);
      --primitive-gold-400: oklch(0.840 0.175 85);
      --primitive-gold-500: oklch(0.820 0.165 84);

      /* Cyan-blue (tertiary brand — hue 210) */
      --primitive-cyan-100: oklch(0.930 0.038 210);
      --primitive-cyan-200: oklch(0.850 0.085 210);
      --primitive-cyan-300: oklch(0.740 0.125 210);
      --primitive-cyan-400: oklch(0.650 0.148 210);
      --primitive-cyan-500: oklch(0.570 0.155 210);

      /* Green (success/safe semantic — hue 148) */
      --primitive-green-100: oklch(0.930 0.042 148);
      --primitive-green-200: oklch(0.840 0.095 148);
      --primitive-green-300: oklch(0.730 0.145 148);
      --primitive-green-400: oklch(0.630 0.170 148);
      --primitive-green-500: oklch(0.540 0.165 148);

      /* Purple/Violet (hue 300) */
      --primitive-purple-100: oklch(0.940 0.040 300);
      --primitive-purple-200: oklch(0.860 0.080 300);
      --primitive-purple-300: oklch(0.720 0.160 300);
      --primitive-purple-400: oklch(0.640 0.220 300);
      --primitive-purple-500: oklch(0.560 0.260 300);
    }
    } /* end @layer primitives */

    /* ==========================================================================
       TIER 2 — SEMANTIC TOKENS (Light) - V3 NEO-BRUTALIST
       ========================================================================== */
    @layer semantic {
    :root,
    [data-theme="light"] {
      --bg-page: oklch(0.982 0.008 70);
      /* Warm cream from code-editor palette */
      --bg-surface: oklch(0.995 0.004 70);
      --bg-elevated: oklch(1.00 0.00 0);
      --bg-subtle: oklch(0.965 0.012 70);
      --bg-muted: oklch(0.948 0.014 70);

      --text-primary: oklch(0.200 0.015 60);
      --text-secondary: oklch(0.420 0.015 60);
      --text-muted: oklch(0.560 0.012 60);
      --text-on-accent: oklch(1.00 0.000 0);
      --text-on-gold: oklch(0.220 0.020 70);

      --border-default: oklch(0.340 0.025 60);
      --border-strong: oklch(0.250 0.020 60);
      --border-subtle: oklch(0.820 0.015 70);

      /* Vibrant Accents — Warm Palette */
      --accent-primary: oklch(0.640 0.270 350);
      /* Hot pink / fuchsia */
      --accent-primary-hover: oklch(0.580 0.280 350);
      --accent-primary-subtle: oklch(0.955 0.040 350);
      --accent-primary-text: oklch(0.560 0.270 350);

      --accent-danger: oklch(0.620 0.220 20);
      /* Warm red for danger */
      --accent-danger-hover: oklch(0.570 0.230 20);
      --accent-danger-subtle: oklch(0.950 0.040 20);
      --accent-danger-text: oklch(0.570 0.220 20);

      --accent-gold: oklch(0.840 0.175 85);
      /* Bright gold — highlight accent */
      --accent-gold-hover: oklch(0.820 0.165 84);
      --accent-gold-subtle: oklch(0.965 0.060 85);
      --accent-gold-text: oklch(0.560 0.170 85);

      --accent-cyan: oklch(0.650 0.148 210);
      /* Cyan-blue (tertiary brand) */
      --accent-cyan-hover: oklch(0.600 0.150 210);
      --accent-cyan-subtle: oklch(0.945 0.030 210);
      --accent-cyan-text: oklch(0.560 0.148 210);

      --accent-green: oklch(0.630 0.170 148);
      /* Green (success/safe) */
      --accent-green-hover: oklch(0.580 0.165 148);
      --accent-green-subtle: oklch(0.945 0.035 148);
      --accent-green-text: oklch(0.520 0.170 148);

      --accent-purple: oklch(0.640 0.220 300);
      /* Purple/Violet */
      --accent-purple-hover: oklch(0.580 0.230 300);
      --accent-purple-subtle: oklch(0.950 0.035 300);
      --accent-purple-text: oklch(0.560 0.230 300);

      --status-info: var(--accent-primary);
      --status-error: var(--accent-danger);
      --status-warning: var(--accent-gold);
      --status-success: var(--accent-green);

      --focus-ring: var(--accent-primary);
      --overlay-bg: oklch(0.200 0.015 60 / 0.30);

      /* Neo-Brutalist Layered Shadows — Hard offset + Ambient Depth */
      --shadow-sm: 2px 2px 0 var(--text-primary);
      --shadow-md: 4px 4px 0 var(--text-primary), 0 4px 8px oklch(0 0 0 / 0.08);
      --shadow-lg: 8px 8px 0 var(--text-primary), 0 12px 24px oklch(0 0 0 / 0.12);
      --shadow-pink: 4px 4px 0 var(--accent-primary);
      --shadow-danger: 4px 4px 0 var(--accent-d
```

### Source File: `delightful-design-system.html`
```html
<!DOCTYPE html>
<html lang="en" data-theme="light">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Delightful — Design System</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap"
    rel="stylesheet" />

  <style>
    /* Cascade layer order — earlier layers have lower priority */
    @layer reset, primitives, semantic, component, utilities;

    /* ==========================================================================
       TIER 1 — PRIMITIVES
       Raw oklch values. Named by scale, no semantic meaning.
       ========================================================================== */
    @layer primitives {
    :root {
      --primitive-neutral-0: oklch(1.00 0.000 0);
      --primitive-neutral-25: oklch(0.988 0.006 70);
      --primitive-neutral-50: oklch(0.980 0.008 70);
      --primitive-neutral-100: oklch(0.960 0.010 70);
      --primitive-neutral-150: oklch(0.940 0.012 70);
      --primitive-neutral-200: oklch(0.920 0.012 70);
      --primitive-neutral-300: oklch(0.860 0.014 70);
      --primitive-neutral-400: oklch(0.750 0.014 70);
      --primitive-neutral-500: oklch(0.600 0.012 70);
      --primitive-neutral-600: oklch(0.480 0.010 70);
      --primitive-neutral-700: oklch(0.350 0.010 70);
      --primitive-neutral-800: oklch(0.250 0.012 60);
      --primitive-neutral-900: oklch(0.180 0.012 60);
      --primitive-neutral-950: oklch(0.140 0.012 60);

      --primitive-pink-100: oklch(0.920 0.060 350);
      --primitive-pink-200: oklch(0.840 0.140 350);
      --primitive-pink-300: oklch(0.720 0.220 350);
      --primitive-pink-400: oklch(0.640 0.270 350);
      --primitive-pink-500: oklch(0.560 0.280 350);

      --primitive-red-100: oklch(0.930 0.050 20);
      --primitive-red-200: oklch(0.850 0.110 20);
      --primitive-red-300: oklch(0.720 0.180 20);
      --primitive-red-400: oklch(0.620 0.220 20);
      --primitive-red-500: oklch(0.540 0.230 20);

      --primitive-gold-100: oklch(0.960 0.050 85);
      --primitive-gold-200: oklch(0.920 0.110 85);
      --primitive-gold-300: oklch(0.870 0.160 85);
      --primitive-gold-400: oklch(0.840 0.175 85);
      --primitive-gold-500: oklch(0.820 0.165 84);

      /* Cyan-blue (tertiary brand — hue 210) */
      --primitive-cyan-100: oklch(0.930 0.038 210);
      --primitive-cyan-200: oklch(0.850 0.085 210);
      --primitive-cyan-300: oklch(0.740 0.125 210);
      --primitive-cyan-400: oklch(0.650 0.148 210);
      --primitive-cyan-500: oklch(0.570 0.155 210);

      /* Green (success/safe semantic — hue 148) */
      --primitive-green-100: oklch(0.930 0.042 148);
      --primitive-green-200: oklch(0.840 0.095 148);
      --primitive-green-300: oklch(0.730 0.145 148);
      --primitive-green-400: oklch(0.630 0.170 148);
      --primitive-green-500: oklch(0.540 0.165 148);

      /* Purple/Violet (hue 300) */
      --primitive-purple-100: oklch(0.940 0.040 300);
      --primitive-purple-200: oklch(0.860 0.080 300);
      --primitive-purple-300: oklch(0.720 0.160 300);
      --primitive-purple-400: oklch(0.640 0.220 300);
      --primitive-purple-500: oklch(0.560 0.260 300);
    }
    } /* end @layer primitives */

    /* ==========================================================================
       TIER 2 — SEMANTIC TOKENS (Light) - V3 NEO-BRUTALIST
       ========================================================================== */
    @layer semantic {
    :root,
    [data-theme="light"] {
      --bg-page: oklch(0.982 0.008 70);
      /* Warm cream from code-editor palette */
      --bg-surface: oklch(0.995 0.004 70);
      --bg-elevated: oklch(1.00 0.00 0);
      --bg-subtle: oklch(0.965 0.012 70);
      --bg-muted: oklch(0.948 0.014 70);

      --text-primary: oklch(0.200 0.015 60);
      --text-secondary: oklch(0.420 0.015 60);
      --text-muted: oklch(0.560 0.012 60);
      --text-on-accent: oklch(1.00 0.000 0);
      --text-on-gold: oklch(0.220 0.020 70);

      --border-default: oklch(0.340 0.025 60);
      --border-strong: oklch(0.250 0.020 60);
      --border-subtle: oklch(0.820 0.015 70);

      /* Vibrant Accents — Warm Palette */
      --accent-primary: oklch(0.640 0.270 350);
      /* Hot pink / fuchsia */
      --accent-primary-hover: oklch(0.580 0.280 350);
      --accent-primary-subtle: oklch(0.955 0.040 350);
      --accent-primary-text: oklch(0.560 0.270 350);

      --accent-danger: oklch(0.620 0.220 20);
      /* Warm red for danger */
      --accent-danger-hover: oklch(0.570 0.230 20);
      --accent-danger-subtle: oklch(0.950 0.040 20);
      --accent-danger-text: oklch(0.570 0.220 20);

      --accent-gold: oklch(0.840 0.175 85);
      /* Bright gold — highlight accent */
      --accent-gold-hover: oklch(0.820 0.165 84);
      --accent-gold-subtle: oklch(0.965 0.060 85);
      --accent-gold-text: oklch(0.560 0.170 85);

      --accent-cyan: oklch(0.650 0.148 210);
      /* Cyan-blue (tertiary brand) */
      --accent-cyan-hover: oklch(0.600 0.150 210);
      --accent-cyan-subtle: oklch(0.945 0.030 210);
      --accent-cyan-text: oklch(0.560 0.148 210);

      --accent-green: oklch(0.630 0.170 148);
      /* Green (success/safe) */
      --accent-green-hover: oklch(0.580 0.165 148);
      --accent-green-subtle: oklch(0.945 0.035 148);
      --accent-green-text: oklch(0.520 0.170 148);

      --accent-purple: oklch(0.640 0.220 300);
      /* Purple/Violet */
      --accent-purple-hover: oklch(0.580 0.230 300);
      --accent-purple-subtle: oklch(0.950 0.035 300);
      --accent-purple-text: oklch(0.560 0.230 300);

      --status-info: var(--accent-primary);
      --status-error: var(--accent-danger);
      --status-warning: var(--accent-gold);
      --status-success: var(--accent-green);

      --focus-ring: var(--accent-primary);
      --overlay-bg: oklch(0.200 0.015 60 / 0.30);

      /* Premium Brutalist Layered Shadows — Hard offset + Ambient Depth */
      --shadow-sm: 2px 2px 0 var(--text-primary);
      --shadow-md: 4px 4px 0 var(--text-primary), 0 4px 8px oklch(0 0 0 / 0.08);
      --shadow-lg: 8px 8px 0 var(--text-primary), 0 12px 24px oklch(0 0 0 / 0.12);
      
      /* Accent Glows */
      --shadow-pink: 4px 4px 0 var(--accent-primary), 0
```
