import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  outDir: 'dist',
  target: 'ES2022',
  platform: 'neutral',
  external: ['zod'],
  noExternal: [],
  esbuildOptions(options) {
    options.banner = {
      js: '// AlgoVerse Trace Protocol v1.0',
    };
  },
});
