// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  ignores: [
    'docs/**',
    'tests/validacio/**',
    '.referencia/**',
    '.referencia-pas/**',
    '.referencia-passos/**',
    '.captures-validacio/**',
    '.eines/**',
  ],
});
