import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import pkg from './package.json' with { type: 'json' };
import typescript from '@rollup/plugin-typescript';
import postcss from 'rollup-plugin-postcss';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import terser from '@rollup/plugin-terser';
import replace from '@rollup/plugin-replace';
import { vanillaExtractPlugin } from '@vanilla-extract/rollup-plugin';
import { dts } from 'rollup-plugin-dts';

export default [
  {
    input: 'src/index.ts',
    output: [
      {
        file: pkg.main,
        format: 'cjs',
        sourcemap: true,
        banner: "'use client';",
      },
      {
        file: pkg.module,
        format: 'esm',
        sourcemap: true,
        banner: "'use client';",
      },
    ],
    plugins: [
      vanillaExtractPlugin(),
      peerDepsExternal(),
      resolve(),
      commonjs({
        defaultIsModuleExports: true,
      }),
      replace({
        preventAssignment: true,
      }),
      typescript({
        tsconfig: './tsconfig.json',
        sourceMap: true,
      }),
      postcss({ minimize: true, sourceMap: true }),
      terser({ compress: { directives: false } }),
      {
        // Without the directive, React Server Components evaluate the bundle
        // on the server, where createContext doesn't exist (#177).
        name: 'require-use-client',
        generateBundle(_, bundle) {
          for (const [fileName, chunk] of Object.entries(bundle)) {
            if (chunk.type === 'chunk' && !/^['"]use client['"];/.test(chunk.code)) {
              this.error(`${fileName} must start with 'use client' (#177)`);
            }
          }
        },
      },
    ],

    external: ['react', 'react-dom'],
  },
  {
    input: 'dist/types/src/index.d.ts',
    output: [
      { file: 'dist/index.d.ts', format: 'es' },
      // Same content: under "type": "module", TypeScript only accepts
      // declarations for `require` from a .d.cts file (#253).
      { file: 'dist/index.d.cts', format: 'es' },
    ],
    // Only bare package specifiers are real stylesheets (e.g.
    // '@mantine/core/styles.layer.css'). A relative '.css' specifier is a
    // Vanilla Extract '.css.ts' module whose declarations must be inlined —
    // marking those external leaves dangling imports in dist/index.d.ts,
    // since dist/components/**/ is never emitted.
    external: [/^[^./].*\.css$/],
    plugins: [dts()],
  },
];
