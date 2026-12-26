import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Percorsi relativi: funziona su https://<utente>.github.io/<qualsiasi-repo>/
  base: './',
  build: { target: 'es2022' },
  test: {
    include: ['tests/{unit,integration,contract,performance}/**/*.test.ts'],
    // Le partite simulate durano minuti di gioco: sotto carico servono più dei 5 s predefiniti.
    testTimeout: 30_000,
    coverage: {
      include: ['src/domain/**', 'src/application/**', 'src/content/**'],
      thresholds: { statements: 90, branches: 80, functions: 90, lines: 90 },
    },
  },
});
