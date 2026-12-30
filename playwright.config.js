import { defineConfig, devices } from "@playwright/test";

// In the pipeline, SITE_HOST and CLOUDFRONT_DOMAIN are set and the tests run
// against the site that was just deployed. Chromium is told to connect to the
// cloudfront.net address for SITE_HOST, so the certificate and host are still
// checked, and it works before DNS points at CloudFront. SKIP_BETA_ONLY is set
// on live. Locally, it tests whatever vite preview is serving from dist/.
const { SITE_HOST, CLOUDFRONT_DOMAIN, SKIP_BETA_ONLY, CI } = process.env;
const deployed = Boolean(SITE_HOST && CLOUDFRONT_DOMAIN);

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.js",
  grepInvert: SKIP_BETA_ONLY === "true" ? /@beta-only/ : undefined,
  forbidOnly: Boolean(CI),
  // A blip on the network shouldn't fail the stage and, on live, roll back.
  retries: CI ? 2 : 0,
  reporter: CI ? "list" : "html",
  use: {
    baseURL: deployed ? `https://${SITE_HOST}` : "http://localhost:4173",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    launchOptions: deployed
      ? {
          args: [`--host-resolver-rules=MAP ${SITE_HOST} ${CLOUDFRONT_DOMAIN}`],
        }
      : {},
  },
  webServer: deployed
    ? undefined
    : {
        command: "npm run preview -- --port 4173 --strictPort",
        url: "http://localhost:4173",
        reuseExistingServer: true,
      },
});
