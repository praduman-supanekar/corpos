# Surya Teja Handlooms — E-Commerce Storefront

A high-performance, responsive React + TypeScript storefront built for **Surya Teja Handlooms**, showcasing traditional Gadwal, Cotton Silk, Gajji Silk, and Semi-Gadwal handloom sarees with dynamic SEO routing, interactive color/variant previews, video consultation booking, and WhatsApp product inquiries.

## Key Features

- **Dynamic SEO Architecture**: Slug-based category and product routes (`/products/:categorySlug`, `/product/:slug--:id`), canonical tags, Open Graph/Twitter metadata, `sitemap.xml`, `robots.txt`, and `Product` / `BreadcrumbList` JSON-LD structured data.
- **Resilient & Fast Data Layer**:
  - **1.4s Hedged API Failover**: Races a secondary backend automatically if the primary backend is slow or cold-starting.
  - **Persistent Stale-While-Revalidate Cache**: Hydrates catalog sections (`localStorage` + in-memory cache) for near-instant repeat loads without skeleton flashes.
- **Interactive Product Experience**: Multi-color variant switching, high-resolution zoomable image/video gallery (`react-zoom-pan-pinch`), wishlist management, and direct WhatsApp inquiry integration.
- **User Accounts & Consultations**: Email OTP signup/login, password reset, profile management, and live video consultation scheduling.
- **Modern UI & Performance**: Built with React 19, Vite, Tailwind CSS v4, Framer Motion, WebGL (`ogl`) ambient effects, code-splitting, Brotli/Gzip compression, and build-time image optimization.

## Tech Stack

- **Framework**: React 19, TypeScript, Vite
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, Lucide React
- **Routing**: React Router v7
- **Media & Graphics**: `react-zoom-pan-pinch`, `ogl`, `three`

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Update `PRIMARY_API_URL`, `SECONDARY_API_URL`, and `SITE_URL` in `.env`.

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```
