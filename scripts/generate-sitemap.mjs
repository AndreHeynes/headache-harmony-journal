import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = 'https://journal.headacherecovery.org';

// Keep aligned with App.tsx and PUBLIC_PATHS; omit noindex pages,
// sign-in flows, and every authenticated or administrative screen.
export const SITEMAP_PATHS = [
  '/',
  '/try',
  '/sample-report',
  '/clinicians',
  '/signup',
  '/policy',
];

export function generateSitemap() {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...SITEMAP_PATHS.map(path => `  <url><loc>${BASE_URL}${path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  mkdirSync(resolve('public'), { recursive: true });
  writeFileSync(resolve('public/sitemap.xml'), generateSitemap());
  console.log(`sitemap.xml written (${SITEMAP_PATHS.length} public pages)`);
}