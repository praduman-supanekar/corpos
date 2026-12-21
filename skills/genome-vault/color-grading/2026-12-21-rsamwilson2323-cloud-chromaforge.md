---
vault: color-grading
repo: rsamwilson2323-cloud/chromaforge
stars: 6
ai_score: 8/10
query: css design tokens color system
url: https://github.com/rsamwilson2323-cloud/chromaforge
harvested: 2026-12-21
---
# chromaforge (color-grading · Score 8/10)
> 🎨 Modern Color Palette & Design Token Generator built with React, TypeScript, TanStack Start & Tailwind CSS. Generate accessible color systems, shades, and export-ready design tokens.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# 🎨 ChromaForge

> A modern Color Palette & Design Token Generator built with **TanStack Start**, **React**, **TypeScript**, and **Tailwind CSS**.

Create beautiful, accessible, and production-ready color systems with real-time previews, advanced color conversions, and exportable design tokens.

---

## ✨ Features

- 🎨 Beautiful modern UI
- ⚡ Lightning-fast performance
- 🌈 Generate harmonious color palettes
- 🎯 Multiple color format support
- 📊 Automatic shade generation
- ♿ Accessibility-friendly color ramps
- 📋 One-click copy
- 📦 Export design tokens
- 🎯 Keyboard shortcuts
- 🌙 Responsive modern interface

---

## 🖥️ Tech Stack

- TanStack Start
- TypeScript
- React
- Tailwind CSS

---

## 📦 Installation

Clone the repository

```bash
git clone https://github.com/yourusername/chromaforge.git
```

Go into the project

```bash
cd chromaforge
```

Install dependencies

```bash
npm install
```

Start development server

```bash
npm run dev
```

Open your browser

```
http://localhost:8080
```

---

## 🚀 Quick Start (Windows)

Simply double-click:

```
run.bat
```

It will automatically:

- Install dependencies (first run only)
- Start the development server
- Open your default browser

---

# 🎯 Controls

| Key | Action |
|------|--------|
| Space | Generate Random Palette |
| Ctrl + C | Copy Selected Color |
| Ctrl + D | Duplicate Palette |
| ← → | Navigate Shades |
| Click | Select Shade |
| Hover | Show Quick Actions |

---

# 🌈 Supported Color Formats

| Format | Example |
|---------|---------|
| HEX | `#a855f7` |
| RGB | `rgb(168,85,247)` |
| HSL | `hsl(271,91%,65%)` |
| HSV | `hsv(271,66%,97%)` |
| OKLCH | `oklch(0.60 0.24 303)` |
| OKLab | `oklab(0.60 0.13 -0.16)` |
| LAB | `lab(53 73 -58)` |

---

# 🚀 Main Features

## 🎨 Palette Generator

Generate beautiful color palettes instantly.

- Monochromatic
- Analogous
- Complementary
- Split Complementary
- Triadic
- Tetradic
- Random

---

## 🌈 Shade Generator

Automatically generate

- 50
- 100
- 200
- 300
- 400
- 500
- 600
- 700
- 800
- 900
- 950

for every color.

---

## 🎯 Design Tokens

Export tokens for

- CSS Variables
- Tailwind Config
- JSON
- SCSS
- Figma
- Style Dictionary

---

## 📋 Copy Features

One-click copy

- HEX
- RGB
- HSL
- OKLCH
- CSS Variables
- Token Names

---

## ♿ Accessibility

Built-in accessibility tools

- Contrast Ratio
- WCAG AA
- WCAG AAA
- Readability Score
- Light/Dark Preview

---

## 📱 Responsive Design

Optimized for

- Desktop
- Tablet
- Mobile

---

## 🎯 Use Cases

- Build professional Design Systems
- Create Tailwind Color Scales
- Generate Brand Palettes
- Build UI Libraries
- Design Tokens for Applications
- Portfolio Projects
- Educational Color Science Playground
- UI/UX Design Workflow

---

## 📁 Project Structure

```
src/
 ├── components/
 ├── hooks/
 ├── pages/
 ├── styles/
 ├── utils/
 ├── lib/
 ├── assets/
 └── app.tsx
```

