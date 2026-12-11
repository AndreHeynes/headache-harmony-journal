import { beforeEach, describe, expect, it, vi } from 'vitest';

const canTrack = vi.fn();
// Minimal browser stand-ins: the project's tests run without a DOM.
const scripts: { src: string }[] = [];
const store = new Map<string, string>();
vi.stubGlobal('window', { location: { search: '' } });
vi.stubGlobal('document', { createElement: () => ({ src: '' }), head: { appendChild: (el: { src: string }) => scripts.push(el) } });
vi.stubGlobal('sessionStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
vi.mock('../consent', () => ({ canTrack: (...a: unknown[]) => canTrack(...a) }));

import { resetMetaPixelForTests, trackPixelPageView, trackRegistration, syncPixelConsent } from '../metaPixel';

const calls = () => (window.fbq?.queue ?? []) as unknown[][];
const named = (name: string) => calls().filter(c => c[0] === 'track' && c[1] === name);

beforeEach(() => {
  resetMetaPixelForTests();
  store.clear();
  canTrack.mockReset();
  scripts.length = 0;
});

describe('Meta Pixel', () => {
  it('does not load or send anything without advertising permission', async () => {
    canTrack.mockResolvedValue(false);
    await trackPixelPageView('/signup');
    await trackRegistration();
    expect(window.fbq).toBeUndefined();
    expect(scripts).toHaveLength(0);
  });

  it('sends CompleteRegistration for the journal once per tab', async () => {
    canTrack.mockResolvedValue(true);
    await trackRegistration();
    await trackRegistration();
    const sent = named('CompleteRegistration');
    expect(sent).toHaveLength(1);
    expect(sent[0][2]).toEqual({ content_name: 'journal' });
  });

  it('never sends CompleteRegistration on page load', async () => {
    canTrack.mockResolvedValue(true);
    await trackPixelPageView('/signup');
    expect(named('PageView')).toHaveLength(1);
    expect(named('CompleteRegistration')).toHaveLength(0);
  });

  it('never reports private pages', async () => {
    canTrack.mockResolvedValue(true);
    await trackPixelPageView('/dashboard');
    await trackPixelPageView('/log');
    expect(window.fbq).toBeUndefined();
  });

  it('stops at once when permission is withdrawn', async () => {
    canTrack.mockResolvedValue(true);
    await trackPixelPageView('/');
    canTrack.mockResolvedValue(false);
    await syncPixelConsent('/');
    expect(calls().some(c => c[0] === 'consent' && c[1] === 'revoke')).toBe(true);
  });
});
