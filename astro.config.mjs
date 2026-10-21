// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  // Old duplicate pages on the current Wix site, sent to their real equivalents
  redirects: {
    '/blank-3': '/',
    '/dc-audio-subwoofers': '/shop',
    '/dc-audio-amplifiers': '/shop-1',
  },

  vite: {
    plugins: [tailwindcss()]
  }
});
