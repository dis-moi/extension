import { mergeConfig } from 'vitest/config';
import shared from '../../vitest.shared';

export default mergeConfig(shared, {
  test: {
    // Next writes its build here, and a compiled copy of a spec is not a
    // spec.
    exclude: ['node_modules/**', '.next/**'],
  },
});
