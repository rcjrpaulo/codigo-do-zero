import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

/** Pastas que uma camada não pode importar (o sentido das dependências está em docs/agents/architecture.md). */
const semImportar = (padroes, motivo) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: padroes, message: motivo }] }],
});

export default defineConfig([
  globalIgnores(['**/dist*/**', '**/coverage/**', '**/.tmp/**', '.chrome-teste/**']),
  js.configs.recommended,
  {
    name: 'projeto/base',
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

  // Rodam no Node: geração do site, scripts e testes.
  {
    name: 'projeto/node',
    files: ['scripts/**', 'test/**', '*.mjs'],
    languageOptions: { globals: globals.node },
  },

  // Vai para o navegador.
  {
    name: 'projeto/navegador',
    files: ['src/js/**'],
    languageOptions: { globals: globals.browser },
    rules: semImportar(['node:*', '**/scripts/**'], 'src/js vai para o navegador: só importa de src/js.'),
  },

  // Regras do curso (correção, progresso, erros): também rodam no build e nos testes, por isso sem tela.
  {
    name: 'projeto/nucleo',
    files: ['src/js/nucleo/**'],
    languageOptions: {
      globals: {
        ...Object.fromEntries(Object.keys(globals.browser).map(g => [g, 'off'])),
        ...globals['shared-node-browser'],
      },
    },
    rules: {
      'no-console': 'error',
      ...semImportar(['node:*', '../*', '**/scripts/**'], 'src/js/nucleo só pode importar de src/js/nucleo.'),
    },
  },

  // Tabela de regras (mensagem do Python -> explicação em português): a ordem importa, e dividir esconderia isso.
  { name: 'projeto/tabela-de-erros', files: ['src/js/nucleo/erros-python.js'], rules: { 'max-lines': 'off' } },

  // Roda dentro do Web Worker, que não enxerga a página.
  { name: 'projeto/worker', files: ['src/js/py-worker.js'], languageOptions: { globals: globals.worker } },

  // Páginas e modelos são texto e HTML em template: dividir separaria a abertura do fechamento das tags.
  {
    name: 'projeto/paginas',
    files: ['scripts/paginas/**', 'scripts/lib/modelos/**'],
    rules: { 'max-lines-per-function': 'off' },
  },

  // Teste é tabela de casos e laços aninhados: o que importa é cobrir tudo, não o tamanho.
  {
    name: 'projeto/testes',
    files: ['test/**', 'scripts/e2e/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off', 'max-depth': 'off', complexity: 'off' },
  },
  // Abrem o Chrome: parte do código roda dentro da página (page.evaluate).
  {
    name: 'projeto/dentro-do-chrome',
    files: ['scripts/e2e.mjs', 'scripts/e2e/**', 'scripts/foto.mjs', 'test/apoio/navegador.mjs'],
    languageOptions: { globals: globals.browser },
  },
  prettier,
]);
