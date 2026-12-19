/* SOURCE: genome-vault/motion-graphics/THREEJS_3D_SHADER_RECIPES.md */
# Three.js 3D & GLSL Motion Recipes (CDN 0-MB)
Use CDN: `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.min.js`

## 1. Luxury Floating Gold Dust / Petals Canvas (Wedding / Hospitality)
- Use lightweight `THREE.Points` (max 120 particles on mobile, `devicePixelRatio <= 1.5`).
- Always set `pointer-events: none; position: fixed; inset: 0; z-index: 1;`.
- Auto-pause animation on `document.hidden` and honor `prefers-reduced-motion: reduce`.

## 2. Smooth 3D Card Tilt & Specular Sheen (Real Estate / Catalogue / MIDC)
- Apply subtle CSS `perspective(1000px) rotateX() rotateY()` capped at `±6deg` on desktop hover only.
- Never block touch scrolling on mobile.