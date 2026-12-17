import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, resolve } from 'path';

// The Journal handles health information, so it must not carry Meta tracking of any kind.
const ROOT = resolve(__dirname, '../../..');
const SELF = 'noMetaTracking.test.ts';
const TEXT_FILE = /\.(ts|tsx|js|jsx|mjs|cjs|html|json|toml|sql|css|txt|xml)$/;
const FORBIDDEN: [string, RegExp][] = [
  ['Meta Pixel call', /\bfbq\s*\(|\b_fbq\b|window\.fbq/],
  ['Meta Pixel library', /fbevents(\.js)?|connect\.facebook\.net/i],
  ['Meta tracking endpoint', /facebook\.com\/tr\b|graph\.facebook\.com/i],
  ['Meta dataset id', /1602278094825338/],
  ['Meta event name', /CompleteRegistration|SubmitApplication/],
  ['Meta Pixel module', /metaPixel|MetaPixel|META_PIXEL/],
  ['Meta server credentials', /META_(ACCESS_TOKEN|PIXEL|CAPI)|FB_(ACCESS_TOKEN|PIXEL)/],
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name.startsWith('.')) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return TEXT_FILE.test(name) && name !== SELF ? [path] : [];
  });
}

const shipped = [
  join(ROOT, 'index.html'),
  ...['src', 'public', 'supabase', 'scripts'].flatMap((dir) => files(join(ROOT, dir))),
];

describe('no Meta tracking in the Journal', () => {
  it('scans the app, public files and backend functions', () => {
    expect(shipped.length).toBeGreaterThan(100);
    expect(shipped.some((path) => path.includes('supabase/functions'))).toBe(true);
  });

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    const hits = shipped.filter((path) => pattern.test(readFileSync(path, 'utf8')));
    expect(hits.map((path) => path.replace(ROOT + '/', ''))).toEqual([]);
  });

  it('page security policy allows no Meta hosts', () => {
    const csp = readFileSync(join(ROOT, 'src/components/security/SecurityHeaders.tsx'), 'utf8');
    expect(csp).toContain('Content-Security-Policy');
    expect(csp).not.toMatch(/facebook|fbcdn|meta\.com/i);
  });

  it('signup still counts the campaign step', () => {
    const auth = readFileSync(join(ROOT, 'src/contexts/AuthContext.tsx'), 'utf8');
    expect(auth).toContain("trackCampaignStep('signup')");
    expect(auth).toContain('triggerEmailSequence(email, fullName)');
  });
});
