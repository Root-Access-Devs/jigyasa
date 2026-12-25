import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:3150'
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  webServer: { command: 'npm run dev -- --hostname 127.0.0.1 --port 3150', url: baseURL, reuseExistingServer: !process.env.CI },
})
