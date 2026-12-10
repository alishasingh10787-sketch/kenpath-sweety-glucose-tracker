import { call, put, takeLatest } from 'redux-saga/effects'
import { reportsApi } from '../../api/client'
import {
  fetchReportFailure,
  fetchReportRequest,
  fetchReportSuccess,
} from '../reportsSlice'

function* fetchReportSaga(action) {
  try {
    const report = yield call(reportsApi.get, action.payload)
    yield put(fetchReportSuccess(report))
  } catch (error) {
    if (error.name === 'AbortError') return
    yield put(fetchReportFailure(error.message))
  }
}

export default function* reportsSaga() {
  yield takeLatest(fetchReportRequest.type, fetchReportSaga)
}
