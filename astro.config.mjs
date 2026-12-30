// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://c-a-m-e-l.org/',
  integrations: [
    mdx(),
    // arenaOS is a plain page in public/, so the sitemap has to be told about it
    sitemap({ customPages: ['https://c-a-m-e-l.org/arena-os'] })],
});