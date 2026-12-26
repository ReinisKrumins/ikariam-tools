const eslint = require('@eslint/js');
const globals = require('globals');

// Names have at least three letters. STYLE.md says what each of these shorter ones stands for.
const shortNames = ['a', 'b', 'i', 'id', 'x', 'y'];

module.exports = [
  { ignores: ['tests/fixtures/', 'tests/out/'] },
  eslint.configs.recommended,
  {
    rules: {
      'id-length': ['error', { min: 3, properties: 'never', exceptions: shortNames }],
      curly: 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'one-var': ['error', 'never'],
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
    },
  },
  {
    files: ['phone-view/**/*.js', 'tools/**/*.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
  {
    files: ['eslint.config.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
];
