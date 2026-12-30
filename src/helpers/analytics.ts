/**
 * Thin wrapper around @quiet-ly/analytics.
 * Provides a backwards-compatible singleton API so existing
 * component imports (`Analytics.track`, `Analytics.pageview`) continue to
 * work without changes.
 */
import { Analytics as QuietlyAnalytics } from "@quiet-ly/analytics";
import { isLiveSite } from "./site";

const endpoint = import.meta.env.VITE_QUIET_LY_ENDPOINT ?? "";
const appId = import.meta.env.VITE_QUIET_LY_APP_ID ?? "portfolio";
// Only the live site sends analytics, so testing never shows up in the numbers.
const analyticsDisabled = !isLiveSite;

export const _analyticsInstance = new QuietlyAnalytics({
  endpoint,
  appId,
});

type EventParams = Record<string, unknown>;

export const Analytics = {
  /** Track a custom event */
  track(name: string, params: EventParams = {}) {
    if (analyticsDisabled) return;
    _analyticsInstance.track(name, params);
  },

  /** Track a page view (called from App-level route handler) */
  pageview(path?: string) {
    if (analyticsDisabled) return;
    _analyticsInstance.pageview(path ?? window.location.pathname);
  },

  start() {
    if (analyticsDisabled) return;
    _analyticsInstance.start?.();
  },

  stop() {
    _analyticsInstance.stop?.();
  },
};
