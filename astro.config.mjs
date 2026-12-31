import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://dotnova.cv',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});






