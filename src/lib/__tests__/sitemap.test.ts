import { describe, expect, it } from 'vitest';
import { generateSitemap, SITEMAP_PATHS } from '../../../scripts/generate-sitemap.mjs';
import { PUBLIC_PATHS } from '../publicRoutes';

describe('public search sitemap', () => {
  it('lists only visitor-accessible pages', () => {
    for (const path of SITEMAP_PATHS) {
      expect(PUBLIC_PATHS).toContain(path);
    }
    expect(new Set(SITEMAP_PATHS).size).toBe(SITEMAP_PATHS.length);
  });

  it('includes the journal discovery pages', () => {
    for (const path of ['/', '/signup', '/try', '/sample-report', '/clinicians', '/policy']) {
      expect(SITEMAP_PATHS).toContain(path);
    }
  });

  it('excludes private records, admin screens, sign-in flows and noindex previews', () => {
    for (const path of ['/dashboard', '/log', '/analysis', '/profile', '/data-export',
      '/post-results', '/test-dashboard', '/pilot-testing-prep', '/pain-location',
      '/auth', '/signin', '/demo', '/press-kit']) {
      expect(SITEMAP_PATHS).not.toContain(path);
    }
  });

  it('uses the journal domain without fabricated modification dates', () => {
    const xml = generateSitemap();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
    expect(urls).toEqual(SITEMAP_PATHS.map(path => `https://journal.headacherecovery.org${path}`));
    expect(xml).not.toContain('<lastmod>');
  });
});