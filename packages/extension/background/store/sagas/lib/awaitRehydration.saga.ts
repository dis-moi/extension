import { SagaIterator } from 'redux-saga';
import { select, take } from '@redux-saga/core/effects';
import { REHYDRATE } from 'redux-persist/es/constants';
import Logger from 'libs/utils/Logger';
import { isRehydrated } from 'app/background/store/selectors';

function* awaitRehydrationSaga(): SagaIterator {
  Logger.debug('Checking store rehydratation ...');
  const rehydrated = yield select(isRehydrated);
  Logger.debug(`Store is ${rehydrated ? '' : 'not '}rehydrated!`);
  if (!rehydrated) {
    Logger.debug('Waiting for store rehydratation ...');
    yield take(REHYDRATE);
  }
  Logger.info('Store rehydrated check done');
}

export default awaitRehydrationSaga;
