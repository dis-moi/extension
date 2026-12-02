import { mergeConfig } from 'vitest/config';
import shared from '../../vitest.shared';

export default mergeConfig(shared, {
  test: {
    // Next writes its build here, and a compiled copy of a spec is not a
    // spec.
    exclude: ['node_modules/**', '.next/**'],
    // The differential tests query MySQL: the one-second default would fail
    // them on the latency of the first call alone.
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // The integration specs seed and empty the same tables of dismoi_test.
    // Run in parallel they tread on each other — a failure that shows up one
    // run in three and says nothing about the code.
    fileParallelism: false,
  },
});
