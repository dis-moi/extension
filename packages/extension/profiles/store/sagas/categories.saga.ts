import { SagaIterator } from 'redux-saga';
import { put, call, takeLatest } from 'redux-saga/effects';
import {
  FETCH_CATEGORIES_REQUEST,
  fetchCategoriesFailure,
  fetchCategoriesRequest,
  fetchCategoriesSuccess,
} from 'libs/store/actions/categories';
import fetchCategories from 'libs/api/fetchCategories';
import asError from 'libs/utils/asError';

function* fetchCategoriesSaga(): SagaIterator {
  try {
    const categories = yield call(fetchCategories);
    yield put(fetchCategoriesSuccess(categories));
  } catch (e) {
    yield put(fetchCategoriesFailure(asError(e)));
  }
}

export default function* categoriesSaga() {
  yield takeLatest(FETCH_CATEGORIES_REQUEST, fetchCategoriesSaga);
  yield put(fetchCategoriesRequest());
}
