import path from 'node:path';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

// What every package runs its specs with. The aliases are read from
// tsconfig.base.json rather than restated: it is the one place they are
// declared for the compiler, and a second list would drift from it.
//
// The base file is named explicitly because each package's own tsconfig
// only includes its own files, while a spec reaches into the others — a
// module of `ui` importing `libs/store` has to resolve from there too.
export default defineConfig({
  plugins: [
    tsconfigPaths({
      projects: [path.resolve(__dirname, 'tsconfig.base.json')],
    }),
  ],
  resolve: {
    alias: [
      {
        find: /^ramda$/,
        replacement: path.resolve(__dirname, 'vitest.ramda.cjs'),
      },
      {
        find: /^ramda-adjunct$/,
        replacement: path.resolve(__dirname, 'vitest.ramda-adjunct.cjs'),
      },
    ],
  },
  test: {
    include: ['**/*.spec.ts', '**/*.spec.tsx'],
  },
});
