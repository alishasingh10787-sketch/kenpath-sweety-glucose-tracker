import { call, put, takeLatest } from 'redux-saga/effects'
import { doctorApi } from '../../api/client'
import {
  assignPatientFailure,
  assignPatientRequest,
  assignPatientSuccess,
  fetchDoctorReportFailure,
  fetchDoctorReportRequest,
  fetchDoctorReportSuccess,
  fetchPatientsFailure,
  fetchPatientsRequest,
  fetchPatientsSuccess,
} from '../doctorSlice'

function* fetchPatientsSaga() {
  try {
    const data = yield call(doctorApi.patients)
    yield put(fetchPatientsSuccess(data))
  } catch (error) {
    if (error.name === 'AbortError') return
    yield put(fetchPatientsFailure(error.message))
  }
}

function* assignPatientSaga(action) {
  try {
    const patient = yield call(doctorApi.assignPatient, action.payload)
    yield put(assignPatientSuccess(patient))
    yield put(fetchPatientsRequest())
  } catch (error) {
    yield put(assignPatientFailure(error.message))
  }
}

function* fetchDoctorReportSaga(action) {
  try {
    const report = yield call(doctorApi.report, action.payload)
    yield put(fetchDoctorReportSuccess(report))
  } catch (error) {
    if (error.name === 'AbortError') return
    yield put(fetchDoctorReportFailure(error.message))
  }
}

export default function* doctorSaga() {
  yield takeLatest(fetchPatientsRequest.type, fetchPatientsSaga)
  yield takeLatest(assignPatientRequest.type, assignPatientSaga)
  yield takeLatest(fetchDoctorReportRequest.type, fetchDoctorReportSaga)
}
