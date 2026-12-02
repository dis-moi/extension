import { call, put, take } from '@redux-saga/core/effects';
import { eventChannel, SagaIterator } from '@redux-saga/core';
import { createErrorAction } from 'libs/store/actions/helpers';
import createUnloadListener from 'libs/webext/createUnloadListener';
import asError from 'libs/utils/asError';

function* watchUnloadSaga(): SagaIterator {
  const channel = yield call(() => eventChannel(createUnloadListener));

  while (true) {
    try {
      yield put(yield take(channel));
    } catch (e) {
      yield put(createErrorAction()(asError(e)));
    }
  }
}

export default watchUnloadSaga;
