import { call, put, take } from '@redux-saga/core/effects';
import { eventChannel, SagaIterator } from 'redux-saga';
import createActionsListener from 'libs/webext/createActionsListener';
import { From } from 'libs/webext/From';
import asError from 'libs/utils/asError';
import { listenActionFailed, listeningActionsReady } from '../actions';

const createActionsListenerChannel = () => eventChannel(createActionsListener);

const listenActionsFromMessages = (from: From) =>
  function* (): SagaIterator {
    const listenedActionsChannel = yield call(createActionsListenerChannel);

    yield put(
      listeningActionsReady(from, {
        sendToBackground: from === 'content' || from === 'options',
      }),
    );

    while (true) {
      try {
        yield put(yield take(listenedActionsChannel));
      } catch (e) {
        put(listenActionFailed(asError(e)));
      }
    }
  };

export default listenActionsFromMessages;
