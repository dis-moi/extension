import { MysqlMigrator } from '@effect/sql-mysql2';
import { Cause, Effect, Exit } from 'effect';
import { SqlClient } from 'effect/sql';
import indexSubscriptionDates from './migrations/1_index_subscription_dates';

export const MIGRATIONS_TABLE = 'effect_sql_migrations';

type Migration = Effect.Effect<unknown, unknown, SqlClient.SqlClient>;

const identifierOf = (key: string): number =>
  Number(key.slice(0, key.indexOf('_')));

const forgetFrom = (identifier: number) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    yield* sql`
      DELETE FROM ${sql(MIGRATIONS_TABLE)}
       WHERE migration_id >= ${identifier}
    `;
  });

// The migrator records the pending migrations first and counts on a rollback
// to forget them when one fails. MySQL commits as soon as it meets an ALTER or
// a CREATE, so the record would survive and the migration never run again.
const retriedAfterAFailure = (key: string, migration: Migration): Migration =>
  migration.pipe(
    Effect.onError(() => Effect.ignore(forgetFrom(identifierOf(key)))),
  );

export const applyMigrations = (migrations: Record<string, Migration>) =>
  MysqlMigrator.run({
    loader: MysqlMigrator.fromRecord(
      Object.fromEntries(
        Object.entries(migrations).map(([key, migration]) => [
          key,
          retriedAfterAFailure(key, migration),
        ]),
      ),
    ),
    table: MIGRATIONS_TABLE,
  });

export const migrate = applyMigrations({
  '1_index_subscription_dates': indexSubscriptionDates,
});

export const aMigrationFailedIn = (
  exit: Exit.Exit<unknown, unknown>,
): boolean =>
  Exit.isFailure(exit) &&
  Cause.squash(exit.cause) instanceof MysqlMigrator.MigrationError;
