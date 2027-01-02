---
vault: motion-graphics
repo: ShowravKormokar/capsule
stars: 112
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/ShowravKormokar/capsule
harvested: 2027-01-02
---
# capsule (motion-graphics · Score 8/10)
> This is a clone of the Awwwards-winning "capsule.moyra.co," developed to level up my frontend skills. The goal was to reverse-engineer the site's complex animations and responsive layout using React, Vite, GSAP, and Tailwind CSS. It serves as a portfolio piece to showcase my proficiency in modern web development tools.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# 🏆 Capsule - Awwwards SOTD Clone

![Capsule Showcase](https://raw.githubusercontent.com/ShowravKormokar/capsule/refs/heads/main/frontend/src/assets/showcase-img.png)

> ⚠️ **This website is still under construction. Not fully responsive yet. Try to see in desktop mode (1200px to 1900px width). Thanks🚨☠️**

A faithful React.js clone of the **"awwwards"** ([Awwwards.com](https://www.awwwards.com/sites/capsules-r)) SOTD-winning **"Capsule"** website by Moyra ([capsule.moyra.co](https://capsule.moyra.co)), which won Awwwards Site of the Day. This project was built for learning purposes to master advanced frontend techniques like scroll-triggered animations, smooth page transitions, and responsive design.

## 🚀 Live Demo

[View Live Project](https://showravkormokar.github.io/capsule/)

## ✨ Features

- **Smooth Animations:** Recreated the sophisticated scroll-driven animations from the original site using GSAP.
- **Modern Stack:** Built with a cutting-edge tech stack including React, Vite, and Tailwind CSS.
- **Pixel-Perfect UI:** Focused on replicating the original design's visual appeal and user interface details.
- **Smooth Scrolling:** Lenis-powered smooth scrolling for seamless page navigation.
- **Responsive Layout:** Optimized primarily for desktop screens (1200px–1900px).

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | [React](https://reactjs.org/) | ^19.1.0 |
| Build Tool | [Vite](https://vitejs.dev/) | ^6.3.5 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | ^4.1.8 |
| Routing | [React Router DOM](https://reactrouter.com/) | ^7.6.2 |
| Animations | [GSAP](https://gsap.com/) | ^3.13.0 |
| GSAP React | [@gsap/react](https://github.com/gsap-gsap/react) | ^2.1.2 |
| Smooth Scroll | [Lenis](https://github.com/studio-freight/lenis) | ^1.0.42 |
| Icons | [React Icons](https://react-icons.github.io/react-icons/) | ^5.5.0 |
| Responsive Helpers | [react-responsive](https://github.com/contra/react-responsive) | ^10.0.1 |
| Deployment | [gh-pages](https://github.com/tschaub/gh-pages) | ^6.3.0 |

## 📦 Installation & Setup

To run this project locally, follow these steps:

1. **Clone the repository**
   ```bash
   git clone https://github.com/showravkormokar/capsule.git
   cd capsule
   ```

2. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173` by default.

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Preview the production build**
   ```bash
   npm run preview
   ```

## 📁 Project Structure

```
capsule/
├── frontend/                 # React Vite application
│   ├── public/
│   ├── src/
│   │   ├── assets/           # Images, videos, favicon
│   │   ├── components/       # Reusable UI components
│   │   ├── constants/        # Static data (welcome, feedback, activities)
│   │   ├── layouts/          # Page layout wrappers
│   │   ├── lib/              # Utility libraries (Lenis)
│   │   ├── pages/            # Page components
│   │   ├── Router/           # React Router configuration
│   │   ├── App.jsx
│   │   ├── index.css         # Tailwind CSS base styles
│   │   └── main.jsx          # Entry point
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── LICENSE.md
├── README.md
└── package.json              # Root metadata
```

## 🪧 Notice

To build this website only for study purposes and understanding animation and increase design knowledge.
All rights reserved ([capsule.moyra.co](https://capsule.moyra.co))

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests to improve this clone.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a pull request

## 📄 License

This project is licensed under the MIT License. See the [LICENSE.md](LICENSE.md) file for details.


## Extracted Code Structure & Patterns

### Source File: `frontend/eslint.config.js`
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

### Source File: `frontend/index.html`
```html
<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="./src/assets/favicon.ico" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Closer to Nature—Closer to Yourself</title>
</head>

<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>

</html>
```

### Source File: `frontend/public/preloader-bg.svg`
```svg
<svg width="718" height="263" viewBox="0 0 718 263" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_1_2)">
<rect x="4" width="710" height="255" rx="127.5" fill="white"/>
</g>
<defs>
<filter id="filter0_d_1_2" x="0" y="0" width="718" height="263" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="4"/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1_2"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1_2" result="shape"/>
</filter>
</defs>
</svg>

```
