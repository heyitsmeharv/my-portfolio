import { defineConfig, devices } from "@playwright/test";

// In the pipeline, SITE_HOST is set and the tests run against the site that
// was just deployed. Locally, they test whatever vite preview is serving from
// dist/.
const { SITE_HOST, CI } = process.env;
const deployed = Boolean(SITE_HOST);

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.js",
  forbidOnly: Boolean(CI),
  // A blip on the network shouldn't fail the stage.
  retries: CI ? 2 : 0,
  reporter: CI ? "list" : "html",
  use: {
    baseURL: deployed ? `https://${SITE_HOST}` : "http://localhost:4173",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: deployed
    ? undefined
    : {
        command: "npm run preview -- --port 4173 --strictPort",
        url: "http://localhost:4173",
        reuseExistingServer: true,
      },
});
