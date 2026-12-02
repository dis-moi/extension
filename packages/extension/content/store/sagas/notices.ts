import { SagaIterator } from 'redux-saga';
import { all, put, select, takeEvery, takeLatest } from 'redux-saga/effects';
import * as R from 'ramda';
import { StatefulNotice } from '@dismoi/domain/notice';
import { CloseCause } from '@dismoi/domain/ui';
import {
  AppAction,
  close,
  CLOSED,
  ClosedAction,
  CONTEXT_NOT_TRIGGERED,
  FEEDBACK_ON_NOTICE,
  MARK_NOTICE_READ,
  markNoticeRead,
  NO_NOTICES_DISPLAYED,
  NOTICE_UNFOLDED,
  UnfoldNoticeAction,
} from 'libs/store/actions';
import { createErrorAction } from 'libs/store/actions/helpers';
import asError from 'libs/utils/asError';
import { getNotices, hasNoticesToDisplay, isOpen } from '../selectors';

export function* closeIfNoMoreNoticeToDisplaySaga(): SagaIterator {
  try {
    const hasNotices = yield select(hasNoticesToDisplay);
    if (!hasNotices) {
      yield put(close(CloseCause.NoMoreNotice));
    }
  } catch (e) {
    yield put(createErrorAction()(asError(e)));
  }
}

function* markNoticesReadSaga(): SagaIterator {
  const notices = yield select(getNotices);
  yield all(
    notices.map(({ id }: StatefulNotice) =>
      put(markNoticeRead(id, { sendToBackground: true })),
    ),
  );
}

function* markNoticeReadSaga(
  unfoldNoticeAction: UnfoldNoticeAction,
): SagaIterator {
  const notices = yield select(getNotices);
  const unfoldedNotice: StatefulNotice = notices.find(
    R.propEq('id', unfoldNoticeAction.payload),
  );
  if (!unfoldedNotice.state.read) {
    yield put(
      markNoticeRead(unfoldNoticeAction.payload, {
        sendToBackground: true,
      }),
    );
  }
}

export const isClosedByButtonAction = (action: AppAction) =>
  action.type === CLOSED &&
  (action as ClosedAction).payload.cause === CloseCause.CloseButton;

export const isChangeOnNoticeAction = (action: AppAction) =>
  action.type === MARK_NOTICE_READ || action.type === FEEDBACK_ON_NOTICE;

function* closeUISaga(): SagaIterator {
  const open = yield select(isOpen);
  if (open) {
    yield put(close(CloseCause.NoMoreNotice));
  }
}

export default function* noticesRootSaga() {
  yield all([
    takeLatest(isChangeOnNoticeAction, closeIfNoMoreNoticeToDisplaySaga),
    takeLatest(isClosedByButtonAction, markNoticesReadSaga),
    takeEvery(NOTICE_UNFOLDED, markNoticeReadSaga),
    takeEvery([NO_NOTICES_DISPLAYED, CONTEXT_NOT_TRIGGERED], closeUISaga),
  ]);
}
