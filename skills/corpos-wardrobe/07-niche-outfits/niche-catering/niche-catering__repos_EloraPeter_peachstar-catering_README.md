/* SOURCE: genome-vault/niche-catering/repos/EloraPeter_peachstar-catering/README.md */
# Peachstar Culinary

A cinematic, scroll-driven website for Peachstar — a premium culinary and event experience brand. Built to feel less like a typical business site and more like a guided story: ingredients gather, cook, and plate themselves as the visitor scrolls, alongside sections for services, testimonials, and booking.

## Status

🚧 Pre-launch — not yet hosted. Domain purchase is pending; the site currently runs locally / via GitHub only.

## Tech Stack

- **HTML / CSS / JavaScript** — no framework, no build step
- **[Three.js](https://threejs.org/)** — the cinematic hero scene and the scroll-driven food showcase experience
- **[GSAP](https://gsap.com/) + ScrollTrigger** — scroll-based reveals, parallax, and animation timing
- **[Lenis](https://lenis.darkroom.engineering/)** — smooth scrolling
- **[EmailJS](https://www.emailjs.com/)** — order and booking form submissions
- **Font Awesome** — icons

## Project Structure

```
peachstar-catering/
├── index.html      # all page markup and sections
├── style.css        # all styling
└── script.js        # all interactivity: hero scene, showcase scene, forms, nav, scroll animations
```

Single-page site — everything lives in these three files, organized into clearly labeled sections/modules for readability.

## Running Locally

No build step required. Either:

- Open `index.html` directly in a browser, or
- Serve the folder locally for full functionality (recommended, since some browsers restrict local file access):

```bash
# with Python
python3 -m http.server 8000

# or with Node
npx serve .
```

Then visit `http://localhost:8000`.

## Configuration Needed Before Going Live

- **EmailJS**: `script.js` currently has placeholder values (`YOUR_PUBLIC_KEY`, `YOUR_SERVICE_ID`, `YOUR_ORDER_TEMPLATE`, `YOUR_BOOK_TEMPLATE`) that need to be replaced with real EmailJS credentials for the Order and Book forms to send emails.
- **Domain / hosting**: not yet set up — pending domain purchase.

## License

All rights reserved. This project is proprietary and built for Peachstar.