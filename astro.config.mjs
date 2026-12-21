import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://stackcostindex.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
