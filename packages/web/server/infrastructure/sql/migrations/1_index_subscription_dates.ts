import { Effect } from 'effect';
import { SqlClient } from 'effect/sql';

const DATES = ['created', 'updated'] as const;

const datesAlreadyIndexed = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql<{ column_name: string }>`
    SELECT COLUMN_NAME AS column_name
      FROM information_schema.statistics
     WHERE table_schema = DATABASE()
       AND table_name = 'subscription'
       AND seq_in_index = 1
       AND column_name IN ${sql.in(DATES)}
  `;
  return new Set(rows.map((row) => row.column_name));
});

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const indexed = yield* datesAlreadyIndexed;

  for (const date of DATES) {
    if (indexed.has(date)) continue;

    yield* sql`
      ALTER TABLE subscription
        ADD INDEX ${sql(`subscription_${date}`)} (${sql(date)}),
        ALGORITHM=INPLACE, LOCK=NONE
    `;
  }
});
