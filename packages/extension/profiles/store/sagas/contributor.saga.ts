import { SagaIterator } from 'redux-saga';
import { call, put, takeLatest } from 'redux-saga/effects';
import {
  fetchContributorFailure,
  fetchContributorSuccess,
  FetchContributorRequestAction,
  FETCH_CONTRIBUTOR_REQUEST,
  FETCH_CONTRIBUTOR_SUCCESS,
  FetchContributorSuccessAction,
} from 'libs/store/actions/contributor';
import fetchContributor from 'libs/api/fetchContributor';
import { fetchNoticesRequest } from 'libs/store/actions';
import asError from 'libs/utils/asError';

function* fetchContributorSaga({
  payload: contributorId,
}: FetchContributorRequestAction): SagaIterator {
  try {
    const contributor = yield call(fetchContributor, contributorId);
    yield put(fetchContributorSuccess(contributor));
  } catch (e) {
    yield put(fetchContributorFailure(asError(e)));
  }
}

function* fetchContributorFeaturedNoticeSaga({
  payload: {
    contribution: {
      example: { url },
    },
  },
}: FetchContributorSuccessAction) {
  yield put(fetchNoticesRequest({ url }));
}

export default function* contributorSaga() {
  yield takeLatest(FETCH_CONTRIBUTOR_REQUEST, fetchContributorSaga);
  yield takeLatest(
    FETCH_CONTRIBUTOR_SUCCESS,
    fetchContributorFeaturedNoticeSaga,
  );
}
