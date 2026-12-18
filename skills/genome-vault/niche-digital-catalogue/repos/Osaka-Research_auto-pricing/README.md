# AUTO Pricing

**Single-file static pricing and UI preview page for AUTO — zero build steps, zero payment SDKs, with native UPI (`upi://pay`) and WhatsApp checkout links.**

[![Release](https://img.shields.io/github/v/release/Osaka-Research/auto-pricing)](https://github.com/Osaka-Research/auto-pricing/releases)
[![Stars](https://img.shields.io/github/stars/Osaka-Research/auto-pricing)](https://github.com/Osaka-Research/auto-pricing/stargazers)
![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-000000)
![Dependencies](https://img.shields.io/badge/dependencies-none-2ea44f)

[Quick Start](#quick-start) · [Why This Exists](#why-this-exists) · [Features](#features) · [How It Works](#how-it-works) · [Configuration](#configuration)

```mermaid
flowchart LR
    A["Visitor opens index.html"] --> B["Previews floating bubble & reply panels"]
    B --> C{"Selects plan"}
    C -->|Individual ₹499| D["upi://pay intent (PhonePe / GPay / Paytm)"]
    D --> E["Confirm on WhatsApp (wa.me link)"]
    C -->|Enterprise ₹4999| E
```

---

## Why This Exists

Selling a lightweight session-based tool in India shouldn't require a backend server, bundler toolchain, or payment-gateway SDK integration just to render two plans and collect UPI transfers. `auto-pricing` puts the product UI preview, pricing cards, and payment/confirmation deep links into one self-contained `index.html` file.

| Approach | Build / Runtime | Payment Flow | Hosting Requirement |
| :--- | :--- | :--- | :--- |
| **auto-pricing (`index.html`)** | **None (single 323-line file)** | **Native `upi://pay` URI + `wa.me` link** | **Any static host or local browser** |
| Hosted Checkout SaaS | Vendor script + account KYC | Embedded modal + percentage fee | External script dependency |
| Framework Landing Page | Node.js + bundler + packages | Custom API routes / webhooks | CI build step + server/edge runtime |

---

## Features

- **Zero-Dependency Single File**: Ships as a single 323-line `index.html` (~8 KB) with inline CSS and vanilla JavaScript — no `node_modules`, no compiler, and no runtime dependencies.
- **Faithful Overlay UI Preview**: Renders the floating push-to-talk hotkey bubble alongside mock panels for both **Auto — Action** (single-question screen + mic mode) and **Auto — System Audio** (continuous mock-interview mode).
- **Direct UPI Deep Linking**: Uses `URLSearchParams` to build `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` links compatible with PhonePe, GPay, and Paytm.
- **One-Tap WhatsApp Verification**: Wires both post-payment confirmation and Enterprise seat inquiries to `https://wa.me/<number>?text=...` with a URL-encoded starter message.
- **Responsive Two-Tier Pricing Grid**: Displays **Individual** (`₹499 / 24 sessions`) and high-contrast **Enterprise** (`₹4999 / 24 sessions`, up to 10 seats) cards in a `900px` two-column grid that stacks cleanly below `720px`.

---

## Quick Start

Run locally or preview changes in under 30 seconds:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Osaka-Research/auto-pricing.git
   cd auto-pricing
   ```

2. **Serve the static page locally** (or open `index.html` directly in a browser):
   ```bash
   python3 -m http.server 8080
   ```

3. **Verify in your browser:**
   Open `http://localhost:8080` to inspect the **Auto — Action** / **Auto — System Audio** preview frame, the `Pay ₹499` (`upi://pay`) link, and the `Confirm on WhatsApp` / `Contact Us` (`https://wa.me/`) links.

---

## How It Works

1. **Static Markup & Styling**: `index.html` renders the header, `.preview-section` (showing `.mock-bubble`, `.mock-panel`, and `.mock-panel.system-audio`), two `.card` pricing tiers inside `<main>`, and UPI instructions in `<footer>`.
2. **Client-Side Link Generation**: On page load, the inline `<script>` runs `upiLink(amount, note)` and `whatsappLink()` to populate three anchor targets:
   - `#pay-individual` → `upi://pay?pa=9309555464%40ybl&pn=Auto&am=499&cu=INR&tn=Auto+Individual+Plan`
   - `#confirm-individual` → `https://wa.me/919309555464?text=hi`
   - `#contact-enterprise` → `https://wa.me/919309555464?text=hi`

### Repository Files

| File | Purpose |
| :--- | :--- |
| `index.html` | Complete landing page, overlay preview UI, pricing cards, CSS, and UPI/WhatsApp link builder |
| `.gitignore` | Ignores Node, Gradle, Android APK/AAB, Python cache, and OS artifacts |

---

## Configuration

Update the constants in the `<script>` block at the bottom of `index.html` before deploying your own copy:

| Constant | Default in `index.html` | Description |
| :--- | :--- | :--- |
| `UPI_ID` | `"9309555464@ybl"` | Recipient VPA passed as `pa` in the `upi://pay` URI |
| `PAYEE_NAME` | `"Auto"` | Display payee name passed as `pn` in the `upi://pay` URI |
| `WHATSAPP_NUMBER` | `"919309555464"` | Destination phone number (country code + number, no `+`) for `wa.me` links |
| `CONFIRM_MESSAGE` | `"hi"` | Prefilled text appended as `?text=` to WhatsApp confirmation/contact links |

### Configured Plans

| Plan | Price | Scope | Primary Action |
| :--- | :--- | :--- | :--- |
| **Individual** | `₹499 / 24 sessions` | 24 mock interview sessions, all four practice modes, continuous mode, email support | `#pay-individual` (`upi://pay`) + `#confirm-individual` (WhatsApp) |
| **Enterprise** | `₹4999 / 24 sessions` | Individual features, up to 10 seats for teams/cohorts, priority setup, custom question tuning | `#contact-enterprise` (WhatsApp) |

---

If this template or structure saved you time, consider starring the repository so others can find it.
