/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/generateProSummary.js */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {
  CATEGORY_PRO_GROUPS,
  CATEGORY_PRO_PICKS,
  HIDDEN_TEMPLATE_SLUGS,
  PRO_SHOWCASE,
  PRO_UPSELLS
} from '../src/constants/pro-categories.js';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/pro-manifest.json'), 'utf8'));
const hasAsset = asset => typeof asset === 'string' && fs.existsSync(path.join(root, 'public', asset));
const catalogAsset = relative => {
  const asset = relative ? `/rbp/${relative}` : null;
  return hasAsset(asset) ? asset : null;
};
const componentMedia = item => {
  const local = suffix => {
    const asset = `/assets/pro/components/${item.slug}${suffix}.webp`;
    return fs.existsSync(path.join(root, 'public', asset)) ? asset : null;
  };
  return {
    animated: catalogAsset(item.media?.animated) || local(''),
    poster: catalogAsset(item.media?.poster) || local('-poster') || catalogAsset(item.preview?.dark),
    light: catalogAsset(item.preview?.light),
    dark: catalogAsset(item.preview?.dark)
  };
};

const categories = Object.fromEntries(
  Object.entries({
    ...CATEGORY_PRO_GROUPS,
    default: { noun: 'components', pitch: 'Components, page blocks, app UI and templates, built to work together.' }
  }).map(([category, config]) => {
    const groups = config.groups || (config.group ? [config.group] : null);
    const items = manifest.components.filter(item => !groups || groups.includes(item.group));
    const preferred = CATEGORY_PRO_PICKS[category] || PRO_UPSELLS[category]?.featured.map(item => item.slug) || [];
    const withMedia = items.filter(item => {
      const media = componentMedia(item);
      return media.light || media.dark || media.animated || media.poster;
    });
    // Curated picks lead, then the latest additions, then everything else, so a
    // category with nothing new in a release still keeps its footer.
    const rank = item => {
      const index = preferred.indexOf(item.slug);
      return index >= 0 ? index : preferred.length + (item.isNew ? 0 : 1);
    };
    const featured = [...withMedia].sort((a, b) => rank(a) - rank(b));
    return [
      category,
      {
        count: items.length,
        noun: config.noun,
        pitch: config.pitch,
        path: PRO_UPSELLS[category]?.path || '/docs/components',
        items: featured.slice(0, 4).map(item => ({
          name: item.name,
          slug: item.slug,
          href: item.href,
          media: componentMedia(item)
        }))
      }
    ];
  })
);

const SHOWCASE_SIZE = 12;

const spread = (items, size) => {
  if (items.length <= size) return items;
  const stride = items.length / size;
  return Array.from({ length: size }, (_, index) => items[Math.floor(index * stride)]);
};

const featuredFirst = (items, section, key = item => item.slug) => {
  const bySlug = new Map(items.map(item => [key(item), item]));
  const featured = (PRO_SHOWCASE[section] || []).map(slug => bySlug.get(slug)).filter(Boolean);
  const rest = spread(
    items.filter(item => !featured.includes(item)),
    SHOWCASE_SIZE * 2
  );
  return [...featured, ...rest];
};

const curated = (section, slug) => {
  const base = `/assets/pro/showcase/${section}/${slug}`;
  if (!hasAsset(`${base}-dark.webp`)) return null;
  return {
    image: `${base}-dark.webp`,
    ...(hasAsset(`${base}-light.webp`) ? { imageLight: `${base}-light.webp` } : {})
  };
};

const SECTION_PATHS = {
  components: '/docs/components',
  blocks: '/docs/blocks',
  'app-ui': '/docs/app-ui',
  templates: '/docs/templates',
  'agent-