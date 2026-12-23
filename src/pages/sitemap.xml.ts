// The pages a search engine should know about.
import type { APIRoute } from 'astro';

const pages = ['/', '/how-it-works/', '/how-sure/', '/privacy/'];

export const GET: APIRoute = ({ site }) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      pages.map((page) => `  <url><loc>${new URL(page, site)}</loc></url>`).join('\n') +
      '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml' } },
  );
