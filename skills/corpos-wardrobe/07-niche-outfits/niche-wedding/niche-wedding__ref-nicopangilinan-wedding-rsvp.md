/* SOURCE: genome-vault/niche-wedding/ref-nicopangilinan-wedding-rsvp.md */
# 💍 Wedding RSVP Platform

> A full-stack, serverless wedding invitation and RSVP management platform built with Next.js 14 — featuring a multi-phase 3D envelope animation, real-time countdown, Google Sheets persistence via Apps Script, and transactional email delivery.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=flat-square&logo=vercel)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
[![Live Demo](https://img.shields.io/badge/Live_Demo-tinandgelo.vercel.app-8b5cf6?style=flat-square&logo=vercel)](https://tinandgelo.vercel.app/)

## Project Highlights

### Experience & Animation

- **Multi-phase 3D envelope animation** with six discrete states (`idle → seal → open → lift → reveal → complete`), driven by a sequenced `setTimeout` scheduler and CSS `perspective`/`rotateX` transforms
- **Accessibility-aware motion** — `prefers-reduced-motion` is detected via a custom React hook; all animation phases are bypassed and the experience jumps directly to `complete`
- **Parallax Hero ornaments** using a `requestAnimationFrame`-throttled scroll listener and `translate3d` hardware-accelerated transforms
- **Background music player** with toggle controls, wired to the envelope's `onUserGesture` callback to comply with browser autoplay policies

### RSVP System

- **Dual-mode form** — lookup by email or phone pre-fills the form for returning guests; upsert semantics ensure records are created or updated in a single operation
- **Honeypot spam filter** — a hidden `website` field silently rejects bot submissions without revealing the mechanism
- **Timing-based bot detection** — submissions under 1.2 seconds from form render are rejected server-side
- **Server-side validation mirrored on the backend** — both the Next.js API route and the Google Apps Script independently validate all inputs with clamped bounds, preventing data corruption at every layer
- **Non-blocking email delivery** — confirmation emails are fire-and-forget; RSVP success is not gated on email delivery

### Data Layer

- **Distributed lock on writes** — Google Apps Script uses `LockService.getScriptLock()` with an 8-second wait to prevent race conditions on concurrent upserts to the same spreadsheet row
- **Normalized identity resolution** — email and phone are independently normalizable; `findRow_()` resolves existing records by either field, enabling guests to RSVP with either contact detail

---

## Technology Stack

| Layer           | Technology                               | Rationale                                                                                             |
| --------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Framework**   | Next.js 14 (App Router)                  | Edge-ready serverless API routes, file-based routing, RSC-compatible layout                           |
| **Language**    | TypeScript 5                             | End-to-end type safety across API contracts, shared types between client and server                   |
| **Styling**     | Tailwind CSS v4                          | Utility-first with PostCSS pipeline; v4's zero-config setup removes the need for `tailwind.config.js` |
| **Fon