---

## 🚀 Future Improvements

- 🎨 Advanced Token Editor
- ☁️ Cloud Sync
- 👥 Team Collaboration
- 📦 Palette Marketplace
- 🌈 More Color Spaces
- 🎯 Gradient Generator
- 🌙 Theme Studio
- 🔄 Undo / Redo History
- 📱 Better Mobile Experience
- 🎵 UI Sound Effects
- 🤖 AI Palette Suggestions
- 🖼️ Image Color Extraction

---

## 👨‍💻 Author

**Sam Wilson**

AI & Full Stack Developer

Interested in

- Artificial Intelligence
- Machine Learning
- Computer Vision
- Web Development
- UI/UX Design
- 3D Web Graphics

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push your branch
5. Open a Pull Request

---

## 📄 License

Licensed under the MIT License.

You are free to use, modify, and distribute this project.

---

## ⭐ Show Your Support

If you like this project

⭐ Star the repository

🍴 Fork it

🐞 Report Issues

💡 Suggest Features

---

Made with ❤️ using React + TypeScript


## Extracted Code Structure & Patterns

### Source File: `eslint.config.js`
```js
import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", ".output", ".vinxi"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "server-only",
              message:
                "TanStack Start does not use the Next.js `server-only` package. Rename the module to `*.server.ts` or mark it with `@tanstack/react-start/server-only`.",
            },
          ],
        },
      ],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  eslintPluginPrettier,
);

```

### Source File: `src/components/StudioPage.tsx`
```tsx
import { useCallback, useMemo, useState } from "react";

import { Navbar } from "@/components/navbar/Navbar";
import { Header } from "@/components/header/Header";
import { BaseColorPicker } from "@/components/controls/BaseColorPicker";
import { PaletteSettingsPanel } from "@/components/controls/PaletteSettingsPanel";
import { PresetPalettes } from "@/components/controls/PresetPalettes";
import { PaletteGrid } from "@/components/palette/PaletteGrid";
import { PaletteHistory } from "@/components/palette/PaletteHistory";
import { StatisticsPanel } from "@/components/charts/StatisticsPanel";
import { AccessibilityPanel } from "@/components/charts/AccessibilityPanel";
import { ExportPanel } from "@/components/export/ExportPanel";
import { Footer } from "@/components/footer/Footer";
import { ColorDetailsDialog } from "@/components/dialogs/ColorDetailsDialog";
import { ShortcutsDialog } from "@/components/dialogs/ShortcutsDialog";
import { SettingsSheet } from "@/components/dialogs/SettingsSheet";
import { usePalette } from "@/context/palette-context";
import { useClipboard } from "@/hooks/useClipboard";
import { useExport } from "@/hooks/useExport";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { formatColor } from "@/lib/color";
import type { Shade } from "@/types";

/** The ChromaForge studio surface. */
export function StudioPage() {
  const {
    palette,
    format,
    selectedIndex,
    setSelectedIndex,
    randomize,
    duplicatePalette,
    undo,
    redo,
  } = usePalette();
  const { copy } = useClipboard();
  const { exportSvg } = useExport(palette.name, palette.shades);

  const [detailsShade, setDetailsShade] = useState<Shade | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const openDetails = useCallback((shade: Shade) => {
    setDetailsShade(shade);
    setDetailsOpen(true);
  }, []);

  const activeShade = palette.shades[Math.min(selectedIndex, palette.shades.length - 1)];

  const shortcutHandlers = useMemo(
    () => ({
      onRandom: () => randomize(),
      onCopy: () => {
        if (activeShade) void copy(formatColor(activeShade.hex, format), "Color copied");
      },
      onExportSvg: () => exportSvg(),
      onDuplicate: () => duplicatePalette(),
      onUndo: () => undo(),
      onRedo: () => redo(),
      onArrow: (direction: -1 | 1) => {
        setSelectedIndex(
          Math.min(Math.max(selectedIndex + direction, 0), palette.shades.length - 1),
        );
      },
      onEscape: () => {
        setDetailsOpen(false);
        setShortcutsOpen(false);
        setSettingsOpen(false);
      },
    }),
    [
      activeShade,
      copy,
      duplicatePalette,
      exportSvg,
      format,
      palette.shades.length,
      randomize,
      redo,
      selectedIndex,
      setSelectedIndex,
      undo,
    ],
  );

  useKeyboardShortcuts(shortcutHandlers);

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <main>
        <Header />

        <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 pb-16 sm:px-6 lg:px-10">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <div className="space-y-6">
              <BaseColorPicker />
              <PresetPalettes />
              <div className="hidden xl:block">
                <PaletteSettingsPanel />
              </div>
            </div>

            <div className="space-y-6">
              <PaletteGrid onOpenDetails={openDetails} />
              <StatisticsPanel />
              <div className="grid gap-6 lg:grid-cols-2">
                <AccessibilityPanel />
                <PaletteHistory />
              </div>
              <div className="xl:hidden">
                <PaletteSettingsPanel />
              </div>
              <ExportPanel />
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <ColorDetailsDialog shade={detailsShade} open={detailsOpen} onOpenChange={setDetailsOpen} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

```

