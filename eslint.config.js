import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', '.tools', 'playwright-report', 'test-results', '*.cjs'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/{domain,content,application}/**/*.ts'],
    rules: {
      // Le regole del gioco devono essere deterministiche e indipendenti dal browser.
      'no-restricted-globals': ['error', 'window', 'document', 'navigator', 'localStorage', 'performance', 'requestAnimationFrame', 'setTimeout', 'setInterval'],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: 'Usa world.rng.' }, { object: 'Date', property: 'now' }],
    },
  },
);
