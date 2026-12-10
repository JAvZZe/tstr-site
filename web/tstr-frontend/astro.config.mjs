// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  output: 'server', // Enable SSR (all pages server-rendered)
  adapter: cloudflare({
    routes: {
      extend: {
        exclude: [
          { pattern: '/_astro/*' },
          { pattern: '/favicon*' },
          { pattern: '/robots.txt' },
          { pattern: '/sitemap*' },
          { pattern: '/llms.txt' },
          { pattern: '/security.txt' },
          { pattern: '/.well-known/*' },
          { pattern: '/ads.txt' },
          // Prerendered content pages:
          { pattern: '/blog/*' },
          { pattern: '/standards/*' },
          { pattern: '/environmental-testing/*' },
          { pattern: '/press/*' },
          { pattern: '/saudi-energy-hub/*' },
          { pattern: '/browse/*' },
          { pattern: '/testing/*' },
          { pattern: '/company/*' },
          { pattern: '/listing/*' },
          { pattern: '/hydrogen-testing' },
          { pattern: '/europe-pseo' },
          { pattern: '/privacy' },
          { pattern: '/terms' },
          { pattern: '/pricing' },
          { pattern: '/contact' },
        ],
      },
    },
  }),
  integrations: [react(), tailwind()],
  build: {
    defaultDocumentHead: {
      children: [
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
        },
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' }
        },
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
        }
      ]
    }
  },
  vite: {
    server: {
      allowedHosts: ['.netlify.app', '.pages.dev'],
    },
  },
});
