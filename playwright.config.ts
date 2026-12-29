import { defineConfig } from "@playwright/test";

import { backendUrl } from "./e2e/backendUrl";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8081",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "npx expo start --web --no-dev --minify --host localhost --port 8081",
    url: "http://127.0.0.1:8081/login",
    reuseExistingServer: false,
    env: { MYDRTV_API_URL: backendUrl },
    timeout: 120_000,
  },
});
