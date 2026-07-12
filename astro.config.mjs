import { defineConfig } from 'astro/config';

// Static-first rendering (CREATIVE-BRIEF §8.6). All CSS is inlined so the
// first paint needs zero render-blocking stylesheet requests — arrival is
// the brand (DESIGN-SYSTEM principle 2).
export default defineConfig({
  site: 'https://ashik.co',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
});
