---
vault: motion-graphics
repo: tafsirulislamapon/Gta6GASP
stars: 7
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/tafsirulislamapon/Gta6GASP
harvested: 2027-01-02
---
# Gta6GASP (motion-graphics · Score 8/10)
> GTA VI Website recreation project — a stunning, interactive landing page built with React, Tailwind CSS, and GSAP. Experience smooth, cinematic scroll-driven animations powered by GSAP’s ScrollTrigger, including pinned sections, parallax effects, scroll-synced video playback, and dynamic text reveals. 

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
GTA VI Website with GSAP, React & Tailwind CSS
Welcome to the GTA VI Website recreation project — a stunning, interactive landing page built with React, Tailwind CSS, and GSAP. Experience smooth, cinematic scroll-driven animations powered by GSAP’s ScrollTrigger, including pinned sections, parallax effects, scroll-synced video playback, and dynamic text reveals. This modern and fully responsive site brings the high-impact motion design of GTA VI to the web, delivering an immersive user experience.

Features
SplitText Animations: Eye-catching text reveals for bold intros and section highlights.

ScrollTrigger Effects: Control animations seamlessly with scroll position.

Parallax Scrolling: Add depth and dimension for engaging scrolling.

Pinned Sections: Lock content on screen while animating for maximum impact.

Scroll-Synced Video Playback: Create cinematic storytelling synced to user scroll.

Responsive Design: Perfectly adapts to all screen sizes and devices.

And much more!

Tech Stack
React for building modular and interactive UI components.

Tailwind CSS for utility-first styling and quick customization.

GSAP (GreenSock Animation Platform) for powerful and smooth animations.

Vite as a fast build tool and dev server for instant feedback.



## Extracted Code Structure & Patterns

### Source File: `constants/index.js`
```js
import { useMediaQuery } from "react-responsive";

export const useMaskSettings = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });

  if (isMobile) {
    return {
      initialMaskPos: "50% -1500vh",
      initialMaskSize: "3100% 3100%",
      maskPos: "50% 7vh",
      maskSize: "50% 50%",
    };
  }

  if (isTablet) {
    return {
      initialMaskPos: "50% -1700vh",
      initialMaskSize: "3500% 3500%",
      maskPos: "50% 17vh",
      maskSize: "30% 30%",
    };
  }

  return {
    initialMaskPos: "50% 22%",
    initialMaskSize: "3500% 3500%",
    maskPos: "50% 22%",
    maskSize: "20% 20%",
  };
};
```

### Source File: `eslint.config.js`
```js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
]

```

### Source File: `index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="./public/images/logo.webp" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Grand Theft Auto VI</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```
