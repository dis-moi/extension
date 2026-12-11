process.env['DISMOI_DB_PORT'] = process.env['DISMOI_DB_PORT_TEST'] ?? '3311';
process.env['DISMOI_DB_NAME'] = 'dismoi_test';

import { assert, layer } from '@effect/vitest';
import { afterAll, beforeEach } from 'vitest';
import { Effect } from 'effect';
import { SqlClient } from 'effect/sql';
import { DatabaseLive } from '../infrastructure/sql/Database';
import {
  MIGRATIONS_TABLE,
  applyMigrations,
  migrate,
} from '../infrastructure/sql/Migrations';

const indexedColumnsOfSubscription = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql<{ column_name: string }>`
    SELECT COLUMN_NAME AS column_name
      FROM information_schema.statistics
     WHERE table_schema = DATABASE()
       AND table_name = 'subscription'
       AND seq_in_index = 1
  `;
  return rows.map((row) => row.column_name);
});

const dropIndexesOn = (column: string) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const indexes = yield* sql<{ index_name: string }>`
      SELECT INDEX_NAME AS index_name
        FROM information_schema.statistics
       WHERE table_schema = DATABASE()
         AND table_name = 'subscription'
         AND seq_in_index = 1
         AND column_name = ${column}
    `;
    for (const { index_name } of indexes) {
      yield* sql`ALTER TABLE subscription DROP INDEX ${sql(index_name)}`;
    }
  });

const backToTheInheritedSchema = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`DROP TABLE IF EXISTS ${sql(MIGRATIONS_TABLE)}`;
  yield* sql`DROP TABLE IF EXISTS migration_probe`;
  yield* dropIndexesOn('created');
  yield* dropIndexesOn('updated');
});

const recordedMigrations = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql<{ name: string }>`
    SELECT name FROM ${sql(MIGRATIONS_TABLE)} ORDER BY migration_id
  `;
  return rows.map((row) => row.name);
});

const restoreTheInheritedSchema = () =>
  Effect.runPromise(
    backToTheInheritedSchema.pipe(Effect.provide(DatabaseLive)),
  );

layer(DatabaseLive)('the schema migrations', (it) => {
  beforeEach(restoreTheInheritedSchema);
  afterAll(restoreTheInheritedSchema);

  it.effect('index the creation and update dates of the subscriptions', () =>
    Effect.gen(function* () {
      yield* migrate;

      const indexed = yield* indexedColumnsOfSubscription;
      assert.include(indexed, 'created');
      assert.include(indexed, 'updated');
    }),
  );

  it.effect('report the migrations they applied', () =>
    Effect.gen(function* () {
      const applied = yield* migrate;

      assert.deepStrictEqual(
        applied.map(([, name]) => name),
        ['index_subscription_dates'],
      );
    }),
  );

  it.effect('apply nothing to a schema already up to date', () =>
    Effect.gen(function* () {
      yield* migrate;

      assert.deepStrictEqual(yield* migrate, []);
    }),
  );

  it.effect('accept the indexes somebody created by hand beforehand', () =>
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql`
        ALTER TABLE subscription
          ADD INDEX by_hand_created (created),
          ADD INDEX by_hand_updated (updated)
      `;

      yield* migrate;

      const indexed = yield* indexedColumnsOfSubscription;
      assert.strictEqual(
        indexed.filter((column) => column === 'created').length,
        1,
      );
      assert.strictEqual(
        indexed.filter((column) => column === 'updated').length,
        1,
      );
    }),
  );

  it.effect('try again later a migration that failed', () =>
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      const failing = applyMigrations({
        '1_create_probe': sql`CREATE TABLE migration_probe (id INT)`,
        '2_break': sql`ALTER TABLE migration_probe ADD COLUMN id INT`,
      });

      const outcome = yield* Effect.exit(failing);

      assert.isTrue(outcome._tag === 'Failure');
      assert.deepStrictEqual(yield* recordedMigrations, ['create_probe']);
    }),
  );
});
