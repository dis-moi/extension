import { call, put, take, select } from '@redux-saga/core/effects';
import { eventChannel, SagaIterator } from '@redux-saga/core';
import createActivatedTabListener from 'libs/webext/createActivatedTabListener';
import { tabActivated } from 'libs/store/actions';
import { createErrorAction } from 'libs/store/actions/helpers';
import { disable } from 'libs/webext/action';
import { resetBadge } from '@dismoi/domain/badge';
import { isOptionsPage } from 'libs/webext/createMessageHandler';
import { Level } from 'libs/utils/Logger';
import { getTabById } from 'app/background/store/selectors/tabs';
import asError from 'libs/utils/asError';

export default function* (): SagaIterator {
  const channel = yield call(() => eventChannel(createActivatedTabListener));

  while (true) {
    try {
      const tabId = yield take(channel);
      const tab = yield select(getTabById(tabId));
      if (tab && tab.url) {
        yield put(
          tabActivated({
            ...tab,
            options: isOptionsPage(tab.url),
          }),
        );
      }

      if (!tab || !tab.url) {
        yield call(resetBadge, tabId);
        yield call(disable, tab);
      }
    } catch (e) {
      yield put(createErrorAction()(asError(e), { severity: Level.ERROR }));
    }
  }
}