### Source File: `src/components/charts/AccessibilityPanel.tsx`
```tsx
import { memo, useMemo } from "react";
import { motion } from "motion/react";
import { ShieldCheck } from "lucide-react";

import { usePalette } from "@/context/palette-context";
import { contrast, wcagLevel } from "@/lib/color";
import { cn } from "@/lib/utils";

/** Live accessibility read-out for the currently selected shade. */
export const AccessibilityPanel = memo(function AccessibilityPanel() {
  const { palette, selectedIndex } = usePalette();
  const shade = palette.shades[Math.min(selectedIndex, palette.shades.length - 1)] ?? palette.shades[0];

  const rows = useMemo(() => {
    if (!shade) return [];
    return [
      { label: "White text", fg: "#FFFFFF", bg: shade.hex },
      { label: "Black text", fg: "#000000", bg: shade.hex },
      { label: "On background", fg: shade.hex, bg: "#09090B" },
      { label: "On light surface", fg: shade.hex, bg: "#FFFFFF" },
    ].map((row) => {
      const ratio = contrast(row.fg, row.bg);
      return {
        ...row,
        ratio,
        small: wcagLevel(ratio, false),
        large: wcagLevel(ratio, true),
      };
    });
  }, [shade]);

  if (!shade) return null;

  return (
    <div className="glass rounded-2xl p-5 shadow-soft sm:p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-4 text-primary" aria-hidden />
        <h2 className="text-sm font-semibold tracking-tight">Accessibility</h2>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          shade {shade.step}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {rows.map((row) => (
          <motion.div
            key={row.label}
            layout
            className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-secondary/30 px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/50 text-[11px] font-semibold"
                style={{ backgroundColor: row.bg, color: row.fg }}
              >
                Aa
              </span>
              <span className="truncate text-xs">{row.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                {row.ratio.toFixed(2)}:1
              </span>
              <Badge level={row.small} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 space-y-3 rounded-xl border border-border/60 p-4" style={{ backgroundColor: shade.hex }}>
        <p className="text-lg font-semibold" style={{ color: shade.onColor }}>
          Large text preview
        </p>
        <p className="text-xs leading-relaxed" style={{ color: shade.onColor, opacity: 0.9 }}>
          Small body text rendered on this shade to sanity-check legibility across real UI surfaces.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <span
            className="rounded-lg px-3 py-1.5 text-xs font-medium"
            style={{ backgroundColor: shade.onColor, color: shade.hex }}
          >
            Primary button
          </span>
          <span
            className="rounded-lg border px-3 py-1.5 text-xs font-medium"
            style={{ borderColor: shade.onColor, color: shade.onColor }}
          >
            Secondary
          </span>
        </div>
      </div>
    </div>
  );
});

function Badge({ level }: { level: string }) {
  const pass = level !== "Fail";
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
        pass ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive",
      )}
    >
      {level}
    </span>
  );
}

```
