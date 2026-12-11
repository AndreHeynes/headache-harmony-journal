import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { onConsentChange } from "@/lib/consent";
import { syncPixelConsent, trackPixelPageView } from "@/lib/metaPixel";

/** Reports public page views to Meta when the visitor's advertising choice allows it. Renders nothing. */
export function MetaPixel() {
  const { pathname } = useLocation();
  useEffect(() => { void trackPixelPageView(pathname); }, [pathname]);
  useEffect(() => onConsentChange(() => { void syncPixelConsent(window.location.pathname); }), []);
  return null;
}
