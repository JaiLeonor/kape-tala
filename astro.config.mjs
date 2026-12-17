import { defineConfig, fontProviders } from 'astro/config'
import react from '@astrojs/react'

// Builds plain HTML pages; React components marked with a client:* directive also run in the browser.
export default defineConfig({
  integrations: [react()],
  // The fonts are downloaded at build time and served with the site, so no third-party stylesheet
  // holds up the first paint. latin-ext carries the peso sign. No italics: the site has none.
  // The size-matched fallbacks ('... fallback') are declared in global.css instead of generated:
  // Astro measures the first font file it gets, the latin-ext one, which has no a-z, and sized
  // Inter's fallback 25% too wide, so the page still jumped when the fonts arrived.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Young Serif',
      cssVariable: '--font-serif',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['Young Serif fallback', 'Georgia', 'serif'],
      optimizedFallbacks: false,
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-sans',
      weights: [400, 600],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['Inter fallback', 'system-ui', 'sans-serif'],
      optimizedFallbacks: false,
    },
  ],
})
