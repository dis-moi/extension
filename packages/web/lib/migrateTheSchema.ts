import 'server-only';
import { Cause, Effect, Exit } from 'effect';
import { migrate } from '@dismoi/web/server/infrastructure/sql/Migrations';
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

export const migrateTheSchema = async (): Promise<void> => {
  const exit = await runtime.runPromiseExit(announced);
  if (Exit.isSuccess(exit)) return;

  const failure = Cause.squash(exit.cause);
  reportDefect(failure);
  throw failure;
};
