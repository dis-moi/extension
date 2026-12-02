import { put, takeLatest, call } from 'redux-saga/effects';
import {
  contributionSubmissionFailed,
  contributionSubmitted,
  SUBMIT_CONTRIBUTION,
  SubmitContributionAction,
} from 'libs/store/actions/contribution';
import postContribution from 'libs/api/postContribution';
import asError from 'libs/utils/asError';

export function* submitContributionSaga({
  payload: contribution,
  meta: { tab },
}: SubmitContributionAction) {
  try {
    yield call(postContribution, contribution);
    yield put(contributionSubmitted(contribution, { tab }));
  } catch (e) {
    yield put(contributionSubmissionFailed(asError(e), { tab }));
  }
}

export default function* () {
  yield takeLatest(SUBMIT_CONTRIBUTION, submitContributionSaga);
}
