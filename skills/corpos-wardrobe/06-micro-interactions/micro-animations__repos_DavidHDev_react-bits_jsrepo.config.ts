/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/jsrepo.config.ts */
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Output, type RegistryItem, type RegistryItemFile } from 'jsrepo';
import { output } from '@jsrepo/shadcn';
import { type Category, componentMetadata, type Variant } from './src/constants/Information';
import { SOUNDS } from './src/tools/sound-lab/sounds/catalog';
import { fileName, registryName } from './src/tools/sound-lab/export/code';
import { getTypeDependencies } from './src/utils/dependencies.js';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { devDependencies: Record<string, string> };

const SOUND_LANGUAGES = [
  { variant: 'JS', extension: 'js' },
  { variant: 'TS', extension: 'ts' }
] as const;

// devDependencies per registry item name. jsrepo's shadcn output only writes `dependencies`, so these are
// added to the generated item JSON in withLinkedDependencies.
const typeDevDependencies = new Map<string, string[]>();

const soundFile = (extension: string, name: string): RegistryItemFile => ({
  path: `src/sounds/${extension}/${name}.${extension}`,
  target: `@components/sounds/${name}.${extension}`
});

export default defineConfig({
  registry: {
    name: '@react-bits',
    description:
      'An open source collection of animated, interactive & fully customizable React components for building stunning, memorable user interfaces.',
    homepage: 'https://reactbits.dev',
    authors: ['David Haz'],
    bugs: 'https://github.com/DavidHDev/react-bits/issues',
    repository: 'https://github.com/DavidHDev/react-bits',
    tags: [
      'react',
      'javascript',
      'components',
      'web',
      'reactjs',
      'css-animations',
      'component-library',
      'ui-components',
      '3d',
      'ui-library',
      'tailwind',
      'tailwindcss',
      'components',
      'components-library'
    ],
    excludeDeps: ['react'],
    outputs: [withLinkedDependencies(output({ dir: 'public/r', format: true }), 'public/r')],
    items: [
      ...Object.values(componentMetadata).map(component =>
        defineComponent({
          title: component.name,
          description: component.description,
          category: component.category,
          categories: [component.category],
          meta: component.meta,
          variants: component.variants
        })
      ),
      ...defineSoundEngine(),
      ...SOUNDS.map(sound => defineSound(sound))
    ].flat()
  }
});

function defineSoundEngine(): RegistryItem[] {
  return SOUND_LANGUAGES.map(({ variant, extension }) => ({
    title: 'SoundEngine',
    name: `SoundEngine-${variant}`,
    description: 'The tiny Web Audio engine that renders and plays React Bits sounds, with a useSound hook.',
    type: 'registry:component',
    categories: ['Sounds'],
    files: [soundFile(extension, 'react-bits-sound')]
  }));
}

function defineSound(sound: { id: string; name: string; description: string }): RegistryItem[] {
  const title = registryName(sound);
  return SOUND_LANGUAGES.map(({ variant, extension }) => ({
    title,
    name: `${title}-${variant}`,
    description: sound.description,
    type: 'registry:component',
    categories: ['Sounds'],
    registryDependencies: [`SoundEngine-${variant}`],
    files: [soundFile(extension, fileName(sound))]
  }));
}

function withLinkedDependencies(base: Output, dir: string): Output {
  return {
    ...base,
    output: async (registry, options) => {
      await base.output(registry, options);
      for (const item of registry.items) {
        const devDependencies = typeDevDependencies.get(item.name);
        if (!item.registryDepe