// proptastic.io: static pages, deployed to Cloudflare Pages (.github/workflows/deploy.yml).
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://proptastic.io',
  trailingSlash: 'always',
});
