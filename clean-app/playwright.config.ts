import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4179',
    trace: 'on-first-retry',
    launchOptions: {
      args: ['--no-proxy-server']
    }
  },
  webServer: {
    // Requires a production build first: npm run build
    command: 'npx next start --hostname 127.0.0.1 --port 4179',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false
  }
});
