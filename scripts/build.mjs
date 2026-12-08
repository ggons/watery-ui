import { build } from 'esbuild';

const common = {
  entryPoints: ['src/components/index.ts'],
  bundle: true,
  jsx: 'automatic',
  target: 'es2017',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  logLevel: 'info',
};

await Promise.all([
  build({ ...common, format: 'esm', outfile: 'dist/index.mjs' }),
  build({ ...common, format: 'cjs', outfile: 'dist/index.cjs' }),
]);
