import { SagaIterator } from 'redux-saga';
import { takeLatest, call, put, select } from 'redux-saga/effects';
import Tab from '@dismoi/domain/tab';
import openOptions, { getOptionsUrl } from 'libs/webext/openOptionsTab';
import {
  OPTIONS_REQUESTED,
  optionsTabOpened,
  optionsTabOpenFailed,
  OptionsRequestedAction,
} from 'libs/store/actions';
import { getOptionsTab } from 'app/background/store/selectors/tabs';
import asError from 'libs/utils/asError';

function* openOptionsSaga({
  payload: { pathname, params },
}: OptionsRequestedAction): SagaIterator {
  try {
    let tab = yield select(getOptionsTab);
    const url = getOptionsUrl(pathname, params);
    if (tab) {
      const { index } = yield call(browser.tabs.get, tab.id);
      yield call(browser.tabs.highlight, {
        windowId: tab.windowId,
        tabs: [index],
      });
      if (url !== tab.url) {
        yield call(chrome.tabs.update, tab.id, {
          url,
        });
      }
    } else {
      tab = yield call(openOptions, pathname, params);
    }

    if (tab && tab.id) {
      yield put(optionsTabOpened({ ...(tab as Tab), url }));
    }
  } catch (error) {
    yield put(optionsTabOpenFailed(asError(error)));
  }
}

export default function* optionsRootSaga() {
  yield takeLatest(OPTIONS_REQUESTED, openOptionsSaga);
}
