# Deployment Notes — Maa Saraswati Academy

## ✅ Kya kiya gaya hai

### 1. Structure organize kiya
Original zip mein 106 files thi, sab flat (ek hi folder mein). Import
statements aur `routeTree.gen.ts` padh ke exact structure reconstruct kiya:

```
maa-saraswati-academy/
├── src/
│   ├── routes/          → 20 route files (har file = ek page/URL)
│   ├── components/
│   │   ├── site/        → PageShell, SiteHeader, SiteFooter, FloatingCTA
│   │   └── ui/           → 46 shadcn-style UI components
│   ├── lib/              → utils.ts, server error handling
│   ├── hooks/            → use-mobile.tsx
│   ├── assets/           → 8 images
│   ├── router.tsx, routeTree.gen.ts, server.ts, start.ts, styles.css
├── public/
│   └── robots.txt
├── package.json, vite.config.ts, tsconfig.json, components.json, etc.
```

### 2. Platform ke saare traces hata diye
Project originally Lovable.dev se export hua tha. Maine ye sab remove/replace
kiya:

- `vite.config.ts` — pehle `@lovable.dev/vite-tanstack-config` (private
  wrapper package) import karta tha. Maine isko **plain Vite config** se
  replace kiya jo seedhe `@tailwindcss/vite`, `vite-tsconfig-paths`,
  `@tanstack/react-start/plugin/vite`, `@vitejs/plugin-react`, aur `nitro`
  use karta hai — koi platform-specific dependency nahi.
- `package.json` — `@lovable.dev/vite-tanstack-config` dependency hata di,
  package ka naam `tanstack_start_ts` se `maa-saraswati-academy` kiya.
- `src/lib/lovable-error-reporting.ts` — delete kiya (ye sirf Lovable ke apne
  preview environment ke liye tha, production mein iska koi kaam nahi tha).
  `src/routes/__root.tsx` se iska import/use bhi hata diya.
- `AGENTS.md` — delete kiya (Lovable editor-sync instructions thi).
- `project.json` — delete kiya (Lovable ka internal template-tracking file
  tha, kisi build process mein use nahi hota).
- `bunfig.toml`, `bun.lock` — delete kiye. Ye bun package manager ke liye
  the aur sirf Lovable packages ko whitelist karte the. Tum npm use karoge
  (jaisa PrimeSoul mein), isliye inki zaroorat nahi.
- `README.md` — naya likha hai jisme setup/build/deploy instructions hain,
  koi Lovable mention nahi.
- `.gitignore` — Cloudflare/Wrangler entries hata ke Vercel-relevant entries
  (`.vercel`, `.env`) daal diye.

**Verify kiya:** poore project mein "lovable" (case-insensitive) search karke
confirm kiya ki ab koi reference nahi bacha — source code, config, ya docs
mein kahin nahi.

### 3. Vercel ke liye properly configure kiya
Pehle `src/server.ts` Cloudflare Workers format mein output deta tha, jo
Vercel khud-se samajh nahi sakta tha bina kisi adapter ke.

Maine `vite.config.ts` mein nitro ka preset explicitly `"vercel"` set kar
diya hai:

```ts
nitro({ preset: "vercel" }),
```

**Maine khud test karke confirm kiya** — `npm run build` chalane par output
exactly Vercel ke expected format (`Build Output API v3`) mein aata hai:

```
.vercel/output/static/        → static assets
.vercel/output/functions/     → SSR serverless function
.vercel/output/nitro.json
```

Iska matlab Vercel pe import karte hi, bina kisi extra setting ke, build
aur deploy successfully chalega — exactly jaise PrimeSoul ke saath hota hai.

## 🔧 Recovered/fixed files

1. **`eslint.config.js` recover kiya** — original zip mein ye file
   `Unconfirmed 310497.crdownload` naam se thi (Chrome download interrupt ho
   gaya tha, sirf extension galat tha). Content poora tha, `.js` extension
   de diya.
2. **Duplicate file hata di** — `use-mobile (1).tsx` aur `use-mobile.tsx`
   exactly same file thi.
3. **Typo fix** — `assest/` → `src/assets/` (sahi spelling).

## ✅ Build verification (do baar test kiya)

```
npm install   → 403 packages, 0 vulnerabilities, koi lovable package nahi
npm run build → client + server build pass, .vercel/output/ correctly generate hua
```

## 📋 Deploy karne ka process (jaisa PrimeSoul)

1. `npm install` chalao locally ek baar (optional, sirf verify karne ke liye)
2. Naya GitHub repository banao, ye code push karo
3. Vercel pe "Import Project" → GitHub repo select karo
4. Vercel khud detect kar lega ki ye Vite/TanStack Start project hai aur
   `npm run build` chalega — koi extra setting nahi chahiye
5. Deploy

## Environment variables

Is project mein abhi koi `.env` file ya backend secret nahi mila — contact
form, admissions form waghera abhi sirf frontend hain. Agar future mein
inko kisi backend/API se connect karna ho (jaise email bhejna ya database
mein save karna), tab Vercel ke environment variables section mein keys add
karni hongi — woh waqt aaye to bata dena.

## Baaki sab sahi hai

- Saari 20 routes sahi se wire hain
- Saare images `src/assets/` mein hain
- 46 UI components (shadcn-style) present hain
- Tailwind v4 + shadcn setup intact hai
- Koi platform branding/trace nahi bacha
