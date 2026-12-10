import { call, put, takeLatest } from 'redux-saga/effects'
import { notificationsApi } from '../../api/client'
import {
  fetchNotificationsFailure,
  fetchNotificationsRequest,
  fetchNotificationsSuccess,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../notificationsSlice'

function* fetchNotificationsSaga() {
  try {
    const data = yield call(notificationsApi.list)
    yield put(fetchNotificationsSuccess(data))
  } catch {
    yield put(fetchNotificationsFailure())
  }
}

function* markNotificationReadSaga(action) {
  try {
    yield call(notificationsApi.markRead, action.payload)
    yield put(fetchNotificationsRequest())
  } catch {
    yield put(fetchNotificationsFailure())
  }
}

function* markAllNotificationsReadSaga() {
  try {
    const data = yield call(notificationsApi.markAllRead)
    yield put(fetchNotificationsSuccess(data))
  } catch {
    yield put(fetchNotificationsFailure())
  }
}

export default function* notificationsSaga() {
  yield takeLatest(fetchNotificationsRequest.type, fetchNotificationsSaga)
  yield takeLatest(markNotificationReadRequest.type, markNotificationReadSaga)
  yield takeLatest(markAllNotificationsReadRequest.type, markAllNotificationsReadSaga)
}
