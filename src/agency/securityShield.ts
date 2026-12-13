/**
 * CorpOS v4.20.0 — Universal Security Shield (`src/agency/securityShield.ts`)
 *
 * Thin agency-layer module exporting the Cloudflare Pages `_headers` generator
 * with full CSP allowlisting for Pro browser engines (`StPageFlip` via jsDelivr,
 * Google `<model-viewer>` via jsDelivr, `Lenis` via unpkg, `GSAP`/`Three.js` via cdnjs,
 * `Spline` embeds, and `blob:`/`data:` WebGL textures).
 */

export {
  generateManagedHostingSecurityHeaders,
  sanitizeMediaUrl,
  type ManagedHostingHeadersOptions,
} from '../core/security.ts';
