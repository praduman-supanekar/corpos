---
name: senangwebs-buy
description: HTML attribute-driven WhatsApp e-commerce with product catalogs, carts, filtering, multi-store support, and checkout.
version: 1.4.1
package: senangwebs-buy
---

# SenangWebs Buy (SWB)

## Quick Reference

- **Purpose**: Declarative WhatsApp-based e-commerce with persistent carts
- **Entry**: `src/js/swb.js` → `dist/swb.js`, `dist/swb.min.js` (main/CDN), `dist/swb.css`, `dist/swb.min.css`
- **Global**: `SWB` (class with static methods that act on the shared instance; that instance is also `window.swb`)
- **Types**: `index.d.ts`
- **Dependencies**: none (icons inlined from `@bookklik/senangstart-icons`)
- **Scripts**: `npm run build`, `npm run dev`, `npm test`

## Workflow

Work from the repository root. Read `README.md`, `package.json`, and the source files you will touch before editing. Match existing patterns and the `swb-` CSS prefix.

## HTML Data Attributes

### Catalog (`data-swb-catalog` container)
| Attribute | Type | Default |
|---|---|---|
| `data-swb-catalog` | flag | required |
| `data-swb-store-id` | string | required |
| `data-swb-store` | string | required |
| `data-swb-whatsapp` | string | required |
| `data-swb-currency` | string | `USD` |
| `data-swb-color-primary` | hex | `#007bff` |
| `data-swb-color-secondary` | hex | `#dc3545` |
| `data-swb-cart` | boolean | `true` |
| `data-swb-cart-floating` | boolean | `false` |
| `data-swb-checkout-title` | string | `"Your Cart"` |
| `data-swb-enable-billing` | boolean | `true` |
| `data-swb-billing-title` | string | `"Billing Details"` |
| `data-swb-submit-text` | string | `"Proceed to WhatsApp"` |
| `data-swb-custom-fields` | JSON | `[]` |

### Product
| Attribute | Type |
|---|---|
| `data-swb-product` | flag (required) |
| `data-swb-product-sku` | string (required) |
| `data-swb-product-name` | string (required) |
| `data-swb-product-price` | number (required) |
| `data-swb-product-link` | URL |
| `data-swb-product-link-title` | string |
| `data-swb-product-add-cart-title` | string |
| `data-swb-product-description` | flag |
| `data-swb-product-buttons` | flag (required) |

### Standalone components
- `data-swb-cart` (standalone cart button) with `data-swb-store-id`, `data-swb-store`, `data-swb-whatsapp`, `data-swb-currency`
- `data-swb-cart-count` (badge element)
- `data-swb-product-sku` + `data-swb-product-name` + `data-swb-product-price` on any button for standalone add-to-cart

## JavaScript API

The library creates one shared instance automatically. Call its methods through the `SWB` global:

```js
SWB.refresh()                       // re-scan the DOM for new catalogs/components (SPA-friendly)
SWB.addToCart(storeId, { sku, name, price, quantity })
SWB.showCheckout(storeId)
SWB.calculateCartTotal(cart)        // shared by the checkout modal and WhatsApp message
SWB.getInstance()                   // the shared instance, also available as window.swb
```

Static methods: `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal`, `formatWhatsAppMessage`. Each one calls the same method on the shared instance, so legacy `window.swb.<method>()` calls behave identically. `new SWB()` still creates a separate, independent instance.

## Focus Areas

- Multi-store cart isolation via `storeId` key
- localStorage persistence, cart count sync across components
- WhatsApp message composition: line items, quantities, totals, billing fields, custom fields
- Cart totals: use `calculateCartTotal(cart)` for modal and WhatsApp totals
- Product filtering (search by name/SKU), sorting (alpha, price)
- Floating cart UI, checkout modal, empty states
- Currency formatting for 15+ currencies (USD, EUR, GBP, JPY, MYR, etc.)

## Implementation Guidance

- Preserve backward compatibility for all documented attributes, class names, and export names
- Test multi-store isolation: carts, currency, and theme colors are per-store (`store.info.currency`, `store.colors`); CSS custom properties are scoped to store elements, not `:root`
- All dynamic HTML must be built with DOM APIs (`createElement`/`textContent`); never interpolate unescaped data into `innerHTML`; interactions use delegated `[data-swb-action]` clicks (CSP-safe, no inline handlers)
- All product links pass through `isSafeUrl()` (http/https only); WhatsApp numbers sanitized to digits
- Currency formatting uses cached `Intl.NumberFormat` per store with zero-decimal support (JPY/KRW/VND)
- `SWB.refresh()` is idempotent via `data-swb-initialized` / `data-swb-bound` flags
- Keep `window.swb` and `SWB.getInstance()` pointing at the same object; when adding a public instance method, add it to `SHARED_METHODS` in `src/js/swb.js` and to the static declarations in `index.d.ts`
- Verify WhatsApp message format includes all billing and custom field data
- Keep price and quantity math numeric; product attributes may arrive as strings
- Keep examples copy-pasteable; update README on API changes

## Validation

```bash
npm run build
npm run dev     # manual browser verification
```

`npm test` is a placeholder that exits with an error; there is no unit test suite yet.

Ask the user before running any unit tests, including scripts that run them, unless they have already allowed it in this session.
