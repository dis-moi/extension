import { SagaIterator } from 'redux-saga';
import { put, select, takeLatest } from 'redux-saga/effects';
import {
  FETCH_INSTALLATION_DETAILS,
  FetchInstallationDetailsAction,
  fetchInstallationDetailsFailure,
  updateInstallationDetails,
} from 'libs/store/actions/install';
import { getInstallationDetails } from 'app/background/store/selectors/installationDetails';
import asError from 'libs/utils/asError';

export function* fetchInstallationDetailsSaga({
  meta,
}: FetchInstallationDetailsAction): SagaIterator {
  try {
    const installationDetails = yield select(getInstallationDetails);

    yield put(
      updateInstallationDetails(installationDetails, {
        receiver: meta?.sender,
      }),
    );
  } catch (e) {
    yield put(
      fetchInstallationDetailsFailure(asError(e), {
        receiver: meta?.sender,
      }),
    );
  }
}

export default function* installationDetailsSaga() {
  yield takeLatest(FETCH_INSTALLATION_DETAILS, fetchInstallationDetailsSaga);
}
