import { defineConfig } from 'astro/config';

// Static-first rendering (CREATIVE-BRIEF §8.6). All CSS is inlined so the
// first paint needs zero render-blocking stylesheet requests — arrival is
// the brand (DESIGN-SYSTEM principle 2).
export default defineConfig({
  site: 'https://ashik.co',
  output: 'static',
  compressHTML: true,
  // Canonical URL form is trailing-slash (SEO-03): /story/, /now/, /fuel/,
  // /contact/. This makes Astro emit directory-style output (already the
  // build's behavior) and matches internal links + sitemap + canonical tags.
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
});
