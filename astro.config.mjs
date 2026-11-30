// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://marcwong.github.io',
  server: { port: 4000 },
  // Keep whitespace between inline elements (icon + label spacing relies on it).
  compressHTML: false,
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // The Orbit theme SCSS predates the Sass module system.
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div'],
        },
      },
    },
  },
});
