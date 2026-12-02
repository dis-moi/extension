import { mergeConfig } from 'vitest/config';
import shared from '../../vitest.shared';

export default mergeConfig(shared, {
  test: {
    environment: 'jsdom',
    // test/app predates the convention of a spec next to what it tests, and
    // its files carry no `.spec` in their names. test/fakers and
    // test/integration sit beside it and are not suites.
    include: ['**/*.spec.ts', '**/*.spec.tsx', 'test/app/**/*.ts'],
    exclude: ['node_modules/**', '.output/**', '.wxt/**'],
    env: {
      // call.ts builds its addresses by concatenation: an empty origin keeps
      // the specs from depending on whichever `.env` happens to be loaded.
      BACKEND_ORIGIN: '',
    },
  },
});
