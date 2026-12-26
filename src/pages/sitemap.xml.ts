import type { APIRoute } from 'astro';
import catalog from '../../data/calculators/catalog.json';
import { SITE_URL } from '../lib/schema';

// /embed/ is intentionally excluded: it is noindex,follow (iframe embed widget), and listing it
// in sitemap.xml triggers Search Console "Submitted URL marked 'noindex'" errors.
export const GET: APIRoute = () => {
  const staticPaths = [
    '/',
    '/compare/make-vs-zapier-vs-elevenlabs-vs-kinsta-vs-cloudways/',
    '/about/',
    '/disclosure/',
    '/privacy/',
    '/terms/',
    '/data/', '/compare/make-vs-zapier/', '/compare/openai-vs-anthropic-api/',
    '/compare/n8n-cloud-vs-self-hosted-railway/',
    '/compare/openai-vs-anthropic-vs-grok-api-pricing/', '/updates/', '/advertise/',
  ];
  const calcPaths = catalog.calculators.map((c) => `/${c.slug}/`);
  const all = [...staticPaths, ...calcPaths];
  const lastmod = catalog.lastVerifiedDate;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    (p) => `  <url>
    <loc>${SITE_URL}${p}</loc>
    <lastmod>${p === '/' || p === '/updates/' || p === '/compare/make-vs-zapier/' ? '2026-12-24' : lastmod}</lastmod>
    <changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p === '/' ? '1.0' : p.startsWith('/compare/') ? '0.9' : p.includes('calculator') ? '0.8' : '0.4'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
