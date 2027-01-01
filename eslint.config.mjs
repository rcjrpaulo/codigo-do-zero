import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

/** Folders that a layer cannot import (the direction of the dependencies is in docs/agents/architecture.md). */
const withoutImporting = (patterns, reason) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: patterns, message: reason }] }],
});

export default defineConfig([
  globalIgnores(['**/dist*/**', '**/coverage/**', '**/.tmp/**', '.chrome-test/**']),
  js.configs.recommended,
  {
    name: 'project/base',
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },

  // Run in Node: site generation, scripts and tests.
  {
    name: 'project/node',
    files: ['scripts/**', 'test/**', '*.mjs'],
    languageOptions: { globals: globals.node },
  },

  // Goes to the browser.
  {
    name: 'project/browser',
    files: ['src/js/**'],
    languageOptions: { globals: globals.browser },
    rules: withoutImporting(['node:*', '**/scripts/**'], 'src/js goes to the browser: it only imports from src/js.'),
  },

  // Course rules (grading, progress, errors): they also run in the build and in the tests, hence no DOM.
  {
    name: 'project/core',
    files: ['src/js/core/**'],
    languageOptions: {
      globals: {
        ...Object.fromEntries(Object.keys(globals.browser).map(g => [g, 'off'])),
        ...globals['shared-node-browser'],
      },
    },
    rules: {
      'no-console': 'error',
      ...withoutImporting(['node:*', '../*', '**/scripts/**'], 'src/js/core can only import from src/js/core.'),
    },
  },

  // Rule table (Python message -> explanation in Portuguese): order matters, and splitting it would hide that.
  { name: 'project/error-table', files: ['src/js/core/python-errors.js'], rules: { 'max-lines': 'off' } },

  // Runs inside the Web Worker, which cannot see the page.
  { name: 'project/worker', files: ['src/js/py-worker.js'], languageOptions: { globals: globals.worker } },

  // Pages and templates are text and HTML in template literals: splitting would separate opening tags from closing ones.
  {
    name: 'project/pages',
    files: ['scripts/pages/**', 'scripts/lib/templates/**'],
    rules: { 'max-lines-per-function': 'off' },
  },

  // Tests are tables of cases and nested loops: what matters is covering everything, not the size.
  {
    name: 'project/tests',
    files: ['test/**', 'scripts/e2e/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off', 'max-depth': 'off', complexity: 'off' },
  },
  // They open Chrome: part of the code runs inside the page (page.evaluate).
  {
    name: 'project/inside-chrome',
    files: ['scripts/e2e.mjs', 'scripts/e2e/**', 'scripts/screenshot.mjs', 'test/support/browser.mjs'],
    languageOptions: { globals: globals.browser },
  },
  prettier,
]);
