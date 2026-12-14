import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  testMatch: '**/*.e2e.ts',
  use: {
    baseURL: 'http://127.0.0.1:4197',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4197 --strictPort',
    url: 'http://127.0.0.1:4197',
  },
})
