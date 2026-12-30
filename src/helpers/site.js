// The only host that talks to the real APIs (likes, analytics, contact).
// Beta and live run the same build, so this is decided in the browser from
// the host the page was loaded from. Localhost and beta get a quiet version
// of each feature instead of an error.
const LIVE_HOSTS = ["www.heyitsmeharv.com"];

export const isLiveSite =
  typeof window !== "undefined" &&
  LIVE_HOSTS.includes(window.location.hostname);
