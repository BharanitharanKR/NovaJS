import { defineConfig } from 'vitest/config';

// The plugin's own unit tests (`pnpm test:unit`). The example apps under
// examples/* carry their own vitest configs and run through `pnpm test`.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // Most of these suites boot a Vite server, a build or a child process;
    // under a parallel turbo run with coverage on CI they pass the 5s default.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
