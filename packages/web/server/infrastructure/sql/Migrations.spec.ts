import { describe, expect, it } from 'vitest';
import { MysqlMigrator } from '@effect/sql-mysql2';
import { Exit } from 'effect';
import { aMigrationFailedIn } from './Migrations';

describe('telling a failed migration from the other outcomes of a start', () => {
  describe('when every migration passed', () => {
    it('sees no failed migration', () => {
      expect(aMigrationFailedIn(Exit.succeed([]))).toBe(false);
    });
  });

  describe('when a migration failed', () => {
    it('sees the failed migration', () => {
      const failed = Exit.fail(
        new MysqlMigrator.MigrationError({
          kind: 'Failed',
          message: 'Migration "2_break" failed',
        }),
      );

      expect(aMigrationFailedIn(failed)).toBe(true);
    });
  });

  describe('when the database could not be reached', () => {
    it('sees no failed migration', () => {
      const unreachable = Exit.fail(new Error('connect ECONNREFUSED'));

      expect(aMigrationFailedIn(unreachable)).toBe(false);
    });
  });
});
