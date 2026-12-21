---
vault: color-grading
repo: incluud/color-contrast-checker
stars: 28
ai_score: 8/10
query: css design tokens color system
url: https://github.com/incluud/color-contrast-checker
harvested: 2026-12-21
---
# color-contrast-checker (color-grading · Score 8/10)
> WCAG 2.2 color contrast validator with design system integration. Test accessibility compliance, generate OKLCH palettes, export CSS custom properties and Figma-compatible JSON tokens. Build with Astro.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# Color Contrast Checker

![color-contrast-checker](https://github.com/user-attachments/assets/f680d922-f040-4aab-882f-f482c39b09c0)

[![Built with Astro](https://astro.badg.es/v2/built-with-astro/small.svg)](https://astro.build)

A powerful color contrast checker that validates accessibility compliance against WCAG 2.2 standards. Test any color combination using hex, named colors, RGB, HSL, or other formats. Instantly see if your colors meet AA (4.5:1 for normal text, 3:1 for large text) or AAA (7:1 for normal text, 4.5:1 for large text) contrast requirements. Generate color palettes using the modern OKLCH color space for perceptually uniform brightness, plus export ready-to-use CSS custom properties and Figma-compatible JSON tokens for your design system.

[![LIVE DEMO](https://img.shields.io/badge/LIVE_DEMO-4ECCA3?style=for-the-badge&logo=astro&logoColor=black)](https://color-contrast.incluud.dev/) &nbsp;
[![DOCUMENTATION](https://img.shields.io/badge/DOCUMENTATION-A682FF?style=for-the-badge&logo=astro&logoColor=black)](https://accessible-astro.incluud.dev/) &nbsp;
[![Sponsor on Open Collective](https://img.shields.io/badge/Open%20Collective-7FADF2?style=for-the-badge&logo=opencollective&logoColor=white)](https://opencollective.com/incluud) &nbsp;

## Our mission

> Provide developers with accessible, easy-to-use components that make building inclusive web applications simpler and faster, without compromising on customization or performance.

## Features

- **WCAG 2.2 Compliance Testing**: Real-time validation against AA and AAA standards
- **Triple Category Analysis**: Small text, large text, and UI components testing
- **Universal Color Support**: Hex, named colors, RGB, HSL, and other CSS color formats
- **Share Color Combinations**: Generate shareable URLs for team collaboration
- **Persistent Storage**: Color combinations automatically saved to localStorage
- **Swap Colors**: One-click color position swapping with accessibility announcements
- **CSS Custom Properties**: Export ready-to-use CSS variables with OKLCH color system
- **Figma Integration**: Generate Tokens Studio-compatible JSON following W3C standards
- **OKLCH Color Palettes**: Perceptually uniform color generation for design systems
- **Cross-Tab Synchronization**: Real-time updates across browser windows
- **Pure Astro Architecture**: Educational showcase of hand-built reactive systems
- **Screen Reader Accessible**: Comprehensive ARIA labels and live region announcements
- **Keyboard Navigation**: Full keyboard accessibility including modal interactions
- **Modern CSS**: Logical properties, relative color syntax, and CSS custom properties
- **TypeScript Integration**: Full type safety with comprehensive error handling
- **Responsive Design**: Works seamlessly across all device sizes
- **Dark Mode Support**: Automatic system preference detection
- **Educational Value**: Demonstrates advanced web development concepts without frameworks

## (Accessibility) Features

- Real-time contrast ratio calculation with visual feedback
- Pass/fail badge system for intuitive WCAG compliance understanding
- Screen reader announcements for all color changes and interactions
- Keyboard-accessible color picker and text input synchronization
- Focus preservation during Astro view transitions
- High contrast visual indicators for pass/fail states
- Accessible modal dialogs with proper focus management
- Educational approach to teaching accessibility standards

## Getting started

Clone this project locally and run any of the following commands in your terminal:

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Installs dependencies                        |
| `npm run dev`     | Starts local dev server at `localhost:4321`  |
| `npm run build`   | Build your production site to `./dist/`      |
| `npm run preview` | Preview your build locally, before deploying |

## Accessible Astro ecosystem

The Accessible Astro ecosystem is a collection of projects that are designed to help you build accessible web applications. It includes:

- [Accessible Astro Starter](https://github.com/incluud/accessible-astro-starter): Fully accessible starter for kickstarting Astro projects, with Tailwind.
- [Accessible Astro Components](https://github.com/incluud/accessible-astro-components/): Library of reusable, accessible components built for Astro.
- [Accessible Astro Dashboard](https://github.com/incluud/accessible-astro-dashboard/): User-friendly dashboard interface with a login screen and widgets.
- [Accessible Astro Launcher](https://github.com/incluud/accessible-astro-launcher): Command palette/launcher component for Astro projects.
- [Accessible Astro Docs](https://github.com/incluud/accessible-astro-docs): Comprehensive documentation for all Accessible Astro projects.
- [Color Contrast Checker](https://github.com/incluud/color-contrast-checker): WCAG-compliant color contrast checker with design system token generation.

## Contributing

We welcome contributions to improve the Color Contrast Checker! You can help by:

1. [Filing an issue](https://github.com/incluud/color-contrast-checker/issues)
2. [Submitting a pull request](https://github.com/incluud/color-contrast-checker/pulls)
3. [Starting a discussion](https://github.com/incluud/color-contrast-checker/discussions)
4. [Supporting on Open Collective](https://opencollective.com/incluud)

## Support this project

Your support helps us cover basic costs and continue building accessible solutions for the Astro ecosystem. By becoming a sponsor, you're not just supporting code – you're helping create a more inclusive web for everyone. Every contribution, big or small, helps maintain and improve these accessibility-focused tools.

[![Sponsor on Open Collective](https://img.shields.io/badge/Open%20Collective-7FADF2?style=for-the-badge&logo=opencollective&logoColor=white)](https://opencollective.com/incluud)

## Together we make a difference

We want to express our heartfelt gratitude to everyone who contributes to making the web more accessible:

- **The Astro team** for creating an amazing static site generator and the wonderful Starlight theme
- **Our contributors** who dedicate their time and expertise to improve these tools
- **Our sponsors** who help make this project sustainable
- **The web community** for embracing and promoting web accessibility
- **You, the developer** for choosing to make your projects more accessible

<a href="https://github.com/incluud/color-contrast-checker/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=incluud/color-contrast-checker" />
</a><br /><br />

Together, we're not just building documentation or components – we're creating a more inclusive and accessible web for everyone. Every contribution, whether it's code, documentation, bug reports, or feedback, helps move us closer to this goal. ✨

Remember: Accessibility is not a feature, it's a fundamental right. Thank you for being part of this journey!


## Extracted Code Structure & Patterns

### Source File: `.eslintrc.js`
```js
module.exports = {
  env: {
    node: true,
    es2022: true,
    browser: true,
  },
  extends: ['eslint:recommended', 'plugin:astro/recommended', 'plugin:astro/jsx-a11y-strict'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {},
  overrides: [
    {
      files: ['*.js'],
      rules: {
        'no-mixed-spaces-and-tabs': ['error', 'smart-tabs'],
      },
    },
    {
      files: ['*.astro'],
      parser: 'astro-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        extraFileExtensions: ['.astro'],
      },
      rules: {
        'no-mixed-spaces-and-tabs': ['error', 'smart-tabs'],
      },
    },
    {
      files: ['*.ts'],
      parser: '@typescript-eslint/parser',
      extends: ['plugin:@typescript-eslint/recommended'],
      rules: {
        '@typescript-eslint/no-unused-vars': [
          'error',
          { argsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
        ],
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
    {
      files: ['**/*.astro/*.js', '*.astro/*.js'],
      parser: '@typescript-eslint/parser',
    },
  ],
}

```

### Source File: `public/favicon.svg`
```svg
<svg width="285" height="285" viewBox="0 0 285 285" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect x="6" y="6" width="273" height="273" rx="70" fill="#0F1111" stroke="url(#paint0_linear_107_2)" stroke-width="12"/>
<path d="M180.188 131.375V120.75H105.812V131.375H132.375V145.899L111.826 181.865L121.049 187.135L140.769 152.625H145.231L164.951 187.135L174.174 181.865L153.625 145.899V131.375H180.188Z" fill="#5586FF"/>
<path d="M143 115.438C148.868 115.438 153.625 110.681 153.625 104.812C153.625 98.9445 148.868 94.1875 143 94.1875C137.132 94.1875 132.375 98.9445 132.375 104.812C132.375 110.681 137.132 115.438 143 115.438Z" fill="#5586FF"/>
<path d="M143 216.375C128.29 216.375 113.91 212.013 101.679 203.841C89.4486 195.668 79.9158 184.052 74.2865 170.462C68.6572 156.872 67.1844 141.918 70.0541 127.49C72.9239 113.063 80.0074 99.8105 90.409 89.4089C100.81 79.0074 114.063 71.9239 128.49 69.0541C142.918 66.1843 157.872 67.6572 171.462 73.2865C185.052 78.9157 196.668 88.4486 204.841 100.679C213.013 112.91 217.375 127.29 217.375 142C217.353 161.719 209.51 180.623 195.567 194.567C181.623 208.51 162.719 216.353 143 216.375ZM143 78.25C130.391 78.25 118.066 81.9889 107.582 88.9938C97.0988 95.9988 88.9278 105.955 84.1027 117.604C79.2776 129.253 78.0152 142.071 80.475 154.437C82.9348 166.803 89.0064 178.162 97.922 187.078C106.838 195.994 118.197 202.065 130.563 204.525C142.929 206.985 155.747 205.722 167.396 200.897C179.045 196.072 189.001 187.901 196.006 177.418C203.011 166.934 206.75 154.609 206.75 142C206.731 125.098 200.008 108.894 188.057 96.9432C176.106 84.992 159.902 78.2693 143 78.25Z" fill="#5586FF"/>
<defs>
<linearGradient id="paint0_linear_107_2" x1="1.02176e-06" y1="143" x2="285" y2="143" gradientUnits="userSpaceOnUse">
<stop stop-color="#9648FF"/>
<stop offset="1" stop-color="#02D4FF"/>
</linearGradient>
</defs>
</svg>

```

### Source File: `src/assets/img/logo.svg`
```svg
<svg width="47" height="37" viewBox="0 0 47 37" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M15.5092 1.89746H35.3259L20.7566 23.6923H0.939941L15.5092 1.89746Z" fill="#42E0CE"/>
<path d="M16.3771 25.7122L10.7341 34.1539H31.4908L46.0601 12.3591H30.7403L21.8141 25.7122H16.3771Z" fill="#A14FD6"/>
</svg>

```
