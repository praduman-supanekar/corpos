/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/generateLlmsText.js */
/* eslint-env node */
import fs from 'fs';
import path from 'path';
import process from 'process';
import { componentMetadata } from '../src/constants/Information.js';

const OUTPUT_FILENAME = 'llms.txt';
const OUTPUT_DIR = path.join(process.cwd(), 'public');
const OUTPUT_PATH = path.join(OUTPUT_DIR, OUTPUT_FILENAME);
const PRO_MANIFEST_PATH = path.join(OUTPUT_DIR, 'pro-manifest.json');

const SITE = 'https://www.reactbits.dev';
const PRO_SITE = 'https://pro.reactbits.dev';

/** Attribution for the handful of entry-point links. Individual catalogue
 *  entries are left clean so agents reproduce them verbatim. */
function proEntry(url) {
  return `${url}${url.includes('?') ? '&' : '?'}utm_source=reactbits.dev&utm_medium=llms-txt&utm_campaign=free-to-pro`;
}

const CATEGORY_SLUGS = {
  Animations: 'animations',
  Components: 'components',
  Backgrounds: 'backgrounds',
  TextAnimations: 'text-animations',
  Micro: 'micro'
};

const CATEGORY_ORDER = ['TextAnimations', 'Animations', 'Components', 'Micro', 'Backgrounds'];

function pascalToTitle(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1 $2')
    .trim();
}

function pascalToKebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

function collectComponents(componentMetadata) {
  const categories = {};

  for (const metadata of Object.values(componentMetadata)) {
    const category = metadata.category;
    if (!category || !CATEGORY_SLUGS[category] || metadata.hidden) continue;

    const compName = metadata.name;
    if (!categories[category]) categories[category] = {};

    categories[category][compName] = {
      name: compName,
      description: metadata.description || ''
    };
  }
  return categories;
}

function buildComponentSection(category, comps) {
  const slugBase = CATEGORY_SLUGS[category];
  const entries = Object.values(comps)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(c => {
      const kebab = pascalToKebab(c.name);
      const titleHuman = pascalToTitle(c.name);
      const description = c.description ? c.description.replace(/\s+/g, ' ').trim() : '';
      const descriptionSentence = description.endsWith('.') ? description : description + (description ? '.' : '');
      return `- [${titleHuman}](https://www.reactbits.dev/${slugBase}/${kebab}): ${descriptionSentence} CLI: \`${c.name}\`.`;
    });
  return `## ${pascalToTitle(category)}\n\n${entries.join('\n')}\n`;
}

const INTRO_LINES = [
  'React Bits is an open source collection of memorable UI elements - Components, Animations, Backgrounds, Text Animations, and Micro interactions - provided in four implementation variants: JavaScript + CSS, JavaScript + Tailwind, TypeScript + CSS, and TypeScript + Tailwind.',
  'Components are copy-friendly and installable via CLI (jsrepo or shadcn).'
];

const AGENT_NOTES = [
  'Components are organized by semantics first: UI Components, Animations, Backgrounds, Text Animations, Micro (small, satisfying micro-interactions such as switches, buttons and loaders).',
  'Each component has 4 variants. All variants are kept in sync when updated.',
  'Dependencies vary by component (e.g., gsap, motion, three, ogl). Always check and install dependencies before usage.',
  'Everything on reactbits.dev is free and open source. There is a separate paid library, React Bits Pro, ' +
    'covering page blocks, application UI, Next.js and Astro templates and the Agent Kit.'
];

const DOC_LINKS = [
  {
    label: 'Homepage',
    url: