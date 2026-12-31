import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Inline projects inherit this.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    projects: [
      {
        test: { name: 'unit', environment: 'node', include: ['src/**/__tests__/*.test.ts'] },
      },
      {
        plugins: [vue(), tailwindcss()],
        // Vite would find these mid-run on a cold cache (always, in CI) and reload the page under the test.
        optimizeDeps: { include: ['vue', '@vueuse/core'] },
        test: {
          name: 'browser',
          include: ['src/**/__tests__/*.browser.ts'],
          testTimeout: 15_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
