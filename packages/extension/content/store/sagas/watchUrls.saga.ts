import { call, put, take } from '@redux-saga/core/effects';
import { eventChannel, SagaIterator } from '@redux-saga/core';
import createUrlListener from 'libs/webext/createUrlListener';
import { createErrorAction } from 'libs/store/actions/helpers';
import asError from 'libs/utils/asError';

function* watchUrlsSaga(): SagaIterator {
  const channel = yield call(() => eventChannel(createUrlListener));

  while (true) {
    try {
      yield put(yield take(channel));
    } catch (e) {
      yield put(createErrorAction()(asError(e)));
    }
  }
}

export default watchUrlsSaga;
