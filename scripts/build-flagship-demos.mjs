#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { buildMultiLayerWebsite } from '../src/agency/multiLayerStudioEngine.ts';

const DEMOS = [
  { slug: 'solar-savings-calculator', niche: 'solar', company: 'SuryaShakti Solar Solutions', city: 'Pune & Maharashtra', prompt: 'Awwwards-level Rooftop Solar EPC website with an interactive Monthly Electricity Bill Slider (₹1,500 to ₹15,000) that live-calculates Recommended kW System Size, PM Surya Ghar Subsidy (₹30,000–₹78,000), Estimated Net Cost, Annual Savings, and Payback Years, plus Instant Free Site Survey Quote Drawer, clean high-contrast navbar, and complete EN / मराठी switcher.' },
  { slug: 'interior-cost-estimator', niche: 'interior', company: 'Aakaar Modular & Interior Studio', city: 'Baner, Pune', prompt: 'Awwwards-level Luxury Home Interior & Modular Kitchen website with an interactive 2BHK / 3BHK / Villa Cost Estimator (Select Home Type + Rooms: Kitchen, Wardrobes, False Ceiling, TV Unit + Finish Tier: Essential / Premium / Luxury -> Live Budget Range Estimator), Material Finish Showcase, Instant Site Visit & Brochure Drawer, clean high-contrast navbar, and complete EN / मराठी switcher.' },
  { slug: 'hotel-qr-menu', niche: 'hotel', company: 'Spice Courtyard Craft Cafe', city: 'Koregaon Park, Pune', prompt: 'Awwwards-level Table QR Menu + Live KOT Order Tray with Veg/Non-Veg filter, spice selector, swipeable category pills, floating glassmorphism KOT pill, real dish photos, and complete EN / मराठी switcher (translating both titles AND descriptions).' },
  { slug: 'clinic-token-pass', niche: 'clinic', company: 'Prana Dental & Implant Studio', city: 'Shivajinagar, Pune', prompt: 'Awwwards-level Dental & Medical Clinic website with Live OPD Token Queue estimator, Doctor credentials, interactive Appointment Slot Picker, treatment guide, and complete EN / मराठी switcher.' },
  { slug: 'salon-gym-booking', niche: 'salon-gym', company: 'Velvet & Iron Studio', city: 'Baner, Pune', prompt: 'Awwwards-level Luxury Salon & Fitness Club website with Stylist/Trainer showcase, interactive Service + Time Slot Booking drawer, Membership tier comparison, and complete EN / मराठी switcher.' },
  { slug: 'coaching-admission', niche: 'coaching', company: 'Sankalp IIT-JEE & NEET Academy', city: 'FC Road, Pune', prompt: 'Awwwards-level Coaching Institute website with Toppers Hall of Fame, interactive Batch & Fee Estimator, Free Demo Class booking form, and complete EN / मराठी switcher.' },
  { slug: 'midc-digital-catalog', niche: 'midc', company: 'Sahyadri Precision CNC Works', city: 'Bhosari MIDC, Pune', prompt: 'Awwwards-level Industrial B2B Manufacturing & CNC Digital Catalog with interactive Spec Filter, Machine Capabilities showcase, Instant RFQ Quote Drawer, and complete EN / मराठी switcher.' },
  { slug: 'real-estate-showcase', niche: 'real-estate', company: 'Aarambh Sky Residences', city: 'Kharadi, Pune', prompt: 'Awwwards-level Luxury Real Estate 2/3/4 BHK Project Showcase with interactive Floor Plan Switcher, Live EMI Calculator, Site Visit booking drawer, and complete EN / मराठी switcher.' },
  { slug: 'wedding-microsite', niche: 'wedding', company: 'Aarav & Saee — शुभमंगल सोहळा', city: 'Pune, Maharashtra', prompt: 'Awwwards-level Royal Maharashtrian Wedding Microsite with 5-Chapter Multi-Scene Scroll Choreography (Intro Crimson -> Haldi Marigold -> Sangeet Midnight Indigo -> Muhurat Sacred Red -> Reception Emerald), Live Wedding Countdown, Events Timeline, Venue Card, Interactive RSVP Digital Pass, and complete EN / मराठी switcher.' },
  { slug: 'digital-catalogue', niche: 'digital-catalogue', company: 'Kala Heritage Sarees & Looms', city: 'Paithan & Pune, Maharashtra', prompt: 'Awwwards-level Handloom & Boutique Digital Product Catalogue with Category Filter, Quick-View Product Drawer, Inquiry Bag with live total, and complete EN / मराठी switcher.' },
  { slug: 'catering-menu-builder', niche: 'catering', company: 'Shahi Pangat Royal Caterers', city: 'Satara & Pune, Maharashtra', prompt: 'Awwwards-level Royal Event Catering website with Interactive Per-Plate Menu Builder (Select Starters, Mains, Desserts + Guest Count slider -> Live Budget Estimator) and complete EN / मराठी switcher.' },
  { slug: 'plot-availability-map', niche: 'plot-map', company: 'Sahyadri Greens NA Plots', city: 'Karad & Satara, Maharashtra', prompt: 'Awwwards-level NA Residential Plot Layout Showcase with Interactive Clickable Plot Grid Map (Available / Booked / Corner filters + live plot area & price inspector + Site Visit booking) and complete EN / मराठी switcher.' },
];

const onlyArg = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const targets = onlyArg ? DEMOS.filter((d) => d.slug === onlyArg) : DEMOS;
if (!targets.length) {
  console.error('Unknown --only slug:', onlyArg);
  process.exit(1);
}

for (const spec of targets) {
  const outPath = path.join(process.cwd(), 'public/demos', `${spec.slug}.html`);
  console.log(`\n🚀 [17-Vault Flagship] Building ${spec.slug} (${spec.niche})...`);
  const res = await buildMultiLayerWebsite({
    company: spec.company,
    niche: spec.niche,
    city: spec.city,
    qualityTier: 'flagship',
    clientInstructions: `${spec.prompt}\n\nSTRICT PUBLIC SHOWCASE RULES:\n- EMAIL-ONLY PUBLIC DEMO: Never add WhatsApp buttons, wa.me links, or phone numbers; use mailto:praduman.studio@gmail.com and a clean back-link to ../agency.html.\n- NEVER print internal labels ("Flagship tier", "17 Vaults", "Zero-Fake Media", "Demo").\n- ZERO top marquee strips and ZERO double scroll-progress bars.`,
    outPath,
    workspaceRoot: process.cwd(),
    env: process.env,
  });
  if (res.html && res.html.length > 2500) {
    const clean = res.html
      .replace(/https?:\/\/wa\.me\/[0-9?=&a-zA-Z0-9_%+-]*/gi, 'mailto:praduman.studio@gmail.com')
      .replace(/tel:[+0-9\s-]+/gi, 'mailto:praduman.studio@gmail.com');
    fs.writeFileSync(outPath, clean, 'utf8');
  }
  console.log(`✅ DONE ${spec.slug} | ok=${res.ok} | score=${res.finalGate?.score ?? 'n/a'}/100 | hardFails=${JSON.stringify(res.finalGate?.hardFails || [])}`);
}
