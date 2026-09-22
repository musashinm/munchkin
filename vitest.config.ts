import { defineConfig } from 'vitest/config'

// Unit tests cover the pure game logic in src/game only; no DOM, no components.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/__tests__/*.test.ts'],
  },
})
