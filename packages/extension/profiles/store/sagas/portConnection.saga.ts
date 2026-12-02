import { SagaIterator } from 'redux-saga';
import { call, delay, fork, put, select, takeLatest } from 'redux-saga/effects';
import { AppActionWithMeta } from 'libs/store/actions';
import { connect, CONNECT, disconnected } from 'libs/store/actions/connection';
import watchPortSaga from 'libs/store/sagas/watchPort.saga';
import Logger from 'libs/utils/Logger';
import extensionId from 'app/profiles/extensionId';
import asError from 'libs/utils/asError';
import { isConnected, isConnecting } from '../selectors/connection';

export function* connectSaga(): SagaIterator {
  Logger.info(`Connecting to extension ${extensionId}`);

  try {
    if (!extensionId) {
      throw new Error('Extension ID not configured');
    }
    const id = extensionId;
    const port = yield call(() =>
      browser.runtime.connect(id, { name: `profiles_${Date.now()}` }),
    );
    yield fork(
      watchPortSaga,
      ({ meta }: AppActionWithMeta) => meta?.receiver?.id === extensionId,
      port,
    );
  } catch (e) {
    yield put(disconnected(asError(e)));
  }
}

function* attemptToConnectPeriodicallySaga(): SagaIterator {
  const attemptInterval = 5000;
  while (true) {
    const connecting = yield select(isConnecting);
    const connected = yield select(isConnected);
    if (!connecting && !connected) {
      yield put(connect());
    }
    yield delay(attemptInterval);
  }
}

export default function* portConnectionSaga() {
  yield takeLatest(CONNECT, connectSaga);
  yield fork(attemptToConnectPeriodicallySaga);
}
