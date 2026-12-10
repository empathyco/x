import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    // Node 25+ ships a built-in `localStorage` global that shadows the jsdom one
    execArgv: ['--no-experimental-webstorage'],
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
})
