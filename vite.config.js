import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { invitation } from './src/data/invitation.js';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

export default defineConfig({
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
  plugins: [react(), tailwindcss(), {
    name: 'invitation-metadata',
    transformIndexHtml(html) {
      const { seo } = invitation;
      return html.replaceAll('__TITLE__', escapeHtml(seo.title))
        .replaceAll('__DESCRIPTION__', escapeHtml(seo.description))
        .replaceAll('__OG_IMAGE__', escapeHtml(seo.siteUrl ? new URL(seo.image, seo.siteUrl).href : seo.image))
        .replace('__CANONICAL__', seo.siteUrl ? `<link rel="canonical" href="${escapeHtml(seo.siteUrl)}"><meta property="og:url" content="${escapeHtml(seo.siteUrl)}">` : '');
    },
  }],
});
