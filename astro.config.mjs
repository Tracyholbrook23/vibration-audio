// @ts-check
import { defineConfig } from 'astro/config';
import wix from '@wix/astro';
import wixPages from '@wix/astro-pages';
import react from '@astrojs/react';
import wixHostingAdapter from '@wix/astro-wix-hosting-adapter';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [wix(), wixPages(), react()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),
  output: 'server',

  image: {
    domains: ['static.wixstatic.com'],
  },

  // Old duplicate pages on the current Wix site, sent to their real equivalents
  redirects: {
    '/blank-3': '/',
    '/dc-audio-subwoofers': '/shop',
    '/dc-audio-amplifiers': '/shop-1',
  },

  vite: {
    plugins: [tailwindcss()],
    // Bundle the Wix cart packages up front so the dev server never reloads mid-session
    optimizeDeps: {
      include: ['@wix/ecom', '@wix/redirects', '@wix/stores'],
    },
  },
});
