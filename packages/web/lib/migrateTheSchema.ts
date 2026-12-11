import 'server-only';
import { Cause, Effect, Exit } from 'effect';
import {
  aMigrationFailedIn,
  migrate,
} from '@dismoi/web/server/infrastructure/sql/Migrations';
import { runtime } from './effect';
import { reportDefect } from './sentryEffect';

const announced = migrate.pipe(
  Effect.tap((applied) =>
    Effect.logInfo(
      `Schema migrations applied: ${
        applied.map(([, name]) => name).join(', ') || 'none'
      }`,
    ),
  ),
);

/**
 * Rejects only when a migration failed: the schema is then in a state no
 * version of the code was written for. An unreachable database leaves it as
 * it was, and the migrations wait for the next start.
 */
export const migrateTheSchema = async (): Promise<void> => {
  const exit = await runtime.runPromiseExit(announced);
  if (Exit.isSuccess(exit)) return;

  const failure = Cause.squash(exit.cause);
  reportDefect(failure);

  if (aMigrationFailedIn(exit)) throw failure;

  Effect.runSync(
    Effect.logError('The schema migrations could not be attempted', failure),
  );
};
