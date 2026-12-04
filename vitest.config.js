import { defineConfig } from 'vitest/config'

// Separate from vite.config.js: Vitest 3 (pinned for Node 23 support) bundles
// Vite 7, which the Vite 8 React plugin does not target, so JSX is compiled
// here with esbuild's automatic runtime instead.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
})
