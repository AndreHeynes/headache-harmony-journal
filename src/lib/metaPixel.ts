// Meta Pixel for the journal. Loads only with advertising permission (src/lib/consent.ts),
// never in demo/capture mode, and reports page views for public pages only so that
// private health screens are never described to Meta.
import { canTrack } from './consent';
import { isPublicPath } from './publicRoutes';
import { isDemoMode } from './demoMode';
import { isCaptureMode } from './captureMode';

export const META_PIXEL_ID = '1602278094825338';
const REGISTRATION_KEY = 'journal-meta-registration-sent';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

let started = false;
let revoked = false;
let lastPageView: string | null = null;

function start() {
  if (started) return;
  started = true;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  // Page views are sent by hand for public pages only; no automatic button/form/metadata collection.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq = fbq;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  fbq('set', 'autoConfig', false, META_PIXEL_ID);
  fbq('init', META_PIXEL_ID, {}, { agent: 'lovable' });
}

/** True when this visitor may be reported to Meta right now; loads or re-enables the pixel if so. */
async function ready(): Promise<boolean> {
  if (typeof window === 'undefined' || isDemoMode() || isCaptureMode()) return false;
  if (!(await canTrack('advertising'))) return false;
  start();
  if (revoked) { window.fbq?.('consent', 'grant'); revoked = false; }
  return true;
}

/** Page view for public pages only. Private screens are never reported. */
export async function trackPixelPageView(pathname: string) {
  if (!isPublicPath(pathname) || lastPageView === pathname) return;
  if (!(await ready()) || lastPageView === pathname) return;
  lastPageView = pathname;
  window.fbq?.('track', 'PageView');
}

/** Call after a consent change: stops sending at once on refusal, resumes on acceptance. */
export async function syncPixelConsent(pathname: string) {
  if (await canTrack('advertising')) {
    await trackPixelPageView(pathname);
  } else if (started && !revoked) {
    window.fbq?.('consent', 'revoke');
    revoked = true;
    lastPageView = null;
  }
}

/** Call only after an account was really created. Sends CompleteRegistration at most once per tab. */
export async function trackRegistration() {
  try {
    if (sessionStorage.getItem(REGISTRATION_KEY)) return;
    sessionStorage.setItem(REGISTRATION_KEY, '1');
    if (!(await ready())) return;
    window.fbq?.('track', 'CompleteRegistration', { content_name: 'journal' }, { eventID: crypto.randomUUID() });
  } catch { /* tracking must never break signup */ }
}

/** Test helper. */
export function resetMetaPixelForTests() {
  started = false; revoked = false; lastPageView = null;
  delete window.fbq; delete window._fbq;
}
