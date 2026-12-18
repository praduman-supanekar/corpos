# MI Coaching Center — Join For Bright Future

The official website for **MI Coaching Center**, a coaching institute in Deori, Giridih (Jharkhand) preparing JAC & CBSE board students (Classes 6th–10th) in Math, Science, and English.

Live repo: https://github.com/rkgupta-dev/Bright-Future-Hub

## Features

- **Single-page marketing site** — hero, about, features, courses, director profile, and contact/enquiry sections
- **Bilingual UI** — English and Hindi, toggled via a language switcher (`useLanguage` context in `client/src/hooks/use-language.tsx`)
- **Enquiry form** with client-side validation and toast notifications
- **Floating WhatsApp button** for quick contact
- **Fully responsive**, mobile-first layout
- **Custom 404 page**
- **SEO/social meta tags** (Open Graph + Twitter cards)

## Tech Stack

| Layer          | Technology                                      |
| -------------- | ------------------------------------------------ |
| Framework      | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build tool     | [Vite 7](https://vitejs.dev/)                    |
| Routing        | [Wouter](https://github.com/molefrog/wouter) (lightweight client-side router) |
| Styling        | [Tailwind CSS 4](https://tailwindcss.com/) + `tailwindcss-animate` |
| UI components  | [Radix UI](https://www.radix-ui.com/) primitives + [shadcn/ui](https://ui.shadcn.com/) patterns |
| Forms          | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) validation |
| Data fetching  | [TanStack Query](https://tanstack.com/query) |
| Animations     | [Framer Motion](https://www.framer.com/motion/) |
| Icons          | [Lucide React](https://lucide.dev/) |
| Notifications  | [Sonner](https://sonner.emilkowal.ski/) toasts |

This is a **static frontend-only** site — there is no backend server or database. Everything is bundled and served as static assets.

## Project Structure

```
Bright-Future-Hub/
├── client/
│   ├── index.html              # HTML entry point (meta tags, fonts, root div)
│   ├── public/                 # Static assets copied as-is (favicon, opengraph image)
│   └── src/
│       ├── main.tsx            # React app entry point
│       ├── App.tsx             # Routing + global providers
│       ├── index.css           # Tailwind + global styles
│       ├── assets/images/      # Site images (hero, about, director, etc.)
│       ├── components/         # Navbar, Footer, and shared UI (components/ui/*)
│       ├── hooks/               # use-language, use-mobile, use-toast
│       ├── lib/                 # Query client & utility helpers
│       └── pages/                # home.tsx, not-found.tsx
├── vite.config.ts               # Vite configuration
├── vite-plugin-meta-images.ts   # Custom plugin: rewrites og:image/twitter:image at build time
├── tsconfig.json
├── postcss.config.js
├── components.json               # shadcn/ui CLI config
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm (bundled with Node.js)

### Installation

```bash
git clone https://github.com/rkgupta-dev/Bright-Future-Hub.git
cd Bright-Future-Hub
npm install
```

### Development

Starts a local dev server with hot module reload:

```bash
npm run dev
```

The app runs at [http://localhost:5000](http://localhost:5000).

### Type Checking

```bash
npm run check
```

### Production Build

Builds the optimized static site into `dist/public/`:

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

## Environment Variables

| Variable   | Required | Description |
| ---------- | -------- | ----------- |
| `SITE_URL` | No       | The deployed site's base URL (e.g. `https://example.com`). When set at build time, `vite-plugin-meta-images.ts` rewrites the `og:image` and `twitter:image` meta tags to absolute URLs pointing at `client/public/opengraph.jpg`. If unset, the relative `/opengraph.jpg` path in `client/index.html` is used as-is. |

## Deployment

The build output in `dist/public/` is a static site and can be deployed to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, etc.):

```bash
SITE_URL=https://your-domain.com npm run build
```

Then upload/serve the contents of `dist/public/`.

## License

MIT
